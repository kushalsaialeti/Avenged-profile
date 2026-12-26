import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function start(smooth = true, tilt = true) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.ticker.lagSmoothing(0);
  const lenis = new Lenis({
    lerp: 0.125,
    smoothWheel: smooth,
    stopInertiaOnNavigate: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  const clean: (() => void)[] = [];
  // Keep fragment URLs and keyboard navigation without a native jump preceding the tween.
  const jump = (e: MouseEvent) => {
    if (
      !smooth ||
      e.defaultPrevented ||
      e.button ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (
      !link?.hash ||
      link.target ||
      link.origin !== location.origin ||
      link.pathname !== location.pathname ||
      link.search !== location.search
    )
      return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== link.hash)
      history.pushState(history.state, "", link.hash);
    // A focus or browser scroll can move the viewport between Lenis frames.
    // Resolve the absolute position from a single layout snapshot.
    const top = target.getBoundingClientRect().top;
    const distance = Math.abs(top);
    const home =
      target.id === "hero" &&
      target === document.querySelector("main>:first-child");
    const inset = target.classList.contains("section")
      ? Math.max(0, 108 - parseFloat(getComputedStyle(target).paddingTop))
      : 88;
    lenis.scrollTo(home ? 0 : window.scrollY + top - inset, {
      duration: Math.min(0.94, 0.44 + distance / 5500),
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: () => {
        if (e.detail === 0) {
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      },
    });
  };
  document.addEventListener("click", jump);
  const ctx = gsap.context(() => {
    const all = (selector: string, root: HTMLElement | Document = document) =>
      Array.from(root.querySelectorAll<HTMLElement>(selector));
    const wide = matchMedia("(min-width: 951px)").matches;
    const entry = {
      duration: 0.78,
      ease: "power3.out",
      clearProps: "transform,opacity,clipPath",
    };
    const trigger = (el: HTMLElement) => ({
      trigger: el,
      start: "top 94%",
      once: true,
    });
    // Headline lines rise independently inside their own masks. Leave deep links alone.
    if (scrollY < 12 && !location.hash) {
      if (all(".headlineText").length) {
        gsap.from(".headlineText", {
          ...entry,
          yPercent: 35,
          opacity: 0.55,
          stagger: 0.065,
        });
        if (all(".fanWrapper").length)
          gsap.from(".fanWrapper", {
            ...entry,
            duration: 1.02,
            rotation: 6,
            scale: 0.93,
            y: 26,
            ease: "power4.out",
          });
      }
      if (all(".arrive").length)
        gsap.from(".arrive", { ...entry, y: 14, opacity: 0.65, stagger: 0.09 });
    }
    if (wide)
      all(".showcase").forEach((el) => {
        gsap.to(el, {
          yPercent: 6,
          rotation: -3,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 0.48,
          },
        });
      });
    all(".ticker").forEach((el) => {
      const loop = gsap.to(el, {
        xPercent: -50,
        duration: 46,
        ease: "none",
        repeat: -1,
      });
      const settle = gsap.quickTo(loop, "timeScale", {
        duration: 0.7,
        ease: "power2.out",
      });
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (st) => loop.paused(!st.isActive),
        onUpdate: (st) => {
          loop.timeScale(1 + Math.min(1.65, Math.abs(st.getVelocity()) / 1300));
          settle(1);
        },
      });
      const pause = () => loop.pause(),
        resume = () => loop.play();
      el.addEventListener("pointerenter", pause);
      el.addEventListener("pointerleave", resume);
      clean.push(() => {
        el.removeEventListener("pointerenter", pause);
        el.removeEventListener("pointerleave", resume);
      });
    });
    all(".sectionTitle").forEach((el) => {
      const tl = gsap.timeline({ scrollTrigger: trigger(el) });
      tl.from(all(".eyebrow", el), {
        ...entry,
        x: -22,
        opacity: 0.35,
        duration: 0.54,
      }).from(
        all("h2", el),
        { ...entry, clipPath: "inset(0 0 56% 0)", y: 24, duration: 0.64 },
        0.045,
      );
      if (el.querySelector("a"))
        tl.from(all("a", el), { ...entry, x: 14, opacity: 0.4 }, 0.14);
    });
    // Target inner artwork separately from hover tilt and use the grid row's own trigger.
    all("main>.section .workcard").forEach((el, i) => {
      gsap.from(el, {
        ...entry,
        opacity: 0.35,
        y: wide ? 54 : 28,
        delay: wide ? (i % 2) * 0.095 : 0,
        scrollTrigger: trigger(el),
      });
    });
    all("main>.section .workgrid .cover img, .story .cover img").forEach(
      (img) => {
        gsap.fromTo(
          img,
          { scale: 1.105, yPercent: -4 },
          {
            scale: 1.105,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement!,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.48,
            },
          },
        );
      },
    );
    all(".offergrid .offer").forEach((el, i) => {
      gsap.from(el, {
        ...entry,
        y: 40,
        rotation: wide ? ((i % 3) - 1) * 3 : 0,
        opacity: 0.42,
        delay: wide ? (i % 3) * 0.085 : 0,
        scrollTrigger: trigger(el),
      });
    });
    all(".progressLine").forEach((line) =>
      gsap.from(line, {
        scaleX: 0,
        transformOrigin: "left center",
        ease: "none",
        scrollTrigger: {
          trigger: line,
          start: "top 94%",
          end: "top 63%",
          scrub: 0.38,
        },
      }),
    );
    all(".steps article").forEach((el, i) =>
      gsap.from(el, {
        ...entry,
        y: 26,
        opacity: 0.32,
        delay: wide ? i * 0.08 : 0,
        scrollTrigger: trigger(el),
      }),
    );
    all(".aboutSplit img,.customImage").forEach((el) =>
      gsap.from(el, {
        ...entry,
        clipPath: "inset(0 0 40% 0 round 22px)",
        duration: 0.92,
        scrollTrigger: trigger(el),
      }),
    );
    all(
      ".skillsLayout .skillSelector,.aboutSplit>div,.story:not(.resume)>section,.facts,.brief:not(.standalone),.faq,.next,.section>.bodytext",
    ).forEach((el) => {
      gsap.from(el, {
        ...entry,
        y: 28,
        opacity: 0.5,
        scrollTrigger: trigger(el),
      });
    });
    all("main>.section .post").forEach((el) =>
      gsap.from(el, {
        ...entry,
        x: -22,
        opacity: 0.45,
        scrollTrigger: trigger(el),
      }),
    );
    all(".cta").forEach((el) => {
      gsap.from(all("h2 span,p,.buttons", el), {
        ...entry,
        y: 33,
        opacity: 0.4,
        stagger: 0.076,
        scrollTrigger: trigger(el),
      });
    });
    if (tilt && matchMedia("(hover:hover) and (pointer:fine)").matches) {
      all(".workcard,.magnetic").forEach((node) => {
        const card = node.classList.contains("workcard");
        if (card) gsap.set(node, { transformPerspective: 1150 });
        const x = gsap.quickTo(node, card ? "rotationY" : "x", {
          duration: 0.36,
          ease: "power3.out",
        });
        const y = gsap.quickTo(node, card ? "rotationX" : "y", {
          duration: 0.36,
          ease: "power3.out",
        });
        const move = (e: PointerEvent) => {
          const b = node.getBoundingClientRect();
          x(((e.clientX - b.left) / b.width - 0.5) * (card ? 6 : 9));
          y(((e.clientY - b.top) / b.height - 0.5) * (card ? -6 : 8));
        };
        const leave = () => {
          x(0);
          y(0);
        };
        node.addEventListener("pointermove", move);
        node.addEventListener("pointerleave", leave);
        clean.push(() => {
          node.removeEventListener("pointermove", move);
          node.removeEventListener("pointerleave", leave);
        });
      });
    }
  });
  let stopped = false;
  document.fonts.ready.then(() => {
    if (!stopped) ScrollTrigger.refresh();
  });
  return () => {
    stopped = true;
    document.removeEventListener("click", jump);
    clean.forEach((fn) => fn());
    ctx.revert();
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}
