import type { CSSProperties, ReactNode } from "react";

import { assemblyParts } from "../lib/assembly";
import type { Row } from "../lib/portfolio";

function Paint() {
  return (
    <defs>
      <linearGradient id="buildOrange" x2="0" y2="1">
        <stop stopColor="#ffdc91" />
        <stop offset=".22" stopColor="#ff963b" />
        <stop offset=".55" stopColor="#ff6122" />
        <stop offset="1" stopColor="#b22c11" />
      </linearGradient>
      <linearGradient id="buildGlass" x2=".3" y2="1">
        <stop stopColor="#8d9ead" />
        <stop offset=".45" stopColor="#353e4d" />
        <stop offset="1" stopColor="#0d111d" />
      </linearGradient>
      <linearGradient id="buildMetal" x2=".55" y2="1">
        <stop stopColor="#fff8de" />
        <stop offset=".48" stopColor="#777c8d" />
        <stop offset=".6" stopColor="#d4d7d8" />
        <stop offset="1" stopColor="#474c5a" />
      </linearGradient>
      <linearGradient id="buildSkin" x1="0" y1=".2" x2=".15" y2="1">
        <stop stopColor="#ffcf96" />
        <stop offset=".23" stopColor="#e79860" />
        <stop offset=".56" stopColor="#ac5636" />
        <stop offset="1" stopColor="#512337" />
      </linearGradient>
      <linearGradient id="buildSleeve" x1="0" y1="0" x2=".45" y2="1">
        <stop stopColor="#393d4b" />
        <stop offset=".6" stopColor="#171821" />
        <stop offset="1" stopColor="#0a0a12" />
      </linearGradient>
      <linearGradient id="buildBeam">
        <stop stopColor="#fff7cf" stopOpacity=".95" />
        <stop offset="1" stopColor="#ffae48" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="buildFlare">
        <stop stopColor="#fff" />
        <stop offset=".14" stopColor="#ffeacb" stopOpacity=".8" />
        <stop offset=".52" stopColor="#ff9f47" stopOpacity=".24" />
        <stop offset="1" stopColor="#ff8731" stopOpacity="0" />
      </radialGradient>
      <pattern
        id="buildHatch"
        width="5"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(27)"
      >
        <path stroke="#000" strokeOpacity=".32" d="M0 0v6" />
      </pattern>
    </defs>
  );
}

// Centred local coordinates let the rims turn around their hubs, including
// while the entire car is accelerating across the stage.
function Wheel() {
  return (
    <g>
      <circle r="61" fill="#101118" stroke="#555660" strokeWidth="2" />
      <circle
        r="55"
        fill="none"
        stroke="#282932"
        strokeWidth="6"
        strokeDasharray="1.4 3"
      />
      <circle r="47" fill="#090a10" stroke="url(#buildMetal)" strokeWidth="3" />
      <circle r="35" fill="#4c4f5b" />
      <circle
        r="30"
        stroke="#13131b"
        strokeWidth="3"
        strokeDasharray="2 4"
        fill="none"
      />
      <path fill="#ff581a" d="M-28-23Q-46 0-28 21L-20 16V-16Z" />
      <g className="assemblyRim">
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 36 + ")"}
            fill="url(#buildMetal)"
            d="M-6-6L-2-38 -8-45 -2-45 5-40 2-7Z"
          />
        ))}
        <circle r="13" fill="#22242f" stroke="#818392" />
        <circle r="7" fill="#ff6f23" stroke="#0e1015" strokeWidth="2" />
      </g>
    </g>
  );
}

