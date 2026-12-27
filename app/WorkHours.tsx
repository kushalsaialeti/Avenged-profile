"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { zoneAvailable, zoneStatus, type Row } from "@/lib/portfolio";
import { Portrait } from "./Portrait";
import { mountGlobe, type GlobeHandle } from "./globe";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(notify: () => void) {
  const query = reduced();
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function clockAt(city: Row, now: Date | null, format: string) {
  if (!now) return { time: "–:––", offset: "" };
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: city.zone,
    hour: "numeric",
    minute: "2-digit",
    hourCycle: format === "24-hour" ? "h23" : "h12",
    timeZoneName: "shortOffset",
  }).formatToParts(now);
  return {
    time: parts
      .filter((p) => p.type !== "timeZoneName")
      .map((p) => p.value)
      .join("")
      .trim(),
    offset:
      parts
        .find((p) => p.type === "timeZoneName")
        ?.value.replace("GMT", "UTC") || "",
  };
}

function AvailabilityMap({ s, zones }: { s: Row; zones: Row[] }) {
  const [now, tick] = useState<Date | null>(null);
  const [focus, choose] = useState(0);
  const noMotion = useSyncExternalStore(
    subscribe,
    () => reduced().matches,
    () => false,
  );
  const city = zones[focus];
  const clocks = s.showClocks !== "no";
  const { time, offset } = clockAt(city, now, s.clockFormat);
  const on = zoneAvailable(s, city);
  const playing = s.motion === "yes" && !noMotion && s.rotateGlobe !== "no";
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<GlobeHandle | undefined>(undefined);
  const latest = useRef({ focus, playing });
  useEffect(() => {
    latest.current = { focus, playing };
  }, [focus, playing]);
  useEffect(() => {
    const map = mountGlobe(
      canvas.current!,
      zones,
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
  }, [zones, s]);
  useEffect(() => handle.current?.run(playing), [playing]);
  useEffect(() => {
    if (!clocks && s.showOffset === "no") return;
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
  }, [clocks, s.showOffset]);
  function go(n: number) {
    choose(n);
    handle.current?.focus(n);
  }

  return (
    <section
      className="availabilityMap"
      data-size={s.globeSize}
      aria-label={s.zoneLabel || "Time zone availability"}
    >
      <div className="earth">
        <canvas
          tabIndex={0}
          ref={canvas}
          aria-label="Drag to rotate the globe or use the arrow keys to change time zones."
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              go(
                (focus + (e.key === "ArrowRight" ? 1 : -1) + zones.length) %
                  zones.length,
              );
            }
          }}
        />
      </div>
      <div className="zoneInfo">
        {s.zoneLabel && <div className="zoneCaption">{s.zoneLabel}</div>}
        <div
          className="zoneReading"
          key={city.id}
          aria-live={playing ? "off" : "polite"}
          aria-atomic="true"
        >
          <div className="zoneName">{city.region}</div>
          {clocks && <time>{time}</time>}
          <div className="zoneDetails">
            {[
              s.showCity !== "no" && city.title,
              city.zoneShort,
              s.showOffset !== "no" && offset,
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
          {s.showZoneStatus !== "no" && (
            <div className="zoneStatus" data-available={on}>
              <i
                aria-hidden="true"
                style={{
                  backgroundColor: on ? s.availableColor : s.unavailableColor,
                }}
              />
              {zoneStatus(s, city)}
            </div>
          )}
        </div>
        <div className="zoneControls">
          {zones.length > 1 &&
            zones.map((z, i) => (
              <button
                className="zonePick"
                key={z.id}
                type="button"
                aria-label={"Show " + z.region + " · " + z.title}
                title={z.region + " · " + z.title}
                aria-pressed={i === focus}
                onClick={() => go(i)}
              >
                <i />
              </button>
            ))}
        </div>
      </div>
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
      <AvailabilityMap
        key={zones.map((z) => z.id).join(",")}
        s={s}
        zones={zones}
      />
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
