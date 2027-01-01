import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowRight, ArrowDownToLine, Award, Lightbulb, Radar, Shuffle } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Counter, SplitText, useMedia } from '../lib/motion';
import Container3D, { Mark } from './Container3D';
import { LANDING, OPENING, STORY_VH } from '../scene/beats';
import Opening, { Strips } from './Opening';
import Logo from './Logo';
import HeroScene, { hasWebGL } from './HeroScene';
import { useHeroTimeline, type Rig } from './useHeroTimeline';
import { REST, YAW, cover, outline, polygon, type Frame } from '../scene/pose';

/*
 * One pinned stage, driven by scroll, following the reference film:
 * live scene → orange panels → docking frame → hero → orange curtain → repainted container with callouts → container-shaped photo reveal → stacked cards.
 */
const T = {
  curtainIn: [0.07, 0.14], words: [0.11, 0.2], curtainOut: [0.22, 0.29],
  callouts: [0.31, 0.39], photo: [0.43, 0.45, 0.53], cards: [0.54, 0.61, 0.68, 0.75],
};

const ABOUT = 'With a young, energetic and professionally trained team, we are committed to supporting customers throughout their cargo movement requirements.';
const WHAT = 'We specialise in full container loads, special equipment and project cargo, supported by an extensive network across Asia.';

const CARDS = [
  { icon: Shuffle, title: 'Flexibility', text: 'We adapt to changing requirements and unforeseen operational challenges while maintaining service commitments.' },
  { icon: Lightbulb, title: 'Thinking Outside the Box', text: 'We continuously explore innovative solutions that improve efficiency and help customers manage logistics costs.' },
  { icon: Radar, title: 'Traceability', text: 'We provide shipment visibility and tracking capabilities to help customers monitor their cargo movements.' },
  { icon: Award, title: 'Experience', text: 'Our shipping expertise and operational knowledge support cargo movement throughout the shipping process.' },
];

// Each callout: a square on the container, an L-shaped leader line, then the label. `corner` indexes the outline.
const CALLOUTS = [
  { text: 'Full Container Loads', corner: 0, at: '-translate-y-full', flip: false },
  { text: 'Special Equipment', corner: 2, at: 'translate-y-1/2', flip: true },
  { text: 'Project Cargo', corner: 5, at: '-translate-y-1/2', flip: false },
  { text: 'Tailor-made Logistics', corner: 3, at: 'translate-y-1/2', flip: true },
];

const GREY = { '--paint': '#c9ced5', '--ink': '#e0461f' } as React.CSSProperties;
const ORANGE = { '--paint': '#dd4a27', '--ink': '#fff' } as React.CSSProperties;
/** --w: the width of the container on screen. */
const WIDTH = '[--w:min(90vw,62vh)] md:[--w:min(76vw,80vh)] lg:[--w:min(56vw,96vh,64rem)]';
const STAGE_BOX = 'absolute inset-0 grid place-items-center pt-6';
/** The container's framing at the moment it turns into the photograph. */
const ENTER = { zoom: 1, yaw: 2.5 };

