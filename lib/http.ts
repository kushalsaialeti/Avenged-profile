import "server-only";
import { createHash } from "node:crypto";
import { db } from "./server";
export const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export const fail = (error: string, status = 400) => reply({ error }, status);
export const ok = () => reply({ ok: true });
export async function limited(
  req: Request,
  action: string,
  limit: number,
  window = 3600000,
) {
  const sql = db(),
    now = Date.now();
  const ip = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip")
    : "local";
  const key = createHash("sha256")
    .update([ip, action, Math.floor(now / window)].join("|"))
    .digest("hex");
  const [record] =
    await sql`insert into portfolio.throttle as t(key,hits,expires) values(${key},1,${now + window})
 on conflict(key) do update set hits=t.hits+1 returning hits`;
  if (record.hits === 1)
    await sql`delete from portfolio.throttle where expires<${now}`;
  return record.hits > limit;
}
type Endpoint = (req: Request, body: unknown) => Promise<Response>;
export function route(
  action: Endpoint,
  { read = false, max = 1000000, privateRoute = false } = {},
) {
  return async (req: Request) => {
    try {
      if (!read) {
        const origin = req.headers.get("origin");
        // Next can construct its internal URL using localhost, even behind a public host.
        const host = req.headers.get("host") || new URL(req.url).host;
        const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
        const scheme =
          local && new URL(req.url).protocol === "http:" ? "http" : "https";
        const validOrigin =
          process.env.APP_ORIGIN?.replace(/\/$/, "") || scheme + "://" + host;
        if (
          req.headers.get("x-portfolio") !== "1" ||
          req.headers.get("sec-fetch-site") === "cross-site" ||
          (origin && origin !== validOrigin)
        )
          return fail("Use the portfolio form.", 403);
        if (Number(req.headers.get("content-length")) > max)
          return fail("Request too large.", 413);
      }
      if (privateRoute) {
        const { auth } = await import("./admin");
        if ((await auth()) !== "owner")
          return fail("Sign in to the studio again.", 403);
      }
      if (!process.env.DATABASE_URL)
        return fail("Database setup is incomplete.", 503);
      let body: unknown = null;
      if (!read) {
        const input = await req.text();
        if (Buffer.byteLength(input) > max)
          return fail("Request too large.", 413);
        try {
          body = JSON.parse(input);
        } catch {
          return fail("Invalid JSON.");
        }
      }
      return await action(req, body);
    } catch {
      console.error("Portfolio request failed", new URL(req.url).pathname);
      return fail("Service unavailable. Please try again.", 503);
    }
  };
}
