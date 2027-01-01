import { useEffect, useRef } from 'react';

/**
 * The light-grey fabric studio around the page. During the pinned story it lies behind everything; afterwards
 * it moves in front with a window cut out of it, so the rest of the page scrolls inside the same floating frame.
 * Nothing is scaled or trapped: the page keeps native scrolling, anchors and form controls.
 */
export default function Studio() {
  const studio = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = studio.current!, rim = edge.current!;
    let front: boolean | null = null;
    const cut = () => {
      const r = rim.getBoundingClientRect(), q = parseFloat(getComputedStyle(rim).borderTopLeftRadius) || 0;
      const a = (x: number, y: number) => `A${q} ${q} 0 0 1 ${x} ${y}`;
      el.style.clipPath = front
        ? `path(evenodd, "M0 0H${innerWidth}V${innerHeight + 200}H0Z M${r.left + q} ${r.top}H${r.right - q}${a(r.right, r.top + q)}V${r.bottom - q}${a(r.right - q, r.bottom)}H${r.left + q}${a(r.left, r.bottom - q)}V${r.top + q}${a(r.left + q, r.top)}Z")`
        : '';
    };
    const check = () => {
      const home = document.getElementById('home');
      // The services sheet starts to rise one screen before the pinned story ends.
      const now = !home?.dataset.pinned || scrollY >= home.offsetTop + home.offsetHeight - 2 * innerHeight - 2;
      if (now === front) return;
      front = now;
      el.style.zIndex = front ? '30' : '-1';
      rim.style.visibility = front ? 'visible' : 'hidden';
      cut();
    };
    const resize = () => { check(); cut(); };
    check();
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', resize);
    const late = new ResizeObserver(resize);
    late.observe(document.body);
    return () => { removeEventListener('scroll', check); removeEventListener('resize', resize); late.disconnect(); };
  }, []);

  return (
    <>
      <div ref={studio} aria-hidden="true" className="studio pointer-events-none fixed inset-0"><i /><i /></div>
      <div ref={edge} aria-hidden="true" className="frame-box frame-edge pointer-events-none !fixed z-[31]" />
    </>
  );
}