/** Stage and container size in pixels, for anything that must line up with the render. */
function useFrame(stage: React.RefObject<HTMLElement | null>, probe: React.RefObject<HTMLElement | null>) {
  const [frame, setFrame] = useState<Frame & { x: number; y: number }>();
  useEffect(() => {
    const watch = new ResizeObserver(() => {
      const css = getComputedStyle(probe.current!);
      setFrame({ w: stage.current!.clientWidth, h: stage.current!.clientHeight, box: probe.current!.offsetWidth, x: parseFloat(css.left), y: parseFloat(css.top) });
    });
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, [stage, probe]);
  return frame;
}

/** Visible (and focusable) only inside a slice of the timeline. */
const useWindow = (p: MotionValue<number>, from: number, to: number) => useTransform(p, (v) => (v >= from && v < to ? 'visible' : 'hidden'));

function Word({ p, i, n, children }: { p: MotionValue<number>; i: number; n: number; children: string }) {
  const step = (T.words[1] - T.words[0]) / n;
  const opacity = useTransform(p, [T.words[0] + i * step, T.words[0] + (i + 2) * step], [0.18, 1]);
  return <><motion.span style={{ opacity }}>{children}</motion.span>{' '}</>;
}

function Callout({ c, i, p, at }: { c: (typeof CALLOUTS)[number]; i: number; p: MotionValue<number>; at?: [number, number] }) {
  const a = T.callouts[0] + i * 0.018;
  const line = useTransform(p, [a, a + 0.035], [0, 1]);
  const label = useTransform(p, [a + 0.025, a + 0.045], [0, 1]);
  if (!at) return null;
  return (
    <div className="absolute size-0" style={{ left: at[0], top: at[1] }}>
      <motion.span style={{ opacity: line }} className={`absolute size-7 border border-navy/25 bg-navy/10 backdrop-blur-[2px] ${c.at} ${c.flip ? '-translate-x-1/3' : '-translate-x-2/3'}`} />
      <div className={`absolute flex -translate-y-1/2 items-center ${c.flip ? 'left-5' : 'right-5 flex-row-reverse'} ${c.corner === 0 ? '-top-7' : 'top-7'}`}>
        <motion.span style={{ scaleX: line }} className={`relative h-px w-12 bg-navy/50 ${c.flip ? 'origin-left' : 'origin-right'}`} />
        <motion.span style={{ opacity: label }} className={`px-2 text-sm font-bold leading-tight whitespace-nowrap ${c.flip ? '' : 'text-right'}`}>{c.text}</motion.span>
      </div>
    </div>
  );
}

function Chip({ text, i, p }: { text: string; i: number; p: MotionValue<number> }) {
  const opacity = useTransform(p, [T.callouts[0] + i * 0.018, T.callouts[0] + i * 0.018 + 0.03], [0, 1]);
  return <motion.li style={{ opacity }} className="rounded-full bg-white px-4 py-2.5 text-xs font-bold shadow-md">{text}</motion.li>;
}

function CardFace({ i }: { i: number }) {
  const { icon: Icon, title, text } = CARDS[i];
  return (
    <>
      <span className="font-display text-sm font-bold">0{i + 1}.</span>
      <h3 className="mt-3 max-w-[10ch] text-3xl font-semibold leading-[1.05]">{title}</h3>
      <Icon aria-hidden="true" strokeWidth={1} className="my-auto size-20 self-center" />
      <p className="text-sm font-medium leading-relaxed">{text}</p>
    </>
  );
}

const TILT = [3, -1.5, -4, -2];

function StackCard({ i, p }: { i: number; p: MotionValue<number> }) {
  const a = T.cards[i];
  const y = useTransform(p, [a, a + 0.055], ['110vh', '0vh']);
  const rotate = useTransform(p, [a, a + 0.055], [TILT[i] * 3, TILT[i]]);
  return (
    <motion.li style={{ y, rotate, top: i * 26, left: i * 10 }}
      className={`absolute flex h-[min(52vh,26rem)] w-full flex-col p-7 shadow-2xl ${i % 2 ? 'border border-white/30 bg-orange/35 text-white backdrop-blur-md' : 'bg-orange text-navy'}`}>
      <CardFace i={i} />
    </motion.li>
  );
}

function Dot({ i, p }: { i: number; p: MotionValue<number> }) {
  const backgroundColor = useTransform(p, [T.cards[i], T.cards[i] + 0.03], ['#ffffff', '#F4512C']);
  return <motion.span style={{ backgroundColor }} className="size-3.5 border-2 border-white/60" />;
}

function HeroCopy({ intro, copy = false, active }: { intro: MotionValue<number>; copy?: boolean; active?: MotionValue<'inherit' | 'hidden'> }) {
  const ring = useId();
  const Title = copy ? 'div' : 'h1';
  const statsX = useTransform(intro, [0.34, 0.54], [60, 0]);
  const statsOpacity = useTransform(intro, [0.34, 0.52], [0, 1]);
  const badge = useTransform(intro, [0.38, 0.58], [0, 1]);
  const hint = useTransform(intro, [0, 0.08], [1, 0]);
  return (
    <>
      <Title className="pointer-events-none absolute inset-0 font-display font-extrabold tracking-[-.045em]">
        <span className="absolute left-[3%] top-[12%] max-w-[94%] text-[clamp(2.6rem,min(7.6vw,13vh),8.5rem)] leading-[.92] max-md:top-[13%]">
          <SplitText text="Connecting Markets." progress={intro} range={[0.08, 0.36]} />
        </span>
        <span className="absolute bottom-[17%] right-[3%] max-w-[94%] text-right text-[clamp(2.2rem,min(6.4vw,11vh),7.2rem)] leading-[.94] max-md:bottom-[25%]">
          <SplitText text="Delivering Possibilities." progress={intro} range={[0.26, 0.52]} />
        </span>
      </Title>

      <motion.div style={{ x: statsX, opacity: statsOpacity }} className="absolute right-[2%] top-[34%] hidden w-44 text-right lg:block">
        <dl className="space-y-5">
          {[{ n: 22, s: '', l: 'Countries' }, { n: 65, s: '+', l: 'Ports and Inland Ports' }, { n: 8, s: '', l: 'Logistics services' }].map((f) => (
            <div key={f.l} className="flex flex-col-reverse">
              <dt className="text-xs text-slate">{f.l}</dt>
              <dd className="font-display text-3xl font-extrabold"><Counter to={f.n} suffix={f.s} progress={statsOpacity} /></dd>
            </div>
          ))}
        </dl>
      </motion.div>

      <motion.a style={{ scale: badge, opacity: badge, visibility: active }}
        href="/sky-bliss-brochure.pdf" target="_blank" rel="noopener" aria-label="Download the company brochure (PDF)"
        className="group absolute left-[3%] top-1/2 hidden size-28 max-lg:top-[71%] place-items-center rounded-full bg-white shadow-lg md:grid">
        <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0" aria-hidden="true">
          <path id={ring} d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0" fill="none" />
          <text fontSize="9.5" fontWeight="700" letterSpacing="2.2" fill="#101B2B"><textPath href={`#${ring}`}>DOWNLOAD BROCHURE • SKY BLISS •</textPath></text>
        </svg>
        <ArrowDownToLine className="text-orange transition-transform group-hover:translate-y-1" aria-hidden="true" />
      </motion.a>

      <motion.p aria-hidden="true" style={{ opacity: hint }} className="absolute bottom-[4%] right-[3%] hidden text-xs font-bold uppercase tracking-[.25em] text-slate md:block">Scroll ↓</motion.p>

      <motion.div style={{ visibility: active }} className="absolute inset-x-[3%] bottom-[4%] flex flex-wrap items-end gap-x-8 gap-y-3">
        <div className="flex flex-wrap gap-3 max-[419px]:gap-2">
          <a href="#contact" className="btn btn-orange max-sm:!px-4 max-[419px]:!px-3 max-[419px]:!text-xs">Request a Quote <ArrowRight size={18} aria-hidden="true" /></a>
          <a href="#services" className="btn border border-navy/25 hover:text-white max-sm:!px-4 max-[419px]:!px-3 max-[419px]:!text-xs">Explore Our Services</a>
        </div>
        <p className="max-w-sm text-sm leading-snug text-slate">Your trusted logistics partner for seamless global shipping, container solutions and end-to-end cargo movement.</p>
      </motion.div>
    </>
  );
}

function Pinned() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const mirror = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const wide = useMedia('(min-width: 900px)');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const intro = useMotionValue(0);
  const open = useMotionValue(0);
  const active = useTransform(open, (v) => (v > 0.9 ? 'inherit' as const : 'hidden' as const));
  const p = useTransform(scrollYProgress, [LANDING[1], 1], [0, 1]);
  const lensCanvas = useRef<HTMLCanvasElement>(null);
  const rig = useRef<Rig>({ pose: { ...REST }, frame: { w: 0, h: 0, box: 0 }, lens: null });
  const [gl, setGl] = useState(hasWebGL);
  const frame = useFrame(stage, probe);
  useHeroTimeline({ section: ref, stage, lens, mirror, probe, rig }, intro, p, LANDING, T.curtainIn[0] + 0.03);

  // Decoded ahead of time, so the photograph does not stall the scroll when the container opens into it.
  useEffect(() => { const img = new Image(); img.src = '/img/reefer.jpg'; img.decode().catch(() => {}); }, []);

  const [repainted, setRepainted] = useState(false);
  useMotionValueEvent(p, 'change', (v) => setRepainted(v > 0.17));

  // After landing the camera eases in, drifts back behind the curtain, then closes in again.
  const turn = useTransform(p, [0, 0.14, 0.43], [0, 1.5, ENTER.yaw]);
  const size = useTransform(p, [0, 0.07, 0.2, 0.28, 0.43], [1, 1.05, 1.05, 0.9, ENTER.zoom]);
  const rotateY = useTransform(turn, (v) => -v);

  const heroVis = useWindow(p, -1, 0.17);
  const heroY = useTransform(p, [0, T.curtainIn[1]], ['0vh', '-14vh']);
  const curtainY = useTransform(p, [...T.curtainIn, ...T.curtainOut], ['101%', '0%', '0%', '-101%']);
  const curtainVis = useWindow(p, T.curtainIn[0], T.curtainOut[1]);
  const whatVis = useWindow(p, 0.17, 0.46);
  const whatOpacity = useTransform(p, [0.42, 0.45], [1, 0]);
  const calloutVis = useWindow(p, 0.3, 0.45);
  const boxOpacity = useTransform(p, [T.photo[0], T.photo[1] + 0.01], [1, 0]);

  const photoOpacity = useTransform(p, [T.photo[0], T.photo[1]], [0, 1]);
  const photoVis = useWindow(p, T.photo[0], 2);
  // The photograph first fills the exact outline of the rendered container, then that outline grows past the edges.
  const shape = gl && frame ? outline(frame, ENTER.zoom, YAW + ENTER.yaw).map(([x, y]): [number, number] => [x - frame.x, y - frame.y]) : null;
  const clip = useTransform(p, [T.photo[1], T.photo[2]], shape ? [polygon(shape), polygon(cover(shape, { w: frame!.w - 2 * frame!.x, h: frame!.h - 2 * frame!.y }))] : [
    wide ? 'polygon(29% 39%, 63% 31%, 73% 37%, 73% 68%, 60% 74%, 29% 68%)' : 'polygon(9% 42%, 64% 38%, 91% 42%, 91% 58%, 62% 63%, 9% 59%)',
    'polygon(0% 0%, 62% -14%, 100% 0%, 100% 100%, 60% 114%, 0% 100%)',
  ]);
  const photoScale = useTransform(p, [T.photo[0], 0.6, 1], [0.92, 1.04, 1.12]);
  const markX = useTransform(p, [T.photo[1], T.photo[2]], ['60%', '0%']);
  const headOpacity = useTransform(p, [T.photo[2], T.photo[2] + 0.03], [0, 1]);

  const shot = () => {
    const { pose, frame, lens } = rig.current, v = p.get();
    return {
      frame, lens: v < T.curtainIn[1] ? lens : null, repainted: v > 0.17, visible: open.get() > 0.78 && v < T.photo[1] + 0.01,
      pose: { ...pose, yaw: pose.yaw + turn.get(), zoom: pose.zoom * size.get() },
    };
  };

  // Without WebGL the CSS container stands in, once on the stage and once inside the lens.
  const standIn = (paint: React.CSSProperties) => (
    <div className={STAGE_BOX} style={{ ...paint, perspective: 1600 }}>
      <motion.div className="box3d" style={{ scale: size, rotateY }}>
        <div className="box3d pose"><div className="box3d swing"><Container3D /></div></div>
      </motion.div>
    </div>
  );

  return (
    <section id="home" ref={ref} data-pinned="yes" className="relative mx-[calc(-1*var(--fx))]" style={{ height: `${STORY_VH}vh` }}>
      <div ref={stage} data-css={gl ? undefined : 'yes'} className={`sticky top-0 h-svh overflow-hidden ${WIDTH}`}>
        <div ref={probe} aria-hidden="true" className="invisible absolute left-[var(--fx)] top-[var(--fy)] w-[var(--w)]" />

        {/* the website, as a sheet hanging in the studio */}
        <div className="dock frame-box frame-edge overflow-hidden bg-mist">
        {/* hero typography sits behind and around the container */}
        <motion.div style={{ visibility: heroVis, y: heroY }} className="absolute inset-0"><HeroCopy intro={intro} active={active} /></motion.div>

        {/* mission copy, revealed once the curtain lifts */}
        <motion.div style={{ visibility: whatVis, opacity: whatOpacity }} className="absolute inset-x-[4%] top-[7%] flex flex-col gap-4 max-md:top-[calc(53%+var(--w)*.31)] max-md:gap-2 md:flex-row md:justify-between">
          <p className="eyebrow">What We Do</p>
          <p className="max-w-md font-display font-semibold leading-snug max-md:text-[.95rem] md:max-w-xs">{WHAT}</p>
        </motion.div>
        </div>

        {/* the container hangs in front of the frame and overlaps its edge; pointer events pass through to the buttons */}
        <motion.div aria-hidden="true" style={{ opacity: boxOpacity }} className="pointer-events-none absolute inset-0">
          {gl ? <HeroScene shot={shot} lensCanvas={lensCanvas} sway onFail={() => setGl(false)} /> : standIn(repainted ? ORANGE : GREY)}
        </motion.div>

        {/* magnifying lens */}
        <div ref={lens} aria-hidden="true" className="lens pointer-events-none absolute left-0 top-0 invisible pointer-coarse:pointer-events-auto">
          <div ref={mirror} className="lens-mirror pointer-events-none absolute left-0 top-0" inert>
            <div className="frame-box"><motion.div style={{ y: heroY }} className="absolute inset-0"><HeroCopy intro={intro} copy /></motion.div></div>
            {!gl && <div className="absolute inset-0">{standIn(ORANGE)}</div>}
          </div>
          {/* the same 3D scene, repainted and rendered at the lens's own magnification */}
          <canvas ref={lensCanvas} className="absolute inset-0 size-full" />
          <div className="lens-glass" />
        </div>

        <motion.div style={{ visibility: calloutVis }} className="pointer-events-none absolute inset-0">
          {wide ? (
            CALLOUTS.map((c, i) => <Callout key={c.text} c={c} i={i} p={p} at={frame && outline(frame, 0.97, YAW + 2)[c.corner]} />)
          ) : (
            <ul className="absolute inset-x-3 bottom-[5%] flex pr-14 md:pr-0 flex-wrap justify-center gap-2">{CALLOUTS.map((c, i) => <Chip key={c.text} text={c.text} i={i} p={p} />)}</ul>
          )}
        </motion.div>

        <div className="frame-box pointer-events-none overflow-hidden *:pointer-events-auto">
        {/* the container shape opens into a photograph */}
        <motion.div style={{ visibility: photoVis, opacity: photoOpacity, clipPath: clip }} className="absolute inset-0 bg-navy">
          <motion.img src="/img/reefer.jpg" alt="Technician inspecting refrigerated containers in a container yard" style={{ scale: photoScale }} className="h-full w-full object-cover object-[68%_center]" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/75 via-navy/25 to-navy/45" />
          <motion.div style={{ x: markX }} className="pointer-events-none absolute -bottom-[4%] -right-[2%]"><Mark className="h-[34vh] bg-white/90" /></motion.div>
        </motion.div>

        <motion.div style={{ visibility: photoVis }} className="absolute inset-0">
          <motion.h2 style={{ opacity: headOpacity }} className="absolute right-[7%] top-[14%] max-w-[12ch] text-right text-3xl font-extrabold leading-[1.02] text-white max-md:inset-x-5 max-md:top-[11%] max-md:max-w-none max-md:text-left max-md:text-2xl md:text-5xl">
            Logistics Built Around Your Business.
          </motion.h2>
          <ul className="absolute bottom-[9%] left-[7%] h-[calc(min(52vh,26rem)+78px)] w-[min(20rem,78vw)] max-md:left-[7vw]">
            {CARDS.map((c, i) => <StackCard key={c.title} i={i} p={p} />)}
          </ul>
          <motion.div aria-hidden="true" style={{ opacity: headOpacity }} className="absolute bottom-1/2 right-[3%] hidden flex-col items-center gap-10 md:flex">
            <span className="absolute inset-y-0 w-px bg-white/50" />
            {CARDS.map((c, i) => <span key={c.title} className="relative grid"><Dot i={i} p={p} /></span>)}
          </motion.div>
        </motion.div>

        </div>

        {/* orange curtain: a separate sheet, slightly larger than the frame it passes in front of */}
        <motion.div style={{ y: curtainY, visibility: curtainVis }} className="absolute inset-x-[max(0px,calc(var(--fx)-16px))] inset-y-0 flex flex-col items-center justify-center bg-orange px-6 text-center text-navy shadow-[0_0_60px_rgb(60_12_0/.45)]">
          <p className="eyebrow !text-navy before:!bg-navy">About Sky Bliss</p>
          <p className="mt-8 max-w-4xl font-display text-[clamp(1.6rem,min(3.8vw,6vh),3.6rem)] font-bold leading-[1.15] tracking-tight">
            <span className="sr-only">{ABOUT}</span>
            <span aria-hidden="true">{ABOUT.split(' ').map((w, i, all) => <Word key={i} p={p} i={i} n={all.length}>{w}</Word>)}</span>
          </p>
          <a href="#about" className="btn btn-dark mt-10">Who we are <ArrowRight size={18} aria-hidden="true" /></a>
        </motion.div>

        {/* the orange panels on the frame's face, lifted off as it docks */}
        <div aria-hidden="true" className="dock frame-box pointer-events-none">
          <Strips name="dock-strip" />
          <div className="dock-logo absolute inset-0 grid place-items-center"><Logo light className="h-16 sm:h-20" /></div>
          <div className="absolute inset-0 overflow-hidden rounded-[inherit]"><div className="dock-sheen" /></div>
        </div>
        <Opening section={ref} open={open} />
      </div>
    </section>
  );
}

