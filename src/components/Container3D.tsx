import type { CSSProperties, ReactNode } from 'react';

/** The Sky Bliss anchor mark, cut out of the logo so it can be painted any colour. */
export function Mark({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={`mark block ${className}`} style={style} />;
}

const W = (n: number) => `calc(var(--w) * ${n})`;

const CORNERS = ['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'];

/** One side: paint and lettering, ribs pressed over both, then the raised steel frame and fittings. */
function Face({ w, h, t, shade = 0, floor, top, children }: { w: number; h: number; t: string; shade?: number; floor?: boolean; top?: ReactNode; children?: ReactNode }) {
  return (
    <div className="face" style={{ width: W(w), height: W(h), transform: `translate(-50%, -50%) ${t}`, filter: shade ? `brightness(${1 - shade})` : undefined }}>
      {children}
      <span className={floor ? 'joists' : 'ribs'} />
      <span className="rail inset-x-0 top-0" /><span className="rail inset-x-0 bottom-0" />
      <span className="post left-0" /><span className="post right-0" />
      {top}
      {CORNERS.map((at) => <span key={at} className={`casting absolute ${at}`} />)}
    </div>
  );
}

const Front = () => (
  <div className="relative h-full text-[var(--ink)]">
    <p className="absolute left-[5%] top-[9%] font-semibold uppercase tracking-widest" style={{ fontSize: W(0.015) }}>NVOCC · Container Line<br />CBD Belapur, India</p>
    <p className="absolute bottom-[11%] left-[5%] font-display font-extrabold leading-[1]" style={{ fontSize: W(0.066) }}>Sky Bliss<br /><span className="font-medium">Container Line</span></p>
    <Mark className="absolute bottom-[12%] right-[8%] h-[68%] bg-[var(--ink)]" />
  </div>
);

const Pockets = () => <>{['left-[27%]', 'right-[27%]'].map((x) => <span key={x} className={`pocket ${x}`} />)}</>;

const Doors = () => <Mark className="absolute bottom-[11%] right-[12%] h-[24%] bg-[var(--ink)]" />;

/** Door seam, four locking rods with their cam keepers, and the handles. */
const Locks = () => (
  <>
    <span className="absolute inset-y-[6%] left-1/2 w-[1.2%] -translate-x-1/2 bg-black/45" />
    {[19, 37, 63, 81].map((x) => (
      <span key={x} className="rod" style={{ left: `${x}%` }}>
        {['top-0', 'bottom-0', 'top-[62%]'].map((y) => <i key={y} className={`keeper ${y}`} />)}
      </span>
    ))}
  </>
);

function Slings({ side }: { side: 1 | -1 }) {
  return (
    <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100" className="absolute left-0 overflow-visible"
      style={{ width: W(1), height: W(0.333), bottom: '100%', transformOrigin: '50% 100%', transform: `translateZ(${W(0.22 * side)}) rotateX(${41.3 * side}deg)` }}>
      {[['#2a313c', 4.5], ['#9aa4b0', 2.5], ['#eef1f4', 0.8]].map(([stroke, width]) => (
        <path key={stroke} d="M1 97 50 0 99 97" fill="none" stroke={stroke as string} strokeWidth={width} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

/** A CSS 3D shipping container hanging from a crane hook. Colours come from --paint and --ink. */
export default function Container3D({ turn = -24 }: { turn?: number }) {
  return (
    <div className="box3d relative" style={{ width: W(1), height: W(0.43), transform: `rotateX(8deg) rotateY(${turn}deg)` }}>
      {/* crane: twin cable, pulley block and hook */}
      {[-0.012, 0.012].map((o) => <span key={o} className="absolute w-[3px] bg-[#33404f]" style={{ left: `calc(50% + ${W(o)})`, bottom: `calc(100% + ${W(0.33)})`, height: '100vh' }} />)}
      <svg aria-hidden="true" viewBox="0 0 60 130" className="absolute left-1/2 -translate-x-1/2 overflow-visible" style={{ width: W(0.075), bottom: `calc(100% + ${W(0.215)})` }}>
        <path d="M19 0h22l7 26H12Z" fill="#4a5360" />
        <circle cx="30" cy="40" r="24" fill="#3a434f" /><circle cx="30" cy="40" r="17" fill="none" stroke="#8d97a4" strokeWidth="4" /><circle cx="30" cy="40" r="6" fill="#d5dae0" />
        <rect x="24" y="62" width="12" height="18" rx="3" fill="#596270" />
        <path d="M30 80v12c14 3 18 13 13 23-6 12-25 11-27-3" fill="none" stroke="#333b47" strokeWidth="8" strokeLinecap="round" />
        <path d="M29 82v11c13 3 16 12 12 20" fill="none" stroke="#aeb6c1" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <Slings side={1} />
      <Slings side={-1} />
      <Face w={1} h={0.43} t={`translateZ(${W(0.22)})`} top={<Pockets />}><Front /></Face>
      <Face w={1} h={0.43} t={`rotateY(180deg) translateZ(${W(0.22)})`} shade={0.08} top={<Pockets />}><Front /></Face>
      <Face w={0.44} h={0.43} t={`rotateY(90deg) translateZ(${W(0.5)})`} shade={0.2} top={<Locks />}><Doors /></Face>
      <Face w={0.44} h={0.43} t={`rotateY(-90deg) translateZ(${W(0.5)})`} shade={0.2} top={<Locks />}><Doors /></Face>
      <Face w={1} h={0.44} t={`rotateX(90deg) translateZ(${W(0.215)})`} shade={-0.06} />
      <Face w={1} h={0.44} t={`rotateX(-90deg) translateZ(${W(0.215)})`} shade={0.16} floor />
    </div>
  );
}
