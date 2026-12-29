/** Isometric projection shared by every illustration. x = ship length, y = beam (towards viewer), z = up. */
const C = 0.866, S = 0.5;
export const P = (x: number, y: number, z = 0): [number, number] => [(x + y) * C, (y - x) * S - z];
export const pts = (...p: [number, number, number][]) => p.map((v) => P(...v).map((n) => n.toFixed(1)).join(',')).join(' ');
const m = (a: number, b: number, c: number, d: number, o: [number, number]) =>
  `matrix(${a} ${b} ${c} ${d} ${o[0].toFixed(2)} ${o[1].toFixed(2)})`;
/** Flat local coordinates (u, v) mapped onto one visible face of a box. */
export const face = {
  side: (x: number, y: number, z: number) => m(C, -S, 0, 1, P(x, y, z)), // u along x, v downwards
  end: (x: number, y: number, z: number) => m(C, S, 0, 1, P(x, y, z)),   // u along y, v downwards
  top: (x: number, y: number, z: number) => m(C, -S, C, S, P(x, y, z)),  // u along x, v along y
};
