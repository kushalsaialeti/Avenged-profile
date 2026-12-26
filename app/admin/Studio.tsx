"use client";
import { SiteImage } from "@/app/SiteImage";
import { useState, useEffect, useRef } from "react";
import {
  LogOut,
  LayoutDashboard,
  FolderKanban,
  Layers3,
  ClipboardList,
  Mail,
  ChartNoAxesColumn,
  Image as Photo,
  Palette,
  Settings2,
  History,
  Trash2,
  Pencil,
  Plus,
  ChevronUp,
  ChevronDown,
  GripVertical,
  Eye,
  Menu,
  X,
  FileText,
  BookOpen,
  Code2,
  PanelsTopLeft,
  UserRound,
  MessageCircle,
  MousePointer2,
  Clock,
  Monitor,
  Smartphone,
  RotateCcw,
  Upload,
  Download,
  ExternalLink,
  Copy,
  RefreshCw,
} from "lucide-react";
import {
  fields,
  labels,
  sectionNames,
  settingFields,
  validContent,
  slugify,
  safeLink,
  type Content,
  type Row,
} from "@/lib/portfolio";
import { request } from "@/lib/request";
import "./studio.css";
export type Version = {
  id: number;
  created: number;
  kind: string;
  note: string;
};
export type Asset = {
  id: string;
  created: number;
  size: number;
  type: string;
  name: string;
};
type Initial = {
  id: number;
  content: Content;
  kind: string;
  history: Version[];
  media: Asset[];
};
type Stats = {
  overview: Record<string, number>;
  leads: Row[];
  pages: Row[];
  sections: Row[];
};
const menus: Record<string, string> = {
  home: "Dashboard",
  inbox: "Leads inbox",
  stats: "Analytics",
  "Hero & buttons": "Hero & buttons",
  sections: labels.sections,
  projects: labels.projects,
  services: labels.services,
  posts: "Blog",
  testimonials: "Testimonials",
  process: "Process",
  skills: "Skills",
  timeline: "Journey",
  faq: "FAQs",
  tools: "Tools",
  navigation: "Navigation",
  media: "Media library",
  Theme: "Theme",
  "Identity & links": "Identity & links",
  "Project brief": "Project brief",
  versions: "History",
  trash: "Trash",
};
const icons = [
  LayoutDashboard,
  Mail,
  ChartNoAxesColumn,
  PanelsTopLeft,
  Layers3,
  FolderKanban,
  ClipboardList,
  BookOpen,
  MessageCircle,
  Clock,
  Code2,
  History,
  MessageCircle,
  Settings2,
  MousePointer2,
  Photo,
  Palette,
  UserRound,
  FileText,
  History,
  Trash2,
];
const sing: Row = {
  projects: "project",
  posts: "post",
  services: "service",
  sections: "section",
  testimonials: "testimonial",
  navigation: "link",
  process: "step",
  skills: "skill group",
  timeline: "milestone",
  faq: "question",
  tools: "tool",
};
const longSet = [
  "summary",
  "bio",
  "story",
  "headline",
  "highlight",
  "intro",
  "highlights",
  "problem",
  "steps",
  "result",
  "metrics",
  "gallery",
  "body",
  "includes",
  "description",
  "contactTitle",
  "contactText",
  "budgets",
  "scopeText",
  "helpText",
];
const colors = ["accent", "glow", "background", "surface", "text", "muted"];
const titles: Row = {
  workTitle: "Work page title",
  blogTitle: "Blog title",
  serviceTitle: "Services heading",
  serviceHighlight: "Highlighted word",
  serviceLine: "Services second line",
  eyebrow: "Small heading",
  published: "Publish on (optional)",
  inr: "Starting price in INR",
  usd: "Starting price in USD",
  alt: "Image description",
  github: "GitHub URL",
  linkedin: "LinkedIn URL",
  whatsapp: "WhatsApp link",
  booking: "Booking link",
  seoTitle: "SEO title",
  name: "Full name",
  highlights: "Scrolling highlights",
  intro: "Introduction",
  primary: "Hero contact button",
  navContact: "Navbar contact button",
  secondary: "Work button",
  reply: "Response time",
  body: "Article",
  repo: "Repository URL",
  link: "Link",
  portrait: "Profile photo",
  available: "Available for work",
  unavailable: "Status when unavailable",
  availability: "Status when available",
  resume: "Résumé PDF",
  contactTitle: "Contact heading",
  contactText: "Contact copy",
  projectTypes: "Project types",
  scopeText: "First release scope",
  helpText: "Extra work policy",
  motion: "Enable motion",
};
const hints: Row = {
  headline: "One line per row. Keep each line short.",
  highlight: "The accented lines of your headline, one per row.",
  portrait:
    "Use a vertical photo for your profile card. Set /kushal.jpeg to restore the original portrait.",
  image: "Paste a URL or upload a photo.",
  gallery: "One image URL per line.",
  steps: "One step per line.",
  includes: "One item per line.",
  stack: "Separate technologies with commas.",
  body: "Use ## at the start of a line for a heading. Each new line starts a paragraph.",
  published:
    "Scheduled in your local time. Publish your changes to activate the schedule.",
  metrics: "One verified result per line.",
  tags: "Separate tags with commas.",
  slug: "The last part of the page URL. Changing it breaks existing links.",
  inr: "Leave blank to request a quote.",
  usd: "Leave blank to request a quote.",
  highlights: "One item per line. Recognised technologies include their logos.",
  budgets: "One option per line.",
  projectTypes: "Separate options with commas.",
  features: "Separate options with commas.",
  deadlines: "Separate options with commas.",
  booking: "Use a complete https:// booking URL.",
  whatsapp: "Use a full https://wa.me/ link.",
  email: "Optional public contact address.",
};
const choices: Record<string, string[]> = {
  font: ["Syne", "Space Grotesk", "Inter", "Instrument Serif"],
  theme: ["Midnight Forge", "Paper and Ink", "Signal"],
  type: ["Client", "Personal project", "Product", "Experiment", "Research"],
};
const stamp = (v: number | string) =>
  new Date(+v).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }) + " IST";

