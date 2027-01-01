/*
 * The framing of the container shot, kept free of three.js so the page can line up callouts and the
 * photo reveal with the render before it has loaded. Measured from the reference film: seen from about
 * eight degrees below with a long lens, turned 43 degrees.
 */
export const BODY = { L: 5.6, H: 2.59, W: 2.44 };
export const YAW = 43;
export const PITCH = (8.3 * Math.PI) / 180;
export const DIST = 27.5;

/** What the timeline animates. Distances are fractions of the stage height, angles are degrees. */
export type Pose = { x: number; y: number; zoom: number; yaw: number; pitch: number; roll: number; swing: number; light: number };
export const REST: Pose = { x: 0, y: 0, zoom: 1, yaw: 0, pitch: 0, roll: 0, swing: 0, light: 0 };

export type Frame = { w: number; h: number; box: number };
type Point = [number, number];

/** Centre of the container on the stage, in pixels. */
export const centre = ({ w, h }: Frame): Point => [w / 2, h * 0.53];

// The visible outline, clockwise from the far top-left corner.
const OUTLINE = [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [1, -1, -1], [-1, -1, -1], [-1, -1, 1]];

function unit([a, b, c]: number[], yaw: number): Point {
  const t = (yaw * Math.PI) / 180, x = (a * BODY.L) / 2, y = (b * BODY.H) / 2, z = (c * BODY.W) / 2;
  const X = x * Math.cos(t) - z * Math.sin(t), Z = x * Math.sin(t) + z * Math.cos(t);
  const k = DIST / (DIST - (Z * Math.cos(PITCH) - y * Math.sin(PITCH)));
  return [X * k, -(y * Math.cos(PITCH) + Z * Math.sin(PITCH)) * k];
}

const xs = OUTLINE.map((c) => unit(c, YAW)[0]);
/** Width of the resting container in world units: the stage's --w always means this width. */
export const SPAN = Math.max(...xs) - Math.min(...xs);

/** Six outline corners in stage pixels. */
export function outline(f: Frame, zoom: number, yaw = YAW): Point[] {
  const [cx, cy] = centre(f), s = (f.box / SPAN) * zoom;
  return OUTLINE.map((c) => { const [x, y] = unit(c, yaw); return [cx + x * s, cy + y * s]; });
}

/** The long side's four corners in stage pixels, clockwise from top left: lets HTML sit on the steel. */
export function face(f: Frame, pose: Pose): Point[] {
  const [cx, cy] = centre(f), s = (f.box / SPAN) * pose.zoom;
  return [[-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1]].map((c) => { const [x, y] = unit(c, YAW + pose.yaw); return [cx + pose.x * f.w + x * s, cy + pose.y * f.h + y * s]; });
}

/** CSS matrix3d that maps a w by h box onto four corners. */
export function project3d(w: number, h: number, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: Point[]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((v) => v.toFixed(8)).join()})`;
}

/** Scales an outline about its centre until it covers the whole stage. */
export function cover(points: Point[], { w, h }: { w: number; h: number }): Point[] {
  const mx = points.reduce((a, q) => a + q[0], 0) / 6, my = points.reduce((a, q) => a + q[1], 0) / 6;
  const at = (k: number) => points.map(([x, y]): Point => [mx + (x - mx) * k, my + (y - my) * k]);
  const holds = (ps: Point[]) => [[0, 0], [w, 0], [w, h], [0, h]].every(([x, y]) =>
    ps.every((a, i) => { const b = ps[(i + 1) % 6]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; }));
  let k = 1;
  while (k < 30 && !holds(at(k))) k *= 1.08;
  return at(k);
}

export const polygon = (ps: Point[]) => `polygon(${ps.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`;
