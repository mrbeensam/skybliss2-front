/** Scenery and machines, drawn with the same light and projection as the rest of the site. */
import type { CSSProperties, ReactNode } from 'react';
import { Box, Cargo, type Tone } from '../../components/ui/Iso';
import { face, P, pts } from '../../utils/iso';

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
      {sign !== "SHIPPER" && <Box x={x + 20} y={-70} z={110} l={30} w={22} h={10} tone="steel" />}
      {sign && <Box x={x + 20} y={-10} z={0} l={90} w={4} h={24} tone="navy" side={<text x="45" y="16" textAnchor="middle" className="sign">{sign}</text>} />}
    </g>
  );
}

/** Works with a saw-tooth roof, smoking stacks and a packing conveyor feeding the loading apron. */
export function Factory({ x }: { x: number }) {
  return (
    <g>
      {shadow(x, -150, 250, 100)}
      {[30, 74].map((d) => (
        <g key={d}>
          <Box x={x + d} y={-146} l={16} w={16} h={150} tone="weathered" />
          <Box x={x + d - 1} y={-147} z={150} l={18} w={18} h={8} tone="mustard" />
          {[0, 1, 2].map((i) => <circle key={i} className="smoke" style={{ animationDelay: `${i * 1.3 + d / 60}s` }} cx={P(x + d + 8, -138, 166)[0]} cy={P(x + d + 8, -138, 166)[1]} r="9" fill="#eef1f2" />)}
        </g>
      ))}
      <Box x={x} y={-150} l={250} w={100} h={74} tone="cream" ribs={1}
        side={<g>
          <rect x="24" y="22" width="56" height="52" fill="#17212b" />
          {[104, 134, 164, 194, 224].map((d) => <rect key={d} x={d} y="18" width="20" height="18" fill="#9fc0cf" stroke="#3f4952" />)}
          <text x="163" y="58" textAnchor="middle" className="art-note">WORKS</text>
        </g>} />
      {[0, 1, 2, 3].map((i) => {
        const a = x + i * 62.5;
        return (
          <g key={i} stroke="#06182d" strokeOpacity=".35" strokeWidth=".6">
            <polygon points={pts([a, -150, 74], [a + 62.5, -150, 74], [a + 62.5, -50, 74], [a, -50, 74])} fill="#747f89" />
            <polygon points={pts([a, -150, 74], [a + 62.5, -150, 104], [a + 62.5, -50, 104], [a, -50, 74])} fill="#8f9aa4" />
            <polygon points={pts([a + 62.5, -150, 104], [a + 62.5, -50, 104], [a + 62.5, -50, 74], [a + 62.5, -150, 74])} fill="#9fc0cf" />
            <polygon points={pts([a, -50, 74], [a + 62.5, -50, 104], [a + 62.5, -50, 74])} fill="#d8cdb8" />
          </g>
        );
      })}
      {/* cartons riding the conveyor out of the door */}
      <Box x={x + 34} y={-50} z={10} l={26} w={34} h={4} tone="steel" />
      {[0, 1, 2].map((i) => <g key={i} className="carton" style={{ animationDelay: `${-i * 0.8}s` }}><Box x={x + 41} y={-46} z={14} l={12} w={10} h={10} tone="mustard" /></g>)}
    </g>
  );
}

/** Enclosed rigid delivery truck with a rear roller shutter. */
export function DeliveryTruck() {
  return (
    <g>
      {shadow(0, 16, 126, 34)}
      <g data-id="van-body">
      <Box x={2} y={16} z={12} l={125} w={34} h={4} tone="navy" />
      <Box x={4} y={17} z={16} l={94} w={32} h={2} tone="weathered" />
      <Box x={101} y={17} z={16} l={29} w={32} h={31} tone="mustard"
        side={<g><path d="M3 3h20l3 10H3z" fill="#8db2c1"/><path d="M4 16v12h18" fill="none" stroke="#8c672e"/></g>} />
      <g data-id="van-shell">
        <Box x={4} y={17} z={18} l={94} w={32} h={38} tone="white"
          side={<g><rect x="2" y="25" width="90" height="4" fill="#ba914e"/><text x="9" y="18" fontSize="9" fill="#173356">SKY BLISS</text></g>}
          end={<rect x="1" y="1" width="30" height="36" fill="#242d33"/>}/>
      </g>
      <g transform={face.end(3.8, 18, 55)}>
        <g data-id="shutter"><rect width="30" height="36" fill="#a9b3b8"/>
          <path d="M0 5h30M0 11h30M0 17h30M0 23h30M0 29h30M0 35h30" stroke="#56616b" strokeWidth=".85"/></g>
      </g>
      </g>
      {[20, 80, 116].map(x => <g key={x} transform={face.side(x, 50, 9)}>
        <circle r="9" fill="#17212b"/><g className="delivery-wheel"><circle r="5" fill="#aab2b9"/><path d="M-4 0h8M0-4v8" stroke="#56616b"/></g>
      </g>)}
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
        {/* apex frame, forestay cables to the boom tip, and sheaves */}
        <path d={`M${P(x + 12, far, h + 35)}L${P(x + 50, far, h + 68)}L${P(x + 88, far, h + 35)}`} fill="none" stroke="#1d4270" strokeWidth="4" />
        <path d={`M${P(x + 12, reach - 8, h + 11)}L${P(x + 50, far, h + 68)}L${P(x + 86, reach - 8, h + 11)}`} fill="none" stroke="#3f4952" strokeWidth="1.3" />
        {[[x + 50, far, h + 68], [x + 12, reach - 8, h + 11], [x + 86, reach - 8, h + 11]].map(([a, b, c]) => <circle key={a} cx={P(a, b, c)[0]} cy={P(a, b, c)[1]} r="3.4" fill="#aab2b9" stroke="#17212b" />)}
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

export function Forklift({ tines }: { tines: string }) {
  const wheel = (a: number) => <ellipse key={a} cx={P(a, 24, 6)[0]} cy={P(a, 24, 6)[1]} rx="6" ry="7" fill="#141a20" />;
  return (
    <g>
      <Box x={0} y={2} z={6} l={30} w={22} h={14} tone="mustard" />
      <path d={`M${P(5, 22, 20)}V${P(5, 22, 46)[1]}L${P(24, 22, 46)}V${P(24, 22, 20)[1]}`} fill="none" stroke="#17212b" strokeWidth="2" />
      <path d={`M${P(31, 22, 4)}V${P(31, 22, 44)[1]}M${P(31, 6, 4)}V${P(31, 6, 44)[1]}`} stroke="#3f4952" strokeWidth="3" />
      <path data-id={tines} d={`M${P(31, 20, 0)}L${P(92, 20, 0)}M${P(31, 7, 0)}L${P(92, 7, 0)}`} stroke="#56616b" strokeWidth="2.5" />
      {[5, 26].map(wheel)}

    </g>
  );
}
