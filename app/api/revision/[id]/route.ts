import { db } from "@/lib/server";
import { auth } from "@/lib/admin";
import { reply, fail } from "@/lib/http";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if ((await auth()) !== "owner") return fail("Sign in to the studio.", 403);
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647)
    return fail("Invalid revision.");
  const [version] =
    await db()`select body from portfolio.versions where id=${id}`;
  return version ? reply(version.body) : fail("Version unavailable", 404);
}
