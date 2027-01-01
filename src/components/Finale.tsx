import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { COMPANY, NAV, tel } from '../content';
import { REST, face, project3d, type Pose } from '../scene/pose';
import { Mark } from './Container3D';
import HeroScene, { hasWebGL } from './HeroScene';

const Links = () => (
  <ul className="flex flex-wrap gap-x-8 gap-y-2 text-sm font-semibold">
    {NAV.map(([id, l]) => <li key={id}><a href={`#${id}`} className="hover:underline">{l}</a></li>)}
  </ul>
);
const SignOff = () => (
  <div className="ml-auto max-w-xl text-right">
    <a href="#contact" className="btn bg-[#ffe9c7] text-navy hover:text-white">Talk to us <ArrowRight size={16} aria-hidden="true" /></a>
    <p className="mt-6 font-display text-[clamp(1.9rem,4.4vw,4.4rem)] font-semibold leading-[1.02] tracking-tight max-md:mt-4">Let's move your business forward.</p>
    <p className="mt-4 flex flex-wrap justify-end gap-x-5 text-sm font-semibold">
      <a href={tel(COMPANY.phones[0])}>{COMPANY.phones[0]}</a><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
    </p>
  </div>
);

/** Closing scene: sky, giant wordmark, and a container standing in front of it whose steel carries the sign-off. */
export default function Finale() {
  const ref = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const [gl, setGl] = useState(hasWebGL);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const word = useTransform(p, [0, 1], [still ? '0%' : '60%', '0%']);
  const clouds = useTransform(p, [0, 1], [still ? '0%' : '-9%', '0%']);
  const line = useTransform(p, [0.4, 1], [still ? 1 : 0, 1]);

  // The container rises and settles; the HTML is projected onto its side with the very same camera.
  const shot = () => {
    const el = ref.current!, w = el.clientWidth, h = el.clientHeight, wide = w > h * 1.05;
    const t = still ? 1 : 1 - (1 - Math.min(1, p.get())) ** 2;
    const frame = { w, h, box: wide ? Math.min(w * 0.9, h * 1.62) : Math.max(w * 1.5, h * 0.92) };
    const pose: Pose = { ...REST, x: (wide ? -0.09 : -0.2), y: (wide ? 0.12 : 0.1) + (1 - t) * 0.34, zoom: 1.1 - t * 0.1, yaw: -9 - (1 - t) * 9 };
    const at = face(frame, pose), W = Math.hypot(at[1][0] - at[0][0], at[1][1] - at[0][1]), H = W * 0.47, box = wall.current!;
    box.style.width = `${W}px`; box.style.height = `${H}px`;
    // Keep the lettering on the part of the wall that is inside the picture.
    box.style.paddingLeft = `${Math.max(24, 24 - at[0][0] * (W / (at[1][0] - at[0][0])))}px`;
    box.style.transform = project3d(W, H, at);
    return { frame, pose, repainted: true, lens: null, visible: true };
  };

  return (
    <div ref={ref} className="relative h-svh min-h-[600px] overflow-hidden rounded-t-[2rem]">
      <motion.div aria-hidden="true" style={{ y: clouds }} className="sky absolute -inset-y-[10%] inset-x-0" />
      <motion.p aria-hidden="true" style={{ y: word }} className="absolute inset-x-0 top-[9%] text-center font-display text-[19.5vw] font-extrabold leading-none tracking-[-.06em] text-white">Sky Bliss</motion.p>

      {gl ? (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0"><HeroScene shot={shot} yard onFail={() => setGl(false)} /></div>
          <div ref={wall} className="absolute left-0 top-0 flex origin-top-left flex-col justify-between py-[5%] pr-[7%] pb-[9%] text-white [text-shadow:0_1px_2px_rgb(90_20_0/.35)]">
            <Links />
            <svg aria-hidden="true" viewBox="0 0 400 200" fill="none" className="pointer-events-none absolute bottom-[14%] left-[8%] w-[36%] max-md:hidden">
              <motion.path d="M0 180C90 160 140 140 130 100S60 70 75 115s110 20 150-40S270 20 330 0" stroke="#fff" strokeWidth="1.5" style={{ pathLength: line }} />
            </svg>
            <SignOff />
          </div>
        </>
      ) : (
        <div className="absolute inset-x-0 bottom-0 top-[39%] max-md:top-[27%]">
          <div className="steel absolute -right-[4%] bottom-0 top-[22%] w-[22%] brightness-90 [--paint:#d9822f]" />
          <div className="steel absolute inset-x-[-2%] bottom-0 h-[9%] brightness-90 [--paint:#c9752c]" />
          <div aria-hidden="true" className="steel absolute bottom-[8%] right-[3%] top-[9%] w-[19%] origin-left -skew-y-[-7deg] brightness-75 [--paint:#d9461f] max-md:hidden">
            <Mark className="absolute bottom-[10%] left-1/2 h-1/4 -translate-x-1/2 bg-white/90" />
          </div>
          <div className="steel absolute bottom-[8%] left-[-1%] right-[22%] top-0 flex flex-col justify-between border-t-8 border-black/15 p-6 text-white [--paint:#dd4a27] max-md:right-0 max-md:pb-20 md:p-10">
            <Links /><SignOff />
          </div>
        </div>
      )}
    </div>
  );
}
