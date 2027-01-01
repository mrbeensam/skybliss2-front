import { useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { useState } from 'react';
import { COMPANY, NAV, SERVICE_CARDS, tel } from '../content';
import Finale from './Finale';
import Logo from './Logo';

const ICON = { width: 18, height: 18, viewBox: '0 0 24 24', 'aria-hidden': true } as const;

export default function Footer({ onService }: { onService: (name: string) => void }) {
  const social = 'grid size-11 place-items-center rounded-full border border-white/20 transition-colors hover:border-orange hover:bg-orange hover:text-navy';

  return (
    <footer className="bg-mist pt-3">
      <Finale />

      <div className="bg-navy pt-16 pb-24 text-white/75 sm:pb-10">
        <div className="wrap grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_1.1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed">NVOCC and logistics partner for container shipping, special equipment and project cargo across Asia.</p>
            <div className="mt-6 flex gap-3">
              <a className={social} href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Sky Bliss on LinkedIn">
                <svg {...ICON} fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.05c.53-.95 1.83-1.95 3.76-1.95 4.02 0 4.76 2.5 4.76 5.76V21h-4v-5.4c0-1.29-.02-2.95-1.9-2.95-1.9 0-2.2 1.4-2.2 2.85V21h-4V9.5h-.27Z" /></svg>
              </a>
              <a className={social} href={COMPANY.instagram} target="_blank" rel="noopener noreferrer" aria-label="Sky Bliss on Instagram">
                <svg {...ICON} fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" strokeLinecap="round" /></svg>
              </a>
            </div>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-sm font-extrabold uppercase tracking-widest text-white">Explore</h2>
            <ul className="mt-5 space-y-3 text-sm">{NAV.map(([id, l]) => <li key={id}><a href={`#${id}`} className="hover:text-orange">{l}</a></li>)}</ul>
          </nav>
          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-widest text-white">Services</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {SERVICE_CARDS.map((s) => <li key={s.name}><a href="#contact" onClick={() => onService(s.name)} className="hover:text-orange">{s.name}</a></li>)}
            </ul>
          </div>
          <div className="text-sm leading-relaxed">
            <h2 className="font-extrabold uppercase tracking-widest text-white">Contact</h2>
            <address className="mt-5 space-y-3 not-italic">
              <p>{COMPANY.address[0]} {COMPANY.address[1]}</p>
              {COMPANY.phones.map((p) => <a key={p} href={tel(p)} className="block hover:text-orange">{p}</a>)}
              <a href={`mailto:${COMPANY.email}`} className="block hover:text-orange">{COMPANY.email}</a>
            </address>
          </div>
        </div>
        <p className="wrap mt-14 border-t border-white/10 pt-6 text-xs">© {new Date().getFullYear()} {COMPANY.name}. {COMPANY.legal} All rights reserved.</p>
      </div>
    </footer>
  );
}

export function ScrollTop() {
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  const lenis = useLenis();
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > window.innerHeight));
  return (
    <button type="button" aria-label="Scroll to top" inert={!show}
      onClick={() => (lenis ? lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0 }))}
      className={`fixed bottom-[calc(var(--fy)+1rem)] right-[calc(var(--fx)+1rem)] z-40 grid size-12 cursor-pointer place-items-center rounded-full bg-orange text-navy shadow-xl transition-all duration-300 ${show ? 'opacity-100' : 'translate-y-4 opacity-0'}`}>
      <ArrowUp />
    </button>
  );
}
