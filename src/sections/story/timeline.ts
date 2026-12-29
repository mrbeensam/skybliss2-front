/** The whole journey as pure functions of one number t (0 to 9, one unit per chapter). */
import { layout } from '../../components/vessel/VesselArt';

export const deck = layout(false);
export const SHIP_SCALE = 98 / deck.l;                 // ship slot = the container on the truck
const slotX = SHIP_SCALE * (deck.x0 + 3 * (deck.l + deck.gx));
const slotY = SHIP_SCALE * (14 + 3 * (deck.w + deck.gy));
export const SHIP_Y = 170;
const ON_SHIP = { y: SHIP_Y + slotY + 3, z: SHIP_SCALE * (3 + 2 * deck.tier) };
const ORIGIN = 3500, DEST = 5900;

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

const truckKeys: Keys = [[2.75, 1400], [3.15, 2100], [3.82, 2100], [4.15, 2800], [4.62, 2800], [5.12, ORIGIN]];
const truckDest: Keys = [[7.8, DEST], [8.14, 6700], [8.78, 6700], [9, 6960]];
export const truckX = (t: number) => (t < 6.4 ? key(t, truckKeys) : key(t, truckDest));
export const shipX = (t: number) => key(t, [[5.9, ORIGIN + 6 - slotX], [6.95, DEST + 6 - slotX]]);

/** Pendulum settle after the trolley stops. */
const swing = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a));
  return Math.sin(u * Math.PI * 4) * (1 - u) * 6;
};

export function box(t: number) {
  if (t < 2.65) return {
    x: 1406 + swing(t, 2.3, 2.65), y: key(t, [[2.3, -30], [2.48, 54]]),
    z: key(t, [[2.15, 68], [2.3, 130], [2.48, 130], [2.65, 18]]),
  };
  if (t < 5.2) return { x: truckX(t) + 6, y: 54, z: 18 };
  if (t < 5.82) return {
    x: ORIGIN + 6 + swing(t, 5.4, 5.8), y: key(t, [[5.35, 54], [5.62, ON_SHIP.y]]),
    z: key(t, [[5.2, 18], [5.35, 185], [5.62, 185], [5.8, ON_SHIP.z]]),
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
  const [down, grab, drop, up, high] = crane === 'depot' ? [2, 2.15, 2.65, 2.78, 130] : crane === 'origin' ? [5.05, 5.2, 5.8, 5.9, 185] : [6.98, 7.1, 7.68, 7.8, 185];
  const b = box(Math.min(Math.max(t, grab), drop));
  const clear = high + 14;
  const top = t < grab ? key(t, [[down, clear + 34], [grab, b.z + 34]]) : t > drop ? key(t, [[drop, b.z + 34], [up, clear + 34]]) : b.z + 34;
  return { x: b.x, y: b.y, z: top };
}

export const doorAngle = (t: number) => (Math.PI * 0.62) * Math.max(
  ease(t, 3.16, 3.28) - ease(t, 3.66, 3.76), ease(t, 8.16, 8.27) - ease(t, 8.68, 8.76));

/** Forklift shuttling three pallets in (stuffing) or out (delivery). */
export function forklift(t: number) {
  const loading = t < 6;
  const [a, b] = loading ? [3.3, 3.65] : [8.3, 8.66];
  const u = clamp((t - a) / (b - a)) * 3;
  const trip = Math.min(2, Math.floor(u)), f = u >= 3 ? 1 : u - trip;
  const reach = f < 0.5 ? ease(f, 0, 0.45) : 1 - ease(f, 0.55, 1);
  const base = loading ? 2100 : 6700;
  const x = base - 150 + reach * 128;
  const carrying = t > a && t < b && (loading ? f < 0.5 : f >= 0.5);
  const inside = loading ? trip + (f >= 0.5 ? 1 : 0) : 3 - trip - (f >= 0.5 ? 1 : 0);
  return {
    x, z: 18 * clamp((x + 34 - (base - 76)) / 68), carrying,
    inside: t <= a ? (loading ? 0 : 3) : t >= b ? (loading ? 3 : 0) : inside,
    show: loading ? t > 3.1 && t < 3.8 : t > 8.1 && t < 8.74,
  };
}

/** 0 alongside a port, 1 in open water with no land in sight. */
export const openSea = (t: number) => ease(t, 6.02, 6.26) - ease(t, 6.68, 6.92);

/** Camera: focus point in the world and zoom. */
export function camera(t: number) {
  return {
    x: -250 * openSea(t) + key(t, [[0.75, 40], [1.15, 740], [1.75, 740], [2.15, 1440], [2.75, 1440], [3.15, 2130], [3.82, 2130], [4.15, 2870],
      [4.62, 2870], [5.12, 3570], [5.9, 3570], [6.95, 5970], [7.8, 5970], [8.14, 6730], [8.78, 6730], [9, 6850]]),
    y: key(t, [[4.8, 30], [5.15, 140], [5.9, 170], [6.4, 280], [6.6, 280], [7.05, 170], [7.8, 150], [8.14, 30]]),
    zoom: key(t, [[4.8, 1], [5.15, 0.62], [5.9, 0.62], [6.3, 0.46], [6.65, 0.46], [7.05, 0.62], [7.8, 0.64], [8.14, 1]]),
  };
}
