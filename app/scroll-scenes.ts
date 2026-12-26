// Native scroll-linked effects survive a stalled optional GSAP import.
// Read geometry once per frame, then write. Keep the source boxes untransformed.
export function scrollScenes() {
  const entries = Array.from(
    document.querySelectorAll<HTMLElement>(
      ".hero,.sectionTitle,.workgrid,.offergrid,.steps,.stackScene,.aboutSplit,.cta",
    ),
  );
  let frame = 0;
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const paint = () => {
    frame = 0;
    const h = innerHeight;
    const boxes = entries.map((el) => el.getBoundingClientRect());
    entries.forEach((el, i) => {
      const rect = boxes[i];
      const enter = clamp((h - rect.top) / (h * 0.38));
      const travel = clamp((h - rect.top) / (h + rect.height));
      const progress = clamp(-rect.top / Math.max(rect.height, 1));
      const set = (key: string, value: string) => {
        if (el.style.getPropertyValue(key) !== value)
          el.style.setProperty(key, value);
      };
      set("--entry", enter.toFixed(3));
      if (el.matches(".hero")) set("--exit", progress.toFixed(3));
      if (el.matches(".stackScene")) {
        set("--open", String(0.16 + 0.84 * clamp(enter * 1.14)));
        set("--twist", Math.pow(1 - travel, 3) * -42 + 4 + "deg");
      }
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const resize = new ResizeObserver(schedule);
  entries.forEach((el) => resize.observe(el));
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  paint();
  return () => {
    resize.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    entries.forEach((el) =>
      ["--entry", "--exit", "--open", "--twist"].forEach((k) =>
        el.style.removeProperty(k),
      ),
    );
  };
}