function Shell() {
  return (
    <>
      <path
        fill="#0b0d13"
        d="M-324-24L-228-52 140-50 325 8 328 57 295 64Q286-30 216-30Q141-30 143 68H-144Q-146-30-217-30Q-289-30-290 61L-319 50Z"
      />
      <path
        fill="url(#buildOrange)"
        stroke="#ff963c"
        strokeWidth="1.6"
        d="M-332-18Q-329-34-293-40L-215-57L-116-58L122-53L193-46L278-21L319 3L332 25L322 51L292 57C296-65 137-62 142 57L-143 60C-132-62-295-63-291 55L-321 43L-333 16Z"
      />
      <path fill="#ffe3a7" d="M-326-28Q-298-41-213-55L70-52L-183-45Z" />
      <path
        fill="#91230e"
        d="M-145 25L-166-12Q-115-1-19 0L130-12 35 6-59 16-103 46-143 53Z"
      />
      <path fill="#16151b" d="M-152-9L-68 7-124 35Z" />
      <path fill="#fca152" d="M-136 56L-67 22 122 0-59 27Z" />
      <path fill="#fe7224" d="M-73 43L114 12 132 42Z" />
      <path
        fill="none"
        stroke="#712611"
        strokeWidth="2"
        d="M-68-47Q-92-19-51 32H106L126-11 104-45M-144 52L134 48"
      />
      <path fill="#221c20" d="M-55-32h30l-6 5h-28Z" />
      <path
        fill="#14151d"
        d="M-146 54L139 45 148 62-147 65ZM-330 29l32 11 3 17-23-6Z"
      />
      <path fill="#424553" d="M-127 56L128 50 74 55Z" />
      <path
        fill="#151621"
        d="M286 25L329 16 316 40 296 48ZM290 56L338 48 343 56 289 66Z"
      />
      <path
        fill="#ffd391"
        d="M-152 24C-172-43-264-39-287 26C-272-43-170-48-152 24ZM146 22C170-44 259-41 285 24C259-47 163-48 146 22Z"
      />
      <path fill="#151720" d="M-330 9L-325 24 -305 26 -300 12Z" />
      <path
        stroke="#ff7b2a"
        strokeWidth="2"
        d="M-143 65L145 62M292 65L341 56"
      />
    </>
  );
}

