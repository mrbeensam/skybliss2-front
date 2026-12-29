import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MOBILE, REDUCED, useMedia } from '../hooks/useMedia';
import { goTo } from '../utils/scroll';
import { StoryMap } from './story/StoryMap';
import { World, createPainter } from './story/World';
import { useBooking } from '../hooks/useBooking';
import './story/story.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * A typical NVOCC shipment, told with one container. The order is standard industry practice,
 * not a published Sky Bliss procedure: to be confirmed before going live.
 */
const chapters = [
  { short: 'Enquiry', title: 'Your enquiry', text: 'You choose the route, the equipment and a slot, and ask for a rate.', still: -0.3 },
  { short: 'Booking', title: 'Quote and booking', text: 'As your NVOCC, Sky Bliss arranges carrier space and equipment, then confirms the booking.', still: 0.7 },
  { short: 'Factory', title: 'Loading your cargo', text: 'Cargo is prepared at the works, stuffed into your container, and the doors are sealed.', still: 1.55 },
  { short: 'Truck', title: 'Onto the road', text: 'The loaded container is lifted onto a truck and leaves for the port.', still: 2.55 },
  { short: 'Port', title: 'At the terminal gate', text: 'Export customs is cleared and the truck is checked in to the terminal.', still: 3.5 },
  { short: 'Loading', title: 'Craned aboard', text: 'The container is lifted into its slot on the vessel, and the bill of lading follows.', still: 4.55 },
  { short: 'Ocean', title: 'From slot to sailing', text: 'Full and less-than-container loads move by sea across the Indian Subcontinent, the Gulf and Asia.', still: 5.6 },
  { short: 'Route', title: 'Across borders', text: 'The voyage on your selected route. The line is illustrative, not navigation data.', still: 6.55 },
  { short: 'Destination', title: 'Discharge', text: 'The container is discharged, import clearance is coordinated, and a truck takes it on.', still: 7.55 },
  { short: 'Delivery', title: 'Delivered', text: 'The cargo is unloaded at the warehouse and the empty container goes back.', still: 8.6 },
];

/** Timeline moment at which the first chapter starts: the shipper's enquiry runs before t = 0. */
const START = -1;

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
  const mapped = still === undefined || (still > 6 && still < 7);
  useLayoutEffect(() => {
    if (!size) return;
    const paint = createPainter(ref.current!, size.k, size.anchor);
    if (still !== undefined) paint(still); else onReady?.(paint);
  }, [size, still, onReady, route]);
  return (
    <div className="story-view" ref={ref} aria-hidden="true">
      <div className="story-sea"><div className="story-ripples" /></div>
      {size && <World k={size.k} />}
      {mapped && <StoryMap />}
    </div>
  );
}

function Caption({ i }: { i: number }) {
  const c = chapters[i];
  return (
    <>
      <p className="eyebrow">Step {i + 1} of {chapters.length} · {c.short}</p>
      <h3>{c.title}</h3>
      <p>{c.text}</p>
      {(i === 0 || i === chapters.length - 1) && <button type="button" className="btn primary small" onClick={() => goTo('vessel')}>Choose your slot</button>}
    </>
  );
}

export function Story() {
  const reduced = useMedia(REDUCED);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const travel = () => root.current!.offsetHeight - stage.current!.offsetHeight;
  const [step, setStep] = useState(0);
  const painter = useRef<(t: number) => void>(null);
  const state = useRef({ t: START });
  const [onReady] = useState(() => (paint: (t: number) => void) => { painter.current = paint; paint(state.current.t); });

  useEffect(() => {
    if (reduced) return;
    const draw = (progress: number) => {
      state.current.t = START + progress * chapters.length;
      painter.current?.(state.current.t);
      setStep(Math.min(chapters.length - 1, Math.floor(state.current.t - START + 0.05)));
    };
    const trigger = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: () => '+=' + travel(),
      onUpdate: (self) => draw(self.progress),
      onRefresh: (self) => draw(self.progress),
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
    };
  }, [reduced]);

  const jump = (i: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + travel() * ((chapters[i].still - START) / chapters.length), behavior: 'smooth' });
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
          <div className="story-caption" key={step}><Caption i={step} /></div>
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
