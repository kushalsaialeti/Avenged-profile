"use client";
import { SiteImage } from "@/app/SiteImage";
import { getImageProps } from "next/image";
import { SiteLink } from "./SiteLink";
import {
  useState,
  useRef,
  useEffect,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ProjectGraphic } from "./ProjectGraphic";
import { Hand } from "lucide-react";
import { safeLink, type Row } from "@/lib/portfolio";
import { track } from "@/lib/request";

const portrait = getImageProps({
  src: "/kushal.jpeg",
  width: 960,
  height: 1440,
  alt: "",
}).props;
function Profile({ s }: { s: Row }) {
  const src = safeLink(s.portrait) || "/kushal.jpeg";
  return (
    <div className="passArt">
      <div className="printPattern" />
      {src === "/kushal.jpeg" ? (
        <svg
          viewBox="0 0 822 1000"
          className="cutout"
          role="img"
          aria-label={s.name}
        >
          <defs>
            <clipPath id="portraitMask">
              <path d="M305 1250 L340 1080 348 975 344 959 353 906 Q365 859 395 853 L455 819 515 787 533 760 Q526 720 557 690 L558 655 535 633 514 590 494 573 475 550 467 518 452 511 446 491 439 469 437 436 423 421 428 411 417 396 426 385 424 372 442 354 444 345 447 323 459 319 466 308 480 296 483 286 507 280 517 262 531 256 538 242 552 252 564 244 581 248 598 237 614 243 629 235 641 245 650 242 666 258 678 255 692 270 717 275 728 288 748 295 756 305 769 304 773 320 787 321 792 337 804 350 803 364 812 377 808 389 820 409 814 433 811 457 798 470 781 490 777 520 766 545 745 553 735 589 730 624 752 667 761 659 Q777 663 800 701 L899 743 987 778 Q1010 791 1044 851 L1060 885 1081 961 1094 1021 1085 1080 1128 1250Z" />
            </clipPath>
          </defs>
          <g transform="translate(-222 -120)" clipPath="url(#portraitMask)">
            <image
              href={
                portrait.srcSet?.split(",")[0].split(" ")[0] || portrait.src
              }
              width="1365"
              height="2048"
            />
          </g>
        </svg>
      ) : (
        <SiteImage className="customPortrait" src={src} alt={s.name} />
      )}
      <div className="passCaption">
        <div>
          <strong>{s.brand}</strong>
          <small>{s.role}</small>
        </div>
        <span className="barcode" />
      </div>
    </div>
  );
}