function Roof() {
  return (
    <>
      <path
        fill="url(#buildOrange)"
        stroke="#ffbd76"
        strokeWidth="1.6"
        d="M-230-51L-121-100Q-91-115-34-113Q13-113 52-97L152-48Z"
      />
      <path fill="#10121b" d="M-165-52Q-108-97-77-101Q-5-113 43-94L131-50Z" />
      <path fill="url(#buildGlass)" d="M-116-57L-80-94Q-52-104 6-96L72-60Z" />
      <path fill="url(#buildGlass)" d="M32-93L47-89 119-56 86-58Z" />
      <path
        fill="#fff"
        opacity=".18"
        d="M-59-98L-27-99 -78-58 -109-58ZM-21-98L-14-98 -64-58 -72-58Z"
      />
      <path
        stroke="#ffe6c2"
        strokeWidth="2"
        fill="none"
        d="M-152-85Q-83-126 20-106L56-93"
      />
      <path fill="#201923" d="M74-46L63-64 71-64 88-47Z" />
      <path fill="#ff782b" d="M45-64Q42-74 71-71L78-64 69-58 46-59Z" />
    </>
  );
}
function Tail() {
  return (
    <>
      <path
        fill="#2c2d38"
        stroke="#727585"
        d="M-301-25L-319-69H-306L-276-27Z"
      />
      <path
        fill="#191921"
        stroke="#d9a678"
        strokeWidth="2"
        d="M-352-75L-258-70 -252-60 -351-63Z"
      />
      <path fill="#fc6720" d="M-353-79L-325-78 -313-62 -343-60Z" />
      <path fill="#46111c" d="M-335-26L-266-23 -288-7 -337-9Z" />
      <path stroke="#ff3926" strokeWidth="7" d="M-335-21l55 1" />
      <path stroke="#ffb491" strokeWidth="2" d="M-335-21l55 1" />
    </>
  );
}
function Nose() {
  return (
    <>
      <path
        fill="url(#buildOrange)"
        stroke="#ffae5b"
        d="M128-50Q223-53 291-25L326 2 284-4Q207-38 155-20Z"
      />
      <path fill="#ffda8d" d="M148-47Q226-51 291-24L247-35Z" />
      <path fill="#171921" d="M253-25L304-16 328 4 282-3Z" />
      <path
        stroke="#ffeec1"
        strokeWidth="4"
        fill="none"
        d="M269-19L300-13 319-1"
      />
    </>
  );
}
// Both open palms support the tyres at y = 103. The thumbs sit behind
// the bodywork, and the fingers curl up towards the centre.
function Palm() {
  return (
    <g
      stroke="#511e1c"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        fill="url(#buildSkin)"
        d="M-450 209Q-376 165-352 132C-313 73-305 83-294 55C-281 30-268 55-274 74L-287 110Q-264 103-228 106L-160 93Q-136 81-117 70C-99 61-90 76-104 90L-153 129-240 168Z"
      />
      <path
        fill="#ffca89"
        d="M-288 114L-225 103 -161 96 -94 71Q-71 62-67 77L-79 96 -144 132 -262 156Z"
      />
      <path
        fill="url(#buildSkin)"
        d="M-417 183L-365 146Q-336 126-313 118C-285 107-241 97-210 105Q-180 111-161 107L-107 99 -47 81C-30 76-22 92-41 103L-85 127 -133 149 -206 163 -316 225Z"
      />
      <path
        fill="url(#buildSkin)"
        d="M-410 208L-346 156Q-331 139-282 130L-222 119Q-180 110-159 121L-93 111 -40 97C-19 94-19 110-38 119L-92 145 -165 165 -232 181 -289 224Z"
      />
      <path
        fill="url(#buildSkin)"
        d="M-436 202L-338 138C-303 117-245 108-211 122L-165 139 -108 133 -63 120C-49 117-39 128-51 137L-114 165 -170 178 -243 201 -289 203 -367 265Z"
      />
      <path
        fill="url(#buildSkin)"
        d="M-364 166Q-336 140-307 140C-254 140-237 155-190 163L-133 159 -100 152Q-82 149-79 159Q-78 166-99 173L-161 192C-193 201-219 219-258 216Q-295 214-343 267L-430 280Z"
        stroke="none"
      />
      <path
        fill="none"
        d="M-291 147C-253 149-221 163-190 163L-133 159 -100 152Q-82 149-79 159Q-78 166-99 173L-161 192C-193 201-219 219-258 216Q-295 214-343 267"
      />
      <path
        fill="#772f28"
        stroke="none"
        d="M-315 176Q-257 208-208 193L-127 174Q-226 215-250 214L-298 228 -327 211Z"
      />
      <path
        stroke="none"
        fill="url(#buildHatch)"
        d="M-314 168Q-242 211-182 187L-129 179 -184 200 -288 222Z"
      />
      <path
        fill="none"
        stroke="#ffe3ae"
        strokeWidth="3"
        d="M-346 154L-317 134Q-264 108-210 124M-182 142L-163 143 -111 137M-198 167L-135 163 -102 156M-112 114L-81 111M-277 60L-281 77"
      />
      <path
        fill="none"
        stroke="#733424"
        d="M-229 168Q-209 171-202 183M-170 164L-166 178M-126 160L-122 167M-110 135L-105 142M-95 113L-92 121M-278 128Q-264 123-239 128"
      />
      <path
        fill="url(#buildSleeve)"
        d="M-484 213L-373 144Q-318 149-294 244L-440 362 -550 277Z"
      />
      <path
        fill="#12131d"
        d="M-441 199L-399 166Q-350 172-326 269L-382 315Q-387 234-441 199Z"
      />
      <path
        fill="none"
        stroke="#ff762e"
        strokeWidth="6"
        d="M-397 166Q-350 176-325 268"
      />
      <path
        fill="none"
        stroke="#85828a"
        strokeDasharray="4 4"
        d="M-382 156Q-332 168-308 248"
      />
      <path
        stroke="none"
        fill="#0a0b12"
        d="M-542 254L-416 203 -462 264 -378 241 -401 333 -560 372Z"
      />
    </g>
  );
}

function Chassis() {
  return (
    <g strokeLinejoin="round">
      <path
        d="M-313 27L-255-7H-163L-130 25H129L166-7H260L311 26 292 42H-300Z"
        fill="#171921"
        stroke="url(#buildMetal)"
        strokeWidth="8"
      />
      <path
        d="M-234-3L-190 34 -170-3M-128 28L-85 52 -35 28 12 52 69 28 121 50M175-2L199 35 246-3"
        fill="none"
        stroke="#ff803e"
        strokeWidth="6"
      />
      <path
        d="M-300 36L293 36 316 60 284 68H-291L-316 51Z"
        fill="url(#buildMetal)"
        stroke="#15151e"
        strokeWidth="5"
      />
      <path fill="#10121b" d="M-290 47H283L298 60H-274Z" />
      {[-218, -135, 135, 217].map((x) => (
        <circle
          key={x}
          cx={x}
          cy="46"
          r="12"
          fill="#1c1d26"
          stroke="#ff8231"
          strokeWidth="4"
        />
      ))}
      <path d="M-290 68H293" stroke="#ff7029" strokeWidth="3" />
    </g>
  );
}

