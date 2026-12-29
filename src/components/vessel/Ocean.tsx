/** Animated sea behind the whole hero, drawn by one fragment shader. No libraries or image assets.
 *  Each pixel is projected back onto the water plane of the isometric drawing, so foam and wake sit on the hull. */
import { useEffect, useRef } from 'react';
import { REDUCED, useMedia } from '../../hooks/useMedia';
import { WATER } from './VesselArt';

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec4 uMap;      // canvas pixel -> drawing units: scale x, scale y, offset x, offset y
uniform vec2 uSize;     // canvas size in pixels
uniform vec4 uShip;     // length, beam, nose, water level
uniform float uTime;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.57 + noise(p * 2.13 + 7.1) * 0.29 + noise(p * 4.37 + 3.7) * 0.14; }

// Gerstner-style crests: summed analytically for height and slope.
vec3 sea(vec2 p) {
  float h = 0.0; vec2 slope = vec2(0.0);
  float len = 230.0, amp = 1.0, angle = 2.75;
  for (int i = 0; i < 11; i++) {
    vec2 d = vec2(cos(angle), sin(angle));
    float k = 6.2832 / len;
    float phase = dot(d, p) * k - uTime * sqrt(k * 160.0) + float(i) * 1.7 + noise(p / (len * 0.9) + float(i)) * 3.4;
    float s = sin(phase) * 0.5 + 0.5;
    h += amp * (s * s - 0.375);
    slope += d * (amp * 2.0 * s * cos(phase) * 0.5);
    len *= 0.76; amp *= 0.83; angle += 2.39996 * 0.37;
  }
  return vec3(slope * 0.34, h * 0.45);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 v = px * uMap.xy + uMap.zw;
  float a = v.x / 0.866, b = (v.y + uShip.w) / 0.5;
  vec2 w = vec2(a - b, a + b) * 0.5;                  // water-plane x (towards bow), y (towards viewer)

  float len = uShip.x, beam = uShip.y, nose = uShip.z, mid = beam * 0.5;
  vec2 flow = w + vec2(uTime * 26.0, 0.0);            // the sea slides aft: the ship is under way

  // distance outside the waterline outline
  float t = clamp((w.x - (len - 40.0)) / (nose - 26.0 - (len - 40.0)), 0.0, 1.0);
  float half_ = (mid - 9.0) * (1.0 - t * t);
  float dy = abs(w.y - mid) - half_;
  vec2 q = vec2(max(max(16.0 - w.x, w.x - (nose - 26.0)), 0.0), max(dy, 0.0));
  float hull = length(q);

  // wake: Kelvin arms from bow and stern, turbulent propeller wash
  float kelvin = 0.0, ridge = 0.0;
  for (int i = 0; i < 2; i++) {
    float origin = i == 0 ? nose - 30.0 : 40.0;
    float back = origin - w.x;
    if (back > 0.0) {
      float arm = abs(abs(w.y - mid) - back * 0.354 - (i == 0 ? 4.0 : half_ * 0.5));
      float band = exp(-arm * arm / (30.0 + back * 0.9)) * exp(-back / (i == 0 ? 560.0 : 380.0));
      kelvin += band;
      ridge += band * sin(back * 0.19 - uTime * 4.0 + abs(w.y - mid) * 0.12);
    }
  }
  float aft = max(20.0 - w.x, 0.0);
  float wash = aft > 0.0 ? exp(-pow((w.y - mid) / (18.0 + aft * 0.22), 2.0)) * exp(-aft / 300.0) : 0.0;

  vec3 s = sea(flow);
  float e = 2.5;
  vec2 rp = flow / 13.0 + vec2(uTime * 0.55, -uTime * 0.38);
  vec2 rp2 = flow / 5.5 - vec2(uTime * 0.9, uTime * 0.25);
  float r0 = fbm(rp) + 0.5 * fbm(rp2);
  vec2 ripple = vec2(fbm(rp + vec2(e / 13.0, 0.0)) + 0.5 * fbm(rp2 + vec2(e / 5.5, 0.0)) - r0,
                     fbm(rp + vec2(0.0, e / 13.0)) + 0.5 * fbm(rp2 + vec2(0.0, e / 5.5)) - r0);
  vec2 slope = s.xy + ripple * 0.75 + vec2(-0.35, 0.35 * sign(w.y - mid)) * ridge;
  vec3 n = normalize(vec3(-slope, 1.0));

  vec3 view = normalize(vec3(0.5, 0.5, 0.707));
  vec3 sun = normalize(vec3(-0.25, 0.62, 0.74));
  float fres = 0.02 + 0.98 * pow(1.0 - max(dot(n, view), 0.0), 5.0);
  vec3 r = reflect(-view, n);
  vec3 sky = mix(vec3(0.66, 0.77, 0.83), vec3(0.20, 0.42, 0.66), clamp(r.z, 0.0, 1.0));

  float depth = fbm(w / 260.0);
  vec3 body = mix(vec3(0.010, 0.085, 0.155), vec3(0.018, 0.185, 0.215), depth * 0.8 + clamp(s.z, -0.4, 0.6) * 0.35);
  body *= 0.72 + 0.38 * max(dot(n, sun), 0.0);
  body += vec3(0.02, 0.17, 0.15) * max(s.z, 0.0) * 0.45;              // light through the crests
  body += vec3(0.05, 0.26, 0.25) * clamp(wash * 1.1 + kelvin * 0.25, 0.0, 1.0); // aerated water
  vec3 col = mix(body, sky, clamp(fres * 2.6, 0.0, 0.85));
  float gl = max(dot(r, sun), 0.0);
  col += vec3(1.0, 0.94, 0.80) * (pow(gl, 190.0) * 0.9 + pow(gl, 24.0) * 0.07);

  // shade and reflection of the hull on the near side
  float near = w.y - mid - half_;
  if (near > 0.0 && w.x > 16.0 && w.x < nose - 26.0)
    col = mix(col, vec3(0.012, 0.050, 0.095), 0.62 * exp(-(near + ripple.y * 30.0) / 26.0));

  float lace = fbm(flow / 6.5 + vec2(fbm(flow / 17.0 + uTime * 0.2)) * 2.2);
  float contact = exp(-hull / (3.5 + 6.0 * t)) * (0.55 + 0.45 * t);
  float bow = exp(-pow((w.x - (nose - 34.0)) / 34.0, 2.0)) * exp(-max(dy, 0.0) / 14.0);
  float crest = smoothstep(0.62, 1.35, s.z) * smoothstep(0.52, 0.78, fbm(flow / 34.0));
  float amount = contact * 0.95 + bow * 1.1 + wash * 0.95 + kelvin * (0.55 + 0.25 * ridge) + crest * 0.45;
  float foam = smoothstep(1.02 - amount, 1.34 - amount, lace + 0.16) * clamp(amount * 1.7, 0.0, 1.0);
  col = mix(col, vec3(0.87, 0.93, 0.94), foam * 0.93);

  // haze towards the far side of the frame
  float far = 1.0 - px.y / uSize.y;
  col = mix(col, vec3(0.17, 0.33, 0.43), smoothstep(0.55, 1.0, far) * 0.4);
  col += (hash(px) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

function program(gl: WebGLRenderingContext) {
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(prog, shader);
  }
  gl.linkProgram(prog);
  return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null;
}

export function Ocean({ active, lite }: { active: boolean; lite: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useMedia(REDUCED);

  useEffect(() => {
    const box = host.current!;
    const hero = box.parentElement!;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    const prog = gl && program(gl);
    if (!gl || !prog) return; // the painted background and SVG water stay
    box.append(canvas);
    hero.dataset.ocean = '';

    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uMap = u('uMap'), uSize = u('uSize'), uTime = u('uTime'), uShip = u('uShip');

    const budget = lite ? 600_000 : 1_500_000; // most pixels shaded per frame
    let quality = 1, interval = 0, frame = 0, last = 0, slow = 0, frozen = false;
    const draw = (now: number) => {
      // the sea is laid out in the ship drawing's own coordinates
      const svg = hero.querySelector<SVGSVGElement>('svg.vessel');
      const m = svg?.getScreenCTM(), r = canvas.getBoundingClientRect();
      if (!svg || !m || !r.width || !r.height) return;
      const [len, beam, nose] = svg.dataset.ship!.split(' ').map(Number);
      const scale = Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(budget / (r.width * r.height))) * quality;
      const width = Math.round(r.width * scale), height = Math.round(r.height * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width; canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform4f(uShip, len, beam, nose, WATER);
      gl.uniform2f(uSize, width, height);
      gl.uniform4f(uMap, r.width / width / m.a, r.height / height / m.d, (r.left - m.e) / m.a, (r.top - m.f) / m.d);
      gl.uniform1f(uTime, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Up to 60 frames a second. A device that lags gets fewer pixels, then 30 fps, then a still sea.
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const gap = now - last;
      if (gap < Math.max(15, interval) || document.hidden || document.body.classList.contains('sheet-open')) return;
      last = now;
      if (gap < 250) slow = gap > Math.max(24, interval * 1.7) ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 30) {
        slow = 0;
        if (quality > 0.55) quality *= 0.8;
        else if (!interval) interval = 31;
        else { frozen = true; cancelAnimationFrame(frame); }
      }
      draw(now);
    };

    const redraw = () => draw(reduced ? 8000 : performance.now());
    const still = reduced || !active;
    const onScroll = () => { if (still || frozen) redraw(); }; // a resting sea still has to follow the ship
    const resize = new ResizeObserver(redraw);
    resize.observe(hero);
    addEventListener('scroll', onScroll, { passive: true });
    if (still) redraw();
    else frame = requestAnimationFrame(tick);

    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame); delete hero.dataset.ocean; canvas.remove(); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener('scroll', onScroll);
      canvas.removeEventListener('webglcontextlost', lost);
      delete hero.dataset.ocean;
      canvas.remove();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [active, lite, reduced]);

  return <div ref={host} className="ocean" aria-hidden="true" />;
}
