/** Original, generic feeder container ship drawn in layers. Not a specific or owned vessel. */
import { BAYS, MOBILE_BAYS, MOBILE_ROWS, ROWS, slots } from '../../data/vesselSlots';
import type { VesselSlot } from '../../types';
import { P, face, pts } from '../../utils/iso';
import { Box, Cargo, type Tone } from '../ui/Iso';

export const WATER = -40;

export function layout(compact: boolean, bays = compact ? MOBILE_BAYS : BAYS, rows = compact ? MOBILE_ROWS : ROWS) {
  const l = compact ? 86 : 74, w = compact ? 42 : 28, gx = 10, gy = 4;
  const tier = compact ? 32 : 28;
  const beam = rows.length * (w + gy) + 28;
  const x0 = 126; // first bay starts clear of the superstructure
  const cargoEnd = x0 + bays.length * (l + gx);
  const len = cargoEnd + 34;
  const nose = len + 96;
  const at = (s: VesselSlot) => ({ x: x0 + bays.indexOf(s.bay) * (l + gx), y: 14 + rows.indexOf(s.row) * (w + gy) });
  const left = P(0, 0)[0] - 64, right = P(nose, beam / 2)[0] + 40;
  const top = P(len, 0)[1] - 70, bottom = P(0, beam, WATER)[1] + 66;
  const view: [number, number, number, number] = [left, top, right - left, bottom - top];
  const visible = slots
    .filter((s) => bays.includes(s.bay) && rows.includes(s.row))
    // painter's order: far containers first
    .sort((a, b) => (at(a).y - at(a).x) - (at(b).y - at(b).x));
  return { bays, rows, l, w, gx, gy, tier, beam, x0, cargoEnd, len, nose, at, view, visible };
}
export type Layout = ReturnType<typeof layout>;

const xy = (x: number, y: number, z = 0) => P(x, y, z).map((n) => n.toFixed(1)).join(' ');

export function Hull({ L, detail = true }: { L: Layout; detail?: boolean }) {
  const { len, beam, nose } = L, mid = beam / 2;
  const deck = `M${xy(0, 6)}Q${xy(0, 0)} ${xy(10, 0)}L${xy(len, 0)}Q${xy(len + 66, 0)} ${xy(nose, mid)}Q${xy(len + 66, beam)} ${xy(len, beam)}L${xy(10, beam)}Q${xy(0, beam)} ${xy(0, beam - 6)}Z`;
  const side = `M${xy(10, beam)}L${xy(len, beam)}Q${xy(len + 66, beam)} ${xy(nose, mid)}L${xy(nose - 26, mid, WATER)}Q${xy(len + 30, beam - 8, WATER)} ${xy(len - 40, beam - 9, WATER)}L${xy(22, beam - 9, WATER)}Z`;
  const stern = `M${xy(0, 6)}L${xy(0, beam - 6)}Q${xy(0, beam)} ${xy(10, beam)}L${xy(22, beam - 9, WATER)}L${xy(16, 10, WATER)}Z`;
  const boot = `M${xy(20, beam - 7.5, -31)}L${xy(len - 30, beam - 7.5, -31)}Q${xy(len + 36, beam - 6, -31)} ${xy(nose - 20, mid, -31)}L${xy(nose - 26, mid, WATER)}Q${xy(len + 30, beam - 8, WATER)} ${xy(len - 40, beam - 9, WATER)}L${xy(22, beam - 9, WATER)}Z`;
  const rail = (y: number) => (
    <g stroke="#e9edf0" strokeWidth=".8" fill="none">
      <polyline points={pts([10, y, 9], [len, y, 9])} />
      <path d={Array.from({ length: Math.floor((len - 10) / 17) + 1 }, (_, i) => `M${xy(10 + i * 17, y)}v-9`).join('')} />
    </g>
  );
  return (
    <g>
      <path d={stern} fill="#173356" />
      <path d={side} fill="url(#hull-side)" />
      <path d={side} fill="url(#hull-bow)" />
      <path d={side} fill="url(#waterline-stain)" />
      <path d={boot} fill="#6e2f27" />
      <polyline points={pts([22, beam - 9, WATER + 3], [len - 40, beam - 9, WATER + 3])} fill="none" stroke="#5c6b4a" strokeOpacity=".8" strokeWidth="2.4" />
      <polyline points={pts([22, beam - 8, -30], [len - 30, beam - 8, -30])} fill="none" stroke="#d9a45b" strokeWidth="2.2" />
      {detail && (
        <g fill="none" stroke="#fff" strokeOpacity=".09" strokeWidth=".8">
          <polyline points={pts([12, beam - 2, -10], [len, beam - 2, -10])} />
          <polyline points={pts([16, beam - 5, -21], [len - 6, beam - 5, -21])} />
          <path d={Array.from({ length: Math.floor(len / 58) }, (_, i) => `M${xy(46 + i * 58, beam - 1, -2)}L${xy(46 + i * 58, beam - 7, -30)}`).join('')} />
          {/* weathering below the scuppers */}
          <path d={[90, 204, 356, 470].filter((x) => x < len).map((x) => `M${xy(x, beam, -3)}l1.5 ${10 + (x % 9)}`).join('')} stroke="#a9835a" strokeOpacity=".3" strokeWidth="2" />
        </g>
      )}
      <g transform={face.side(34, beam - 3, -7)}>
        <text y="12" fill="#f5efe3" fontSize="16" fontFamily="'Barlow Condensed'" fontWeight="700" letterSpacing="3">SKY BLISS</text>
      </g>
      {/* anchor and hawse pipe, draft marks */}
      <g transform={face.side(len - 4, beam - 4, -6)}>
        <circle cx="8" cy="5" r="3.4" fill="#06182d" />
        <path d="M8 7v9m-5-3q5 6 10 0" stroke="#79838d" strokeWidth="1.8" fill="none" />
        <path d={[0, 5, 10, 15, 20].map((y) => `M32 ${8 + y}h5`).join('')} stroke="#e9edf0" strokeWidth=".9" />
      </g>
      <path d={deck} fill="#8f8a80" stroke="#17212b" strokeWidth="1" />
      <path d={deck} fill="url(#sheen)" />
      <polygon points={pts([6, 8, 0], [len, 8, 0], [len, beam - 8, 0], [6, beam - 8, 0])} fill="#6f757a" opacity=".55" />
      {detail && rail(2)}
      {/* mooring bollards along both sheer strakes */}
      {detail && [30, len * 0.5, len - 12].flatMap((x) => [4, beam - 6].map((y) => <Box key={`${x}-${y}`} x={x} y={y} l={7} w={3} h={5} tone="weathered" />))}
    </g>
  );
}