function Engine() {
  return (
    <g strokeLinejoin="round">
      <path
        d="M-61-17L-48-35H26L53-17V18L36 36H-39L-61 19Z"
        fill="#262832"
        stroke="url(#buildMetal)"
        strokeWidth="4"
      />
      {[-51, -30, -9, 12].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path
            d="M0 0Q-11 21 23 28"
            fill="none"
            stroke="url(#buildMetal)"
            strokeWidth="10"
          />
          <rect
            x="-4"
            y="-43"
            width="16"
            height="14"
            rx="2"
            fill="url(#buildMetal)"
          />
        </g>
      ))}
      <rect
        x="-66"
        y="-31"
        width="99"
        height="36"
        rx="6"
        fill="url(#buildOrange)"
        stroke="#ffc88c"
        strokeWidth="2"
      />
      <path
        stroke="#421717"
        strokeWidth="3"
        fill="none"
        d="M-31-20l-9 7 9 7m29-14 9 7-9 7m-12-17-6 20"
      />
      <circle
        cx="46"
        cy="5"
        r="23"
        fill="#171921"
        stroke="url(#buildMetal)"
        strokeWidth="7"
      />
      <circle
        cx="46"
        cy="5"
        r="12"
        fill="#ff7130"
        stroke="#ffe2ab"
        strokeWidth="2"
      />
    </g>
  );
}

function Drive() {
  return (
    <>
      <g className="driveShaft">
        <rect x="-200" y="32" width="400" height="20" fill="url(#buildMetal)" />
        <path
          d="M-88 42H79"
          stroke="#141620"
          strokeWidth="23"
          strokeDasharray="7 6"
        />
        <path
          fill="url(#buildOrange)"
          stroke="#fbcd99"
          strokeWidth="2"
          d="M-51 30L-22 8H19L50 31V51L24 74H-24L-51 51Z"
        />
        <circle
          cy="42"
          r="20"
          fill="#181923"
          stroke="url(#buildMetal)"
          strokeWidth="5"
        />
      </g>
      <g transform="translate(-217 42)">
        <Wheel />
      </g>
      <g transform="translate(216 42)">
        <Wheel />
      </g>
    </>
  );
}

// The illustration itself travels from its labelled position into the car.
// Offsets are relative to the part's final centre, in SVG units.
function Part({
  settings,
  mesh,
  x,
  y,
  dx,
  dy,
  scale,
  lag,
  children,
}: {
  settings: Row;
  mesh: (typeof assemblyParts)[number]["mesh"];
  x: number;
  y: number;
  dx: number;
  dy: number;
  scale: number;
  lag: number;
  children: ReactNode;
}) {
  const index = assemblyParts.findIndex((slot) => slot.mesh === mesh);
  const phase = settings["phase_" + mesh].trim();
  const part = settings["part_" + mesh].trim();
  const position = {
    "--cx": x + "px",
    "--cy": y + "px",
    "--dx": dx + "px",
    "--dy": dy + "px",
    "--part-scale": scale,
    "--lag": lag + "ms",
  } as CSSProperties;
  return (
    <g
      className={"assemblyPart stage" + index}
      data-phase={phase}
      data-part={part}
      style={position}
    >
      <g className="partLabel" textAnchor="middle">
        <text
          y="67"
          fontSize={Math.min(22, 233 / (phase.length || 1))}
          fill="#fff4e7"
          fontWeight="600"
          letterSpacing="-.5"
        >
          {phase}
        </text>
        <text
          y="88"
          fontSize={Math.min(13, 220 / (part.length || 1))}
          fill="#ffaf77"
          fontFamily="Mono,monospace"
          letterSpacing="1.3"
        >
          {part.toUpperCase()}
        </text>
      </g>
      <g className="partSeat">
        <g className="partDrawing">
          <g transform={"translate(" + -x + " " + -y + ")"}>{children}</g>
        </g>
      </g>
    </g>
  );
}