export function Portrait({ s, projects }: { s: Row; projects: Row[] }) {
  const cards = [
    { id: "portrait", title: s.name, slug: "", type: s.role, image: "" },
    ...projects.slice(0, 4),
  ];
  const root = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const pointer = useRef<{
    id: number;
    x: number;
    y: number;
    dx: number;
    start: number;
  } | null>(null);
  const changing = useRef(false);
  const motion = s.motion === "yes";
  const count = cards.length;
  const reduced = () =>
    !motion || matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    const group = root.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let stop = false,
      clean: (() => void) | undefined;
    const refresh = () => {
      clean?.();
      clean = undefined;
      if (!motion || media.matches) return;
      import("./foil")
        .then((module) => {
          if (!stop && !media.matches && !clean) clean = module.mount(group);
        })
        .catch(() => {});
    };
    refresh();
    media.addEventListener("change", refresh);
    return () => {
      stop = true;
      clean?.();
      media.removeEventListener("change", refresh);
    };
  }, [motion]);
  function change(dir: number, target = (index + dir + count) % count, dx = 0) {
    if (changing.current || target === index || count < 2) return;
    const card = stage.current!.querySelector<HTMLElement>('[data-depth="0"]')!;
    if (reduced()) {
      setIndex(target);
      return;
    }
    changing.current = true;
    const distance = stage.current!.clientWidth;
    // The outgoing card lifts above its neighbours, slips aside and settles at the back.
    const anim = card.animate(
      [
        {
          translate: dx + "px 0px",
          rotate: (dx / distance) * 12 + "deg",
          opacity: 1,
        },
        {
          translate: -dir * distance * 0.56 + "px -18px",
          rotate: -dir * 15 + "deg",
          opacity: 1,
          offset: 0.6,
        },
        {
          translate: -dir * distance * 0.7 + "px 15px",
          rotate: -dir * 21 + "deg",
          opacity: 0,
        },
      ],
      {
        duration: 320,
        easing: "cubic-bezier(.35,.05,.25,1)",
        fill: "forwards",
      },
    );
    anim.onfinish = () => {
      setIndex(target);
      requestAnimationFrame(() => {
        anim.cancel();
        changing.current = false;
      });
    };
  }
  function down(e: ReactPointerEvent<HTMLDivElement>) {
    if (
      count < 2 ||
      e.button !== 0 ||
      changing.current ||
      !e.isPrimary ||
      (e.target as HTMLElement).closest("a")
    )
      return;
    pointer.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      start: performance.now(),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("dragging");
  }
  function move(e: ReactPointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId || reduced()) return;
    const w = e.currentTarget.clientWidth;
    p.dx = Math.min(w * 0.55, Math.max(-w * 0.55, e.clientX - p.x));
    e.currentTarget.style.setProperty("--swipe", p.dx + "px");
    e.currentTarget.style.setProperty("--twist", (p.dx / w) * 12 + "deg");
  }
  function release(e: ReactPointerEvent<HTMLDivElement>, cancel = false) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    pointer.current = null;
    e.currentTarget.classList.remove("dragging");
    e.currentTarget.style.removeProperty("--swipe");
    e.currentTarget.style.removeProperty("--twist");
    if (cancel) return;
    const d = e.clientX - p.x;
    if (Math.abs(d) > Math.min(55, e.currentTarget.clientWidth * 0.15))
      change(d > 0 ? -1 : 1, undefined, p.dx);
    else if (
      Math.hypot(d, e.clientY - p.y) < 7 &&
      performance.now() - p.start < 550
    )
      change(1);
  }
  return (
    <div
      className="showcase"
      role="region"
      aria-roledescription="carousel"
      aria-label="Kushal and featured work"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          change(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="fanWrapper">
        <div
          className="fan"
          ref={stage}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={(e) => release(e, true)}
          onLostPointerCapture={(e) => release(e, true)}
        >
          {cards.map((c, i) => {
            const depth = (i - index + count) % count;
            return (
              <div
                key={c.id}
                className={"pass " + (i ? "workPass" : "idPass")}
                data-depth={depth}
                aria-hidden={depth !== 0}
              >
                <div className="passFace">
                  {!i ? (
                    <Profile s={s} />
                  ) : (
                    <div className={"projectArt projectNo" + i + " " + c.slug}>
                      {safeLink(c.image) ? (
                        <SiteImage
                          sizes="(max-width:780px) 65vw, 30vw"
                          src={c.image}
                          alt={c.alt || c.title}
                          draggable={false}
                        />
                      ) : (
                        <ProjectGraphic slug={c.slug} />
                      )}
                      <div className="projectCaption">
                        <small>
                          {[c.type, c.status].filter(Boolean).join(" · ")}
                        </small>
                        <h3>{c.title}</h3>
                        <SiteLink
                          href={"/work/" + c.slug}
                          tabIndex={depth === 0 ? 0 : -1}
                          onClick={() => track("project", 0, "/work/" + c.slug)}
                        >
                          View case study
                        </SiteLink>
                      </div>
                    </div>
                  )}
                  <div className="coat" />
                </div>
              </div>
            );
          })}
          <div className="chrome" aria-hidden="true">
            <span>✳</span>
          </div>
        </div>
      </div>
      {count > 1 && (
        <div className="deckBar">
          <button
            className="cycle"
            onClick={() => change(1)}
            aria-label="Show next card"
          >
            <Hand size={16} strokeWidth={1.8} />
            <span>Drag to explore</span>
          </button>
          <div className="pips">
            {cards.map((c, i) => (
              <button
                key={c.id}
                onClick={() => change(i > index ? 1 : -1, i)}
                aria-label={"Show " + c.title}
                aria-pressed={index === i}
              >
                <i />
              </button>
            ))}
          </div>
          <span className="visuallyHidden" aria-live="polite">
            {cards[index]?.title}. {index + 1} of {count}.
          </span>
        </div>
      )}
    </div>
  );
}
