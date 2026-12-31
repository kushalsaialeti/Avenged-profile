// Sculpt a continuous hand in wrist-local coordinates. +X points toward the
// fingertips, +Y is the palm normal and +Z is the little-finger side.
import * as T from "three";
const { min, max, sqrt, sin, cos, PI } = Math;

// Each joint has a center and radius. The last sphere is the fingertip pad.
const digits = [
  [
    [119, 4, -51, 20],
    [156, 7, -54, 17],
    [203, 8, -62, 15.8],
    [236, 14, -67, 13.4],
    [261, 23, -69, 13],
  ],
  [
    [120, 3, -16, 21],
    [162, 2, -17, 18],
    [216, 2, -21, 16.4],
    [253, 9, -23, 14.3],
    [280, 21, -24, 13.4],
  ],
  [
    [115, 0, 19, 21],
    [156, -1, 19, 17],
    [205, -2, 22, 15.6],
    [240, 7, 25, 13.2],
    [264, 19, 27, 12.4],
  ],
  [
    [102, -2, 48, 21],
    [139, -4, 52, 15],
    [179, -4, 60, 13.6],
    [205, 4, 65, 11.8],
    [225, 15, 68, 11.3],
  ],
  [
    [26, 7, -38, 29],
    [56, 20, -64, 24],
    [68, 41, -88, 20],
    [81, 65, -102, 17],
    [96, 87, -107, 15.5],
  ],
];
function blend(a, b, r) {
  const k = max(r - Math.abs(a - b), 0);
  return min(a, b) - (k * k) / (4 * r);
}

function distance(x, y, z) {
  // The bent wrist, palm, thumb pad and web between thumb and index finger.
  const pad = (cx, cy, cz, w, h, d) =>
    (sqrt(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2 + ((z - cz) / d) ** 2) -
      1) *
    min(w, h, d);
  const wrist = pad(-36, -19 + 0.56 * (x + 36), 0, 78, 35, 49);
  let palm = blend(wrist, pad(37, -2, 0, 67, 32, 62), 18);
  palm = blend(palm, pad(96, -2, 0, 63, 24, 70), 17);
  palm = blend(palm, pad(51, 12, -28, 49, 23, 34), 11);
  palm = blend(palm, pad(70, 7, 35, 59, 20, 31), 9);
  palm = blend(palm, pad(88, 11, -50, 42, 10, 25), 9);
  if (x < -11) return palm;
  for (let i = 0; i < digits.length; i++) {
    const finger = digits[i];
    if (i !== 4 && (x < 70 || Math.abs(finger[0][2] - z) > 56)) continue;
    if (i === 4 && (x > 139 || z > 10)) continue;
    let d = 1e4;
    for (let j = 1; j < finger.length; j++) {
      const a = finger[j - 1],
        b = finger[j];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2];
      const u = max(
        0,
        min(
          1,
          ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) /
            (dx * dx + dy * dy + dz * dz),
        ),
      );
      const r = a[3] + (b[3] - a[3]) * u - 1.38 * sin(PI * u);
      const edge =
        sqrt(
          (x - a[0] - dx * u) ** 2 +
            (y - a[1] - dy * u) ** 2 +
            (z - a[2] - dz * u) ** 2,
        ) - r;
      d = min(edge, d);
    }
    palm = blend(palm, d, i === 4 ? 12 : max(1, min(15, (183 - x) * 0.33)));
  }
  return palm;
}

