import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { coastline } from '../data/coastline';
import { company } from '../data/company';
import { allPorts, regions } from '../data/ports';
import { routes } from '../data/routes';
import { seaPaths } from '../data/seaPaths';
import { useBooking } from '../hooks/useBooking';
import { REDUCED, useInView, useMedia } from '../hooks/useMedia';

// Equirectangular, 2 units per degree (same projection as the generated coastline).
const xy = (lon: number, lat: number): [number, number] => [(lon + 180) * 2, (90 - lat) * 2];
const heroPorts = new Set(routes.flatMap((r) => [r.origin, r.destination]));
const ALL: [number, number, number, number] = [418, 96, 196, 110];

/** Window around a region's ports, kept at the map's aspect ratio. */
function frame(id: string | null): [number, number, number, number] {
  const region = regions.find((r) => r.id === id);
  if (!region) return ALL;
  const p = region.ports.map((q) => xy(q.lon, q.lat));
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const w = Math.max(Math.max(...xs) - Math.min(...xs) + 24, (Math.max(...ys) - Math.min(...ys) + 18) * (ALL[2] / ALL[3]), 48);
  const h = w * (ALL[3] / ALL[2]);
  return [(Math.max(...xs) + Math.min(...xs) - w) / 2, (Math.max(...ys) + Math.min(...ys) - h) / 2, w, h];
}

const route = (w: [number, number][]) => 'M' + w.map(([a, b]) => xy(a, b).map((n) => n.toFixed(1)).join(' ')).join('L');
const graticule = Array.from({ length: 13 }, (_, i) => `M${xy(20 + i * 10, 45)}V${xy(0, -20)[1]}`).join('')
  + Array.from({ length: 7 }, (_, i) => `M${xy(20, -20 + i * 10)}H${xy(150, 0)[0]}`).join('');

function Counter({ to, run }: { to: number; run: boolean }) {
  const reduced = useMedia(REDUCED);
  const [n, setN] = useState(to);
  const done = useRef(false);
  useEffect(() => {
    if (!run || reduced || done.current) return;
    let frameId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setN(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frameId = requestAnimationFrame(tick); else done.current = true;
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [run, to, reduced]);
  return <>{n}</>;
}

export function Network() {
  const { route: current } = useBooking();
  const reduced = useMedia(REDUCED);
  const [region, setRegion] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [ref, inView] = useInView<HTMLElement>(0.2);
  const svg = useRef<SVGSVGElement>(null);
  const base = useRef<SVGSVGElement>(null);
  const shown = regions.find((r) => r.id === region);
  const view = frame(region);
  const k = view[2] / ALL[2]; // keeps markers the same size on screen while zoomed

  useEffect(() => {
    const tween = gsap.to([base.current, svg.current], { attr: { viewBox: view.join(' ') }, duration: reduced ? 0 : 1.1, ease: 'power2.inOut' });
    return () => { tween.kill(); };
  }, [region, reduced]);
  useEffect(() => { if (inView) svg.current?.unpauseAnimations(); else svg.current?.pauseAnimations(); }, [inView]);

  return (
    <section id="network" className={`network section${inView ? ' live' : ''}`} ref={ref}>
      <header className="section-head reveal">
        <p className="eyebrow">Our Global Network</p>
        <h2>Connected Across Borders.</h2>
        <dl className="stats">
          <div><dd><Counter to={company.stats.countries} run={inView} /></dd><dt>Countries Served</dt></div>
          <div><dd><Counter to={company.stats.ports} run={inView} />+</dd><dt>Ports and Inland Ports</dt></div>
        </dl>
      </header>
      <div className="chips" role="group" aria-label="Operating region">
        <button type="button" className="chip" aria-pressed={!region} onClick={() => { setRegion(null); setName(''); }}>All regions</button>
        {regions.map((r) => <button key={r.id} type="button" className="chip" aria-pressed={r.id === region} onClick={() => { setRegion(r.id); setName(''); }}>{r.name}</button>)}
      </div>
      <figure className="map">
        <div className="map-layers">
        <svg ref={base} viewBox={ALL.join(' ')} aria-hidden="true">
          <path d={graticule} className="graticule" />
          {[9, 5, 2].map((w) => <path key={w} d={coastline} className="contour" strokeWidth={w * k} />)}
          <path d={coastline} className="land" />
        </svg>
        {/* routes live on their own layer, so their motion never repaints the coastline */}
        <svg ref={svg} className="map-over" viewBox={ALL.join(' ')} role="img" aria-label="Map of Sky Bliss ports across the Indian Subcontinent, Gulf, Red Sea, South East Asia and Far East">
          {routes.map((r) => (
            <g key={r.id} className={`sea-route${r.id === current.id ? ' current' : ''}`}>
              <path d={route(seaPaths[r.id])} className="dash-flow" />
              <g>
                <path d="M2.6 0L1 1.1H-2.4V-1.1H1Z" transform={`scale(${k * (r.id === current.id ? 0.8 : 0.55)})`} className="vessel-mark" />
                <animateMotion dur={`${parseInt(r.transitTime) * 3}s`} repeatCount="indefinite" rotate="auto" path={route(seaPaths[r.id])} />
              </g>
            </g>
          ))}
          {allPorts.map((p) => {
            const [x, y] = xy(p.lon, p.lat);
            const dim = shown && !shown.ports.includes(p);
            const label = p.name === name || (!name && (p.name === current.origin || p.name === current.destination));
            return (
              <g key={p.name} className={`port${dim ? ' dim' : ''}${heroPorts.has(p.name) ? ' hero-port' : ''}`} onPointerEnter={() => setName(p.name)} onClick={() => setName(p.name)}>
                <circle cx={x} cy={y} r={2.6 * k} fill="transparent" stroke="none" />
                <circle cx={x} cy={y} r={(heroPorts.has(p.name) ? 0.8 : 0.5) * k} />
                {(label || (shown && !dim)) && <text x={x} y={y - 1.8 * k} fontSize={(label ? 2.6 : 2.1) * k} strokeWidth={0.9 * k}>{p.name}</text>}
              </g>
            );
          })}
        </svg>
        </div>
        <figcaption className="tech">Lines are illustrative paths for the four demo routes, not navigation data or confirmed services. Highlighted: {current.origin} → {current.destination}.</figcaption>
      </figure>
      <ul className="port-list">
        {(shown ? [shown] : regions).map((r) => (
          <li key={r.id}><h3>{r.name}</h3><p>{r.ports.map((p) => p.name).join(' · ')}</p></li>
        ))}
      </ul>
    </section>
  );
}
