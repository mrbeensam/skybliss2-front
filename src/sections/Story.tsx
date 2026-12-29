import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MOBILE, REDUCED, useMedia } from '../hooks/useMedia';
import { goTo } from '../utils/scroll';
import { routes } from '../data/routes';
import { slotById, slotLabel } from '../data/vesselSlots';
import { deck } from './story/timeline';
import { StoryMap } from './story/StoryMap';
import { PortStage } from './story/port/PortStage';
import { World, createPainter } from './story/World';
import { useBooking } from '../hooks/useBooking';
import './story/story.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * A typical NVOCC shipment, told with one container. The order is standard industry practice,
 * not a published Sky Bliss procedure: to be confirmed before going live.
 */
const chapters = [
  { short: 'Collection', title: 'Collect the packages', text: 'Choose the shipping route. A delivery truck backs up to the pickup dock, takes the packages and closes its rear shutter for the drive to the warehouse.', still: 0.82 },
  { short: 'Warehouse', title: 'Consolidate the shipment', text: 'A forklift unloads the delivery truck at the receiving bay. The warehouse checks and straps the packages while a separate tractor brings the empty shipping container.', still: 1.55 },
  { short: 'Truck', title: 'Onto the road', text: 'The forklift places the consolidated pallet inside the trailer-mounted container. The doors close, the seal is fitted and the tractor heads to port.', still: 2.87 },
  { short: 'Port', title: 'At the terminal gate', text: 'Export customs is cleared and the truck is checked in to the terminal.', still: 3.5 },
  { short: 'Loading', title: 'Craned aboard', text: 'The container is lifted into its slot on the vessel, and the bill of lading follows.', still: 4.55 },
  { short: 'Ocean', title: 'From slot to sailing', text: 'The vessel clears the harbour. Your sealed container stays in its assigned slot for the crossing.', still: 5.6 },
  { short: 'Route', title: 'Across borders', text: 'The voyage on your selected route. The line is illustrative, not navigation data.', still: 6.55 },
  { short: 'Destination', title: 'Discharge', text: 'The container is discharged, import clearance is coordinated, and a truck takes it on.', still: 7.55 },
  { short: 'Delivery', title: 'Delivered', text: 'The cargo is unloaded at the warehouse and the empty container goes back.', still: 8.81 },
];

const START = 0;

function useAssignedSlot() {
  const { route, slot, equipmentId } = useBooking();
  return slot ?? route.availableSlotIds.map(slotById).find(s => s.equipment.includes(equipmentId))!;
}

/** Drawing scale for a stage of this size, and where the camera's focus sits in it. */
function fit(el: HTMLElement, mobile: boolean): { k: number; anchor: [number, number] } {
  const w = el.clientWidth, h = el.clientHeight;
  return mobile
    ? { k: Math.max(0.5, Math.min(w / 400, h / 600)), anchor: [0.46, 0.6] }
    : { k: Math.max(0.6, Math.min(1.7, Math.min(w / 820, h / 560))), anchor: [0.6, 0.64] };
}

/** One stage. With `still` set it shows a single frame; otherwise the parent drives it. */
function Stage({ still, onReady }: { still?: number; onReady?: (paint: (t: number) => void) => void }) {
  const mobile = useMedia(MOBILE);
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ k: number; anchor: [number, number] } | null>(null);
  useLayoutEffect(() => {
    const measure = () => setSize((old) => {
      const next = fit(ref.current!, mobile);
      return old && Math.abs(old.k - next.k) < 0.01 ? { ...old, anchor: next.anchor } : next;
    });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [mobile]);
  const { route } = useBooking();
  const assigned = useAssignedSlot();
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: '700px' });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const time = useRef(0);
  const port = useRef<((t: number) => void) | null>(null);
  const mapped = still === undefined || (still > 6 && still < 7);
  useLayoutEffect(() => {
    if (!size || !near) return;
    const paint = createPainter(ref.current!, size.k, size.anchor, deck.at(assigned));
    if (still !== undefined) paint(still);
    else onReady?.((t) => { paint(t); time.current = t; port.current?.(t); });
  }, [size, still, onReady, route, assigned, near]);
  return (
    <div className="story-view" ref={ref} aria-hidden="true">
      {near && <div className="story-sea"><div className="story-ripples" /></div>}
      {near && size && <World k={size.k} />}
      {near && mapped && <StoryMap />}
      {near && still === undefined && <PortStage time={time} listener={port} slot={assigned} />}
    </div>
  );
}

