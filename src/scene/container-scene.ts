import * as THREE from 'three';
import { APEX, buildModel, type Paint } from './model';
import { BODY, DIST, PITCH, SPAN, YAW, centre, type Frame, type Pose } from './pose';

const rad = THREE.MathUtils.degToRad;
const paint = (body: string, ink: string): Paint => ({ paint: new THREE.Color(body), ink: new THREE.Color(ink) });
const PAINTS = { grey: paint('#c6c9d1', '#d8431d'), orange: paint('#d8421d', '#f3f1ee') };
const PIVOT = APEX + 6;

export type LensView = { x: number; y: number; r: number; zoom: number };

/** A photographic studio made of soft boxes, baked into the reflections and fill light. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const glow = (v: number, side: THREE.Side = THREE.DoubleSide) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(v), side });
  // right, left, ceiling, floor, front, back
  room.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), [0.26, 0.95, 0.9, 0.78, 0.6, 0.55].map((v) => glow(v, THREE.BackSide))));
  const panel = (v: number, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow(v));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  panel(5, 6, 5, -8, 3.5, 5);   // key
  panel(3.2, 1.1, 8, 8.5, 1, 2.5); // edge strip for the door end
  panel(4, 7, 3, 1, 5.6, 2);    // overhead
  panel(0.05, 1.6, 9, 3.4, 0, 9); // black flag, gives the steel something dark to reflect
  const gen = new THREE.PMREMGenerator(renderer), map = gen.fromScene(room, 0.025).texture;
  gen.dispose();
  return map;
}

/*
 * The soft shadow on the backdrop. The container is a box, so each pixel of the wall can ask directly how
 * much of a large lamp the box hides. Drawn small, then stretched: it has no fine detail to lose.
 */
const WALL_FRAG = /* glsl */`
  varying vec2 vUv;
  uniform vec2 uTan; uniform mat4 uCam, uInv; uniform vec3 uHalf, uLight; uniform float uNear, uFar;
  void main() {
    vec3 right = uCam[0].xyz, up = uCam[1].xyz, back = uCam[2].xyz, eye = uCam[3].xyz;
    vec2 n = vUv * 2. - 1.;
    vec3 ray = right * n.x * uTan.x + up * n.y * uTan.y - back;
    vec3 light = normalize( right * uLight.x + up * uLight.y + back * uLight.z );
    float spin = fract( 52.98 * fract( dot( gl_FragCoord.xy, vec2( .0671, .00584 ) ) ) ) * 6.283, shade = 0.;
    // The backdrop curves away behind the box, so the shadow is swept from its near edge outwards, softer as it goes.
    for ( int j = 0; j < 10; j++ ) {
    float away = float( j ) / 9., hit = 0.;
    vec3 ro = ( uInv * vec4( eye + ray * mix( uNear, uFar, away ), 1. ) ).xyz;
    for ( int i = 0; i < 20; i++ ) {
      float f = ( float( i ) + .5 ) / 20., a = float( i ) * 2.39996 + spin;
      vec3 l = light + ( right * cos( a ) + up * sin( a ) ) * sqrt( f ) * mix( .09, .22, away );
      vec3 rd = ( uInv * vec4( l, 0. ) ).xyz, inv = 1. / rd;
      vec3 t0 = ( -uHalf - ro ) * inv, t1 = ( uHalf - ro ) * inv, lo = min( t0, t1 ), hi = max( t0, t1 );
      hit += step( max( max( lo.x, lo.y ), max( lo.z, 0. ) ), min( hi.x, min( hi.y, hi.z ) ) );
    }
    shade = max( shade, hit / 20. * ( 1. - .62 * away ) );
    }
    gl_FragColor = vec4( shade );
  }`;
const QUAD_VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 1., 1. ); }';
const COPY_FRAG = /* glsl */`
  varying vec2 vUv; uniform sampler2D uMap; uniform vec4 uView; uniform vec2 uTexel;
  void main() {
    vec2 uv = uView.xy + vUv * uView.zw;
    float s = 0.;
    for ( int x = -2; x <= 2; x++ ) for ( int y = -2; y <= 2; y++ ) s += texture2D( uMap, uv + vec2( x, y ) * uTexel ).r;
    s /= 25.;
    float grain = fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - .5;
    float a = clamp( s * .2 + grain / 255. * step( .002, s ), 0., 1. );
    gl_FragColor = vec4( 0., 0., 0., a );
  }`;

/**
 * The container shot as one WebGL renderer. `render` draws the stage, and, when a lens is given, first draws
 * the same scene repainted and enlarged into the lens's own 2D canvas.
 */
