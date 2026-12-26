import { land } from "./land";
import type { Row } from "@/lib/portfolio";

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
const grid: Vec[][] = [];
for (let a = -75; a < 90; a += 15)
  grid.push(Array.from({ length: 121 }, (_, i) => point(a, i * 3)));
for (let a = -180; a < 180; a += 15)
  grid.push(Array.from({ length: 61 }, (_, i) => point(i * 3 - 90, a)));

// Raise the connecting arc along the shortest great-circle path.
function arc(a: Vec, b: Vec) {
  const d = Math.acos(
    Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])),
  );
  if (d < 0.01 || Math.PI - d < 0.001) return [];
  return Array.from({ length: 100 }, (_, i) => {
    const t = i / 99,
      h = (1 + Math.sin(t * Math.PI) * Math.min(0.25, 0.24 * d)) / Math.sin(d);
    const p = h * Math.sin(d * (1 - t)),
      q = h * Math.sin(d * t);
    return a.map((n, j) => n * p + b[j] * q) as Vec;
  });
}
export type GlobeHandle = {
  focus: (idx: number) => void;
  run: (playing: boolean) => void;
  dispose: () => void;
};
export function mountGlobe(
  canvas: HTMLCanvasElement,
  scene: HTMLElement,
  cities: Row[],
  initial: number,
  settings: Row,
  select: (index: number) => void,
  auto: boolean,
): GlobeHandle | undefined {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const locations = cities.map((c) => point(+c.latitude, +c.longitude));
  const routes =
    settings.showRoutes === "no"
      ? []
      : locations.slice(1).map((p) => arc(locations[0], p));
  const accent =
    getComputedStyle(canvas).getPropertyValue("--accent").trim() || "#ff743a";
  const active = (i: number) =>
    settings.available === "yes" && cities[i].available !== "no";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canMove = () => settings.motion !== "no" && !reduced.matches;
  const speed =
    settings.spinSpeed === "Slow"
      ? 0.65
      : settings.spinSpeed === "Fast"
        ? 1.55
        : 1;
  let index = initial,
    live = auto,
    frame = 0,
    visible = false,
    stamp = 0,
    seconds = 0,
    elapsed = 0,
    travel = 0,
    disposing = false;
  const facing = () => +cities[index].longitude - 15;
  const tilt = () => Math.max(-68, Math.min(68, +cities[index].latitude - 6));
  let yaw = facing(),
    pitch = tilt(),
    from = yaw,
    startPitch = pitch,
    delta = 0;
  let drag: null | {
    id: number;
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } = null;
  let hit: { x: number; y: number; i: number }[] = [];
  let background: HTMLCanvasElement;
  const size = 580,
    cx = 290,
    cy = 286,
    r = 222;
  // Only measure label positions when the layout changes. During rotation the
  // active leader follows its city and the others terminate at the globe rim.
  const paths = Array.from(
    scene.querySelectorAll<SVGPathElement>(".zoneLeaders path"),
  );
  const pins = Array.from(scene.querySelectorAll<HTMLElement>(".goZone i"));
  let leaders: ((x: number, y: number, z: number) => void)[] = [];
  function alignLeaders() {
    const bounds = scene.getBoundingClientRect();
    const earth = canvas.getBoundingClientRect();
    const scale = earth.width / size;
    const centerX = earth.left - bounds.left + cx * scale;
    const centerY = earth.top - bounds.top + cy * scale;
    const radius = r * scale;
    leaders = pins.map((pin, i) => {
      const box = pin.getBoundingClientRect();
      const endX = box.left + box.width / 2 - bounds.left;
      const endY = box.top + box.height / 2 - bounds.top;
      const side = endX < centerX ? -1 : 1;
      const dy = Math.max(
        -0.75 * radius,
        Math.min(0.75 * radius, (endY - centerY) * 0.64),
      );
      const edgeX = centerX + side * Math.sqrt(radius * radius - dy * dy);
      const edgeY = centerY + dy;
      const elbow =
        edgeX +
        side * Math.min(Math.abs(endY - edgeY), Math.abs(endX - edgeX) * 0.6);
      const line = `M${endX} ${endY}H${elbow}L${edgeX} ${edgeY}`;
      let previous = "";
      return (x: number, y: number, z: number) => {
        const path =
          index === i && z > 0
            ? line + `L${centerX + scale * x} ${centerY + scale * y}`
            : line;
        if (previous === path) return;
        paths[i].setAttribute("d", path);
        previous = path;
      };
    });
  }
  function resize() {
    const pixels = Math.min(
      1000,
      Math.round(
        canvas.clientWidth * Math.max(2, Math.min(3, devicePixelRatio || 1)),
      ),
    );
    if (!pixels) return;
    alignLeaders();
    canvas.width = canvas.height = pixels;
    ctx!.setTransform(pixels / size, 0, 0, pixels / size, 0, 0);
    background = document.createElement("canvas");
    background.width = background.height = pixels;
    const g = background.getContext("2d")!;
    g.setTransform(pixels / size, 0, 0, pixels / size, 0, 0);
    g.translate(cx, cy);
    const glow = g.createRadialGradient(0, 0, r - 9, 0, 0, r + 62);
    glow.addColorStop(0, accent);
    glow.addColorStop(0.18, accent + "40");
    glow.addColorStop(0.55, accent + "0d");
    glow.addColorStop(1, accent + "00");
    g.globalAlpha = 0.55;
    g.fillStyle = glow;
    g.fillRect(-290, -290, 580, 580);
    g.globalAlpha = 1;
    const sea = g.createRadialGradient(-62, -88, 5, 0, 0, r);
    sea.addColorStop(0, "#36282a");
    sea.addColorStop(0.5, "#1b171b");
    sea.addColorStop(0.88, "#100f15");
    sea.addColorStop(1, "#231b1f");
    g.fillStyle = sea;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    const rim = g.createLinearGradient(-190, -160, 134, 150);
    rim.addColorStop(0, "#fff2d9");
    rim.addColorStop(0.3, accent);
    rim.addColorStop(0.88, "#c8735a33");
    rim.addColorStop(1, "#ffd3b26b");
    g.lineWidth = 2;
    g.strokeStyle = rim;
    g.stroke();
    g.globalAlpha = 0.26;
    g.beginPath();
    g.arc(0, 0, r + 11, 0, 2 * Math.PI);
    g.lineWidth = 0.6;
    g.stroke();
    g.globalAlpha = 0.6;
    for (let i = 0; i < 120; i++) {
      g.rotate(Math.PI / 60);
      g.beginPath();
      g.moveTo(r + 14, 0);
      g.lineTo(r + (i % 10 === 0 ? 23 : 16), 0);
      g.stroke();
    }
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
    c.strokeStyle = "rgba(255,209,173,.155)";
    c.lineWidth = 1.3;
    c.beginPath();
    for (const line of grid) {
      let pen = false;
      for (const p of line) {
        const [x, y, z] = project(p);
        if (z < 0) {
          pen = false;
          continue;
        }
        if (!pen) c.moveTo(x, y);
        else c.lineTo(x, y);
        pen = true;
      }
    }
    c.stroke();
    const palette = [
      "#69392b",
      "#94492f",
      "#ba592e",
      accent,
      "#ff9357",
      "#ffad70",
      "#ffca95",
      "#ffe3c5",
    ];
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
    const shade = c.createLinearGradient(-110, -185, 130, 194);
    shade.addColorStop(0, "#ff955b16");
    shade.addColorStop(0.55, "#00000000");
    shade.addColorStop(1, "#070710b0");
    c.fillStyle = shade;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
    function dot(x: number, y: number, rad: number, fill: string) {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, rad, 0, 2 * Math.PI);
      c.fill();
    }
    routes.forEach((path, j) => {
      c.beginPath();
      let pen = false;
      const moving = Math.floor(((seconds * 0.24 + j * 0.4) % 1) * path.length);
      path.forEach((p, k) => {
        const [x, y, z] = project(p);
        if (z < 0 && x * x + y * y < r * r) {
          pen = false;
          return;
        }
        if (pen) c.lineTo(x, y);
        else c.moveTo(x, y);
        pen = true;
        if (k === moving && live && canMove()) {
          c.save();
          c.fillStyle = "#fff6ed";
          c.shadowColor = accent;
          c.shadowBlur = 8;
          c.fillRect(x - 1.7, y - 1.7, 3.4, 3.4);
          c.restore();
        }
      });
      c.strokeStyle = j + 1 === index || !index ? "#ffe5c9cc" : accent + "99";
      c.lineWidth = 2;
      c.stroke();
    });
    hit = [];
    locations.forEach((pt, i) => {
      const [x, y, z] = project(pt);
      leaders[i]?.(x, y, z);
      if (z <= 0) return;
      hit.push({ x, y, i });
      const ink = active(i) ? "#78ffc6" : "#ffd794";
      const wave = live && canMove() ? (seconds * 0.7 + i * 0.25) % 1 : 0.35;
      c.globalAlpha = 0.44 * (1 - wave);
      dot(x, y, 14 + wave * 22, ink);
      c.globalAlpha = 1;
      dot(x, y, 13, "#101216");
      dot(x, y, 10, ink);
      dot(x, y, 4.5, "#fff");
    });
    c.restore();
  }
  function focus(i: number) {
    index = i;
    from = yaw;
    startPitch = pitch;
    delta = ((((facing() - yaw) % 360) + 540) % 360) - 180;
    elapsed = 0;
    travel = canMove() ? 1 : 0;
    if (!travel) {
      yaw = facing();
      pitch = tilt();
      draw();
    }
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
      (live || travel)
    )
      frame = requestAnimationFrame(step);
  }
  function step(now: number) {
    frame = 0;
    if (document.hidden || !visible || disposing || !canMove() || drag) return;
    if (now - stamp < 31) {
      request();
      return;
    }
    const dt = Math.min(0.08, (now - stamp) / 1000);
    stamp = now;
    if (live) seconds += dt * speed;
    if (travel) {
      travel = Math.max(0, travel - dt * 0.73);
      const t = 1 - travel * travel * (3 - 2 * travel);
      yaw = from + delta * t;
      pitch = startPitch + (tilt() - startPitch) * t;
    } else if (live) {
      elapsed += dt * speed;
      yaw += dt * speed * 3.8;
      if (elapsed > 6.3) {
        const next = (index + 1) % cities.length;
        select(next);
        focus(next);
      }
    }
    draw();
    request();
  }
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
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
    draw();
  };
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const clicked = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6;
    drag = null;
    travel = 0;
    elapsed = 0;
    if (clicked) {
      const b = canvas.getBoundingClientRect();
      const p = hit.find(
        (p) =>
          Math.hypot(
            ((e.clientX - b.left) / b.width) * size - cx - p.x,
            ((e.clientY - b.top) / b.height) * size - cy - p.y,
          ) < 34,
      );
      if (p) {
        select(p.i);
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
  ro.observe(scene);
  scene.querySelectorAll(".zoneNote").forEach((el) => ro.observe(el));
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
