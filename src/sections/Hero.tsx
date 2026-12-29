import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, type PointerEvent } from 'react';
import { EquipmentSelector, Legend, RouteSelector } from '../components/booking/Selectors';
import { ContainerArt } from '../components/equipment/ContainerArt';
import { SlotList, Vessel } from '../components/vessel/Vessel';
import { slotLabel } from '../data/vesselSlots';
import { useBooking } from '../hooks/useBooking';
import { MOBILE, useInView, useMedia } from '../hooks/useMedia';
import { goTo } from '../utils/scroll';

export function Chart() {
  return (
    <div className="chart" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#344b60" strokeOpacity=".14">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M-50 ${620 + i * 52} C250 ${540 + i * 44} 430 ${760 + i * 30} 760 ${660 + i * 40} S1300 ${560 + i * 50} 1660 ${650 + i * 40}`} />
          ))}
          <path className="dash-flow" d="M-40 860 C300 780 640 900 900 820 S1400 760 1660 800" strokeOpacity=".35" strokeDasharray="3 9" strokeWidth="2" />
          <g transform="translate(1450 170)">
            <circle r="74" /><circle r="58" strokeDasharray="1 6" />
            <path d="M0-92L9 0L0 92L-9 0ZM-92 0L0-9L92 0L0 9Z" />
          </g>
        </g>
        <g className="coords">
          <text x="40" y="150">18°57′N</text><text x="40" y="600">12°00′N</text>
          <text x="520" y="880">072°57′E</text><text x="1180" y="880">103°48′E</text>
          <text x="1438" y="66">N</text>
        </g>
      </svg>
    </div>
  );
}

export function Hero() {
  const { slot, panelOpen, setPanel, slotId, equipment } = useBooking();
  const mobile = useMedia(MOBILE);
  const root = useRef<HTMLElement>(null);
  const [artRef, artInView] = useInView<HTMLDivElement>();

  // Desktop: the panel follows the crane. On phones it waits for the sticky button.
  useEffect(() => {
    if (!slotId || mobile) return;
    const t = setTimeout(() => setPanel(true), 850);
    return () => clearTimeout(t);
  }, [slotId, mobile, setPanel]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      // Explicit end values, then clearProps so CSS states (dimming, selection) take over.
      const enter = (target: string, from: gsap.TweenVars, duration: number, at: number, stagger = 0) =>
        tl.fromTo(target, { opacity: 0, ...from },
          { opacity: 1, x: 0, y: 0, yPercent: 0, duration, stagger, clearProps: 'opacity,transform' }, at);
      enter('.chart', {}, 0.9, 0);
      enter('.headline .line > span', { opacity: 1, yPercent: 105 }, 0.8, 0.15, 0.12);
      enter('.hero-copy > :not(.headline)', { y: 16 }, 0.5, 0.45, 0.06);
      enter('[data-anim="hull"]', { x: -50, y: 28 }, 1, 0.2);
      enter('[data-anim="bridge"]', { y: -30 }, 0.6, 0.8);
      enter('[data-anim="base"]', {}, 0.8, 0.5);
      enter('[data-anim="slots"]', {}, 0.8, 0.6);
    });
    return () => mm.revert();
  }, []);

  const parallax = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    root.current?.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
    root.current?.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
  };

  return (
    <section id="home" ref={root} className={`hero${panelOpen ? ' panel-open' : ''}`} onPointerMove={parallax}>
      <Chart />
      <div className="hero-copy">
        <p className="eyebrow">NVOCC • India • Gulf • Far East • South East Asia</p>
        <h1 className="headline">
          {['Your container.', 'Your slot.', 'Your sailing.'].map((l) => <span className="line" key={l}><span>{l}</span></span>)}
        </h1>
        <p className="lede">Full container loads and special equipment across 22 countries and 65+ ports in Asia.</p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => goTo('vessel')}>Book a Slot <ArrowRight size={18} /></button>
          <TrackButton />
        </div>
        <p className="hero-tag">Book your slot on the ship, like a flight seat.<br />Pick a route, a box and a position, then ask for a rate.</p>
      </div>
      <div className="planner" id="vessel">
        <RouteSelector />
        <div className="vessel-wrap">
          <Vessel compact={mobile} />
        </div>
        <Legend />
        <div className="selection" role="status">
          {slot ? (
            <>
              <strong>{slotLabel(slot)}</strong>
              <button type="button" className="btn primary small" onClick={() => setPanel(true)}>Request rate</button>
              <SlotDeselect />
            </>
          ) : <span>Tap a mustard slot to select it.</span>}
        </div>
        <SlotList />
        <div className="equipment-bar" ref={artRef}>
          <EquipmentSelector />
          <div className="equipment-feature">
            <ContainerArt type={equipment.id} animate={artInView} />
            <p aria-live="polite"><b>{equipment.name}</b>{equipment.description}<small>{equipment.detail}</small></p>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrackButton() {
  const { setTrackOpen } = useBooking();
  return <button type="button" className="btn outline" onClick={() => setTrackOpen(true)}>Track Shipment</button>;
}
function SlotDeselect() {
  const { slotId, toggleSlot } = useBooking();
  return <button type="button" className="btn text" onClick={() => slotId && toggleSlot(slotId)}>Deselect</button>;
}
