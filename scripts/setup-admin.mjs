// Run on the owner's machine only. The password never enters git or the deployment configuration.
import { randomBytes, pbkdf2Sync } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { z } from "zod";
const file = new URL("../.env.local", import.meta.url);
const old = existsSync(file) ? readFileSync(file, "utf8") : "";
if (
  /^\s*(?:ADMIN_VERIFIER|AUTH_SECRET)\s*=[ \t]*\S/m.test(old) &&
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
const password = randomBytes(24).toString("base64url");
const salt = randomBytes(16).toString("hex");
const hash = pbkdf2Sync(password, salt, 600000, 32, "sha256").toString("hex");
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
    "\nADMIN_VERIFIER=" +
    salt +
    "." +
    hash +
    "\nAUTH_SECRET=" +
    randomBytes(32).toString("hex") +
    "\n",
  { mode: 0o600 },
);
console.log(
  "Save this generated password in your password manager now. It is shown only once.\n" +
    password +
    "\nRestart the development server.",
);
