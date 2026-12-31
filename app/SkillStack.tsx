"use client";
import { useState, type CSSProperties } from "react";
import {
  PanelsTopLeft,
  Database,
  BrainCircuit,
  AudioLines,
  Code2,
  Cloud,
  Smartphone,
  PenTool,
  ArrowUpRight,
  Plus,
  Minus,
} from "lucide-react";
import { commas, skillSymbols, safeLink, type Row } from "@/lib/portfolio";
import { SiteLink } from "./SiteLink";
import { TechIcon } from "./Tech";
import "./skills.css";

const symbols = [
  PanelsTopLeft,
  Database,
  BrainCircuit,
  AudioLines,
  Code2,
  Cloud,
  Smartphone,
  PenTool,
];
export function glyph(row: Row, i: number) {
  const id = skillSymbols.findIndex((name) => name === row.glyph);
  return symbols[id > 0 ? id - 1 : i % 4];
}
const number = (n: number) => String(n + 1).padStart(2, "0");

function Circuit() {
  return (
    <svg
      className="wiring"
      viewBox="0 0 240 240"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 120 120)`}>
          <path d="M87 86V66L63 42V25 M95 83V60L83 48V35 M103 80V56L95 48V18 M112 82V32 M121 85V58L132 47V22 M130 83V62L145 47V37 M139 85V68L162 45V20 M147 86V73L175 45H201" />
          {[63, 83, 95, 112, 132, 145, 162, 201].map((x, i) => (
            <circle
              key={i}
              cx={x}
              cy={[25, 35, 18, 32, 22, 37, 20, 45][i]}
              r="2.3"
              fill="currentColor"
            />
          ))}
          <path d="M20 73V33Q20 20 33 20H48 M28 77V53L41 40H54 M36 82V63L49 50H58" />
          <circle cx="33" cy="32" r="4" />
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x={89 + i * 5.4}
              y="74"
              width="2.6"
              height="9"
              rx="1"
              fill="currentColor"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

export default function SkillStack({
  items,
  layersVisible,
  linkLabel,
}: {
  items: Row[];
  layersVisible: boolean;
  linkLabel: string;
}) {
  const [idx, select] = useState(0);
  const active = Math.min(idx, items.length - 1);
  const item = items[active];
  if (!item) return null;
  // Four physical layers fit the scene. Keep extra CMS entries accessible in the list.
  const start = Math.max(0, Math.min(active - 1, items.length - 4));
  const layers = items.slice(start, start + 4);
  return (
    <div className={"skillsLayout" + (layersVisible ? "" : " listOnly")}>
      {layersVisible && (
        <div
          className="stackScene"
          role="group"
          aria-label="Skill layers"
          onPointerMove={(e) => {
            if (
              e.pointerType !== "mouse" ||
              e.currentTarget.closest(".still") ||
              window.matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              "--spin",
              ((e.clientX - b.left) / b.width - 0.5) * 21 + "deg",
            );
            e.currentTarget.style.setProperty(
              "--tilt",
              ((e.clientY - b.top) / b.height - 0.5) * -12 + "deg",
            );
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--spin");
            e.currentTarget.style.removeProperty("--tilt");
          }}
        >
          <div className="boardGrid" />
          <div className="boardStack">
            {layers.map((t, i) => {
              const index = start + i;
              const Icon = glyph(t, index);
              const offset = (i - (layers.length - 1) / 2) * 29;
              return (
                <div
                  className="layerSlot"
                  key={t.id}
                  style={
                    {
                      "--spread": offset + "%",
                      "--gap":
                        index === active
                          ? active === start
                            ? "-3%"
                            : "6%"
                          : index < active
                            ? "-10%"
                            : "9%",
                      zIndex: 5 - i,
                    } as CSSProperties
                  }
                >
                  <button
                    className={"board" + (index === active ? " powered" : "")}
                    tabIndex={-1}
                    type="button"
                    onClick={() => select(index)}
                    aria-label={t.title + " layer"}
                    aria-pressed={index === active}
                  >
                    <span className="edge" />
                    <span className="pcb">
                      <Circuit />
                      <span className="processor">
                        <Icon size="58%" strokeWidth={1.6} />
                      </span>
                      <span className="indexStamp">{number(index)}</span>
                      <span className="contacts" />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div className="skillSelector">
        {items.map((t, i) => {
          const Icon = glyph(t, i),
            expanded = i === active;
          return (
            <div className="skillRow" key={t.id}>
              <button
                type="button"
                id={"skill-button-" + i}
                aria-expanded={expanded}
                aria-disabled={expanded}
                aria-controls={"skill-content-" + i}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  const next = (
                    {
                      ArrowDown: (i + 1) % items.length,
                      ArrowUp: (i + items.length - 1) % items.length,
                      Home: 0,
                      End: items.length - 1,
                    } as Record<string, number>
                  )[e.key];
                  if (typeof next !== "number") return;
                  e.preventDefault();
                  select(next);
                  document.getElementById("skill-button-" + next)?.focus();
                }}
              >
                <small>{number(i)}</small>
                <Icon size={22} strokeWidth={1.7} />
                <span>{t.title}</span>
                {expanded ? <Minus size={19} /> : <Plus size={19} />}
              </button>
              <div
                id={"skill-content-" + i}
                className="skillDetails"
                hidden={!expanded}
              >
                <p>{t.summary}</p>
                <ul>
                  {commas(t.stack).map((label, n) => (
                    <li key={n}>
                      <TechIcon name={label} />
                      {label}
                    </li>
                  ))}
                </ul>
                {safeLink(t.link) && (
                  <SiteLink className="under" href={safeLink(t.link)}>
                    {linkLabel} <ArrowUpRight size={16} />
                  </SiteLink>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
