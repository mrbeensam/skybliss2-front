import gsap from 'gsap';
import { useEffect, useState } from 'react';
import { REDUCED, useMedia } from '../../hooks/useMedia';
import type { EquipmentId } from '../../types';
import { P, face, pts } from '../../utils/iso';
import { Box, Cargo, tones } from '../ui/Iso';

// Proportions follow nominal sizes: 8 ft wide, 8 ft 6 in (standard) and 9 ft 6 in (high cube) tall.
const W = 56, H = 58, HC = 66, L20 = 120, L40 = 216;
type V = [number, number, number];
const line = (a: V, b: V) => { const p = P(...a), q = P(...b); return { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }; };

function Dimension({ a, b, label, o }: { a: V; b: V; label: string; o: number }) {
  const l = line(a, b), upright = Math.abs(l.x1 - l.x2) < 1;
  return (
    <g opacity={o} className="dim">
      <line {...l} stroke="#a8762f" strokeWidth="1.2" />
      <circle cx={l.x1} cy={l.y1} r="2.2" /><circle cx={l.x2} cy={l.y2} r="2.2" />
      <text x={(l.x1 + l.x2) / 2 + (upright ? -7 : 8)} y={(l.y1 + l.y2) / 2 + (upright ? 4 : 16)} textAnchor={upright ? 'end' : 'start'}>{label}</text>
    </g>
  );
}

/** Door leaf swinging about its corner-post hinge; `a` is the opening angle from closed. */
function Door({ hingeY, dir, a }: { hingeY: number; dir: 1 | -1; a: number }) {
  const half = W / 2;
  const at = (f: number, z: number): V => [-half * f * Math.sin(a), hingeY + dir * half * f * Math.cos(a), z];
  return (
    <g>
      <polygon points={pts(at(0, 2), at(1, 2), at(1, H - 2), at(0, H - 2))} fill={tones.navy[2]} stroke="#06182d" strokeWidth="1" />
      {[0.35, 0.72].map((f) => (
        <g key={f}>
          <line {...line(at(f, 3), at(f, H - 3))} stroke="#cdd3d8" strokeWidth="1.6" />
          <line {...line(at(f - 0.1, H * 0.4), at(f + 0.08, H * 0.4))} stroke="#17212b" strokeWidth="2.6" />
        </g>
      ))}
      {[0.18, 0.5, 0.82].map((f) => <line key={f} {...line(at(0, H * f), at(0.14, H * f))} stroke="#17212b" strokeWidth="2.6" />)}
    </g>
  );
}

const Shadow = ({ l, w = W }: { l: number; w?: number }) => (
  <polygon points={pts([0, 0, 0], [l + 16, 4, 0], [l + 20, w + 18, 0], [6, w + 8, 0])} fill="#06182d" opacity=".16" />
);

