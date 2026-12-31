"use client";

import { useLayoutEffect, useRef } from "react";
import { RotateCcw, SkipForward } from "lucide-react";
import { AssemblyArt } from "./AssemblyArt";
import { introCopy } from "../lib/assembly";
import type { Row } from "../lib/portfolio";
import "./assembly.css";

const reduce = "(prefers-reduced-motion: reduce)";

function play(film: HTMLDialogElement) {
  if (!film.showModal || film.open || matchMedia(reduce).matches) return;
  const canvas = document.createElement("canvas");
  const abort = new AbortController();
  let stopped = false;
  let scene: ReturnType<typeof import("./car-scene").mountCar> | undefined;
  let timeout: number;
  function release() {
    abort.abort();
    if (scene) scene.dispose();
    else gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  function resume() {
    clearTimeout(timeout);
    delete film.dataset.preparing;
    // A failed stylesheet must never prevent access to the underlying site.
    const duration =
      parseFloat(getComputedStyle(film).animationDuration) * 1000;
    timeout = window.setTimeout(() => film.close(), (duration || 8000) + 1200);
  }
  function showIllustration() {
    if (stopped) return;
    stopped = true;
    release();
    resume();
  }
  film.dataset.preparing = "true";
  film.showModal();
  film.addEventListener(
    "close",
    () => {
      clearTimeout(timeout);
      delete film.dataset.preparing;
      if (!stopped) release();
      stopped = true;
    },
    { once: true },
  );
  // The illustrated version remains usable without WebGL, or if the model
  // cannot be loaded and warmed up within the intro's startup budget.
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    stencil: false,
  });
  if (!gl) {
    showIllustration();
    return;
  }
  timeout = window.setTimeout(showIllustration, 1800);
  Promise.all([
    import("./car-scene"),
    fetch("/assembly.glb.gz", { signal: abort.signal }).then((r) => {
      if (!r.ok) throw new Error("Car unavailable");
      return r.arrayBuffer();
    }),
  ])
    .then(async ([module, bytes]) => {
      if (stopped) return;
      const car = await module.loadCar(bytes);
      if (stopped) return;
      scene = module.mountCar(film, car, gl);
      await scene.ready;
      if (stopped) return;
      scene.start();
      resume();
    })
    .catch(showIllustration);
}

export function ReplayIntro({ label }: { label: string }) {
  return (
    <button
      className="replayAssembly"
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        const dialog = document.getElementById("assembly-film");
        if (dialog instanceof HTMLDialogElement) {
          play(dialog);
          if (dialog.open) window.scrollTo({ top: 0, behavior: "instant" });
        }
      }}
    >
      <RotateCcw size={15} aria-hidden />{" "}
      {label.trim() || introCopy["Playback controls"].introReplay}
    </button>
  );
}

export function AssemblyIntro({ settings: s }: { settings: Row }) {
  const ref = useRef<HTMLDialogElement>(null);
  const defaults = introCopy["Playback controls"];
  const signature = s.introSignature.trim() || s.name;
  useLayoutEffect(() => {
    const film = ref.current!;
    const motion = matchMedia(reduce);
    const dismiss = () => film.close();
    // Keep a real section link as the destination. On a plain reload the
    // browser can restore an old scroll position even after hydration.
    const resetScroll = () => {
      if (film.open && !location.hash && scrollY)
        window.scrollTo({ top: 0, behavior: "instant" });
    };
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) play(film);
      requestAnimationFrame(resetScroll);
    };
    play(film);
    delete film.dataset.boot;
    resetScroll();
    motion.addEventListener("change", dismiss);
    window.addEventListener("pageshow", onShow);
    window.addEventListener("pagehide", dismiss);
    return () => {
      motion.removeEventListener("change", dismiss);
      window.removeEventListener("pageshow", onShow);
      window.removeEventListener("pagehide", dismiss);
    };
  }, []);

  return (
    <dialog
      id="assembly-film"
      ref={ref}
      className="assemblyFilm"
      data-boot=""
      aria-label={(
        s.introDescription.trim() || defaults.introDescription
      ).replaceAll("{name}", () => signature)}
      data-lenis-prevent=""
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) {
          event.currentTarget.close();
          document.getElementById("main")?.focus({ preventScroll: true });
        }
      }}
    >
      <div className="assemblyBackdrop" aria-hidden="true" />
      <div className="assemblyBar">
        <span>
          <i aria-hidden="true" />
          {s.introBrand.trim() || s.brand}
        </span>
        <button type="button" onClick={() => ref.current?.close()}>
          {s.introSkip.trim() || defaults.introSkip}{" "}
          <SkipForward size={15} aria-hidden />
        </button>
      </div>
      <AssemblyArt settings={s} signature={signature} />
      <div className="assemblyProgress" aria-hidden="true" />
    </dialog>
  );
}
