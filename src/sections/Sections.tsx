import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { ContainerArt } from '../components/equipment/ContainerArt';
import { ServiceScene } from '../components/ui/Scenes';
import { company } from '../data/company';
import { equipment } from '../data/equipment';
import { services } from '../data/services';
import { useInView } from '../hooks/useMedia';
import type { EquipmentId } from '../types';
import { goTo } from '../utils/scroll';

export function Specialists() {
  const [pick, setPick] = useState<EquipmentId>('hc40');
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const item = equipment.find((e) => e.id === pick)!;
  return (
    <section id="about" className="specialists section">
      <div className="reveal">
        <p className="eyebrow">About Sky Bliss</p>
        <h2>Specialists in Container Shipping</h2>
        <p className="lede">{company.intro}</p>
        <ul className="capabilities">
          {['NVOCC operations', 'Full container loads', 'Special equipment', 'International cargo transportation', 'Shipping coordination', 'Freight solutions'].map((c) => <li key={c}>{c}</li>)}
        </ul>
        <div className="purpose">
          <div><h3>Mission</h3><p>{company.mission}</p></div>
          <div><h3>Vision</h3><p>{company.vision}</p></div>
        </div>
      </div>
      <div className={`showcase${inView ? ' live' : ''}`} ref={ref}>
        <p className="showcase-no" aria-hidden="true">{String(equipment.indexOf(item) + 1).padStart(2, '0')}</p>
        <ContainerArt type={pick} animate={inView} />
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <p className="tech">{item.detail}</p>
        <div className="chips" role="group" aria-label="Explore container types">
          {equipment.map((e) => <button key={e.id} type="button" className="chip" aria-pressed={e.id === pick} onClick={() => setPick(e.id)}>{e.name}</button>)}
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const [active, setActive] = useState(0);
  const [ref, inView] = useInView<HTMLElement>(0.1);
  return (
    <section id="services" className={`services section${inView ? ' live' : ''}`} ref={ref}>
      <header className="section-head reveal">
        <p className="eyebrow">Our Services</p>
        <h2>Built to Move Your Business.</h2>
      </header>
      <ul className="service-grid">
        {services.map((s, i) => (
          <li key={s.id} className={i === active ? 'active' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}>
            <button type="button" aria-expanded={i === active} onClick={() => setActive(i)} onFocus={() => setActive(i)}>
              <span className="no">{String(i + 1).padStart(2, '0')}</span>
              <span className="name">{s.name}</span>
            </button>
            <ServiceScene kind={s.id} />
            <p>{s.summary}</p>
            <div className="more"><div>
              <p>{s.detail}</p>
              <a tabIndex={i === active ? 0 : -1} href={`mailto:${company.email}?subject=${encodeURIComponent(`Enquiry — ${s.name}`)}`}>
                Enquire about {s.name} <ArrowRight size={16} />
              </a>
            </div></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const strengths: [string, string, string][] = [
  ['Flexibility', 'Adjust equipment, routes and schedules as weather, labour conditions or customer requirements change.', 'M4 24c6-8 12 8 18 0s12 8 18 0M4 14c6-8 12 8 18 0s12 8 18 0M4 34c6-8 12 8 18 0s12 8 18 0'],
  ['Innovative problem-solving', 'Review each movement and develop practical options for the customer’s cargo and operating costs.', 'M22 4v36M4 22h36M22 10l5 12-5 12-5-12z'],
  ['Traceability', 'Follow cargo progress and coordinate information across the transport chain.', 'M6 36C12 14 24 34 38 8M6 36h.1M22 24h.1M38 8h.1'],
  ['Experience', 'Draw on the team’s shipping experience to plan equipment, documentation and cargo handovers.', 'M22 8a5 5 0 100-.1M22 13v27M10 20h24M6 28c2 16 30 16 32 0'],
  ['Customised logistics solutions', 'Match the route, equipment and transport modes to the consignment and its delivery requirements.', 'M4 14h36v18H4zM11 14v18M18 14v18M26 14v18M33 14v18'],
];

export function Why() {
  const [ref, inView] = useInView<HTMLElement>(0.2);
  return (
    <section id="why" className={`why section${inView ? ' live' : ''}`} ref={ref}>
      <header className="section-head reveal">
        <p className="eyebrow">Why Sky Bliss</p>
        <h2>More Than Shipping. A Partner in Every Move.</h2>
      </header>
      <ol>
        {strengths.map(([name, text, d], i) => (
          <li key={name} className="reveal">
            <span className="big" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <svg viewBox="0 0 44 44" aria-hidden="true"><path className="draw" d={d} /></svg>
            <h3>{name}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FinalCta() {
  const [ref, inView] = useInView<HTMLElement>(0.25);
  return (
    <section id="contact" className={`final${inView ? ' live' : ''}`} ref={ref}>
      <svg className="converge" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {['M-20 80C300 80 500 300 800 500', 'M-20 520C260 540 520 360 800 500', 'M1620 60C1300 90 1100 300 800 500', 'M1620 500C1340 520 1080 370 800 500'].map((d) => (
          <g key={d}>
            <path d={d} className="dash-flow" />
            <circle r="5"><animateMotion dur="9s" repeatCount="indefinite" path={d} /></circle>
          </g>
        ))}
        {[560, 585].map((y) => <path key={y} className="swell" d={`M-100 ${y}q100-28 200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0`} />)}
      </svg>
      <div className="final-ship" aria-hidden="true"><ServiceScene kind="nvocc" /></div>
      <div className="final-copy reveal">
        <p className="eyebrow">Move Your Cargo.</p>
        <h2>Let’s Get It Moving.</h2>
        <p>Connect with Sky Bliss Shipping Agency to discuss your cargo requirements, preferred shipping routes, equipment needs, and freight quotation.</p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => goTo('vessel')}>Book a Slot <ArrowRight size={18} /></button>
          <a className="btn outline light" href={`mailto:${company.email}?subject=${encodeURIComponent('Freight Quotation Request')}`}>Get a Freight Quote</a>
        </div>
      </div>
      <dl className="contacts">
        <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
        <div><dt>Phone</dt><dd>{company.phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>)}</dd></div>
        <div><dt>WhatsApp</dt><dd>{company.whatsapp ? <a href={`https://wa.me/${company.whatsapp}`} target="_blank" rel="noopener noreferrer">Chat with us</a> : 'Number awaiting confirmation'}</dd></div>
        <div><dt>Head office</dt><dd>{company.address}</dd></div>
      </dl>
    </section>
  );
}
