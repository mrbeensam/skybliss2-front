/** Stage 5 in 3D: the whole loading operation as a pure function of one value p (0 to 1), so it reverses cleanly. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { Water } from 'three/addons/objects/Water.js';
import { alignSun, weather } from './realism';
import { BOX, containerGeometry, crane, decal, mesh, ship, truck, type Materials } from './models';

export interface Berth { bay: number; row: number } // indices of the assigned slot

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (p: number, a: number, b: number) => { const u = clamp((p - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = THREE.MathUtils.lerp;
const QUAY = 3, DECK = 8, TRUCK_Z = -14, TRAVEL = 23;
const BAYS = [-33, -20, -7, 6, 19, 32], ROWS = [10, 15.4, 20.8, 26.2];
const paints = [0x14385c, 0x8d3426, 0x2f6b58, 0x74797d, 0x1f5a86, 0xb8bdbc, 0x7a4b25, 0x314052];

export async function createPort(canvas: HTMLCanvasElement, base: string, berth: Berth, lite: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.72;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // redrawn only when something has moved

  const loader = new THREE.TextureLoader();
  const models = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // the model files are compressed
  const texture = async (name: string, color = false, repeat = 1) => {
    const t = await loader.loadAsync(`${base}textures/port/${name}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const [sky, concrete, concreteN, concreteR, steelN, steelR, ripples, truckFile, shipFile] = await Promise.all([
    new HDRLoader().loadAsync(`${base}textures/port/sky.hdr`),
    texture('concrete_color', true), texture('concrete_normal'), texture('concrete_rough'),
    texture('steel_normal'), texture('steel_rough'), texture('waternormals'),
    models.loadAsync(`${base}models/port/truck.glb`), models.loadAsync(`${base}models/port/ship.glb`),
  ]);
  sky.mapping = THREE.EquirectangularReflectionMapping;

  const scene = new THREE.Scene();
  scene.environment = scene.background = sky;
  scene.environmentIntensity = 0.85;
  scene.fog = new THREE.Fog(0xaec4da, 150, 700);
  const sunDir = alignSun(sky, -2.35); // from behind the camera's left shoulder
  const sun = new THREE.DirectionalLight(0xffedd0, 3.6);
  sun.position.copy(sunDir).multiplyScalar(150);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 20, far: 320 });
  sun.shadow.radius = 2.5;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun);

  const mats: Materials = {
    concrete: new THREE.MeshStandardMaterial({ map: concrete, normalMap: concreteN, roughnessMap: concreteR, color: 0xc9c9c4 }),
    steel: (color, rough = 0.6) => weather(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.35, normalMap: steelN, normalScale: new THREE.Vector2(0.35, 0.35), roughnessMap: rough > 0.55 ? steelR : null, side: THREE.FrontSide }), 'paint'),
    // large painted steelwork stays fairly clean: grime near the ground, faint streaks, specks of rust
    structure: (color, rough) => weather(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.4 }), 'structure'),
  };

  // sea
  ripples.colorSpace = THREE.NoColorSpace;
  const water = new Water(new THREE.PlaneGeometry(2400, 2400), {
    textureWidth: lite ? 256 : 512, textureHeight: lite ? 256 : 512, waterNormals: ripples,
    sunDirection: sunDir, sunColor: 0xfff2dc, waterColor: 0x02202f, distortionScale: 3.4, fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  // the reflection is only needed for the picture itself, not for the shading passes
  const mirror = water.onBeforeRender;
  water.onBeforeRender = function (this: THREE.Object3D, ...args) { if (!args[1].overrideMaterial) mirror.apply(this, args); };
  water.material.uniforms.size.value = 4.5;
  scene.add(water);

  // quay: deck, face, fenders, rails, markings and bollards
  const quayTex = [concrete, concreteN, concreteR].map((t) => { const c = t.clone(); c.repeat.set(30, 9); c.needsUpdate = true; return c; });
  const paving = new THREE.MeshStandardMaterial({ map: quayTex[0], normalMap: quayTex[1], roughnessMap: quayTex[2], color: 0x9d9c96 });
  weather(paving, 'ground');
  mesh(new THREE.BoxGeometry(320, 6, 90), paving, scene, [0, 0, -45]);
  const rubber = new THREE.MeshStandardMaterial({ color: 0x101112, roughness: 0.9 });
  const line = new THREE.MeshStandardMaterial({ color: 0xd8a32e, roughness: 0.8 });
  for (let x = -150; x <= 150; x += 8) {
    mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.1, 18).rotateX(Math.PI / 2), rubber, scene, [x, 1.5, 0.45]);
    mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.75, 14), mats.steel(0x22272b, 0.6), scene, [x + 4, QUAY + 0.37, -1.2]);
  }
  for (const z of [-4, -24]) mesh(new THREE.BoxGeometry(320, 0.14, 0.3), mats.steel(0x4a4f53, 0.4), scene, [0, QUAY + 0.06, z]);
  for (const z of [-0.5, -10.6, -17.4, -28]) mesh(new THREE.BoxGeometry(320, 0.02, 0.22), line, scene, [0, QUAY + 0.02, z], false);
  for (let x = -100; x <= 100; x += 34) {
    mesh(new THREE.CylinderGeometry(0.16, 0.22, 20, 8), mats.steel(0x8a9096, 0.5), scene, [x, QUAY + 10, -62]);
    mesh(new THREE.BoxGeometry(2.4, 0.5, 0.7), mats.steel(0x2a3036, 0.5), scene, [x, QUAY + 20, -62]);
  }

  // containers: one shared geometry, instanced across the deck and the yard
  const geo = containerGeometry();
  const paintMat = mats.steel(0xffffff, 0.62);
  const hardMat = mats.steel(0x2c3135, 0.5);
  const cells: { x: number; y: number; z: number; c: number }[] = [];
  const rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const slot = { x: BAYS[berth.bay], z: ROWS[berth.row] };
  for (let ix = -10; ix <= 12; ix++) for (let iz = 0; iz < 10; iz++) {
    const x = ix * 6.5 - 0.5, z = 4.6 + iz * 2.7;
    if (x > 40 && x < 62) continue; // the bridge stands here
    const own = Math.abs(x - slot.x) < 3.3 && Math.abs(z - slot.z) < 1.36;
    const near = Math.abs(x - slot.x) < 7 && Math.abs(z - slot.z) < 6;
    const tiers = own ? 0 : near ? 2 : 1 + Math.floor(rnd(ix, iz) * 3);
    for (let t = 0; t < tiers; t++) cells.push({ x, z, y: DECK + BOX.h * (t + 0.5), c: paints[Math.floor(rnd(ix + t * 7, iz + 3) * paints.length)] });
  }
  // the bay grid and the assigned slot may not coincide: clear the slot, then give it two boxes to rest on
  for (let i = cells.length - 1; i >= 0; i--) if (Math.abs(cells[i].x - slot.x) < BOX.l && Math.abs(cells[i].z - slot.z) < BOX.w) cells.splice(i, 1);
  for (let t = 0; t < 2; t++) cells.push({ x: slot.x, z: slot.z, y: DECK + BOX.h * (t + 0.5), c: paints[(t + 4) % paints.length] });
  for (let ix = -8; ix <= 8; ix++) for (let iz = 0; iz < 6; iz++) {
    const tiers = Math.floor(rnd(ix + 40, iz) * 4);
    for (let t = 0; t < tiers; t++) cells.push({ x: ix * 7, z: -36 - iz * 3.2, y: QUAY + BOX.h * (t + 0.5), c: paints[Math.floor(rnd(ix + t, iz + 11) * paints.length)] });
  }
  const dummy = new THREE.Object3D(), tint = new THREE.Color();
  for (const [g, m, coloured] of [[geo.paint, paintMat, true], [geo.hardware, hardMat, false]] as const) {
    const inst = new THREE.InstancedMesh(g, m, cells.length);
    cells.forEach((c, i) => {
      dummy.position.set(c.x, c.y, c.z); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
      if (coloured) inst.setColorAt(i, tint.set(c.c).offsetHSL(0, 0, (rnd(i, 5) - 0.5) * 0.06));
    });
    inst.castShadow = inst.receiveShadow = true;
    inst.layers.set(1); // left out of the water's reflection, which halves their cost
    scene.add(inst);
  }

  scene.add(ship(shipFile.scene));
  const gantry = crane(mats);
  gantry.group.position.x = slot.x;
  scene.add(gantry.group);
  const lorry = truck(truckFile.scene);
  const parked = slot.x - lorry.bed.x; // puts the trailer bed under the crane
  lorry.group.position.set(parked, QUAY, TRUCK_Z);
  scene.add(lorry.group);

  // the shipment's own container, lettered so it can be followed
  const mine = new THREE.Group();
  mesh(geo.paint, mats.steel(0xcf9642, 0.5), mine);
  mesh(geo.hardware, hardMat, mine);
  for (const side of [-1, 1]) {
    const mark = decal([['SKY BLISS', 200], ['SBXU 876062', 96]], 3.6, 1.6, '#0a2342');
    mark.position.set(-0.7 * side, 0.15, side * (BOX.w / 2 + 0.012));
    mark.rotation.y = side < 0 ? Math.PI : 0;
    mine.add(mark);
  }
  scene.add(mine);

  const camera = new THREE.PerspectiveCamera(34, 1, 1, 2000);
  camera.layers.enable(1);
  const start = TRUCK_Z, onTruck = QUAY + lorry.bed.y + BOX.h / 2, stowed = DECK + BOX.h * 2.5;

  /** Container centre at p, while the crane has it or before and after. */
  const cargo = (p: number) => {
    const y = p < 0.3 ? onTruck : p < 0.46 ? mix(onTruck, TRAVEL, ease(p, 0.3, 0.46)) : mix(TRAVEL, stowed, ease(p, 0.7, 0.86));
    const z = mix(start, slot.z, ease(p, 0.46, 0.68));
    const settle = clamp((p - 0.68) / 0.1);
    const sway = Math.sin(settle * Math.PI * 4) * (1 - settle) * 0.55; // damped pendulum after the trolley stops
    return { y, z, sway };
  };

  // camera: [p, offset from the slot's x, height, z, look x, look y, look z]
  const shots = [
    [0.0, -8, 31, -74, 1, 13, -4],
    [0.24, -7, 13, -41, 0, 7, -14],
    [0.34, -9, 15, -43, 0, 9, -13],
    [0.52, 46, 36, -48, -2, 19, -1],
    [0.78, 27, 33, -15, 0, 14, 13],
    [0.9, 30, 30, -20, 0, 13, 13],
    [1.0, 82, 52, -86, -8, 9, 6],
  ];
  const view = (p: number) => {
    let i = 1;
    while (i < shots.length - 1 && p > shots[i][0]) i++;
    const a = shots[i - 1], b = shots[i], u = ease(p, a[0], b[0]);
    const v = a.map((n, k) => mix(n, b[k], u));
    camera.position.set(slot.x + v[1], v[2], v[3]);
    camera.lookAt(slot.x + v[4], v[5], v[6]);
  };

  let drawn = -1, p = 0, width = 1, height = 1, ratio = Math.min(devicePixelRatio || 1, lite ? 1 : 1.5), slow = 0, last = 0;
  const label = new THREE.Vector3();

  // compile the shaders off the main thread, so the first frame doesn't freeze the page
  view(0);
  await renderer.compileAsync(scene, camera);
  // the sea's reflection draws into its own buffer, which needs its own set of shaders
  const buffer = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  renderer.setRenderTarget(buffer);
  await renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  buffer.dispose();

  return {
    set(next: number) { p = clamp(next); },
    resize(w: number, h: number) {
      width = w; height = h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < h ? 56 : 34;
      // shift the picture so the subject clears the caption card
      if (w >= 768) camera.setViewOffset(w, h, -w * 0.1, -h * 0.03, w, h);
      else camera.setViewOffset(w, h, 0, -h * 0.14, w, h);
      camera.updateProjectionMatrix();
    },
    /** Draw one frame; returns where the container's label belongs, in CSS pixels. */
    render(now: number) {
      if (last && now - last < 200) slow = now - last > 30 ? slow + 1 : Math.max(0, slow - 1);
      last = now;
      if (slow > 40 && ratio > 0.6) { ratio *= 0.8; slow = 0; this.resize(width, height); }
      const c = cargo(p);
      mine.position.set(slot.x, c.y, c.z + c.sway);
      const top = p < 0.14 ? TRAVEL + 4
        : p < 0.26 ? mix(TRAVEL + 4, onTruck + BOX.h / 2, ease(p, 0.14, 0.26))
          : p < 0.9 ? c.y + BOX.h / 2
            : mix(stowed + BOX.h / 2, TRAVEL + 4, ease(p, 0.9, 1));
      const trolleyZ = mix(14, start, ease(p, 0, 0.14));
      const z = p < 0.26 ? trolleyZ : p < 0.68 ? mix(start, slot.z, ease(p, 0.44, 0.66)) : slot.z;
      gantry.trolley.position.z = z;
      gantry.spreader.position.set(0, top, p < 0.26 ? z : c.z + c.sway);
      const length = gantry.cableTop - top - 0.9;
      gantry.cables.forEach((cable, i) => {
        const dz = gantry.spreader.position.z - z;
        cable.position.z = (i < 2 ? -0.8 : 0.8) + z;
        cable.scale.y = Math.hypot(length, dz);
        cable.rotation.x = -Math.atan2(dz, length);
      });
      const locked = p >= 0.27 && p < 0.88;
      gantry.lock.emissive.set(locked ? 0x2bd66a : 0xc22c1c);
      gantry.lock.color.set(locked ? 0x0f4022 : 0x551111);
      // the empty truck leaves only once its box is well clear
      const away = ease(p, 0.5, 0.86) * 60;
      lorry.group.position.x = parked + away;
      lorry.wheels.forEach((w) => { w.rotation.x = away / lorry.wheelRadius; });
      view(p);
      water.material.uniforms.time.value = now / 1600;
      renderer.shadowMap.needsUpdate = drawn !== p;
      drawn = p;
      renderer.render(scene, camera);
      label.set(mine.position.x, mine.position.y + BOX.h / 2 + 0.7, mine.position.z).project(camera);
      return { x: (label.x + 1) / 2 * width, y: (1 - label.y) / 2 * height };
    },
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, ratio }),
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of ([] as THREE.Material[]).concat(m.material ?? [])) {
          for (const value of Object.values(mat)) if (value instanceof THREE.Texture) value.dispose();
          mat.dispose();
        }
      });
      [sky, concrete, concreteN, concreteR, steelN, steelR, ripples, ...quayTex].forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
export type Port = Awaited<ReturnType<typeof createPort>>;
