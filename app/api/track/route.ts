import { z } from "zod";
import { db, current } from "@/lib/server";
import { route, fail, ok, limited } from "@/lib/http";
const event = z.object({
  session: z.string().uuid(),
  path: z
    .string()
    .regex(/^\/[a-z\d\-/]*$/i)
    .max(180),
  action: z.enum(["visit", "depth", "project", "quiz", "brief", "section"]),
  value: z.number().int().min(0).max(86400),
});
export const POST = route(
  async (req, body) => {
    const data = event.safeParse(body);
    if (!data.success) return fail("Invalid event");
    if (await limited(req, "track", 800)) return fail("Rate limit", 429);
    const { session, path, action, value } = data.data;
    if ((await current()).content.settings.showAnalytics === "no") return ok();
    const sql = db();
    await sql`insert into portfolio.visits(created,path,session,action,value) values(${Date.now()},${path},${session},${action},${value})`;
    if (action === "visit")
      await sql`delete from portfolio.visits where created<${Date.now() - 90 * 86400000}`;
    return ok();
  },
  { max: 2048 },
);
