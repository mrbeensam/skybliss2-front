/** The whole journey as pure functions of one number t (0 to 9, one unit per chapter). */
import { layout } from '../../components/vessel/VesselArt';

export const deck = layout(false);
export const SHIP_SCALE = 98 / deck.l;                 // ship slot = the container on the truck
type Berth = { x: number; y: number };
export const SHIP_Y = 170;
const deckHeight = SHIP_SCALE * (3 + 2 * deck.tier);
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
const truckKeys: Keys = [[1.50, 1470], [1.90, FACTORY], [2.50, FACTORY], [3.35, 2800], [3.55, 2800], [4, ORIGIN], [4.90, ORIGIN], [5.42, 4330]];
const truckDest: Keys = [[7.8, DEST], [8.14, 6700], [8.78, 6700], [9, 6960]];
export const truckX = (t: number) => (t < 6.4 ? key(t, truckKeys) : key(t, truckDest));
export const pickupX = (t: number) => key(t, [[0, 1710], [0.23, 1560], [0.72, 1560], [1.04, 1930], [1.46, 1930], [1.97, 2600]]);
export const pickupDoor = (t: number) => ease(t, 0.23, 0.31) - ease(t, 0.60, 0.70) + ease(t, 1.04, 1.10) - ease(t, 1.39, 1.46);
export const truckLane = (x: number) => 13 * Math.sin(Math.PI * clamp((x - 2260) / 610)) ** 2;
export const laneHeading = (x: number) => Math.atan2(truckLane(x + 1) - truckLane(x - 1), 2);

// Package positions are the pallet's rear corner. The same load is carried through
// the receiving bay, put down for consolidation, then raised to the chassis floor.
export function packagePallet(t: number) {
  if (t <= 1.12) return {
    x: t < 0.31 ? 1484 : pickupX(t) - 76 + 82 * ease(t, 0.31, 0.60),
    y: 20, z: 18,
  };
  return {
    x: key(t, [[1.12, 1936], [1.38, 1855], [1.85, 1855], [2.10, 2020], [2.28, FACTORY + 9]]),
    y: key(t, [[1.32, 20], [1.52, -25], [1.83, -25], [2.06, 55]]),
    z: key(t, [[1.32, 18], [1.52, 3], [1.83, 3], [2.06, 20]]),
  };
}
export function warehouseLift(t: number) {
  const p = packagePallet(Math.max(t, 1.12));
  const approach = 80 * (1 - ease(t, 1.04, 1.12));
  const retreat = 110 * ease(t, 2.28, 2.39);
  return { x: p.x - 34 - approach - retreat, y: p.y + 1, lift: p.z };
}
export const shipX = (t: number, berth: Berth) => key(t, [[4.95, ORIGIN + 6 - berth.x * SHIP_SCALE], [6.9, DEST + 6 - berth.x * SHIP_SCALE]]);

/** Pendulum settle after the trolley stops. */
const swing = (t: number, a: number, b: number) => {
  const u = clamp((t - a) / (b - a));
  return Math.sin(u * Math.PI * 4) * (1 - u) * 6;
};

export function box(t: number, berth: Berth) {
  const stowed = { y: SHIP_Y + berth.y * SHIP_SCALE + (deck.w * SHIP_SCALE - 30) / 2, z: deckHeight };
  if (t < 4.2) return { x: truckX(t) + 6, y: 54 + truckLane(truckX(t)), z: 18 };
  if (t < 4.82) return {
    x: ORIGIN + 6 + swing(t, 4.4, 4.8), y: key(t, [[4.35, 54], [4.62, stowed.y]]),
    z: key(t, [[4.2, 18], [4.35, 185], [4.62, 185], [4.8, stowed.z]]),
  };
  if (t < 7.1) return { x: shipX(t, berth) + berth.x * SHIP_SCALE, ...stowed };
  if (t < 7.7) return {
    x: DEST + 6 + swing(t, 7.3, 7.7), y: key(t, [[7.25, stowed.y], [7.52, 54]]),
    z: key(t, [[7.1, stowed.z], [7.25, 185], [7.52, 185], [7.68, 18]]),
  };
  return { x: truckX(t) + 6, y: 54, z: 18 };
}

/** Spreader position for each crane: on the box while carrying it, otherwise lifted clear. */
export function spreader(t: number, crane: 'origin' | 'dest', berth: Berth) {
  const [down, grab, drop, up, high] = crane === 'origin' ? [4.05, 4.2, 4.8, 4.9, 185] : [6.98, 7.1, 7.68, 7.8, 185];
  const b = box(Math.min(Math.max(t, grab), drop), berth);
  const clear = high + 14;
  const top = t < grab ? key(t, [[down, clear + 34], [grab, b.z + 34]]) : t > drop ? key(t, [[drop, b.z + 34], [up, clear + 34]]) : b.z + 34;
  return { x: b.x, y: b.y, z: top };
}

export const doorAngle = (t: number) => (Math.PI * 0.62) * Math.max(
  ease(t, 1.90, 2.00) - ease(t, 2.39, 2.48), ease(t, 8.16, 8.27) - ease(t, 8.68, 8.76));

/** The destination forklift retrieves the very same pallet after the seal is removed. */
export function deliveredPallet(t: number) {
  return {
    x: key(t, [[8.40, 6709], [8.60, 6595]]),
    y: key(t, [[8.55, 55], [8.72, 17]]),
    z: key(t, [[8.60, 20], [8.72, 2]]),
  };
}

/** 0 alongside a port, 1 in open water with no land in sight. */
export const openSea = (t: number) => ease(t, 5.04, 5.34) - ease(t, 6.5, 6.8);

/** How much of the route chart is showing, and how far along the voyage it is. */
export const chart = (t: number) => ({ show: ease(t, 5.94, 6.16) - ease(t, 6.86, 7.06), sailed: ease(t, 6.1, 6.82) });

/** Camera: focus point in the world and zoom. It rides with the truck between factory and quay. */
export function camera(t: number, berth: Berth) {
  const road = t > 2.5 && t < 4;
  return {
    x: (deck.nose / 2 - berth.x) * SHIP_SCALE * openSea(t) + (road ? truckX(t) + 70 : key(t, [[0, 1560], [0.72, 1620], [1.04, 1950], [1.38, 1900], [1.53, 1890], [1.83, 1970], [2.12, 2080], [2.5, 2170], [4, ORIGIN + 70],
      [4.9, ORIGIN + 70], [6.9, 5970], [7.8, 5970], [8.14, 6730], [8.78, 6730], [9, 6850]])),
    y: key(t, [[3.8, 30], [4.15, 140], [4.9, 170], [5.4, 280], [6.5, 280], [7.05, 170], [7.8, 150], [8.14, 30]]),
    zoom: key(t, [[0.75, 1], [1.15, 1.1], [1.95, 1.1], [2.25, 0.92], [2.72, 0.92], [3.1, 1], [3.8, 1], [4.15, 0.62], [4.9, 0.62],
      [5.3, 0.42], [6.5, 0.42], [7.05, 0.62], [7.8, 0.64], [8.14, 1]]),
  };
}
