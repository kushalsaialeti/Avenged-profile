import test from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { randomUUID, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { connect } from "../lib/connection.mjs";
import {
  seed,
  publicContent,
  withDefaults,
  validContent,
  zoneStatus,
  zoneAvailable,
  pageEnabled,
  enabled,
  projectSearchText,
  matchesProject,
  selectedWork,
  settingFields,
  copySections,
} from "../lib/portfolio.ts";
const loginEmail = "owner@example.test";
const testUrl = process.env.TEST_DATABASE_URL;

test("The intro ships six car parts and shared wheel and hand meshes", () => {
  const asset = new URL("../public/assembly.glb.gz", import.meta.url);
  const glb = gunzipSync(readFileSync(asset));
  assert.equal(glb.toString("ascii", 0, 4), "glTF");
  assert.equal(glb.readUInt32LE(4), 2);
  assert.equal(glb.readUInt32LE(8), glb.length);
  const gltf = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
  assert.ok(gltf.buffers.every((buffer) => !buffer.uri));
  for (const name of [
    "body",
    "canopy",
    "frame",
    "lamps",
    "driveline",
    "engine",
    "rim",
    "hand",
  ]) {
    const node = gltf.nodes.find((part) => part.name === name);
    assert.ok(node, `Missing ${name}`);
    const { attributes, indices } = gltf.meshes[node.mesh].primitives[0];
    const count = gltf.accessors[attributes.POSITION].count;
    assert.ok(count > 0 && gltf.accessors[indices].count > 0);
    assert.equal(gltf.accessors[attributes.NORMAL].count, count);
    const finish = gltf.accessors[attributes.COLOR_0];
    assert.equal(finish.count, count);
    assert.equal(finish.type, "VEC4");
  }
});

test("CMS intro labels persist and the blog respects visibility and scheduling", () => {
  const legacy = structuredClone(seed);
  for (const fields of Object.values(copySections["Intro animation"]))
    for (const key of Object.keys(fields)) delete legacy.settings[key];
  delete legacy.settings.homePostLimit;
  legacy.settings.jobWriting = "no";
  const draft = withDefaults(legacy);
  assert.equal(draft.settings.phase_lamps, "Ideas");
  assert.equal(draft.settings.jobWriting, "yes");
  Object.assign(draft.settings, {
    introTitle: "From ideas to",
    introAccent: "launch",
    introSignature: "K. Aleti",
    phase_lamps: "Planning",
    phase_frame: "Planning",
    part_lamps: "LED lights",
    homePostLimit: "1",
    blogTitle: "My build log",
  });
  assert.ok(validContent(draft));
  const visible = publicContent(withDefaults(draft));
  assert.equal(visible.settings.introSignature, "K. Aleti");
  assert.equal(visible.settings.phase_lamps, visible.settings.phase_frame);
  assert.equal(visible.settings.part_lamps, "LED lights");
  assert.equal(
    visible.lists.sections.find((r) => r.kind === "blog").title,
    "My build log",
  );
  assert.equal(visible.lists.posts.length, 2);
  draft.settings.jobWriting = "no";
  const disabled = publicContent(withDefaults(draft));
  assert.equal(disabled.lists.posts.length, 0);
  assert.ok(!pageEnabled(disabled.settings, "/blog"));
  draft.settings.jobWriting = "yes";
  draft.lists.posts[0].visible = "no";
  draft.lists.posts[1].published = "2999-12-01T00:00:00Z";
  const hidden = publicContent(withDefaults(draft));
  assert.equal(hidden.lists.posts.length, 0);
  assert.ok(!hidden.lists.sections.some((r) => r.kind === "blog"));
  assert.ok(!hidden.lists.navigation.some((r) => r.link === "/blog"));
  draft.settings.homePostLimit = "7";
  assert.ok(!validContent(draft));
  draft.settings.homePostLimit = "1";
  draft.settings.phase_lamps = "x".repeat(25);
  assert.ok(!validContent(draft));
});

test("The reviewed introduction upgrades once and preserves edited copy", () => {
  const data = structuredClone(seed);
  delete data.settings.homeProjectLimit;
  Object.assign(data.settings, {
    intro: "I’m Kushal Sai Aleti, a AI full-stack developer based in India.",
    headline: "I build custom\nsolutions and",
    highlight: "agentic frameworks.",
    primary: "Let’s talk",
    primaryURL: "/contact",
    secondary: "Explore work",
    secondaryURL: "#work",
    globeAvailable: "Available to work",
  });
  const upgraded = withDefaults(data);
  for (const key of [
    "intro",
    "headline",
    "highlight",
    "primary",
    "primaryURL",
    "secondary",
    "secondaryURL",
    "globeAvailable",
  ])
    assert.equal(upgraded.settings[key], seed.settings[key]);
  data.settings.intro = "My own introduction";
  data.settings.primaryURL = "/about";
  data.settings.globeAvailable = "Mon to Thu";
  const custom = withDefaults(data);
  assert.equal(custom.settings.intro, data.settings.intro);
  assert.equal(custom.settings.primaryURL, "/about");
  assert.equal(custom.settings.globeAvailable, "Mon to Thu");
  upgraded.settings.globeAvailable = "Available to work";
  assert.deepEqual(withDefaults(upgraded), upgraded);
});

test("The résumé route stays reachable, but links wait for a file", () => {
  const data = structuredClone(seed);
  assert.equal(pageEnabled(data.settings, "/resume"), true);
  for (const file of [
    "",
    "#",
    "/resume",
    "http://example.test/resume.pdf",
    "/api/media/file",
    "https://example.test/cv.pdf",
  ]) {
    data.settings.resume = file;
    const visible = file.startsWith("/api/") || file.startsWith("https://");
    const { lists } = publicContent(data);
    for (const name of ["navigation", "footer"])
      assert.equal(
        lists[name].some((r) => r.link === "/resume"),
        visible,
      );
    assert.equal(enabled(data.settings, "/resume?preview=1"), visible);
  }
  data.settings.showResume = "no";
  assert.equal(enabled(data.settings, "/resume"), false);
  assert.equal(pageEnabled(data.settings, "/resume"), false);
});

test("Both project searches use the same terms and Home limits the ordered selection only", () => {
  const { settings, lists } = publicContent(structuredClone(seed));
  const cards = selectedWork(lists.projects, settings);
  assert.deepEqual(
    cards.map((r) => r.slug),
    ["blush-and-bae", "intentcart"],
  );
  assert.equal(lists.projects.length, 5);
  const index = projectSearchText(cards[0]);
  for (const query of [
    "inventory",
    "  STOCK   ",
    "gift shop",
    "orders",
    "client",
    "Blush & Bae",
    "gift store",
    "Next.js",
  ]) {
    assert.ok(matchesProject(index, query), query);
  }
  assert.ok(!matchesProject(index, "birthday messages"));
  assert.ok(
    matchesProject(
      projectSearchText({ highlights: "Inventory by colour" }),
      "stock color",
    ),
  );
  settings.homeProjectLimit = "1";
  assert.equal(selectedWork(lists.projects, settings).length, 1);
});

test("Work links and previews respect settings, custom navigation and older drafts", () => {
  const data = structuredClone(seed);
  delete data.settings.moreLabel;
  delete data.settings.showPreviews;
  const [work, services, about, process, skills, blog] = data.lists.navigation;
  data.lists.navigation = [work, services, process, skills, about, blog];
  delete data.lists.projects[0].gallery;
  data.lists.projects[1].gallery = "/mine.webp";
  const upgraded = withDefaults(data);
  assert.deepEqual(
    upgraded.lists.navigation.slice(0, 3).map((n) => n.title),
    ["Work", "Services", "About"],
  );
  assert.match(upgraded.lists.projects[0].gallery, /screen-shop/);
  assert.equal(upgraded.lists.projects[1].gallery, "/mine.webp");
  assert.equal(upgraded.settings.showPreviews, "yes");
  upgraded.settings.showLive = "no";
  assert.ok(publicContent(upgraded).lists.projects.every((r) => !r.link));
  data.lists.navigation.reverse();
  assert.deepEqual(withDefaults(data).lists.navigation, data.lists.navigation);
});

test("Retired Lab links disappear from saved portfolios and PDF settings survive", () => {
  const data = structuredClone(seed);
  data.settings.portfolioMode = "Client work";
  for (const list of ["navigation", "footer"])
    data.lists[list].push({ id: "retired", title: "Lab", link: "/lab" });
  data.settings.resume =
    "https://res.cloudinary.com/example/image/upload/cv.pdf";
  const upgraded = publicContent(withDefaults(data));
  for (const list of ["navigation", "footer"])
    assert.ok(upgraded.lists[list].every((row) => row.link !== "/lab"));
  assert.equal(upgraded.settings.resume, data.settings.resume);
  assert.equal(upgraded.settings.pinWorkDetails, "yes");
});
test("Older saves start in job search without overwriting the client layout", () => {
  const previous = structuredClone(seed);
  delete previous.lists.learning;
  delete previous.settings.portfolioMode;
  for (const key of Object.keys(previous.settings)) {
    if (key.startsWith("job")) delete previous.settings[key];
  }
  previous.settings.whatsapp = "https://example.test/whatsapp";
  previous.settings.headline = "My own client headline";
  previous.lists.navigation.reverse();
  assert.ok(validContent(previous));
  const saved = withDefaults(previous);
  const original = structuredClone(saved);
  const job = publicContent(saved);
  assert.deepEqual(
    job.lists.sections.map((r) => r.kind),
    ["hero", "skills", "work", "journey", "blog", "contact"],
  );
  assert.deepEqual(
    job.lists.navigation.map((r) => r.link),
    ["/#skills", "/work", "/#journey", "/blog"],
  );
  assert.equal(job.settings.defaultTopic, "Hiring");
  for (const feature of [
    "showServices",
    "showBudget",
    "showPricing",
    "showPlanner",
    "showSearch",
    "showGlobe",
    "showUses",
    "showBooking",
  ]) {
    assert.equal(job.settings[feature], "no", feature);
  }
  for (const feature of [
    "jobAssembly",
    "showBlog",
    "jobEntrance",
    "jobDeck",
    "showCardProjects",
    "showLayers",
    "motion",
    "smoothScroll",
    "pinWorkDetails",
    "showTilt",
    "showProjectCursor",
  ]) {
    assert.equal(job.settings[feature], "yes", feature);
  }
  for (const list of ["services", "process", "faq", "zones", "tools"])
    assert.equal(job.lists[list].length, 0, list);
  assert.equal(job.settings.whatsapp, "");
  assert.deepEqual(saved, original);
  saved.settings.portfolioMode = "Client work";
  const client = publicContent(saved);
  assert.equal(client.settings.whatsapp, previous.settings.whatsapp);
  assert.equal(client.settings.headline, previous.settings.headline);
  assert.equal(client.lists.services.length, previous.lists.services.length);
  assert.equal(client.lists.zones.length, 3);
  assert.equal(client.settings.showPlanner, "yes");
  assert.deepEqual(
    client.lists.navigation,
    previous.lists.navigation.filter((n) => n.link !== "/resume"),
  );
  assert.deepEqual(client.lists.sections, previous.lists.sections);
  saved.settings.portfolioMode = "Job search";
  assert.deepEqual(publicContent(saved), job);
});
test("The original job layout upgrades once and respects later Studio choices", () => {
  const original = structuredClone(seed);
  delete original.settings.jobEntrance;
  Object.assign(original.settings, {
    jobDeck: "no",
    jobLayers: "no",
    jobEffects: "no",
    jobIntro:
      "I’m a computer science student at SRKR Engineering College. I use React, Node.js and Python to build web apps, APIs and AI search tools.",
  });
  const updated = withDefaults(original);
  assert.equal(updated.settings.jobIntro, seed.settings.jobIntro);
  for (const key of [
    "jobAssembly",
    "jobEntrance",
    "jobDeck",
    "jobLayers",
    "jobEffects",
  ]) {
    assert.equal(updated.settings[key], "yes");
    updated.settings[key] = "no";
  }
  const off = publicContent(withDefaults(updated)).settings;
  assert.equal(off.motion, "no");
  assert.equal(off.showLayers, "no");
  assert.equal(off.jobDeck, "no");
  assert.equal(off.pinWorkDetails, "no");
  original.settings.jobIntro = "I build mobile apps.";
  original.settings.jobLayers = "yes";
  const edited = withDefaults(original).settings;
  assert.equal(edited.jobIntro, original.settings.jobIntro);
  assert.equal(edited.jobDeck, "no");
  assert.equal(edited.jobEffects, "no");
});
test("Optional features and hidden evidence respect the selected layout", () => {
  const data = structuredClone(seed);
  Object.assign(data.settings, {
    jobGlobe: "yes",
    jobWriting: "yes",
    jobChannels: "yes",
    jobTools: "yes",
    jobSearch: "yes",
    jobDeck: "yes",
  });
  data.lists.projects.find((p) => p.slug === "intentcart").visible = "no";
  const job = publicContent(data);
  assert.equal(job.lists.zones.length, 3);
  assert.equal(job.lists.posts.length, 2);
  assert.equal(job.settings.showSearch, "yes");
  assert.equal(job.settings.showBooking, "yes");
  assert.equal(job.settings.motion, "yes");
  assert.equal(job.settings.showServices, "no");
  assert.equal(job.settings.showBudget, "no");
  assert.ok(
    job.lists.learning.every((item) => item.link !== "/work/intentcart"),
  );
  assert.ok(job.lists.skills.every((item) => item.link !== "/work/intentcart"));
  assert.ok(data.lists.skills.some((item) => item.link === "/work/intentcart"));
  assert.equal(data.lists.learning.length, 4);
  assert.ok(job.lists.navigation.find((n) => n.link === "/uses"));
});
test("Globe settings preserve the editor's city list and respect status overrides", () => {
  const data = structuredClone(seed);
  data.settings.portfolioMode = "Client work";
  const s = data.settings,
    zones = data.lists.zones;
  assert.ok(validContent(data));
  assert.deepEqual(
    zones.map((z) => z.zone),
    ["Asia/Kolkata", "Asia/Dubai", "America/New_York"],
  );
  const dubai = zones[1];
  dubai.activeText = "Taking bookings";
  assert.equal(zoneStatus(s, dubai), "Taking bookings");
  s.available = "no";
  assert.equal(zoneAvailable(s, dubai), false);
  assert.equal(zoneStatus(s, dubai), s.globeUnavailable);
  s.available = "yes";
  dubai.available = "no";
  dubai.inactiveText = "Back in June";
  assert.equal(zoneStatus(s, dubai), "Back in June");
  zones.unshift({ ...dubai, id: "extra", region: "Extra", visible: "no" });
  s.zoneLimit = "2";
  assert.deepEqual(
    publicContent(data).lists.zones.map((z) => z.region),
    ["India", "Middle East"],
  );
  delete s.zoneLimit;
  delete s.globeAvailable;
  s.zoneLabel = "My own caption";
  zones[0].visible = "yes";
  const legacy = withDefaults(data);
  assert.equal(legacy.lists.zones.length, 4);
  assert.equal(legacy.settings.zoneLabel, "My own caption");
  assert.equal(legacy.settings.globeAvailable, "Calls by appointment");
  assert.equal(publicContent(legacy).lists.zones.length, 3);
  assert.ok(!settingFields["Globe settings"].includes("showRoutes"));
  assert.ok(copySections["Contact page"]["Google Meet"].bookingAction);
});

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

async function server(
  t,
  database = "",
  sender = "Portfolio <test@example.test>",
) {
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
        ADMIN_VERIFIER: "",
        AUTH_SECRET: randomBytes(32).toString("hex"),
        CONTACT_TO: loginEmail,
        TEST_OUTBOX: outbox,
        RESEND_API_KEY: "test",
        RESEND_FROM: sender,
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
  return { page, api, mail, outbox };
}

function checkClientHomepage(html) {
  assert.match(html, /Middle East/);

  assert.match(html, /Kushal Sai Aleti, a full-stack developer/);

  const hero = html.slice(
    html.indexOf('id="hero"'),
    html.indexOf('class="strip"'),
  );
  assert.match(hero, /class="earth"/);
  assert.match(hero, /class="showcase"/);
  assert.match(hero, /class="profileBadge"/);
  assert.match(hero, /data-available="true"/);
  assert.doesNotMatch(
    hero,
    /zoneLeaders|zoneNote|cityOption|worldwide|Asia Pacific|Africa|Europe/,
  );
  assert.match(hero, /Calls by appointment/);
  assert.match(hero, /See client work/);
  assert.match(hero, /href="#services"/);
  for (const region of ["India", "Middle East", "United States"])
    assert.ok(hero.includes('aria-label="Show ' + region + " ·"), region);
  assert.equal((hero.match(/class="zonePick"/g) || []).length, 3);
  assert.equal((hero.match(/class="zoneReading"/g) || []).length, 1);
  assert.equal((hero.match(/<time>/g) || []).length, 1);
  assert.ok(
    hero.indexOf('class="availabilityMap"') < hero.indexOf('class="heroScene"'),
  );
  assert.doesNotMatch(
    hero,
    /worldTimes|viewSwitch|playToggle|Pause globe rotation/,
  );
  const nav = html.split('<nav id="menu"')[1].split("</nav>")[0];
  assert.equal((nav.split("<button")[0].match(/<a /g) || []).length, 4);
  assert.match(nav, /class="navMore"/);
  assert.match(nav, /class="morePanel"/);
  assert.doesNotMatch(html, /githubActivity|heatmap|href="\/lab"/);
  assert.match(html, /class="navSearch"/);
}

test("Public routes with no credentials, protected routes fail closed", async (t) => {
  const { page, api } = await server(t);
  for (const path of [
    "/",
    "/work",
    "/work/blush-and-bae",
    "/work/intentcart",
    "/blog",
    "/blog/no-florals",
    "/contact",
    "/contact?service=Hiring",
    "/contact?service=Collaboration",
    "/resume",
    "/about",
    "/admin",
  ]) {
    const res = await page(path);
    assert.equal(res.status, 200, path);
    const text = await res.text();
    if (path !== "/admin") assert.match(text, /class="site midnight career"/);
    if (path === "/") {
      const html = text.split("<script>self.__next_f")[0];
      assert.match(html, /Kushal Sai Aleti/);
      assert.match(html, /<dialog[^>]*id="assembly-film"[^>]*data-boot=""/);
      const parts = [
        ...html.matchAll(/data-phase="([^"]+)" data-part="([^"]+)"/g),
      ];
      assert.equal(parts.length, 6);
      assert.deepEqual(
        Object.fromEntries(parts.map(([, phase, part]) => [phase, part])),
        {
          Ideas: "Headlights",
          Research: "Windshield",
          Plan: "Chassis",
          Design: "Bodywork",
          Develop: "Engine",
          Systems: "Drivetrain",
        },
      );
      assert.match(html, /App running/);
      assert.match(html, /class="assemblyExhaust"/);
      assert.match(html, /Skip intro/);
      assert.match(html, /Replay intro/);
      const hero = html.slice(
        html.indexOf('id="hero"'),
        html.indexOf('id="skills"'),
      );
      assert.match(hero, /data-intro="yes"/);
      assert.match(hero, /class="showcase"/);
      assert.equal((hero.match(/class="pass workPass"/g) || []).length, 4);
      assert.match(
        hero,
        /class="careerLead">I built and launched a gift shop’s website\.\s+My search tool covers 74,128 products\./,
      );
      assert.match(html, /Technical skills/);
      assert.match(html, /class="stackScene"/);
      assert.match(html, /class="skillSelector"/);
      assert.match(html, /My B.Tech journey/);
      assert.match(html, /Smart India Hackathon/);
      assert.match(html, /SRKR Engineering College/);
      assert.ok(html.indexOf('id="skills"') < html.indexOf('id="work"'));
      assert.doesNotMatch(
        html,
        /href="\/(?:resume|services|uses)"|class="(?:earth|navSearch|ticker|offergrid|quiz)"/,
      );
      assert.match(html, /href="#journey"/);
      const nav = html.split('<nav id="menu"')[1].split("</nav>")[0];
      assert.equal((nav.split("<button")[0].match(/<a /g) || []).length, 4);
      assert.match(nav, /href="#blog"/);
      assert.match(html, /id="blog"/);
      assert.match(html, /href="\/blog\/no-florals"/);
      assert.match(html, /class="projectRail"/);
      assert.equal((html.match(/class="workVisual"/g) || []).length, 2);
      assert.match(html, /See all 5 projects/);
      assert.match(html, /class="projectPoints"/);
      assert.match(html, /screen-blush.webp/);
      assert.match(html, /class="projectStack"/);
      assert.doesNotMatch(html, /data-tech=/);
      assert.match(
        html,
        /class="techItem"><i class="techMark"[^>]*--logo:#72bcec[^>]*><i [^>]*postgresql\.svg/,
      );
      assert.doesNotMatch(html, /class="exploreCursor"|class="workSegments"/);
      assert.equal((html.match(/class="liveLink"/g) || []).length, 2);
      assert.match(html, /fastapi.svg/);
      assert.match(html, /href="https:\/\/cartfinder.vercel.app\/"/);
    }
    if (path === "/work") {
      const html = text.split("<script>self.__next_f")[0];
      assert.doesNotMatch(html, /id="assembly-film"/);
      assert.equal((html.match(/class="workVisual"/g) || []).length, 5);
    }
    if (path === "/resume") {
      const html = text.split("<script>self.__next_f")[0];
      assert.match(html, /class="resumeMissing"/);
      assert.match(html, /Request my résumé/);
      assert.doesNotMatch(
        html,
        /resumeProject|Print or save PDF|Technical skills/,
      );
    }
    if (path === "/contact") {
      const html = text.split("<script>self.__next_f")[0];
      assert.match(html, /<form id="contactForm"/);
      assert.match(html, /Copy message/);
      assert.match(html, /Message me on LinkedIn/);
      assert.match(html, /Direct links/);
      assert.match(html, /Hiring/);
      assert.match(html, /LinkedIn/);
      assert.doesNotMatch(
        html,
        /Request a reply or meeting|Budget \(optional\)|Project enquiry|WhatsApp|Google Meet|Help me scope it/,
      );
    }
    if (path.startsWith("/contact?service=")) {
      const html = text.split("<script>self.__next_f")[0];
      const prefix = path.endsWith("Hiring") ? "hiring" : "collaboration";
      assert.ok(
        html.includes(
          prefix === "hiring"
            ? seed.settings.jobContactTitle
            : seed.settings.collaborationTitle,
        ),
      );
      assert.ok(html.includes(seed.settings[prefix + "Hint"]));
      assert.doesNotMatch(
        html,
        /Budget \(optional\)|suggested first version|Help me scope it/,
      );
    }
    if (path === "/admin") {
      assert.match(text, /Email me a code/);
      assert.match(text, /Admin email/);
      assert.doesNotMatch(
        text,
        /type="password"|current-password|owner@example\.test/,
      );
    }
  }
  for (const hidden of ["/uses", "/services"])
    assert.equal((await page(hidden)).status, 404, hidden);
  assert.equal((await page("/lab")).status, 404);
  assert.equal((await page("/api/github")).status, 404);
  assert.equal((await page("/work/does-not-exist")).status, 404);
  await api("studio", undefined, "", 403);
  await api("login", {}, "", 503);
});

test("Sign-in rejects a sender name without an address before querying the database", async (t) => {
  const { api } = await server(t, "postgresql://127.0.0.1:1/test", "Portfolio");
  const { data } = await api("login", {}, "", 503);
  assert.equal(data.error, "Sign-in email is not configured.");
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
        const { api, page, mail, outbox } = await server(appTest, url.href);
        const credentials = { email: loginEmail };
        const challenge = async (remember = false) => {
          const res = await api("login", {
            email: "  " + loginEmail.toUpperCase() + " ",
            to: "someone-else@example.test",
            remember,
          });
          assert.deepEqual(res.data, { verificationRequired: true });
          assert.equal(mail().to, loginEmail);
          assert.equal(mail().from, "Portfolio <test@example.test>");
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
        await api("login", { email: "someone-else@example.test" }, "", 401);
        assert.throws(() => readFileSync(outbox), { code: "ENOENT" });
        assert.equal((await sql`select 1 from portfolio.challenges`).length, 0);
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
        content.settings.portfolioMode = "Client work";
        content.settings.headline = "Unpublished test headline";
        content.settings.whatsapp = "https://wa.me/12025550123";
        content.settings.x = "https://x.com/example";
        content.settings.booking = "https://calendar.app.google/example";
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
        checkClientHomepage(
          (await (await page("/")).text()).split("<script>self.__next_f")[0],
        );
        const contactPage = (await (await page("/contact")).text()).split(
          "<script>self.__next_f",
        )[0];
        assert.match(contactPage, /<form id="contactForm"/);
        assert.match(contactPage, /Send message/);
        assert.doesNotMatch(
          contactPage,
          /Copy message|aria-controls="contactForm"/,
        );
        for (const key of ["whatsapp", "linkedin", "x", "booking"])
          assert.ok(
            contactPage.includes('href="' + content.settings[key] + '"'),
            key,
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
            changes.settings.globeUnavailable = "Booked until next month";
            changes.settings.formTitle = "Tell me about your project";
            changes.settings.showX = "no";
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
              preview.split("<script>self.__next_f")[0],
              /Booked until next month/,
            );
            const contactDraft = (
              await (await page("/contact?preview=1", b)).text()
            ).split("<script>self.__next_f")[0];
            assert.match(contactDraft, /Tell me about your project/);
            assert.doesNotMatch(contactDraft, /https:\/\/x.com\/example/);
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
            assert.doesNotMatch(
              await (await page("/contact")).text(),
              /<form id="contactForm"/,
            );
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
