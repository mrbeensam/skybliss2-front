import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BODY } from './pose';
import { dents, doorPaint, sidePaint, strands } from './textures';

const { L, H, W } = BODY;
const POST = 0.13, TOP = 0.085, SILL = 0.165;
/** Height of the hook above the container's centre, where the slings meet. */
export const APEX = H / 2 + 1.03;

type XYZ = [number, number, number];

/**
 * Trapezoidal corrugation with rolled bends, shaded darker in the folds and under the rails. `view` is the
 * slope of the line of sight: lettering is stencilled along it, so it stays readable across the folds.
 */
function corrugated(width: number, y0: number, y1: number, pitch: number, depth: number, full: number, view: number) {
  const n = Math.round(width / pitch), p = width / n, raw: [number, number][] = [[-width / 2, 0]];
  for (let i = 0; i < n; i++) {
    const x = -width / 2 + i * p;
    raw.push([x + p * 0.17, 0], [x + p * 0.33, -depth], [x + p * 0.67, -depth], [x + p * 0.83, 0]);
  }
  raw.push([width / 2, 0]);
  // Each fold becomes a short three-point bend.
  const line: [number, number][] = [raw[0]];
  for (let i = 1; i < raw.length - 1; i++) {
    const [a, b, c] = [raw[i - 1], raw[i], raw[i + 1]], r = 0.011;
    const back = Math.hypot(b[0] - a[0], b[1] - a[1]), fore = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const s: [number, number] = [b[0] + ((a[0] - b[0]) * r) / back, b[1] + ((a[1] - b[1]) * r) / back];
    const e: [number, number] = [b[0] + ((c[0] - b[0]) * r) / fore, b[1] + ((c[1] - b[1]) * r) / fore];
    line.push(s, [(s[0] + 2 * b[0] + e[0]) / 4, (s[1] + 2 * b[1] + e[1]) / 4], e);
  }
  line.push(raw[raw.length - 1]);

  const rows = [0, 0.012, 0.03, 0.07, 0.16, 0.5, 0.84, 0.93, 0.965, 0.985, 1];
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [];
  line.forEach(([x, z], i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d;
    rows.forEach((t) => {
      const y = y0 + (y1 - y0) * t, deep = -z / depth;
      const rim = Math.min(1, 0.45 + 9 * Math.min(t, 1 - t));
      const ao = (1 - 0.3 * deep) * (1 - (1 - rim) * (0.35 + 0.65 * deep));
      pos.push(x, y, z); nor.push(nx, 0, nz); uv.push((x - z * view) / full + 0.5, y / H + 0.5); col.push(ao, ao, ao);
    });
  });
  const m = rows.length;
  for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < m - 1; j++) {
    const a = i * m + j, b = a + m;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

const box = (w: number, h: number, d: number, at: XYZ, r = 0.008) =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)).translate(...at);

/** A straight round bar between two points. */
function bar(a: XYZ, b: XYZ, r: number, sides = 12) {
  const from = new THREE.Vector3(...a), dir = new THREE.Vector3(...b).sub(from), len = dir.length();
  return new THREE.CylinderGeometry(r, r, len, sides).translate(0, len / 2, 0)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())).translate(...a);
}

/** Bottom side rail with two real fork pockets cut through it. */
function pocketRail() {
  const len = L - 0.2, s = new THREE.Shape([[-len / 2, 0], [len / 2, 0], [len / 2, SILL], [-len / 2, SILL]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const x of [-0.72, 0.72]) {
    const a = x - 0.2, b = x + 0.2, lo = 0.045, hi = 0.13, r = 0.018, hole = new THREE.Path();
    hole.moveTo(a + r, lo).lineTo(b - r, lo).quadraticCurveTo(b, lo, b, lo + r).lineTo(b, hi - r).quadraticCurveTo(b, hi, b - r, hi)
      .lineTo(a + r, hi).quadraticCurveTo(a, hi, a, hi - r).lineTo(a, lo + r).quadraticCurveTo(a, lo, a + r, lo);
    s.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2 }).translate(0, -H / 2, W / 2 - 0.05);
}

