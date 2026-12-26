// Exercise the compiled Worker against throwaway D1 and R2 bindings.
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { randomBytes, pbkdf2Sync } from "node:crypto";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve("dist/server");
const config = JSON.parse(readFileSync(root + "/wrangler.json", "utf8"));
const modules = readdirSync(root, { recursive: true }).filter(
  (p) => p.endsWith(".js") && p !== "index.js",
);
modules.unshift("index.js");
const email = "owner@example.test";
const password = randomBytes(24).toString("base64url");
const salt = randomBytes(16).toString("hex");
const verifier =
  salt + "." + pbkdf2Sync(password, salt, 100000, 32, "sha256").toString("hex");
const mf = new Miniflare(
  convertV4MiniflareOptions({
    workers: [
      {
        name: "portfolio",
        modulesRoot: root,
        modules: modules.map((file) => ({
          type: "ESModule",
          path: resolve(root, file),
        })),
        compatibilityDate: config.compatibility_date,
        compatibilityFlags: config.compatibility_flags,
        bindings: { ADMIN_EMAIL: email, ADMIN_VERIFIER: verifier },
        d1Databases: ["DB"],
        r2Buckets: ["BUCKET"],
      },
    ],
  }),
);
const origin = "https://studio.example.test";
let cookie = "";
async function call(path, status, body, source = origin) {
  const headers = {
    cookie,
    origin: source,
    "x-portfolio": "1",
    "content-type": "application/json",
  };
  const res = await mf.dispatchFetch(origin + path, {
    method: body === undefined ? "GET" : "POST",
    headers,
    body: JSON.stringify(body),
  });
  assert.equal(res.status, status, path + " returned " + res.status);
  return res;
}
try {
  const db = await mf.getD1Database("DB");
  for (const file of readdirSync("drizzle")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    const statements = readFileSync("drizzle/" + file, "utf8").split(
      "--> statement-breakpoint",
    );
    for (const sql of statements) if (sql.trim()) await db.prepare(sql).run();
  }
  for (const path of [
    "/",
    "/work",
    "/about",
    "/services",
    "/lab",
    "/uses",
    "/resume",
    "/blog",
    "/contact",
  ]) {
    const res = await call(path, 200);
    const html = await res.text();
    assert.ok(html.includes("Kushal Aleti"));
    assert.ok(!html.includes(verifier));
  }
  const gate = await call("/admin", 200);
  assert.match(gate.headers.get("cache-control") || "", /no-store/);
  assert.match(await gate.text(), /type="password"/);
  for (const key of ["studio", "stats", "revision/1"])
    await call("/api/" + key, 403);
  for (const key of ["lead", "upload", "remove", "save"])
    await call("/api/" + key, 403, {});
  await call(
    "/api/login",
    403,
    { email, password },
    "https://other.example.test",
  );
  await call("/api/login", 401, { email, password: "wrong" });
  const login = await call("/api/login", 200, { email, password });
  const set = login.headers.get("set-cookie");
  for (const flag of [
    "__Host-studio=",
    "Secure",
    "HttpOnly",
    "SameSite=Strict",
  ])
    assert.ok(set.includes(flag));
  cookie = set.split(";")[0];
  const s = await (await call("/api/studio", 200)).json();
  const marker = "Private test headline";
  s.content.settings.headline = marker;
  const draft = {
    kind: "draft",
    base: s.id,
    content: s.content,
    note: "Integration test",
  };
  await call("/api/save", 200, draft);
  await call("/api/save", 409, draft);
  assert.ok((await (await call("/?preview=1", 200)).text()).includes(marker));
  assert.ok(!(await (await call("/", 200)).text()).includes(marker));
  await call("/api/contact", 200, {
    name: "Example",
    email,
    message: "Local enquiry",
    topic: "Work",
    budget: "",
    brief: "",
    website: "",
  });
  const stats = await (await call("/api/stats", 200)).json();
  assert.equal(stats.leads.length, 1);
  await call("/api/logout", 200, {});
  await call("/api/studio", 403);
  assert.ok(!(await (await call("/?preview=1", 200)).text()).includes(marker));
  const second = await call("/api/login", 200, { email, password });
  cookie = second.headers.get("set-cookie").split(";")[0];
  await db.prepare("UPDATE admin_sessions SET expires=0").run();
  await call("/api/stats", 403);
  // The Workers clock may cross a rate-limit window while the suite runs.
  await db.prepare("DELETE FROM throttle").run();
  for (let i = 0; i < 8; i++) await call("/api/login", 401, {});
  await call("/api/login", 429, {});
  console.log("Worker tests passed with isolated storage.");
} finally {
  await mf.dispose();
}