function Motor({ settings }: { settings: Row }) {
  return (
    <g className="assemblyMotor">
      <Part
        settings={settings}
        mesh="frame"
        x={0}
        y={30}
        dx={0}
        dy={6}
        scale={0.33}
        lag={0}
      >
        <Chassis />
      </Part>
      <Part
        settings={settings}
        mesh="engine"
        x={-102}
        y={-3}
        dx={0}
        dy={-3}
        scale={0.91}
        lag={175}
      >
        <g transform="translate(-102 -3)">
          <Engine />
        </g>
      </Part>
      <Part
        settings={settings}
        mesh="body"
        x={0}
        y={0}
        dx={0}
        dy={-116}
        scale={0.33}
        lag={310}
      >
        <Shell />
        <Tail />
        <g stroke="url(#buildMetal)" strokeWidth="3">
          <path fill="#292d36" d="M-330 32h29v16h-29z" />
          <ellipse cx="-330" cy="40" rx="5" ry="9" fill="#08090d" />
        </g>
      </Part>
      <Part
        settings={settings}
        mesh="canopy"
        x={-36}
        y={-78}
        dx={-30}
        dy={-143}
        scale={0.54}
        lag={475}
      >
        <Roof />
      </Part>
      <Part
        settings={settings}
        mesh="lamps"
        x={235}
        y={-23}
        dx={51}
        dy={-154}
        scale={0.91}
        lag={575}
      >
        <Nose />
      </Part>
      <Part
        settings={settings}
        mesh="driveline"
        x={0}
        y={42}
        dx={0}
        dy={47}
        scale={0.38}
        lag={85}
      >
        <Drive />
      </Part>
      <g className="assemblyLights">
        <path fill="url(#buildBeam)" d="M301-13L810-42V103L313-3Z" />
        <ellipse cx="308" cy="-9" rx="90" ry="35" fill="url(#buildFlare)" />
        <path stroke="#fff" strokeWidth="2" d="M248-8H419" />
        <ellipse cx="-325" cy="-20" rx="51" ry="16" fill="url(#buildFlare)" />
      </g>
    </g>
  );
}

// Each puff uses the same transparent texture, with separate paths for
// the small exhaust pulses and the larger clouds that cross the camera.
function Exhaust() {
  return (
    <div className="assemblyExhaust">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <i
          className="exhaustPulse"
          key={i}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
      {[
        [-35, -17, 23],
        [1, 4, -44],
        [-10, 29, 106],
        [25, -22, -118],
        [41, 19, 67],
        [-37, 21, -18],
        [0, -32, 168],
        [10, 7, 32],
      ].map(([x, y, rot], i) => (
        <i
          key={i}
          className="smokeVeil"
          style={
            {
              "--i": i,
              "--left": x + "vw",
              "--top": y + "vh",
              "--spin": rot + "deg",
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function AssemblyArt({
  settings: s,
  signature,
}: {
  settings: Row;
  signature: string;
}) {
  const titleLength = s.introTitle.length + s.introAccent.length;
  const scale = (length: number, limit: number) =>
    length > limit ? { scale: String(limit / length) } : undefined;
  return (
    <div className="assemblyStageBox" aria-hidden="true">
      <svg className="assemblyCanvas" viewBox="-500 -350 1000 700" fill="none">
        <Paint />
        <g className="assemblyBlueprint" stroke="#ff9858">
          <ellipse rx="388" ry="212" strokeDasharray="3 9" opacity=".45" />
          <ellipse rx="416" ry="241" opacity=".12" />
          <path opacity=".38" d="M-433 0h44m778 0h44M0-266v20M0 246v20" />
          <circle cx="416" r="4" fill="#ff7426" />
          <circle cx="-416" r="4" fill="#ff7426" />
        </g>
        <g
          className="assemblyGuides"
          stroke="#ffa460"
          strokeWidth="1.3"
          strokeDasharray="5 8"
        >
          <path d="M-217-117V95M216-115V95M-102-181V35M109-163V9M-315 42H315" />
          <circle cx="-217" cy="42" r="65" />
          <circle cx="216" cy="42" r="65" />
        </g>
        <g className="assemblyHands">
          <g id="assemblyPalm">
            <Palm />
          </g>
          <use href="#assemblyPalm" transform="scale(-1 1)" />
        </g>
        <Motor settings={s} />
      </svg>
      <div className="assemblyTitle" style={scale(titleLength, 16)}>
        {s.introTitle} <em>{s.introAccent}</em>
      </div>
      <div className="assemblyRun">
        {s.introCommand && (
          <span className="assemblyCommand">
            <b>›</b> {s.introCommand}
          </span>
        )}
        {s.introStatus && (
          <span className="assemblyReady">
            <i /> {s.introStatus}
          </span>
        )}
      </div>
      <div className="assemblySignature">
        <span>{s.introCredit}</span>
        <div style={scale(signature.length, 19)}>{signature}</div>
      </div>
      <Exhaust />
    </div>
  );
}
