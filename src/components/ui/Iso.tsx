import type { ReactNode } from 'react';
import { face } from '../../utils/iso';

/**
 * One light source for the whole site: high, from the upper left.
 * So: roof brightest, rear end (faces left) lit, long side (faces right) in shade.
 */
export type Tone = 'navy' | 'mustard' | 'grey' | 'slate' | 'steel' | 'white' | 'cream' | 'weathered' | 'ocean';
export const tones: Record<Tone, [string, string, string]> = { // top, long side (shade), end (lit)
  navy: ['#27496f', '#0a2342', '#163458'],
  mustard: ['#ebc184', '#b98743', '#d9a45b'],
  grey: ['#e9edf0', '#a9b2ba', '#cdd3d8'],
  slate: ['#557089', '#2a3e51', '#3d566c'],
  steel: ['#9aa3ac', '#646e78', '#828c95'],
  weathered: ['#747f89', '#454f58', '#5d6872'],
  white: ['#fbfbf9', '#b9c1c8', '#e3e7ea'],
  cream: ['#fdf8ee', '#d8cdb8', '#eee5d2'],
  ocean: ['#2c5a74', '#122f42', '#1d4258'],
};

/** Shared gradients and textures. Mounted once; referenced by id from every illustration. */
export function Materials() {
  const stops = (list: [number, string, number?][]) => list.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />);
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {/* trapezoid corrugation: lit flank, flat, shaded flank */}
        <pattern id="corrugation" width="6" height="40" patternUnits="userSpaceOnUse">
          <rect x="0" width="1.4" height="40" fill="#fff" opacity=".16" />
          <rect x="3" width="1.8" height="40" fill="#000" opacity=".22" />
        </pattern>
        <linearGradient id="occlusion" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#fff', 0.12], [0.45, '#fff', 0], [1, '#000', 0.28]])}</linearGradient>
        <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">{stops([[0, '#fff', 0.2], [0.55, '#fff', 0], [1, '#000', 0.1]])}</linearGradient>
        <linearGradient id="hull-side" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#1b3b63'], [0.55, '#0a2342'], [1, '#111b28']])}</linearGradient>
        <linearGradient id="hull-bow" x1="0" y1="0" x2="1" y2="0">{stops([[0, '#fff', 0], [0.55, '#fff', 0.14], [1, '#000', 0.25]])}</linearGradient>
        <radialGradient id="sea-pool">{stops([[0, '#173c52', 0.72], [0.55, '#2f6079', 0.42], [1, '#5d8598', 0]])}</radialGradient>
        <radialGradient id="soft-shadow">{stops([[0, '#06182d', 0.45], [1, '#06182d', 0]])}</radialGradient>
        <linearGradient id="reflection" x1="0" y1="0" x2="0" y2="1">{stops([[0, '#06182d', 0.55], [1, '#06182d', 0]])}</linearGradient>
        <linearGradient id="foam-fade" x1="1" y1="0" x2="0" y2="0">{stops([[0, '#f3f7f8', 0.95], [0.4, '#dbe8ec', 0.55], [1, '#cfe0e6', 0]])}</linearGradient>
      </defs>
    </svg>
  );
}

interface BoxProps {
  x?: number; y?: number; z?: number; l: number; w: number; h: number;
  tone?: Tone; ribs?: number; side?: ReactNode; end?: ReactNode; top?: ReactNode;
}

/** A shaded box seen from above, with optional detail drawn in each face's own coordinates. */
export function Box({ x = 0, y = 0, z = 0, l, w, h, tone = 'navy', ribs, side, end, top }: BoxProps) {
  const [t, s, e] = tones[tone];
  return (
    <g stroke="#06182d" strokeOpacity=".3" strokeWidth=".5">
      <g transform={face.end(x, y, z + h)}>
        <rect width={w} height={h} fill={e} /><rect width={w} height={h} fill="url(#occlusion)" stroke="none" />{end}
      </g>
      <g transform={face.side(x, y + w, z + h)}>
        <rect width={l} height={h} fill={s} />
        {ribs && <rect x="3" y="3" width={Math.max(0, l - 6)} height={Math.max(0, h - 6)} fill="url(#corrugation)" stroke="none" />}
        <rect width={l} height={h} fill="url(#occlusion)" stroke="none" />
        {side}
      </g>
      <g transform={face.top(x, y, z + h)}><rect width={l} height={w} fill={t} /><rect width={l} height={w} fill="url(#sheen)" stroke="none" />{top}</g>
    </g>
  );
}

