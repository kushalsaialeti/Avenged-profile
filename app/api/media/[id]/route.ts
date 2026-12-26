import { z } from "zod";
import { db } from "@/lib/server";
import { fail } from "@/lib/http";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!process.env.DATABASE_URL || !z.string().uuid().safeParse(id).success)
    return fail("File not found", 404);
  const [file] = await db()`select url from portfolio.media where id=${id}`;
  if (!file || !file.url.startsWith("https://res.cloudinary.com/"))
    return fail("File not found", 404);
  return Response.redirect(file.url, 307);
}
