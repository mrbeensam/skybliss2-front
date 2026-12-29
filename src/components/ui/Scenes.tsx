/** Isometric scenes for the freight journey and services, sharing the site's lighting and containers. */
import gsap from 'gsap';
import { useEffect, useRef, type ReactNode } from 'react';
import type { ServiceArtKind } from '../../data/services';
import { P, face, pts } from '../../utils/iso';
import { useInView } from '../../hooks/useMedia';
import { ShipModel } from '../vessel/VesselArt';
import { Spreader } from '../vessel/Rig';
import { Box, Cargo } from './Iso';

const Scene = ({ children, view = '-50 -200 420 330', className = '' }: { children: ReactNode; view?: string; className?: string }) => (
  <svg className={`scene ${className}`} viewBox={view} aria-hidden="true">{children}</svg>
);
const Ground = ({ fill = '#d5cec0', l = 250, w = 150 }) => (
  <g>
    <polygon points={pts([-20, -10, 0], [l, -10, 0], [l, w, 0], [-20, w, 0])} fill={fill} />
    <polygon points={pts([-20, -10, 0], [l, -10, 0], [l, w, 0], [-20, w, 0])} fill="url(#concrete)" opacity=".4" />
    <polygon points={pts([-20, w, 0], [l, w, 0], [l, w, -7], [-20, w, -7])} fill="#a79f90" />
  </g>
);
const Path = ({ d }: { d: [number, number, number][] }) => <polyline points={pts(...d)} className="dash-flow lane" />;
const Shade = ({ x, y, l, w }: { x: number; y: number; l: number; w: number }) => (
  <polygon points={pts([x, y, 0], [x + l + 10, y + 3, 0], [x + l + 12, y + w + 12, 0], [x + 3, y + w + 6, 0])} fill="#06182d" opacity=".2" />
);

/** The same ship used on the hero, scaled into a small scene, on calm water. */
function Ship({ scale = 0.3, x = 0, y = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="370" cy="-60" rx="450" ry="125" fill="url(#sea-pool)" transform="rotate(-30 370 -60)" />
      <ShipModel compact />
      <path className="foam" d={`M${P(14, 176, -40)}L${P(470, 176, -40)}L${P(560, 88, -40)}`} fill="none" stroke="#f3f7f8" strokeWidth="6" strokeDasharray="26 12" />
      <path className="foam" d={`M${P(10, 160, -40)}L${P(-230, 210, -40)}M${P(10, 30, -40)}L${P(-230, -20, -40)}`} fill="none" stroke="#f3f7f8" strokeWidth="7" strokeDasharray="34 18" opacity=".7" />
    </g>
  );
}

function Wheel({ x }: { x: number }) {
  return (
    <g transform={face.side(x, 86, 10)}>
      <circle r="10" fill="#141a20" />
      <g className="wheel"><circle r="5.5" fill="#aab2b9" /><path d="M-5.5 0h11M0-5.5v11" stroke="#56616b" strokeWidth="1.3" /></g>
      <circle r="1.8" fill="#17212b" />
    </g>
  );
}

export function Truck({ load = true }) {
  return (
    <g>
      <Shade x={6} y={52} l={152} w={32} />
      {[18, 40, 62].map((x) => <Wheel key={x} x={x} />)}
      {[120, 148].map((x) => <Wheel key={x} x={x} />)}
      <g className="suspension">
        {/* trailer chassis with twistlock points */}
        <Box x={4} y={58} z={13} l={104} w={24} h={5} tone="weathered" />
        <Box x={106} y={56} z={12} l={24} w={28} h={6} tone="weathered" />
        {load && <Cargo x={6} y={54} z={18} l={98} w={30} h={34} tone="mustard" />}
        {/* tractor unit: cab with windows, roof fairing, exhaust */}
        <path d={`M${P(116, 60, 18)}v-40`} stroke="#56616b" strokeWidth="4" />
        <Box x={126} y={54} z={12} l={32} w={32} h={34} tone="navy"
          side={<g stroke="none"><path d="M10 5h18v11H8z" fill="#9fc0cf" /><path d="M7 19v13" stroke="#8995a1" /><rect x="10" y="20" width="4" height="1.6" fill="#e9edf0" /></g>} />
        <Box x={126} y={54} z={46} l={22} w={32} h={6} tone="navy" />
      </g>
    </g>
  );
}