/** Crane hook: a bent bar that is thickest at the saddle and tapers to the tip. */
function hookShape() {
  const pts = [[0, 0.34], [0, 0.23], [-0.02, 0.17], [-0.088, 0.1], [-0.11, 0.01], [-0.06, -0.068], [0.03, -0.075], [0.095, -0.02], [0.108, 0.055]];
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const g = new THREE.TubeGeometry(curve, 60, 1, 14), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, c = curve.getPointAt(t), r = t < 0.3 ? 0.027 : 0.027 + 0.017 * Math.sin(((t - 0.3) / 0.7) * Math.PI) - 0.014 * Math.max(0, (t - 0.6) / 0.4);
    for (let j = 0; j <= 14; j++) { const k = i * 15 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return mergeGeometries([g.toNonIndexed(), new THREE.SphereGeometry(0.014, 10, 8).translate(0.108, 0.055, 0).toNonIndexed()])!;
}

const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list.map((g) => {
  const q = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
  return q;
}))!;

export type Paint = { paint: THREE.Color; ink: THREE.Color };

export function buildModel(logo: HTMLImageElement, fine: boolean, anisotropy: number, yard = false) {
  const tex = (c: HTMLCanvasElement, repeat?: XYZ | [number, number]) => {
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = anisotropy;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  };
  const ink = { value: new THREE.Color() };
  const height = dents();

  // --- materials
  const painted = (sheet: HTMLCanvasElement, bump: [number, number]) => {
    const m = new THREE.MeshStandardMaterial({ map: tex(sheet), bumpMap: tex(height, bump), bumpScale: 1.1, roughness: 0.46, vertexColors: true });
    m.onBeforeCompile = (s) => {
      s.uniforms.uInk = ink;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uInk;')
        .replace('#include <map_fragment>', `
          vec3 sheet = texture2D( map, vMapUv ).rgb;
          diffuseColor.rgb = mix( diffuseColor.rgb, uInk, sheet.r ) * mix( vec3( .36, .33, .3 ), vec3( 1. ), sheet.g );`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( roughness + ( 1. - sheet.b ) * .4, 0., 1. );');
    };
    return m;
  };
  const side = painted(sidePaint(logo, fine ? 3072 : 2048, yard), [5, 2.4]);
  const door = painted(doorPaint(logo, fine ? 1400 : 1024), [2.2, 2.4]);
  const frame = new THREE.MeshStandardMaterial({ roughness: 0.44, bumpMap: tex(height, [1, 1]), bumpScale: 0.5 });
  const under = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const zinc = new THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: 0.75, roughness: 0.4 });
  const iron = new THREE.MeshStandardMaterial({ color: '#747a82', metalness: 0.85, roughness: 0.38, bumpMap: tex(height, [1, 1]), bumpScale: 0.8 });
  const wire = new THREE.MeshStandardMaterial({ color: '#a4aab2', metalness: 0.85, roughness: 0.36, bumpMap: tex(strands(), [3, 40]), bumpScale: 2 });
  const dark = new THREE.MeshStandardMaterial({ color: '#15181c', roughness: 0.9, side: THREE.DoubleSide });

  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D) => {
    const o = new THREE.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };

  // --- container
  const body = new THREE.Group(), slings = new THREE.Group();
  body.add(slings);
  const lo = -H / 2 + SILL - 0.01, hi = H / 2 - TOP + 0.01;
  const long = corrugated(L - POST * 2 + 0.01, lo, hi, 0.262, 0.04, L, 0.8).translate(0, 0, W / 2 - 0.026);
  mesh(long, side, body);
  mesh(long, side, body).rotation.y = Math.PI;

  const steel: THREE.BufferGeometry[] = [], holes: THREE.BufferGeometry[] = [], bolts: THREE.BufferGeometry[] = [];
  const turn = (g: THREE.BufferGeometry) => g.clone().rotateY(Math.PI);
  const rail = pocketRail(), cap = box(L - 0.2, TOP, 0.07, [0, H / 2 - TOP / 2, W / 2 - 0.037]);
  const lip = box(L - 0.24, 0.016, 0.05, [0, -H / 2 + SILL + 0.004, W / 2 - 0.018], 0.005);
  steel.push(rail, turn(rail), cap, turn(cap), lip, turn(lip));
  for (const x of [-1, 1]) {
    steel.push(
      box(0.09, 0.14, W - 0.2, [x * (L / 2 - 0.05), H / 2 - 0.07, 0]),
      box(0.09, SILL, W - 0.2, [x * (L / 2 - 0.05), -H / 2 + SILL / 2, 0]),
    );
    for (const z of [-1, 1]) {
      steel.push(box(POST, H - 0.16, POST, [x * (L / 2 - POST / 2 - 0.004), 0, z * (W / 2 - POST / 2 - 0.004)], 0.014));
      for (const y of [-1, 1]) {
        steel.push(box(0.19, 0.13, 0.175, [x * (L / 2 - 0.088), y * (H / 2 - 0.058), z * (W / 2 - 0.08)], 0.014));
        // the oval lifting holes in each casting
        const oval = (w: number, h: number) => new THREE.ShapeGeometry(new THREE.Shape().absellipse(0, 0, w, h, 0, Math.PI * 2), 20);
        holes.push(oval(0.045, 0.029).rotateY(z > 0 ? 0 : Math.PI).translate(x * (L / 2 - 0.095), y * (H / 2 - 0.058), z * (W / 2 + 0.0085)));
        holes.push(oval(0.04, 0.029).rotateY((x * Math.PI) / 2).translate(x * (L / 2 + 0.0085), y * (H / 2 - 0.058), z * (W / 2 - 0.085)));
        if (y < 0) holes.push(oval(0.055, 0.03).rotateX(Math.PI / 2).translate(x * (L / 2 - 0.09), -H / 2 - 0.0085, z * (W / 2 - 0.08)));
      }
    }
  }
  // fork pockets run right through the floor
  for (const x of [-0.72, 0.72]) holes.push(new THREE.BoxGeometry(0.42, 0.086, 0.3).translate(x, -H / 2 + 0.0895, W / 2 - 0.19), new THREE.BoxGeometry(0.42, 0.086, 0.3).translate(x, -H / 2 + 0.0895, 0.19 - W / 2));

  // --- doors, on the end that faces the viewer
  const doorX = L / 2 - 0.035, leaf = (W - POST * 2) / 2 - 0.006;
  const toEnd = (g: THREE.BufferGeometry) => g.rotateY(Math.PI / 2).translate(doorX, 0, 0);
  for (const s of [-1, 1]) {
    const g = corrugated(leaf - 0.05, lo + 0.03, H / 2 - 0.15, 0.24, 0.056, W, -0.9).translate((s * (leaf + 0.008)) / 2, 0, 0);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + (s * (leaf + 0.008)) / 2 / W);
    mesh(toEnd(g), door, body);
    const mid = (s * (leaf + 0.008)) / 2;
    for (const e of [-1, 1]) steel.push(toEnd(box(0.03, hi - lo - 0.09, 0.05, [mid + e * (leaf / 2 - 0.014), (lo + hi) / 2 - 0.02, -0.02], 0.006)));
    for (const o of [0.23, 0.76]) {
      const x = s * o;
      bolts.push(toEnd(bar([x, -H / 2 + 0.1, 0.038], [x, H / 2 - 0.07, 0.038], 0.0155)));
      for (const y of [-H / 2 + 0.11, H / 2 - 0.08]) steel.push(toEnd(box(0.1, 0.05, 0.055, [x, y, 0.03], 0.01)));
      for (const y of [-0.62, 0.6]) steel.push(toEnd(box(0.085, 0.04, 0.03, [x, y, 0.034], 0.006)));
    }
    bolts.push(toEnd(box(0.44, 0.026, 0.014, [s * 0.47, -0.27, 0.062], 0.005)), toEnd(box(0.05, 0.085, 0.03, [s * 0.68, -0.27, 0.05], 0.006)));
    for (const y of [-0.9, -0.3, 0.3, 0.9]) steel.push(toEnd(box(0.1, 0.06, 0.04, [s * (W / 2 - 0.14), y, 0.016], 0.01)));
  }
  holes.push(toEnd(new THREE.PlaneGeometry(W - 0.2, H - 0.2).translate(0, 0, -0.075)));
  mesh(new THREE.PlaneGeometry(W - 0.1, H - 0.1).rotateY(-Math.PI / 2).translate(-L / 2 + 0.05, 0, 0), frame, body);

  // --- roof and floor
  mesh(new THREE.BoxGeometry(L - 0.12, 0.03, W - 0.1).translate(0, H / 2 - 0.045, 0), frame, body);
  const floor = [new THREE.BoxGeometry(L - 0.12, 0.02, W - 0.08).translate(0, -H / 2 + 0.05, 0)];
  for (let i = 0; i < 17; i++) floor.push(new THREE.BoxGeometry(0.07, 0.03, W - 0.09).translate(-L / 2 + 0.35 + (i * (L - 0.7)) / 16, -H / 2 + 0.045, 0));
  mesh(merge(floor), under, body);

  mesh(merge(steel), frame, body);
  mesh(merge(holes), dark, body).castShadow = false;
  mesh(merge(bolts), zinc, body);

  // --- slings: shackle on every corner casting, tensioner, wire rope to the hook
  const fittings: THREE.BufferGeometry[] = [], ropes: THREE.BufferGeometry[] = [];
  const top = new THREE.Vector3(0, APEX - 0.02, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const base: XYZ = [x * (L / 2 - 0.085), H / 2, z * (W / 2 - 0.085)], eye: XYZ = [base[0], H / 2 + 0.17, base[2]];
    fittings.push(
      bar([base[0], H / 2 - 0.02, base[2]], [base[0], H / 2 + 0.05, base[2]], 0.034, 16),
      new THREE.TorusGeometry(0.046, 0.0135, 10, 22).scale(0.85, 1.35, 1).translate(base[0], H / 2 + 0.105, base[2]),
      bar([base[0] - 0.06, H / 2 + 0.06, base[2]], [base[0] + 0.06, H / 2 + 0.06, base[2]], 0.014),
      new THREE.SphereGeometry(0.03, 14, 10).translate(...eye),
    );
    const from = new THREE.Vector3(...eye), dir = top.clone().sub(from), len = dir.length(), at = (d: number) => from.clone().addScaledVector(dir, d / len).toArray() as XYZ;
    fittings.push(bar(at(0.02), at(0.14), 0.011), bar(at(0.12), at(0.36), 0.021, 8), bar(at(0.34), at(0.46), 0.014), bar(at(len - 0.26), at(len - 0.12), 0.018));
    ropes.push(bar(at(0.42), at(len), 0.0095, 10));
  }
  mesh(merge(fittings), iron, slings);
  mesh(merge(ropes), wire, slings);

  // --- pulley block and hook
  const crane = new THREE.Group(), block: THREE.BufferGeometry[] = [], y = APEX + 0.57;
  const disc = (r: number, d: number, z: number) => new THREE.CylinderGeometry(r, r, d, 48).rotateX(Math.PI / 2).translate(0, y, z);
  for (const s of [-1, 1]) block.push(
    disc(0.215, 0.022, s * 0.075), disc(0.19, 0.012, s * 0.09), disc(0.07, 0.03, s * 0.1), disc(0.034, 0.03, s * 0.122),
    box(0.15, 0.2, 0.02, [0, y - 0.2, s * 0.06]),
    ...[0, 1, 2, 3].map((i) => new THREE.CylinderGeometry(0.012, 0.012, 0.016, 6).rotateX(Math.PI / 2).translate(0.15 * Math.cos(i * 1.571 + 0.78), y + 0.15 * Math.sin(i * 1.571 + 0.78), s * 0.1)),
  );
  block.push(disc(0.16, 0.05, 0), disc(0.19, 0.012, 0.03), disc(0.19, 0.012, -0.03),
    box(0.13, 0.09, 0.15, [0, y - 0.27, 0], 0.02), new THREE.CylinderGeometry(0.05, 0.06, 0.06, 24).translate(0, APEX + 0.245, 0),
    hookShape().translate(0, APEX - 0.0, 0), new THREE.TorusGeometry(0.055, 0.012, 10, 28).rotateY(0.9).translate(0, APEX - 0.035, 0));
  mesh(merge(block), iron, crane);
  const falls: THREE.BufferGeometry[] = [];
  for (const x of [-0.165, 0.165]) for (const z of [-0.022, 0.022]) falls.push(bar([x, y, z], [x, y + 9, z], 0.0135, 10));
  mesh(merge(falls), wire, crane);
  crane.rotation.y = 0.42;

  // The closing scene stands in a yard instead: no crane, and plain neighbours beside and below.
  if (yard) {
    crane.visible = slings.visible = false;
    const other = new Map<THREE.Material, THREE.Material>();
    for (const m of [side, door, frame, under]) {
      const c = m.clone();
      c.color.set('#e08a1e'); c.onBeforeCompile = m.onBeforeCompile;
      other.set(m, c);
    }
    const parts = body.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh);
    const place = (x: number, y: number, z: number) => {
      const g = new THREE.Group();
      for (const o of parts) { const c = o.clone(); c.material = other.get(o.material as THREE.Material) ?? o.material; g.add(c); }
      g.position.set(x, y, z);
      return g;
    };
    body.add(place(L + 0.5, -0.42, -1.5), place(0.9, -H - 0.1, 0.35), place(0.9 - L - 0.12, -H - 0.1, 0.35), place(0.9 + L + 0.12, -H - 0.1, 0.35));
  }

  const setPaint = (p: Paint) => {
    side.color.copy(p.paint); door.color.copy(p.paint); frame.color.copy(p.paint); under.color.copy(p.paint);
    ink.value.copy(p.ink);
  };
  return { body, crane, setPaint };
}
