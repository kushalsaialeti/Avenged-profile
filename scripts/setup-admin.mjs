// Configure a single inbox and a server-only key for challenges and sessions.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { z } from "zod";
const file = new URL("../.env.local", import.meta.url);
const old = existsSync(file) ? readFileSync(file, "utf8") : "";
if (
  /^[ \t]*(?:ADMIN_VERIFIER|AUTH_SECRET)[ \t]*=[ \t]*\S/m.test(old) &&
  !process.argv.includes("--rotate")
) {
  console.error(
    "An admin is already configured. Use npm run admin:setup -- --rotate to replace the login and invalidate sessions.",
  );
  process.exit(1);
}
const io = createInterface({ input: process.stdin, output: process.stdout });
const email = (await io.question("Owner email > ")).trim().toLowerCase();
io.close();
if (!z.string().email().max(254).safeParse(email).success) {
  console.error("Enter a valid email.");
  process.exit(1);
}
const keep = old
  .split(/\r?\n/)
  .filter(
    (line) => !/^\s*(?:ADMIN_EMAIL|ADMIN_VERIFIER|AUTH_SECRET)\s*=/.test(line),
  )
  .join("\n")
  .trimEnd();
writeFileSync(
  file,
  (keep ? keep + "\n" : "") +
    "ADMIN_EMAIL=" +
    JSON.stringify(email) +
    "\nAUTH_SECRET=" +
    randomBytes(32).toString("hex") +
    "\n",
  { mode: 0o600 },
);
console.log(
  "Admin email and session secret saved to .env.local. Restart the development server, then request a code at /admin.",
);
