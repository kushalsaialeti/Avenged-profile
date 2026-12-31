import {
  DataTexture,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  RGFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  DoubleSide,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { assemblyParts } from "../lib/assembly";
import { handFragment, handVertex } from "./hand-shaders";
import {
  coachFragment,
  coachVertex,
  smokeFragment,
  smokeVertex,
} from "./car-shaders";

export async function loadCar(data: ArrayBuffer) {
  let packed = data;
  // Some hosts serve .gz files with Content-Encoding already applied.
  if (new Uint8Array(data, 0, 1)[0] === 31) {
    const source = new Blob([data])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"));
    packed = await new Response(source).arrayBuffer();
  }
  const { scene } = await new GLTFLoader().parseAsync(packed, "");
  return scene;
}

function noiseField() {
  let seed = 703;
  const bytes = Uint8Array.from({ length: 128 * 128 * 2 }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed >>> 24;
  });
  const data = new DataTexture(bytes, 128, 128, RGFormat);
  data.wrapS = data.wrapT = RepeatWrapping;
  data.minFilter = data.magFilter = LinearFilter;
  data.needsUpdate = true;
  return data;
}

const ramp = (t: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (t - a) / (b - a)));
const smooth = (t: number, a: number, b: number) => {
  const u = ramp(t, a, b);
  return u * u * (3 - 2 * u);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const TAU = 2 * Math.PI;

// One renderer and three shader programs for the whole sequence. The CSS
// animation on the dialog is the master clock, including pause and resume.
export function mountCar(
  film: HTMLDialogElement,
  model: Group,
  gl: WebGL2RenderingContext,
) {
  const stage = film.querySelector<HTMLElement>(".assemblyStageBox")!;
  const canvas = gl.canvas as HTMLCanvasElement;
  const renderer = new WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-500, 500, 350, -350, 1, 4000);
  camera.position.z = 1600;
  const rig = new Group();
  scene.add(rig);
  const lights = { value: 0 };
  const surface = new ShaderMaterial({
    uniforms: { lights },
    vertexShader: coachVertex,
    fragmentShader: coachFragment,
    side: DoubleSide,
  });
  const field = noiseField();
  const uniforms = {
    field: { value: field },
    extent: { value: new Vector2() },
    outlet: { value: new Vector2() },
    lamp: { value: new Vector2() },
    tail: { value: new Vector2() },
    time: { value: 0 },
    lights,
  };
  const atmosphere = new ShaderMaterial({
    uniforms,
    vertexShader: smokeVertex,
    fragmentShader: smokeFragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const smoke = new Mesh(new PlaneGeometry(2, 2), atmosphere);
  smoke.frustumCulled = false;
  smoke.renderOrder = 10;
  scene.add(smoke);

  function mesh(name: string) {
    const part = model.getObjectByName(name) as Mesh;
    if (!part?.isMesh) throw new Error("Missing assembly mesh: " + name);
    (part.material as MeshBasicMaterial).dispose();
    part.material = surface;
    return part;
  }
  // Angles show the depth of each loose component. Their final orientation
  // comes solely from the rig, so the mounting points stay locked together.
  const views = [
    [0.3, -0.84, 0.09],
    [0.2, -0.3, -0.04],
    [0.52, -0.37, -0.1],
    [0.21, -0.54, 0.04],
    [0.24, 0.36, -0.05],
    [0.29, -0.38, -0.05],
  ];
  const pivots = assemblyParts.map(({ mesh: name }, index) => {
    const label = stage.querySelector<SVGGElement>(".stage" + index)!;
    const attr = (key: string) =>
      parseFloat(label.style.getPropertyValue("--" + key));
    const center = new Vector3(attr("cx"), -attr("cy"), 0);
    const offset = new Vector3(attr("dx"), -attr("dy"), 0);
    const piece = mesh(name);
    const pivot = new Group();
    const origin = new Group();
    origin.position.copy(center).negate();
    origin.add(piece);
    pivot.add(origin);
    rig.add(pivot);
    return {
      pivot,
      origin,
      center,
      offset,
      label,
      lag: attr("lag") / 7600,
      size: attr("part-scale") * [0.88, 0.9, 0.96, 0.9, 0.87, 0.93][index],
      sx: 0,
      sy: 0,
    };
  });
  const rim = mesh("rim");
  const wheels: Mesh[] = [];
  for (const x of [-214, 214])
    for (const side of [-1, 1]) {
      const wheel = rim.clone();
      wheel.position.set(x, -44, side * 120);
      wheel.scale.z *= side;
      pivots[5].origin.add(wheel);
      wheels.push(wheel);
    }

  // Both hands share a mesh and shader program. The two front-facing
  // wheels supply moving contact points even while the camera is turning.
  const hand = mesh("hand");
  const hands = [1, -1].map((side, i) => {
    const contact = new Vector3();
    const gesture = new Vector4();
    const opacity = { value: 0 };
    const material = new ShaderMaterial({
      uniforms: {
        gesture: { value: gesture },
        contact: { value: contact },
        opacity,
        field: uniforms.field,
      },
      vertexShader: handVertex,
      fragmentShader: handFragment,
      transparent: true,
      side: DoubleSide,
    });
    material.forceSinglePass = true;
    const palm = new Mesh(hand.geometry, material);
    palm.scale.copy(hand.scale);
    palm.scale.x *= side;
    palm.renderOrder = 1;
    scene.add(palm);
    const wheel = wheels[i * 2 + 1];
    return (t: number, rev: number) => {
      const reach = smooth(t, 0.277 + i * 0.013, 0.417 + i * 0.006);
      const grip = t - i * 0.009;
      const load =
        smooth(grip, 0.405, 0.458) * (1 - smooth(grip, 0.458, 0.515));
      const lift = smooth(grip, 0.432, 0.548);
      const push = smooth(grip, 0.646, 0.723);
      const release = smooth(t, 0.685 + i * 0.023, 0.79 + i * 0.023);
      opacity.value = smooth(t, 0.28, 0.36) * (1 - smooth(t, 0.72, 0.8));
      palm.visible = opacity.value > 0;
      if (!palm.visible) return;
      wheel.getWorldPosition(contact);
      contact.y -= 58;
      contact.z = smooth(t, 0.37, 0.422) * (1 - release);
      // Unfurl from the wrist, give under the load and extend the fingers
      // in the direction of travel before letting each hand drop away.
      const balance = lift * (1 - push) * Math.sin((grip - 0.54) * 29);
      const curl =
        0.72 * (1 - reach) +
        0.21 * load +
        0.1 * lift +
        0.038 * balance -
        0.27 * push +
        0.51 * release;
      gesture.set(
        curl,
        0.52 * (1 - lift) + 0.43 * push,
        -0.19 * (1 - reach) - 0.08 * load + 0.13 * push,
        0.64 * reach * (1 - reach) +
          0.34 * push * (1 - push) -
          0.078 * load +
          0.06 * rev,
      );
      palm.position.set(
        -side * (316 + 123 * (1 - reach) + 7 * load + 58 * release) +
          push * (i ? 45 : 29) +
          3 * balance,
        lerp(-405, contact.y - 43, reach) -
          7 * load +
          2 * lift +
          6 * push -
          159 * release,
        -313 - 33 * (1 - reach),
      );
      palm.rotation.set(
        0.43 -
          0.15 * (1 - reach) +
          0.049 * load +
          0.024 * rev +
          0.18 * release +
          0.018 * balance * side,
        -side * (0.145 + 0.24 * (1 - reach) + 0.09 * release),
        side *
          (0.046 +
            0.13 * (1 - reach) +
            0.028 * load -
            0.034 * push -
            0.19 * release),
        "ZYX",
      );
    };
  });

  let pixelScale = 1,
    scale = 1,
    resizeNeeded = true;
  const fit = () => {
    const width = film.clientWidth;
    const height = film.clientHeight;
    const unit = stage.getBoundingClientRect().width / 1000;
    if (!unit || !height || !width) return;
    const w = width / unit,
      h = height / unit;
    camera.left = -w * 0.5;
    camera.right = w * 0.5;
    camera.top = h * 0.5;
    camera.bottom = -h * 0.5;
    camera.updateProjectionMatrix();
    uniforms.extent.value.set(w, h);
    const dpr =
      Math.min(devicePixelRatio, 1.65, Math.sqrt(1150000 / (width * height))) *
      pixelScale;
    const wPx = Math.round(width * dpr),
      hPx = Math.round(height * dpr);
    if (canvas.width !== wPx || canvas.height !== hPx)
      renderer.setSize(wPx, hPx, false);
    scale = parseFloat(getComputedStyle(stage).getPropertyValue("--scale"));
    for (const p of pivots) {
      const style = getComputedStyle(p.label);
      p.sx = parseFloat(style.getPropertyValue("--sx"));
      p.sy = -parseFloat(style.getPropertyValue("--sy"));
    }
    resizeNeeded = false;
  };
  const observer = new ResizeObserver(() => {
    resizeNeeded = true;
  });
  observer.observe(stage);
  observer.observe(film);
  const work = new Vector3();
  function draw(t: number) {
    if (resizeNeeded) fit();
    const spread = 1 - Math.pow(1 - ramp(t, 0, 0.13), 4);
    const approach = smooth(t, 0.272, 0.408);
    const lock = smooth(t, 0.39, 0.58);
    const travel = ramp(t, 0.672, 0.808);
    const distance = 1500 * travel * travel * travel;
    const rev = smooth(t, 0.555, 0.57) * (1 - smooth(t, 0.585, 0.636));
    const yaw =
      0.13 * approach -
      0.62 * smooth(t, 0.39, 0.64) +
      0.42 * smooth(t, 0.65, 0.755);
    const pitch =
      0.094 * approach +
      0.095 * smooth(t, 0.45, 0.625) -
      0.112 * smooth(t, 0.65, 0.765);
    // Counter the projected slope as the camera travels around the body.
    const lift = 81 * pitch;
    const bank = -Math.sin(yaw) * pitch * 0.91;
    rig.rotation.set(
      pitch,
      yaw,
      bank + 0.005 * rev + 0.012 * smooth(t, 0.66, 0.695),
    );
    rig.position.set(
      distance - 7 * rev,
      lift + rev * Math.sin(t * TAU * 56) * 1.2,
      0,
    );
    for (let i = 0; i < pivots.length; i++) {
      const { pivot, center, offset, lag, sx, sy, size } = pivots[i];
      const u = smooth(t, 0.403 + lag, 0.49 + lag);
      const loose = 1 - approach;
      const drift = Math.sin(t * 13 + i * 1.3);
      pivot.position.set(
        lerp(sx * spread, center.x + offset.x * (1 - u), approach),
        lerp(
          (sy + 12 * scale) * spread + drift * 3,
          center.y + offset.y * (1 - u),
          approach,
        ),
        (i % 2 === 0 ? 1 : -1) * 65 * loose,
      );
      const [rx, ry, rz] = views[i];
      pivot.rotation.set(
        (rx + 0.045 * drift) * loose,
        (ry + 0.16 * Math.cos(t * 12 + i) - 0.54 * (1 - spread)) * loose,
        rz * loose,
      );
      pivot.scale.setScalar(lerp(size * scale * spread, 1, approach));
    }
    for (const wheel of wheels)
      wheel.rotation.z = -(distance / 58 + 0.72 * (1 - lock));
    for (const pose of hands) pose(t, rev);
    lights.value = smooth(t, 0.568, 0.585) * (1 - 0.27 * smooth(t, 0.59, 0.64));
    uniforms.time.value = t;
    rig.visible = t > 0.0001 && distance < camera.right + 450;
    smoke.visible = t > 0.565;
    if (smoke.visible) {
      rig.updateMatrix();
      function project(x: number, y: number, z: number, out: Vector2) {
        work.set(x, y, z).applyMatrix4(rig.matrix);
        out.set(work.x, work.y);
      }
      project(315, 3, 103, uniforms.lamp.value);
      project(-334, 4, 107, uniforms.tail.value);
      project(-337, -53, 94, uniforms.outlet.value);
    }
    renderer.render(scene, camera);
  }

  let frame = 0,
    stopped = false;
  function dispose() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    canvas.remove();
    delete film.dataset.render;
    const geometries = new Set<Mesh["geometry"]>();
    const materials = new Set<ShaderMaterial>();
    scene.traverse((node) => {
      if (node instanceof Mesh) {
        geometries.add(node.geometry);
        materials.add(node.material);
      }
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    field.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  function start() {
    const clock = film
      .getAnimations()
      .find((a) => a instanceof CSSAnimation && a.animationName === "filmEnd");
    const length = Number(clock?.effect?.getTiming().duration);
    if (!clock || !length || stopped) {
      dispose();
      return;
    }
    let last = 0,
      slow = 0;
    const tick = (now: number) => {
      if (stopped) return;
      if (!film.open || gl.isContextLost()) {
        dispose();
        return;
      }
      if (last && now - last > 24) slow += 3;
      else slow = Math.max(0, slow - 1);
      last = now;
      // A single downshift avoids recurrent buffer allocations on a slow GPU.
      if (slow > 10 && pixelScale === 1) {
        pixelScale = 0.8;
        resizeNeeded = true;
      }
      const t = Number(clock.currentTime) / length;
      draw(t);
      if (t < 0.982) frame = requestAnimationFrame(tick);
    };
    canvas.className = "assemblyWebGL";
    canvas.setAttribute("aria-hidden", "true");
    film.append(canvas);
    frame = requestAnimationFrame(tick);
    if (!stopped) film.dataset.render = "3d";
  }
  fit();
  const ready = renderer.compileAsync(scene, camera).then(() => {
    if (stopped) return;
    // Upload buffers and textures before starting the CSS clock.
    draw(0.58);
    renderer.clear();
  });
  return { start, dispose, ready };
}
