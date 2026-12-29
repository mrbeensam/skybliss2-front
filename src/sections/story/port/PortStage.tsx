/** Lays the 3D loading scene over the drawn stage during chapter 5. Three.js loads only when the journey is near.
 *  Until it is ready, or if WebGL or a texture fails, the drawn scene underneath simply stays. */
import { useEffect, useRef, type RefObject } from 'react';
import { slotLabel } from '../../../data/vesselSlots';
import type { VesselSlot } from '../../../types';
import type { Port } from './scene';
import './port.css';

const BAY_ORDER = [4, 8, 12, 16, 20, 24], ROW_ORDER = [2, 4, 6, 8];
const CHAPTER = 4; // Loading

export function PortStage({ time, listener, slot }: { time: RefObject<number>; listener: RefObject<((t: number) => void) | null>; slot: VesselSlot }) {
  const root = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLParagraphElement>(null);
  const doc = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const canvas = document.createElement('canvas');
    el.prepend(canvas);
    let port: Port | null = null, frame = 0, dead = false, onScreen = true, loading = false;

    const tick = (now: number) => {
      frame = 0;
      const t = time.current;
      if (!port || !onScreen || t < CHAPTER - 0.08 || t > CHAPTER + 1.04 || document.hidden) return;
      port.set((t - CHAPTER - 0.02) / 0.94);
      const at = port.render(now);
      tag.current!.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) translate(-50%,-100%)`;
      doc.current!.classList.toggle('on', t > CHAPTER + 0.88);
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      const t = time.current;
      // fade in and out at the chapter edges
      const show = port ? Math.max(0, Math.min(1, (t - CHAPTER + 0.02) / 0.05, (CHAPTER + 1.02 - t) / 0.05)) : 0;
      el.style.opacity = String(show);
      el.style.visibility = show > 0 ? 'visible' : 'hidden';
      if (t > CHAPTER - 1.6 && t < CHAPTER + 2 && !port && !loading) load();
      if (!frame && port && show > 0) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => { port?.resize(el.clientWidth, el.clientHeight); update(); });
    const load = async () => {
      loading = true;
      try {
        const { createPort } = await import('./scene');
        if (dead) return;
        await document.fonts.ready;
        const made = await createPort(canvas, import.meta.env.BASE_URL, { bay: BAY_ORDER.indexOf(slot.bay), row: ROW_ORDER.indexOf(slot.row) }, matchMedia('(max-width: 767px)').matches);
        if (dead) return made.dispose();
        port = made;
        port.resize(el.clientWidth, el.clientHeight);
        resize.observe(el);
        el.dataset.ready = '';
        update();
      } catch (error) {
        console.warn('3D loading scene unavailable', error);
      }
    };
    const view = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); });
    view.observe(el.parentElement!);
    const lost = (e: Event) => { e.preventDefault(); port = null; loading = true; update(); };
    canvas.addEventListener('webglcontextlost', lost);
    listener.current = update;
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      dead = true;
      listener.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', update);
      canvas.removeEventListener('webglcontextlost', lost);
      port?.dispose();
      canvas.remove();
    };
  }, [time, listener, slot.bay, slot.row]);

  return (
    <div className="port-stage" ref={root}>
      <p className="port-credit">Truck and ship models: vinish.dev, CC BY 4.0, modified</p>
      <p className="port-tag" ref={tag}>Your container<span>SBXU 876062</span></p>
      <div className="port-doc" ref={doc}>
        <p>Bill of lading <span>Sample</span></p>
        <ul><li className="done">Loaded on board</li><li className="done">{slotLabel(slot)}</li></ul>
      </div>
    </div>
  );
}
