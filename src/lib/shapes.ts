import { mulberry32, shuffleDots } from "./random";

type Random = () => number;
type Pt = [number, number];
/** One mark: how much of the dot budget it takes, and where a random dot of it lands. */
type Mark = { weight: number; at: (r: Random) => Pt; accent?: boolean; light?: number };
type Style = Pick<Mark, "accent" | "light">;

const TAU = Math.PI * 2;
const polar = (cx: number, cy: number, a: number, r: number): Pt => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

const disc = (cx: number, cy: number, r: number, s: Style = {}): Mark => ({
  weight: Math.PI * r * r,
  at: (n) => polar(cx, cy, n() * TAU, r * Math.sqrt(n())),
  ...s,
});
const ring = (cx: number, cy: number, r: number, w: number, s: Style = {}): Mark => ({
  weight: TAU * r * w,
  at: (n) => polar(cx, cy, n() * TAU, r + (n() - 0.5) * w),
  ...s,
});
const blob = (cx: number, cy: number, spread: number, weight: number, s: Style = {}): Mark => ({
  weight,
  at: (n) => polar(cx, cy, n() * TAU, spread * Math.sqrt(-2 * Math.log(1 - n() * 0.97))),
  ...s,
});
const box = (x: number, y: number, w: number, h: number, s: Style = {}): Mark => ({
  weight: w * h,
  at: (n) => [x + n() * w, y + n() * h],
  ...s,
});
const curve = (path: (t: number) => Pt, length: number, w: number, s: Style = {}): Mark => ({
  weight: length * w,
  at: (n) => {
    const t = n();
    const [x, y] = path(t);
    const [x2, y2] = path(t + 0.001);
    const d = Math.hypot(x2 - x, y2 - y) || 1;
    const side = (n() - 0.5) * w;
    return [x - ((y2 - y) / d) * side, y + ((x2 - x) / d) * side];
  },
  ...s,
});
const line = (a: Pt, b: Pt, w: number, s: Style = {}) =>
  curve((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], Math.hypot(b[0] - a[0], b[1] - a[1]), w, s);
const frame = (x: number, y: number, w: number, h: number, t: number, s: Style = {}): Mark[] => [
  box(x, y, w, t, s),
  box(x, y + h - t, w, t, s),
  box(x, y, t, h, s),
  box(x + w - t, y, t, h, s),
];

const sole = (x: number, y: number, dx: number, dy: number, s: Style): Mark => ({
  weight: Math.PI * 0.03 * 0.0135,
  at: (n) => {
    const [along, across] = polar(0, 0, n() * TAU, Math.sqrt(n()));
    return [x + dx * along * 0.03 - dy * across * 0.0135, y + dy * along * 0.03 + dx * across * 0.0135];
  },
  ...s,
});

/** Four people crossing, as footprints. The camera lost a stretch of each path. */
const walks = (filled: boolean): Mark[] => {
  const paths: { p: (t: number) => Pt; gap: Pt }[] = [
    { p: (t) => [-0.77 + 1.54 * t, 0.62 - 0.34 * Math.sin(t * 3.4)], gap: [0.32, 0.6] },
    { p: (t) => [0.77 - 1.54 * t, 0.02 + 0.34 * Math.sin(t * 3.1 + 0.5)], gap: [0.42, 0.72] },
    { p: (t) => [-0.77 + 1.54 * t, -0.3 - 0.26 * Math.cos(t * 4)], gap: [0.22, 0.5] },
    { p: (t) => [0.77 - 1.54 * t, -0.84 + 0.24 * Math.sin(t * 3.6)], gap: [0.5, 0.8] },
  ];
  const steps = 26;
  return paths.flatMap(({ p, gap }) =>
    Array.from({ length: steps }, (_, i): Mark[] => {
      const t = i / (steps - 1);
      const lost = t > gap[0] && t < gap[1];
      if (lost && !filled) return [];
      const [x, y] = p(t);
      const [x2, y2] = p(t + 0.01);
      const d = Math.hypot(x2 - x, y2 - y);
      const [dx, dy] = [(x2 - x) / d, (y2 - y) / d];
      const side = i % 2 ? 0.026 : -0.026;
      const [cx, cy] = [x - dy * side, y + dx * side];
      return [sole(cx, cy, dx, dy, { accent: lost })];
    }).flat(),
  );
};

