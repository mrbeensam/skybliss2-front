/** Procedural port models in metres. x runs along the quay, z from the quay towards the sea, y up. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { weather } from './realism';

export const BOX = { l: 6.06, h: 2.59, w: 2.44 };

type V3 = [number, number, number];
const mix = THREE.MathUtils.lerp;
const box = (w: number, h: number, d: number, [x, y, z]: V3) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, pos?: V3, shadows = true) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  m.castShadow = m.receiveShadow = shadows;
  parent.add(m);
  return m;
}

/** A straight steel member between two points. */
export function beam(parent: THREE.Object3D, mat: THREE.Material, a: V3, b: V3, size: number) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
  const m = mesh(new THREE.BoxGeometry(size, size, from.distanceTo(to)), mat, parent);
  m.position.copy(from).lerp(to, 0.5);
  m.lookAt(parent.localToWorld(to.clone()));
  return m;
}

/** A corrugated wall in the x/y plane, facing +z, with trapezoidal ribs. */
function corrugated(width: number, height: number, depth = 0.045, pitch = 0.3) {
  const n = Math.round(width / pitch), step = width / n;
  const geo = new THREE.PlaneGeometry(width, height, n * 6, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = ((p.getX(i) + width / 2) / step) % 1;
    const rib = u < 1 / 6 ? u * 6 : u < 0.5 ? 1 : u < 4 / 6 ? (4 / 6 - u) * 6 : 0;
    p.setZ(i, rib * depth);
  }
  const flat = geo.toNonIndexed(); // crisp fold lines
  flat.computeVertexNormals();
  return flat;
}

/** ISO 20 ft container: a paint shell (walls, frame, castings) and separate dark door hardware. */
export function containerGeometry() {
  const { l, h, w } = BOX;
  const shell: THREE.BufferGeometry[] = [];
  const wall = (g: THREE.BufferGeometry, ry: number, x: number, z: number) => shell.push(g.rotateY(ry).translate(x, 0, z));
  wall(corrugated(l - 0.2, h - 0.24), 0, 0, w / 2 - 0.06);
  wall(corrugated(l - 0.2, h - 0.24), Math.PI, 0, -w / 2 + 0.06);
  wall(corrugated(w - 0.2, h - 0.24), -Math.PI / 2, -l / 2 + 0.06, 0);
  wall(corrugated(w - 0.2, h - 0.24, 0.02, 0.55), Math.PI / 2, l / 2 - 0.06, 0); // door end
  shell.push(corrugated(l - 0.2, w - 0.2, 0.025, 0.4).rotateX(-Math.PI / 2).translate(0, h / 2 - 0.05, 0));
  const solid: THREE.BufferGeometry[] = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    solid.push(box(0.14, h, 0.14, [x * (l / 2 - 0.07), 0, z * (w / 2 - 0.07)]));
    for (const y of [-1, 1]) solid.push(box(0.2, 0.13, 0.18, [x * (l / 2 - 0.08), y * (h / 2 - 0.055), z * (w / 2 - 0.07)]));
  }
  for (const y of [-1, 1]) {
    for (const z of [-1, 1]) solid.push(box(l - 0.2, 0.13, 0.1, [0, y * (h / 2 - 0.065), z * (w / 2 - 0.05)]));
    for (const x of [-1, 1]) solid.push(box(0.1, 0.13, w - 0.2, [x * (l / 2 - 0.05), y * (h / 2 - 0.065), 0]));
  }
  solid.push(box(l - 0.2, 0.08, w - 0.2, [0, -h / 2 + 0.1, 0]));
  for (const g of solid) shell.push(g.toNonIndexed());
  const hardware: THREE.BufferGeometry[] = [];
  for (const z of [-0.85, -0.28, 0.28, 0.85]) {
    hardware.push(new THREE.CylinderGeometry(0.022, 0.022, h - 0.2, 6).translate(l / 2 - 0.01, 0, z));
    hardware.push(box(0.04, 0.05, 0.3, [l / 2, -0.25, z + 0.13]));
    for (const y of [-0.9, 0, 0.9]) hardware.push(box(0.05, 0.09, 0.09, [l / 2 - 0.02, y, z]));
  }
  hardware.push(box(0.02, h - 0.3, 0.03, [l / 2 - 0.03, 0, 0]));
  return { paint: mergeGeometries(shell)!, hardware: mergeGeometries(hardware.map((g) => g.toNonIndexed()))! };
}

