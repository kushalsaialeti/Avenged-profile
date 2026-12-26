import { existsSync, readFileSync, readdirSync } from "node:fs";
import { connect } from "../lib/connection.mjs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const sql = connect(
  process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL,
);
try {
  const directory = new URL("../supabase/migrations/", import.meta.url);
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(3824453)`;
    for (const file of readdirSync(directory)
      .filter((x) => x.endsWith(".sql"))
      .sort()) {
      await tx.unsafe(readFileSync(new URL(file, directory), "utf8")).simple();
      console.log("Applied", file);
    }
  });
} finally {
  await sql.end();
}
