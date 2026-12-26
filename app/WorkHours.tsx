"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

const regions = [
  { label: "India", cities: [["Kolkata", "Asia/Kolkata"]] },
  {
    label: "United States",
    cities: [
      ["New York", "America/New_York"],
      ["Chicago", "America/Chicago"],
      ["Denver", "America/Denver"],
      ["Los Angeles", "America/Los_Angeles"],
    ],
  },
  {
    label: "Middle East",
    cities: [
      ["Dubai", "Asia/Dubai"],
      ["Riyadh", "Asia/Riyadh"],
      ["Doha", "Asia/Qatar"],
    ],
  },
];

function LocalClock({
  region,
  now,
}: {
  region: (typeof regions)[number];
  now: Date | null;
}) {
  const [index, choose] = useState(0);
  const [city, zone] = region.cities[index];
  const time = now?.toLocaleTimeString("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const [hour, minute] = (time || "00:00").split(":").map(Number);
  return (
    <div className="localClock">
      <svg
        className="dial"
        aria-hidden="true"
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <circle cx="18" cy="18" r="16" opacity=".4" />
        <path d="M18 5v1M31 18h-1M18 31v-1M5 18h1" opacity=".7" />
        {time && (
          <>
            <path
              transform={`rotate(${hour * 30 + minute / 2} 18 18)`}
              d="M18 18v-7"
              strokeWidth="2.4"
            />
            <path
              transform={`rotate(${minute * 6} 18 18)`}
              d="M18 20V7"
              stroke="var(--accent)"
            />
            <circle
              cx="18"
              cy="18"
              r="1.8"
              fill="var(--accent)"
              stroke="none"
            />
          </>
        )}
      </svg>
      <div>
        <strong>{region.label}</strong>
        <time dateTime={time}>
          {time
            ? (hour % 12 || 12) +
              ":" +
              String(minute).padStart(2, "0") +
              " " +
              (hour < 12 ? "AM" : "PM")
            : "–:––"}
        </time>
        <div className="clockCity">
          {city}
          {region.cities.length > 1 && (
            <>
              <ChevronDown size={13} aria-hidden="true" />
              <select
                value={index}
                onChange={(e) => choose(Number(e.target.value))}
                aria-label={"Reference city in " + region.label}
              >
                {region.cities.map(([name], i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
export default function WorkHours() {
  const [now, tick] = useState<Date | null>(null);
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const date = new Date();
      tick(date);
      timer = window.setTimeout(refresh, 60020 - (date.getTime() % 60000));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <section className="workHours arrive" aria-label="Time zone availability">
      <div className="zoneLabel">Available to work across these time zones</div>
      <div className="localTimes">
        {regions.map((region) => (
          <LocalClock key={region.label} region={region} now={now} />
        ))}
      </div>
    </section>
  );
}