/** The same content laid out in sequence, for reduced motion and very short screens. */
function Flat() {
  const shown = useMotionValue(1);
  const stage = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const [gl, setGl] = useState(hasWebGL);
  const frame = useFrame(stage, probe);
  const shot = () => ({ frame: frame ?? { w: 0, h: 0, box: 0 }, pose: REST, repainted: false, lens: null, visible: true });
  return (
    <section id="home">
      <div ref={stage} className={`relative mt-[var(--fy)] h-[calc(100svh-2*var(--fy))] min-h-[600px] overflow-hidden bg-mist ${WIDTH}`}>
        <HeroCopy intro={shown} />
        <div ref={probe} aria-hidden="true" className="invisible absolute left-[var(--fx)] top-[var(--fy)] w-[var(--w)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {gl ? <HeroScene shot={shot} onFail={() => setGl(false)} /> : <div className={STAGE_BOX} style={{ ...GREY, perspective: 1800 }}><Container3D /></div>}
        </div>
      </div>
      <div className="surface bg-orange px-6 py-20 text-center">
        <p className="mx-auto max-w-3xl font-display text-2xl font-bold sm:text-3xl">{ABOUT}</p>
        <p className="mx-auto mt-6 max-w-2xl font-semibold">{WHAT}</p>
        <ul className="mt-8 flex flex-wrap justify-center gap-2">{CALLOUTS.map((c) => <li key={c.text} className="rounded-full bg-white px-4 py-2 text-sm font-bold">{c.text}</li>)}</ul>
      </div>
      <div className="wrap py-20">
        <h2 className="h2 max-w-2xl">Logistics Built Around Your Business.</h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{CARDS.map((c, i) => <li key={c.title} className="flex min-h-80 flex-col rounded-3xl bg-orange p-7"><CardFace i={i} /></li>)}</ul>
      </div>
    </section>
  );
}

export default function Story() {
  const still = useReducedMotion();
  const tall = useMedia('(min-height: 460px)');
  return still || !tall ? <Flat /> : <Pinned />;
}
