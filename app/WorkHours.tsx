"use client";

import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useSyncExternalStore,
} from "react";
import { ChevronDown, Pause, Play } from "lucide-react";
import type { Row } from "@/lib/portfolio";
import { Portrait } from "./Portrait";
import { mountGlobe, type GlobeHandle } from "./globe";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(notify: () => void) {
  const query = reduced();
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
function timeAt(city: Row, now: Date | null) {
  if (!now) return "–:––";
  try {
    return now.toLocaleTimeString("en-US", {
      timeZone: city.zone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "—";
  }
}

function AvailabilityMap({ s, zones }: { s: Row; zones: Row[] }) {
  const [now, tick] = useState<Date | null>(null);
  const [focus, choose] = useState(0);
  const [paused, pause] = useState(false);
  const noMotion = useSyncExternalStore(
    subscribe,
    () => reduced().matches,
    () => false,
  );
  const [selection, select] = useState<Record<string, string>>({});
  const regions = useMemo(
    () =>
      Array.from(new Set(zones.map((z) => z.region))).map((name) => ({
        name,
        rows: zones.filter((z) => z.region === name),
      })),
    [zones],
  );
  const cities = useMemo(
    () =>
      regions.map(
        (group) =>
          group.rows.find((z) => z.id === selection[group.name]) ||
          group.rows[0],
      ),
    [regions, selection],
  );
  const clocks = s.showClocks !== "no";
  const canPlay = s.motion === "yes" && !noMotion && s.rotateGlobe !== "no";
  const playing = canPlay && !paused;
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HTMLElement>(null);
  const handle = useRef<GlobeHandle | undefined>(undefined);
  const latest = useRef({ focus, playing });
  useEffect(() => {
    latest.current = { focus, playing };
  }, [focus, playing]);
  useEffect(() => {
    const map = mountGlobe(
      canvas.current!,
      scene.current!,
      cities,
      latest.current.focus,
      s,
      choose,
      latest.current.playing,
    );
    handle.current = map;
    return () => {
      map?.dispose();
      handle.current = undefined;
    };
  }, [cities, s]);
  useEffect(() => handle.current?.run(playing), [playing]);
  useEffect(() => {
    if (!clocks) return;
    let timer: number;
    const refresh = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      const date = new Date();
      tick(date);
      timer = window.setTimeout(refresh, 60020 - (date.getTime() % 60000));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [clocks]);
  function go(n: number) {
    choose(n);
    handle.current?.focus(n);
  }

  // Use alternating sides and center the shorter column when the count is odd.
  // The sphere always occupies its own column, even with custom region names.
  const rows = clocks ? 2 * Math.ceil(regions.length / 2) : 2;
  return (
    <section
      className="availabilityMap"
      ref={scene}
      aria-label={
        s.available === "yes"
          ? s.zoneLabel || "Time zone availability"
          : s.unavailable
      }
      style={{ gridTemplateRows: "repeat(" + rows + ", 1fr)" }}
    >
      <div className="earth">
        <canvas
          tabIndex={0}
          ref={canvas}
          aria-label="Work locations. Drag to rotate or use the left and right arrow keys to select a city."
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              go(
                (focus + (e.key === "ArrowRight" ? 1 : -1) + cities.length) %
                  cities.length,
              );
            }
          }}
        />
        {canPlay && (
          <button
            className="playToggle"
            type="button"
            onClick={() => pause((v) => !v)}
            aria-label={
              paused ? "Resume globe rotation" : "Pause globe rotation"
            }
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        )}
      </div>
      {clocks && (
        <svg className="zoneLeaders" aria-hidden="true">
          {regions.map(({ name }, i) => (
            <path key={name} data-current={focus === i} />
          ))}
        </svg>
      )}
      {clocks &&
        regions.map((group, i) => {
          const city = cities[i];
          const on = city.available !== "no" && s.available === "yes";
          const clock = timeAt(city, now);
          const left = i % 2 === 1;
          const row =
            1 + 2 * Math.floor(i / 2) + (left ? cities.length % 2 : 0);
          return (
            <div
              className="zoneNote"
              key={group.name}
              data-side={left ? "left" : "right"}
              style={{ gridRow: row + " / span 2" }}
            >
              <button
                type="button"
                className="goZone"
                onClick={() => go(i)}
                aria-pressed={focus === i}
                aria-label={[
                  group.name,
                  city.title,
                  clock,
                  on ? s.availability : s.unavailable,
                ].join(" · ")}
              >
                <strong>{group.name}</strong>
                <time>
                  {clock}
                  <i className={on ? "online" : ""} />
                </time>
              </button>
              <div className="cityOption">
                {city.title}
                {group.rows.length > 1 && (
                  <>
                    <ChevronDown size={13} />
                    <select
                      aria-label={"Reference city in " + group.name}
                      value={city.id}
                      onChange={(e) => {
                        select({ ...selection, [group.name]: e.target.value });
                        choose(i);
                      }}
                    >
                      {group.rows.map((z) => (
                        <option value={z.id} key={z.id}>
                          {z.title}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </div>
            </div>
          );
        })}
    </section>
  );
}

export default function WorkHours({
  s,
  projects,
  zones,
}: {
  s: Row;
  projects: Row[];
  zones: Row[];
}) {
  const globe =
    s.showGlobe !== "no" && zones.length > 0 ? (
      <AvailabilityMap s={s} zones={zones} />
    ) : null;
  const deck =
    s.showPortrait !== "no" ? (
      <div className="heroScene">
        <Portrait s={s} projects={projects} />
      </div>
    ) : null;
  return s.mobileFirst === "Globe" ? (
    <>
      {globe}
      {deck}
    </>
  ) : (
    <>
      {deck}
      {globe}
    </>
  );
}
