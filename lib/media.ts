import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { randomUUID, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db } from "./server";
import { fail, reply, ok, limited } from "./http";
const formats: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "application/pdf": "pdf",
};
const file = z.object({
  name: z.string().trim().min(1).max(150),
  size: z.number().int().positive().max(12000000),
  type: z.string().refine((type) => Object.hasOwn(formats, type)),
});
function credentials() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME,
    key = process.env.CLOUDINARY_API_KEY,
    secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret || !/^[-\w]+$/.test(cloud)) return null;
  return { cloud, key, secret };
}
const ticket = file.extend({
  id: z.string().uuid(),
  timestamp: z.number().int(),
});
function proof(data: z.infer<typeof ticket>, secret: string) {
  const { id, timestamp, type, size, name } = data;
  return createHmac("sha256", secret)
    .update(JSON.stringify(["portfolio", id, timestamp, type, size, name]))
    .digest("hex");
}
function settings(type: string) {
  return {
    resource: type.startsWith("video/") ? "video" : "image",
    format: formats[type],
  };
}
const endpoint = (cloud: string) => "https://api.cloudinary.com/v1_1/" + cloud;
export async function signUpload(req: Request, body: unknown) {
  const cfg = credentials();
  if (!cfg) return fail("Set up Cloudinary before uploading files.", 503);
  const info = file.safeParse(body);
  if (!info.success)
    return fail(
      "Use a JPG, PNG, WebP, AVIF, GIF, PDF, MP4 or WebM of up to 12 MB.",
    );
  if (await limited(req, "media", 100))
    return fail("Upload limit reached.", 429);
  const { resource, format } = settings(info.data.type);
  const id = randomUUID(),
    timestamp = Math.floor(Date.now() / 1000);
  const signed = {
    timestamp: String(timestamp),
    public_id: "portfolio/" + id,
    overwrite: "false",
    allowed_formats: format,
  };
  const details = { ...info.data, id, timestamp };
  return reply({
    endpoint: endpoint(cfg.cloud) + "/" + resource + "/upload",
    fields: {
      ...signed,
      api_key: cfg.key,
      signature: cloudinary.utils.api_sign_request(signed, cfg.secret),
    },
    ticket: { ...details, proof: proof(details, cfg.secret) },
  });
}
async function destroy(
  cfg: NonNullable<ReturnType<typeof credentials>>,
  resource: string,
  id: string,
) {
  const params = {
    timestamp: String(Math.floor(Date.now() / 1000)),
    public_id: id,
    invalidate: "true",
  };
  const res = await fetch(endpoint(cfg.cloud) + "/" + resource + "/destroy", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({
      ...params,
      api_key: cfg.key,
      signature: cloudinary.utils.api_sign_request(params, cfg.secret),
    }),
  });
  if (!res.ok || !["ok", "not found"].includes((await res.json()).result))
    throw new Error("Cloudinary deletion failed");
}
export async function completeUpload(_: Request, body: unknown) {
  const cfg = credentials(),
    result = ticket
      .extend({ proof: z.string().regex(/^[0-9a-f]{64}$/) })
      .safeParse(body);
  if (!cfg || !result.success) return fail("Invalid upload.");
  const data = result.data;
  if (
    !timingSafeEqual(
      Buffer.from(data.proof),
      Buffer.from(proof(data, cfg.secret)),
    ) ||
    Math.abs(Date.now() / 1000 - data.timestamp) > 900
  )
    return fail("Upload authorization expired.", 403);
  const { resource, format } = settings(data.type),
    publicId = "portfolio/" + data.id;
  // Ask Cloudinary directly. A browser's upload response is not proof of ownership.
  const res = await fetch(
    endpoint(cfg.cloud) +
      "/resources/" +
      resource +
      "/upload/" +
      encodeURIComponent(publicId),
    {
      headers: {
        Authorization:
          "Basic " + Buffer.from(cfg.key + ":" + cfg.secret).toString("base64"),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!res.ok)
    return fail("Could not confirm this upload with Cloudinary.", 502);
  const asset = await res.json();
  if (
    asset.public_id !== publicId ||
    asset.resource_type !== resource ||
    !asset.secure_url?.startsWith(
      "https://res.cloudinary.com/" + cfg.cloud + "/",
    )
  )
    return fail("Unexpected asset.");
  if (
    asset.format !== format ||
    !Number.isSafeInteger(asset.bytes) ||
    asset.bytes < 1 ||
    asset.bytes > 12000000
  ) {
    await destroy(cfg, resource, publicId);
    return fail("Uploaded file does not match the permitted size or format.");
  }
  const { id, name, type } = data,
    created = Date.now();
  await db()`insert into portfolio.media(id,name,size,type,created,public_id,resource,url) values
 (${id},${name},${asset.bytes},${type},${created},${publicId},${resource},${asset.secure_url}) on conflict(id) do nothing`;
  return reply({ id, name, type, created, size: asset.bytes });
}
export async function removeUpload(_: Request, body: unknown) {
  const cfg = credentials(),
    parsed = z.object({ id: z.string().uuid() }).safeParse(body);
  if (!parsed.success || !cfg)
    return fail("Check the file ID and Cloudinary settings.");
  const id = parsed.data.id;
  return db().begin(async (sql) => {
    await sql`select pg_advisory_xact_lock(698005)`;
    const [asset] =
      await sql`select resource,public_id from portfolio.media where id=${id} for update`;
    if (!asset) return fail("File not found.", 404);
    const [used] =
      await sql`select id from portfolio.versions where id in ((select max(id) from portfolio.versions),
    (select max(id) from portfolio.versions where kind='publish')) and body::text like ${"%" + id + "%"}`;
    if (used)
      return fail(
        "Remove the file from your draft and published content first, including Trash.",
        409,
      );
    await destroy(cfg, asset.resource, asset.public_id);
    await sql`delete from portfolio.media where id=${id}`;
    return ok();
  });
}