/** Painted lettering on a transparent panel. */
export function decal(lines: [string, number][], width: number, height: number, color = '#f7f4ec') {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round(1024 * height / width);
  const g = c.getContext('2d')!;
  g.fillStyle = color; g.textBaseline = 'top';
  let y = 8;
  for (const [text, size] of lines) {
    g.font = `700 ${size}px "Barlow Condensed", "Arial Narrow", sans-serif`;
    g.fillText(text, 12, y);
    y += size * 1.05;
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
}

export interface Materials { concrete: THREE.MeshStandardMaterial; steel: (color: THREE.ColorRepresentation, rough?: number) => THREE.MeshStandardMaterial; structure: (color: THREE.ColorRepresentation, rough: number) => THREE.MeshStandardMaterial }

/** Lets every part of a loaded model cast and receive shadows. */
function prepare(model: THREE.Object3D) {
  model.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true; });
}

/** "Container Ship" by vinish.dev (CC BY 4.0) with its own cargo stripped from the file: 200 m long, 32 m beam, bow towards +x. */
export function ship(model: THREE.Object3D) {
  prepare(model);
  const worn = new Set<THREE.MeshStandardMaterial>();
  model.traverse((o) => {
    const material = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (material && /^(Paint_|Deck_|Antifouling)/.test(material.name)) worn.add(material);
  });
  worn.forEach((material) => weather(material, 'paint'));
  model.rotation.y = Math.PI / 2;
  model.position.set(12, -10.9, 18); // hatch covers land on deck height 8, bridge clear of the cargo
  const g = new THREE.Group();
  const name = decal([['SKY BLISS', 230]], 18, 4.4);
  name.position.set(-44, 4.6, 1.9); name.rotation.y = Math.PI;
  g.add(model, name);
  return g;
}

/** Joins a group's fixed parts into one mesh per material, so fine detail costs almost no extra draw calls. */
function fuse(group: THREE.Group) {
  const sets = new Map<string, { material: THREE.Material; shadows: boolean; parts: THREE.BufferGeometry[] }>();
  for (const child of [...group.children]) {
    const m = child as THREE.Mesh;
    if (!m.isMesh) continue;
    m.updateMatrix();
    const material = m.material as THREE.Material, key = `${material.uuid}${m.castShadow}`;
    let set = sets.get(key);
    if (!set) sets.set(key, set = { material, shadows: m.castShadow, parts: [] });
    set.parts.push((m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix));
    group.remove(m);
    m.geometry.dispose();
  }
  for (const { material, shadows, parts } of sets.values()) {
    mesh(mergeGeometries(parts)!, material, group, undefined, shadows);
    parts.forEach((p) => p.dispose());
  }
}

/** Yellow and black warning stripes. */
function hazard() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#d9a21f'; g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#15181b';
  for (let x = -64; x < 256; x += 48) {
    g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 24, 64); g.lineTo(x + 88, 0); g.lineTo(x + 64, 0); g.fill();
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.6 });
}

