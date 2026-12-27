import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { billing, cable, core, feed, liveSites, palette, raghvi, secretSpace, streaming, telemedicine, type Station } from './models';

type Stop = { eye: THREE.Vector3; target: THREE.Vector3 };

// The page's ground colour, so the world fades into the page.
const haze = '#0b0c0f';

const places = {
  raghvi: { at: new THREE.Vector3(-4.9, 0.35, -0.2), look: [-0.12, 0.14, 1], height: 1.72, distance: 7.4, phone: 8.6 },
  'secret-space': { at: new THREE.Vector3(4.6, -0.35, 4.6), look: [1, 0.2, 1], height: 1.55, distance: 7, phone: 8.6 },
  billing: { at: new THREE.Vector3(4.9, 0, -0.2), look: [0.62, 0.17, 1], height: 1.32, distance: 6.9 },
  feed: { at: new THREE.Vector3(0, 0.5, -4.9), look: [1, 0.2, 0.95], height: 1.55, distance: 7 },
  streaming: { at: new THREE.Vector3(0, 0.05, 4.9), look: [0.55, 0.16, 1], height: 1.25, distance: 7.4, phone: 10.2 },
  telemedicine: { at: new THREE.Vector3(-4.9, 0.5, -4.9), look: [0.55, 0.16, 1], height: 1.4, distance: 7.4, phone: 10.2 },
} as const;
// Not part of the overview, which shows the six projects.
const live = { at: new THREE.Vector3(4.9, 0, -4.9), look: [1, 0.12, 0.9], height: 2.1, distance: 7.6, phone: 10.6 } as const;
const about = { at: new THREE.Vector3(0, 0, 0), look: [0.88, 0.1, 1], height: 2.2, distance: 7 } as const;

/** Whether the browser would draw 3D on the processor, which is many times slower than a graphics card. */
function hasNoGraphicsCard() {
  const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!context) return true;
  // Some browsers do not report this themselves, but the name of the renderer tells.
  const info = context.getExtension('WEBGL_debug_renderer_info');
  const name = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER));
  context.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|softpipe|basic render/i.test(name);
}

