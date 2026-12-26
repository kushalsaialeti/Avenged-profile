import "server-only";
import { cache } from "react";
import type { Version, Asset } from "@/app/admin/Studio";
import { type Content, seed, withDefaults } from "./portfolio";
import { connect } from "./connection.mjs";
const shared = globalThis as typeof globalThis & {
  portfolioDb?: ReturnType<typeof connect>;
};
export const db = () =>
  (shared.portfolioDb ??= connect(process.env.DATABASE_URL));
export const current = cache(async (draft = false) => {
  if (!process.env.DATABASE_URL)
    return { content: seed, id: 0, kind: "publish" };
  const sql = db();
  const [row] = await sql<{ id: number; body: Content; kind: string }[]>`
    select id,body,kind from portfolio.versions where ${draft} or kind='publish' order by id desc limit 1`;
  return {
    content: row?.body ? withDefaults(row.body) : seed,
    id: row?.id ?? 0,
    kind: row?.kind ?? "publish",
  };
});
export async function studio() {
  const sql = db();
  const [ver, history, media] = await Promise.all([
    current(true),
    sql<
      Version[]
    >`select id,created::float8,kind,note from portfolio.versions order by id desc limit 30`,
    sql<
      Asset[]
    >`select id,created::float8,name,type,size from portfolio.media order by created desc`,
  ]);
  return { ...ver, history, media };
}
