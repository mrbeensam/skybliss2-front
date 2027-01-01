import gsap from 'gsap';
import { useEffect, useRef, type RefObject } from 'react';
import type { LensView } from '../scene/container-scene';
import { REST, type Frame, type Pose } from '../scene/pose';

const PARTS = Object.keys(REST) as (keyof Pose)[];

/** True when the browser has hardware WebGL 2. Otherwise the CSS container is shown instead. */
export function hasWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

export type Shot = { frame: Frame; pose: Pose; repainted: boolean; lens: LensView | null; visible: boolean };

type Props = {
  /** Reads the current state of the page; called on every animation frame while the stage is on screen. */
  shot: () => Shot;
  lensCanvas?: RefObject<HTMLCanvasElement | null>;
  /** The closing yard: no crane, plain side, neighbouring containers. */
  yard?: boolean;
  /** Gentle sway on the hook. */
  sway?: boolean;
  onFail: () => void;
};

/** Hosts the WebGL container. three.js is fetched separately, and frames are drawn only when something changed. */
export default function HeroScene({ shot, lensCanvas, sway = false, yard = false, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const props = useRef({ shot, onFail });
  props.current = { shot, onFail };

  useEffect(() => {
    const box = host.current!, canvas = document.createElement('canvas');
    canvas.className = 'size-full';
    let gone = false, stop = () => {};
    const fail = () => { if (!gone) props.current.onFail(); };

    (async () => {
      const { createScene } = await import('../scene/container-scene');
      if (gone) return;
      const scene = await createScene(canvas, lensCanvas?.current ?? null, yard);
      if (gone) return scene.dispose();
      box.append(canvas);
      canvas.addEventListener('webglcontextlost', fail);

      let seen = true, last = '', size = '', odd = false, warm = false;
      canvas.style.visibility = 'hidden';
      const frame = (time: number) => {
        if (!seen) return;
        const s = props.current.shot();
        if (!s.frame.w) return;
        // Draw once, unseen, as soon as the stage has a size: shaders and textures then load before
        // the visitor scrolls here instead of freezing the scroll when the container first appears.
        if (!warm) {
          warm = true;
          scene.resize(s.frame);
          scene.render(s.pose, s.repainted, { x: s.frame.w / 2, y: s.frame.h / 2, r: 80, zoom: 1.65 });
        }
        if (!s.visible) return;
        canvas.style.visibility = '';
        const now = `${s.frame.w},${s.frame.h},${s.frame.box},${devicePixelRatio}`;
        if (now !== size) { size = now; last = ''; scene.resize(s.frame); }
        const key = PARTS.map((k) => s.pose[k].toFixed(4)).join() + s.repainted + (s.lens ? `${s.lens.x.toFixed(1)},${s.lens.y.toFixed(1)}` : '');
        odd = !odd;
        // Scrolling and the lens draw every frame; the idle sway needs only half of them.
        if (key === last && (!sway || odd)) return;
        last = key;
        const pose = sway ? { ...s.pose, swing: s.pose.swing + Math.sin(time * 0.9) * 0.22, yaw: s.pose.yaw + Math.sin(time * 0.55) * 0.9 } : s.pose;
        scene.render(pose, s.repainted, s.lens);
      };
      // Added after the scroll timeline, so the picture and the lens frame always move together.
      gsap.ticker.add(frame);
      const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
      eye.observe(box);
      stop = () => { gsap.ticker.remove(frame); eye.disconnect(); canvas.removeEventListener('webglcontextlost', fail); scene.dispose(); canvas.remove(); };
    })().catch((e) => { console.info('3D container unavailable, using the CSS version.', e); fail(); });

    return () => { gone = true; stop(); };
  }, [lensCanvas, sway, yard]);

  return <div ref={host} className="absolute inset-0" />;
}
