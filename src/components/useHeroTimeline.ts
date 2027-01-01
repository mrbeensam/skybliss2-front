import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { MotionValue } from 'framer-motion';
import { useEffect, type RefObject } from 'react';
import { centre, type Frame, type Pose } from '../scene/pose';

gsap.registerPlugin(ScrollTrigger);

/*
 * The lens path from the reference film (9.0s to 11.5s), lowered so it crosses the logo and company name.
 * [seconds, dx, dy] with offsets from the container centre, in container widths.
 */
const PATH = [
  [0, 0.36, 0.08], [0.25, 0.28, 0.07], [0.75, 0.02, 0.08], [1.0, -0.06, 0.09], [1.5, -0.26, 0.13],
  [1.75, -0.28, 0.07], [2.0, -0.12, -0.08], [2.25, 0.2, -0.03], [2.5, 0.27, 0.03],
];
export const ZOOM = 1.65;

type Refs = {
  section: RefObject<HTMLElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  lens: RefObject<HTMLDivElement | null>;
  mirror: RefObject<HTMLDivElement | null>;
  probe: RefObject<HTMLDivElement | null>;
  /** Written by the timeline, read by the 3D scene. */
  rig: RefObject<Rig>;
};

export type Rig = { pose: Pose; frame: Frame; lens: { x: number; y: number; r: number; zoom: number } | null };

/**
 * One scroll-scrubbed GSAP timeline for the opening: the container is lowered, turns into place,
 * settles with a bounce, then the magnifying lens sweeps across it. `intro` mirrors its progress
 * so the headlines stay in step, and `rest` is the scroll progress of everything that follows.
 */
