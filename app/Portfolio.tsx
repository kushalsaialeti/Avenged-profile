"use client";
import { SiteImage } from "@/app/SiteImage";
import { SiteLink, DraftPreview } from "./SiteLink";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Menu,
  X,
  MessageCircle,
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  ExternalLink,
  Code2,
  Layers,
  Boxes,
  Sparkles,
  Plus,
  Search,
  FileText,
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

function Nav({ data, path }: { data: Content; path: string }) {
  const { settings: s, lists: l } = data;
  const [open, setOpen] = useState(false);
  const [current, focus] = useState(path.split("/")[0] || "hero");
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const links = l.navigation.map((n) => {
    const id = n.link.replace(/^\/#?/, "");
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
            ? "/resume"
            : safeLink(n.link);
    return { ...n, title: n.title, id: n.id, href, key: id };
  });
  if (!links.some((n) => n.href === "/" || n.href === "#hero"))
    links.unshift({
      title: "Home",
      id: "start",
      href: path || !l.sections.some((t) => t.kind === "hero") ? "/" : "#hero",
      key: "hero",
    });
  useEffect(() => {
    const el = header.current!;
    let frame = 0;
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main>.section,main>.hero,main>.cta",
      ),
    );
    const ids = [
      "hero",
      ...l.navigation.map((n) => n.link.replace(/^\/#?/, "")),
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
    };
    const escape = (e: KeyboardEvent) => {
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
      const item = bar.querySelector<HTMLElement>("[aria-current]");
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
        <nav
          id="menu"
          data-lenis-prevent
          aria-label="Main navigation"
          className={open ? "open" : ""}
        >
          <i className="activePill" aria-hidden="true" />
          {links.map((n) => (
            <SiteLink
              key={n.id}
              href={n.href}
              aria-current={
                current === n.key ? (path ? "page" : "location") : undefined
              }
              onClick={() => setOpen(false)}
            >
              {n.title}
            </SiteLink>
          ))}
          {s.showResume !== "no" && (
            <SiteLink className="mobileResume" href="/resume">
              Résumé
            </SiteLink>
          )}
        </nav>
        <SiteLink
          className="btn navContact magnetic"
          href={(enabled(s, s.navURL) && safeLink(s.navURL)) || "/contact"}
          onClick={() => setOpen(false)}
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
          onClick={() => setOpen(!open)}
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
  const workExists =
    l.projects.length > 0 && l.sections.some((t) => t.kind === "work");
  const secondary =
    !enabled(s, s.secondaryURL) || (s.secondaryURL === "#work" && !workExists)
      ? "/work"
      : safeLink(s.secondaryURL) || "/work";
  return (
    <section id="hero" className="hero wrap">
      <div className="heroCopy">
        <div
          className="eyebrow availability arrive"
          data-available={s.available === "yes"}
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
            <i className={s.available === "yes" ? "on" : ""} />
          </span>
          {s.available === "yes" ? s.availability : s.unavailable}
        </div>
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
        <div className="buttons arrive">
          <SiteLink
            className="btn magnetic"
            href={
              (enabled(s, s.primaryURL) && safeLink(s.primaryURL)) || "/contact"
            }
          >
            {s.primary}
            <ArrowUpRight size={18} />
          </SiteLink>
          <SiteLink className="btn outline magnetic" href={secondary}>
            {s.secondary}
            {secondary.startsWith("#") ? (
              <ArrowDown size={16} />
            ) : (
              <ArrowRight size={16} />
            )}
          </SiteLink>
        </div>
        {s.reply && <div className="reply">{s.reply}</div>}
      </div>
      <WorkHours
        s={s}
        zones={l.zones}
        projects={featured.length ? featured : l.projects.slice(0, 2)}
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
  const filtered = rows.filter(
    (r) =>
      (filter === "All" || filter === r.type) &&
      (r.title + " " + r.stack + " " + r.summary)
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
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
                {f}
              </button>
            ))}
          </div>
          <label className="search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Search projects"
              value={search}
              placeholder="Search work or stack"
              onChange={(e) => set(e.target.value)}
            />
          </label>
        </div>
      )}
      <div className="workgrid">
        {filtered.map((r) => {
          const live = liveURL(r, s),
            href = "/work/" + r.slug;
          return (
            <article className="workcard reveal" key={r.id}>
              <SiteLink
                className="caseCover"
                href={href}
                aria-label={"Read the " + r.title + " case study"}
                onClick={() => track("project", 0, href)}
              >
                <Cover r={r} />
                <span className="openCase">
                  <ArrowUpRight size={19} />
                </span>
                <div className="cardtext">
                  <div>
                    <h3>{r.title}</h3>
                    <span className="tag">
                      {[r.type, r.status].filter(Boolean).join(" · ")}
                    </span>
                  </div>
                  <p>{r.summary}</p>
                  {s.showStack !== "no" && r.stack && (
                    <Technologies stack={r.stack} />
                  )}
                </div>
              </SiteLink>
              <div className="projectActions">
                <SiteLink
                  className="studyLink"
                  href={href}
                  onClick={() => track("project", 0, href)}
                >
                  {s.caseLabel}
                  <ArrowRight size={16} />
                </SiteLink>
                {safeLink(r.repo) && (
                  <SiteLink
                    className="repoLink"
                    href={r.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.codeLabel + " · " + r.title}
                    title={s.codeLabel}
                  >
                    <Code2 size={17} />
                  </SiteLink>
                )}
                {live && (
                  <SiteLink
                    href={live}
                    className="liveLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("project", 0, href + "/live")}
                    aria-label={(r.liveLabel || s.liveLabel) + " · " + r.title}
                  >
                    {r.liveLabel || s.liveLabel}
                    <ExternalLink size={14} />
                  </SiteLink>
                )}
              </div>
            </article>
          );
        })}
        {!filtered.length && <p>No matching projects.</p>}
      </div>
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
                  ? "From " + (currency === "inr" ? "₹" : "$") + r[currency]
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
              {t}
            </button>
          ))}
        </div>
      )}
      {items
        .filter((r) => tag === "All" || commas(r.tags).includes(tag))
        .map((r) => (
          <SiteLink className="post reveal" href={"/blog/" + r.slug} key={r.id}>
            <div className="eyebrow">
              {r.tags} ·{" "}
              {Math.max(1, Math.ceil((r.body || "").split(/\s+/).length / 210))}{" "}
              min read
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
  const featured = l.projects.filter((r) => r.featured === "yes");
  return (
    <>
      {l.sections.map((r) => {
        const k = r.kind;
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
                <h2>{r.title}</h2>
              </div>
              {k === "work" && (
                <SiteLink className="under" href="/work">
                  All projects
                </SiteLink>
              )}
              {k === "blog" && (
                <SiteLink className="under" href="/blog">
                  All posts
                </SiteLink>
              )}
            </div>
            {r.description && <p className="bodytext">{r.description}</p>}
            {k === "work" && (
              <Work
                s={s}
                rows={featured.length ? featured : l.projects.slice(0, 2)}
              />
            )}
            {k === "services" && <Services data={data} />}
            {k === "process" && <Process items={items} />}
            {k === "skills" && (
              <SkillStack layersVisible={s.showLayers !== "no"} items={items} />
            )}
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
                        View project
                      </SiteLink>
                    )}
                  </article>
                ))}
              </div>
            )}
            {k === "blog" && <Posts s={s} items={items.slice(0, 3)} />}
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
                        More about me
                      </SiteLink>
                    )}
                    {enabled(s, "/resume") && (
                      <SiteLink className="under" href="/resume">
                        View résumé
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
        Case study · {r.type}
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
          ["Role", r.role],
          ["Stack", s.showStack !== "no" ? r.stack : ""],
          ["Timeline", r.timeline],
        ].map(
          ([label, v]) =>
            v && (
              <div key={label}>
                <div className="eyebrow">{label}</div>
                {label === "Stack" ? <Technologies stack={v} /> : v}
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
          <h2>The problem</h2>
          <p>{r.problem}</p>
        </section>
      )}
      {r.steps && (
        <section>
          <h2>
            {r.status === "In development"
              ? "How I’m approaching it"
              : "How I built it"}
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
            {r.status === "In development" ? "Current progress" : "The result"}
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
        <SiteLink className="under" href="/contact">
          Discuss a similar project
        </SiteLink>
      </div>
      {next !== r && (
        <SiteLink className="next" href={"/work/" + next.slug}>
          <span className="eyebrow">Next project</span>
          <h2>{next.title}</h2>
        </SiteLink>
      )}
    </article>
  );
}
function Article({ r }: { r: Row }) {
  return (
    <article className="wrap story article">
      <SiteLink href="/blog" className="eyebrow">
        Writing · {r.tags}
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
        More writing
      </SiteLink>
    </article>
  );
}
function About({ data, resume }: { data: Content; resume: boolean }) {
  const { settings: s, lists: l } = data;
  return (
    <section className={"wrap story " + (resume ? "resume" : "")}>
      <div className="eyebrow">
        {s.role} · {s.location}
      </div>
      <h1>{s.name}</h1>
      {resume ? (
        <>
          <div className="buttons">
            <button className="btn" onClick={() => window.print()}>
              <FileText size={17} />
              Print or save PDF
            </button>
            {safeLink(s.resume) && (
              <SiteLink href={s.resume} className="under">
                Download résumé
              </SiteLink>
            )}
            <SiteLink className="under" href="/contact?service=Hiring">
              Hiring enquiry
            </SiteLink>
          </div>
          <p>{s.education}</p>
          <h2>Technical skills</h2>
          {l.skills.map((t) => (
            <p key={t.id}>
              <strong>{t.title}</strong> <Technologies stack={t.stack} />
            </p>
          ))}
          <h2>Selected projects</h2>
          {l.projects.map((t) => (
            <div key={t.id} className="resumeProject">
              <SiteLink className="under" href={"/work/" + t.slug}>
                {t.title}
              </SiteLink>
              <p>
                {t.summary} {t.stack && <Technologies stack={t.stack} />}
              </p>
            </div>
          ))}
          <p>
            {s.email} {s.linkedin} · {s.github}
          </p>
        </>
      ) : (
        <>
          <div className="aboutSplit">
            <SiteImage
              src={safeLink(s.portrait) || "/kushal.jpeg"}
              alt={s.name}
            />
            <div>
              <p>{s.bio}</p>
              <p className="bodytext">{s.story}</p>
              {s.showResume !== "no" && (
                <SiteLink href="/resume" className="under">
                  View résumé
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
              My toolkit
            </SiteLink>
          )}
        </>
      )}
    </section>
  );
}
function Lab({ link, s }: { link: string; s: Row }) {
  const [v, set] = useState(s.labQuery);
  const cap = v.match(/(?:under|below|max)\s*₹?\s*([\d,]+)/i)?.[1],
    avoid = v.match(/(?:no|without)\s+([\w-]+)/i)?.[1];
  return (
    <div className="wrap section lab">
      <div className="eyebrow">Search lab</div>
      <h1>{s.labTitle}</h1>
      <p>{s.labIntro}</p>
      <label>
        Shopping request
        <input value={v} onChange={(e) => set(e.target.value)} />
      </label>
      <div className="tags">
        <span>Price ceiling · {cap ? "₹" + cap : "Any"}</span>
        <span>Exclude · {avoid || "Nothing"}</span>
      </div>
      <SiteLink className="under" href={link}>
        {link === "/work" ? "All projects" : "Read the case study"}
      </SiteLink>
    </div>
  );
}
function Cmd({ data, onClose }: { data: Content; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, set] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const links = [
    ...data.lists.navigation,
    ...data.lists.projects.map((r) => ({
      title: r.title,
      link: "/work/" + r.slug,
    })),
    { title: "Résumé", link: "/resume" },
    { title: "Contact", link: "/contact" },
    { title: "Lab", link: "/lab" },
    { title: "Tools", link: "/uses" },
    ...data.lists.posts.map((r) => ({
      title: r.title,
      link: "/blog/" + r.slug,
    })),
  ].filter(
    (r) =>
      enabled(data.settings, r.link) &&
      r.title.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <dialog
      data-lenis-prevent
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
    >
      <div>
        <div className="buttons">
          <Search />
          <input
            autoFocus
            value={q}
            onKeyDown={(e) => {
              if (e.key === "Enter" && links[0])
                location.href = safeLink(links[0].link);
            }}
            onChange={(e) => set(e.target.value)}
            placeholder="Search pages and projects"
            aria-label="Search pages and projects"
          />
          <button aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>
        {links.map((r, i) => (
          <SiteLink key={i} href={safeLink(r.link)} onClick={onClose}>
            {r.title}
          </SiteLink>
        ))}
        {!links.length && <p>No matches</p>}
      </div>
    </dialog>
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

  const paper = key === "blog" || key === "resume" || (key === "work" && slug);
  const theme = paper
    ? "paper"
    : key === "services"
      ? "signal"
      : s.theme === "Paper and Ink"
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
          className={"site " + theme + (s.motion !== "yes" ? " still" : "")}
          style={style}
          data-connected={connected && s.showAnalytics !== "no"}
        >
          {preview && <div className="previewBanner">Draft preview</div>}
          <a href="#main" className="skipContent">
            Skip to content
          </a>
          <Nav data={data} path={path} />
          <main id="main" tabIndex={-1}>
            {!key && <Home data={data} />}
            {key === "work" &&
              (slug ? (
                <Story
                  s={s}
                  r={l.projects.find((t) => t.slug === slug)!}
                  projects={l.projects}
                />
              ) : (
                <div className="wrap innerPage">
                  <div className="eyebrow">Portfolio</div>
                  <h1 className="arrive">{s.workTitle || "All projects."}</h1>
                  <Work s={s} rows={l.projects} archive />
                </div>
              ))}
            {key === "services" && (
              <div className="wrap innerPage packages">
                <div className="eyebrow">Services</div>
                <h1 className="arrive">
                  {s.serviceTitle || "Pick a"}{" "}
                  <mark>{s.serviceHighlight || "package."}</mark>
                  <br />
                  {s.serviceLine || "I’ll handle the rest."}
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
                  key={initial}
                  initial={initial}
                  data={data}
                  standalone
                />
              </div>
            )}
            {key === "blog" &&
              (slug ? (
                <Article r={l.posts.find((t) => t.slug === slug)!} />
              ) : (
                <div className="wrap innerPage">
                  <div className="eyebrow">Blog</div>
                  <h1>{s.blogTitle || "Engineering notes."}</h1>
                  <Posts s={s} items={l.posts} />
                </div>
              ))}
            {key === "lab" && (
              <Lab s={s} link={safeLink(s.labProject) || "/work"} />
            )}
            {key === "uses" && (
              <div className="wrap story">
                <div className="eyebrow">Tools</div>
                <h1>{s.usesTitle}</h1>
                {l.tools.map((r) => (
                  <section key={r.id}>
                    <h3>{r.title}</h3>
                    <p>{r.summary}</p>
                  </section>
                ))}
              </div>
            )}
            {["about", "resume"].includes(key) && (
              <About data={data} resume={key === "resume"} />
            )}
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
