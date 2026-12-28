"use client";

import { useState, useEffect, useRef, type CSSProperties } from "react";
import type { Row } from "@/lib/portfolio";
import ProjectCard from "./ProjectCard";

export default function ProjectRail({ rows, s }: { rows: Row[]; s: Row }) {
  const container = useRef<HTMLDivElement>(null);
  const [active, choose] = useState(0);
  const [pinned, pin] = useState(false);
  useEffect(() => {
    if (s.motion !== "yes" || s.pinWorkDetails === "no" || rows.length < 2)
      return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    import("./project-motion")
      .then(({ projectMotion }) => {
        if (!disposed)
          cleanup = projectMotion(
            container.current!,
            s.showTilt !== "no",
            choose,
            pin,
          );
      })
      .catch(() => console.warn("Using the static project list."));
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [rows.length, s.motion, s.pinWorkDetails, s.showTilt]);

  return (
    <div
      ref={container}
      className="projectRail"
      data-pinned={pinned}
      style={{ "--rows": rows.length } as CSSProperties}
    >
      {rows.map((row, i) => (
        <ProjectCard
          key={row.id}
          r={row}
          s={s}
          indexInList={i}
          pinned={pinned}
          inactive={pinned && i !== active}
        />
      ))}
      {pinned && (
        <div className="workTicks" role="group" aria-label={s.allProjects}>
          {rows.map((r, i) => (
            <button
              type="button"
              key={r.id}
              aria-label={r.title}
              aria-pressed={i === active}
              data-distance={Math.min(Math.abs(active - i), 4)}
              title={r.title}
              onClick={() => {
                const visual =
                  container.current?.querySelectorAll(".workVisual")[i];
                if (visual)
                  window.scrollTo({
                    top:
                      scrollY +
                      visual.getBoundingClientRect().top -
                      Math.max(
                        92,
                        (innerHeight - visual.clientHeight + 76) / 2,
                      ),
                    behavior: "smooth",
                  });
              }}
            >
              <i />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