function Plane() {
  return (
    <g stroke="#56616b" strokeWidth=".9" strokeLinejoin="round">
      <polygon points={pts([78, 62, 58], [96, -22, 62], [112, -22, 62], [124, 60, 58])} fill="#aab2b9" />
      <Box x={88} y={14} z={45} l={22} w={11} h={10} tone="steel" />
      <path d={`M${P(14, 54, 66)}L${P(150, 52, 68)}Q${P(196, 62, 60)} ${P(150, 72, 52)}L${P(20, 72, 56)}Q${P(0, 62, 62)} ${P(14, 54, 66)}Z`} fill="#e9edf0" />
      <path d={`M${P(14, 66, 56)}L${P(176, 68, 52)}`} stroke="#aab2b9" strokeWidth="5" fill="none" />
      <path d={Array.from({ length: 11 }, (_, i) => `M${P(46 + i * 9, 72, 61)}h2`).join('')} stroke="#132c42" strokeWidth="2.6" />
      <path d={`M${P(164, 66, 66)}l9 -2l-3 6z`} fill="#132c42" />
      <polygon points={pts([76, 72, 55], [52, 156, 52], [70, 156, 52], [122, 72, 55])} fill="#cdd3d8" />
      <Box x={80} y={98} z={38} l={24} w={12} h={11} tone="steel" />
      <polygon points={pts([20, 62, 66], [6, 62, 108], [24, 62, 108], [52, 62, 66])} fill="#d9a45b" />
      <polygon points={pts([22, 62, 62], [8, 30, 62], [20, 30, 62], [42, 60, 62])} fill="#aab2b9" />
    </g>
  );
}

/** Ship-to-shore crane: portal legs, boom and trolley moving a box from the stack to the trailer. */
function Terminal() {
  const root = useRef<SVGGElement>(null);
  const [ref, inView] = useInView<SVGSVGElement>(0.3);
  const tl = useRef<gsap.core.Timeline | null>(null);
  // the trolley runs along y; a step of 1 in y moves (0.866, 0.5) on screen
  const move = (dy: number) => ({ x: 0.866 * dy, y: 0.5 * dy });
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      tl.current = gsap.timeline({ repeat: -1, repeatDelay: 1, paused: true, defaults: { ease: 'power2.inOut' } })
        .set('.carriage', move(-76)).set('.hoist', { y: -18 }).set('.picked', { opacity: 1 }).set('.placed', { opacity: 0 })
        .to('.hoist', { y: -66, duration: 1.6 }, 0.4)
        .to('.carriage', { ...move(0), duration: 2.4 }, 1.6)
        .to('.sway', { keyframes: { x: [0, -5, 3.5, -2, 1, 0] }, duration: 3.2, ease: 'sine.inOut' }, 2.2)
        .to('.hoist', { y: 0, duration: 2, ease: 'power3.out' }, 4.2)
        .set('.placed', { opacity: 1 }, 6.4).set('.picked', { opacity: 0 }, 6.4)
        .to('.hoist', { y: -72, duration: 1.4 }, 6.6)
        .to('.carriage', { ...move(-76), duration: 2 }, 7.6);
    }, root);
    return () => ctx.revert();
  }, []);
  useEffect(() => { if (inView) tl.current?.play(); else tl.current?.pause(); }, [inView]);
  return (
    <svg ref={ref} className="scene" viewBox="-90 -240 440 380" aria-hidden="true">
      <clipPath id="below-boom"><polygon points={pts([97, -90, 152], [97, 240, 152], [97, 240, -200], [97, -90, -200])} /></clipPath>
      <g ref={root}>
        <Ground />
        <Path d={[[-20, 126, 0], [250, 126, 0]]} />
        {[[0, -6, 'slate'], [66, -6, 'weathered'], [132, -6, 'ocean']].map(([x, y, t]) => <Cargo key={x} x={x as number} y={y as number} l={62} w={26} h={26} tone={t as 'slate'} lite />)}
        <Cargo x={0} y={-6} z={26} l={62} w={26} h={26} tone="navy" lite />
        <Cargo x={132} y={-6} z={26} l={62} w={26} h={26} tone="grey" lite />
        {/* far legs */}
        <path d={`M${P(36, 30, 0)}V${P(36, 30, 150)[1]}M${P(150, 30, 0)}V${P(150, 30, 150)[1]}`} stroke="#163458" strokeWidth="6" />
        <Shade x={48} y={80} l={90} w={32} />
        {[56, 74, 108, 126].map((x) => <g key={x} transform={face.side(x, 108, 7)}><circle r="7" fill="#141a20" /><circle r="3" fill="#aab2b9" /></g>)}
        <Box x={44} y={84} z={9} l={94} w={24} h={6} tone="weathered" />
        <Box x={140} y={82} z={8} l={24} w={28} h={26} tone="white" side={<path d="M9 5h12v9H9z" fill="#132c42" />} />
        <g className="placed" opacity="0"><Cargo x={48} y={82} z={15} l={86} w={28} h={30} tone="mustard" /></g>
        <g clipPath="url(#below-boom)"><g className="carriage">
          <g className="sway"><g className="hoist">
            <g className="picked"><Cargo x={48} y={82} z={15} l={86} w={28} h={30} tone="mustard" /></g>
            <Spreader x={48} y={82} z={45} l={86} w={28} />
          </g></g>
        </g></g>
        {/* near legs, sill beam, boom and machinery house */}
        <path d={`M${P(36, 134, 0)}V${P(36, 134, 150)[1]}M${P(150, 134, 0)}V${P(150, 134, 150)[1]}`} stroke="#1d4270" strokeWidth="7" />
        <path d={`M${P(36, 134, 40)}L${P(150, 134, 40)}M${P(36, 30, 150)}L${P(150, 30, 150)}M${P(36, 134, 150)}L${P(150, 134, 150)}`} stroke="#1d4270" strokeWidth="5" />
        <Box x={80} y={-20} z={150} l={8} w={176} h={9} tone="navy" />
        <Box x={106} y={-20} z={150} l={8} w={176} h={9} tone="navy" />
        <Box x={76} y={-26} z={159} l={42} w={40} h={20} tone="mustard" />
        {/* leg bracing, boom stay cables and sheaves */}
        <path d={`M${P(36, 134, 40)}L${P(150, 134, 150)}M${P(150, 134, 40)}L${P(36, 134, 150)}`} stroke="#1d4270" strokeWidth="2" />
        <path d={`M${P(97, -6, 200)}L${P(84, 150, 159)}M${P(97, -6, 200)}L${P(110, 90, 159)}M${P(97, -6, 179)}V${P(97, -6, 200)[1]}`} fill="none" stroke="#3f4952" strokeWidth="1.4" />
        {[[97, -6, 200], [84, 150, 159], [110, 90, 159]].map(([a, b, c]) => <circle key={b} cx={P(a, b, c)[0]} cy={P(a, b, c)[1]} r="3" fill="#aab2b9" stroke="#17212b" />)}
      </g>
    </svg>
  );
}

