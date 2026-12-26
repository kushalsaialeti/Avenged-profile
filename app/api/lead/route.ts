import { db } from "@/lib/server";
import { route, fail, ok } from "@/lib/http";
import { z } from "zod";
export const POST = route(
  async (_, body) => {
    const parsed = z
      .object({
        id: z.string().uuid(),
        status: z.enum(["New", "Replied", "Won", "Lost", "Archived", "Delete"]),
      })
      .safeParse(body);
    if (!parsed.success) return fail("Invalid status");
    const { id, status } = parsed.data,
      sql = db();
    if (status === "Delete")
      await sql`delete from portfolio.leads where id=${id}`;
    else await sql`update portfolio.leads set status=${status} where id=${id}`;
    return ok();
  },
  { privateRoute: true },
);
