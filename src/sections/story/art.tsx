/** Scenery and machines, drawn with the same light and projection as the rest of the site. */
import type { CSSProperties, ReactNode } from 'react';
import { Box, Cargo, type Tone } from '../../components/ui/Iso';
import { P, pts } from '../../utils/iso';

export type Extent = [x0: number, x1: number, y0: number, y1: number, z0: number, z1: number];

/** Screen rectangle that encloses a world-space volume. */
export function bounds([x0, x1, y0, y1, z0, z1]: Extent) {
  const left = P(x0, y0)[0], right = P(x1, y1)[0], top = P(x1, y0, z1)[1], bottom = P(x0, y1, z0)[1];
  return { left: left - 6, top: top - 6, width: right - left + 12, height: bottom - top + 12 };
}

/** One independently composited drawing. `at` is its home position, used to hide far-away scenery. */
export function Piece({ extent, k, layer, id, at, children }: { extent: Extent; k: number; layer: number; id?: string; at?: number; children: ReactNode }) {
  const b = bounds(extent);
  const style: CSSProperties = { left: b.left * k, top: b.top * k, width: b.width * k, height: b.height * k, zIndex: layer };
  return (
    <svg className="piece" data-id={id} data-at={at} viewBox={`${b.left} ${b.top} ${b.width} ${b.height}`} style={style} aria-hidden="true">{children}</svg>
  );
}

export const shadow = (x: number, y: number, l: number, w: number, o = 0.2) => (
  <polygon points={pts([x, y, 0], [x + l + 14, y + 4, 0], [x + l + 16, y + w + 16, 0], [x + 4, y + w + 8, 0])} fill="#06182d" opacity={o} />
);

const windows = (l: number, h: number) => (
  <g fill="#132c42" opacity=".85">
    {Array.from({ length: Math.floor((h - 14) / 16) }, (_, r) => Array.from({ length: Math.floor((l - 10) / 15) }, (_, c) => (
      <rect key={`${r}-${c}`} x={8 + c * 15} y={8 + r * 16} width="9" height="9" />
    )))}
  </g>
);

export function Office({ x, tone, sign }: { x: number; tone: Tone; sign?: string }) {
  return (
    <g>
      {shadow(x, -90, 130, 80)}
      <Box x={x} y={-90} l={130} w={80} h={104} tone={tone} side={windows(130, 104)} end={windows(80, 104)} />
      <Box x={x - 4} y={-94} z={104} l={138} w={88} h={6} tone="weathered" />
      <Box x={x + 20} y={-70} z={110} l={30} w={22} h={10} tone="steel" />
      {sign && <Box x={x + 20} y={-10} z={0} l={90} w={4} h={24} tone="navy" side={<text x="45" y="16" textAnchor="middle" className="sign">{sign}</text>} />}
    </g>
  );
}

export function Warehouse({ x }: { x: number }) {
  return (
    <g>
      {shadow(x, -120, 230, 110)}
      <Box x={x} y={-120} l={230} w={110} h={80} tone="cream" ribs={1}
        side={<g>{[20, 90, 160].map((d) => <g key={d}><rect x={d} y="30" width="46" height="50" fill="#3f4952" /><path d={`M${d} 38h46M${d} 46h46M${d} 54h46`} stroke="#56616b" /></g>)}</g>} />
      <Box x={x - 6} y={-126} z={80} l={242} w={122} h={8} tone="weathered" />
    </g>
  );
}

export function Stacks({ x }: { x: number }) {
  const tones: Tone[] = ['navy', 'slate', 'weathered', 'ocean', 'grey'];
  return (
    <g>
      {[-110, -68].map((y, r) => [-130, -28, 108].map((dx, c) => Array.from({ length: 1 + ((r + c) % 2) + 1 }, (_, h) => (
        <Cargo key={`${r}${c}${h}`} x={x + dx} y={y} z={h * 34} l={98} w={30} h={34} tone={tones[(r * 2 + c + h) % 5]} lite />
      ))))}
      {/* the two boxes the chosen one was resting on */}
      {[0, 34].map((z, i) => <Cargo key={z} x={x + 6} y={-30} z={z} l={98} w={30} h={34} tone={i ? 'slate' : 'weathered'} lite />)}
    </g>
  );
}

/** Portal crane, split into the parts behind the cargo, in front of it, and above it. */
export function crane(x: number, far: number, near: number, reach: number, h: number) {
  const leg = (y: number, stroke: string) => (
    <path d={[x - 34, x + 134].map((a) => `M${P(a, y, 0)}L${P(a, y, h)}`).join('') + `M${P(x - 34, y, h)}L${P(x + 134, y, h)}M${P(x - 34, y, 36)}L${P(x + 134, y, 36)}`} stroke={stroke} strokeWidth="7" fill="none" />
  );
  return {
    back: leg(far, '#163458'),
    front: <g>{leg(near, '#1d4270')}{[x - 34, x + 134].map((a) => <Box key={a} x={a - 9} y={near - 6} l={18} w={12} h={9} tone="weathered" />)}</g>,
    top: (
      <g>
        <Box x={x + 8} y={far - 16} z={h} l={9} w={reach - far + 16} h={11} tone="navy" />
        <Box x={x + 82} y={far - 16} z={h} l={9} w={reach - far + 16} h={11} tone="navy" />
        <Box x={x + 2} y={far - 22} z={h + 11} l={96} w={46} h={24} tone="mustard" />
      </g>
    ),
  };
}

export function Barrier({ x }: { x: number }) {
  return (
    <g>
      <Box x={x - 40} y={-4} l={46} w={34} h={46} tone="white" side={<rect x="8" y="8" width="30" height="18" fill="#9fc0cf" />} />
      <Box x={x - 46} y={-10} z={46} l={58} w={46} h={6} tone="navy" />
      <Box x={x - 3} y={34} l={8} w={8} h={24} tone="mustard" />
    </g>
  );
}

export function Forklift() {
  const wheel = (a: number) => <ellipse key={a} cx={P(a, 24, 6)[0]} cy={P(a, 24, 6)[1]} rx="6" ry="7" fill="#141a20" />;
  return (
    <g>
      <Box x={0} y={2} z={6} l={30} w={22} h={14} tone="mustard" />
      <path d={`M${P(5, 22, 20)}V${P(5, 22, 46)[1]}L${P(24, 22, 46)}V${P(24, 22, 20)[1]}`} fill="none" stroke="#17212b" strokeWidth="2" />
      <path d={`M${P(31, 22, 4)}V${P(31, 22, 44)[1]}M${P(31, 6, 4)}V${P(31, 6, 44)[1]}`} stroke="#3f4952" strokeWidth="3" />
      <path d={`M${P(31, 20, 5)}L${P(50, 20, 5)}M${P(31, 7, 5)}L${P(50, 7, 5)}`} stroke="#56616b" strokeWidth="2.5" />
      {[5, 26].map(wheel)}
      <g data-id="pallet">
        <Box x={33} y={3} z={7} l={18} w={20} h={4} tone="weathered" />
        <Box x={34} y={4} z={11} l={16} w={18} h={16} tone="cream" />
      </g>
    </g>
  );
}
