import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Matrix4, Vector3 } from "three";

export function projectMotion(
  root: HTMLElement,
  tilt: boolean,
  choose: (index: number) => void,
  pin: (enabled: boolean) => void,
) {
  gsap.registerPlugin(ScrollTrigger);
  const screens = Array.from(root.querySelectorAll<HTMLElement>(".workVisual"));
  const panels = Array.from(root.querySelectorAll<HTMLElement>(".projectCopy"));
  const media = gsap.matchMedia();
  media.add(
    "(min-width: 861px) and (prefers-reduced-motion: no-preference)",
    () => {
      let frame = 0;
      let active = -1;
      function current(resized = false) {
        const middle = (innerHeight + 76) / 2;
        let closest = 0,
          distance = Infinity;
        screens.forEach((screen, i) => {
          const box = screen.getBoundingClientRect();
          const d = Math.abs(box.top + box.height / 2 - middle);
          if (d < distance) {
            closest = i;
            distance = d;
          }
        });
        if (closest !== active || resized) {
          // Anchor the scale to the first title line, including wrapped metadata.
          const panel = panels[closest];
          const title = panel.querySelector("h3")!;
          const center =
            title.getBoundingClientRect().top -
            panel.getBoundingClientRect().top +
            parseFloat(getComputedStyle(title).lineHeight) / 2;
          root.style.setProperty("--title-center", center + "px");
          root.style.setProperty("--panel-height", panel.offsetHeight + "px");
          active = closest;
          choose(active);
        }
      }
      const measure = () => {
        frame = 0;
        const tallest = Math.max(...panels.map((p) => p.offsetHeight));
        const top = Math.max(
          96,
          Math.min(innerHeight * 0.19, innerHeight - tallest - 32),
        );
        root.style.setProperty("--details-top", top + "px");
        pin(tallest + 116 <= innerHeight);
        current(true);
      };
      const request = () => {
        if (!frame) frame = requestAnimationFrame(measure);
      };
      const observer = new ResizeObserver(request);
      panels.forEach((p) => observer.observe(p));
      observer.observe(root);
      measure();
      window.addEventListener("resize", request);
      // The preview closest to the viewport centre owns the sticky description.
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: () => current(),
        onRefresh: () => current(true),
      });
      const rotation = new Matrix4(),
        scale = new Vector3();
      if (tilt)
        screens.forEach((screen) => {
          const card = screen.querySelector<HTMLElement>(".projectBrowser")!;
          ScrollTrigger.create({
            trigger: screen,
            start: "top bottom",
            end: "top 65%",
            onUpdate: (self) => {
              const p = 1 - self.progress;
              card.style.transform = p
                ? "matrix3d(" +
                  rotation
                    .makeRotationX(p * 0.105)
                    .scale(scale.setScalar(1 - p * 0.035))
                    .elements.join(",") +
                  ")"
                : "";
            },
          });
        });
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", request);
        cancelAnimationFrame(frame);
        pin(false);
        screens.forEach((screen) =>
          screen
            .querySelector<HTMLElement>(".projectBrowser")!
            .style.removeProperty("transform"),
        );
      };
    },
  );
  return () => media.revert();
}
