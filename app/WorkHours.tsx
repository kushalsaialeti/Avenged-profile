"use client";

import {
  useState,
  useEffect,
  useRef,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  ChevronDown,
  Globe2,
  Layers2,
  Pause,
  Play,
  MoveHorizontal,
  MapPin,
} from "lucide-react";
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
function World({
  cities,
  s,
  focus,
  choose,
  playing,
  now,
  epoch,
}: {
  cities: Row[];
  s: Row;
  focus: number;
  choose: (n: number) => void;
  playing: boolean;
  now: Date | null;
  epoch: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    label = useRef<HTMLDivElement>(null),
    handle = useRef<GlobeHandle | undefined>(undefined);
  const latest = useRef({ focus, playing });
  useEffect(() => {
    latest.current = { focus, playing };
  }, [focus, playing]);
  useEffect(() => {
    const map = mountGlobe(
      canvas.current!,
      label.current!,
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
  }, [cities, s, choose]);
  useEffect(() => handle.current?.run(playing), [playing]);
  useEffect(() => {
    if (epoch) handle.current?.focus(latest.current.focus);
  }, [epoch]);
  const spot = cities[focus];
  return (
    <div className="earth">
      <canvas
        tabIndex={0}
        ref={canvas}
        aria-label="Work locations. Drag to rotate or use the left and right arrow keys to select a city."
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const n =
              (focus + (e.key === "ArrowRight" ? 1 : -1) + cities.length) %
              cities.length;
            choose(n);
            handle.current?.focus(n);
          }
        }}
      />
      <div ref={label} className="mapPin" aria-hidden="true">
        <span>
          <MapPin size={13} />
          {spot.title}
        </span>
        <small>{timeAt(spot, now)}</small>
        <em
          className={
            s.available === "yes" && spot.available !== "no" ? "online" : ""
          }
        >
          {s.available === "yes" && spot.available !== "no"
            ? s.availability
            : s.unavailable}
        </em>
      </div>
    </div>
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
  const [now, tick] = useState<Date | null>(null);
  const [focus, choose] = useState(0);
  const [epoch, requestFocus] = useState(0);
  const [paused, pause] = useState(false);
  const [mode, setMode] = useState(s.heroView);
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
  const globe = s.showGlobe !== "no" && !!cities.length,
    portrait = s.showPortrait !== "no";
  const viewing = globe && (!portrait || mode !== "Cards");
  const canPlay = s.motion === "yes" && !noMotion && s.rotateGlobe !== "no";
  function go(n: number) {
    choose(n);
    requestFocus((t) => t + 1);
    if (globe) setMode("Globe");
  }
  useEffect(() => {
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
  }, []);
  return (
    <>
      {(globe || portrait) && (
        <div className={"heroScene " + (viewing ? "worldMode" : "cardMode")}>
          {viewing ? (
            <World
              cities={cities}
              s={s}
              focus={focus}
              choose={choose}
              now={now}
              epoch={epoch}
              playing={canPlay && !paused}
            />
          ) : (
            <Portrait s={s} projects={projects} />
          )}
          <div className="sceneActions">
            {globe && portrait && (
              <div className="viewSwitch" role="group" aria-label="Hero view">
                <button
                  type="button"
                  aria-pressed={viewing}
                  onClick={() => setMode("Globe")}
                >
                  <Globe2 size={15} />
                  Globe
                </button>
                <button
                  type="button"
                  aria-pressed={!viewing}
                  onClick={() => setMode("Cards")}
                >
                  <Layers2 size={15} />
                  Profile cards
                </button>
              </div>
            )}
            {viewing && canPlay && (
              <button
                className="playToggle"
                type="button"
                onClick={() => pause((v) => !v)}
                aria-label={
                  paused ? "Resume globe rotation" : "Pause globe rotation"
                }
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            )}
            {viewing && !portrait && (
              <small>
                <MoveHorizontal size={15} />
                Drag to rotate
              </small>
            )}
          </div>
        </div>
      )}
      {s.showClocks !== "no" && cities.length > 0 && (
        <section
          className={
            "worldTimes arrive" + (cities.length === 3 ? "" : " variableZones")
          }
          aria-label="Time zone availability"
        >
          <div className="timesIntro">
            <Globe2 size={21} />
            <span>{s.available === "yes" ? s.zoneLabel : s.unavailable}</span>
          </div>
          {regions.map((group, i) => {
            const city = cities[i],
              on = city.available !== "no" && s.available === "yes";
            const clock = timeAt(city, now),
              [hh, mm] = clock.split(":");
            const hour = Number(hh) || 0,
              minute = parseInt(mm) || 0;
            return (
              <div
                key={group.name}
                className={
                  "regionalTime" +
                  (viewing && focus === i ? " currentZone" : "")
                }
              >
                <button
                  type="button"
                  className="goZone"
                  disabled={!globe}
                  onClick={() => go(i)}
                  aria-pressed={viewing && focus === i}
                  aria-label={
                    group.name +
                    " · " +
                    city.title +
                    " · " +
                    clock +
                    " · " +
                    (on ? s.availability : s.unavailable)
                  }
                >
                  <svg
                    aria-hidden="true"
                    className="cityDial"
                    viewBox="0 0 36 36"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <circle cx="18" cy="18" r="16" opacity=".45" />
                    <path d="M18 5v1M31 18h-1M18 31v-1M5 18h1" opacity=".65" />
                    {now && (
                      <>
                        <path
                          transform={`rotate(${hour * 30 + minute / 2} 18 18)`}
                          d="M18 18V10"
                          strokeWidth="2.1"
                        />
                        <path
                          transform={`rotate(${minute * 6} 18 18)`}
                          d="M18 20V7"
                          stroke="var(--accent)"
                        />
                      </>
                    )}
                  </svg>
                  <span className="timeReadout">
                    <strong>{group.name}</strong>
                    <time>{clock}</time>
                  </span>
                </button>
                <div className="cityOption">
                  <i className={on ? "online" : ""} />
                  {city.title}
                  {group.rows.length > 1 && (
                    <>
                      <ChevronDown size={13} />
                      <select
                        aria-label={"Reference city in " + group.name}
                        value={city.id}
                        onChange={(e) => {
                          select({
                            ...selection,
                            [group.name]: e.target.value,
                          });
                          go(i);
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
      )}
    </>
  );
}