/** Builds the world in the canvas. `sections` are the parts of the page the camera travels between. */
export function createWorld(canvas: HTMLCanvasElement, sections: HTMLElement[]) {
  const isSlow = hasNoGraphicsCard();
  // Without movement the world is only drawn when the page scrolls.
  const still = isSlow || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = matchMedia('(max-width: 63.99rem)').matches;
  // Ordinary wide screens are drawn at twice their size, which keeps the small text in the models sharp
  // and smooths edges too. That costs less than antialiasing, so they do not need both.
  const isOversized = !isSlow && !isSmall && devicePixelRatio < 1.6;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isOversized && !isSlow, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(isSlow ? 1 : isOversized ? 2 : Math.min(devicePixelRatio, 2));
  // Reading back shader errors makes the page wait for the graphics driver.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.shadowMap.enabled = !isSlow;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(haze, 12, 34);
  scene.fog = fog;
  const environment = new THREE.PMREMGenerator(renderer);
  scene.environment = environment.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.8;
  environment.dispose();

  const sun = new THREE.DirectionalLight('#ffffff', 1.9);
  sun.position.set(3, 12, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(isSmall ? 1024 : 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 30 });
  scene.add(sun);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(40, 64),
    new THREE.MeshStandardMaterial({ color: '#1b1e27', roughness: 0.9 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.9;
  floor.receiveShadow = true;
  scene.add(floor);

  const pointer = new THREE.Vector2();
  const middle = core(pointer);
  const stations: Station[] = [middle];
  /** Models that fold away while the camera is at another section. The overview shows them all. */
  const foldable = new Map<string, THREE.Group>([['about', middle.group]]);
  const wires: THREE.Group[] = [];
  const byId = new Map<string, Station>();
  const models = { raghvi, billing, feed, streaming, telemedicine, 'secret-space': secretSpace };
  const colors = {
    raghvi: palette.lilac,
    billing: palette.green,
    feed: palette.sky,
    streaming: palette.yellow,
    'secret-space': palette.rose,
    telemedicine: palette.orange,
  };
  for (const id of Object.keys(places) as (keyof typeof places)[]) {
    const station = models[id]();
    station.group.position.copy(places[id].at);
    const wire = cable(places[id].at, colors[id]);
    stations.push(station, wire);
    foldable.set(id, station.group);
    byId.set(id, station);
    wires.push(wire.group);
  }
  const sites = liveSites();
  sites.group.position.copy(live.at);
  stations.push(sites);
  foldable.set('live', sites.group);
  scene.add(...stations.map((station) => station.group));

  const camera = new THREE.PerspectiveCamera(30, 1, 1, 80);
  const eye = new THREE.Vector3();
  const target = new THREE.Vector3();
  const drift = new THREE.Vector2();

  const overview = (): Stop => ({
    eye: new THREE.Vector3(13.8, 8.6, 15.2).multiplyScalar(isSmall ? 1.75 : 1.24),
    target: new THREE.Vector3(0.5, isSmall ? -0.1 : 0.55, 0.5),
  });
  const stops = sections.map((section): Stop => {
    if (section.id === 'top') return overview();
    const place = section.id === 'about' ? about : section.id === 'live' ? live : places[section.id as keyof typeof places];
    const at = place.at.clone();
    at.y += place.height;
    // Tall and wide models need more room on a phone.
    const near = isSmall && 'phone' in place ? place.phone : place.distance;
    const eyeAt = new THREE.Vector3(...place.look).normalize().multiplyScalar(near * (isSmall ? 2.3 : 1.45));
    return { eye: eyeAt.add(at), target: at };
  });

  /** Where the page is between two stops. The camera rests at each stop, then moves on. */
  let current = '';
  const aim = () => {
    const centre = innerHeight / 2;
    const centers = sections.map((section) => {
      const box = section.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    let index = centers.findIndex((center) => center > centre);
    if (index === 0) index = 1;
    if (index < 0) index = centers.length - 1;
    const raw = (centre - centers[index - 1]) / (centers[index] - centers[index - 1]);
    const smooth = THREE.MathUtils.smootherstep(raw, 0.18, 0.82);
    const blend = still ? Math.round(smooth) : smooth;
    eye.lerpVectors(stops[index - 1].eye, stops[index].eye, blend);
    target.lerpVectors(stops[index - 1].target, stops[index].target, blend);
    const [before, after] = [sections[index - 1].id, sections[index].id];
    const closest = blend < 0.5 ? before : after;
    if (closest !== current) byId.get(closest)?.enter?.();
    current = closest;
    const fold = (group: THREE.Group, shown: number) => {
      group.visible = shown > 0.01;
      group.scale.setScalar(Math.max(shown, 0.01));
    };
    const atTop = (before === 'top' ? 1 - blend : 0) + (after === 'top' ? blend : 0);
    for (const [id, group] of foldable) {
      const near = (id === before ? 1 - blend : 0) + (id === after ? blend : 0);
      // The front model is smaller in the overview, so it does not hide the middle.
      fold(group, near + atTop * (id === 'live' ? 0 : id === 'secret-space' ? 0.76 : 1));
    }
    for (const wire of wires) fold(wire, atTop);
    // Rise a little between stops, so the camera flies over things and not through them.
    if (!still) eye.y += Math.sin(blend * Math.PI) * 2.2;
  };

  const smoothEye = new THREE.Vector3();
  const smoothTarget = new THREE.Vector3();
  let isShadowTurn = false;
  const draw = (seconds: number, step: number) => {
    aim();
    const follow = step === 0 ? 1 : 1 - Math.exp(-step * 5);
    smoothEye.lerp(eye, follow);
    smoothTarget.lerp(target, follow);
    drift.lerp(pointer, step === 0 ? 0 : 1 - Math.exp(-step * 3));
    const reach = smoothEye.distanceTo(smoothTarget) * 0.09;
    camera.position.copy(smoothEye);
    camera.position.x += drift.x * reach;
    camera.position.z -= drift.x * reach;
    camera.position.y += drift.y * reach * 0.6;
    camera.lookAt(smoothTarget);
    // Close to a station the dark comes nearer, so its neighbours do not compete with it.
    const distance = smoothEye.distanceTo(smoothTarget);
    const closeness = 1 - THREE.MathUtils.smoothstep(distance, isSmall ? 17 : 11, isSmall ? 30 : 20);
    fog.near = distance * (1.2 - closeness * 0.02);
    fog.far = distance * (1.75 - closeness * 0.1);
    for (const station of stations) if (station.group.visible) station.update(seconds);
    // Shadows move slowly, so every second drawing is enough.
    isShadowTurn = !isShadowTurn || step === 0;
    renderer.shadowMap.needsUpdate = isShadowTurn;
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Leaves room for the text: beside the model on wide screens, below it on small ones.
    if (w >= 1024) camera.setViewOffset(w, h, -w * 0.21, -h * 0.02, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.21, w, h);
    camera.updateProjectionMatrix();
    draw(still ? 4 : performance.now() / 1000, 0);
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);

  const cleanup = () => {
    sizes.disconnect();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    renderer.dispose();
  };

  if (still) {
    const redraw = () => draw(4, 0);
    addEventListener('scroll', redraw, { passive: true });
    // The pictures and the font arrive after the first drawing.
    THREE.DefaultLoadingManager.onLoad = redraw;
    document.fonts.ready.then(redraw, () => {});
    return () => {
      THREE.DefaultLoadingManager.onLoad = () => {};
      removeEventListener('scroll', redraw);
      cleanup();
    };
  }

  // Slower machines draw fewer pixels until movement is smooth.
  let slowness = 0;
  let settled = 0;
  const adapt = (step: number) => {
    // The first frames are always slow, while pictures and shaders load.
    settled += step;
    if (settled < 2.5) return;
    slowness = THREE.MathUtils.lerp(slowness, step, 0.05);
    const ratio = renderer.getPixelRatio();
    if (slowness < 0.026 || ratio <= 1) return;
    slowness = 0;
    renderer.setPixelRatio(Math.max(1, ratio * 0.8));
    resize();
  };

  let last = 0;
  const loop = (now: number) => {
    if (last && now - last < 200) adapt((now - last) / 1000);
    draw(now / 1000, last ? Math.min((now - last) / 1000, 0.1) : 0);
    last = now;
  };
  // Nothing is drawn while the world is off screen.
  const visibility = new IntersectionObserver(([entry]) => {
    last = 0;
    renderer.setAnimationLoop(entry.isIntersecting ? loop : null);
  });
  visibility.observe(canvas);
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') {
      pointer.set((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    }
  };
  addEventListener('pointermove', move, { passive: true });

  return () => {
    renderer.setAnimationLoop(null);
    visibility.disconnect();
    removeEventListener('pointermove', move);
    cleanup();
  };
}