export function useHeroTimeline(refs: Refs, intro: MotionValue<number>, rest: MotionValue<number>, [from, to]: readonly [number, number], cutoff: number) {
  useEffect(() => {
    const rig = refs.rig.current!, { pose } = rig;
    const section = refs.section.current!, stage = refs.stage.current!, lens = refs.lens.current!, mirror = refs.mirror.current!;
    const auto = { dx: PATH[0][1], dy: PATH[0][2], k: 0 };
    const view = { x: innerWidth / 2, y: innerHeight / 2, k: 0 };
    let hand: { x: number; y: number } | null = null;
    let idle = 0;
    const size = { w: 0, h: 0, box: 0, r: 0 };

    const draw = () => {
      const k = rest.get() < cutoff ? view.k : 0;
      rig.lens = k > 0.01 ? { x: view.x, y: view.y, r: size.r, zoom: ZOOM } : null;
      lens.style.visibility = k > 0.01 ? 'visible' : 'hidden';
      lens.style.transform = `translate3d(${view.x - size.r}px, ${view.y - size.r}px, 0) scale(${k})`;
      // The mirror is a copy of the scene, enlarged about the exact point under the lens.
      mirror.style.transformOrigin = `${view.x}px ${view.y}px`;
      mirror.style.transform = `translate3d(${size.r - view.x}px, ${size.r - view.y}px, 0) scale(${ZOOM})`;
    };
    const ease = { duration: 0.45, ease: 'power3.out', onUpdate: draw };
    const toX = gsap.quickTo(view, 'x', ease), toY = gsap.quickTo(view, 'y', ease), toK = gsap.quickTo(view, 'k', ease);

    const aim = () => {
      const landed = intro.get() > 0.54;
      toX(hand && landed ? hand.x : size.w / 2 + auto.dx * size.box);
      toY(hand && landed ? hand.y : centre({ ...size })[1] + auto.dy * size.box);
      toK(hand && landed ? 1 : auto.k);
      draw();
    };
    const release = () => { if (hand) { hand = null; aim(); } };

    const measure = () => {
      size.w = stage.clientWidth;
      size.h = stage.clientHeight;
      size.box = refs.probe.current!.offsetWidth;
      size.r = Math.max(74, size.box * 0.23);
      rig.frame = { w: size.w, h: size.h, box: size.box };
      lens.style.width = lens.style.height = `${size.r * 2}px`;
      mirror.style.width = `${size.w}px`;
      mirror.style.height = `${size.h}px`;
      aim();
    };

    const ctx = gsap.context(() => {
      // The CSS stand-in reads the same pose through custom properties.
      const mirrorPose = () => {
        if (!stage.dataset.css) return;
        for (const k of ['y', 'zoom', 'yaw', 'pitch', 'roll'] as const) stage.style.setProperty(`--${k}`, String(pose[k]));
      };
      // The raised pose, held until the landing begins; a refresh falls back to these values.
      Object.assign(pose, { y: -0.9, zoom: 0.8, yaw: -15, pitch: -3, swing: -2.2, roll: 3.4, light: -38 });
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => { intro.set(tl.progress()); mirrorPose(); aim(); },
        scrollTrigger: {
          trigger: section, scrub: 0.5, invalidateOnRefresh: true,
          start: () => `top+=${from * (section.offsetHeight - innerHeight)} top`, end: () => `+=${(to - from) * (section.offsetHeight - innerHeight)}`,
        },
      });

      // 1. Lowered on the hook while the camera closes in: accelerate, brake, overshoot, settle.
      tl.fromTo(pose, { y: -0.9 }, { y: 0.022, duration: 0.4, ease: 'power2.inOut' }, 0)
        .to(pose, { y: -0.008, duration: 0.07, ease: 'sine.inOut' }, 0.4)
        .to(pose, { y: 0, duration: 0.07, ease: 'sine.inOut' }, 0.47)
        .fromTo(pose, { zoom: 0.8 }, { zoom: 1, duration: 0.54, ease: 'sine.inOut' }, 0);
      // 2. It turns toward the viewer while the rig swings like a pendulum and the box rocks on the hook.
      tl.fromTo(pose, { yaw: -15, pitch: -3 }, { yaw: 0, pitch: 0, duration: 0.48, ease: 'power2.out' }, 0)
        .fromTo(pose, { swing: -2.2 }, { swing: 0.8, duration: 0.4, ease: 'sine.inOut' }, 0)
        .to(pose, { swing: -0.3, duration: 0.07, ease: 'sine.inOut' }, 0.4)
        .to(pose, { swing: 0, duration: 0.07, ease: 'sine.inOut' }, 0.47)
        .fromTo(pose, { roll: 3.4 }, { roll: -1.3, duration: 0.4, ease: 'sine.inOut' }, 0)
        .to(pose, { roll: 0.5, duration: 0.07, ease: 'sine.inOut' }, 0.4)
        .to(pose, { roll: 0, duration: 0.07, ease: 'sine.inOut' }, 0.47);
      // 3. Light slides over the steel on the way down.
      tl.fromTo(pose, { light: -38 }, { light: 0, duration: 0.56, ease: 'sine.out' }, 0);
      mirrorPose();
      // 4. The lens arrives, follows the film's path, and leaves.
      tl.to(auto, { k: 1, duration: 0.07, ease: 'back.out(1.4)' }, 0.55);
      PATH.slice(1).forEach(([t, dx, dy], i) => {
        const from = PATH[i][0];
        tl.to(auto, { dx, dy, duration: ((t - from) / 2.5) * 0.31, ease: 'sine.inOut' }, 0.62 + (from / 2.5) * 0.31);
      });
      tl.to(auto, { k: 0, duration: 0.05, ease: 'power2.in' }, 0.95);
    }, section);

    // A mouse, or a finger dragging the lens, takes over; scrolling hands it back to the path.
    const at = (e: PointerEvent) => {
      const b = stage.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && !lens.hasPointerCapture(e.pointerId)) return;
      hand = at(e);
      clearTimeout(idle);
      if (e.pointerType === 'mouse') idle = window.setTimeout(release, 2500);
      aim();
    };
    const grab = (e: PointerEvent) => { if (e.pointerType !== 'mouse') lens.setPointerCapture(e.pointerId); };
    stage.addEventListener('pointermove', move);
    // A lifted finger also fires pointerleave; only a departing mouse should let go.
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') release(); };
    stage.addEventListener('pointerleave', leave);
    lens.addEventListener('pointerdown', grab);
    addEventListener('wheel', release, { passive: true });
    const unrest = rest.on('change', (v) => (v >= cutoff ? draw() : aim()));
    const watch = new ResizeObserver(measure);
    watch.observe(stage);

    return () => {
      ctx.revert();
      unrest();
      watch.disconnect();
      clearTimeout(idle);
      gsap.killTweensOf(view);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      lens.removeEventListener('pointerdown', grab);
      removeEventListener('wheel', release);
    };
  }, [intro, rest, from, to, cutoff]);
}
