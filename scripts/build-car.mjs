// Run with npm run model:build. Geometry and mesh batching happen here, never
// on the visitor's main thread. Coordinates use the opening's 1000-unit stage.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { gzipSync } from "node:zlib";
import { writeFile } from "node:fs/promises";
import { buildHand } from "./build-hand.mjs";

const { PI, cos, sin, abs, sqrt, max, min, pow } = Math,
  TAU = 2 * PI;
const sides = [-1, 1],
  axles = [-214, 214];
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (t) => max(0, min(1, t));
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const sq = (t) => t * t;

// RGB and a surface code. The single studio shader shades all finishes.
const copper = [245, 89, 11, 112],
  deep = [168, 43, 4, 110],
  ember = [255, 107, 14, 112];
const black = [14, 16, 22, 35],
  carbon = [32, 35, 42, 49],
  rubber = [29, 31, 36, 9],
  tread = [15, 16, 21, 4];
const chrome = [192, 199, 211, 172],
  steel = [92, 99, 113, 139],
  graphite = [46, 50, 60, 108],
  glass = [12, 26, 37, 200];
const led = [240, 251, 255, 254],
  red = [245, 23, 9, 241],
  brake = [240, 50, 13, 78];
const model = new T.Group(),
  material = new T.MeshBasicMaterial({ vertexColors: true });
