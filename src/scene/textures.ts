import { BODY } from './pose';

/*
 * Textures drawn at start-up, so nothing has to be downloaded. Paint sheets carry data, not colour:
 * red = lettering, green = cleanliness (grime darkens it), blue = roughness variation.
 */
function seeded(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
}

function sheet(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
}

const INK = '#fff';

/** Cuts a crisp stencil out of the small logo file. */
function stencil(img: HTMLImageElement, sx: number, sy: number, sw: number, sh: number, height: number) {
  const width = Math.round((height * sw) / sh);
  const [c, g] = sheet(width, Math.round(height));
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const a = Math.min(1, Math.max(0, (d.data[i + 3] / 255 - 0.5) * 5 + 0.5));
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = a * 255;
  }
  g.putImageData(d, 0, 0);
  return c;
}

/** Faint streaks, dust and scuffs: enough to read as used steel, not as rust. */
function weather(g: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  const r = seeded(seed);
  g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 90; i++) { // broad uneven fading and roughness
    const x = r() * w, y = r() * h, s = h * (0.1 + r() * 0.3), v = g.createRadialGradient(x, y, 0, x, y, s);
    v.addColorStop(0, `rgba(255,${232 + r() * 14},${150 + r() * 80},.5)`); v.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = v; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < w / 9; i++) { // rain streaks from the top rail
    const x = r() * w, len = h * (0.05 + r() ** 2 * 0.6), v = g.createLinearGradient(0, 0, 0, len);
    v.addColorStop(0, `rgba(255,${185 + r() * 50},190,${0.1 + r() * 0.3})`); v.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = v; g.fillRect(x, 0, 1 + r() * h * 0.006, len);
  }
  const dust = g.createLinearGradient(0, h, 0, h * 0.72);
  dust.addColorStop(0, 'rgba(255,205,150,.55)'); dust.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = dust; g.fillRect(0, 0, w, h);
  g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { // scuffs
    const x = r() * w, y = h * (0.3 + r() * 0.7), l = h * r() * 0.09;
    g.strokeStyle = `rgba(255,${120 + r() * 90},120,${0.12 + r() * 0.3})`; g.lineWidth = 0.6 + r() * h * 0.0016;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - 0.5) * l * 0.5); g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
}

/** The long side: company name bottom-left, small print top-left, the anchor on the right. */
export function sidePaint(logo: HTMLImageElement, w: number, plain = false) {
  const h = Math.round((w * BODY.H) / BODY.L);
  const [c, g] = sheet(w, h);
  g.fillStyle = '#00ffff'; g.fillRect(0, 0, w, h);
  if (!plain) {
  g.fillStyle = INK; g.textBaseline = 'alphabetic';
  g.font = `600 ${h * 0.036}px "Manrope Variable", sans-serif`;
  g.fillText('NVOCC · CONTAINER LINE', w * 0.055, h * 0.135);
  g.fillText('CBD BELAPUR, INDIA', w * 0.055, h * 0.185);
  g.letterSpacing = `${-h * 0.004}px`;
  g.font = `800 ${h * 0.155}px "Manrope Variable", sans-serif`; g.fillText('Sky Bliss', w * 0.05, h * 0.735);
  g.font = `500 ${h * 0.155}px "Manrope Variable", sans-serif`; g.fillText('Container Line', w * 0.05, h * 0.875);
  const m = stencil(logo, 0, 0, 129, 187, h * 0.76);
  g.drawImage(m, w * 0.955 - m.width, h * 0.115);
  }
  weather(g, w, h, 7);
  return c;
}

/** The door end: the anchor with the company name beside it, low across both doors. */
export function doorPaint(logo: HTMLImageElement, w: number) {
  const h = Math.round((w * BODY.H) / BODY.W);
  const [c, g] = sheet(w, h);
  g.fillStyle = '#00ffff'; g.fillRect(0, 0, w, h);
  const m = stencil(logo, 0, 0, 129, 187, h * 0.33);
  g.drawImage(m, w * 0.13, h * 0.55);
  g.fillStyle = INK;
  g.font = `800 ${h * 0.165}px "Manrope Variable", sans-serif`;
  g.fillText('Sky', w * 0.42, h * 0.7); g.fillText('Bliss', w * 0.42, h * 0.85);
  weather(g, w, h, 23);
  return c;
}

/** Shallow dents and orange-peel in the paint, as a repeating height map. */
export function dents() {
  const n = 512, r = seeded(5), [c, g] = sheet(n, n);
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  const blob = (x: number, y: number, s: number, v: number, a: number) => {
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
      if (x + ox + s < 0 || x + ox - s > n || y + oy + s < 0 || y + oy - s > n) continue;
      const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s);
      q.addColorStop(0, `rgba(${v},${v},${v},${a})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = q; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2);
    }
  };
  for (let i = 0; i < 60; i++) blob(r() * n, r() * n, 40 + r() * 90, r() > 0.5 ? 255 : 0, 0.16);
  for (let i = 0; i < 2600; i++) blob(r() * n, r() * n, 1.5 + r() * 3, r() > 0.5 ? 200 : 60, 0.16);
  return c;
}

/** Diagonal lay of a wire rope. */
export function strands() {
  const [c, g] = sheet(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const v = Math.abs(Math.sin(((x + y) / 64) * Math.PI * 2)) * 255;
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 1, 1);
  }
  return c;
}
