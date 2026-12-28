import "server-only";
import { cookies } from "next/headers";
import {
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import { z } from "zod";
import { db } from "./server";
import { fail, ok, reply, limited } from "./http";
import { mailReady, sendMail } from "./mail";

const secure = process.env.NODE_ENV === "production";
const name = (key: string) => (secure ? "__Host-" : "") + "portfolio-" + key;
const token = () => randomBytes(32).toString("hex");
const ttl = 600;
const ownerEmail = z.string().trim().toLowerCase().email().max(254);
function credentials() {
  const email = ownerEmail.safeParse(process.env.ADMIN_EMAIL);
  const secret = process.env.AUTH_SECRET;
  if (!email.success || !secret || secret.trim().length < 32) return null;
  return { email: email.data, secret };
}
function mac(...values: string[]) {
  const config = credentials()!;
  return createHmac("sha256", config.secret)
    .update(JSON.stringify(["email-code-v1", config.email, ...values]))
    .digest("hex");
}
async function set(key: string, value: string, maxAge: number) {
  (await cookies()).set(name(key), value, {
    httpOnly: true,
    path: "/",
    sameSite: "strict",
    secure,
    maxAge,
  });
}
async function sessionDigest() {
  if (!credentials() || !process.env.DATABASE_URL) return null;
  const jar = await cookies(),
    session = jar.get(name("session"))?.value,
    device = jar.get(name("device"))?.value;
  return session && device ? mac("session", session, device) : null;
}
export async function auth() {
  const digest = await sessionDigest();
  if (!digest) return "login";
  const [valid] =
    await db()`select 1 from portfolio.sessions where singleton and digest=${digest} and expires>${Date.now()}`;
  return valid ? "owner" : "login";
}
const schema = z.object({
  email: ownerEmail,
  remember: z.boolean().default(false),
});
export async function login(req: Request, input: unknown) {
  const config = credentials();
  if (!config)
    return fail("The owner hasn’t finished configuring sign-in.", 503);
  if (!mailReady())
    return fail(
      process.env.NODE_ENV === "development"
        ? "Check RESEND_API_KEY and use a full email address on a verified domain for RESEND_FROM."
        : "Sign-in email is not configured.",
      503,
    );
  if (await limited(req, "login", 8, 900000))
    return fail("Too many attempts. Try again in 15 minutes.", 429);
  const parsed = schema.safeParse(input);
  if (!parsed.success || parsed.data.email !== config.email)
    return fail("This email address is not authorized for the studio.", 401);
  const { remember } = parsed.data;
  const sql = db(),
    challenge = token(),
    pin = String(randomInt(1000000)).padStart(6, "0"),
    id = mac("challenge", challenge);
  const now = Date.now();
  const created =
    await sql`insert into portfolio.challenges as c(challenge,code_hash,remember,expires)
 values(${id},${mac("otp", challenge, pin)},${remember},${now + ttl * 1000})
 on conflict(singleton) do update set challenge=excluded.challenge,code_hash=excluded.code_hash,
 remember=excluded.remember,expires=excluded.expires,attempts=0
 where c.expires<=${now + ttl * 1000 - 30000} returning singleton`;
  if (!created.length)
    return fail(
      "A code was just requested. Wait 30 seconds before requesting another.",
      429,
    );
  try {
    await sendMail(
      {
        to: config.email,
        subject: "Your portfolio sign-in code",
        text:
          "Use " +
          pin +
          " to sign in to Portfolio Studio. This code expires in 10 minutes. Never share it. If you did not request it, ignore this email.",
      },
      "otp-" + id,
    );
  } catch {
    await sql`delete from portfolio.challenges where challenge=${id}`;
    return fail("Could not send a code. Please try again.", 503);
  }
  await set("challenge", challenge, ttl);
  return reply({ verificationRequired: true });
}
export async function verify(req: Request, input: unknown) {
  const parsed = z
    .object({ code: z.string().regex(/^\d{6}$/) })
    .safeParse(input);
  const challenge = (await cookies()).get(name("challenge"))?.value;
  const invalid = () =>
    fail(
      "That code is invalid or expired. Check your email or start again.",
      401,
    );
  if (!credentials() || !parsed.success || !challenge) return invalid();
  if (await limited(req, "verify", 20, 900000))
    return fail("Too many attempts. Try again in 15 minutes.", 429);
  const id = mac("challenge", challenge),
    expected = mac("otp", challenge, parsed.data.code);
  const session = token(),
    device = token(),
    digest = mac("session", session, device);
  // Serialize attempts and consume the challenge in the same transaction as the session swap.
  const maxAge = await db().begin(async (sql) => {
    const [row] =
      await sql`select code_hash,remember,attempts,expires from portfolio.challenges where challenge=${id} for update`;
    if (!row || Number(row.expires) <= Date.now() || row.attempts >= 5)
      return 0;
    if (
      !timingSafeEqual(
        Buffer.from(row.code_hash, "hex"),
        Buffer.from(expected, "hex"),
      )
    ) {
      await sql`update portfolio.challenges set attempts=attempts+1 where challenge=${id}`;
      return 0;
    }
    const seconds = (row.remember ? 21 : 7) * 86400;
    await sql`delete from portfolio.challenges where challenge=${id}`;
    await sql`insert into portfolio.sessions(digest,expires) values(${digest},${Date.now() + seconds * 1000})
   on conflict(singleton) do update set digest=excluded.digest,expires=excluded.expires`;
    return seconds;
  });
  if (!maxAge) return invalid();
  await set("challenge", "", 0);
  await set("session", session, maxAge);
  await set("device", device, maxAge);
  return ok();
}
export async function logout() {
  const digest = await sessionDigest();
  if (digest) await db()`delete from portfolio.sessions where digest=${digest}`;
  for (const key of ["session", "device", "challenge"]) await set(key, "", 0);
  return ok();
}
