import { db } from "@/lib/server";
import { route, fail, reply } from "@/lib/http";
import {
  type Content,
  validContent,
  publicContent,
  withDefaults,
} from "@/lib/portfolio";
import { z } from "zod";

const schema = z.object({
  base: z.number().int().nonnegative(),
  kind: z.enum(["draft", "publish"]),
  note: z.string().max(150),
  content: z.custom<Content>(validContent),
});
export const POST = route(
  async (_, body) => {
    const parsed = schema.safeParse(body);
    if (!parsed.success) return fail("Check fields before saving.");
    const { base, kind, note } = parsed.data;
    const content = withDefaults(parsed.data.content);
    if (Buffer.byteLength(JSON.stringify(content)) > 950000)
      return fail("Store media separately.");
    const mediaIds =
      kind === "publish"
        ? [
            ...new Set(
              Array.from(
                JSON.stringify(publicContent(content)).matchAll(
                  /\/api\/media\/([a-zA-Z0-9_-]+)/g,
                ),
                (m) => m[1],
              ),
            ),
          ]
        : [];
    const id = await db().begin(async (sql) => {
      // Lock even the first publish, when there is no previous row to lock.
      await sql`select pg_advisory_xact_lock(698005)`;
      const [head] =
        await sql`select id from portfolio.versions order by id desc limit 1`;
      if ((head?.id ?? 0) !== base) return null;
      if (mediaIds.length) {
        const files =
          await sql`select id from portfolio.media where id::text in ${sql(mediaIds)}`;
        if (files.length !== mediaIds.length) return "missing";
      }
      const [saved] =
        await sql`insert into portfolio.versions(created,body,kind,note) values
    (${Date.now()},${sql.json(content)},${kind},${note}) returning id`;
      await sql`delete from portfolio.versions where created<${Date.now() - 30 * 86400000}
     and id not in (select id from portfolio.versions order by id desc limit 30)
     and id<> (select coalesce(max(id),0) from portfolio.versions where kind='publish')`;
      return saved.id;
    });
    if (id === "missing")
      return fail(
        "A linked file is missing. Re-upload it in Media library and replace the old link before publishing.",
        409,
      );
    return id === null
      ? fail("A newer edit exists. Export your changes and reload.", 409)
      : reply({ id });
  },
  { privateRoute: true },
);
