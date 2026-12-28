"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type CSSProperties,
} from "react";
import {
  ArrowRight,
  Gift,
  ShoppingBag,
  CakeSlice,
  Mic2,
  AudioLines,
  Layers,
  Sparkle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Maximize2,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";
import { lines, liveURL, safeLink, type Row } from "@/lib/portfolio";
import { track } from "@/lib/request";
import { SiteImage } from "./SiteImage";
import { SiteLink } from "./SiteLink";
import { ProjectGraphic } from "./ProjectGraphic";
import { Technologies } from "./Tech";
import { motion } from "motion/react";
import ProjectEye from "./ProjectEye";

const covers: Record<string, { icon: typeof Gift; tone: string }> = {
  "blush-and-bae": { icon: Gift, tone: "#ff88ab" },
  intentcart: { icon: ShoppingBag, tone: "#81aaff" },
  makeawish: { icon: CakeSlice, tone: "#f47c4c" },
  sushifyyyy: { icon: Mic2, tone: "#c09aff" },
  agentchintu: { icon: AudioLines, tone: "#53dfbc" },
};

function ScreenPicker({
  index,
  count,
  choose,
}: {
  index: number;
  count: number;
  choose: (n: number) => void;
}) {
  return (
    <div className="screenPicker">
      <button
        type="button"
        aria-label="Previous screen"
        onClick={() => choose((index + count - 1) % count)}
      >
        <ChevronLeft size={17} />
      </button>
      <span aria-live="polite">
        {index + 1} / {count}
      </span>
      <button
        type="button"
        aria-label="Next screen"
        onClick={() => choose((index + 1) % count)}
      >
        <ChevronRight size={17} />
      </button>
    </div>
  );
}

function ScreenImage({ src, alt }: { src: string; alt: string }) {
  const [zoom, setZoom] = useState(false);
  return (
    <div className="screenImage" data-zoom={zoom}>
      <button
        type="button"
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        onClick={() => setZoom(!zoom)}
      >
        <SiteImage src={src} width={1360} height={850} alt={alt} />
        <span aria-hidden="true">
          {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
        </span>
      </button>
    </div>
  );
}

export default function ProjectCard({
  r,
  s,
  inactive,
  pinned,
  indexInList,
}: {
  r: Row;
  s: Row;
  inactive: boolean;
  pinned: boolean;
  indexInList: number;
}) {
  const href = "/work/" + r.slug;
  const { icon: Mark, tone } = Object.hasOwn(covers, r.slug)
    ? covers[r.slug]
    : { icon: Layers, tone: s.accent };
  const color = /^#[0-9a-f]{6}$/i.test(r.projectColor) ? r.projectColor : tone;
  const points = lines(r.highlights);
  const caption = r.tagline || r.title;
  const live = liveURL(r, s);
  const screens =
    s.showPreviews === "no"
      ? []
      : lines(r.gallery).map(safeLink).filter(Boolean);
  const embed =
    !!live &&
    live.startsWith("https:") &&
    r.embed === "yes" &&
    s.showPreviews !== "no";
  const preview = !!screens.length || embed;
  const [index, choose] = useState(0);
  const [hover, setHover] = useState(false);
  const [mode, setMode] = useState<"screens" | "app" | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const src = screens[index] || safeLink(r.image);
  const openApp = embed && screens.length < 2;
  const title = preview ? (openApp ? s.tryApp : s.openScreens) : s.caseLabel;

  useEffect(() => {
    if (mode) modal.current?.showModal();
  }, [mode]);
  const [cursor, point] = useState<{ x: number; y: number } | null>(null);
  const pointer = {
    "data-pointing": cursor && !mode ? true : undefined,
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      setHover(e.pointerType === "mouse");
      if (
        e.pointerType === "mouse" &&
        s.showProjectCursor !== "no" &&
        s.motion === "yes" &&
        matchMedia(
          "(hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)",
        ).matches
      )
        point({ x: e.clientX, y: e.clientY });
    },
    onPointerLeave: () => {
      setHover(false);
      point(null);
    },
    "aria-label": title + " · " + r.title,
    className: "screenTarget",
  };
  const image = (
    <>
      <span className="projectIdentity">
        <span>
          <Mark size={38} strokeWidth={1.7} />
        </span>
        {caption}
      </span>
      <span className="projectCanvas">
        {src ? (
          <SiteImage
            src={src}
            alt={
              screens.length
                ? r.title + " screen " + (index + 1)
                : r.alt || r.title
            }
            width={1360}
            height={850}
            loading="lazy"
          />
        ) : (
          <span className="graphic">
            <ProjectGraphic slug={r.slug} />
            <b>{r.title}</b>
          </span>
        )}
        {hover && safeLink(r.video) && (
          <video src={r.video} autoPlay playsInline muted loop />
        )}
      </span>
      {(r.role || r.timeline) && (
        <span className="projectInsight">
          {r.role && (
            <span>
              <b>{s.roleLabel}</b>
              {r.role}
            </span>
          )}
          {r.timeline && (
            <span>
              <b>{s.timelineLabel}</b>
              {r.timeline}
            </span>
          )}
        </span>
      )}
      {cursor && !mode && <ProjectEye start={cursor} label={s.viewProject} />}
    </>
  );

  return (
    <article
      className="workcard projectSlide"
      style={{ "--row": indexInList + 1, "--tone": color } as CSSProperties}
    >
      <div
        className="workVisual"
        onFocus={(e) => {
          if (inactive && e.target.matches(":focus-visible"))
            e.currentTarget.scrollIntoView({ block: "center" });
        }}
      >
        <div
          className={"projectBrowser " + r.slug}
          style={{ viewTransitionName: "case-" + r.slug }}
        >
          <div className="screenBar">
            <span className="browserLights" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {preview ? (
              <button
                type="button"
                onClick={() => setMode(openApp ? "app" : "screens")}
              >
                <Maximize2 size={13} />
                {title}
              </button>
            ) : (
              <SiteLink href={href}>
                {s.caseLabel}
                <ArrowUpRight size={14} />
              </SiteLink>
            )}
            {screens.length > 1 && (
              <ScreenPicker
                count={screens.length}
                index={index}
                choose={choose}
              />
            )}
          </div>
          {preview ? (
            <button
              {...pointer}
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setMode(openApp ? "app" : "screens");
                track("project", 0, href + "/preview");
              }}
            >
              {image}
            </button>
          ) : (
            <SiteLink
              {...pointer}
              href={href}
              onClick={() => track("project", 0, href)}
            >
              {image}
            </SiteLink>
          )}
        </div>
      </div>
      <motion.div
        className="projectCopy"
        inert={inactive}
        aria-hidden={inactive}
        initial={false}
        animate={{
          opacity: inactive ? 0 : 1,
          y: inactive ? 12 : 0,
          filter: inactive ? "blur(5px)" : "blur(0px)",
        }}
        transition={{
          duration: pinned ? (inactive ? 0.16 : 0.38) : 0,
          delay: pinned && !inactive ? 0.09 : 0,
          ease: "easeOut",
        }}
      >
        <div className="projectHeadline">
          <div className="projectMeta">
            <span className="projectOrdinal">
              {String(indexInList + 1).padStart(2, "0")}
            </span>
            {r.type && <span>{r.type}</span>}
            {r.status && <span className="projectStatus">{r.status}</span>}
          </div>
          <h3>
            <SiteLink href={href} onClick={() => track("project", 0, href)}>
              {r.title}
            </SiteLink>
          </h3>
        </div>
        <p>{r.summary}</p>
        {points.length > 0 && (
          <ul className="projectPoints">
            {points.map((text, i) => (
              <li key={i}>
                <Sparkle size={13} fill="currentColor" />
                {text}
              </li>
            ))}
          </ul>
        )}
        {s.showStack !== "no" && r.stack && (
          <div className="projectStack">
            <div className="stackCaption">{s.builtWith}</div>
            <Technologies stack={r.stack} />
          </div>
        )}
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
      </motion.div>
      {mode && (
        <dialog
          className="projectDialog"
          ref={modal}
          data-lenis-prevent
          aria-label={r.title + " preview"}
          onClose={() => setMode(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) modal.current?.close();
          }}
          onKeyDown={(e) => {
            if (
              mode === "screens" &&
              (e.key === "ArrowRight" || e.key === "ArrowLeft")
            ) {
              e.preventDefault();
              choose(
                (index + (e.key === "ArrowRight" ? 1 : -1) + screens.length) %
                  screens.length,
              );
            }
          }}
        >
          <div className="dialogBar">
            <strong>{r.title}</strong>
            {mode === "screens" && screens.length > 1 && (
              <ScreenPicker
                count={screens.length}
                index={index}
                choose={choose}
              />
            )}
            {embed && !!screens.length && (
              <button
                type="button"
                onClick={() => setMode(mode === "screens" ? "app" : "screens")}
              >
                {mode === "screens" ? s.tryApp : s.openScreens}
              </button>
            )}
            {live && (
              <a href={live} target="_blank" rel="noopener noreferrer">
                {r.liveLabel || s.liveLabel}
                <ExternalLink size={14} />
              </a>
            )}
            <button
              type="button"
              className="closeScreen"
              aria-label="Close preview"
              onClick={() => modal.current?.close()}
            >
              <X size={19} />
            </button>
          </div>
          {mode === "app" ? (
            <iframe
              src={live}
              title={r.title}
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-forms allow-same-origin"
            />
          ) : (
            <ScreenImage
              key={index}
              src={screens[index]}
              alt={r.title + " screen " + (index + 1)}
            />
          )}
        </dialog>
      )}
    </article>
  );
}
