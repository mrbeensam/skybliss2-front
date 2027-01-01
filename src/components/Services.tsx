import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { SERVICE_CARDS } from '../content';
import { EASE, Reveal, SplitText, useMedia } from '../lib/motion';
import Modal from './Modal';

type Service = (typeof SERVICE_CARDS)[number];

/** White sheet of service rows; a tilted photograph pops up and follows the cursor. */
export default function Services({ onEnquire }: { onEnquire: (service: string) => void }) {
  const [open, setOpen] = useState<Service | null>(null);
  const [hover, setHover] = useState<Service | null>(null);
  const fine = useMedia('(pointer: fine) and (min-width: 900px)');
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 26 });
  const sy = useSpring(y, { stiffness: 220, damping: 26 });

  return (
    <section id="services" className="sheet relative z-10 rounded-t-[2rem] bg-mist pt-24 pb-20 shadow-[0_-30px_60px_-30px_rgb(16_27_43/.35)] lg:pb-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          <p className="eyebrow h-fit">Our Services</p>
          <div>
            <h2 className="h2 max-w-3xl"><SplitText text="Comprehensive Logistics Solutions." /></h2>
            <p className="mt-5 max-w-xl text-lg text-slate">From container shipping to specialised cargo handling, we deliver reliable and customised logistics solutions for international trade.</p>
            <a href="#contact" className="btn btn-dark mt-7">Request a Quote <ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        </div>

        <ul className="mt-16 border-t border-navy/15" onPointerMove={(e) => { x.set(e.clientX); y.set(e.clientY); }}
          onPointerEnter={(e) => { x.jump(e.clientX); y.jump(e.clientY); sx.jump(e.clientX); sy.jump(e.clientY); }} onPointerLeave={() => setHover(null)}>
          {SERVICE_CARDS.map((s, i) => {
            const active = hover?.name === s.name;
            return (
              <li key={s.name} className="border-b border-navy/15">
                <Reveal>
                <button type="button" onClick={() => setOpen(s)} onPointerEnter={() => setHover(s)} onFocus={() => setHover(s)} onBlur={() => setHover(null)}
                  className={`grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 py-6 text-left transition-opacity duration-300 md:grid-cols-[18rem_1fr_auto] lg:grid-cols-[22rem_1fr_auto] ${hover && !active ? 'opacity-45' : ''}`}>
                  <img src={`/img/${s.image}.jpg`} alt="" loading="lazy" className="size-16 rounded-xl object-cover md:hidden" />
                  <span className={`font-display text-xl transition-[font-weight,translate] duration-300 md:text-2xl ${active ? 'translate-x-2 font-extrabold' : 'font-semibold'}`}>{s.name}</span>
                  <span className="flex flex-wrap gap-2 max-md:order-last max-md:col-span-3">
                    {s.tags.map((t, k) => (
                      <span key={t} style={{ transitionDelay: `${k * 50}ms` }} className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors ${active ? 'border-navy text-navy' : 'border-navy/20 text-slate'}`}>{t}</span>
                    ))}
                  </span>
                  <Plus aria-hidden="true" className={`transition-transform duration-300 ${active ? 'rotate-90 text-orange' : ''}`} />
                </button>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>

      {fine && (
        <motion.div aria-hidden="true" style={{ x: sx, y: sy }} className="pointer-events-none fixed left-0 top-0 z-30">
          <AnimatePresence>
            {hover && !open && (
              <motion.img key={hover.image} src={`/img/${hover.image}.jpg`} alt="" className="absolute -left-24 -top-32 h-64 w-48 max-w-none object-cover shadow-2xl"
                initial={{ scale: 0, rotate: -8 }} animate={{ scale: 1, rotate: 6 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} />
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {open && (
        <Modal label={open.name} onClose={() => setOpen(null)} className="w-[min(92vw,40rem)]">
          <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: EASE }} data-lenis-prevent className="max-h-[88svh] overflow-y-auto rounded-3xl bg-white text-navy">
            <div className="relative">
              <img src={`/img/${open.image}.jpg`} alt="" className="aspect-[16/9] w-full object-cover" />
              <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute right-3 top-3 grid size-11 cursor-pointer place-items-center rounded-full bg-white shadow-lg"><X /></button>
            </div>
            <div className="p-7 sm:p-9">
              <h3 className="text-2xl font-extrabold">{open.name}</h3>
              <p className="mt-4 font-medium leading-relaxed">{open.summary}</p>
              <p className="mt-3 leading-relaxed text-slate">{open.detail}</p>
              <a href="#contact" className="btn btn-orange mt-7" onClick={() => { const name = open.name; setOpen(null); onEnquire(name); }}>Enquire about this service</a>
            </div>
          </motion.div>
        </Modal>
      )}
    </section>
  );
}
