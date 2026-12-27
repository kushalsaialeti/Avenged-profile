"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

type CursorPoint = { x: number; y: number };

export default function ProjectEye({
  start,
  tone,
}: {
  start: CursorPoint;
  tone: string;
}) {
  const id = useId();
  const eye = useRef<HTMLDivElement>(null);
  const x = useMotionValue(start.x),
    y = useMotionValue(start.y);
  const followX = useSpring(x, { stiffness: 440, damping: 27, mass: 0.5 });
  const followY = useSpring(y, { stiffness: 440, damping: 27, mass: 0.5 });
  const clamp = (n: number) => Math.min(1, Math.max(-1, n));
  // Keep the pointer tip accurate. Only the gaze and the lean have inertia.
  const gazeX = useTransform(() => clamp((x.get() - followX.get()) / 66) * 9);
  const gazeY = useTransform(() => clamp((y.get() - followY.get()) / 66) * 4);
  const lean = useTransform(
    () => -8 + clamp((x.get() - followX.get()) / 75) * 13,
  );
  useEffect(() => {
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const press = () => eye.current?.setAttribute("data-press", "true");
    const release = () => eye.current?.removeAttribute("data-press");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [x, y]);

  // A viewport layer keeps the eye at the pointer when the card scrolls under it.
  return createPortal(
    <motion.div
      ref={eye}
      aria-hidden="true"
      className="projectEye"
      style={{ x, y, rotate: lean, color: tone }}
    >
      <svg viewBox="-62 -48 124 96" fill="none">
        <defs>
          <radialGradient id={id}>
            <stop stopColor="#fff" />
            <stop offset=".5" stopColor={tone} />
            <stop offset=".84" stopColor={tone} />
            <stop offset="1" stopColor="#241933" />
          </radialGradient>
        </defs>
        <g className="eyeBlink">
          <path
            d="M-45 0Q0 -55 45 0Q0 55 -45 0Z"
            fill="#fffdf5"
            stroke="#14131d"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M-38 -11Q-4 -43 31 -19"
            stroke="currentColor"
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          <motion.g style={{ x: gazeX, y: gazeY }}>
            <circle
              r="21"
              fill={"url(#" + id + ")"}
              stroke="#14131d"
              strokeWidth="2.4"
            />
            <circle
              r="17"
              stroke="#241933"
              strokeOpacity=".43"
              strokeWidth="5"
              strokeDasharray="1.1 2.46"
            />
            <circle r="13" fill="#10101b" />
            <path
              d="M-7 -12Q-6 -6 1 -5Q-6 -4 -7 3Q-8 -4 -15 -5Q-8 -6 -7 -12"
              fill="white"
            />
            <circle cx="6" cy="6" r="2.5" fill="white" />
          </motion.g>
        </g>
        <path
          className="eyeGlint"
          d="M43 -38Q44 -27 55 -26Q44 -25 43 -14Q42 -25 31 -26Q42 -27 43 -38Z"
          fill="currentColor"
          stroke="#14131d"
          strokeWidth="1.6"
        />
        <path
          className="eyeGlint mini"
          d="M-41 13Q-40 20 -33 21Q-40 22 -41 29Q-42 22 -49 21Q-42 20 -41 13Z"
          fill="#fff"
          stroke="#14131d"
          strokeWidth="1.6"
        />
      </svg>
    </motion.div>,
    document.body,
  );
}