function Caption({ i, confirmed = true }: { i: number; confirmed?: boolean }) {
  const c = chapters[i];
  const { route, setRoute } = useBooking();
  const assigned = useAssignedSlot();
  return (
    <>
      <p className="eyebrow">Step {i + 1} of {chapters.length} · {c.short}</p>
      <h3>{c.title}</h3>
      <p>{i === 4 ? `The quay crane lowers your container into ${slotLabel(assigned)}. Once aboard, the bill of lading follows.` : i === 6 ? `${route.origin} to ${route.destination}. Follow the vessel along the illustrated sea passage.` : c.text}</p>
      {i === 0 && <label className="story-route">Shipping route
        <select value={route.id} onChange={event => setRoute(routes.find(r => r.id === event.target.value)!.id)}>
          {routes.map(r => <option key={r.id} value={r.id}>{r.origin} &rarr; {r.destination}</option>)}
        </select>
      </label>}
      <small className="manifest-id">{i === 0 && confirmed && 'Booking confirmed \u00b7 '}SBXU 876062 &middot; {route.destination}</small>
      {(i === chapters.length - 1) && <button type="button" className="btn primary small" onClick={() => goTo('vessel')}>Choose your slot</button>}
    </>
  );
}

export function Story() {
  const reduced = useMedia(REDUCED);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const travel = () => root.current!.offsetHeight - stage.current!.offsetHeight;
  const [confirmed, setConfirmed] = useState(false);
  const [step, setStep] = useState(0);
  const painter = useRef<(t: number) => void>(null);
  const state = useRef({ t: START });
  const [onReady] = useState(() => (paint: (t: number) => void) => { painter.current = paint; paint(state.current.t); });

  useEffect(() => {
    if (reduced) return;
    const draw = (progress: number) => {
      state.current.t = START + progress * chapters.length;
      painter.current?.(state.current.t);
      setConfirmed(state.current.t >= 0.62);
      setStep(Math.min(chapters.length - 1, Math.floor(state.current.t - START)));
    };
    const playhead = { progress: 0 };
    const animation = gsap.to(playhead, { progress: 1, ease: 'none', paused: true, onUpdate: () => draw(playhead.progress) });
    const trigger = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: () => '+=' + travel(),
      animation, scrub: 0.22,
    });
    const observer = new ResizeObserver(() => trigger.refresh());
    observer.observe(root.current!);
    observer.observe(document.querySelector('.hero')!);
    // The lazy section may mount after native scroll restoration on reload.
    const storageKey = 'skybliss.journeyProgress';
    const remember = () => {
      const progress = -root.current!.getBoundingClientRect().top / travel();
      try {
        if (progress >= 0 && progress <= 1) sessionStorage.setItem(storageKey, String(progress));
        else sessionStorage.removeItem(storageKey);
      } catch { /* Storage can be disabled by the browser. */ }
    };
    let saved: string | null = null;
    try { saved = sessionStorage.getItem(storageKey); } catch { /* Use native restoration. */ }
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    let active = true;
    if (navigation?.type === 'reload' && saved !== null) {
      const progress = Number(saved);
      document.fonts.ready.then(() => {
        if (!active || !(progress >= 0 && progress <= 1)) return;
        trigger.refresh();
        window.scrollTo(0, trigger.start + progress * travel());
        ScrollTrigger.update();
        sessionStorage.removeItem(storageKey);
      });
    }
    window.addEventListener('pagehide', remember);
    return () => {
      active = false;
      window.removeEventListener('pagehide', remember);
      observer.disconnect();
      trigger.kill();
      animation.kill();
    };
  }, [reduced]);

  const jump = (i: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + travel() * ((i === 0 ? 0 : chapters[i].still - START) / chapters.length), behavior: 'smooth' });
  };

  const header = (
    <header className="section-head">
      <p className="eyebrow">The Freight Journey</p>
      <h2 id="story-title">From the First Mile to the Final Destination.</h2>
      <p className="story-note">Follow one container through a typical shipment. Illustrative animation, not live tracking.</p>
    </header>
  );

  if (reduced) {
    return (
      <section id="journey" className="story story-still section" aria-labelledby="story-title">
        {header}
        <ol>
          {chapters.map((c, i) => <li key={c.short}><Stage still={c.still} /><div><Caption i={i} /></div></li>)}
        </ol>
      </section>
    );
  }

  return (
    <section id="journey" aria-labelledby="story-title">
      <div className="story section">{header}</div>
      <div className="story-track" ref={root}>
        <div className="story-stage" ref={stage}>
          <Stage onReady={onReady} />
          <div className="story-caption"><Caption i={step} confirmed={confirmed} /></div>
          <nav className="story-nav" aria-label="Shipment steps">
            <button type="button" className="story-arrow" disabled={step === 0} onClick={() => jump(step - 1)} aria-label="Previous step">‹</button>
            <ol>
              {chapters.map((c, i) => (
                <li key={c.short}><button type="button" aria-current={i === step ? 'step' : undefined} className={i < step ? 'past' : ''} onClick={() => jump(i)}><i />{c.short}</button></li>
              ))}
            </ol>
            <span className="story-count">{step + 1} / {chapters.length}</span>
            <button type="button" className="story-arrow" disabled={step === chapters.length - 1} onClick={() => jump(step + 1)} aria-label="Next step">›</button>
          </nav>
          <a className="story-skip" href="#about">Skip the journey</a>
        </div>
      </div>
    </section>
  );
}
