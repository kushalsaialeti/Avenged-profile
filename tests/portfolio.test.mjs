import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { randomUUID, randomBytes, pbkdf2Sync } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { connect } from "../lib/connection.mjs";
const loginEmail = "owner@example.test";
const password = randomBytes(24).toString("hex");
const salt = randomBytes(16).toString("hex");
const verifier =
  salt + "." + pbkdf2Sync(password, salt, 600000, 32, "sha256").toString("hex");
const testUrl = process.env.TEST_DATABASE_URL;

function migrationCLI(t) {
  const cwd = mkdtempSync(join(tmpdir(), "portfolio-env-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const script = fileURLToPath(
    new URL("../scripts/migrate.mjs", import.meta.url),
  );
  const env = { ...process.env, NODE_ENV: "development" };
  for (const name of [
    "DATABASE_URL",
    "MIGRATION_DATABASE_URL",
    "SUPABASE_CA_PEM",
    "__NEXT_PROCESSED_ENV",
  ])
    delete env[name];
  return {
    write(file, input) {
      writeFileSync(join(cwd, file), input, { mode: 0o600 });
    },
    run(...args) {
      const result = spawnSync(process.execPath, [script, ...args], {
        cwd,
        env,
        encoding: "utf8",
        timeout: 15000,
      });
      if (result.error) throw result.error;
      return { status: result.status, log: result.stdout + result.stderr };
    },
  };
}

test("Migration CLI identifies missing and shadowed URLs without printing credentials", (t) => {
  const cli = migrationCLI(t);
  assert.match(cli.run().log, /DATABASE_URL is missing/);
  cli.write(".env", "DATABASE_URL=https://example.invalid/secret-marker");
  const bad = cli.run("--check");
  assert.equal(bad.status, 1);
  assert.match(bad.log, /Using DATABASE_URL from \.env\./);
  assert.doesNotMatch(bad.log, /secret-marker/);
  cli.write(".env.local", "DATABASE_URL=\n");
  const blank = cli.run();
  assert.equal(blank.status, 1);
  assert.match(blank.log, /DATABASE_URL is empty in \.env\.local/);
  assert.doesNotMatch(blank.log, /secret-marker/);
});

async function server(t, database = "") {
  const root = mkdtempSync(join(tmpdir(), "portfolio-test-"));
  const outbox = join(root, "mail");
  const port = 32000 + Math.floor(Math.random() * 15000);
  const base = "http://127.0.0.1:" + port;
  const app = spawn(
    process.execPath,
    [
      "--import",
      "./tests/transport.mjs",
      "./node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        NODE_ENV: "production",
        DATABASE_URL: database,
        VERCEL: "",
        APP_ORIGIN: "",
        ADMIN_EMAIL: loginEmail,
        ADMIN_VERIFIER: verifier,
        AUTH_SECRET: randomBytes(32).toString("hex"),
        CONTACT_TO: loginEmail,
        TEST_OUTBOX: outbox,
        RESEND_API_KEY: "test",
        RESEND_FROM: "test@example.test",
        CLOUDINARY_API_SECRET: "test",
        CLOUDINARY_API_KEY: "test",
        CLOUDINARY_CLOUD_NAME: "test",
      },
    },
  );
  t.after(async () => {
    if (app.exitCode === null && app.signalCode === null) {
      const closed = once(app, "exit");
      app.kill();
      await closed;
    }
    rmSync(root, { recursive: true, force: true });
  });
  for (let i = 0; i < 100; i++) {
    if (app.exitCode !== null)
      throw Error("Build the application before running tests.");
    if (await fetch(base + "/favicon.svg").catch(() => null)) break;
    await wait(100);
  }
  const page = (path, cookie = "") =>
    fetch(base + path, { headers: { cookie } });
  const api = async (path, body, cookie = "", status = 200, origin = base) => {
    const result = await fetch(base + "/api/" + path, {
      method: body === undefined ? "GET" : "POST",
      redirect: "manual",
      headers: {
        origin,
        cookie,
        "X-Portfolio": "1",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const payload = await result.text();
    assert.equal(
      result.status,
      status,
      path +
        " " +
        result.status +
        " " +
        (result.status >= 400 ? payload.slice(0, 130) : ""),
    );
    const set = result.headers.getSetCookie();
    return {
      data: payload ? JSON.parse(payload) : null,
      set,
      location: result.headers.get("location"),
      cookie: set
        .map((c) => c.split(";")[0])
        .filter((c) => !c.endsWith("="))
        .join("; "),
    };
  };
  const mail = () =>
    JSON.parse(readFileSync(outbox, "utf8").trim().split("\n").at(-1));
  return { page, api, mail };
}

test("Public routes with no credentials, protected routes fail closed", async (t) => {
  const { page, api } = await server(t);
  for (const path of [
    "/",
    "/work",
    "/work/blush-and-bae",
    "/work/intentcart",
    "/blog/no-florals",
    "/services",
    "/contact",
    "/uses",
    "/blog",
    "/resume",
    "/about",
    "/lab",
    "/admin",
  ]) {
    const res = await page(path);
    assert.equal(res.status, 200, path);
    const text = await res.text();
    if (path === "/") {
      const html = text.split("<script>self.__next_f")[0];
      assert.match(html, /Middle East/);
      assert.match(html, /agentic frameworks/);
      const hero = html.slice(
        html.indexOf('id="hero"'),
        html.indexOf('class="strip"'),
      );
      assert.match(hero, /class="earth"/);
      assert.match(hero, /class="showcase"/);
      assert.match(hero, /class="profileBadge"/);
      assert.match(hero, /data-available="true"/);
      assert.match(hero, /class="zoneLeaders"/);
      assert.equal((hero.match(/class="zoneNote"/g) || []).length, 3);
      assert.doesNotMatch(hero, /worldTimes|viewSwitch/);
      assert.equal((html.match(/class="liveLink"/g) || []).length, 3);
      assert.match(html, /fastapi.svg/);
      assert.match(html, /href="https:\/\/cartfinder.vercel.app\/"/);
    }
    if (path === "/contact") assert.match(text, /Message me on LinkedIn/);
    if (path === "/admin") assert.match(text, /Email me a code/);
  }
  assert.equal((await page("/work/does-not-exist")).status, 404);
  await api("studio", undefined, "", 403);
  await api("login", {}, "", 503);
});

test(
  "Next.js API with temporary PostgreSQL and local provider doubles",
  { skip: !testUrl },
  async (t) => {
    const url = new URL(testUrl);
    assert.equal(
      url.hostname,
      "127.0.0.1",
      "TEST_DATABASE_URL must point to a disposable local PostgreSQL server",
    );
    assert.equal(url.search, "");
    const admin = connect(url.href),
      database = "portfolio_test_" + randomBytes(8).toString("hex");
    await admin.unsafe("create database " + database);
    url.pathname = "/" + database;
    const sql = connect(url.href);
    try {
      await t.test(
        "CLI reads .env, checks read-only and migrates via .env.local",
        async (dbTest) => {
          const cli = migrationCLI(dbTest);
          cli.write(".env", "DATABASE_URL=" + url.href);
          cli.write(".env.local", "MIGRATION_DATABASE_URL=\n");
          const check = cli.run("--check");
          assert.equal(check.status, 0, check.log);
          assert.match(check.log, /DATABASE_URL connection OK/);
          const [before] =
            await sql`select to_regnamespace('portfolio') is null as empty`;
          assert.equal(before.empty, true);
          cli.write(".env.local", "MIGRATION_DATABASE_URL=" + url.href);
          const migrated = cli.run();
          assert.equal(migrated.status, 0, migrated.log);
          assert.match(
            migrated.log,
            /Using MIGRATION_DATABASE_URL from \.env\.local/,
          );
          assert.match(migrated.log, /Applied 202612260001_portfolio.sql/);
        },
      );
      await t.test("Portfolio workflow", async (appTest) => {
        const { api, page, mail } = await server(appTest, url.href);
        const credentials = { email: loginEmail, password };
        const challenge = async (remember = false) => {
          const res = await api("login", { ...credentials, remember });
          assert.deepEqual(res.data, { verificationRequired: true });
          assert.equal(mail().to, loginEmail);
          return { jar: res.cookie, code: mail().text.match(/\d{6}/)[0] };
        };
        const verify = async (c, days) => {
          const res = await api(
            "verify",
            { code: c.code, remember: days === 7 },
            c.jar,
          );
          const cookies = res.set.filter(
            (value) => !value.includes("challenge"),
          );
          assert.equal(cookies.length, 2);
          for (const value of cookies) {
            assert.match(value, /^__Host-portfolio-/);
            for (const field of [
              "httponly",
              "secure",
              "samesite=strict",
              "max-age=" + days * 86400,
            ])
              assert.ok(value.toLowerCase().includes(field), field);
          }
          const [record] = await sql`select expires from portfolio.sessions`;
          assert.ok(
            Math.abs(Number(record.expires) - Date.now() - days * 86400000) <
              5000,
          );
          return res.cookie;
        };
        for (const path of ["stats", "studio", "session", "revision/1"])
          await api(path, undefined, "", 403);
        for (const path of [
          "upload",
          "save",
          "remove",
          "upload/complete",
          "lead",
        ])
          await api(path, {}, "", 403);
        await api("login", credentials, "", 403, "https://example.test");
        await api("login", { ...credentials, password: "invalid" }, "", 401);
        const first = await challenge();
        await api("login", credentials, "", 429);
        await api("studio", undefined, first.jar, 403);
        await api("verify", { code: first.code }, "", 401);
        const a = await verify(first, 7);
        await api("verify", { code: first.code }, first.jar, 401);
        await api("studio", undefined, a.split(";")[0], 403);
        const second = await challenge(true);
        await api("studio", undefined, a);
        const b = await verify(second, 21);
        await api("studio", undefined, a, 403);
        await api("logout", {}, a);
        const { data: studio } = await api("studio", undefined, b);
        assert.equal(studio.id, 0);
        const content = studio.content;
        content.settings.headline = "Unpublished test headline";
        const edit = { content, base: 0, kind: "draft", note: "Test" };
        const { data: draft } = await api("save", edit, b);
        await api("save", edit, b, 409);
        assert.equal(
          (await api("revision/" + draft.id, undefined, b)).data.settings
            .headline,
          content.settings.headline,
        );
        assert.doesNotMatch(
          await (await page("/?preview=1")).text(),
          /Unpublished test headline/,
        );
        assert.match(
          await (await page("/?preview=1", b)).text(),
          /Unpublished test headline/,
        );
        await api("save", { ...edit, content: {}, base: draft.id }, b, 400);
        const { data: published } = await api(
          "save",
          { ...edit, kind: "publish", base: draft.id },
          b,
        );
        assert.match(
          await (await page("/")).text(),
          /Unpublished test headline/,
        );
        await api("track", {
          session: randomUUID(),
          action: "visit",
          path: "/",
          value: 0,
        });
        const contact = {
          name: "Guest",
          email: "guest@example.test",
          topic: "Hiring",
          brief: "",
          budget: "",
          website: "",
          message: "Hello, I have a project.",
        };
        await api("contact", { ...contact, website: "spam" }, "", 400);
        await api("contact", contact);
        assert.equal(mail().reply_to, contact.email);
        await api("contact", { ...contact, email: "failure@example.test" });
        const { data: stats } = await api("stats", undefined, b);
        assert.equal(stats.overview.views, 1);
        assert.equal(stats.leads.length, 2);
        assert.equal(stats.leads.filter((l) => l.notified).length, 1);
        await api("lead", { id: stats.leads[0].id, status: "Replied" }, b);
        assert.equal(
          (await api("stats", undefined, b)).data.leads[0].status,
          "Replied",
        );
        const file = { name: "demo.webp", size: 400, type: "image/webp" };
        await api("upload", { ...file, size: 12000001 }, b, 400);
        const { data: upload } = await api("upload", file, b);
        assert.ok(upload.fields.signature);
        await api(
          "upload/complete",
          { ...upload.ticket, name: "tampered.webp" },
          b,
          403,
        );
        const { data: media } = await api("upload/complete", upload.ticket, b);
        const path = "media/" + media.id;
        assert.equal(
          (await api(path, undefined, "", 307)).location,
          "https://res.cloudinary.com/test/image/upload/" +
            upload.fields.public_id +
            ".webp",
        );
        const old = content.settings.portrait;
        content.settings.portrait = "/api/" + path;
        const { data: withImage } = await api(
          "save",
          { ...edit, base: published.id },
          b,
        );
        await api("remove", { id: media.id }, b, 409);
        content.settings.portrait = old;
        const { data: withoutImage } = await api(
          "save",
          { ...edit, base: withImage.id },
          b,
        );
        await api("remove", { id: media.id }, b);
        content.settings.portrait = "/api/" + path;
        await api(
          "save",
          { ...edit, base: withoutImage.id, kind: "publish" },
          b,
          409,
        );
        await api(path, undefined, "", 404);
        await appTest.test(
          "Validate cities, migrate old backups and honor publishing controls",
          async () => {
            content.settings.portrait = old;
            const start = withoutImage.id;
            const invalid = structuredClone(content);
            invalid.lists.zones[0].zone = "Invalid/Clock";
            await api(
              "save",
              { ...edit, base: start, content: invalid },
              b,
              400,
            );
            invalid.lists.zones[0].zone = "Asia/Kolkata";
            invalid.lists.zones[0].latitude = "91";
            await api(
              "save",
              { ...edit, base: start, content: invalid },
              b,
              400,
            );
            const legacy = structuredClone(content);
            delete legacy.settings.showGlobe;
            for (const key of ["zones", "logos", "footer"])
              delete legacy.lists[key];
            const { data: prior } = await api(
              "save",
              { ...edit, base: start, content: legacy },
              b,
            );
            const { data: updated } = await api("studio", undefined, b);
            assert.equal(updated.content.lists.zones[0].region, "India");
            assert.equal(
              updated.content.settings.headline,
              content.settings.headline,
            );
            const changes = structuredClone(content);
            changes.settings.available = "no";
            changes.settings.mobileFirst = "Globe";
            changes.lists.projects[0].live = "no";
            changes.lists.projects[1].liveLabel = "Go shopping";
            changes.lists.zones[0].title = "City override";
            changes.lists.logos = [
              { id: "test-image", title: "Python", image: "/favicon.svg" },
            ];
            const { data: partial } = await api(
              "save",
              { ...edit, base: prior.id, content: changes },
              b,
            );
            const preview = await (await page("/?preview=1", b)).text();
            assert.ok(
              preview.includes("City override") &&
                preview.includes("Go shopping"),
            );
            assert.match(preview, /data-available="false"/);
            assert.match(
              preview,
              /class="availabilityMap".*class="heroScene"/s,
            );
            assert.doesNotMatch(preview, /class="online"/);
            assert.equal((preview.match(/class="liveLink"/g) || []).length, 2);
            assert.ok(
              !(await (await page("/")).text()).includes("City override"),
            );
            for (const key of [
              "showGlobe",
              "showIcons",
              "showLive",
              "showLab",
              "showForm",
              "showAnalytics",
              "showFooter",
              "showSearch",
              "showLayers",
              "showServices",
            ])
              changes.settings[key] = "no";
            await api(
              "save",
              { ...edit, kind: "publish", base: partial.id, content: changes },
              b,
            );
            const home = await (await page("/")).text();
            assert.ok(
              !/class="(earth|techMark|liveLink|stackScene|availabilityMap|zoneNote|shortcut)"/.test(
                home,
              ),
            );
            assert.match(home, /class="showcase"/);
            assert.ok(!home.includes("<footer"));
            assert.equal((await page("/lab")).status, 404);
            assert.equal((await page("/services")).status, 404);
            await api("contact", contact, "", 403);
            await api("track", {
              session: randomUUID(),
              action: "visit",
              path: "/",
              value: 0,
            });
            assert.equal(
              (await api("stats", undefined, b)).data.overview.views,
              1,
            );
          },
        );
        await api("logout", {}, b);
        await api("studio", undefined, b, 403);
        const expired = await challenge();
        await sql`update portfolio.challenges set expires=0`;
        await api("verify", { code: expired.code }, expired.jar, 401);
        const locked = await challenge();
        const wrong = locked.code === "000000" ? "000001" : "000000";
        for (let i = 0; i < 5; i++)
          await api("verify", { code: wrong }, locked.jar, 401);
        await api("verify", { code: locked.code }, locked.jar, 401);
        await sql`update portfolio.challenges set expires=0`;
        const last = await verify(await challenge(), 7);
        await sql`update portfolio.sessions set expires=0`;
        await api("stats", undefined, last, 403);
      });
    } finally {
      await sql.end();
      await admin.unsafe("drop database " + database + " with (force)");
      await admin.end();
    }
  },
);
