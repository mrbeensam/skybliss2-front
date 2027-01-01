import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;

type Offset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

/** 0 → 1 as the element scrolls into view, and back again on the way up. Always 1 with reduced motion. */
export function useScrub(ref: RefObject<HTMLElement | null>, offset: Offset = ['start 96%', 'start 66%']) {
  const still = useReducedMotion();
  const done = useMotionValue(1);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return still ? done : scrollYProgress;
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useScrub(ref);
  const opacity = useTransform(p, [delay, Math.min(1, delay + 0.75)], [0, 1]);
  const y = useTransform(p, [delay, 1], [48, 0]);
  // The outer box is measured, the inner one moves.
  return <div ref={ref} className={className}><motion.div className="h-full" style={{ opacity, y }}>{children}</motion.div></div>;
}

function Word({ p, from, to, children }: { p: MotionValue<number>; from: number; to: number; children: string }) {
  const y = useTransform(p, [from, to], ['125%', '0%']);
  return (
    <span className="inline-block overflow-hidden pb-[.24em] -mb-[.24em] align-bottom">
      <motion.span className="inline-block" style={{ y }}>{children}</motion.span>
    </span>
  );
}

/** Word-by-word rise from behind a mask, tied to scroll. Screen readers get the sentence once. */
export function SplitText({ text, progress, range = [0, 1] }: { text: string; progress?: MotionValue<number>; range?: [number, number] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const own = useScrub(ref);
  const p = progress ?? own;
  const words = text.split(' ');
  const step = (range[1] - range[0]) / (words.length + 1);
  return (
    <span ref={ref} className="block">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => <span key={i}><Word p={p} from={range[0] + i * step} to={range[0] + (i + 2) * step}>{word}</Word>{' '}</span>)}
      </span>
    </span>
  );
}

// Container-shaped hexagon that opens to the full frame.
const CLOSED = 'polygon(12% 28%, 58% 14%, 88% 24%, 88% 76%, 56% 88%, 12% 74%)';
const OPEN = 'polygon(0% 0%, 58% 0%, 100% 0%, 100% 100%, 56% 100%, 0% 100%)';

/** Photograph with a scroll-driven mask and gentle parallax. */
export function MaskImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const open = useScrub(ref, ['start 95%', 'start 35%']);
  const through = useScrub(ref, ['start end', 'end start']);
  const still = useReducedMotion();
  const clipPath = useTransform(open, [0, 1], [CLOSED, OPEN]);
  const panel = useTransform(open, [0.12, 0.85], ['0%', '-102%']);
  const y = useTransform(through, [0, 1], still ? ['0%', '0%'] : ['-7%', '7%']);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div className="relative h-full w-full overflow-hidden" style={{ clipPath }}>
        <motion.img src={src} alt={alt} loading="lazy" decoding="async" style={{ y, scale: 1.16 }} className="h-full w-full object-cover" />
        {/* an orange sheet slides off the picture */}
        {!still && <motion.div aria-hidden="true" style={{ y: panel }} className="absolute inset-0 bg-orange shadow-[0_10px_40px_rgb(60_12_0/.5)]" />}
      </motion.div>
    </div>
  );
}

/** A page section that arrives as a physical sheet: tipped back and smaller, then flat. The outer box stays put for anchors. */
export function Screen({ children, className = '', ...rest }: { children: ReactNode; className?: string; id?: string; 'aria-labelledby'?: string }) {
  const ref = useRef<HTMLElement>(null);
  const p = useScrub(ref, ['start 100%', 'start 45%']);
  const scale = useTransform(p, [0, 1], [0.9, 1]);
  const rotateX = useTransform(p, [0, 1], [9, 0]);
  const y = useTransform(p, [0, 1], [70, 0]);
  return (
    <section ref={ref} {...rest}>
      <motion.div className={className} style={{ scale, rotateX, y, transformPerspective: 1400, transformOrigin: '50% 0%' }}>{children}</motion.div>
    </section>
  );
}

export function Counter({ to, suffix = '', progress }: { to: number; suffix?: string; progress?: MotionValue<number> }) {
  const ref = useRef<HTMLSpanElement>(null);
  const own = useScrub(ref);
  const text = useTransform(progress ?? own, (v) => `${Math.round(Math.min(1, Math.max(0, v)) * to)}${suffix}`);
  return (
    <span ref={ref}>
      <span className="sr-only">{to}{suffix}</span>
      <motion.span aria-hidden="true" className="tabular-nums">{text}</motion.span>
    </span>
  );
}

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}
