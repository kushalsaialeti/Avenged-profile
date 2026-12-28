"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { Eye } from "lucide-react";
import { motion, useMotionValue } from "motion/react";

export default function ProjectEye({
  start,
  label,
}: {
  start: { x: number; y: number };
  label: string;
}) {
  const id = useId();
  const eye = useRef<HTMLDivElement>(null);
  const x = useMotionValue(start.x);
  const y = useMotionValue(start.y);
  const caption = label?.trim().toUpperCase() || "VIEW PROJECT";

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

  // Keep the pointer centred even inside a transformed, scrolling preview.
  return createPortal(
    <motion.div
      ref={eye}
      aria-hidden="true"
      className="projectEye"
      style={{ x, y }}
    >
      <div className="eyeDisc">
        <svg className="eyeRing" viewBox="0 0 92 92" fill="currentColor">
          <defs>
            <path id={id} d="M16 46a30 30 0 1 1 60 0a30 30 0 1 1-60 0" />
          </defs>
          <circle cx="13" cy="46" r="1.1" />
          <circle cx="79" cy="46" r="1.1" />
          <text>
            {["3%", "53%"].map((offset) => (
              <textPath
                key={offset}
                href={"#" + id}
                startOffset={offset}
                textLength="82"
                lengthAdjust="spacingAndGlyphs"
              >
                {caption}
              </textPath>
            ))}
          </text>
        </svg>
        <Eye size={20} strokeWidth={1.7} />
      </div>
    </motion.div>,
    document.body,
  );
}
