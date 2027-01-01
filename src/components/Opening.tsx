import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { MotionValue } from 'framer-motion';
import { useEffect, useRef, type RefObject } from 'react';
import { COMPANY, OPENING_SHOT as SHOT } from '../content';
import { OPENING } from '../scene/beats';
import Logo from './Logo';

gsap.registerPlugin(ScrollTrigger);

const STRIPS = [0, 1, 2, 3];
export const Strips = ({ name }: { name: string }) => <>{STRIPS.map((i) => <div key={i} className={`${name} strip`} style={{ left: `${i * 25}%` }} />)}</>;

function seeded(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

/** Sparks and embers as a pure function of progress, so scrolling back un-burns them exactly. */
const SPARKS = (() => {
  const r = seeded(41);
  return Array.from({ length: 240 }, (_, i) => {
    const hot = i < 26, a = hot ? r() * 6.28 : -0.4 + r() * 3.9, v = hot ? 0.02 + r() * 0.1 : 0.12 + r() * 0.5;
    return { hot, birth: r() * 0.62, life: 0.16 + r() * 0.34, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: hot ? 0.03 + r() * 0.045 : 0.003 + r() * 0.01, wave: r() * 6.28 };
  });
})();

function sprite(stops: [number, string][]) {
  const c = document.createElement('canvas'), g = c.getContext('2d')!, q = (c.width = c.height = 96) / 2;
  const f = g.createRadialGradient(q, q, 0, q, q, q);
  for (const [at, colour] of stops) f.addColorStop(at, colour);
  g.fillStyle = f; g.fillRect(0, 0, 96, 96);
  return c;
}

/** Where the lamp in the photograph sits on screen, given object-fit: cover. */
function lamp(w: number, h: number, scale: number): [number, number] {
  const k = Math.max(w / SHOT.size[0], h / SHOT.size[1]), iw = SHOT.size[0] * k, ih = SHOT.size[1] * k;
  const x = SHOT.lamp[0] * iw - (iw - w) * SHOT.focus[0], y = SHOT.lamp[1] * ih - (ih - h) * SHOT.focus[1];
  return [w * SHOT.focus[0] + (x - w * SHOT.focus[0]) * scale, h * SHOT.focus[1] + (y - h * SHOT.focus[1]) * scale];
}

/**
 * The opening, one scrubbed timeline: a live scene with a message card, a lamp that flares, orange panels that
 * close over the picture, then the whole orange field shrinks into a floating frame that turns, docks and opens.
 */
export default function Opening({ section, open }: { section: RefObject<HTMLElement | null>; open: MotionValue<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = section.current!, c = canvas.current!, g = c.getContext('2d')!;
    const fire = { t: 0, push: 1.04 };
    const glow = sprite([[0, 'rgba(255,246,196,1)'], [0.22, 'rgba(255,205,70,.85)'], [0.5, 'rgba(255,98,24,.34)'], [1, 'rgba(244,60,20,0)']]);
    const halo = sprite([[0, 'rgba(255,150,70,.6)'], [0.35, 'rgba(244,81,44,.28)'], [1, 'rgba(244,81,44,0)']]);

    let last = '';
    const burn = (time: number) => {
      const lit = fire.t > 0 && fire.t < 1, key = lit ? 'on' : 'off';
      if (!lit && key === last) return;
      last = key;
      const w = innerWidth, h = innerHeight, s = Math.max(w, h);
      // Soft light needs no fine resolution.
      const W = Math.round(w / 1.5), H = Math.round(h / 1.5);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, W, H);
      if (!lit) return;
      g.setTransform(W / w, 0, 0, H / h, 0, 0);
      g.globalCompositeOperation = 'lighter';
      const t = fire.t, [x, y] = lamp(w, h, fire.push), rise = Math.min(1, t * 2.2) * (0.93 + 0.07 * Math.sin(time * 31) * Math.sin(time * 17));
      const dot = (img: HTMLCanvasElement, px: number, py: number, r: number, a: number) => { g.globalAlpha = Math.min(1, a); g.drawImage(img, px - r, py - r, r * 2, r * 2); };
      dot(halo, x, y, s * (0.16 + t * 1.1), rise);
      dot(halo, x, y, s * (0.1 + t * 0.5), rise);
      dot(glow, x, y, s * (0.04 + t * 0.15), rise);
      for (const q of SPARKS) {
        const age = (t - q.birth) / q.life;
        if (age <= 0 || age >= 1) continue;
        const ease = 1 - (1 - age) ** 2, drop = q.hot ? 0.04 * age : 0.42 * age * age;
        const px = x + (q.vx * ease + Math.sin(time * 3 + q.wave) * 0.003) * s, py = y + (q.vy * ease + drop) * s;
        dot(glow, px, py, q.size * s * (q.hot ? 0.5 + 0.7 * Math.sin(age * 3.14) : 1 - age * 0.6), (1 - age) * (q.hot ? 0.5 : 1));
      }
      g.globalAlpha = 1;
    };
    gsap.ticker.add(burn);

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      // The orange field must cover the window before it can shrink into the frame.
      const full = () => { const f = q('.dock')[0] as HTMLElement; return 1.03 * Math.max(innerWidth / f.offsetWidth, innerHeight / f.offsetHeight); };
      gsap.set(q('.op-strip'), { yPercent: 103 });
      gsap.set(q('.op-logo img'), { yPercent: 130 });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          open.set(tl.progress());
          // Decoding footage nobody can see only takes time away from the scroll.
          const film = el.querySelector('video');
          if (!film) return;
          if (tl.progress() >= 0.56) film.pause();
          else if (film.paused) film.play().catch(() => {});
        },
        scrollTrigger: { trigger: el, start: 'top top', scrub: 0.5, invalidateOnRefresh: true, end: () => `+=${OPENING[1] * (el.offsetHeight - innerHeight)}` },
      });
      // Camera: a slow push-in, with the subject moving a little faster than the room behind.
      tl.fromTo(q('.op-back'), { scale: 1.04 }, { scale: 1.16, duration: 0.5 }, 0)
        .fromTo(fire, { push: 1.04 }, { push: 1.16, duration: 0.5 }, 0)
        .fromTo(q('.op-dim'), { opacity: 0 }, { opacity: 0.55, duration: 0.2, ease: 'power1.in' }, 0.24);
      // The separate foreground plane exists only for the still photograph, not for footage.
      if (!SHOT.video) tl.fromTo(q('.op-front'), { scale: 1.04 }, { scale: 1.24, duration: 0.5 }, 0);
      // Message card.
      tl.fromTo(q('.op-note'), { yPercent: -60, scale: 0.9, clipPath: 'inset(0% 0% 100% 0% round 16px)' }, { yPercent: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 0.08, ease: 'power3.out' }, 0.02)
        .to(q('.op-note'), { yPercent: -260, duration: 0.09, ease: 'power2.in' }, 0.33);
      // The lamp flares.
      tl.fromTo(fire, { t: 0 }, { t: 1, duration: 0.33, ease: 'sine.in' }, 0.17)
        .fromTo(q('.op-light'), { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.in' }, 0.24);
      // Orange panels rise one after another until nothing else is left.
      tl.fromTo(q('.op-strip'), { yPercent: 103 }, { yPercent: 0, duration: 0.1, stagger: 0.022, ease: 'power3.inOut' }, 0.37)
        .fromTo(q('.op-logo img'), { yPercent: 130 }, { yPercent: 0, duration: 0.06, ease: 'power3.out' }, 0.49)
        .set(q('.op'), { autoAlpha: 0 }, 0.56);
      // The field contracts into a frame hanging in the studio, turns, and docks.
      tl.fromTo(q('.dock'), { scale: full, rotationX: 0, rotationY: 0, y: 0, transformPerspective: 1500 },
        { scale: 0.6, rotationX: 15, rotationY: -21, y: () => innerHeight * 0.02, duration: 0.17, ease: 'power2.inOut' }, 0.56)
        .to(q('.dock'), { scale: 1, rotationX: 0, rotationY: 0, y: 0, duration: 0.2, ease: 'power2.inOut' }, 0.73)
        .fromTo(q('.dock-sheen'), { xPercent: -130 }, { xPercent: 130, duration: 0.34, ease: 'sine.inOut' }, 0.58);
      // The panels lift off the page, left first, carrying the logo with them.
      tl.to(q('.dock-strip'), { yPercent: -112, duration: 0.1, stagger: 0.02, ease: 'power3.inOut' }, 0.84)
        .to(q('.dock-logo'), { yPercent: -112, duration: 0.11, ease: 'power3.inOut' }, 0.85)
        .set({}, {}, 1);
    }, el);
    return () => { ctx.revert(); gsap.ticker.remove(burn); };
  }, [section, open]);

  const focus = { objectPosition: `${SHOT.focus[0] * 100}% ${SHOT.focus[1] * 100}%`, transformOrigin: `${SHOT.focus[0] * 100}% ${SHOT.focus[1] * 100}%` };
  return (
    <div className="op absolute inset-0 overflow-hidden bg-navy">
      <div aria-hidden="true" className="handheld absolute -inset-[2%]">
        {SHOT.video
          ? <video className="op-back size-full object-cover" style={focus} src={SHOT.video} poster={SHOT.photo} autoPlay muted loop playsInline />
          : <>
              {/* one photograph on two planes: the room a touch out of focus, the operator sharp and nearer */}
              <img src={SHOT.photo} alt="" className="op-back size-full object-cover blur-[2.5px]" style={focus} />
              <img src={SHOT.photo} alt="" className="op-front op-subject absolute inset-0 size-full object-cover" style={focus} />
            </>}
      </div>
      <div aria-hidden="true" className="op-dim absolute inset-0 bg-[#140a06]" />
      <div aria-hidden="true" className="op-light absolute inset-0 mix-blend-screen" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(8_12_20/.72),transparent_24%,transparent_62%,rgb(8_12_20/.78))]" />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full mix-blend-screen" />

      <div className="op-note absolute left-1/2 top-[11%] w-[min(88vw,25rem)] lg:left-[76%] lg:top-[17%] -translate-x-1/2 rounded-2xl bg-white p-4 shadow-[0_24px_50px_-18px_rgb(0_0_0/.6)]">
        <div className="flex items-start gap-3.5">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-orange"><span className="mark block h-7 bg-white" /></span>
          <div className="min-w-0 text-sm leading-snug">
            <p className="font-bold">{COMPANY.name}</p>
            <p className="mt-0.5">Have a shipping requirement?</p>
            <a href="#contact" className="mt-1 inline-block font-bold text-orange-deep underline-offset-2 hover:underline">Request a Quote</a>
          </div>
        </div>
      </div>
      <p aria-hidden="true" className="absolute inset-x-0 bottom-[5%] text-center text-xs font-bold uppercase tracking-[.25em] text-white/85">Scroll ↓</p>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0"><Strips name="op-strip" />
        <div className="op-logo absolute inset-0 grid place-items-center"><div className="overflow-hidden"><Logo light className="h-16 sm:h-20" /></div></div>
      </div>
    </div>
  );
}
