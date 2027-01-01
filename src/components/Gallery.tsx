import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GALLERY } from '../content';
import { EASE, Reveal, Screen, SplitText } from '../lib/motion';
import Modal from './Modal';

const SHAPES = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-square', 'aspect-[4/3]', 'aspect-[3/4]'];

export default function Gallery() {
  const [at, setAt] = useState<number | null>(null);
  const move = (d: number) => setAt((i) => (i === null ? i : (i + d + GALLERY.length) % GALLERY.length));
  const open = at !== null;

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open]);

  const item = at === null ? null : GALLERY[at];
  const control = 'grid size-12 cursor-pointer place-items-center rounded-full bg-white text-navy transition-colors hover:bg-orange';

  return (
    <Screen id="gallery" className="surface bg-white py-20 lg:py-28">
      <div className="wrap">
        <p className="eyebrow">Gallery</p>
        <h2 className="h2 mt-5 max-w-3xl"><SplitText text="Inside Our World of Logistics." /></h2>
        <ul className="mt-14 columns-2 gap-4 lg:columns-3">
          {GALLERY.map((g, i) => (
            <li key={g.file} className="mb-4 break-inside-avoid">
              <Reveal delay={(i % 3) * 0.08}>
                <button type="button" onClick={() => setAt(i)} className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-mist ${SHAPES[i % SHAPES.length]}`}>
                  <img src={`/img/${g.file}.jpg`} alt={g.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110" />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-navy/85 to-transparent p-3 pt-10 text-left text-xs font-bold text-white sm:p-4 sm:pt-12 sm:text-sm">
                    {g.cat}<Expand size={16} aria-hidden="true" className="shrink-0" />
                  </span>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      {item && (
        <Modal label="Image viewer" onClose={() => setAt(null)} className="w-[min(94vw,70rem)]">
          <figure className="text-white">
            <div className="flex justify-end pb-3"><button type="button" aria-label="Close" onClick={() => setAt(null)} className={control}><X /></button></div>
            <div className="grid h-[65svh] place-items-center">
              <AnimatePresence mode="wait">
                <motion.img key={item.file} src={`/img/${item.file}.jpg`} alt={item.alt} className="max-h-[65svh] max-w-full rounded-2xl object-contain"
                  initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} />
              </AnimatePresence>
            </div>
            <figcaption className="mt-4 flex items-center justify-between gap-4">
              <button type="button" aria-label="Previous image" onClick={() => move(-1)} className={control}><ChevronLeft /></button>
              <p className="text-center text-sm" aria-live="polite">{item.alt}<span className="block text-white/60">{at! + 1} / {GALLERY.length}</span></p>
              <button type="button" aria-label="Next image" onClick={() => move(1)} className={control}><ChevronRight /></button>
            </figcaption>
          </figure>
        </Modal>
      )}
    </Screen>
  );
}
