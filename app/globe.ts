import { land } from "./land";
import { zoneAvailable, type Row } from "@/lib/portfolio";

// Unit vectors on a sphere with longitude zero facing the viewer.
type Vec = [number, number, number];
const rad = Math.PI / 180;
function point(lat: number, lng: number): Vec {
  const r = Math.cos(lat * rad);
  return [
    r * Math.sin(lng * rad),
    Math.sin(lat * rad),
    r * Math.cos(lng * rad),
  ];
}
const dots: Vec[] = [];
// A coarser sample keeps individual land dots legible on the compact globe.
for (const [lat, count, ...spans] of land.filter((_, i) => i % 2 === 0)) {
  for (let i = 0; i < spans.length; i += 2)
    for (let k = spans[i]; k < spans[i + 1]; k += 2)
      dots.push(point(lat, ((k + 0.5) * 360) / count - 180));
}

export type GlobeHandle = {
  focus: (idx: number) => void;
  run: (playing: boolean) => void;
  dispose: () => void;
};
export function mountGlobe(
  canvas: HTMLCanvasElement,
  cities: Row[],
  initial: number,
  settings: Row,
  select: (index: number) => void,
  auto: boolean,
): GlobeHandle | undefined {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const locations = cities.map((c) => point(+c.latitude, +c.longitude));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canMove = () => settings.motion !== "no" && !reduced.matches;
  const speed =
    settings.spinSpeed === "Slow"
      ? 0.65
      : settings.spinSpeed === "Fast"
        ? 1.55
        : 1;
  const duration = Math.max(1, Math.min(60, Number(settings.zoneSeconds) || 6));
  let index = initial,
    live = auto,
    frame = 0,
    visible = false,
    stamp = 0,
    seconds = 0,
    elapsed = 0,
    disposing = false;
  // Bring each marker just above centre, then let it drift across the globe.
  const facing = (i: number) => +cities[i].longitude + 10;
  const tilt = (i: number) =>
    Math.max(-75, Math.min(75, +cities[i].latitude - 17));
  let yaw = facing(index),
    pitch = tilt(index);
  let travel: {
    target: number;
    start: number;
    pitch: number;
    delta: number;
    progress: number;
    automatic: boolean;
  } | null = null;
  let drag: {
    id: number;
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null = null;
  let hit: { x: number; y: number; i: number }[] = [];
  let background: HTMLCanvasElement;
  const size = 580,
    cx = 290,
    cy = 290,
    r = 242;
  const color = /^#[0-9a-f]{6}$/i.test(settings.landColor)
    ? settings.landColor
    : "#ff8247";
  const palette = [0.27, 0.43, 0.66, 0.86, 1, 1.22, 1.48, 1.75].map(
    (brightness) => {
      const channels = [1, 3, 5].map((i) => {
        const base = parseInt(color.slice(i, i + 2), 16);
        return brightness <= 1
          ? base * brightness
          : base + (255 - base) * (brightness - 1);
      });
      return "rgb(" + channels.join(",") + ")";
    },
  );
  function resize() {
    const pixels = Math.min(
      1000,
      Math.round(
        canvas.clientWidth * Math.max(2, Math.min(3, devicePixelRatio || 1)),
      ),
    );
    if (!pixels) return;
    canvas.width = canvas.height = pixels;
    ctx!.setTransform(pixels / size, 0, 0, pixels / size, 0, 0);
    background = document.createElement("canvas");
    background.width = background.height = pixels;
    const g = background.getContext("2d")!;
    g.setTransform(pixels / size, 0, 0, pixels / size, 0, 0);
    g.translate(cx, cy);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, r + 47);
    glow.addColorStop(0, "#16151b");
    glow.addColorStop(0.77, "#131219");
    glow.addColorStop(0.84, color + "33");
    glow.addColorStop(1, color + "00");
    g.fillStyle = glow;
    g.fillRect(-cx, -cy, size, size);
    const sea = g.createRadialGradient(-76, -106, 2, 0, 0, r);
    sea.addColorStop(0, "#26232a");
    sea.addColorStop(0.75, "#101016");
    sea.addColorStop(1, "#0c0c13");
    g.fillStyle = sea;
    g.beginPath();
    g.arc(0, 0, r, 0, 2 * Math.PI);
    g.fill();
    draw();
  }
  function draw() {
    if (!background) return;
    const c = ctx!;
    const u = yaw * rad,
      v = pitch * rad,
      cos = Math.cos(u),
      sin = Math.sin(u),
      ct = Math.cos(v),
      st = Math.sin(v);
    const project = ([a, b, d]: Vec): Vec => {
      const z = sin * a + cos * d;
      return [r * (a * cos - d * sin), r * (z * st - b * ct), z * ct + b * st];
    };
    c.clearRect(0, 0, size, size);
    c.drawImage(background, 0, 0, size, size);
    c.save();
    c.translate(cx, cy);
    const batches = palette.map(() => new Path2D());
    for (let i = 0; i < dots.length; i++) {
      const [x, y, z] = project(dots[i]);
      if (z < 0.018) continue;
      const light =
        0.41 +
        z * 0.2 -
        ((x * 0.48 + y * 0.73) / r) * 0.5 +
        (((i * 107) % 23) / 23 - 0.5) * 0.19;
      const batch = batches[Math.min(7, Math.max(0, Math.floor(light * 7)))];
      const radius = 0.95 + 1.48 * Math.sqrt(z);
      batch.moveTo(x + radius, y);
      batch.arc(x, y, radius, 0, Math.PI * 2);
    }
    batches.forEach((path, i) => {
      c.fillStyle = palette[i];
      c.fill(path);
    });
    function dot(x: number, y: number, rad: number, fill: string) {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, rad, 0, 2 * Math.PI);
      c.fill();
    }

    hit = [];
    if (settings.showMarkers !== "no")
      locations.forEach((pt, i) => {
        const [x, y, z] = project(pt);
        if (z <= 0) return;
        hit.push({ x, y, i });
        const ink = zoneAvailable(settings, cities[i])
          ? settings.availableColor
          : settings.unavailableColor;
        const current = i === index;
        if (current) {
          const wave =
            live && canMove() && settings.pulseMarker !== "no"
              ? (seconds * 0.7) % 1
              : 0.35;
          c.globalAlpha = 0.5 * (1 - wave);
          dot(x, y, 19 + wave * 27, ink);
          c.globalAlpha = 1;
        }
        dot(x, y, current ? 16 : 10, "#101216");
        dot(x, y, current ? 12 : 7, ink);
        if (current) dot(x, y, 5, "#fff");
      });
    c.restore();
  }
  function activate(i: number) {
    if (i === index) return;
    index = i;
    select(i);
  }
  function focus(i: number, automatic = false) {
    let delta = ((((facing(i) - yaw) % 360) + 540) % 360) - 180;
    // Continue west through the date line on the return from America to India.
    if (automatic && delta > 145) delta -= 360;
    elapsed = 0;
    if (!automatic || !canMove()) activate(i);
    if (!canMove()) {
      travel = null;
      yaw = facing(i);
      pitch = tilt(i);
      draw();
      return;
    }
    travel = { target: i, start: yaw, pitch, delta, progress: 0, automatic };
    request();
  }
  function request() {
    if (
      !frame &&
      visible &&
      !document.hidden &&
      !disposing &&
      !drag &&
      canMove() &&
      (live || (travel && !travel.automatic))
    )
      frame = requestAnimationFrame(step);
  }
  function step(now: number) {
    frame = 0;
    if (
      document.hidden ||
      !visible ||
      disposing ||
      !canMove() ||
      drag ||
      (!live && !travel)
    )
      return;
    if (now - stamp < 31) {
      request();
      return;
    }
    const dt = Math.min(0.08, (now - stamp) / 1000);
    stamp = now;
    if (live) seconds += dt * speed;
    if (travel) {
      if (travel.automatic && !live) return;
      travel.progress = Math.min(1, travel.progress + dt * 0.75 * speed);
      const t = travel.progress ** 2 * (3 - 2 * travel.progress);
      yaw = travel.start + travel.delta * t;
      pitch = travel.pitch + (tilt(travel.target) - travel.pitch) * t;
      if (t >= 0.5) activate(travel.target);
      if (travel.progress === 1) travel = null;
    } else if (live) {
      elapsed += dt;
      yaw -= dt * Math.min(20 / duration, 4 * speed);
      if (elapsed >= duration) focus((index + 1) % cities.length, true);
    }
    draw();
    request();
  }
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    travel = null;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch };
  };
  const move = (e: PointerEvent) => {
    if (drag?.id !== e.pointerId) return;
    const scale = size / Math.max(1, canvas.clientWidth);
    yaw = drag.yaw - (e.clientX - drag.x) * scale * 0.32;
    pitch = Math.min(
      82,
      Math.max(-82, drag.pitch + (e.clientY - drag.y) * scale * 0.3),
    );
    // A drag can cross several regions. Follow the closest point on the sphere.
    const view = point(pitch, yaw);
    let best = -Infinity,
      nearest = index;
    locations.forEach(([a, b, d], i) => {
      const depth = a * view[0] + b * view[1] + d * view[2];
      if (depth > best) {
        best = depth;
        nearest = i;
      }
    });
    activate(nearest);
    draw();
  };
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const clicked = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6;
    drag = null;
    elapsed = 0;
    if (!clicked) focus(index);
    else if (e.type === "pointerup") {
      const b = canvas.getBoundingClientRect();
      const p = hit.find(
        (p) =>
          Math.hypot(
            ((e.clientX - b.left) / b.width) * size - cx - p.x,
            ((e.clientY - b.top) / b.height) * size - cy - p.y,
          ) < 34,
      );
      if (p) {
        focus(p.i);
      }
    }
    request();
  };
  const wake = () => {
    stamp = performance.now();
    draw();
    request();
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  const ro = new ResizeObserver(resize);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);
  io.observe(canvas);
  ro.observe(canvas);
  resize();
  return {
    focus,
    run: (play) => {
      live = play;
      draw();
      request();
    },
    dispose: () => {
      disposing = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      document.removeEventListener("visibilitychange", wake);
      reduced.removeEventListener("change", wake);
    },
  };
}
