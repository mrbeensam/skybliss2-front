import { motion, useTransform, type MotionValue } from 'framer-motion';
import { useRef, useState } from 'react';
import { Counter, Reveal, Screen, SplitText, useMedia, useScrub } from '../lib/motion';

// Map coordinates: x = (longitude + 180) * 2, y = (90 - latitude) * 2
const REGIONS = [
  { name: 'Upper Gulf', x: 457, y: 121, dx: -2, dy: -6, anchor: 'middle' },
  { name: 'Gulf', x: 470.6, y: 129.6, dx: -5, dy: 6, anchor: 'end' },
  { name: 'Indian Subcontinent', x: 505.8, y: 142, dx: 0, dy: 11, anchor: 'middle' },
  { name: 'Southeast Asia', x: 567.6, y: 177.3, dx: 0, dy: 12, anchor: 'middle' },
  { name: 'Far East', x: 603, y: 117.6, dx: 0, dy: -8, anchor: 'middle' },
] as const;

const ROUTES = [
  'M457 121Q466 118 470.6 129.6',
  'M470.6 129.6Q488 122 505.8 142',
  'M505.8 142Q528 185 567.6 177.3',
  'M567.6 177.3Q612 158 603 117.6',
  'M505.8 142Q550 90 603 117.6',
];

function Route({ d, i, p }: { d: string; i: number; p: MotionValue<number> }) {
  const pathLength = useTransform(p, [i * 0.14, i * 0.14 + 0.4], [0, 1]);
  return <motion.path d={d} stroke="#F4512C" strokeWidth=".9" style={{ pathLength }} />;
}

export default function Network() {
  const map = useRef<HTMLDivElement>(null);
  const drawn = useScrub(map, ['start 90%', 'center 50%']);
  const [hot, setHot] = useState<string | null>(null);
  // Phones get a tighter crop and larger labels so every region stays on screen.
  const small = useMedia('(max-width: 767px)');
  return (
    <Screen id="network" className="surface bg-navy py-20 text-white lg:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow !text-orange">Our Network</p>
            <h2 className="h2 mt-5 max-w-2xl"><SplitText text="Your Gateway to Global Trade." /></h2>
          </div>
          <dl className="flex gap-10 sm:gap-16">
            {[{ n: 22, s: '', l: 'Countries' }, { n: 65, s: '+', l: 'Ports and Inland Ports' }].map((f) => (
              <Reveal key={f.l}>
                <div className="flex flex-col-reverse border-l-2 border-orange pl-5">
                  <dt className="mt-1 max-w-36 text-sm text-white/70">{f.l}</dt>
                  <dd className="font-display text-5xl font-extrabold sm:text-6xl"><Counter to={f.n} suffix={f.s} /></dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>

        <div ref={map} className="-mx-3 mt-12 sm:mx-0">
          <svg viewBox={small ? '438 96 184 100' : '416 84 248 120'} className="block w-full" role="img" aria-label="Map of shipping routes linking the Upper Gulf, Gulf, Indian Subcontinent, Southeast Asia and Far East">
              <image href="/map-asia.svg" x="416" y="84" width="248" height="120" opacity=".4" />
              {ROUTES.map((d, i) => (
                <g key={d} fill="none">
                  <Route d={d} i={i} p={drawn} />
                  <circle r="1.3" fill="#fff"><animateMotion dur={`${4 + i}s`} repeatCount="indefinite" path={d} /></circle>
                </g>
              ))}
              {REGIONS.map((r) => (
                <g key={r.name} onPointerEnter={() => setHot(r.name)} onPointerLeave={() => setHot(null)}>
                  <circle cx={r.x} cy={r.y} r="3.4" fill="#F4512C" className="glow" />
                  <circle cx={r.x} cy={r.y} r={hot === r.name ? 3.6 : 2.2} fill="#F4512C" stroke="#fff" strokeWidth=".7" className="transition-all" />
                  <text x={r.x + r.dx} y={r.y + r.dy} textAnchor={r.anchor} fontSize={small ? 6 : 4.6} fontWeight="700" fill={hot === r.name ? '#F4512C' : '#fff'} style={{ paintOrder: 'stroke', stroke: '#101B2B', strokeWidth: 1.6 }}>{r.name}</text>
                </g>
              ))}
          </svg>
        </div>
        <ul className="mt-8 flex flex-wrap gap-3">
          {['Gulf', 'Far East', 'Indian Subcontinent', 'Southeast Asia', 'Upper Gulf'].map((r) => (
            <li key={r}>
              <button type="button" aria-pressed={hot === r} onPointerEnter={() => setHot(r)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(r)} onBlur={() => setHot(null)} onClick={() => setHot(r)}
                className="cursor-pointer rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-orange aria-pressed:border-orange aria-pressed:bg-orange aria-pressed:text-navy">{r}</button>
            </li>
          ))}
        </ul>
      </div>
    </Screen>
  );
}