export function JourneyScene({ stage }: { stage: number }) {
  if (stage === 0) return <Terminal />;
  if (stage === 1) {
    return (
      <Scene>
        <Ground />
        <polygon points={pts([-20, 34, 0], [250, 34, 0], [250, 104, 0], [-20, 104, 0])} fill="url(#asphalt)" />
        <path d={[50, 60, 80, 90].map((y) => `M${P(-20, y)}L${P(250, y)}`).join('')} stroke="#0d1115" strokeOpacity=".3" strokeWidth="3" />
        <polyline points={pts([-20, 40, 0], [250, 40, 0])} stroke="#e9edf0" strokeWidth="1.4" />
        <polyline className="road-marks" points={pts([-20, 69, 0], [250, 69, 0])} stroke="#f5efe3" strokeWidth="2.4" strokeDasharray="16 14" />
        {[10, 90, 170].map((x) => <g key={x}><Shade x={x} y={4} l={14} w={14} /><Box x={x} y={4} l={14} w={14} h={30} tone="cream" /></g>)}
        <g className="drive"><Truck /></g>
      </Scene>
    );
  }
  if (stage === 2) {
    return (
      <Scene view="-70 -215 440 330">
        <g className="sail"><Ship scale={0.42} x={-20} y={30} /></g>
      </Scene>
    );
  }
  return (
    <Scene>
      <Ground />
      <Path d={[[-20, 128, 0], [60, 128, 0], [110, 80, 0], [250, 80, 0]]} />
      <Cargo x={-10} y={0} l={70} w={28} h={28} tone="navy" />
      <Cargo x={-10} y={0} z={28} l={70} w={28} h={28} tone="mustard" />
      <Box x={160} y={-4} l={64} w={50} h={54} tone="white" side={<path d="M6 8h52M6 18h52M24 30h18v24H24z" stroke="#132c42" strokeWidth="4" fill="#132c42" />} />
      <Box x={156} y={-8} z={54} l={72} w={58} h={6} tone="navy" />
      <g className="arrive"><g transform="translate(40 34) scale(.78)"><Truck /></g></g>
      <g transform="translate(-30 -196)">
        <rect width="120" height="104" fill="#fffcf6" stroke="#0a2342" />
        <rect width="120" height="18" fill="#0a2342" />
        <text x="8" y="12.5" className="doc-title">CUSTOMS · SAMPLE</text>
        {['Declaration', 'Documents', 'Clearance'].map((label, i) => (
          <g key={label} transform={`translate(8 ${30 + i * 22})`}>
            <text y="9" className="doc-line">{label}</text>
            <circle cx="96" cy="5" r="8" fill="none" stroke="#c3cad0" />
            <path className="draw" style={{ animationDelay: `${i * 0.7}s` }} d="M92 5l3 3l6-6" fill="none" stroke="#2d7654" strokeWidth="2.4" />
          </g>
        ))}
      </g>
    </Scene>
  );
}