// Surface nets put one vertex in each cell touching skin. The colored
// attributes retain the joint positions for the GPU without a bone texture.
function skin() {
  const step = 5,
    nx = 87,
    ny = 47,
    nz = 52;
  const values = new Float32Array(nx * ny * nz);
  const cells = new Int32Array(values.length);
  const stride = [1, nx, nx * ny];
  const corners = [
    0,
    1,
    nx,
    nx + 1,
    nx * ny,
    nx * ny + 1,
    nx * ny + nx,
    nx * ny + nx + 1,
  ];
  const p = [],
    triangles = [];
  let n = 0;
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        values[n++] = distance(i * step - 124, j * step - 112, k * step - 150);
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const base = i + j * nx + k * nx * ny;
        const inside = values[base] < 0;
        if (corners.every((offset) => values[base + offset] < 0 === inside))
          continue;
        const point = [0, 0, 0];
        let count = 0;
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 8; b++) {
            if (b & (1 << a)) continue;
            const v = values[base + corners[b]],
              w = values[base + corners[b] + stride[a]];
            if (v < 0 === w < 0) continue;
            for (let d = 0; d < 3; d++) point[d] += (b >> d) & 1;
            point[a] += v / (v - w);
            count++;
          }
        const vertex = p.length / 3;
        cells[base] = vertex;
        p.push(
          (i + point[0] / count) * step - 124,
          (j + point[1] / count) * step - 112,
          (k + point[2] / count) * step - 150,
        );
        for (let a = 0; a < 3; a++) {
          if (values[base + stride[a]] < 0 === inside) continue;
          const u = stride[(a + 1) % 3],
            v = stride[(a + 2) % 3];
          const b = cells[base - u],
            c = cells[base - u - v],
            d = cells[base - v];
          if (inside) triangles.push(vertex, b, c, vertex, c, d);
          else triangles.push(vertex, d, c, vertex, c, b);
        }
      }
  const g = new T.BufferGeometry();
  g.setIndex(triangles);
  // Smooth the sampling grid without losing the planes of the knuckles.
  for (let pass = 0; pass < 3; pass++) {
    const totals = new Float32Array(p.length),
      degree = new Uint8Array(p.length / 3);
    for (let i = 0; i < triangles.length; i++) {
      const a = triangles[i],
        b = triangles[i % 3 === 2 ? i - 2 : i + 1];
      degree[a]++;
      for (let axis = 0; axis < 3; axis++)
        totals[a * 3 + axis] += p[b * 3 + axis];
    }
    for (let i = 0; i < p.length; i++)
      p[i] = 0.48 * p[i] + (0.52 * totals[i]) / degree[Math.floor(i / 3)];
  }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  const normals = g.attributes.normal.array;
  const color = [];
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i],
      z = p[i + 2];
    const s = max(0, min(1, (x - 155) / 100));
    const id = z < -35 - 10 * s ? 0 : z < 1 ? 1 : z < 35 + 10 * s ? 2 : 3;
    const finger = digits[id];
    // Bake occlusion in the finger webs, palm lines and around the thumb.
    let shade = 0;
    for (const r of [8, 19, 35]) {
      const gap = distance(
        x + r * normals[i],
        p[i + 1] + r * normals[i + 1],
        z + r * normals[i + 2],
      );
      shade += max(0, 1 - gap / r);
    }
    color.push(
      min(95, Math.round(27 * shade)),
      finger[1][0],
      finger[2][0],
      finger[3][0],
    );
  }
  g.setAttribute("color", new T.Uint8BufferAttribute(color, 4, true));
  return g;
}

// A rolled knit cuff and gathered jacket sleeve around the forearm.
function cloth(cuff) {
  const p = [],
    triangles = [],
    rings = cuff ? 10 : 32,
    sides = 36;
  for (let i = 0; i <= rings; i++) {
    const u = i / rings,
      along = cuff ? -81 + 55 * u : -430 + 365 * u;
    for (let j = 0; j < sides; j++) {
      const a = (j * 2 * PI) / sides;
      const wrinkle =
        sin(5 * a + u * 4) * 2 + sin(a * 3 - u * 15) * 2 + 4 * cos(4 * a + 0.4);
      const edge = cuff ? Math.min(1, u * 9, (1 - u) * 9) : 1;
      const r = cuff
        ? 46 + edge * 6 + 1.5 * sin(u * PI) + 0.7 * wrinkle
        : 68 +
          26 * (1 - u) +
          wrinkle +
          5 * sin(along * 0.094 + 3 * sin(a + u * 4));
      const x = along + 4 * cos(a) + 2 * sin(3 * a + u);
      p.push(
        x - 0.45 * r * cos(a),
        -10 + along * 0.63 + r * 0.87 * cos(a),
        (r + 10) * sin(a),
      );
      if (i) {
        const b = i * sides + j,
          c = i * sides + ((j + 1) % sides);
        triangles.push(b - sides, c - sides, b, b, c - sides, c);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setIndex(triangles);
  g.computeVertexNormals();
  return g;
}

export function buildHand(add) {
  add(skin());
  add(cloth(true), [190, 0, 0, 0]);
  add(cloth(false), [255, 0, 0, 0]);
}
