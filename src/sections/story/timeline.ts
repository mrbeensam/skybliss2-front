/** The whole journey as pure functions of one number t (-1 to 9, one unit per chapter). */
import { layout } from '../../components/vessel/VesselArt';

export const deck = layout(false);
export const SHIP_SCALE = 98 / deck.l;                 // ship slot = the container on the truck
const slotX = SHIP_SCALE * (deck.x0 + 3 * (deck.l + deck.gx));
const slotY = SHIP_SCALE * (14 + 3 * (deck.w + deck.gy));
export const SHIP_Y = 170;
const ON_SHIP = { y: SHIP_Y + slotY + 3, z: SHIP_SCALE * (3 + 2 * deck.tier) };
const FACTORY = 2100, ORIGIN = 3500, DEST = 5900;

type Keys = [number, number][];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** 0→1 between a and b with weight: slow start, slow stop. */
export const ease = (t: number, a: number, b: number) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export function key(t: number, k: Keys) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease(t, k[i - 1][0], k[i][0]);
  }
  return k[k.length - 1][1];
}

// waits at the factory to be loaded, stops at the port gate, then pulls under the crane
const truckKeys: Keys = [[1.95, 1500], [2.2, FACTORY], [2.72, FACTORY], [3.35, 2870], [3.55, 2870], [4, ORIGIN]];
const truckDest: Keys = [[7.8, DEST], [8.14, 6700], [8.78, 6700], [9, 6960]];
export const truckX = (t: number) => (t < 6.4 ? key(t, truckKeys) : key(t, truckDest));
export const shipX = (t: number) => key(t, [[4.95, ORIGIN + 6 - slotX], [6.9, DEST + 6 - slotX]]);

/** Pendulum settle after the trolley stops. */
const swing = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a));
  return Math.sin(u * Math.PI * 4) * (1 - u) * 6;
};

export function box(t: number) {
  // on the factory apron while it is stuffed, then lifted onto the trailer
  if (t < 2.65) return {
    x: FACTORY + 6 + swing(t, 2.45, 2.65), y: key(t, [[2.33, 0], [2.52, 54]]),
    z: key(t, [[2.2, 0], [2.33, 130], [2.52, 130], [2.65, 18]]),
  };
  if (t < 4.2) return { x: truckX(t) + 6, y: 54, z: 18 };
  if (t < 4.82) return {
    x: ORIGIN + 6 + swing(t, 4.4, 4.8), y: key(t, [[4.35, 54], [4.62, ON_SHIP.y]]),
    z: key(t, [[4.2, 18], [4.35, 185], [4.62, 185], [4.8, ON_SHIP.z]]),
  };
  if (t < 7.1) return { x: shipX(t) + slotX, ...ON_SHIP };
  if (t < 7.7) return {
    x: DEST + 6 + swing(t, 7.3, 7.7), y: key(t, [[7.25, ON_SHIP.y], [7.52, 54]]),
    z: key(t, [[7.1, ON_SHIP.z], [7.25, 185], [7.52, 185], [7.68, 18]]),
  };
  return { x: truckX(t) + 6, y: 54, z: 18 };
}

/** Spreader position for each crane: on the box while carrying it, otherwise lifted clear. */
export function spreader(t: number, crane: 'depot' | 'origin' | 'dest') {
  const [down, grab, drop, up, high] = crane === 'depot' ? [2.05, 2.2, 2.65, 2.78, 130] : crane === 'origin' ? [4.05, 4.2, 4.8, 4.9, 185] : [6.98, 7.1, 7.68, 7.8, 185];
  const b = box(Math.min(Math.max(t, grab), drop));
  const clear = high + 14;
  const top = t < grab ? key(t, [[down, clear + 34], [grab, b.z + 34]]) : t > drop ? key(t, [[drop, b.z + 34], [up, clear + 34]]) : b.z + 34;
  return { x: b.x, y: b.y, z: top };
}

export const doorAngle = (t: number) => (Math.PI * 0.62) * Math.max(
  ease(t, 1.18, 1.3) - ease(t, 1.78, 1.9), ease(t, 8.16, 8.27) - ease(t, 8.68, 8.76));

/** Forklift shuttling three pallets in (stuffing, on the ground) or out (delivery, up a ramp). */
export function forklift(t: number) {
  const loading = t < 6;
  const [a, b] = loading ? [1.34, 1.74] : [8.3, 8.66];
  const u = clamp((t - a) / (b - a)) * 3;
  const trip = Math.min(2, Math.floor(u)), f = u >= 3 ? 1 : u - trip;
  const reach = f < 0.5 ? ease(f, 0, 0.45) : 1 - ease(f, 0.55, 1);
  const base = loading ? FACTORY : 6700;
  const x = base - 150 + reach * 128;
  const carrying = t > a && t < b && (loading ? f < 0.5 : f >= 0.5);
  const inside = loading ? trip + (f >= 0.5 ? 1 : 0) : 3 - trip - (f >= 0.5 ? 1 : 0);
  return {
    x, y: loading ? 2 : 56, z: loading ? 0 : 18 * clamp((x + 34 - (base - 76)) / 68), carrying,
    inside: t <= a ? (loading ? 0 : 3) : t >= b ? (loading ? 3 : 0) : inside,
    show: loading ? t > 1.2 && t < 1.86 : t > 8.1 && t < 8.74,
  };
}

/** 0 alongside a port, 1 in open water with no land in sight. */
export const openSea = (t: number) => ease(t, 5.04, 5.34) - ease(t, 6.5, 6.8);

/** How much of the route chart is showing, and how far along the voyage it is. */
export const chart = (t: number) => ({ show: ease(t, 5.94, 6.16) - ease(t, 6.86, 7.06), sailed: ease(t, 6.1, 6.82) });

/** Camera: focus point in the world and zoom. It rides with the truck between factory and quay. */
export function camera(t: number) {
  const road = t > 2.72 && t < 4;
  return {
    x: -250 * openSea(t) + (road ? truckX(t) + 70 : key(t, [[-0.25, 40], [0.15, 740], [0.75, 740], [1.15, 2060], [1.95, 2060], [2.3, 2170], [2.72, 2170], [4, ORIGIN + 70],
      [4.9, ORIGIN + 70], [6.9, 5970], [7.8, 5970], [8.14, 6730], [8.78, 6730], [9, 6850]])),
    y: key(t, [[3.8, 30], [4.15, 140], [4.9, 170], [5.4, 280], [6.5, 280], [7.05, 170], [7.8, 150], [8.14, 30]]),
    zoom: key(t, [[0.75, 1], [1.15, 1.1], [1.95, 1.1], [2.25, 0.92], [2.72, 0.92], [3.1, 1], [3.8, 1], [4.15, 0.62], [4.9, 0.62],
      [5.3, 0.46], [6.5, 0.46], [7.05, 0.62], [7.8, 0.64], [8.14, 1]]),
  };
}