/** Eight kinds of image. A collapsed generator only ever lands on two of them. */
const modes = (collapsed: boolean): Mark[] =>
  Array.from({ length: 8 }, (_, i) => polar(0, 0, (i / 8) * TAU + TAU / 16, 0.64)).flatMap(([x, y], i) => {
    const hit = i === 1 || i === 6;
    const outline = ring(x, y, 0.19, 0.012, { light: 0.55 });
    if (collapsed) return hit ? [outline, blob(x, y, 0.062, 0.16, { accent: true })] : [outline];
    return [outline, blob(x, y, 0.062, 0.04)];
  });

const GROUPS: { x: number; y: number; s: number }[] = [
  { x: -0.42, y: 0.5, s: 0.13 },
  { x: 0.42, y: 0.34, s: 0.16 },
  { x: -0.3, y: -0.36, s: 0.17 },
  { x: 0.44, y: -0.56, s: 0.11 },
];

/** Several systems on the left meet in one place and leave as separate jobs on the right. */
const streams = (): Mark[] => {
  const ease = (t: number) => t * t * (3 - 2 * t);
  const strand = (x0: number, y0: number, x1: number, y1: number) =>
    curve((t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * ease(Math.min(1, t))], Math.hypot(x1 - x0, y1 - y0), 0.034);
  return [
    ...[0.52, 0, -0.52].flatMap((y) => [strand(-0.72, y, -0.2, 0), disc(-0.72, y, 0.05)]),
    ...[0.63, 0.21, -0.21, -0.63].flatMap((y) => [strand(0.2, 0, 0.72, y), disc(0.72, y, 0.05)]),
    disc(0, 0, 0.24, { accent: true }),
  ];
};

const seats = (): Mark[] => {
  const taken = new Set(["1-1", "1-2", "4-4", "6-0", "7-5"]);
  return Array.from({ length: 9 }, (_, row) =>
    Array.from({ length: 6 }, (_, col) => {
      const x = (col - 2.5) * 0.19 + (col < 3 ? -0.07 : 0.07);
      return box(x - 0.068, 0.6 - row * 0.185, 0.136, 0.13, taken.has(`${row}-${col}`) ? { accent: true } : { light: 0.75 });
    }),
  ).flat();
};

const person = (x: number, y: number, s: number, style: Style = {}): Mark[] => [
  disc(x, y + 0.15 * s, 0.1 * s, style),
  {
    weight: 0.06 * s * s,
    at: (n) => polar(x, y - 0.18 * s, n() * Math.PI, 0.19 * s * Math.sqrt(n())),
    ...style,
  },
];
const people = (): Mark[] =>
  [-0.5, 0, 0.5].flatMap((x, i) => [...person(x, 0.42, 1.15, i === 1 ? { accent: true } : {}), ...person(x, -0.4, 1.15)]);

const tree = (): Mark[] => {
  const levels: Pt[][] = [1, 2, 4].map((n, d) => Array.from({ length: n }, (_, i) => [((i + 0.5) / n - 0.5) * 1.6, 0.66 - d * 0.6]));
  const onPath = (d: number, i: number) => i === [0, 1, 2][d];
  return levels.flatMap((nodes, d) =>
    nodes.flatMap((p, i) => {
      const s = { accent: onPath(d, i) };
      return [disc(p[0], p[1], 0.115, s), ...(d ? [line(p, levels[d - 1][i >> 1], 0.026, s)] : [])];
    }),
  );
};

