import { env } from "cloudflare:workers";
import { z } from "zod";
import { auth, db, studio } from "@/lib/server";
import { login, logout } from "@/lib/admin";
import { seed } from "@/lib/portfolio";
export const dynamic = "force-dynamic";
type Params = { params: Promise<{ parts: string[] }> };
const response = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const error = (message: string, status = 400) =>
  response({ error: message }, status);
const now = () => Date.now();
const hour = 3600000;
const lead = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(5).max(4000),
  topic: z.string().trim().max(160),
  budget: z.string().max(160),
  brief: z.string().max(3000),
  website: z.literal(""),
});
const event = z.object({
  session: z.string().uuid(),
  path: z
    .string()
    .regex(/^\/[a-z\d\-\/]*$/i)
    .max(180),
  action: z.enum(["visit", "depth", "project", "quiz", "brief", "section"]),
  value: z.number().int().min(0).max(86400),
});
const row = z.record(z.string(), z.string().max(60000));
const content = z
  .object({ settings: row, lists: z.record(z.string(), z.array(row).max(600)) })
  .refine(
    (c) =>
      Object.keys(seed.lists).every((k) => c.lists[k]) && !!c.settings.name,
  );
async function limit(req: Request, kind: string, cap: number) {
  const ip = req.headers.get("cf-connecting-ip") || "local";
  const duration = kind === "login" ? 900000 : hour;
  const key = [kind, Math.floor(now() / duration), ip].join(":");
  const hits = await db()
    .prepare(
      "INSERT INTO throttle(key,expires,hits) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits",
    )
    .bind(key, now() + duration)
    .first<number>("hits");
  if (hits === 1)
    await db()
      .prepare("DELETE FROM throttle WHERE expires<?")
      .bind(now())
      .run();
  return (hits || 0) > cap;
}
export async function GET(req: Request, { params }: Params) {
  const [path, id] = (await params).parts;
  if (path === "media" && id) {
    if (!z.string().uuid().safeParse(id).success)
      return error("File not found", 404);
    const file = await env.BUCKET!.get(id);
    if (!file) return error("File not found", 404);
    return new Response(file.body, {
      headers: {
        "Content-Type":
          file.httpMetadata?.contentType || "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  }
  if ((await auth()) !== "owner") return error("Sign in as owner", 403);
  if (path === "studio") return response(await studio());
  if (path === "revision") {
    const version = await db()
      .prepare("SELECT body FROM versions WHERE id=?")
      .bind(id || "")
      .first<string>("body");
    return version
      ? response(JSON.parse(version))
      : error("Version unavailable", 404);
  }
  if (path === "stats") {
    const since = now() - 7 * 24 * hour;
    const [leads, overview, pages, sections] = await db().batch([
      db().prepare("SELECT * FROM leads ORDER BY created DESC"),
      db()
        .prepare(
          "SELECT COUNT(DISTINCT session) sessions,COUNT(CASE WHEN action='visit' THEN 1 END) views, ROUND(AVG(CASE WHEN action='depth' THEN value END)) depth, SUM(action='quiz') quizzes,SUM(action='project') clicks FROM visits WHERE created>=?",
        )
        .bind(since),
      db()
        .prepare(
          "SELECT path, COUNT(*) total FROM visits WHERE action='visit' AND created>=? GROUP BY path ORDER BY total DESC LIMIT 25",
        )
        .bind(since),
      db()
        .prepare(
          "SELECT path, ROUND(AVG(value)) seconds FROM visits WHERE action='section' AND created>=? GROUP BY path ORDER BY seconds DESC",
        )
        .bind(since),
    ]);
    return response({
      leads: leads.results,
      overview: overview.results[0],
      pages: pages.results,
      sections: sections.results,
    });
  }
  return error("Not found", 404);
}
export async function POST(req: Request, { params }: Params) {
  const [path, extra] = (await params).parts;
  if (extra) return error("Not found", 404);
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin)
    return error("Origin not allowed", 403);
  if (
    req.headers.get("sec-fetch-site") === "cross-site" ||
    req.headers.get("x-portfolio") !== "1"
  )
    return error("Use the portfolio form", 403);
  const size = Number(req.headers.get("content-length") || 0);
  if (size > (path === "upload" ? 12000000 : 1000000))
    return error("File too large", 413);
  if (path === "logout") return logout();
  if (path === "login") {
    if (size > 4096) return error("Request too large", 413);
    if (await limit(req, path, 8))
      return error("Too many attempts. Please try again in 15 minutes.", 429);
    return login(await req.json().catch(() => null));
  }
  if (path !== "track" && path !== "contact" && (await auth()) !== "owner")
    return error("Owner access required", 403);
  const body: unknown =
    path === "upload" ? null : await req.json().catch(() => null);
  if (path === "contact") {
    const data = lead.safeParse(body);
    if (!data.success)
      return error(
        "Check your contact details and enter at least five characters.",
      );
    if (await limit(req, path, 10))
      return error("Too many messages. Please try again later.", 429);
    const { name, email, topic, budget, message, brief } = data.data;
    await db()
      .prepare(
        "INSERT INTO leads (id,created,name,email,message,topic,budget,brief,status) VALUES (?,?,?,?,?,?,?,?,'New')",
      )
      .bind(
        crypto.randomUUID(),
        now(),
        name,
        email,
        message,
        topic,
        budget,
        brief,
      )
      .run();
    return response({ ok: true });
  }
  if (path === "track") {
    const data = event.safeParse(body);
    if (!data.success) return error("Invalid event");
    if (await limit(req, path, 800)) return error("Rate limit", 429);
    const { path: route, action, session, value } = data.data;
    await db()
      .prepare(
        "INSERT INTO visits(created,path,session,action,value) VALUES(?,?,?,?,?)",
      )
      .bind(now(), route, session, action, value)
      .run();
    if (action === "visit")
      await db()
        .prepare("DELETE FROM visits WHERE created<?")
        .bind(now() - 90 * 24 * hour)
        .run();
    return response({ ok: true });
  }
  if (path === "save") {
    const parsed = z
      .object({
        content,
        base: z.number().int(),
        kind: z.enum(["draft", "publish"]),
        note: z.string().max(150),
      })
      .safeParse(body);
    if (!parsed.success) return error("Check fields before saving.");
    const { base, kind, note, content: data } = parsed.data;
    const json = JSON.stringify(data);
    if (new TextEncoder().encode(json).length > 950000)
      return error("Content is too large. Store media separately.");
    const changed = await db()
      .prepare(
        "INSERT INTO versions(created,body,kind,note) SELECT ?,?,?,? WHERE COALESCE((SELECT MAX(id) FROM versions),0)=? RETURNING id",
      )
      .bind(now(), json, kind, note, base)
      .first<number>("id");
    if (!changed)
      return error(
        "Newer edits exist. Export your edits, then reload to review.",
        409,
      );
    await db()
      .prepare(
        "DELETE FROM versions WHERE created<? AND id NOT IN (SELECT id FROM versions ORDER BY id DESC LIMIT 30) AND id != (SELECT COALESCE(MAX(id),0) FROM versions WHERE kind='publish')",
      )
      .bind(now() - 30 * 24 * hour)
      .run();
    return response({ id: changed });
  }
  if (path === "lead") {
    const data = z
      .object({
        id: z.string().uuid(),
        status: z.enum(["New", "Replied", "Won", "Lost", "Archived", "Delete"]),
      })
      .safeParse(body);
    if (!data.success) return error("Invalid status");
    const { id, status } = data.data;
    if (status === "Delete")
      await db().prepare("DELETE FROM leads WHERE id=?").bind(id).run();
    else
      await db()
        .prepare("UPDATE leads SET status=? WHERE id=?")
        .bind(status, id)
        .run();
    return response({ ok: true });
  }
  if (path === "upload") {
    const type = req.headers.get("content-type") || "";
    if (
      ![
        "image/png",
        "image/webp",
        "image/jpeg",
        "image/avif",
        "image/gif",
        "video/mp4",
        "video/webm",
        "application/pdf",
      ].includes(type)
    )
      return error("Use PNG, JPG, WebP, GIF, AVIF, MP4, WebM or PDF.");
    const file = await req.arrayBuffer();
    if (!file.byteLength || file.byteLength > 12000000)
      return error("Maximum upload is 12 MB.");
    const rec = {
      name: (new URL(req.url).searchParams.get("name") || "Asset").slice(
        0,
        150,
      ),
      size: file.byteLength,
      type,
      id: crypto.randomUUID(),
      created: now(),
    };
    await env.BUCKET!.put(rec.id, file, {
      httpMetadata: { contentType: type },
    });
    await db()
      .prepare(
        "INSERT INTO media (id,name,created,type,size) VALUES(?,?,?,?,?)",
      )
      .bind(rec.id, rec.name, rec.created, type, rec.size)
      .run();
    return response(rec);
  }
  if (path === "remove") {
    const mediaId = z.object({ id: z.string().uuid() }).safeParse(body);
    if (!mediaId.success) return error("Invalid file ID");
    const { id } = mediaId.data;
    const used = await db()
      .prepare(
        "SELECT id FROM versions WHERE id IN ((SELECT MAX(id) FROM versions),(SELECT MAX(id) FROM versions WHERE kind='publish')) AND body LIKE ?",
      )
      .bind("%" + id + "%")
      .first();
    if (used)
      return error(
        "Remove the file from your draft and live site first, including Trash.",
      );
    await env.BUCKET!.delete(id);
    await db().prepare("DELETE FROM media WHERE id=?").bind(id).run();
    return response({ ok: true });
  }
  return error("Unknown action", 404);
}
