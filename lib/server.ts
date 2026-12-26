import type { Version, Asset } from "@/app/admin/Studio";
import { env } from "cloudflare:workers";
export { auth } from "./admin";
import { type Content, seed } from "./portfolio";
export const db = () => env.DB!;
export async function current(draft = false) {
  const row = await db()
    .prepare(
      "SELECT * FROM versions " +
        (draft ? "" : "WHERE kind='publish' ") +
        "ORDER BY id DESC LIMIT 1",
    )
    .first<{ body: string; id: number; kind: string }>();
  return {
    content: row ? (JSON.parse(row.body) as Content) : seed,
    id: row?.id || 0,
    kind: row?.kind || "publish",
  };
}
export async function studio() {
  const [ver, history, media] = await Promise.all([
    current(true),
    db()
      .prepare(
        "SELECT id,created,note,kind FROM versions ORDER BY id DESC LIMIT 30",
      )
      .all<Version>(),
    db().prepare("SELECT * FROM media ORDER BY created DESC").all<Asset>(),
  ]);
  return { ...ver, history: history.results, media: media.results };
}