export async function createScene(canvas: HTMLCanvasElement, lensCanvas: HTMLCanvasElement | null, yard = false) {
  const fine = !matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  const logo = new Image();
  logo.src = '/img/logo.png';
  await Promise.all([logo.decode(), document.fonts.load('800 80px "Manrope Variable"'), document.fonts.load('500 80px "Manrope Variable"')]);

  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.autoClear = false;
  renderer.setClearColor(0, 0);

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.62;
  const { body, crane, setPaint } = buildModel(logo, fine, Math.min(8, renderer.capabilities.getMaxAnisotropy()), yard);
  const hang = new THREE.Group(), tilt = new THREE.Group();
  tilt.add(body); hang.add(crane, tilt); scene.add(hang);

  const key = new THREE.DirectionalLight('#fffaf3', 2.1);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(1024);
  Object.assign(key.shadow.camera, { left: -4.4, right: 4.4, top: 4, bottom: -3.4, near: 4, far: 24 });
  if (yard) Object.assign(key.shadow.camera, { left: -9, right: 9, top: 6, bottom: -7, far: 32 });
  key.shadow.normalBias = 0.012; key.shadow.bias = -0.0004; key.shadow.radius = 2.2;
  scene.add(key, key.target);

  const camera = new THREE.PerspectiveCamera(20, 1, 5, 60);
  camera.position.set(0, -DIST * Math.sin(PITCH), DIST * Math.cos(PITCH));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  const flat = new THREE.OrthographicCamera(), quad = new THREE.PlaneGeometry(2, 2);
  const shade = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const inv = new THREE.Matrix4();
  const wall = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT, fragmentShader: WALL_FRAG, depthTest: false, depthWrite: false,
    uniforms: { uTan: { value: new THREE.Vector2() }, uCam: { value: camera.matrixWorld }, uInv: { value: inv }, uHalf: { value: new THREE.Vector3(BODY.L / 2, BODY.H / 2, BODY.W / 2) }, uLight: { value: new THREE.Vector3(0.5, 0.4, 1) }, uNear: { value: DIST + 1.2 }, uFar: { value: DIST + 4.4 } },
  });
  const copy = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT, fragmentShader: COPY_FRAG, depthTest: false, depthWrite: false, transparent: true, premultipliedAlpha: true,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, toneMapped: false,
    uniforms: { uMap: { value: shade.texture }, uView: { value: new THREE.Vector4(0, 0, 1, 1) }, uTexel: { value: new THREE.Vector2() } },
  });
  const pass = (m: THREE.Material) => { const s = new THREE.Scene(), o = new THREE.Mesh(quad, m); o.frustumCulled = false; s.add(o); return s; };
  const wallPass = pass(wall), copyPass = pass(copy);

  let frame: Frame = { w: 1, h: 1, box: 1 };
  const pen = lensCanvas?.getContext('2d');

  const resize = (f: Frame) => {
    frame = f;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
    renderer.setSize(f.w, f.h, false);
    shade.setSize(Math.ceil(f.w / 4), Math.ceil(f.h / 4));
    copy.uniforms.uTexel.value.set(1.4 / shade.width, 1.4 / shade.height);
  };

  const draw = () => { renderer.clear(); if (!yard) renderer.render(copyPass, flat); renderer.render(scene, camera); };

  const render = (pose: Pose, repainted: boolean, lens?: LensView | null) => {
    const { w, h, box } = frame, unit = (box / SPAN) * pose.zoom, [, cy] = centre(frame);
    // The projection is set from the stage so --w pixels always span the resting container.
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(h / 2 / unit / DIST));
    camera.aspect = w / h;
    camera.clearViewOffset();
    const lift = (h / 2 - cy - pose.y * h) / unit;
    hang.position.set(0, lift * Math.cos(PITCH), lift * Math.sin(PITCH));
    // The whole rig swings from the trolley far above; the box also rocks a little on its hook.
    const a = rad(pose.swing);
    hang.rotation.z = a;
    hang.position.x = Math.sin(a) * PIVOT + (pose.x * w) / unit;
    hang.position.y += (1 - Math.cos(a)) * PIVOT;
    tilt.position.y = APEX; body.position.y = -APEX;
    tilt.rotation.set(rad(pose.pitch), rad(-(YAW + pose.yaw)), rad(pose.roll), 'ZXY');
    const turn = rad(pose.light);
    scene.environmentRotation.y = turn;
    key.target.position.copy(hang.position);
    key.position.set(-5.2, 7, 9).applyAxisAngle(THREE.Object3D.DEFAULT_UP, turn).add(hang.position);
    scene.updateMatrixWorld();
    inv.copy(body.matrixWorld).invert();
    const t = Math.tan(rad(camera.fov / 2));
    wall.uniforms.uTan.value.set(t * camera.aspect, t);
    if (!yard) { renderer.setRenderTarget(shade); renderer.render(wallPass, flat); renderer.setRenderTarget(null); }
    renderer.shadowMap.needsUpdate = true;

    if (lens && pen && lensCanvas) {
      const d = lens.r * 2, pr = renderer.getPixelRatio(), px = Math.round(d * pr), part = d / lens.zoom;
      const x = lens.x - part / 2, y = lens.y - part / 2;
      if (lensCanvas.width !== px) lensCanvas.width = lensCanvas.height = px;
      camera.setViewOffset(w, h, x, y, part, part);
      copy.uniforms.uView.value.set(x / w, 1 - (y + part) / h, part / w, part / h);
      setPaint(PAINTS.orange);
      renderer.setViewport(0, 0, px / pr, px / pr);
      draw();
      pen.clearRect(0, 0, px, px);
      pen.drawImage(canvas, 0, canvas.height - px, px, px, 0, 0, px, px);
      renderer.setViewport(0, 0, w, h);
      camera.clearViewOffset();
    } else camera.updateProjectionMatrix();

    copy.uniforms.uView.value.set(0, 0, 1, 1);
    setPaint(repainted ? PAINTS.orange : PAINTS.grey);
    draw();
  };

  const dispose = () => {
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      for (const v of Object.values(o.material)) if (v instanceof THREE.Texture) v.dispose();
      o.material.dispose();
    });
    scene.environment?.dispose(); key.dispose(); shade.dispose(); quad.dispose(); wall.dispose(); copy.dispose();
    renderer.dispose(); renderer.forceContextLoss();
  };
  return { resize, render, dispose };
}

export type ContainerScene = Awaited<ReturnType<typeof createScene>>;
