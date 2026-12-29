"use client";
import { SiteImage } from "@/app/SiteImage";
import { getImageProps } from "next/image";
import { SiteLink } from "./SiteLink";
import {
  memo,
  useState,
  useRef,
  useEffect,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ProjectGraphic } from "./ProjectGraphic";
import { Hand } from "lucide-react";
import { safeLink, type Row } from "@/lib/portfolio";
import { track } from "@/lib/request";

const CardGraphic = memo(ProjectGraphic);

// The next and previous cards are already visible on opposite sides of the fan.
function depthOf(i: number, active: number, count: number) {
  const offset = (i - active + count) % count;
  return offset < 2 ? offset : offset === count - 1 ? 2 : 3;
}

function cardPose(el: HTMLElement) {
  const { transform, opacity } = getComputedStyle(el);
  // Fold the drag into one transform so a new gesture can use the independent
  // translate and rotate properties even while this card is still settling.
  const { translate, rotate } = el.style;
  if (!translate) return { transform, opacity: Number(opacity) };
  const [x, y = "0px", z = "0px"] = translate.split(" ");
  return {
    transform: `translate3d(${x}, ${y}, ${z}) rotate(${rotate}) ${transform}`,
    opacity: Number(opacity),
  };
}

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
    width: number;
    card: HTMLElement;
    left: HTMLElement;
    right: HTMLElement | null;
    reveal?: HTMLElement;
    reduced: boolean;
    start: number;
    last: number;
    velocity: number;
  } | null>(null);
  const active = useRef(0);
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
  function change(dir: number, target?: number, dx = 0) {
    if (count < 2 || pointer.current) return;
    const from = active.current;
    const to = target ?? (from + dir + count) % count;
    if (from === to && dir !== 0) return;
    const fan = stage.current!;
    const layers = Array.from(fan.querySelectorAll<HTMLElement>(".pass"));
    const animate = !reduced() && typeof fan.animate === "function";
    // Take one snapshot at release, including partially completed transitions.
    // Each animation ends at the new CSS pose, so rapid inputs can interrupt it.
    const poses = animate ? layers.map(cardPose) : [];
    const width = fan.clientWidth;
    layers.forEach((el, i) => {
      if (from === to && !el.style.translate) return;
      el.getAnimations?.().forEach((a) => a.cancel());
      el.style.removeProperty("translate");
      el.style.removeProperty("rotate");
      const pose = poses[i];
      if (!pose) return;
      const depth = depthOf(i, to, count);
      if (!pose.opacity && depth === 3) return;
      if (from !== to && i === from) {
        // Slip out above the incoming card, then reappear behind it.
        const edge = Math.max(Math.abs(dx) + width * 0.14, width * 0.62);
        el.animate(
          [
            { ...pose, easing: "cubic-bezier(.22,.7,.32,1)" },
            {
              transform: `translate3d(${-dir * edge}px,-4%,38px) rotate(${4.5 - dir * 17}deg)`,
              opacity: 0,
              offset: 0.54,
            },
            {
              transform: "translate3d(0,2%,-85px) scale(.9)",
              opacity: 0,
              offset: 0.55,
              easing: "cubic-bezier(.16,.8,.26,1)",
            },
            { offset: 1 },
          ],
          { duration: 390 },
        );
      } else {
        el.animate([pose, { offset: 1 }], {
          duration: from === to ? 230 : 350,
          easing: "cubic-bezier(.2,.82,.22,1)",
        });
      }
    });
    active.current = to;
    setIndex(to);
  }
  function down(e: ReactPointerEvent<HTMLDivElement>) {
    if (
      count < 2 ||
      e.button !== 0 ||
      !e.isPrimary ||
      pointer.current ||
      (e.target as HTMLElement).closest("a")
    )
      return;
    const fan = e.currentTarget;
    pointer.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      start: e.timeStamp,
      last: e.timeStamp,
      velocity: 0,
      card: fan.querySelector<HTMLElement>('[data-depth="0"]')!,
      width: fan.clientWidth,
      reduced: reduced(),
      left: fan.querySelector<HTMLElement>('[data-depth="1"]')!,
      right: fan.querySelector<HTMLElement>('[data-depth="2"]'),
    };
    fan.setPointerCapture(e.pointerId);
    fan.classList.add("dragging");
  }
  function move(e: ReactPointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId || p.reduced) return;
    const dx = Math.max(
      -p.width * 0.62,
      Math.min(p.width * 0.62, e.clientX - p.x),
    );
    if (dx === p.dx) return;
    p.velocity = (dx - p.dx) / Math.max(e.timeStamp - p.last, 1);
    p.last = e.timeStamp;
    p.dx = dx;
    // Only write compositor properties during the drag. The underlying card
    // can keep settling if a second gesture starts before the first ends.
    const fraction = dx / p.width;
    p.card.style.translate = `${dx}px ${-Math.abs(fraction) * 5}%`;
    p.card.style.rotate = `${fraction * 14}deg`;
    const next = dx > 0 && p.right ? p.right : p.left;
    const left = next === p.left;
    if (p.reveal !== next) {
      p.reveal?.style.removeProperty("translate");
      p.reveal?.style.removeProperty("rotate");
      p.reveal = next;
    }
    const progress = Math.min(1, Math.abs(fraction) * 1.5);
    next.style.translate = `${(left ? 11 : -11) * progress}% ${(left ? 1 : -2) * progress}% ${(left ? 40 : 70) * progress}px`;
    next.style.rotate = `${(left ? 14.5 : -10.5) * progress}deg`;
  }
  function release(e: ReactPointerEvent<HTMLDivElement>, cancel = false) {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    pointer.current = null;
    e.currentTarget.classList.remove("dragging");
    const d = e.clientX - p.x;
    const horizontal = Math.abs(d) > Math.abs(e.clientY - p.y);
    const flick =
      e.timeStamp - p.last < 90 &&
      Math.abs(d) > 14 &&
      Math.abs(p.velocity) > 0.45;
    if (
      !cancel &&
      horizontal &&
      (flick || Math.abs(d) > Math.min(55, p.width * 0.15))
    )
      change(d > 0 ? -1 : 1, undefined, p.dx);
    else if (
      !cancel &&
      Math.hypot(d, e.clientY - p.y) < 7 &&
      Math.abs(p.dx) < 7 &&
      e.timeStamp - p.start < 550
    )
      change(1);
    else change(0, active.current, p.dx);
  }
  return (
    <div
      className="showcase"
      role="region"
      aria-roledescription="carousel"
      aria-label={s.name + " and featured work"}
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
            const depth = depthOf(i, index, count);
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
                          loading="eager"
                          draggable={false}
                        />
                      ) : (
                        <CardGraphic slug={c.slug} />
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
                          {s.cardLink}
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
            <span>{s.cardHint}</span>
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