const network = (): Mark[] => {
  const nodes: Pt[] = [[-0.68, 0.5], [-0.05, 0.72], [0.62, 0.44], [-0.36, -0.06], [0.24, 0.06], [-0.6, -0.62], [0.06, -0.7], [0.7, -0.4]];
  const links = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 4], [3, 5], [5, 6], [6, 7], [4, 7], [2, 7]];
  const route = new Set(["0-3", "3-4", "4-7"]);
  const lit = new Set([0, 3, 4, 7]);
  return [
    ...links.map(([a, b]) => line(nodes[a], nodes[b], 0.022, { accent: route.has(`${a}-${b}`) })),
    ...nodes.map(([x, y], i) => disc(x, y, 0.09, { accent: lit.has(i) })),
  ];
};

const classes = (): Mark[] => [
  ...frame(-0.34, 0.24, 0.68, 0.5, 0.03, { accent: true }),
  box(-0.34, 0.6, 0.68, 0.14, { accent: true }),
  line([0, 0.24], [0, -0.02], 0.026),
  line([-0.55, -0.02], [0.55, -0.02], 0.026),
  ...[-0.55, 0, 0.55].flatMap((x) => [
    line([x, -0.02], [x, -0.2], 0.026),
    ...frame(x - 0.23, -0.66, 0.46, 0.46, 0.026),
    box(x - 0.23, -0.32, 0.46, 0.12),
  ]),
];

const papers = (): Mark[] =>
  [[-0.66, 0.06], [0.1, 0.06], [-0.66, -0.88], [0.1, -0.88]].flatMap(([x, y], i) => {
    const s = { accent: i === 3 };
    return [
      ...frame(x, y, 0.56, 0.8, 0.02, s),
      box(x + 0.08, y + 0.62, 0.4, 0.07, s),
      ...Array.from({ length: 6 }, (_, k) => box(x + 0.08, y + 0.5 - k * 0.075, k === 5 ? 0.22 : 0.4, 0.022, { ...s, light: 0.6 })),
    ];
  });

const shrink = (marks: Mark[], k: number, dx: number, dy: number, share: number): Mark[] => {
  const sum = marks.reduce((a, m) => a + m.weight, 0);
  return marks.map((m) => ({
    ...m,
    weight: (m.weight / sum) * share,
    at: (n) => {
      const [x, y] = m.at(n);
      return [x * k + dx, y * k + dy];
    },
  }));
};

const grouped = () => GROUPS.map((g, i) => blob(g.x, g.y, g.s * 0.62, g.s * g.s, { accent: i === 1 }));

export const SHAPES = {
  "walks-lost": () => walks(false),
  "walks-filled": () => walks(true),
  "modes-collapsed": () => modes(true),
  "modes-all": () => modes(false),
  mixed: () => [blob(0, 0, 0.27, 1)],
  grouped,
  streams,
  seats,
  people,
  tree,
  network,
  classes,
  papers,
  questions: () => [
    ...shrink(walks(true), 0.46, -0.36, 0.48, 1),
    ...shrink(modes(false), 0.46, 0.42, 0.02, 0.8),
    ...shrink(grouped(), 0.5, -0.36, -0.52, 0.9),
  ],
} satisfies Record<string, () => Mark[]>;

export type ShapeId = keyof typeof SHAPES;
/** A drawn shape, or the path of a picture. */
export type Shape = ShapeId | `/${string}`;

export const isPicture = (shape: Shape): shape is `/${string}` => shape.startsWith("/");

/** Same layout as `sampleDots`, except a negative strength marks a dot in the accent colour. */
export function drawShape(id: ShapeId, count: number): Float32Array {
  const marks: Mark[] = SHAPES[id]();
  const random = mulberry32(5);
  const sum = marks.reduce((a, m) => a + m.weight, 0);
  const out = new Float32Array(count * 3);
  let n = 0;
  let reached = 0;
  marks.forEach((m, i) => {
    reached += m.weight;
    const until = i === marks.length - 1 ? count : Math.round((reached / sum) * count);
    for (; n < until; n++) {
      const [x, y] = m.at(random);
      const light = (m.light ?? 0.95) * (0.7 + random() * 0.3);
      out.set([x, y, m.accent ? -light : light], n * 3);
    }
  });
  return shuffleDots(out, random);
}