interface CargoProps { x?: number; y?: number; z?: number; l: number; w: number; h: number; tone?: Tone; lite?: boolean; top?: ReactNode; label?: string; code?: string }

/** An ISO shipping container: corrugated walls, corner posts and castings, doors with locking rods. */
export function Cargo({ x = 0, y = 0, z = 0, l, w, h, tone = 'navy', lite, top, label = 'SKY BLISS', code = '45G1' }: CargoProps) {
  const [, side, end] = tones[tone];
  const ink = tone === 'navy' || tone === 'slate' || tone === 'weathered' || tone === 'ocean' ? '#e9edf0' : '#0a2342';
  const casting = (cx: number, cy: number) => <rect key={`${cx}-${cy}`} x={cx} y={cy} width="4" height="3.4" fill="#17212b" stroke="none" />;
  return (
    <Box x={x} y={y} z={z} l={l} w={w} h={h} tone={tone} ribs={1}
      side={!lite && (
        <g stroke="none">
          <path d={`M0 0h${l}v2.6h-${l}zM0 ${h - 3}h${l}v3h-${l}z`} fill={side} />
          <path d={`M0 0h3v${h}h-3zM${l - 3} 0h3v${h}h-3z`} fill={side} />
          <path d={`M0 2.6h${l}M0 ${h - 3}h${l}`} stroke="#000" strokeOpacity=".28" strokeWidth=".6" />
          {[0, l - 4].flatMap((cx) => [casting(cx, 0), casting(cx, h - 3.4)])}
          {l > 50 && (
            <g fill={ink} fontFamily="'IBM Plex Mono', monospace" opacity=".85">
              <text x="7" y={h * 0.42} fontSize={h * 0.2} fontFamily="'Barlow Condensed'" fontWeight="700" letterSpacing="1">{label}</text>
              <text x={l - 6} y={h * 0.34} fontSize={h * 0.13} textAnchor="end">{code}</text>
            </g>
          )}
        </g>
      )}
      end={!lite && (
        <g stroke="none">
          <rect x="2" y="2.5" width={w - 4} height={h - 5} fill={end} stroke="#000" strokeOpacity=".35" strokeWidth=".7" />
          <path d={`M${w / 2} 2.5v${h - 5}`} stroke="#06182d" strokeWidth="1" />
          <path d={[0.14, 0.34, 0.66, 0.86].map((f) => `M${w * f} 1.5v${h - 3}`).join('')} stroke="#dfe4e8" strokeOpacity=".8" strokeWidth=".9" />
          <path d={[0.14, 0.34, 0.66, 0.86].map((f) => `M${w * f - 1.8} ${h * 0.62}h3.6`).join('')} stroke="#17212b" strokeWidth="1.6" />
          <path d={[0.2, 0.5, 0.8].map((f) => `M2 ${h * f}h3M${w - 5} ${h * f}h3`).join('')} stroke="#17212b" strokeWidth="1.8" />
          {[0, w - 4].flatMap((cx) => [casting(cx, 0), casting(cx, h - 3.4)])}
        </g>
      )}
      top={
        <>
          {!lite && <g stroke="none"><rect x="3" y="2.5" width={l - 6} height={w - 5} fill="url(#corrugation)" opacity=".7" />{[0, l - 4].flatMap((cx) => [casting(cx, 0), casting(cx, w - 3.4)])}</g>}
          {top}
        </>
      }
    />
  );
}