let batch = [];
function add(g, finish, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  g.deleteAttribute("uv");
  if (!g.index) g = mergeVertices(g, 1e-5);
  if (rx || ry || rz)
    g.applyMatrix4(
      new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, "ZYX")),
    );
  g.translate(x, y, z);
  if (finish) {
    const colors = new Uint8Array(g.attributes.position.count * 4);
    for (let i = 0; i < colors.length; i += 4) colors.set(finish, i);
    g.setAttribute("color", new T.Uint8BufferAttribute(colors, 4, true));
  }
  batch.push(g);
}
function finish(name) {
  const g = mergeGeometries(batch);
  // 1/32 stage unit is sub-pixel even on high-density displays.
  g.setAttribute(
    "position",
    new T.Int16BufferAttribute(
      Int16Array.from(g.attributes.position.array, (x) => Math.round(x * 32)),
      3,
    ),
  );
  const n = g.attributes.normal.array;
  g.setAttribute(
    "normal",
    new T.Int8BufferAttribute(
      Int8Array.from(n, (a) => Math.round(a * 127)),
      3,
      true,
    ),
  );
  const mesh = new T.Mesh(g, material);
  mesh.scale.setScalar(1 / 32);
  mesh.name = name;
  model.add(mesh);
  batch = [];
}
function box(mat, size, pos, r = 0, rotation = []) {
  add(
    r ? new RoundedBoxGeometry(...size, 1, r) : new T.BoxGeometry(...size),
    mat,
    ...pos,
    ...rotation,
  );
}
function cylinder(mat, r, depth, pos, axis = "z", segments = 24) {
  add(
    new T.CylinderGeometry(r, r, depth, segments),
    mat,
    ...pos,
    axis === "z" ? PI / 2 : 0,
    0,
    axis === "x" ? PI / 2 : 0,
  );
}
function ring(mat, r, thick, pos, segments = 40) {
  add(new T.TorusGeometry(r, thick, 6, segments), mat, ...pos);
}
function pipe(mat, points, r, n = 16, round = 6) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  add(new T.TubeGeometry(path, n, r, round, false), mat);
}
function panel(mat, points) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
  const index = [];
  for (let i = 2; i < points.length; i++) index.push(0, i - 1, i);
  g.setIndex(index);
  g.computeVertexNormals();
  add(g, mat);
}
function surface(mat, m, n, point) {
  const vertices = [],
    index = [],
    stride = n + 1;
  for (let i = 0; i <= m; i++)
    for (let j = 0; j <= n; j++) {
      vertices.push(...point(i / m, j / n));
      if (i && j) {
        const k = i * stride + j;
        index.push(k - stride - 1, k - 1, k, k - stride - 1, k, k - stride);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  add(g, mat);
}
// Profile stations along the coupe: half width, bonnet height and wing crown.
const stations = [
  [-335, 102, 10, 4],
  [-327, 122, 19, 17],
  [-303, 137, 24, 27],
  [-263, 145, 28, 35],
  [-215, 147, 31, 39],
  [-165, 143, 31, 35],
  [-90, 135, 30, 28],
  [0, 133, 27, 23],
  [91, 134, 24, 23],
  [144, 139, 21, 30],
  [206, 144, 16, 36],
  [250, 142, 11, 31],
  [290, 135, 6, 18],
  [322, 116, -3, 1],
  [338, 93, -12, -12],
];
function profile(x, k) {
  let i = 0;
  while (i + 2 < stations.length && x > stations[i + 1][0]) i++;
  const a = stations[i],
    b = stations[i + 1],
    p = stations[max(0, i - 1)],
    q = stations[min(i + 2, stations.length - 1)];
  const span = b[0] - a[0],
    t = clamp((x - a[0]) / span);
  return (
    mix(a[k], b[k], smooth(t)) +
    span *
      t *
      (1 - t) *
      (((1 - t) * (b[k] - p[k])) / (b[0] - p[0]) -
        (t * (q[k] - a[k])) / (q[0] - a[0]))
  );
}
const W = (x) => profile(x, 1),
  H = (x) => profile(x, 2),
  F = (x) => profile(x, 3);
const arch = (x) => {
  const d = abs(abs(x) - 214);
  return d > 68 ? -74 : -44 + sqrt(max(0, 68 * 68 - d * d));
};
const shoulder = (x, v) =>
  mix(H(x), F(x), smooth((v - 0.42) / 0.47)) -
  7 * smooth((v - 0.91) / 0.09) +
  2.8 *
    Math.exp(-sq((v - 0.68) / 0.035)) *
    smooth((x - 105) / 80) *
    smooth((328 - x) / 67);
for (const s of sides) {
  surface(copper, 94, 20, (u, v) => {
    const x = mix(-335, 338, u);
    return [x, shoulder(x, v), W(x) * v * s];
  });
  // Flared wheel arches and an undercut door sill.
  surface(copper, 174, 8, (u, v) => {
    const x = mix(-335, 338, u),
      y = mix(F(x) - 7, arch(x), v);
    return [
      x,
      y,
      s *
        (W(x) +
          2.6 * sin(v * PI) -
          5 * v * v -
          7 * Math.exp(-sq((v - 0.72) / 0.25)) * smooth((147 - abs(x)) / 39)),
    ];
  });
  for (const axle of axles) {
    const lip = (a, r) => [
      axle + r * cos(a),
      -44 + r * sin(a),
      s * (W(axle + r * cos(a)) + 1.2),
    ];
    surface(deep, 32, 1, (p, t) =>
      lip(mix(-0.28, PI + 0.28, p), 67.4 + 2.8 * t),
    );
    surface(black, 32, 1, (p, t) => {
      const [x, y, z] = lip(mix(-0.28, PI + 0.28, p), 67);
      return [x, y, z - s * 41 * t];
    });
    pipe(
      copper,
      Array.from({ length: 17 }, (_, i) =>
        lip(mix(-0.28, PI + 0.28, i / 16), 69),
      ),
      1.5,
      40,
    );
    // A recessed wheel well darkens the inside of the arch.
    surface(black, 32, 1, (u, v) => {
      const a = mix(-0.26, PI + 0.26, u);
      return [axle + cos(a) * 67 * v, -44 + sin(a) * 67 * v, s * 99];
    });
  }
  // Door shuts, handles, side vents, skirt and lower blades.
  const side = (x, y, offset = 2) => [x, y, s * (W(x) + offset)];
  const cut = [
    [-104, 24],
    [-95, -11],
    [-68, -53],
    [69, -57],
    [109, -43],
    [125, -9],
    [111, 18],
  ];
  pipe(
    deep,
    cut.map(([x, y]) => side(x, y, 3.2)),
    1,
    38,
  );
  box(black, [27, 3.4, 2], side(-67, 5, 3.8), 1);
  box(steel, [20, 1, 2], side(-66, 5, 4.8));
  for (let i = 0; i < 3; i++)
    box(black, [27, 2, 3], side(131, -4 - i * 6, 3), 1, [0, 0, 0.14]);
  panel(black, [
    side(-147, -7, 4),
    side(-80, 0, 5),
    side(-118, -48, 4),
    side(-143, -50, 3),
  ]);
  pipe(
    ember,
    [
      side(-150, -10, 5),
      side(-105, -2, 6),
      side(-77, 2, 6),
      side(-110, -44, 6),
      side(-133, -57, 5),
    ],
    2,
    24,
  );
  for (let i = 0; i < 3; i++)
    pipe(
      graphite,
      [side(-139, -18 - 8 * i, 6), side(-101 - 6 * i, -11 - 9 * i, 6)],
      1.6,
      3,
    );
  box(black, [290, 12, 15], [0, -73, s * 133], 3);
  pipe(
    ember,
    [
      side(-145, -69, 3),
      side(-45, -64, 9),
      side(105, -60, 9),
      side(142, -52, 6),
    ],
    2.8,
    30,
  );
  // Side mirrors
  pipe(
    black,
    [
      [75, 27, s * 108],
      [82, 37, s * 138],
      [92, 38, s * 148],
    ],
    3.2,
    9,
  );
  box(black, [21, 10, 28], [91, 42, s * 149], 4, [0, s * 0.18, 0]);
  box(copper, [23, 8, 29], [92, 46, s * 149], 3.7, [0, s * 0.18, 0]);
  // Dark hood intakes.
  const deck = (x, v, h = 1) => [x, shoulder(x, v) + h, s * v * W(x)];
  surface(black, 14, 4, (u, v) =>
    deck(mix(155, 241, u), 0.21 + 0.09 * u + v * (0.21 - 0.12 * u)),
  );
  for (let i = 0; i < 5; i++) {
    const x = 165 + i * 13;
    pipe(
      graphite,
      [deck(x, 0.24 + 0.011 * i, 2), deck(x, 0.41 - 0.004 * i, 2)],
      1.5,
      4,
    );
  }
  pipe(
    deep,
    [deck(108, 0.56), deck(187, 0.6), deck(262, 0.55), deck(312, 0.53)],
    0.85,
    24,
  );
  for (let i = 0; i < 8; i++)
    box(black, [4, 4, 81], [-213 - 10 * i, 31 - i * 0.7, s * 46], 1, [
      0,
      -s * 0.08,
      0,
    ]);
}
// Wrap the nose and tail around the corners of the fenders.
for (const sign of sides) {
  const end = sign === 1 ? 338 : -335;
  surface(copper, 26, 9, (u, v) => {
    const z = 2 * u - 1;
    return [
      end - sign * (7 * v * v),
      mix(shoulder(end, abs(z)), -71, v),
      z * W(end),
    ];
  });
}
for (const s of sides) {
  // Recessed corner intakes and splitters follow the swept-back nose.
  const opening = [
    [343, -23, 66],
    [339, -18, 98],
    [305, -12, 134],
    [312, -56, 129],
    [338, -65, 93],
    [343, -58, 78],
  ];
  const rim = opening.map(([x, y, z]) => [x, y, s * z]);
  panel(black, rim);
  pipe(ember, [...rim, rim[0]], 1.7, 28);
  for (let j = 0; j < 4; j++)
    pipe(
      graphite,
      [
        [345, -27 - j * 8, s * (74 + j * 2)],
        [340, -24 - j * 9, s * 99],
        [312, -18 - j * 10, s * 132],
      ],
      1.7,
      5,
    );
  box(carbon, [42, 4, 5], [303, -64, s * 131], 1, [0, 0, -0.26]);
  box(black, [22, 29, 46], [-321, -29, s * 101], 4, [0, s * 0.42, 0]);
  box(red, [6, 7, 89], [-333, 3, s * 71], 3, [0, s * 0.13, 0]);
  cylinder(steel, 12, 32, [-325, -53, s * 94], "x");
  cylinder(black, 10, 33, [-326, -53, s * 94], "x");
  box(black, [28, 26, 5], [-284, 35, s * 82], 1, [0, 0, 0.4]);
  box(black, [57, 18, 4], [-303, 54, s * 136], 1, [0, 0, 0.09]);
}
panel(black, [
  [343, -30, -57],
  [343, -30, 57],
  [344, -63, 73],
  [345, -70, 57],
  [345, -70, -57],
  [344, -63, -73],
]);
for (let i = -5; i <= 5; i++) box(carbon, [3, 35, 2.5], [345, -48, i * 11]);
for (let i = 0; i < 4; i++) box(graphite, [3, 1, 122], [347, -38 - i * 8, 0]);
pipe(
  black,
  [
    [303, -72, -134],
    [334, -72, -105],
    [348, -74, -54],
    [348, -74, 54],
    [334, -72, 105],
    [303, -72, 134],
  ],
  5,
  36,
);
box(black, [46, 8, 195], [316, -74, 0], 3);
box(black, [38, 14, 240], [-318, -70, 0], 5);
for (let i = -3; i <= 3; i++)
  box(carbon, [54, 20, 5], [-313, -71, i * 20], 1, [0, 0, -0.13]);
box(black, [45, 6, 268], [-303, 53, 0], 2, [0, 0, -0.08]);
box(ember, [5, 4, 272], [-325, 56, 0], 1);
box(graphite, [3, 3, 264], [-279, 52, 0], 1);
finish("body");
// A continuous curved canopy with separate side glazing and structural pillars.
const canopy = (t, v) => {
  const h = pow(max(0, sin(PI * t)), 1.32);
  const x = mix(-228, 143, t);
  return [x, H(x) + 4 + 76 * h - (6 + 5 * h) * v * v, v * (102 - 16 * h)];
};
surface(glass, 48, 16, (u, v) => canopy(u, 2 * v - 1));
surface(copper, 12, 14, (u, v) => {
  const [x, y, z] = canopy(0.346 + u * 0.285, 2 * v - 1);
  return [x, y + 2.4, z];
});
for (const s of sides) {
  const edge = (u, t) => {
    const [x, y, z] = canopy(u, s);
    return [
      x,
      mix(y, F(x) - 4, t),
      z + s * (t * (W(x) - abs(z) - 18) + 4 * sin(t * PI)),
    ];
  };
  surface(glass, 48, 6, edge);
  for (const [from, to] of [
    [0, 0.235],
    [0.29, 0.337],
    [0.93, 1],
  ]) {
    surface(copper, 15, 8, (u, t) => {
      const a = mix(from, to, u) - 0.068 * t;
      const [x, y, z] = edge(clamp(a), t);
      return [x, y + 1, z + 2 * s];
    });
  }
  for (const [t, r] of [
    [0, 4.5],
    [1, 3.1],
  ]) {
    pipe(
      copper,
      Array.from({ length: 23 }, (_, i) => edge(i / 22, t)),
      r,
      58,
    );
  }
  pipe(black, [edge(0.43, 0), edge(0.41, 0.45), edge(0.4, 1)], 3.6);
  pipe(
    black,
    [edge(0.635, 0), edge(0.698, 0.32), edge(0.837, 0.64), edge(0.94, 1)],
    2.8,
  );
}
finish("canopy");

// Lamps and reflectors follow the upper fenders.
for (const s of sides) {
  const lamp = (p, t, up = 0) => {
    const x = 251 + 73 * p,
      v = 0.94 - (0.037 + 0.3 * smooth(p)) * t;
    return [x, shoulder(x, v) + 2 + up, s * W(x) * v];
  };
  surface(black, 19, 9, lamp);
  for (const edge of [0, 1]) {
    surface(graphite, 16, 3, (p, t) => {
      const [x, y, z] = lamp(p, edge);
      return [x, y - 10 * t * (1 - 0.45 * p), z];
    });
  }
  surface(graphite, 8, 2, (v, u) => {
    const [x, y, z] = lamp(1, v);
    return [x, y - u * 6, z];
  });
  for (const t of [0.12, 0.8])
    pipe(
      led,
      Array.from({ length: 9 }, (_, i) => lamp(0.1 + i * 0.107, t, 1.6)),
      1.85,
      16,
    );
  for (let j = 0; j < 3; j++) {
    const [x, y, z] = lamp(0.54 + 0.13 * j, 0.49, 1);
    cylinder(chrome, 5.5, 6, [x, y, z], "y", 14);
    cylinder(led, 4.1, 7, [x, y + 0.4, z], "y", 14);
  }
  pipe(
    led,
    [lamp(0.96, 0.12, 1.6), lamp(0.97, 0.48, 1.6), lamp(0.96, 0.8, 1.6)],
    1.6,
    6,
  );
}
pipe(
  graphite,
  [
    [324, -5, -80],
    [322, -7, -38],
    [322, -7, 38],
    [324, -5, 80],
  ],
  3.8,
  16,
);
finish("lamps");

// Space frame and diagonal braces.
for (const s of sides) {
  const p = (x, y) => [x, y, s * 89];
  pipe(
    steel,
    [
      p(-309, -37),
      p(-215, -18),
      p(-128, -55),
      p(128, -55),
      p(212, -18),
      p(306, -37),
    ],
    6,
    21,
  );
  box(graphite, [581, 14, 15], [0, -65, s * 89], 2);
  for (const x of [-260, -213, -158, 158, 213, 260])
    pipe(copper, [p(x, -63), p(x + 24, -34)], 4, 2);
  for (let i = 0; i < 3; i++)
    pipe(steel, [p(-121 + 80 * i, -58), [-39 + 80 * i, -58, -s * 89]], 3, 2);
}
for (const x of [-294, -214, -140, 0, 140, 214, 294])
  box(steel, [13, 13, 192], [x, abs(x) === 214 ? -21 : -59, 0], 2);
finish("frame");

for (const s of sides) {
  box(steel, [114, 40, 42], [-74, -14, 24 * s], 3, [s * 0.59, 0, 0]);
  box(brake, [127, 17, 42], [-74, 7, 40 * s], 4, [s * 0.59, 0, 0]);
  for (let j = 0; j < 4; j++) {
    const x = -119 + j * 28;
    cylinder(steel, 11, 16, [x, 15, 16 * s], "y", 14);
    cylinder(black, 8, 17, [x, 16, 16 * s], "y", 14);
    pipe(
      chrome,
      [
        [x, -8, 53 * s],
        [x, -17, 69 * s],
        [x - 9, -36, 64 * s],
        [x - 22, -37, 49 * s],
      ],
      5,
      11,
    );
  }
  box(black, [95, 4, 16], [-77, 16, 44 * s], 1, [s * 0.59, 0, 0]);
  for (let x = -112; x < -40; x += 12)
    box(chrome, [4, 3, 12], [x, 18, 45 * s], 0, [s * 0.59, 0, 0]);
}
cylinder(steel, 22, 24, [-8, -19, 0], "x");
cylinder(graphite, 15, 27, [-8, -19, 0], "x");
finish("engine");

// The axles and differential remain fixed while the wheel hubs rotate.
for (const x of axles) {
  cylinder(steel, 7, 233, [x, -44, 0]);
  box(graphite, [43, 31, 44], [x, -44, 0], 6);
  for (const s of sides) cylinder(black, 14, 38, [x, -44, 78 * s]);
}
cylinder(chrome, 7, 419, [0, -44, 0], "x");
cylinder(graphite, 14, 160, [0, -44, 0], "x");
cylinder(copper, 19, 48, [0, -44, 0], "x");
finish("driveline");

// The same mesh is shared between all four wheel pivots.
const section = [
  [42, -24],
  [51, -24],
  [55, -23],
  [57, -20],
  [58, -15],
  [58, 15],
  [57, 20],
  [54, 23],
  [49, 24],
  [42, 24],
  [42, -24],
];
add(
  new T.LatheGeometry(
    section.map(([r, z]) => new T.Vector2(r, z)),
    54,
  ),
  rubber,
  0,
  0,
  0,
  PI / 2,
);
for (const z of [-13, -5, 5, 13]) ring(tread, 57.6, 1.2, [0, 0, z]);
ring(tread, 49, 1, [0, 0, 24]);
ring(graphite, 45, 2.8, [0, 0, 24]);
ring(chrome, 44, 1.1, [0, 0, 26.6]);
cylinder(black, 43, 30, [0, 0, -3], "z", 48);
cylinder(steel, 34, 3, [0, 0, 14], "z", 48);
ring(graphite, 29, 0.9, [0, 0, 16]);
box(brake, [13, 36, 8], [-29, 0, 17], 2);
for (let i = 0; i < 10; i++) {
  const a = (TAU * i) / 10;
  for (const side of [-1, 1]) {
    const r = a + 0.1 * side;
    const start = [9 * cos(a), 9 * sin(a), 26],
      end = [44 * cos(r), 44 * sin(r), 25];
    const dir = Math.atan2(end[1] - start[1], end[0] - start[0]);
    box(
      i % 2 === 0 ? chrome : graphite,
      [36, 3.3, 4.3],
      start.map((v, k) => (v + end[k]) / 2),
      0,
      [0, 0, dir],
    );
  }
  cylinder(black, 1.4, 2, [26 * cos(a), 26 * sin(a), 16], "z", 8);
  if (i % 2 === 0)
    cylinder(chrome, 1.65, 4, [9 * cos(a), 9 * sin(a), 29], "z", 8);
}
cylinder(graphite, 12, 13, [0, 0, 23]);
cylinder(ember, 6, 5, [0, 0, 28]);
finish("rim");
buildHand(add);
finish("hand");

// Three's binary exporter only uses FileReader to read in-memory Blobs.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const glb = await new GLTFExporter().parseAsync(model, { binary: true });
const compressed = gzipSync(new Uint8Array(glb), { level: 9 });
await writeFile(
  new URL("../public/assembly.glb.gz", import.meta.url),
  compressed,
);
console.log(
  model.children.map((m) => [m.name, m.geometry.index.count / 3]),
  compressed.length,
  "bytes",
);