function Flip({
  on,
  change,
  label,
}: {
  on: boolean;
  change: () => void;
  label: string;
}) {
  return (
    <button
      className="flip"
      role="switch"
      aria-label={label}
      aria-checked={on}
      onClick={change}
    >
      <i />
    </button>
  );
}
const urlOf = (file: Asset) => "/api/media/" + file.id;
function localDate(value: string) {
  if (!value) return "";
  const d = new Date(value);
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export default function Studio({ initial }: { initial: Initial }) {
  const [page, select] = useState("home"),
    [open, menu] = useState(false);
  const [data, set] = useState<Content>(initial.content),
    [base, version] = useState(initial.id),
    [kind, source] = useState(initial.kind);
  const [history, logs] = useState(initial.history),
    [media, assets] = useState(initial.media);
  const [dirty, mark] = useState(false),
    [note, notify] = useState(""),
    [busy, working] = useState(false);
  const [edit, show] = useState<Row | null>(null),
    [stats, insights] = useState<Stats | null>(null);
  const [preview, previewPage] = useState(""),
    [width, device] = useState(390),
    [filter, query] = useState(""),
    [folder, statusFilter] = useState("Active");
  const [section, template] = useState("custom");
  const [lead, read] = useState(""),
    [changed, record] = useState<string[]>([]);
  const drag = useRef(""),
    backup = useRef<HTMLInputElement>(null),
    file = useRef<HTMLInputElement>(null);
  const { settings: s, lists: l } = data;
  const rows = l[page]?.filter((r) => !r.deleted) || [];
  const bin = Object.entries(l).flatMap(([key, arr]) =>
    arr.filter((r) => r.deleted).map((r) => ({ key, r })),
  );
  const leads = stats?.leads || [],
    news = leads.filter((t) => t.status === "New").length;
  const [now, setNow] = useState(() => Date.now());
  const recent = leads.filter((r) => +r.created > now - 604800000);
  const filtered = leads.filter(
    (r) =>
      (folder === "Active" ? r.status !== "Archived" : r.status === folder) &&
      [r.name, r.email, r.topic, r.message]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase()),
  );
  const settings = settingFields[page];
  const curr = edit?.kind || "";
  const listKeys =
    (curr === "hero"
      ? settingFields["Hero & buttons"]
      : curr === "strip"
        ? "highlights"
        : curr === "contact"
          ? "contactTitle,contactText,reply"
          : page === "sections" && curr !== "custom"
            ? "title,eyebrow,description,button,link"
            : fields[page]) || "";
  const cardLabels = [
    ["Sessions", stats?.overview.sessions],
    ["New enquiries", recent.length],
    ["Avg. scroll depth", (stats?.overview.depth || 0) + "%"],
    ["Briefs completed", stats?.overview.quizzes || 0],
  ] as [string, number | string][];
  async function refresh() {
    try {
      insights(await request<Stats>("stats"));
    } catch (e) {
      notify((e as Error).message);
    }
  }
  useEffect(() => {
    async function checkSession() {
      if (document.hidden) return;
      const res = await fetch("/api/session", { cache: "no-store" }).catch(
        () => null,
      );
      if (active && res?.status === 403) {
        mark(false);
        window.setTimeout(() => location.replace("/admin"), 0);
      }
    }
    const timer = window.setInterval(() => {
      setNow(Date.now());
      void checkSession();
    }, 60000);
    document.addEventListener("visibilitychange", checkSession);
    window.addEventListener("pageshow", checkSession);
    let active = true;
    request<Stats>("stats")
      .then((data) => {
        if (active) insights(data);
      })
      .catch((err) => {
        if (active) notify(err.message);
      });
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", checkSession);
      window.removeEventListener("pageshow", checkSession);
    };
  }, []);
  useEffect(() => {
    if (note) {
      const id = setTimeout(() => notify(""), 5000);
      return () => clearTimeout(id);
    }
  }, [note]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function go(k: string) {
    select(k);
    menu(false);
    query("");
    show(null);
    template("custom");
    window.scrollTo(0, 0);
  }
  function change(c: Content) {
    set(c);
    mark(true);
    record((old) => Array.from(new Set([...old, menus[page]])));
  }
  function setting(k: string, v: string) {
    change({ ...data, settings: { ...s, [k]: v } });
  }
  function replace(key: string, a: Row[]) {
    change({ ...data, lists: { ...l, [key]: a } });
  }
  function patch(key: string, id: string, values: Row) {
    replace(
      key,
      l[key].map((r) => (r.id === id ? { ...r, ...values } : r)),
    );
  }
  function arrange(id: string, idx: number) {
    const a = [...rows],
      i = a.findIndex((r) => r.id === id);
    if (i < 0 || idx < 0 || idx >= rows.length) return;
    a.splice(idx, 0, ...a.splice(i, 1));
    replace(page, [...a, ...l[page].filter((r) => r.deleted)]);
  }
  async function store(action: string) {
    if (busy) return false;
    if (
      !s.name.trim() ||
      !s.brand.trim() ||
      !s.primary.trim() ||
      !s.secondary.trim() ||
      !s.headline.trim()
    ) {
      notify("Check your name, brand, headline and both button labels.");
      return false;
    }
    working(true);
    try {
      const note = (changed.join(", ") || "Portfolio").slice(0, 145);
      const result = await request<{ id: number }>("save", {
        content: data,
        base,
        kind: action,
        note,
      });
      version(result.id);
      source(action);
      logs((rows) =>
        [
          { id: result.id, created: Date.now(), kind: action, note },
          ...rows,
        ].slice(0, 30),
      );
      mark(false);
      record([]);
      notify(
        action === "draft"
          ? "Draft saved. Only you can see it."
          : "Changes published to the portfolio.",
      );
      return true;
    } catch (err) {
      notify((err as Error).message);
      return false;
    } finally {
      working(false);
    }
  }
  function add() {
    const r: Row = { id: crypto.randomUUID(), title: "", visible: "yes" };
    if (page === "projects") r.type = "Product";
    if (page === "sections") {
      r.kind = section;
      r.eyebrow = sectionNames[section];
      r.title = sectionNames[section];
    }
    if (["hero", "strip", "contact"].includes(r.kind))
      replace(page, [...l[page], r]);
    else show(r);
  }
  function apply() {
    if (!edit) return;
    const row = { ...edit };
    if (!row.title.trim()) {
      notify("Enter a title.");
      return;
    }
    if (["projects", "posts"].includes(page)) {
      row.slug = slugify(row.slug || row.title);
      if (
        !row.slug ||
        rows.some((r) => r.id !== row.id && r.slug === row.slug)
      ) {
        notify("Choose a unique URL slug.");
        return;
      }
    }
    if (page === "navigation" && !safeLink(row.link)) {
      notify("Enter a web address or local path starting with /.");
      return;
    }
    if (rows.some((r) => r.id === row.id)) patch(page, row.id, row);
    else replace(page, [...l[page], row]);
    show(null);
    notify("Edits applied. Save a draft or publish when ready.");
  }
  async function upload(f: File, cb?: (url: string) => void) {
    if (f.size > 12000000)
      return notify("Please select a file smaller than 12 MB.");
    working(true);
    try {
      const signed = await request<{
        endpoint: string;
        fields: Record<string, string>;
        ticket: Record<string, unknown>;
      }>("upload", {
        name: f.name.slice(0, 150),
        size: f.size,
        type: f.type,
      });
      const form = new FormData();
      for (const [key, value] of Object.entries(signed.fields))
        form.append(key, value);
      form.append("file", f);
      const upload = await fetch(signed.endpoint, {
        method: "POST",
        body: form,
        credentials: "omit",
      });
      if (!upload.ok)
        throw new Error(
          "Cloudinary could not accept this file. Check the format and try again.",
        );
      const asset = await request<Asset>("upload/complete", signed.ticket);
      assets((old) => [asset, ...old]);
      cb?.(urlOf(asset));
      notify("Uploaded to Media library.");
    } catch (e) {
      notify((e as Error).message);
    } finally {
      working(false);
    }
  }
  async function remove(a: Asset) {
    if (
      !confirm(
        "Permanently delete " +
          a.name +
          "? Earlier versions using this file will lose it.",
      )
    )
      return;
    try {
      await request("remove", { id: a.id });
      assets(media.filter((m) => m.id !== a.id));
      notify("File deleted.");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  async function updateLead(id: string, status: string) {
    if (status === "Delete" && !confirm("Permanently delete this enquiry?"))
      return;
    try {
      await request("lead", { id, status });
      await refresh();
      notify(status === "Delete" ? "Enquiry deleted." : "Status updated.");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  async function restore(id: number) {
    if (
      dirty &&
      !confirm("Replace these unsaved edits with the selected version?")
    )
      return;
    try {
      change(await request<Content>("revision/" + id));
      notify("Version loaded for review. Publish to restore it on the site.");
    } catch (e) {
      notify((e as Error).message);
    }
  }
  function renderField(
    k: string,
    obj: Row,
    update: (k: string, v: string) => void,
  ) {
    const value = obj[k] || "",
      changeValue = (v: string) => update(k, v);
    const title = titles[k] || k[0].toUpperCase() + k.slice(1);
    const mediaField = [
      "portrait",
      "image",
      "video",
      "resume",
      "gallery",
    ].includes(k);
    const pick = (url: string) =>
      changeValue(k === "gallery" && value ? value + "\n" + url : url);
    if (["available", "featured", "motion"].includes(k))
      return (
        <div className="checkField" key={k}>
          <Flip
            label={title}
            on={value === "yes"}
            change={() => changeValue(value === "yes" ? "no" : "yes")}
          />
          {title}
        </div>
      );
    return (
      <div
        key={k}
        className={
          "field " + (longSet.includes(k) || mediaField ? "spread" : "")
        }
      >
        <label>
          {title}
          {choices[k] ? (
            <select value={value} onChange={(e) => changeValue(e.target.value)}>
              {choices[k].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ) : colors.includes(k) ? (
            <div className="colorEdit">
              <input
                type="color"
                value={value}
                onChange={(e) => changeValue(e.target.value)}
              />
              <code>{value}</code>
            </div>
          ) : k === "published" ? (
            <input
              type="datetime-local"
              value={localDate(value)}
              onChange={(e) =>
                changeValue(
                  e.target.value ? new Date(e.target.value).toISOString() : "",
                )
              }
            />
          ) : longSet.includes(k) ? (
            <textarea
              rows={
                k === "body"
                  ? 12
                  : Math.min(7, Math.max(3, value.split("\n").length + 1))
              }
              value={value}
              onChange={(e) => changeValue(e.target.value)}
            />
          ) : (
            <input
              type={k === "email" ? "email" : "text"}
              value={value}
              onChange={(e) => changeValue(e.target.value)}
              placeholder={
                k === "slug" ? "Generated from the title" : undefined
              }
            />
          )}
        </label>
        {hints[k] && <small>{hints[k]}</small>}
        {mediaField && (
          <div className="assetPick">
            {["portrait", "image"].includes(k) && safeLink(value) && (
              <SiteImage width={66} height={48} src={value} alt="Current" />
            )}
            <label className="control">
              <Upload size={15} />
              Upload
              <input
                hidden
                type="file"
                accept={
                  k === "resume"
                    ? "application/pdf"
                    : k === "video"
                      ? "video/mp4,video/webm"
                      : "image/jpeg,image/png,image/webp,image/avif,image/gif"
                }
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f, pick);
                  e.target.value = "";
                }}
              />
            </label>
            <select
              aria-label="Use existing media"
              value=""
              onChange={(e) => pick(e.target.value)}
            >
              <option disabled value="">
                Choose media
              </option>
              {media
                .filter((m) =>
                  m.type.startsWith(
                    k === "video"
                      ? "video"
                      : k === "resume"
                        ? "application"
                        : "image",
                  ),
                )
                .map((a) => (
                  <option key={a.id} value={urlOf(a)}>
                    {a.name}
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>
    );
  }
  async function importData(file: File) {
    if (file.size > 950000)
      return notify("Choose a content export smaller than 950 KB.");
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!validContent(parsed))
        return notify("Choose a valid portfolio-content.json export.");
      if (
        !confirm(
          "Load this backup in the editor? This replaces unsaved edits. Published content will stay unchanged.",
        )
      )
        return;
      change({ settings: parsed.settings, lists: parsed.lists });
      record(["Imported backup"]);
      notify(
        "Backup loaded. Review the hero and reattach any old media before publishing.",
      );
    } catch {
      notify("Could not read the content export.");
    }
  }
  function exportData() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-content.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  const newBtn = fields[page] && (
    <div className="newActions">
      {page === "sections" && (
        <select
          value={section}
          aria-label="New section type"
          onChange={(e) => template(e.target.value)}
        >
          {Object.keys(sectionNames)
            .filter((k) => k === "custom" || !rows.some((r) => r.kind === k))
            .map((k) => (
              <option key={k} value={k}>
                {sectionNames[k]}
              </option>
            ))}
        </select>
      )}
      <button className="primary" onClick={add}>
        <Plus size={17} />
        New {sing[page]}
      </button>
    </div>
  );
  const info =
    page === "home"
      ? "Manage your portfolio and follow up on project enquiries."
      : page === "stats"
        ? "Activity over the last seven days. Sessions are counted per browser tab."
        : page === "inbox"
          ? "Review project briefs and reply from your email app."
          : page === "media"
            ? "Upload public images, videos or PDFs up to 12 MB each."
            : page === "versions"
              ? "Load an earlier version to review it before publishing."
              : page === "trash"
                ? "Restore deleted items or remove them from your current draft."
                : settings
                  ? "Save a draft to preview changes before publishing."
                  : "Drag to reorder or use the controls. Publish to update your site.";
  return (
    <div className="studio">
      {open && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => menu(false)}
        />
      )}
      <aside className={open ? "drawer" : ""}>
        <a href="/" className="brand" target="_blank">
          <b>KSA</b>Studio
        </a>
        <nav>
          {Object.entries(menus).map(([k, title], i) => {
            const Icon = icons[i];
            return (
              <button
                key={k}
                aria-current={k === page ? "page" : undefined}
                onClick={() => go(k)}
              >
                <Icon size={17} />
                {title}
                {k === "inbox" && !!news && <em>{news}</em>}
              </button>
            );
          })}
          <button
            disabled={busy}
            onClick={async () => {
              if (
                dirty &&
                !window.confirm("Sign out and discard unsaved changes?")
              )
                return;
              working(true);
              try {
                await request("logout", {});
                mark(false);
                setTimeout(() => location.replace("/admin"), 0);
              } catch {
                notify("Sign out failed. Try again.");
                working(false);
              }
            }}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </nav>
      </aside>
      <div className="desk">
        <div className="actions">
          <button
            className="smMenu"
            onClick={() => menu(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <span className="state">
            {dirty
              ? "Unsaved edits"
              : kind === "draft"
                ? "Draft saved"
                : "Up to date"}
          </span>
          <button
            disabled={busy}
            onClick={async () => {
              if (!dirty || (await store("draft"))) {
                device(390);
                previewPage(page === "services" ? "/services" : "/");
              }
            }}
          >
            <Eye size={16} />
            Preview
          </button>
          <button disabled={!dirty || busy} onClick={() => store("draft")}>
            Save draft
          </button>
          <button
            className="primary"
            disabled={busy || (!dirty && kind === "publish")}
            onClick={() => store("publish")}
          >
            {busy ? "Working…" : "Publish"}
          </button>
        </div>
        <main inert={busy}>
          <div className="deskHead">
            <div>
              <h1>{menus[page]}</h1>
              <p>{info}</p>
            </div>
            {newBtn}
            {page === "home" && (
              <button className="primary" onClick={() => go("projects")}>
                Manage projects
              </button>
            )}
            {["inbox", "stats"].includes(page) && (
              <button onClick={refresh}>
                <RefreshCw size={16} />
                Refresh
              </button>
            )}
            {page === "media" && (
              <>
                <button
                  className="primary"
                  onClick={() => file.current?.click()}
                  disabled={busy}
                >
                  <Upload size={16} />
                  Upload file
                </button>
                <input
                  type="file"
                  hidden
                  ref={file}
                  onChange={(e) => {
                    if (e.target.files?.[0]) upload(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
              </>
            )}
            {page === "versions" && (
              <button onClick={exportData}>
                <Download size={16} />
                Export content
              </button>
            )}
          </div>
          {["home", "stats", "projects"].includes(page) && (
            <div className="stats">
              {cardLabels.map(([key, val]) => (
                <div className="panel" key={key}>
                  <small>{key} · 7d</small>
                  <strong>{stats ? val : "…"}</strong>
                </div>
              ))}
            </div>
          )}
          {page === "home" && (
            <>
              <div className="columns">
                <div className="panel">
                  <div className="panelhead">
                    <h3>Latest enquiries</h3>
                    <button onClick={() => go("inbox")}>Inbox</button>
                  </div>
                  {leads.slice(0, 4).map((t) => (
                    <button
                      className="quick"
                      key={t.id}
                      onClick={() => {
                        read(t.id);
                        statusFilter(t.status);
                        go("inbox");
                      }}
                    >
                      <span>
                        {t.name} · {t.topic}
                      </span>
                      <em>{t.status}</em>
                    </button>
                  ))}
                  {!leads.length && (
                    <p>New project enquiries will appear here.</p>
                  )}
                </div>
                <div className="panel">
                  <div className="panelhead">
                    <h3>Site settings</h3>
                    <a className="control" target="_blank" href="/">
                      Open site <ExternalLink size={15} />
                    </a>
                  </div>
                  <div className="checkField">
                    <Flip
                      label="Available for work"
                      on={s.available === "yes"}
                      change={() =>
                        setting(
                          "available",
                          s.available === "yes" ? "no" : "yes",
                        )
                      }
                    />
                    Available for work
                  </div>
                  <button className="quick" onClick={() => go("Theme")}>
                    <span className="swatches">
                      {[s.background, s.accent, s.glow].map((v, i) => (
                        <i style={{ background: v }} key={i} />
                      ))}
                    </span>
                    {s.theme}
                    <Pencil size={15} />
                  </button>
                </div>
              </div>
              <div className="panel">
                <div className="panelhead">
                  <h3>Quick edits</h3>
                </div>
                <div className="toolbox">
                  {[
                    "Hero & buttons",
                    "sections",
                    "services",
                    "Identity & links",
                    "media",
                    "versions",
                  ].map((key) => (
                    <button key={key} onClick={() => go(key)}>
                      {menus[key]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="panel">
                <h3>Before sharing</h3>
                <p>
                  Add your preferred public contact links and starting rates.
                  Review delivery times and project details. Publishing here
                  updates the content for your current site audience.
                </p>
              </div>
            </>
          )}
          {page === "stats" && stats && (
            <>
              <div className="columns">
                {[
                  ["Top pages", "pages"],
                  ["Time per section", "sections"],
                ].map(([label, group]) => (
                  <div key={group} className="panel">
                    <h3>{label}</h3>
                    {stats[group as "pages" | "sections"].map((r: Row) => (
                      <div className="line" key={r.path}>
                        <span>{r.path}</span>
                        <strong>
                          {group === "pages"
                            ? r.total + " views"
                            : r.seconds + " s"}
                        </strong>
                      </div>
                    ))}
                    {!stats[group as "pages" | "sections"].length && (
                      <p>No data yet.</p>
                    )}
                  </div>
                ))}
              </div>
              <div className="panel">
                <h3>Project interest</h3>
                <p>
                  {stats.overview.views || 0} page views ·{" "}
                  {stats.overview.clicks || 0} project opens · {recent.length}{" "}
                  enquiries
                </p>
              </div>
            </>
          )}
          {settings && (
            <div className="panel formgrid">
              {settings.split(",").map((k) => renderField(k, s, setting))}
            </div>
          )}
          {fields[page] && (
            <div className="panel records">
              {rows.map((r, i) => (
                <div
                  className="record"
                  key={r.id}
                  draggable
                  onDragStart={() => (drag.current = r.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    arrange(drag.current, i);
                  }}
                >
                  <GripVertical size={18} />
                  {safeLink(r.image) && (
                    <SiteImage width={66} height={48} src={r.image} alt="" />
                  )}
                  <div className="recordName">
                    <strong>{r.title}</strong>
                    <small>
                      {[
                        r.type,
                        r.featured === "yes" ? "Featured" : "",
                        r.visible === "no"
                          ? "Hidden"
                          : r.published && Date.parse(r.published) > now
                            ? "Scheduled"
                            : "Visible",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </div>
                  <Flip
                    label={"Show " + r.title}
                    on={r.visible !== "no"}
                    change={() =>
                      patch(page, r.id, {
                        visible: r.visible === "no" ? "yes" : "no",
                      })
                    }
                  />
                  <div className="rowActions">
                    <button
                      aria-label={"Move " + r.title + " up"}
                      disabled={!i}
                      onClick={() => arrange(r.id, i - 1)}
                    >
                      <ChevronUp size={17} />
                    </button>
                    <button
                      aria-label={"Move " + r.title + " down"}
                      disabled={i === rows.length - 1}
                      onClick={() => arrange(r.id, i + 1)}
                    >
                      <ChevronDown size={17} />
                    </button>
                    <button
                      onClick={() =>
                        show({
                          ...r,
                          ...(["hero", "strip", "contact"].includes(r.kind)
                            ? Object.fromEntries(
                                (r.kind === "hero"
                                  ? settingFields["Hero & buttons"]
                                  : r.kind === "strip"
                                    ? "highlights"
                                    : "contactTitle,contactText,reply"
                                )
                                  .split(",")
                                  .map((k) => [k, s[k]]),
                              )
                            : {}),
                        })
                      }
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
                    <button
                      aria-label={"Delete " + r.title}
                      onClick={() => {
                        patch(page, r.id, { deleted: String(Date.now()) });
                        notify(
                          "Moved to Trash. Publish to remove from the site.",
                        );
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {!rows.length && (
                <p>Add your first {sing[page]} to get started.</p>
              )}
            </div>
          )}
          {page === "trash" && (
            <div className="panel">
              {bin.map(({ key, r }) => (
                <div className="line" key={r.id}>
                  <div>
                    <strong>{r.title}</strong>
                    <small>
                      {menus[key]} · {stamp(r.deleted)}
                    </small>
                  </div>
                  <button
                    onClick={() => {
                      if (
                        key === "sections" &&
                        r.kind !== "custom" &&
                        l.sections.some((o) => !o.deleted && o.kind === r.kind)
                      )
                        return notify("This section already exists.");
                      if (
                        r.slug &&
                        l[key].some((o) => !o.deleted && o.slug === r.slug)
                      )
                        return notify("This URL is already in use.");
                      patch(key, r.id, { deleted: "" });
                    }}
                  >
                    <RotateCcw size={15} />
                    Restore
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Remove this item from the draft?"))
                        replace(
                          key,
                          l[key].filter((t) => t.id !== r.id),
                        );
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
              {!bin.length && <p>Trash is empty.</p>}
            </div>
          )}
          {page === "versions" && (
            <div className="panel">
              <div className="line">
                <div>
                  <strong>Restore a content backup</strong>
                  <small>
                    Load a studio JSON export. Reattach any files from the
                    previous host before publishing.
                  </small>
                </div>
                <button type="button" onClick={() => backup.current?.click()}>
                  <Upload size={16} />
                  Load backup
                </button>
                <input
                  hidden
                  type="file"
                  accept=".json,application/json"
                  ref={backup}
                  onChange={(e) => {
                    const picked = e.target.files?.[0];
                    if (picked) void importData(picked);
                    e.target.value = "";
                  }}
                />
              </div>
              {history.map((h) => (
                <div className="line" key={h.id}>
                  <div>
                    <strong>
                      {h.kind === "publish" ? "Published" : "Draft"} · {h.note}
                    </strong>
                    <small>{stamp(h.created)}</small>
                  </div>
                  <button
                    disabled={h.id === base && !dirty}
                    onClick={() => restore(h.id)}
                  >
                    Load version
                  </button>
                </div>
              ))}
              {!history.length && (
                <p>Save your first draft to start the version history.</p>
              )}
            </div>
          )}
          {page === "media" && (
            <div className="assetGrid">
              {media.map((a) => (
                <div className="panel" key={a.id}>
                  {a.type.startsWith("image") ? (
                    <SiteImage src={urlOf(a)} alt={a.name} />
                  ) : (
                    <FileText size={32} />
                  )}
                  <a href={urlOf(a)} target="_blank">
                    {a.name}
                  </a>
                  <small>{Math.ceil(a.size / 1000)} KB</small>
                  <div className="toolbox">
                    <button
                      onClick={() =>
                        navigator.clipboard
                          .writeText(urlOf(a))
                          .then(() => notify("Link copied."))
                          .catch(() => prompt("Copy this link", urlOf(a)))
                      }
                    >
                      <Copy size={15} />
                      Copy link
                    </button>
                    <button
                      aria-label={"Delete " + a.name}
                      onClick={() => remove(a)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
              {!media.length && <p>Your uploaded media will appear here.</p>}
            </div>
          )}
          {page === "inbox" && (
            <>
              <div className="toolbox">
                <input
                  type="search"
                  placeholder="Search enquiries"
                  value={filter}
                  onChange={(e) => query(e.target.value)}
                />
                <select
                  aria-label="Filter leads"
                  value={folder}
                  onChange={(e) => statusFilter(e.target.value)}
                >
                  {["Active", "New", "Replied", "Won", "Lost", "Archived"].map(
                    (t) => (
                      <option key={t}>{t}</option>
                    ),
                  )}
                </select>
              </div>
              {filtered.map((t) => (
                <div className="panel" key={t.id}>
                  <button
                    className="quick"
                    onClick={() => read(lead === t.id ? "" : t.id)}
                  >
                    <span>
                      <strong>
                        {t.name} · {t.topic}
                      </strong>
                      <small>
                        {stamp(t.created)}
                        {t.notified ? "" : " · Email alert failed"}
                      </small>
                    </span>
                    <em>{t.status}</em>
                    {lead === t.id ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </button>
                  {lead === t.id && (
                    <div className="msg">
                      <p>
                        {t.email}
                        {t.budget && " · " + t.budget}
                      </p>
                      <p>{t.message}</p>
                      <p>{t.brief}</p>
                      <div className="toolbox">
                        <a
                          className="control primary"
                          href={
                            "mailto:" +
                            t.email +
                            "?subject=" +
                            encodeURIComponent("Re: " + t.topic)
                          }
                        >
                          Reply by email
                        </a>
                        <select
                          aria-label="Lead status"
                          value={t.status}
                          onChange={(e) => updateLead(t.id, e.target.value)}
                        >
                          {["New", "Replied", "Won", "Lost", "Archived"].map(
                            (t) => (
                              <option key={t}>{t}</option>
                            ),
                          )}
                        </select>
                        {t.status === "Archived" && (
                          <button onClick={() => updateLead(t.id, "Delete")}>
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {!filtered.length && (
                <div className="panel">
                  <p>No enquiries in this view.</p>
                </div>
              )}
            </>
          )}
        </main>
      </div>
      {edit && (
        <div className="overlay">
          <section
            className="editor"
            role="dialog"
            aria-modal="true"
            aria-label={"Edit " + sing[page]}
          >
            <div className="panelhead">
              <h3>
                {rows.some((r) => r.id === edit.id) ? "Edit" : "New"}{" "}
                {sing[page]}
              </h3>
              <button aria-label="Close editor" onClick={() => show(null)}>
                <X size={19} />
              </button>
            </div>
            <div className="formgrid">
              {listKeys
                .split(",")
                .map((k) =>
                  renderField(k, edit, (f, v) => show({ ...edit, [f]: v })),
                )}
            </div>
            <div className="toolsBottom">
              <button onClick={() => show(null)}>Cancel</button>
              <button
                className="primary"
                disabled={busy}
                onClick={() => {
                  if (["hero", "strip", "contact"].includes(curr)) {
                    change({
                      ...data,
                      settings: {
                        ...s,
                        ...Object.fromEntries(
                          listKeys.split(",").map((k) => [k, edit[k]]),
                        ),
                      },
                    });
                    show(null);
                  } else apply();
                }}
              >
                Apply changes
              </button>
            </div>
          </section>
        </div>
      )}
      {preview && (
        <div className="overlay preview">
          <div className="toolbox">
            <select
              value={preview}
              aria-label="Preview page"
              onChange={(e) => previewPage(e.target.value)}
            >
              {[
                "/",
                "/work",
                "/services",
                "/about",
                "/blog",
                "/contact",
                "/resume",
                ...l.projects
                  .filter((r) => !r.deleted && r.visible !== "no")
                  .map((r) => "/work/" + r.slug),
              ].map((v) => (
                <option key={v} value={v}>
                  {v === "/" ? "Homepage" : v}
                </option>
              ))}
            </select>
            <button
              aria-label="Mobile"
              aria-pressed={width === 390}
              onClick={() => device(390)}
            >
              <Smartphone size={18} />
            </button>
            <button
              aria-label="Desktop"
              aria-pressed={width !== 390}
              onClick={() => device(1600)}
            >
              <Monitor size={18} />
            </button>
            <button aria-label="Close preview" onClick={() => previewPage("")}>
              <X size={18} />
            </button>
          </div>
          <iframe
            title="Draft preview"
            style={{ width }}
            src={preview + "?preview=1"}
          />
        </div>
      )}
      {note && (
        <div className="toast" role="status">
          {note}
        </div>
      )}
    </div>
  );
}
