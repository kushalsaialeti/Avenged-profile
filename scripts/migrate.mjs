import { readFileSync, readdirSync } from "node:fs";
import nextEnv from "@next/env";
import { connect } from "../lib/connection.mjs";

const args = process.argv.slice(2);
const check = args.length === 1 && args[0] === "--check";
if (args.length && !check) {
  console.error("Use npm run db:check or npm run db:migrate.");
  process.exit(1);
}

// Use the same expansion and precedence as next dev, including blank overrides.
// Report only variable names and source files. Database URLs contain passwords.
const inherited = new Set(Object.keys(process.env));
const { loadedEnvFiles } = nextEnv.loadEnvConfig(
  process.cwd(),
  process.env.NODE_ENV !== "production",
  {
    error() {
      throw new Error("Could not read the project's environment files.");
    },
  },
);
function source(key) {
  if (inherited.has(key)) return "the shell";
  return loadedEnvFiles.find((file) => Object.hasOwn(file.env, key))?.path;
}

const runtime = "DATABASE_URL";
const migration = process.env.MIGRATION_DATABASE_URL?.trim()
  ? "MIGRATION_DATABASE_URL"
  : runtime;

async function apply(sql) {
  const directory = new URL("../supabase/migrations/", import.meta.url);
  const files = readdirSync(directory)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(3824453)`;
    for (const file of files) {
      await tx.unsafe(readFileSync(new URL(file, directory), "utf8")).simple();
    }
  });
  for (const file of files) console.log("Applied", file);
}

async function run(key) {
  const url = process.env[key]?.trim();
  const origin = source(key);
  if (!url) {
    console.error(
      origin
        ? `${key} is empty in ${origin}. Fill it in or remove the empty override.`
        : `${key} is missing. Set it in .env.local in the project root.`,
    );
    console.error(
      "Use the PostgreSQL URI from Supabase → Connect → Session pooler. See START-HERE.md.",
    );
    return false;
  }
  console.log(`Using ${key} from ${origin || "the environment"}.`);
  if (
    !/^postgres(ql)?:\/\//i.test(url) ||
    !URL.canParse(url) ||
    !new URL(url).hostname ||
    /\[(?:YOUR[-_ ]|PROJECT[-_ ]|POOLER[-_ ])/i.test(url)
  ) {
    console.error(
      `Check ${key}. Copy the full postgresql:// URI, replace placeholders and URL-encode the database password.`,
    );
    return false;
  }
  try {
    const sql = connect(url);
    try {
      if (check) {
        await sql`select 1`;
        console.log(`${key} connection OK.`);
      } else {
        await apply(sql);
      }
    } finally {
      await sql.end();
    }
    return true;
  } catch (error) {
    const code = String(error.code || "");
    const hint = {
      "28P01": "Check the database password and URL-encode special characters.",
      28000: "Check the database username and pooler project reference.",
      42501: "Use a database owner connection for the migration.",
      ENOTFOUND: "Copy the host from Supabase Connect and check DNS.",
      ENETUNREACH: "Check network access or use the session pooler on IPv4.",
      CONNECT_TIMEOUT: "Check host, port and network access.",
      ECONNREFUSED: "Check the server address and port.",
      SELF_SIGNED_CERT_IN_CHAIN: "Check the trusted CA in SUPABASE_CA_PEM.",
      UNABLE_TO_VERIFY_LEAF_SIGNATURE:
        "Check the trusted CA in SUPABASE_CA_PEM.",
    }[code];
    const label = /^[A-Z0-9_]{3,40}$/.test(code) ? ` (${code})` : "";
    console.error(
      `${check ? "Connection check" : "Migration"} failed for ${key}${label}. ${hint || "Check the PostgreSQL URI, access permissions and database logs."}`,
    );
    return false;
  }
}

// A migration-only credential can run migrations but cannot configure the app.
const targets = check ? new Set([runtime, migration]) : [migration];
for (const key of targets) {
  if (!(await run(key))) process.exitCode = 1;
}
if (!check && !process.exitCode && !process.env.DATABASE_URL?.trim()) {
  console.warn("Set DATABASE_URL in .env.local before using the app.");
}