function draw(type: EquipmentId, t: number) {
  if (type === 'dry20') {
    const a = Math.sin(Math.PI * t) * 1.85;
    return (
      <>
        <Shadow l={L20} />
        <Cargo l={L20} w={W} h={H} code="22G1" />
        {/* interior: side walls and plank floor seen through the doorway */}
        <g transform={face.end(0, 0, H)}>
          <rect x="3" y="3" width={W - 6} height={H - 6} fill="#111a24" />
          <path d={`M3 ${H - 3}L14 ${H - 17}H${W - 14}L${W - 3} ${H - 3}Z`} fill="#8a6a45" />
          <path d={[0.3, 0.5, 0.7].map((f) => `M${W * f} ${H - 17}L${W * (0.5 + (f - 0.5) * 1.5)} ${H - 3}`).join('')} stroke="#5d452a" strokeWidth="1" />
          <path d={`M14 ${H - 17}V12H${W - 14}V${H - 17}M14 12L3 3M${W - 14} 12L${W - 3} 3`} stroke="#3b4a59" fill="none" />
        </g>
        <Door hingeY={0} dir={1} a={a} />
        <Door hingeY={W} dir={-1} a={a} />
      </>
    );
  }
  if (type === 'hc40') {
    // cross-fade between two real sizes; nothing stretches
    const tall = Math.min(1, Math.max(0, (t - 0.25) / 0.6));
    return (
      <>
        <Shadow l={L40} />
        <g opacity={1 - tall}><Cargo l={L40} w={W} h={H} label="40’ STANDARD" code="42G1" /></g>
        <g opacity={tall}><Cargo l={L40} w={W} h={HC} label="HIGH CUBE" /></g>
        <polyline points={pts([0, W, H], [L40, W, H])} fill="none" stroke="#fffcf6" strokeWidth="1.4" strokeDasharray="5 4" opacity={tall} />
        <Dimension a={[0, W + 20, 0]} b={[L40, W + 20, 0]} label="40’" o={1} />
        <Dimension a={[-10, W, 0]} b={[-10, W, H]} label="8’6”" o={1 - tall} />
        <Dimension a={[-10, W, 0]} b={[-10, W, HC]} label="9’6”" o={tall} />
      </>
    );
  }
  if (type === 'reefer40') {
    return (
      <>
        <Shadow l={L40} />
        <Box l={L40} w={W} h={HC} tone="white" side={
          <g stroke="none">
            <path d={Array.from({ length: 16 }, (_, i) => `M${12 + i * 13} 4v${HC - 8}`).join('')} stroke="#56616b" strokeOpacity=".22" strokeWidth="1.2" />
            <path d={`M0 0h${L40}v3H0zM0 ${HC - 4}h${L40}v4H0z`} fill="#8e979f" />
            <text x="70" y="38" className="art-label">REEFER</text>
          </g>
        } end={
          <g stroke="#56616b" strokeWidth=".8">
            <rect x="3" y="3" width={W - 6} height={HC - 6} fill="#c3cad0" />
            {/* condenser with fan */}
            <circle cx="20" cy="21" r="15" fill="#17212b" />
            <g transform="translate(20 21)">
              <g className="fan">{[0, 72, 144, 216, 288].map((r) => <path key={r} d="M0 0C4-3 11-8 6-12C1-13-2-6 0 0Z" fill="#aab2b9" stroke="none" transform={`rotate(${r})`} />)}</g>
              <path d="M-15 0h30M0-15v30M-10-10l20 20M10-10l-20 20" stroke="#e9edf0" strokeOpacity=".45" /><circle r="3" fill="#56616b" />
            </g>
            {/* control panel */}
            <rect x="39" y="8" width="12" height="24" fill="#e9edf0" />
            <rect x="41" y="10" width="8" height="6" fill="#132c42" />
            <circle cx="43" cy="21" r="1.4" fill={t > 0.3 ? '#2d7654' : '#56616b'} stroke="none" /><circle cx="47" cy="21" r="1.4" fill="#56616b" stroke="none" />
            {/* compressor bay, ventilation grille, power socket */}
            <rect x="6" y="40" width="30" height="20" fill="#8e979f" /><circle cx="15" cy="50" r="7" fill="#56616b" /><path d="M22 46h12M22 50h12M22 54h12" />
            <path d="M39 38h13M39 42h13M39 46h13M39 50h13" />
            <rect x="41" y="54" width="9" height="7" fill="#17212b" />
          </g>
        } />
        <path d={`M${P(0, 46, 6)}c-30 2 -18 26 -52 30s-34 10 -40 4`} fill="none" stroke="#17212b" strokeWidth="2.6" />
        <g className="airflow" opacity={Math.max(0, t - 0.3) * 1.2} fill="none" stroke="#4f7d92" strokeWidth="1.3">
          {[40, 46, 52].map((z) => <path key={z} d={`M${P(-6, 16, z)}q-10-6-20-1t-22-1`} strokeDasharray="7 5" />)}
        </g>
        <g transform="translate(-52 -118)">
          <rect width="98" height="36" rx="2" fill="#17212b" stroke="#56616b" />
          <text x="49" y="24" textAnchor="middle" className="temp">{`${(4 - 22 * t).toFixed(1)}`.replace('-', '−')}°C</text>
          <text x="0" y="49" className="art-note">EXAMPLE SETTING</text>
        </g>
      </>
    );
  }
  if (type === 'opentop') {
    const L = 190, rolled = L * t;
    return (
      <>
        <Shadow l={L} />
        <Cargo l={L} w={W} h={H} code="42U1" top={
          <g stroke="none">
            <rect x="4" y="4" width={L - 8} height={W - 8} fill="#0e1822" />
            <path d={`M4 ${W - 4}L12 ${W - 16}H${L - 8}`} stroke="#3b4a59" fill="none" />
            {[0.25, 0.5, 0.75].map((f) => <rect key={f} x={L * f} y="3" width="3" height={W - 6} fill="#79838d" />)}
            <path d={`M0 0h${L}v4H0zM0 ${W - 4}h${L}v4H0z`} fill="#56616b" />
          </g>
        } />
        {rolled < L - 2 && (
          <g>
            <Box x={rolled} y={0} z={H} l={L - rolled} w={W} h={3} tone="mustard" top={<path d={[0.2, 0.4, 0.6, 0.8].map((f) => `M${(L - rolled) * f} 0q3 ${W / 2} 0 ${W}`).join('')} stroke="#8a5d1f" fill="none" />} />
          </g>
        )}
        {/* the tarpaulin gathers into a roll as it retracts */}
        {t > 0.02 && <Box x={Math.min(rolled, L - 9)} y={-2} z={H} l={9} w={W + 4} h={3 + 3 * t} tone="mustard" />}
        <text x={P(70, W / 2, H + 66)[0]} y={P(70, W / 2, H + 66)[1]} textAnchor="middle" className="art-note" opacity={t}>TOP LOADING</text>
      </>
    );
  }
  // flat rack: only the end frames move, folding flat onto the deck and back up
  const fold = Math.sin(Math.PI * Math.min(1, t)) * (Math.PI / 2) * 0.98;
  const L = 200, deck = 10, post = H - deck;
  const end = (x: number, dir: 1 | -1) => {
    const tx = x + dir * Math.sin(fold) * post, tz = deck + Math.max(2, Math.cos(fold) * post);
    return (
      <g stroke={tones.mustard[1]} strokeLinecap="square">
        <polygon points={pts([x, 3, deck], [tx, 3, tz], [tx, W - 3, tz], [x, W - 3, deck])} fill="#d9a45b" fillOpacity=".28" strokeWidth="1" />
        {[3, W - 3].map((y) => <line key={y} {...line([x, y, deck], [tx, y, tz])} strokeWidth="6" />)}
        <line {...line([tx, 3, tz], [tx, W - 3, tz])} strokeWidth="5" />
      </g>
    );
  };
  return (
    <>
      <Shadow l={L} />
      <Box l={L} w={W} h={deck} tone="navy" top={
        <g>
          <path d={[0.2, 0.4, 0.6, 0.8].map((f) => `M0 ${W * f}h${L}`).join('')} stroke="#06182d" strokeOpacity=".6" />
          {[30, 70, 130, 170].flatMap((x) => [4, W - 4].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill="none" stroke="#cdd3d8" strokeWidth="1.2" />))}
        </g>
      } side={<path d={`M8 ${deck - 2}h28M${L - 36} ${deck - 2}h28`} stroke="#06182d" strokeWidth="3" />} />
      {end(L - 6, -1)}
      {end(6, 1)}
    </>
  );
}

export function ContainerArt({ type, animate = true }: { type: EquipmentId; animate?: boolean }) {
  const reduced = useMedia(REDUCED);
  const [p, setP] = useState({ type, t: 0 });
  useEffect(() => {
    const rest = type === 'dry20' || type === 'flatrack' ? 0 : 1;
    if (!animate || reduced) { setP({ type, t: rest }); return; }
    const o = { t: 0 };
    const swings = type === 'dry20' || type === 'flatrack';
    const tween = gsap.to(o, { t: 1, duration: swings ? 3 : 1.4, delay: 0.15, ease: swings ? 'sine.inOut' : 'power2.inOut', onUpdate: () => setP({ type, t: o.t }) });
    return () => { tween.kill(); };
  }, [type, animate, reduced]);
  return (
    <svg className="container-art" viewBox="-80 -172 340 290" aria-hidden="true">
      {draw(type, p.type === type ? p.t : 0)}
    </svg>
  );
}
