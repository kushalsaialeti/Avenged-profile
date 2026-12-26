import { env } from "cloudflare:workers";
import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
const lifetime = 8 * 3600;
const cookieName = import.meta.env.DEV ? "studio-local" : "__Host-studio";
const schema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(256),
});
function credentials() {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const verifier = env.ADMIN_VERIFIER;
  if (!email || !verifier || !/^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(verifier))
    return null;
  return { email, verifier };
}
function cookie(value: string, seconds: number) {
  return (
    cookieName +
    "=" +
    value +
    "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
    seconds +
    (import.meta.env.DEV ? "" : "; Secure")
  );
}
async function digest(token: string) {
  const config = credentials()!;
  const input = JSON.stringify([token, config.email, config.verifier]);
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(input)));
}
async function sessionKey() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[0-9a-f]{64}$/.test(token) || !credentials()) return null;
  return digest(token);
}
export async function auth() {
  const key = await sessionKey();
  if (!key) return "login";
  const valid = await env
    .DB!.prepare("SELECT 1 FROM admin_sessions WHERE digest=? AND expires>?")
    .bind(key, Date.now())
    .first();
  return valid ? "owner" : "login";
}
function result(status: number, message?: string, setCookie?: string) {
  return Response.json(message ? { error: message } : { ok: true }, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...(setCookie ? { "Set-Cookie": setCookie } : {}),
    },
  });
}
export async function login(body: unknown) {
  const config = credentials();
  if (!config) return result(503, "The owner hasn’t configured sign-in yet.");
  const parsed = schema.safeParse(body);
  const denied = () => result(401, "Check your email and password.");
  if (!parsed.success) return denied();
  const [salt, expected] = config.verifier.split(".");
  // Only generated 192-bit passwords are provisioned. Workers caps native PBKDF2 at 100k.
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(parsed.data.password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const actual = hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      key,
      256,
    ),
  );
  if (
    !timingSafeEqual(encoder.encode(expected), encoder.encode(actual)) ||
    parsed.data.email.toLowerCase() !== config.email
  )
    return denied();
  const token = hex(crypto.getRandomValues(new Uint8Array(32)).buffer);
  const now = Date.now();
  await env.DB!.batch([
    env
      .DB!.prepare("DELETE FROM admin_sessions WHERE expires<=? OR digest=?")
      .bind(now, (await sessionKey()) || ""),
    env
      .DB!.prepare("INSERT INTO admin_sessions(digest,expires) VALUES (?,?)")
      .bind(await digest(token), now + lifetime * 1000),
  ]);
  return result(200, undefined, cookie(token, lifetime));
}
export async function logout() {
  const key = await sessionKey();
  if (key)
    await env
      .DB!.prepare("DELETE FROM admin_sessions WHERE digest=?")
      .bind(key)
      .run();
  return result(200, undefined, cookie("", 0));
}
