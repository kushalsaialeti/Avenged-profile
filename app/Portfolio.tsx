"use client";
import { SiteImage } from "@/app/SiteImage";
import { SiteLink, DraftPreview } from "./SiteLink";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Menu,
  ChevronDown,
  X,
  MessageCircle,
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  ExternalLink,
  Layers,
  Boxes,
  Sparkles,
  Plus,
  Search,
  Command,
} from "lucide-react";
import {
  type Content,
  type Row,
  lines,
  commas,
  safeLink,
  enabled,
  liveURL,
  selectedWork,
  jobMode,
  projectSearchText,
  matchesProject,
} from "@/lib/portfolio";
import { track } from "@/lib/request";
import { ProjectGraphic } from "./ProjectGraphic";
import WorkHours from "./WorkHours";
import { IconSettings, TechIcon, Technologies } from "./Tech";
import "./showcase.css";
import SkillStack from "./SkillStack";
import { scrollScenes } from "./scroll-scenes";
import Contact, { Direct } from "./Contact";
import "./polish.css";
import dynamic from "next/dynamic";
import Resume from "./Resume";
import ProjectRail from "./ProjectRail";
import "./work.css";
import "./navigation.css";
import { AssemblyIntro, ReplayIntro } from "./AssemblyIntro";
import {
  CareerHero,
  Capabilities,
  AdditionalTools,
  Journey,
  RecruiterContact,
} from "./Career";
const Cmd = dynamic(() => import("./PortfolioSearch"));

function Brand({ s }: { s: Row }) {
  return (
    <SiteLink className="brand" href="/">
      <SiteImage
        width={56}
        height={40}
        className="brandMark"
        src={safeLink(s.brandIcon) || "/favicon.svg"}
        alt=""
      />
      {s.brand}
    </SiteLink>
  );
}