/** Ship-to-shore gantry crane standing on the quay (deck height 3). Trolley moves along z. */
export function crane(mats: Materials) {
  const g = new THREE.Group();
  const blue = mats.structure(0x1f5f96, 0.42), yellow = mats.structure(0xe0a52a, 0.45), white = mats.structure(0xe6e9e8, 0.45);
  const dark = mats.structure(0x262d33, 0.55), grey = mats.structure(0x7d868d, 0.5);
  const stripes = hazard();
  const glass = new THREE.MeshStandardMaterial({ color: 0x17384a, roughness: 0.04, metalness: 0.95 });
  const flood = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: 1.2 });
  const top = 37;
  const cyl = (r: number, length: number, at: V3, mat: THREE.Material, axis: 'x' | 'y' | 'z' = 'y') => {
    const geo = new THREE.CylinderGeometry(r, r, length, 16);
    if (axis === 'x') geo.rotateZ(Math.PI / 2);
    if (axis === 'z') geo.rotateX(Math.PI / 2);
    return mesh(geo, mat, g, at);
  };
  const plate = (w: number, h: number, d: number, at: V3, mat: THREE.Material, shadows = true) => mesh(box(w, h, d, [0, 0, 0]), mat, g, at, shadows);
  /** Handrail with posts, running along x or z. */
  const rail = (a: V3, b: V3) => {
    const along = a[0] !== b[0] ? 0 : 2, length = Math.abs(b[along] - a[along]), n = Math.max(1, Math.round(length / 1.6));
    for (const h of [1.05, 0.55]) beam(g, yellow, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], 0.06);
    for (let i = 0; i <= n; i++) {
      const at: V3 = [mix(a[0], b[0], i / n), a[1] + 0.53, mix(a[2], b[2], i / n)];
      plate(0.06, 1.06, 0.06, at, yellow, false);
    }
  };

  for (const x of [-9, 9]) {
    for (const z of [-4, -24]) {
      // leg: rounded box section with bolted flange joints
      mesh(new RoundedBoxGeometry(1.3, top - 4.6, 1.3, 2, 0.09), blue, g, [x, (top + 4.6) / 2, z]);
      for (const y of [6, 14, 22, 30]) {
        plate(1.52, 0.1, 1.52, [x, y, z], blue);
        for (let i = -0.6; i <= 0.61; i += 0.3) for (const s of [-0.71, 0.71]) {
          plate(0.07, 0.18, 0.07, [x + i, y, z + s], dark, false);
          plate(0.07, 0.18, 0.07, [x + s, y, z + i], dark, false);
        }
      }
      // travelling gear: equaliser beam, two bogies of two wheels each, buffers
      plate(1.7, 0.4, 1.7, [x, 4.75, z], dark);
      plate(4.2, 0.55, 0.9, [x, 4.38, z], yellow);
      for (const dx of [-1.2, 1.2]) {
        cyl(0.17, 1.15, [x + dx, 4.08, z], dark, 'z');
        plate(1.75, 0.42, 1.15, [x + dx, 3.86, z], yellow);
        for (const w of [-0.46, 0.46]) {
          cyl(0.38, 0.34, [x + dx + w, 3.42, z], dark, 'z');
          for (const side of [-0.2, 0.2]) cyl(0.14, 0.08, [x + dx + w, 3.42, z + side], grey, 'z');
        }
      }
      for (const end of [-2.22, 2.22]) {
        plate(0.14, 0.5, 1.2, [x + end, 3.86, z], stripes);
        cyl(0.14, 0.3, [x + end + Math.sign(end) * 0.2, 3.86, z], dark, 'x');
      }
    }
    beam(g, blue, [x, 15, -4], [x, 15, -24], 0.8);
    beam(g, blue, [x, 15, -24], [x, top, -4], 0.5);
    beam(g, blue, [x, top, -24], [x, top, -4], 1);
    // gusset braces where the portal meets the legs
    beam(g, blue, [x, 32.5, -4], [x, top, -8.5], 0.45);
    beam(g, blue, [x, 32.5, -24], [x, top, -19.5], 0.45);
  }
  for (const z of [-4, -24]) {
    beam(g, blue, [-9, top, z], [9, top, z], 1);
    for (const x of [-1, 1]) beam(g, blue, [x * 9, 32.5, z], [x * 4.8, top, z], 0.45);
  }
  beam(g, blue, [-9, 26, -24], [9, 26, -24], 0.7);
  plate(18, 0.7, 0.7, [0, 5.3, -4], blue); // sill beam behind the truck lane
  // crane number on the portal tie
  plate(4.4, 1.5, 0.12, [0, 26, -24.45], white);
  const number = decal([['SB  05', 250]], 4, 1.1, '#0a2342');
  number.position.set(0, 26, -24.53); number.rotation.y = Math.PI;
  g.add(number);

  // boom and backreach girders: webs, flanges, stiffeners, walkways
  for (const x of [-3.4, 3.4]) {
    const out = Math.sign(x);
    plate(0.62, 1.5, 76, [x, top + 0.4, -2], blue);
    for (const y of [-0.38, 1.18]) plate(0.95, 0.09, 76, [x, top + y, -2], blue);
    for (let z = -39; z <= 35; z += 2) plate(0.86, 1.44, 0.07, [x, top + 0.4, z], blue, false);
    plate(0.14, 0.14, 76, [x - out * 0.55, top - 0.42, -2], grey); // trolley rail
    plate(1.1, 0.07, 76, [x + out * 1.02, top + 0.9, -2], grey);
    rail([x + out * 1.52, top + 0.9, -40], [x + out * 1.52, top + 0.9, 36]);
    for (let z = -36; z <= 34; z += 10) plate(0.5, 0.22, 0.6, [x + out * 0.75, top - 0.55, z], flood, false);
    cyl(0.55, 0.22, [x, top + 1.55, 35.4], dark, 'x'); // boom-tip sheaves
    cyl(0.55, 0.22, [x, top + 1.55, -38.6], dark, 'x');
  }
  for (let z = -40; z <= 36; z += 6) beam(g, blue, [-3.4, top + 0.9, z], [3.4, top + 0.9, z], 0.35);
  plate(7.4, 0.4, 0.5, [0, top + 0.4, 36.2], stripes);

  // A-frame and forestays
  for (const x of [-3.4, 3.4]) {
    beam(g, blue, [x, top, -4], [x, 54, -8], 0.7);
    beam(g, blue, [x, top, -22], [x, 54, -8], 0.55);
    for (const [z, size] of [[34, 0.16], [16, 0.14], [-38, 0.15]]) {
      beam(g, grey, [x - 0.22, 54, -8], [x - 0.22, top + 1, z], size);
      beam(g, grey, [x + 0.22, 54, -8], [x + 0.22, top + 1, z], size);
      plate(0.7, 0.5, 0.9, [x, top + 1.25, z], dark);
    }
    cyl(0.6, 0.3, [x, 54, -8], dark, 'x');
  }
  beam(g, blue, [-3.4, 54, -8], [3.4, 54, -8], 0.7);

  // machinery house with windows, louvres, roof lip and walkway
  plate(9, 4.5, 8, [0, top + 3.4, -34], white);
  plate(9.3, 0.18, 8.3, [0, top + 5.75, -34], grey);
  plate(10.4, 0.1, 9.4, [0, top + 1.12, -34], grey);
  for (const x of [-5.15, 5.15]) rail([x, top + 1.12, -38.6], [x, top + 1.12, -29.4]);
  rail([-5.15, top + 1.12, -38.65], [5.15, top + 1.12, -38.65]);
  for (const x of [-4.52, 4.52]) {
    for (let z = -36.5; z <= -31.4; z += 1.7) plate(0.04, 0.9, 1.1, [x, top + 4.4, z], glass);
    for (let y = 0; y < 6; y++) plate(0.06, 0.09, 2.4, [x, top + 1.8 + y * 0.24, -34], dark, false);
  }
  for (const x of [-2.4, 0, 2.4]) cyl(0.6, 0.45, [x, top + 6.05, -34], grey);

  // access ladder with safety hoops and landings on the landside leg
  for (let y = 5; y < top; y += 0.4) plate(0.7, 0.045, 0.045, [10, y, -24], yellow, false);
  for (const x of [9.65, 10.35]) plate(0.08, top - 4, 0.08, [x, (top + 4) / 2, -24], yellow, false);
  for (let y = 7.5; y < top; y += 1.6) mesh(new THREE.TorusGeometry(0.45, 0.028, 6, 14, Math.PI).rotateX(-Math.PI / 2), yellow, g, [10, y, -24.05], false);
  for (const y of [15, 26, top]) {
    plate(2.2, 0.1, 2.2, [10, y, -24], grey);
    rail([11.1, y, -25.1], [11.1, y, -22.9]);
    rail([8.9, y, -25.1], [11.1, y, -25.1]);
  }
  // floodlights on the legs, and the cable reel that feeds the crane
  for (const x of [-9, 9]) for (const z of [-4.8, -23.2]) {
    plate(0.2, 0.2, 0.5, [x, 27.6, z], dark);
    plate(0.8, 0.42, 0.18, [x, 27.6, z + (z > -14 ? -0.34 : 0.34)], flood, false);
  }
  mesh(new THREE.TorusGeometry(1.45, 0.11, 8, 36), grey, g, [-9, 7.4, -3.05]);
  cyl(1.3, 0.3, [-9, 7.4, -3.1], dark, 'z');
  cyl(0.4, 0.55, [-9, 7.4, -3.05], yellow, 'z');
  const lamp = new THREE.MeshStandardMaterial({ color: 0xff8c1a, emissive: 0xff6a00, emissiveIntensity: 2 });
  mesh(new THREE.SphereGeometry(0.28, 10, 8), lamp, g, [0, 54.6, -8]);
  fuse(g);

  const trolley = new THREE.Group();
  const on = (w: number, h: number, d: number, at: V3, mat: THREE.Material) => mesh(box(w, h, d, at), mat, trolley);
  on(7.6, 0.5, 4.2, [0, top - 0.55, 0], yellow);
  for (const x of [-3.95, 3.95]) for (const z of [-1.6, 1.6]) on(0.5, 0.45, 0.9, [x * 0.72, top - 0.4, z], dark);
  for (const z of [-1.15, 1.15]) mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.6, 18).rotateZ(Math.PI / 2), grey, trolley, [0, top - 0.95, z]);
  on(2.6, 2.3, 2.4, [4.4, top - 2.2, 1.6], white); // operator cabin
  on(2.66, 1.15, 2.46, [4.4, top - 2.45, 1.6], glass);
  for (const x of [3.08, 4.4, 5.72]) for (const z of [0.36, 2.84]) on(0.09, 1.2, 0.09, [x, top - 2.45, z], white);
  on(2.8, 0.14, 2.6, [4.4, top - 1, 1.6], grey);
  on(0.3, 0.5, 0.3, [4.4, top - 0.85, 1.6], dark);
  fuse(trolley);
  g.add(trolley);

  // spreader with four twistlock indicators
  const spreader = new THREE.Group();
  const part = (w: number, h: number, d: number, at: V3, mat: THREE.Material) => mesh(box(w, h, d, at), mat, spreader);
  for (const z of [-0.95, 0.95]) part(5.9, 0.28, 0.5, [0, 0.14, z], yellow);
  for (const x of [-2.8, 0, 2.8]) part(0.45, 0.3, 2.44, [x, 0.16, 0], yellow);
  for (const x of [-2.93, 2.93]) part(0.2, 0.34, 2.46, [x, 0.16, 0], stripes);
  part(3, 0.5, 1.4, [0, 0.55, 0], dark);
  for (const x of [-2.2, 2.2]) for (const z of [-0.8, 0.8]) mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 16).rotateX(Math.PI / 2), grey, spreader, [x, 0.9, z]);
  for (const x of [-2.2, 2.2]) for (const z of [-0.8, 0.8]) part(0.3, 0.6, 0.12, [x, 0.55, z], dark);
  const lock = new THREE.MeshStandardMaterial({ color: 0x551111, emissive: 0xc22c1c, emissiveIntensity: 1.6 });
  for (const x of [-2.85, 2.85]) for (const z of [-1.1, 1.1]) {
    part(0.22, 0.45, 0.22, [x, 0.3, z], lock);
    part(0.1, 0.5, 0.1, [x * 1.04, -0.12, z * 1.08], dark); // guide flippers
  }
  fuse(spreader);
  g.add(spreader);
  const cableGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 6).translate(0, -0.5, 0);
  const cables = [[-2.2, -0.8], [2.2, -0.8], [-2.2, 0.8], [2.2, 0.8]].map(([x, z]) => mesh(cableGeo, dark, g, [x, top - 0.9, z], false));
  return { group: g, trolley, spreader, cables, lock, cableTop: top - 0.9 };
}

/** "Container Semi" by vinish.dev (CC BY 4.0), cab towards +x, standing on y = 0.
 *  `bed` is where a container sits: x behind the group's origin and height above the road. */
export function truck(model: THREE.Object3D) {
  prepare(model);
  const wheels: THREE.Object3D[] = [];
  model.traverse((o) => {
    if (o.name.includes('Wheel_') && !o.name.startsWith('Steering') && !(o.parent && o.parent.name.includes('Wheel_'))) wheels.push(o);
    const material = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (material?.name === 'Paint_Sky') { material.color.set(0x24669c); material.roughness = 0.3; material.metalness = 0.45; }
    o.layers.set(1); // too small and too far from the water to be worth drawing in its reflection
  });
  model.rotation.y = Math.PI / 2;
  const g = new THREE.Group();
  g.add(model);
  return { group: g, wheels, bed: { x: -7.45, y: 1.4 }, wheelRadius: 0.5 };
}
