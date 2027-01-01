import { motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import Logo from './Logo';

const RISE = { duration: 0.75, ease: [0.76, 0, 0.24, 1] as const };

/** Four orange panels that lift one after another, left first, carrying the logo up with them. */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const still = useReducedMotion();
  useEffect(() => {
    const t = setTimeout(onDone, still ? 200 : 1300);
    return () => clearTimeout(t);
  }, [onDone, still]);

  return (
    <motion.div className="fixed inset-0 z-[100]" role="status" aria-label="Loading Sky Bliss" exit={{ transition: { staggerChildren: 0.08 } }}>
      <div className="absolute inset-0 flex">
        {[0, 1, 2, 3].map((i) => (
          <motion.div key={i} className="h-full flex-1 border-r border-navy/10 bg-orange" exit={still ? { opacity: 0 } : { y: '-101%', transition: RISE }} />
        ))}
      </div>
      <motion.div className="relative grid h-full place-items-center" exit={still ? { opacity: 0 } : { y: '-100vh', transition: { ...RISE, delay: 0.08 } }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Logo light className="h-16 sm:h-20" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
