// A bevelled metal asterisk. Three projects the mesh to a small 2D canvas so the
// same lighting and perspective work even in browsers without WebGL.
import {
  ExtrudeGeometry,
  Shape,
  Vector3,
  PerspectiveCamera,
  Matrix4,
  Euler,
} from "three";

export function mount(root: HTMLElement) {
  const pin = root.querySelector<HTMLElement>(".chrome")!;
  const fan = root.querySelector<HTMLElement>(".fan")!;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const shape = new Shape();
  const point = (i: number, w: number, height: number) => {
    const a = (i * Math.PI) / 4;
    return [
      Math.cos(a) * height - Math.sin(a) * w,
      Math.sin(a) * height + Math.cos(a) * w,
    ] as [number, number];
  };
  for (let i = 0; i < 8; i++) {
    const a = point(i, -0.122, 1),
      b = point(i, 0.122, 1),
      c = point(i, 0.122, 0.122 / Math.tan(Math.PI / 8));
    if (!i) shape.moveTo(...a);
    else shape.lineTo(...a);
    shape.lineTo(...b);
    shape.lineTo(...c);
  }
  shape.closePath();
  const mesh = new ExtrudeGeometry(shape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.038,
    bevelThickness: 0.045,
    curveSegments: 2,
  });
  mesh.center();
  const pos = mesh.getAttribute("position");
  const faces: { p: Vector3[]; n: Vector3 }[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const p = [0, 1, 2].map((j) =>
      new Vector3().fromBufferAttribute(pos, i + j),
    );
    const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
    faces.push({ p, n });
  }
  const camera = new PerspectiveCamera(34, 1, 0.1, 20);
  camera.position.z = 4;
  camera.updateMatrixWorld();
  const mat = new Matrix4(),
    rotation = new Euler(),
    vec = new Vector3(),
    normal = new Vector3();
  let x = 0,
    y = 0,
    aimX = 0,
    aimY = 0,
    raf = 0,
    visible = false,
    last = 0;
  function wake() {
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const move = (e: PointerEvent) => {
    if (e.buttons || e.pointerType !== "mouse") return;
    const b = root.getBoundingClientRect();
    aimX = clamp(((e.clientX - b.left) / b.width) * 2 - 1);
    aimY = clamp(((e.clientY - b.top) / b.height) * 2 - 1);
    wake();
  };
  const leave = () => {
    aimX = 0;
    aimY = 0;
    wake();
  };
  // Rotate the existing texture instead of repainting the mesh on release.
  const click = () =>
    canvas.animate?.(
      [{ transform: "rotate(-45deg)" }, { transform: "rotate(0deg)" }],
      { duration: 400, easing: "cubic-bezier(.2,.75,.18,1)" },
    );
  function frame(t: number) {
    if (!visible || !ctx) return;
    raf = 0;
    if (t - last < 30) {
      wake();
      return;
    }
    if (fan.classList.contains("dragging")) return;
    if (Math.abs(aimX - x) + Math.abs(aimY - y) > 0.002) wake();
    last = t;
    x += (aimX - x) * 0.14;
    y += (aimY - y) * 0.14;
    fan.style.transform = `rotateX(${y * -8}deg) rotateY(${x * 10}deg)`;
    fan.style.setProperty("--reflection", x * 26.5 + "%");
    fan.style.setProperty("--beam", y * 21.5 + "%");
    mat.makeRotationFromEuler(
      rotation.set(-0.31 + y * 0.5, 0.32 + x * 0.52, -0.21, "YXZ"),
    );
    ctx.clearRect(0, 0, 300, 300);
    const shine = ctx.createLinearGradient(50 + x * 65, 5, 180 + x * 55, 285);
    [
      "#a6a6ab",
      "#ffffff",
      "#9998a6",
      "#fefeff",
      "#787785",
      "#f5f4f2",
      "#fff",
      "#9394a2",
    ].forEach((v, i) => shine.addColorStop(i / 7, v));
    for (const f of faces) {
      normal.copy(f.n).transformDirection(mat);
      if (normal.z < -0.04) continue;
      ctx.beginPath();
      for (const p of f.p) {
        vec.copy(p).applyMatrix4(mat).project(camera);
        ctx.lineTo((1 + vec.x) * 150, (1 - vec.y) * 150);
      }
      ctx.closePath();
      const reflect = normal.x * 0.37 + normal.y * 0.64 + normal.z * 0.3;
      const c = Math.round(62 + 182 * Math.pow(Math.sin(reflect * 5), 2));
      const shade = "rgb(" + c + "," + (c - 2) + "," + (c + 8) + ")";
      ctx.fillStyle = ctx.strokeStyle = f.n.z > 0.999 ? shine : shade;
      ctx.lineWidth = 1.45;
      ctx.fill();
      ctx.stroke();
    }
  }
  pin.appendChild(canvas);
  pin.classList.add("ready");
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    raf = 0;
    wake();
  });
  io.observe(root);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointerup", click);
  return () => {
    visible = false;
    io.disconnect();
    cancelAnimationFrame(raf);
    mesh.dispose();
    for (const k of ["transform", "--reflection", "--beam"])
      fan.style.removeProperty(k);
    canvas.remove();
    pin.classList.remove("ready");
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointerup", click);
  };
}