function Nav({
  data,
  path,
  search,
}: {
  data: Content;
  path: string;
  search: () => void;
}) {
  const { settings: s, lists: l } = data;
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const disclosure = useRef<HTMLButtonElement>(null);
  const closeMenus = () => {
    setOpen(false);
    setMore(false);
  };
  const [current, focus] = useState(path.split("/")[0] || "hero");
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const links = l.navigation.map((n) => {
    const id = n.link.replace(/^(?:\/#?|#)/, "");
    const target =
      l.sections.some((t) => t.kind === id) &&
      (id !== "blog" || l.posts.length > 0) &&
      (id !== "skills" || l.skills.length > 0) &&
      (id !== "work" || l.projects.length > 0);
    const href =
      !path && target
        ? "#" + id
        : n.link === "/#process" && !target
          ? "/services"
          : n.link === "/#skills" && !target
            ? enabled(s, "/resume")
              ? "/resume"
              : "/work"
            : safeLink(n.link);
    return { title: n.title, id: n.id, href, key: id || "hero" };
  });
  const home = links.find((n) => n.key === "hero") ?? {
    title: s.homeLabel,
    id: "start",
    href: path || !l.sections.some((t) => t.kind === "hero") ? "/" : "#hero",
    key: "hero",
  };
  const rest = links.filter((n) => n.key !== "hero");
  const primary = [home, ...rest.slice(0, 3)];
  const secondary = rest.slice(3);
  const navItem = (n: typeof home) => (
    <SiteLink
      key={n.id}
      href={n.href}
      aria-current={
        current === n.key ? (path ? "page" : "location") : undefined
      }
      onClick={closeMenus}
    >
      {n.title}
    </SiteLink>
  );
  useEffect(() => {
    const el = header.current!;
    let frame = 0;
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main>.section,main>#hero,main>.cta,main>.careerSection",
      ),
    );
    const ids = [
      "hero",
      ...l.navigation.map((n) => n.link.replace(/^(?:\/#?|#)/, "")),
    ];
    const check = () => {
      frame = 0;
      el.classList.toggle("compact", window.scrollY > 32);
      const extent = document.documentElement.scrollHeight - innerHeight;
      el.style.setProperty(
        "--read",
        String(Math.min(1, scrollY / Math.max(1, extent))),
      );
      if (path) return;
      const active = sections
        .filter(
          (t) =>
            ids.includes(t.id) &&
            t.getBoundingClientRect().top < innerHeight * 0.38,
        )
        .pop();
      focus(active?.id || "hero");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    const close = (e: Event) => {
      if (!el.contains(e.target as Node)) setOpen(false);
      if (!(e.target as Element).closest(".navMore, .morePanel"))
        setMore(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        disclosure.current?.getAttribute("aria-expanded") === "true"
      ) {
        setMore(false);
        disclosure.current.focus();
        return;
      }
      if (
        e.key === "Escape" &&
        menu.current?.getAttribute("aria-expanded") === "true"
      ) {
        setOpen(false);
        menu.current.focus();
      }
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
    };
  }, [path, l.navigation]);
  useEffect(() => {
    const el = header.current!;
    const bar = el.querySelector("nav")!;
    const update = () => {
      const item = bar.querySelector<HTMLElement>(
        ":scope > [aria-current], .navMore[data-current=true]",
      );
      bar.style.setProperty("--active-x", (item?.offsetLeft || 0) + "px");
      bar.style.setProperty("--active-w", (item?.offsetWidth || 0) + "px");
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(bar);
    return () => ro.disconnect();
  }, [open, current]);
  return (
    <header className={"nav" + (open ? " expanded" : "")} ref={header}>
      <div className="wrap navInner">
        <Brand s={s} />
        <div className="navGroup">
          <nav
            id="menu"
            data-lenis-prevent
            aria-label="Main navigation"
            className={open ? "open" : ""}
          >
            <i className="activePill" aria-hidden="true" />
            {primary.map(navItem)}
            {secondary.length > 0 && (
              <>
                <button
                  type="button"
                  ref={disclosure}
                  className="navMore"
                  aria-expanded={more}
                  aria-controls="more-links"
                  data-current={secondary.some((n) => n.key === current)}
                  onClick={() => setMore(!more)}
                >
                  {s.moreLabel} <ChevronDown size={15} />
                </button>
                <div id="more-links" className="morePanel" hidden={!more}>
                  {secondary.map(navItem)}
                </div>
              </>
            )}
          </nav>
          {s.showSearch !== "no" && (
            <button
              type="button"
              className="navSearch"
              aria-label={s.searchLabel}
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+k Meta+k"
              onClick={() => {
                closeMenus();
                search();
              }}
            >
              <Search size={19} strokeWidth={2.15} />
            </button>
          )}
        </div>
        <SiteLink
          className="btn navContact magnetic"
          href={(enabled(s, s.navURL) && safeLink(s.navURL)) || "/contact"}
          onClick={closeMenus}
        >
          <MessageCircle size={17} strokeWidth={2.15} />
          {s.navContact || s.primary}
        </SiteLink>
        <button
          className="hamb"
          ref={menu}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => {
            setMore(false);
            setOpen(!open);
          }}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {s.showProgress !== "no" && (
        <div aria-hidden="true" className="readLine" />
      )}
    </header>
  );
}
function Hero({ data }: { data: Content }) {
  const { settings: s, lists: l } = data;
  const featured = l.projects.filter((r) => r.featured === "yes");
  const available =
    s.available === "yes" &&
    (s.showGlobe === "no" ||
      !l.zones.length ||
      l.zones.some((z) => z.available !== "no"));
  function heroLink(url: string, fallback: string) {
    if (
      url === "#work" &&
      (!l.projects.length || !l.sections.some((t) => t.kind === "work"))
    )
      return "/work";
    if (
      url === "#services" &&
      (!l.services.length || !l.sections.some((t) => t.kind === "services"))
    )
      return enabled(s, "/services") && l.services.length ? "/services" : "";
    return (enabled(s, url) && safeLink(url)) || fallback;
  }
  const primary = heroLink(s.primaryURL, "/contact");
  const secondary = heroLink(s.secondaryURL, "/work");
  const firstProject = selectedWork(l.projects, s)[0];
  return (
    <section id="hero" className="hero wrap">
      <div className="heroCopy">
        {s.showBadge !== "no" && (
          <div
            className="eyebrow availability arrive"
            data-available={available}
          >
            <span className="availabilityPhoto">
              {s.showPortrait !== "no" && (
                <SiteImage
                  className="profileBadge"
                  width={48}
                  height={48}
                  alt={s.name}
                  src={safeLink(s.portrait) || "/kushal.jpeg"}
                />
              )}
              <i className={available ? "on" : ""} />
            </span>
            {available ? s.availability : s.unavailable}
          </div>
        )}
        <h1>
          {[...lines(s.headline), ...lines(s.highlight)]
            .filter(Boolean)
            .map((t, i) => (
              <span className="headlineRow" key={i}>
                <span
                  className={
                    "headlineText" +
                    (i >= lines(s.headline).length ? " accent" : "")
                  }
                >
                  {t}{" "}
                </span>
              </span>
            ))}
        </h1>
        <p className="arrive">{s.intro}</p>
        {(s.showPrimary !== "no" || s.showSecondary !== "no") && (
          <div className="buttons arrive">
            {s.showPrimary !== "no" && primary && (
              <SiteLink className="btn magnetic" href={primary}>
                {s.primary === "See client work" &&
                firstProject?.type !== "Client"
                  ? s.allProjects
                  : s.primary}
                {primary.startsWith("#") ? (
                  <ArrowDown size={17} />
                ) : (
                  <ArrowUpRight size={18} />
                )}
              </SiteLink>
            )}
            {s.showSecondary !== "no" && secondary && (
              <SiteLink className="btn outline magnetic" href={secondary}>
                {s.secondary}
                {secondary.startsWith("#") ? (
                  <ArrowDown size={16} />
                ) : (
                  <ArrowRight size={16} />
                )}
              </SiteLink>
            )}
          </div>
        )}
        {s.reply && <div className="reply">{s.reply}</div>}
      </div>
      <WorkHours
        s={s}
        zones={l.zones}
        projects={
          s.showCardProjects === "no"
            ? []
            : featured.length
              ? featured
              : l.projects.slice(0, 2)
        }
      />
    </section>
  );
}
function Strip({ s }: { s: Row }) {
  const items = lines(s.highlights);
  if (!items.length) return null;
  return (
    <div className="strip">
      <div className="ticker">
        {[0, 1].map((t) => (
          <div key={t} aria-hidden={!!t}>
            {Array.from({ length: Math.ceil(8 / items.length) }).map((_, n) =>
              items.map((label, i) => {
                return (
                  <span key={n + "-" + i} aria-hidden={!!n || !!t}>
                    <TechIcon name={label} />
                    {label}
                  </span>
                );
              }),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
function Cover({ r }: { r: Row }) {
  const [hover, set] = useState(false);
  const src = safeLink(r.image);
  return (
    <div
      className={"cover " + r.slug}
      style={{ viewTransitionName: "case-" + r.slug }}
      onMouseEnter={() => set(true)}
      onMouseLeave={() => set(false)}
    >
      {src ? (
        <SiteImage
          src={src}
          sizes="(max-width: 780px) 90vw, 44vw"
          loading="lazy"
          alt={r.alt || r.title}
        />
      ) : (
        <div className="graphic">
          <ProjectGraphic slug={r.slug} />
          <b>{r.title}</b>
        </div>
      )}
      {safeLink(r.video) && hover && (
        <video src={r.video} autoPlay muted loop playsInline />
      )}
    </div>
  );
}
function WorkTitle({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  const end = words.pop();
  return (
    <>
      {words.length > 0 && words.join(" ") + " "}
      <em>{end}</em>
    </>
  );
}
function Work({
  rows,
  s,
  archive = false,
}: {
  rows: Row[];
  s: Row;
  archive?: boolean;
}) {
  const [filter, change] = useState("All"),
    [search, set] = useState("");
  const filtered = archive
    ? rows.filter(
        (r) =>
          (filter === "All" || filter === r.type) &&
          (!search.trim() || matchesProject(projectSearchText(r), search)),
      )
    : rows;
  return (
    <>
      {archive && s.showWorkFilters !== "no" && (
        <div className="filters">
          <div className="options">
            {Array.from(
              new Set(["All", ...rows.map((r) => r.type).filter(Boolean)]),
            ).map((f) => (
              <button
                key={f}
                aria-pressed={f === filter}
                onClick={() => change(f)}
              >
                {f === "All" ? s.allFilter : f}
              </button>
            ))}
          </div>
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search projects"
              value={search}
              placeholder={s.projectSearch}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        </div>
      )}
      {filtered.length ? (
        <ProjectRail
          key={filtered.map((r) => r.id).join("/")}
          rows={filtered}
          s={s}
        />
      ) : (
        <div className="emptyWork">
          <p role="status">{s.noProjects}</p>
          {rows.length > 0 && (
            <button
              type="button"
              className="under"
              onClick={() => {
                set("");
                change("All");
              }}
            >
              {s.clearProjectFilters}
            </button>
          )}
        </div>
      )}
    </>
  );
}
function Services({ data, full = false }: { data: Content; full?: boolean }) {
  const [currency, choose] = useState("inr");
  const { lists: l, settings: s } = data;
  const pricing =
    s.showPricing !== "no" && l.services.some((r) => r.inr || r.usd);
  return (
    <>
      {pricing && (
        <div className="options currency">
          {["inr", "usd"].map((c) => (
            <button
              key={c}
              aria-pressed={c === currency}
              onClick={() => choose(c)}
            >
              {c === "inr" ? "INR ₹" : "USD $"}
            </button>
          ))}
        </div>
      )}
      <div className="offergrid">
        {l.services.map((r, i) => {
          const Icon = [Layers, Boxes, Sparkles][i % 3];
          return (
            <SiteLink
              className="offer reveal"
              href={"/contact?service=" + encodeURIComponent(r.title)}
              key={r.id}
            >
              <Icon size={29} strokeWidth={1.65} />
              <span className="eyebrow">{r.eyebrow}</span>
              <h3>{r.title}</h3>
              <p>{r.summary}</p>
              {full && (
                <>
                  <ul>
                    {lines(r.includes).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                  <strong>{r.timeline}</strong>
                </>
              )}
              <div className="quote">
                {pricing && r[currency]
                  ? s.pricePrefix +
                    " " +
                    (currency === "inr" ? "₹" : "$") +
                    r[currency]
                  : s.quoteLabel}
                <ArrowUpRight size={16} />
              </div>
            </SiteLink>
          );
        })}
      </div>
      <p className="scope">
        {s.scopeText} {full && s.helpText}{" "}
        {!full && (
          <SiteLink className="under" href="/services">
            {s.packageLabel}
          </SiteLink>
        )}
      </p>
    </>
  );
}
function Process({ items }: { items: Row[] }) {
  return (
    <div className="steps">
      <div className="progressLine" />
      {items.map((r, i) => (
        <article key={r.id} className="reveal">
          <span className="stepIndex">{String(i + 1).padStart(2, "0")}</span>
          <div className="eyebrow">{r.eyebrow}</div>
          <h3>{r.title}</h3>
          <p>{r.summary}</p>
        </article>
      ))}
    </div>
  );
}
function Posts({ items, s }: { items: Row[]; s: Row }) {
  const [tag, set] = useState("All");
  return (
    <>
      {s.showTags !== "no" && items.length > 2 && (
        <div className="options">
          {Array.from(
            new Set(["All", ...items.flatMap((p) => commas(p.tags))]),
          ).map((t) => (
            <button key={t} aria-pressed={tag === t} onClick={() => set(t)}>
              {t === "All" ? s.allFilter : t}
            </button>
          ))}
        </div>
      )}
      {items
        .filter((r) => tag === "All" || commas(r.tags).includes(tag))
        .map((r) => (
          <SiteLink className="post reveal" href={"/blog/" + r.slug} key={r.id}>
            <div className="eyebrow">
              {r.tags && r.tags + " · "}
              {Math.max(
                1,
                Math.ceil((r.body || "").split(/\s+/).length / 210),
              )}{" "}
              {s.readTimeLabel}
            </div>
            <h3>
              {r.title}
              <ArrowUpRight size={20} />
            </h3>
            <p>{r.summary}</p>
          </SiteLink>
        ))}
    </>
  );
}
function CTA({ s }: { s: Row }) {
  if (jobMode(s)) return <RecruiterContact s={s} />;
  const words = lines(s.contactTitle);
  return (
    <div className="cta wrap reveal" id="contact">
      <h2>
        {words.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </h2>
      <p>{s.contactText}</p>
      <div className="buttons">
        <SiteLink
          className="btn magnetic"
          href={(enabled(s, s.ctaURL) && safeLink(s.ctaURL)) || "/contact"}
        >
          {s.ctaPrimary}
          <ArrowUpRight size={18} />
        </SiteLink>
        {s.showPlanner !== "no" && s.showServices !== "no" && (
          <SiteLink
            className="btn outline magnetic"
            href={safeLink(s.plannerURL) || "/services#brief"}
          >
            {s.ctaSecondary}
          </SiteLink>
        )}
      </div>
      <Direct s={s} />
    </div>
  );
}
function Home({ data }: { data: Content }) {
  const { settings: s, lists: l } = data;
  const featured = selectedWork(l.projects, s);
  const job = jobMode(s);
  return (
    <>
      {l.sections.map((r) => {
        const k = r.kind;
        if (job && k === "hero") return <CareerHero key={r.id} data={data} />;
        if (job && k === "skills" && s.showLayers !== "yes")
          return <Capabilities key={r.id} data={data} />;
        if (job && k === "journey") return <Journey key={r.id} data={data} />;
        if (k === "hero") return <Hero key={r.id} data={data} />;
        if (k === "strip") return <Strip s={s} key={r.id} />;
        if (k === "contact") return <CTA s={s} key={r.id} />;
        const items = k === "work" ? l.projects : k === "blog" ? l.posts : l[k];
        if (items && !items.length) return null;
        return (
          <section
            className={"wrap section " + k}
            id={k === "custom" ? r.id : k}
            key={r.id}
          >
            <div className="sectionTitle reveal">
              <div>
                <div className="eyebrow">{r.eyebrow}</div>
                <h2>
                  {k === "work" && !job ? (
                    <WorkTitle text={r.title} />
                  ) : (
                    r.title
                  )}
                </h2>
              </div>
              {k === "blog" && (
                <SiteLink className="under" href="/blog">
                  {s.allPosts}
                </SiteLink>
              )}
            </div>
            {r.description && <p className="bodytext">{r.description}</p>}
            {k === "work" && (
              <>
                <Work s={s} rows={featured} />
                <div className="workArchiveLink">
                  <SiteLink className="btn outline" href="/work">
                    {l.projects.length > 1
                      ? s.seeAllProjects.replace(
                          "{count}",
                          String(l.projects.length),
                        )
                      : s.allProjects}
                    <ArrowRight size={17} />
                  </SiteLink>
                </div>
              </>
            )}
            {k === "services" && <Services data={data} />}
            {k === "process" && <Process items={items} />}
            {k === "skills" && (
              <SkillStack
                linkLabel={s.skillLink}
                layersVisible={s.showLayers !== "no"}
                items={items}
              />
            )}
            {job && k === "skills" && <AdditionalTools data={data} />}
            {k === "testimonials" && (
              <div className="offergrid">
                {items.map((t) => (
                  <article className="offer" key={t.id}>
                    {safeLink(t.image) && (
                      <SiteImage
                        width={60}
                        height={60}
                        className="avatar"
                        src={t.image}
                        alt=""
                      />
                    )}
                    <p>“{t.summary}”</p>
                    <strong>{t.title}</strong>
                    <div>{t.role}</div>
                    {safeLink(t.link) && (
                      <SiteLink className="under" href={t.link}>
                        {s.viewProject}
                      </SiteLink>
                    )}
                  </article>
                ))}
              </div>
            )}
            {k === "blog" && (
              <Posts
                s={s}
                items={items.slice(0, Number(s.homePostLimit) || 3)}
              />
            )}
            {k === "about" && (
              <div className="aboutSplit">
                <SiteImage
                  src={safeLink(s.portrait) || "/kushal.jpeg"}
                  loading="lazy"
                  alt={s.name}
                />
                <div>
                  <p>{s.bio}</p>
                  <div className="buttons">
                    {enabled(s, "/about") && (
                      <SiteLink className="under" href="/about">
                        {s.moreAbout}
                      </SiteLink>
                    )}
                    {enabled(s, "/resume") && (
                      <SiteLink className="under" href="/resume">
                        {s.viewResume}
                      </SiteLink>
                    )}
                  </div>
                </div>
              </div>
            )}
            {k === "custom" && safeLink(r.image) && (
              <SiteImage className="customImage" src={r.image} alt={r.title} />
            )}
            {r.button && safeLink(r.link) && (
              <SiteLink className="btn outline" href={r.link}>
                {r.button}
              </SiteLink>
            )}
          </section>
        );
      })}
    </>
  );
}
function Story({ r, projects, s }: { r: Row; s: Row; projects: Row[] }) {
  const next = projects[(projects.indexOf(r) + 1) % projects.length];
  return (
    <article className="wrap story">
      <SiteLink className="eyebrow" href="/work">
        {s.caseLabel} · {r.type}
      </SiteLink>
      <h1 className="arrive">
        {r.title === "MakeAWish" ? (
          <>
            Make<span className="accent">A</span>Wish
          </>
        ) : (
          r.title
        )}
      </h1>
      <p className="deck">{r.summary}</p>
      <div className="facts">
        {[
          [s.roleLabel, r.role],
          [s.stackLabel, s.showStack !== "no" ? r.stack : ""],
          [s.timelineLabel, r.timeline],
        ].map(
          ([label, v], i) =>
            v && (
              <div key={i}>
                <div className="eyebrow">{label}</div>
                {i === 1 ? <Technologies stack={v} /> : v}
              </div>
            ),
        )}
      </div>
      <Cover r={r} />
      {safeLink(r.video) && (
        <video className="customImage" controls src={r.video} />
      )}
      {r.problem && (
        <section>
          <h2>{s.problemTitle}</h2>
          <p>{r.problem}</p>
        </section>
      )}
      {r.steps && (
        <section>
          <h2>
            {r.status === "In development" ? s.approachTitle : s.stepsTitle}
          </h2>
          <ol>
            {lines(r.steps).map((v, i) => (
              <li key={i}>{v}</li>
            ))}
          </ol>
        </section>
      )}
      {lines(r.gallery).map(
        (v) =>
          safeLink(v) && (
            <SiteImage
              className="customImage"
              key={v}
              src={v}
              alt={r.title + " gallery"}
            />
          ),
      )}
      {r.result && (
        <section>
          <h2>
            {r.status === "In development" ? s.progressTitle : s.resultTitle}
          </h2>
          <p>{r.result}</p>
        </section>
      )}
      <div className="facts">
        {lines(r.metrics).map((m, i) => (
          <h3 key={i}>{m}</h3>
        ))}
      </div>
      <div className="buttons">
        {liveURL(r, s) && (
          <SiteLink
            className="btn"
            href={r.link}
            rel="noreferrer"
            target="_blank"
          >
            {r.liveLabel || s.liveLabel} <ExternalLink size={16} />
          </SiteLink>
        )}
        {safeLink(r.repo) && (
          <SiteLink className="btn outline" href={r.repo}>
            {s.codeLabel}
          </SiteLink>
        )}
        {(!jobMode(s) || s.showCTA === "no") && (
          <SiteLink className="under" href="/contact">
            {s.similarProject}
          </SiteLink>
        )}
      </div>
      {next !== r && (
        <SiteLink className="next" href={"/work/" + next.slug}>
          <span className="eyebrow">{s.nextProject}</span>
          <h2>{next.title}</h2>
        </SiteLink>
      )}
    </article>
  );
}
function Article({ r, s }: { r: Row; s: Row }) {
  return (
    <article className="wrap story article">
      <SiteLink href="/blog" className="eyebrow">
        {s.writingLabel}
        {r.tags && " · " + r.tags}
      </SiteLink>
      <h1>{r.title}</h1>
      <p className="deck">{r.summary}</p>
      {safeLink(r.image) && (
        <SiteImage src={r.image} alt="" className="customImage" />
      )}
      {lines(r.body).map((v, i) =>
        v.startsWith("## ") ? (
          <h2 key={i}>{v.slice(3)}</h2>
        ) : (
          <p key={i}>{v}</p>
        ),
      )}
      <SiteLink className="under" href="/blog">
        {s.moreWriting}
      </SiteLink>
    </article>
  );
}

function About({ data }: { data: Content }) {
  const { settings: s, lists: l } = data;
  return (
    <section className="wrap story">
      <div className="eyebrow">
        {s.role} · {s.location}
      </div>
      <h1>{s.name}</h1>
      <div className="aboutSplit">
        <SiteImage src={safeLink(s.portrait) || "/kushal.jpeg"} alt={s.name} />
        <div>
          <p>{s.bio}</p>
          <p className="bodytext">{s.story}</p>
          {enabled(s, "/resume") && (
            <SiteLink href="/resume" className="under">
              {s.viewResume}
            </SiteLink>
          )}
        </div>
      </div>
      {l.timeline.map((t) => (
        <section key={t.id}>
          <div>
            <div className="eyebrow">{t.eyebrow}</div>
            <h3>{t.title}</h3>
          </div>
          <p>{t.summary}</p>
        </section>
      ))}
      {enabled(s, "/uses") && (
        <SiteLink className="under" href="/uses">
          {s.toolkitLink}
        </SiteLink>
      )}
    </section>
  );
}
export default function Portfolio({
  data,
  path,
  preview,
  connected,
  initial,
}: {
  data: Content;
  path: string;
  preview: boolean;
  connected: boolean;
  initial: string;
}) {
  const { settings: s, lists: l } = data;
  const [key, slug] = path.split("/");
  const [cmd, palette] = useState(false);
  const opening =
    !key && jobMode(s) && s.jobAssembly === "yes" && s.motion === "yes";

  const editorial = key === "blog" || (key === "work" && slug);
  const theme =
    s.theme === "Paper and Ink"
      ? "paper"
      : s.theme === "Signal"
        ? "signal"
        : "midnight";
  const style = {
    "--accent": s.accent,
    "--glow": s.glow,
    "--bg": s.background,
    "--surface": s.surface,
    "--fg": s.text,
    "--muted": s.muted,
    "--display": s.font,
  } as CSSProperties;
  useEffect(() => {
    let dispose: (() => void) | undefined,
      off = false,
      depth = 0,
      sent = false;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let stopScenes: (() => void) | undefined;
    const updateMotion = () => {
      stopScenes?.();
      stopScenes = undefined;
      dispose?.();
      dispose = undefined;
      if (s.motion === "yes" && !media.matches) {
        stopScenes = scrollScenes();
        import("./experience")
          .then((m) => {
            if (!off && !media.matches && !dispose)
              dispose = m.start(s.smoothScroll !== "no", s.showTilt !== "no");
          })
          .catch(() =>
            console.warn(
              "Enhanced motion unavailable. Native scrolling is active.",
            ),
          );
      }
    };
    updateMotion();
    media.addEventListener("change", updateMotion);
    const shortcuts = (e: KeyboardEvent) => {
      if (
        s.showSearch !== "no" &&
        (e.ctrlKey || e.metaKey) &&
        !document.querySelector("dialog.projectDialog[open]") &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        palette((v) => !v);
      }
    };
    const watch = () => {
      depth = Math.max(
        depth,
        Math.min(
          100,
          Math.round(
            ((scrollY + innerHeight) / document.documentElement.scrollHeight) *
              100,
          ),
        ),
      );
    };
    const visible: Record<string, number> = {},
      totals: Record<string, number> = {};
    const record = (id: string) => {
      if (visible[id]) {
        totals[id] = (totals[id] || 0) + performance.now() - visible[id];
        delete visible[id];
      }
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) visible[e.target.id] = performance.now();
          else record(e.target.id);
        }),
      { threshold: 0.25 },
    );
    document
      .querySelectorAll("main>section[id]")
      .forEach((el) => observer.observe(el));
    const log = () => {
      if (sent) return;
      sent = true;
      track("depth", depth);
      Object.keys(visible).forEach(record);
      for (const [id, ms] of Object.entries(totals))
        if (ms > 500) track("section", Math.round(ms / 1000), "/" + id);
    };
    const visibility = () => {
      if (document.hidden) log();
    };
    track("visit");
    watch();
    window.addEventListener("scroll", watch, { passive: true });
    window.addEventListener("keydown", shortcuts);
    window.addEventListener("pagehide", log);
    document.addEventListener("visibilitychange", visibility);

    return () => {
      log();
      off = true;
      media.removeEventListener("change", updateMotion);
      dispose?.();
      stopScenes?.();
      observer.disconnect();
      window.removeEventListener("scroll", watch);
      window.removeEventListener("keydown", shortcuts);
      window.removeEventListener("pagehide", log);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [path, s.motion, s.showSearch, s.showTilt, s.smoothScroll]);
  return (
    <DraftPreview.Provider value={preview}>
      <IconSettings.Provider
        value={{ visible: s.showIcons !== "no", logos: l.logos }}
      >
        <div
          className={
            "site " +
            theme +
            (jobMode(s) ? " career" : "") +
            (s.motion !== "yes" ? " still" : "")
          }
          style={style}
          data-connected={connected && s.showAnalytics !== "no"}
        >
          {preview && <div className="previewBanner">Draft preview</div>}
          {opening && <AssemblyIntro settings={s} />}
          <a href="#main" className="skipContent">
            Skip to content
          </a>
          <Nav data={data} path={path} search={() => palette(true)} />
          <main
            id="main"
            tabIndex={-1}
            className={editorial ? "editorial" : undefined}
          >
            {!key && <Home data={data} />}
            {key === "work" &&
              (slug ? (
                <Story
                  s={s}
                  r={l.projects.find((t) => t.slug === slug)!}
                  projects={l.projects}
                />
              ) : (
                <div className="wrap innerPage workArchive">
                  <div className="eyebrow">{s.portfolioLabel}</div>
                  <h1 className="arrive">
                    <WorkTitle text={s.workTitle} />
                  </h1>
                  <Work s={s} rows={l.projects} archive />
                </div>
              ))}
            {key === "services" && (
              <div className="wrap innerPage packages">
                <div className="eyebrow">{s.servicesLabel}</div>
                <h1 className="arrive">
                  {s.serviceTitle}{" "}
                  {s.serviceHighlight && <mark>{s.serviceHighlight}</mark>}
                  {s.serviceLine && (
                    <>
                      <br />
                      {s.serviceLine}
                    </>
                  )}
                </h1>
                <Services data={data} full />
                {s.showPlanner !== "no" && (
                  <Contact
                    connected={connected && s.showForm !== "no"}
                    data={data}
                  />
                )}
                {s.showFAQ !== "no" && l.faq.length > 0 && (
                  <div className="faq">
                    <h2>{s.faqTitle}</h2>
                    {l.faq.map((r) => (
                      <details key={r.id}>
                        <summary>
                          {r.title}
                          <Plus size={22} />
                        </summary>
                        <p>{r.summary}</p>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            )}
            {key === "contact" && (
              <div className="wrap innerPage">
                <Contact
                  connected={connected && s.showForm !== "no"}
                  key={s.portfolioMode + initial}
                  initial={initial}
                  data={data}
                  standalone
                />
              </div>
            )}
            {key === "blog" &&
              (slug ? (
                <Article s={s} r={l.posts.find((t) => t.slug === slug)!} />
              ) : (
                <div className="wrap innerPage">
                  <div className="eyebrow">{s.blogLabel}</div>
                  <h1>{s.blogTitle}</h1>
                  <Posts s={s} items={l.posts} />
                </div>
              ))}
            {key === "uses" && (
              <div className="wrap story">
                <div className="eyebrow">{s.toolsLabel}</div>
                <h1>{s.usesTitle}</h1>
                {l.tools.map((r) => (
                  <section key={r.id}>
                    <h3>{r.title}</h3>
                    <p>{r.summary}</p>
                  </section>
                ))}
              </div>
            )}
            {key === "about" && <About data={data} />}
            {key === "resume" && <Resume s={s} preview={preview} />}
            {s.showCTA !== "no" &&
              key &&
              !["contact", "resume", "services"].includes(key) && <CTA s={s} />}
          </main>
          {s.showFooter !== "no" && (
            <footer className="wrap">
              <div>
                <Brand s={s} />
                {s.footerNote && <small>{s.footerNote}</small>}
              </div>
              <div className="footlinks">
                {opening && <ReplayIntro label={s.introReplay} />}
                {l.footer.map((r) => (
                  <SiteLink href={r.link} key={r.id}>
                    {r.title}
                  </SiteLink>
                ))}
              </div>
              {s.showSearch !== "no" && (
                <button
                  className="shortcut"
                  onClick={() => palette(true)}
                  aria-label="Search portfolio"
                >
                  <Command size={15} /> K
                </button>
              )}
            </footer>
          )}
          {cmd && <Cmd data={data} onClose={() => palette(false)} />}
        </div>
      </IconSettings.Provider>
    </DraftPreview.Provider>
  );
}