/** Hatch covers and lashing bridges under and between the container bays. */
export function DeckFittings({ L }: { L: Layout }) {
  return (
    <g>
      {L.bays.map((bay, i) => {
        const x = L.x0 + i * (L.l + L.gx);
        return (
          <g key={bay}>
            <Box x={x - 2} y={11} l={L.l + 4} w={L.beam - 22} h={3} tone="weathered" />
            <g stroke="#3f4952" strokeWidth="2" fill="none">
              <path d={[6, L.beam - 6].map((y) => `M${xy(x - 5, y)}v-${L.tier + 8}`).join('')} />
              <polyline points={pts([x - 5, 6, L.tier + 8], [x - 5, L.beam - 6, L.tier + 8])} stroke="#79838d" />
              <path d={`M${xy(x - 5, L.beam - 6, L.tier + 8)}L${xy(x + 8, L.beam - 9, 2)}`} strokeWidth=".8" />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** Near-side fittings, drawn after the cargo. */
export function Foreground({ L }: { L: Layout }) {
  const { len, beam, nose } = L, mid = beam / 2;
  const posts = Array.from({ length: Math.floor((len - 10) / 17) + 1 }, (_, i) => `M${xy(10 + i * 17, beam - 2)}v-9`).join('');
  return (
    <g pointerEvents="none">
      <path d={posts} stroke="#e9edf0" strokeWidth=".8" />
      <polyline points={pts([10, beam - 2, 9], [len, beam - 2, 9])} fill="none" stroke="#e9edf0" strokeWidth=".9" />
      {/* forecastle: breakwater, winches, foremast */}
      <polyline points={pts([len + 14, 14, 9], [len + 30, mid, 9], [len + 14, beam - 14, 9])} fill="none" stroke="#e9edf0" strokeWidth="2.5" />
      <Box x={len + 56} y={mid - 22} l={12} w={14} h={7} tone="weathered" />
      <Box x={len + 56} y={mid + 8} l={12} w={14} h={7} tone="weathered" />
      <path d={`M${xy(nose - 30, mid)}v-58`} stroke="#dfe4e8" strokeWidth="2.4" />
      <path d={`M${xy(nose - 30, mid, 44)}h-9m9 0h9`} stroke="#dfe4e8" strokeWidth="1.4" />
      <circle cx={P(nose - 30, mid, 60)[0]} cy={P(nose - 30, mid, 60)[1]} r="2.4" fill="#fff7d6" />
    </g>
  );
}

const windows = (len: number, y = 4, h = 5.5) => (
  <g stroke="none">
    {Array.from({ length: Math.floor((len - 6) / 8) }, (_, i) => <rect key={i} x={5 + i * 8} y={y} width="5" height={h} fill="#132c42" />)}
    <path d={`M0 ${y + h + 3}h${len}`} stroke="#8995a1" strokeWidth=".7" />
  </g>
);

/** Accommodation block, navigation bridge, funnel and antennas. Kept low enough never to hide a slot. */
export function Superstructure({ L, detail = true }: { L: Layout; detail?: boolean }) {
  const { beam } = L, mid = beam / 2;
  const w = beam - 40;
  const radar = P(46, mid, 112);
  return (
    <g pointerEvents="none">
      {/* funnel, on the far quarter */}
      <Box x={10} y={16} l={22} w={24} h={76} tone="navy" />
      <Box x={10} y={16} z={76} l={22} w={24} h={9} tone="mustard" />
      <Box x={10} y={16} z={85} l={22} w={24} h={8} tone="weathered" />
      <path d={`M${xy(17, 22, 93)}v-9M${xy(25, 32, 93)}v-7`} stroke="#17212b" strokeWidth="4" />
      {[0, 1, 2].map((i) => (
        <Box key={i} x={36} y={20} z={i * 17} l={34} w={w} h={17} tone="white" side={windows(34)} end={detail ? windows(w) : undefined} />
      ))}
      <Box x={33} y={17} z={51} l={40} w={w + 6} h={2} tone="steel" />
      <Box x={38} y={22} z={53} l={30} w={w - 4} h={15} tone="white" side={windows(30, 3, 7)} end={windows(w - 4, 3, 7)} />
      {/* navigation bridge with wings to the ship's sides */}
      <Box x={40} y={4} z={68} l={26} w={beam - 8} h={3} tone="steel" />
      <Box x={42} y={18} z={71} l={24} w={beam - 36} h={14} tone="white" side={windows(24, 2.5, 7)} end={windows(beam - 36, 2.5, 7)} />
      <Box x={40} y={16} z={85} l={28} w={beam - 32} h={2.5} tone="grey" />
      {/* mast, radar, antennas */}
      <path d={`M${xy(46, mid, 87)}L${xy(46, mid, 120)}M${xy(46, mid - 14, 102)}L${xy(46, mid + 14, 102)}`} stroke="#c3cad0" strokeWidth="2.2" />
      <path d={`M${xy(44, 22, 87)}v-24M${xy(60, beam - 24, 87)}v-18`} stroke="#c3cad0" strokeWidth="1" />
      <g transform={`translate(${radar[0]} ${radar[1]}) scale(1 .5)`}>
        <g className="radar"><rect x="-13" y="-2" width="26" height="4" rx="2" fill="#e9edf0" stroke="#56616b" strokeWidth=".6" /></g>
      </g>
      <circle cx={P(46, mid, 121)[0]} cy={P(46, mid, 121)[1]} r="2" fill="#fff7d6" />
      {/* satellite dome, whip antennas, lifeboat davits and raft canisters */}
      {detail && (
        <g>
          <ellipse cx={P(58, 24, 93)[0]} cy={P(58, 24, 93)[1]} rx="6" ry="6.5" fill="#fbfbf9" stroke="#8995a1" />
          <path d={`M${xy(50, beam - 20, 87)}v-30M${xy(54, beam - 22, 87)}v-22`} stroke="#c3cad0" strokeWidth=".7" />
          <path d={`M${xy(70, beam - 17, 2)}v-20q0-6 6-5M${xy(100, beam - 17, 2)}v-20q0-6 -6-5`} fill="none" stroke="#e9edf0" strokeWidth="1.6" />
          {[108, 122].map((x) => <g key={x} transform={face.side(x, beam - 14, 10)}><rect width="11" height="7" rx="3.5" fill="#e9edf0" stroke="#56616b" strokeWidth=".7" /><path d="M4 0v7m3-7v7" stroke="#56616b" strokeWidth=".6" /></g>)}
        </g>
      )}
      {/* navigation side lights: green to starboard, red to port */}
      <circle cx={P(66, beam - 4, 76)[0]} cy={P(66, beam - 4, 76)[1]} r="2.6" fill="#3f9d6e" />
      <circle cx={P(66, 4, 76)[0]} cy={P(66, 4, 76)[1]} r="2.6" fill="#b74646" />
      {detail && (
        <g transform={face.side(72, beam - 16, 14)}>
          <rect width="26" height="10" rx="5" fill="#d9a45b" stroke="#8a5d1f" /><path d="M2 10v4m22-4v4" stroke="#56616b" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );
}

/** Calm water around the hull: depth gradient, reflection, ripples, waterline foam and bow wave. */
export function Water({ L, lite }: { L: Layout; lite?: boolean }) {
  const { len, beam, nose } = L, mid = beam / 2;
  const c = P(len / 2, mid + 20, WATER);
  const ripples = (layer: number) => Array.from({ length: lite ? 9 : 17 }, (_, i) => {
    const n = i * 3 + layer;
    const x = ((n * 137) % (len + 190)) - 80, y = ((n * 89) % (beam + 150)) - 40;
    const s = 12 + ((n * 7) % 24);
    return `M${xy(x, y, WATER)}q${s * 0.45} ${-s * 0.36} ${s} ${-s * 0.5}`;
  }).join('');
  return (
    <g className="water" aria-hidden="true">
      <ellipse cx={c[0]} cy={c[1]} rx={(len + beam) * 0.56} ry={beam * 0.95} fill="url(#sea-pool)" transform={`rotate(-30 ${c[0]} ${c[1]})`} />
      {!lite && <ellipse cx={c[0]} cy={c[1]} rx={(len + beam) * 0.56} ry={beam * 0.95} fill="url(#sea-surface)" mask="url(#sea-fade)" opacity=".5" transform={`rotate(-30 ${c[0]} ${c[1]})`} />}
      <polygon points={pts([22, beam - 9, WATER], [len - 40, beam - 9, WATER], [nose - 26, mid, WATER], [len - 30, beam - 6, WATER - 34], [26, beam - 6, WATER - 34])} fill="url(#reflection)" />
      <g fill="none" stroke="#eaf3f5" strokeLinecap="round">
        {(lite ? [0, 1] : [0, 1, 2]).map((i) => <path key={i} className={`ripple r${i}`} d={ripples(i)} strokeWidth={1.4 - i * 0.3} strokeOpacity={0.75 - i * 0.18} />)}
      </g>
    </g>
  );
}

export function Foam({ L }: { L: Layout }) {
  const { len, beam, nose } = L, mid = beam / 2;
  return (
    <g className="wake-lines" fill="none" stroke="#f3f7f8" strokeLinecap="round" pointerEvents="none" aria-hidden="true">
      <path className="foam" d={`M${xy(16, beam - 8, WATER)}L${xy(len - 40, beam - 9, WATER)}Q${xy(len + 30, beam - 8, WATER)} ${xy(nose - 24, mid, WATER)}`} strokeWidth="3" strokeDasharray="14 5 3 6" />
      <path className="foam" d={`M${xy(nose - 24, mid, WATER)}Q${xy(len + 30, beam + 16, WATER)} ${xy(len - 90, beam + 36, WATER)}`} strokeWidth="2" strokeDasharray="26 8" opacity=".7" />
      <path className="foam" d={`M${xy(16, beam - 8, WATER)}L${xy(-60, beam + 4, WATER)}M${xy(14, 12, WATER)}L${xy(-70, 4, WATER)}`} strokeWidth="2.4" strokeDasharray="16 9" opacity=".8" />
    </g>
  );
}

const loaded: Tone[] = ['navy', 'mustard', 'slate', 'weathered', 'navy', 'grey', 'ocean'];

/** A complete, fully laden ship for scenes that are not interactive. */
export function ShipModel({ compact = false, lite = true }: { compact?: boolean; lite?: boolean }) {
  const L = layout(compact);
  return (
    <g>
      <Hull L={L} detail={!lite} />
      <DeckFittings L={L} />
      {[0, 1].map((t) => L.visible.map((s, i) => (
        <Cargo key={`${t}${s.id}`} {...L.at(s)} z={3 + t * L.tier} l={L.l} w={L.w} h={L.tier} tone={loaded[(i * (t + 3) + t) % loaded.length]} lite={lite || t === 0} />
      )))}
      <Foreground L={L} />
      <Superstructure L={L} detail={!lite} />
    </g>
  );
}