export function ServiceScene({ kind }: { kind: ServiceArtKind }) {
  switch (kind) {
    case 'nvocc': return (
      <Scene view="-30 -170 330 250">
        <Path d={[[-60, 90, -20], [260, 90, -20]]} />
        <g className="sail"><Ship scale={0.34} /></g>
      </Scene>
    );
    case 'sea': return (
      <Scene view="-40 -180 360 280">
        <Path d={[[-20, 100, -20], [110, 140, -20], [240, 20, -20]]} />
        {[[-20, 100], [240, 20]].map(([x, y]) => <circle key={x} cx={P(x, y, -20)[0]} cy={P(x, y, -20)[1]} r="6" fill="#d9a45b" stroke="#06182d" />)}
        <g className="sail"><Ship scale={0.32} /></g>
      </Scene>
    );
    case 'trading': return (
      <Scene>
        <Ground />
        <Shade x={0} y={0} l={90} w={32} />
        <Cargo x={0} y={0} l={90} w={32} h={34} tone="navy" /><Cargo x={0} y={0} z={34} l={90} w={32} h={34} tone="slate" />
        <Cargo x={100} y={0} l={90} w={32} h={34} tone="grey" />
        <Shade x={60} y={90} l={90} w={32} />
        <g className="float"><Cargo x={60} y={90} z={8} l={90} w={32} h={34} tone="mustard" /><Spreader x={60} y={90} z={42} l={90} w={32} /></g>
        <g transform={`translate(${P(172, 40, 74)[0]} ${P(172, 40, 74)[1]})`}>
          <circle r="17" fill="#fffcf6" stroke="#0a2342" strokeWidth="3" /><path d="M12 12l13 13" stroke="#0a2342" strokeWidth="5" />
          <path className="draw" d="M-7 0l5 5l10-11" fill="none" stroke="#2d7654" strokeWidth="3" />
        </g>
      </Scene>
    );
    case 'air': return (
      <Scene view="-50 -170 380 310">
        <Ground l={220} w={170} fill="#c9c6bd" />
        <Path d={[[-40, 150, 0], [70, 130, 30], [250, 60, 110]]} />
        <polygon points={pts([30, 46, 0], [190, 52, 0], [110, 150, 0], [60, 146, 0])} fill="#06182d" opacity=".14" />
        <g className="float"><Plane /></g>
        {/* high loader with a unit load device */}
        <Box x={142} y={104} l={46} w={28} h={8} tone="mustard" />
        <path d={`M${P(148, 128, 8)}L${P(182, 128, 30)}M${P(182, 128, 8)}L${P(148, 128, 30)}`} stroke="#56616b" strokeWidth="3" />
        <Box x={142} y={104} z={30} l={46} w={28} h={5} tone="weathered" />
        <Box x={150} y={106} z={35} l={28} w={22} h={22} tone="grey" />
      </Scene>
    );
    case 'project': return (
      <Scene>
        <Ground />
        <Shade x={10} y={46} l={190} w={60} />
        <Box x={10} y={46} z={4} l={190} w={60} h={10} tone="navy" />
        <Box x={10} y={46} z={14} l={8} w={60} h={50} tone="mustard" />
        {/* pressure vessel on saddles, lashed to the deck */}
        {[56, 134].map((x) => <Box key={x} x={x} y={52} z={14} l={14} w={48} h={14} tone="weathered" />)}
        <path d={`M${P(40, 76, 48)}L${P(168, 76, 48)}`} stroke="#646e78" strokeWidth="44" strokeLinecap="round" />
        <path d={`M${P(40, 76, 58)}L${P(168, 76, 58)}`} stroke="#aab2b9" strokeWidth="16" strokeLinecap="round" />
        {[64, 104, 144].map((x) => <ellipse key={x} cx={P(x, 76, 48)[0]} cy={P(x, 76, 48)[1]} rx="9" ry="23" fill="none" stroke="#3f4952" strokeWidth="2" transform={`rotate(-30 ${P(x, 76, 48)})`} />)}
        <Box x={192} y={46} z={14} l={8} w={60} h={50} tone="mustard" />
        <path d={[62, 140].map((x) => `M${P(x - 16, 106, 14)}L${P(x, 98, 68)}L${P(x + 16, 106, 14)}`).join('')} fill="none" stroke="#17212b" strokeWidth="1.6" />
      </Scene>
    );
    case 'customs': return (
      <Scene view="10 -190 250 270">
        <Cargo x={0} y={46} l={110} w={36} h={38} tone="navy" />
        <g transform="translate(36 -178)">
          <rect width="190" height="124" rx="3" fill="#fffcf6" stroke="#0a2342" strokeWidth="1.5" />
          <rect width="190" height="22" fill="#0a2342" />
          <text x="10" y="15" className="doc-title">DOCUMENT CHECK · SAMPLE</text>
          {['Commercial invoice', 'Packing list', 'Bill of lading', 'Customs entry'].map((label, i) => (
            <g key={label} transform={`translate(10 ${34 + i * 21})`}>
              <text y="9" className="doc-line">{label}</text>
              <path d="M0 15h170" stroke="#e1dacb" />
              <path className="draw" style={{ animationDelay: `${i * 0.55}s` }} d="M156 5l4 4l8-8" fill="none" stroke="#2d7654" strokeWidth="2.6" />
            </g>
          ))}
        </g>
      </Scene>
    );
    case 'reefer': return (
      <Scene>
        <Ground />
        <Shade x={10} y={40} l={180} w={52} />
        <Box x={10} y={40} l={180} w={52} h={60} tone="white" side={<path d={Array.from({ length: 13 }, (_, i) => `M${12 + i * 13} 4v52`).join('')} stroke="#56616b" strokeOpacity=".25" />} end={
          <g><rect x="3" y="3" width="46" height="54" fill="#c3cad0" /><circle cx="26" cy="21" r="16" fill="#17212b" />
            <g transform="translate(26 21)"><g className="fan">{[0, 72, 144, 216, 288].map((r) => <path key={r} d="M0 0C4-4 12-9 6-13C1-14-2-6 0 0Z" fill="#aab2b9" transform={`rotate(${r})`} />)}</g></g>
            <path d="M8 43h36M8 48h36M8 53h36" stroke="#56616b" /></g>
        } />
        <text x="-24" y="-112" className="art-note">EXAMPLE −18°C</text>
      </Scene>
    );
    case 'multimodal': return (
      <Scene view="-50 -215 400 320">
        <Path d={[[-40, 150, 0], [250, 150, 0]]} />
        <g className="sail"><Ship scale={0.2} x={150} y={-110} /></g>
        <g transform="translate(20 -150) scale(.5)" className="float"><Plane /></g>
        <g transform="translate(-50 10) scale(.62)"><Truck /></g>
        {/* rail wagons on track */}
        <g transform="translate(150 66) scale(.62)">
          {[66, 92].map((y) => <polyline key={y} points={pts([-30, y, 0], [170, y, 0])} stroke="#56616b" strokeWidth="3" />)}
          <path d={Array.from({ length: 14 }, (_, i) => `M${P(-22 + i * 14, 62, 0)}L${P(-22 + i * 14, 96, 0)}`).join('')} stroke="#8a7a62" strokeWidth="3" />
          {[0, 76].map((x) => (
            <g key={x}>
              {[x + 10, x + 26, x + 46, x + 62].map((w) => <g key={w} transform={face.side(w, 92, 7)}><circle r="6" fill="#17212b" /><circle r="2" fill="#aab2b9" /></g>)}
              <Box x={x} y={64} z={9} l={72} w={28} h={5} tone="weathered" />
              <Cargo x={x + 2} y={64} z={14} l={68} w={28} h={30} tone={x ? 'navy' : 'mustard'} lite />
            </g>
          ))}
        </g>
      </Scene>
    );
  }
}
