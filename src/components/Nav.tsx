import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { COMPANY, NAV, tel } from '../content';
import { EASE } from '../lib/motion';
import { DARK_END, HERO_END } from '../scene/beats';
import Logo from './Logo';

/** Full bar on the hero; after that it gathers into a small centred pill, as in the reference. */
export default function Nav() {
  const compactAt = () => window.innerHeight * (document.getElementById('home')?.dataset.pinned ? HERO_END : 0.35);
  const isDark = () => !!document.getElementById('home')?.dataset.pinned && window.scrollY < window.innerHeight * DARK_END;
  const [pill, setPill] = useState(false);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => { setPill(y > compactAt()); setDark(isDark()); });
  useEffect(() => { setPill(window.scrollY > compactAt()); setDark(isDark()); }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const close = () => setOpen(false);
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-[calc(var(--fx)+.5rem)] pt-[calc(var(--fy)+.5rem)]">
      <motion.div layout transition={{ duration: 0.6, ease: EASE }} style={{ borderRadius: 16 }}
        className={`pointer-events-auto flex h-14 items-center justify-between gap-3 ${pill ? 'bg-white/80 px-3 shadow-lg backdrop-blur-md' : `w-full max-w-[90rem] px-2 transition-colors duration-300 sm:px-5 ${dark ? 'text-white' : ''}`}`}>
        <motion.a layout="position" href="#home" onClick={close} className="shrink-0"><Logo light={dark && !pill} className="h-8 sm:h-10" /></motion.a>
        {!pill && (
          <motion.nav aria-label="Main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hidden items-center gap-7 xl:flex">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="group relative py-2 text-sm font-semibold">
                {label}<span className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 bg-orange transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            ))}
          </motion.nav>
        )}
        <motion.div layout="position" className="flex items-center gap-2 sm:gap-4">
          {!pill && (
            <a href={tel(COMPANY.phones[0])} className="hidden items-center gap-2 text-sm font-semibold whitespace-nowrap md:flex">
              <Phone size={16} className="text-orange" aria-hidden="true" />{COMPANY.phones[0]}
            </a>
          )}
          <button type="button" className={`grid size-11 cursor-pointer place-items-center ${pill ? '' : 'xl:hidden'}`} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
          <a href="#contact" onClick={close} className="btn btn-dark !min-h-10 !rounded-lg !px-4 max-[359px]:hidden">Get a Quote</a>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.nav id="site-menu" aria-label="Menu" data-lenis-prevent
            className="pointer-events-auto absolute left-1/2 top-[calc(var(--fy)+4.75rem)] max-h-[calc(100svh-6rem)] w-[min(92vw,26rem)] -translate-x-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.5, ease: EASE }}>
            {NAV.map(([id, label], i) => (
              <motion.a key={id} href={`#${id}`} onClick={close} className="block border-b border-navy/10 py-3 font-display text-2xl font-bold hover:text-orange"
                initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05, duration: 0.5, ease: EASE }}>
                {label}
              </motion.a>
            ))}
            <div className="mt-5 grid gap-2">
              {COMPANY.phones.map((p) => <a key={p} href={tel(p)} className="btn border border-navy/20 hover:text-white">{p}</a>)}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
