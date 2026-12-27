import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import edsecureHub from '../../../assets/work/edsecure-hub.webp';
import gobillFeatures from '../../../assets/work/gobill-features.webp';
import gobillLanding from '../../../assets/work/gobill-landing.webp';
import gobillSteps from '../../../assets/work/gobill-steps.webp';
import healthSewa from '../../../assets/work/health-sewa.webp';
import secretCoupons from '../../../assets/work/secret-coupons.webp';
import secretDiary from '../../../assets/work/secret-diary.webp';
import secretHome from '../../../assets/work/secret-home.webp';
import secretLovebot from '../../../assets/work/secret-lovebot.webp';
import secretVault from '../../../assets/work/secret-vault.webp';
import streamplayHome from '../../../assets/work/streamplay-home.webp';
import streamplaySeries from '../../../assets/work/streamplay-series.webp';
import streamplayShow from '../../../assets/work/streamplay-show.webp';
import telemedicineAdmin from '../../../assets/work/telemedicine-admin.webp';
import telemedicineAppointments from '../../../assets/work/telemedicine-appointments.webp';
import telemedicineDoctor from '../../../assets/work/telemedicine-doctor.webp';
import telemedicineLanding from '../../../assets/work/telemedicine-landing.webp';
import telemedicinePatient from '../../../assets/work/telemedicine-patient.webp';
import telemedicineSearch from '../../../assets/work/telemedicine-search.webp';
import traceCreators from '../../../assets/work/trace-creators.webp';
import traceHome from '../../../assets/work/trace-home.webp';
import traceLiveTv from '../../../assets/work/trace-live-tv.webp';
import { character } from './character';
import { label, picture, raghviScreens, transcoding } from './screens';

/** A place in the world: its model, and what it does as time passes. */
export type Station = {
  group: THREE.Group;
  update: (time: number) => void;
  /** Called when the camera heads for this station. */
  enter?: () => void;
};

const palette = {
  lilac: '#a08fff',
  violet: '#5a4fe0',
  yellow: '#ffc61a',
  sky: '#3f9bff',
  green: '#2fd48b',
  rose: '#ff6f8b',
  orange: '#ff8a3d',
};

const metal = new THREE.MeshStandardMaterial({ color: '#4a5263', metalness: 0.6, roughness: 0.36 });
const dark = new THREE.MeshStandardMaterial({ color: '#1d212b', metalness: 0.4, roughness: 0.34 });
const pale = new THREE.MeshStandardMaterial({ color: '#c3c8d6', roughness: 0.38 });

function glossy(color: string) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 });
}

function lit(color: string, strength = 2) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: strength, roughness: 0.4 });
}

function box(w: number, h: number, d: number, material: THREE.Material, radius = 0.08) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(radius: number, height: number, material: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 64), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

let spillMap: THREE.CanvasTexture | undefined;
function spillTexture() {
  if (spillMap) return spillMap;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d')!;
  const fade = c.createRadialGradient(128, 128, 20, 128, 128, 128);
  fade.addColorStop(0, '#ffffff');
  fade.addColorStop(0.5, '#4d4d4d');
  fade.addColorStop(1, '#000000');
  c.fillStyle = fade;
  c.fillRect(0, 0, 256, 256);
  return (spillMap = new THREE.CanvasTexture(canvas));
}

/** The platform every station stands on, edged in its project's colour. */
function platform(color: string) {
  const group = new THREE.Group();
  const base = box(3.1, 0.34, 3.1, metal, 0.16);
  base.position.y = -0.2;
  const edge = box(3.2, 0.05, 3.2, lit(color, 0.9), 0.025);
  edge.position.y = -0.34;
  edge.castShadow = false;
  // Light spilling on the floor: a soft picture, which costs far less than a real lamp.
  const spill = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, 7.5),
    new THREE.MeshBasicMaterial({
      color,
      alphaMap: spillTexture(),
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  spill.rotation.x = -Math.PI / 2;
  spill.position.y = -0.52;
  group.add(base, edge, spill);
  return group;
}

const fract = (n: number) => n - Math.floor(n);
const ease = (n: number) => {
  const t = THREE.MathUtils.clamp(n, 0, 1);
  return t * t * (3 - 2 * t);
};

/** A flat display with rounded corners that shows its pictures in turn. */
function display(w: number, h: number, radius: number, pictures: THREE.Texture[], seconds: number, offset = 0) {
  const shape = new THREE.Shape();
  const [x, y] = [w / 2, h / 2];
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y).quadraticCurveTo(x, -y, x, -y + radius);
  shape.lineTo(x, y - radius).quadraticCurveTo(x, y, x - radius, y);
  shape.lineTo(-x + radius, y).quadraticCurveTo(-x, y, -x, y - radius);
  shape.lineTo(-x, -y + radius).quadraticCurveTo(-x, -y, -x + radius, -y);
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5);
  // No fog, so the picture keeps its contrast.
  const material = new THREE.MeshBasicMaterial({ map: pictures[0], toneMapped: false, fog: false });
  // A tilted picture is drawn from a smaller, softer copy. The bias picks a sharper one.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      'diffuseColor *= texture2D( map, vMapUv, -0.75 );',
    );
  };
  const mesh = new THREE.Mesh(geometry, material);
  const update = (time: number) => {
    const turn = time / seconds + offset;
    material.map = pictures[Math.floor(turn) % pictures.length];
    // A short dip to black between pictures.
    const edge = Math.min(fract(turn), 1 - fract(turn)) * seconds;
    material.color.setScalar(ease(edge / 0.25));
  };
  return { mesh, update };
}

function phone(pictures: THREE.Texture[], seconds: number, offset = 0) {
  const group = new THREE.Group();
  const { mesh, update } = display(1.3, 2.76, 0.15, pictures, seconds, offset);
  mesh.position.z = 0.098;
  group.add(box(1.42, 2.88, 0.18, dark, 0.09), mesh);
  return { group, update };
}

/** The things Raghvi keeps track of, as small objects around the phone. */
function keepsakes() {
  const calendar = new THREE.Group();
  const strip = box(0.52, 0.15, 0.13, glossy(palette.rose), 0.05);
  strip.position.y = 0.2;
  calendar.add(box(0.52, 0.52, 0.11, pale, 0.07), strip);
  for (let i = 0; i < 6; i++) {
    const day = box(0.08, 0.08, 0.04, i === 4 ? glossy(palette.violet) : metal, 0.02);
    day.position.set(-0.14 + (i % 3) * 0.14, 0.02 - Math.floor(i / 3) * 0.14, 0.055);
    calendar.add(day);
  }
  const mail = new THREE.Group();
  mail.add(box(0.6, 0.4, 0.1, glossy(palette.yellow), 0.05));
  for (const side of [-1, 1]) {
    const fold = box(0.36, 0.04, 0.04, dark, 0.02);
    fold.position.set(side * 0.13, 0.06, 0.06);
    fold.rotation.z = side * 0.62;
    mail.add(fold);
  }
  const chat = new THREE.Group();
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), glossy(palette.green));
  tail.position.set(-0.13, -0.24, 0);
  tail.rotation.z = Math.PI * 0.9;
  chat.add(box(0.56, 0.42, 0.13, glossy(palette.green), 0.13), tail);
  for (let i = 0; i < 3; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), pale);
    dot.position.set(-0.13 + i * 0.13, 0, 0.075);
    chat.add(dot);
  }
  const task = new THREE.Group();
  task.add(box(0.46, 0.46, 0.12, glossy(palette.lilac), 0.1));
  const [short, long] = [box(0.13, 0.05, 0.05, dark, 0.02), box(0.25, 0.05, 0.05, dark, 0.02)];
  short.position.set(-0.09, -0.03, 0.07);
  short.rotation.z = -0.78;
  long.position.set(0.05, 0.02, 0.07);
  long.rotation.z = 0.86;
  task.add(short, long);
  return [calendar, mail, chat, task];
}

export function raghvi(): Station {
  const group = platform(palette.lilac);
  const handset = phone(raghviScreens(), 4.5);
  handset.group.scale.setScalar(1.26);
  group.add(handset.group);
  const items = keepsakes();
  const spots = [
    [-1.42, 2.95],
    [1.4, 2.6],
    [-1.42, 1.6],
    [1.45, 1.25],
  ];
  group.add(...items);

  // The voice: bars in front of the phone.
  const voice = lit(palette.lilac, 0.7);
  const bars = Array.from({ length: 13 }, (_, i) => {
    const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 1, 6, 16), voice);
    bar.position.set((i - 6) * 0.19, 0.24, 1.15);
    group.add(bar);
    return bar;
  });
  group.rotation.y = 0.1;
  return {
    group,
    update(time) {
      handset.update(time);
      handset.group.position.y = 2 + Math.sin(time * 1.1) * 0.05;
      handset.group.rotation.y = Math.sin(time * 0.5) * 0.05;
      items.forEach((item, i) => {
        const [x, y] = spots[i];
        item.position.set(x, y + Math.sin(time * 1.3 + i * 1.7) * 0.09, 0.25);
        item.rotation.set(Math.sin(time * 0.8 + i) * 0.12, Math.sin(time * 0.7 + i * 2) * 0.4, 0);
      });
      bars.forEach((bar, i) => {
        const loud = 0.5 + 0.5 * Math.sin(time * 4 + i * 0.9) * Math.sin(time * 1.7 + i * 0.4);
        bar.scale.y = 0.06 + loud * 0.28 * (1 - Math.abs(i - 6) / 9);
      });
    },
  };
}

export function billing(): Station {
  const group = platform(palette.green);
  const monitor = new THREE.Group();
  const screen = display(3.3, 2.0625, 0.05, [gobillLanding, gobillFeatures, gobillSteps].map(picture), 6);
  screen.mesh.position.z = 0.07;
  const stand = box(0.3, 0.95, 0.12, metal, 0.05);
  stand.position.set(0, -1.4, -0.1);
  monitor.add(box(3.42, 2.18, 0.12, dark, 0.06), screen.mesh, stand);
  monitor.position.set(0, 1.85, -0.75);
  group.add(monitor);
  const belt = box(2.9, 0.16, 0.8, dark, 0.08);
  belt.position.set(0, 0.2, 0.45);
  const legs = [-1.1, 1.1].map((x) => {
    const leg = box(0.16, 0.2, 0.6, metal, 0.04);
    leg.position.set(x, 0.05, 0.45);
    return leg;
  });
  const gateLight = lit(palette.green, 1.4);
  const gate = new THREE.Group();
  gate.scale.setScalar(0.62);
  gate.position.set(-0.3, 0, 0.39);
  const [left, right, top] = [box(0.16, 1.3, 0.16, pale), box(0.16, 1.3, 0.16, pale), box(0.3, 0.26, 1.36, pale)];
  left.position.set(0, 0.65, -0.52);
  right.position.set(0, 0.65, 0.72);
  top.position.set(0, 1.35, 0.1);
  const lamp = box(0.32, 0.07, 1.1, gateLight, 0.03);
  lamp.position.set(0, 1.35, 0.1);
  gate.add(left, right, top, lamp);
  group.add(belt, ...legs, gate);

  const coinMaterial = glossy(palette.green);
  const copyMaterial = new THREE.MeshPhysicalMaterial({ color: '#777f8f', roughness: 0.5 });
  // One real payment, then two copies of it. Only the real one gets through the gate.
  const coins = Array.from({ length: 6 }, (_, i) => {
    const coin = cylinder(0.24, 0.1, i % 3 === 0 ? coinMaterial : copyMaterial);
    coin.rotation.z = 0;
    group.add(coin);
    return coin;
  });
  for (let i = 0; i < 4; i++) {
    const saved = cylinder(0.27, 0.1, coinMaterial);
    saved.position.set(1.12, 0.03 + i * 0.115, 1.2);
    group.add(saved);
  }
  group.rotation.y = 0.5;
  return {
    group,
    update(time) {
      screen.update(time);
      coins.forEach((coin, i) => {
        const t = fract(time * 0.09 + i / 6);
        const x = -1.35 + t * 2.7;
        const isCopy = i % 3 !== 0;
        const drop = isCopy ? ease((x + 0.42) / 0.55) : 0;
        coin.position.set(isCopy ? Math.min(x, -0.38) : x, 0.33 - drop * 0.55, 0.45 + drop * 0.75);
        coin.rotation.x = -drop * 2.2;
        coin.scale.setScalar(ease(t * 14) * (isCopy ? 1 - ease((drop - 0.7) / 0.3) : 1 - ease((t - 0.94) / 0.06)) || 0.001);
      });
      gateLight.emissiveIntensity = 0.8 + 0.7 * Math.max(0, Math.sin(time * 2.2));
    },
  };
}

export function feed(): Station {
  const group = platform(palette.sky);
  const store = new THREE.Group();
  store.position.set(-0.95, 0, -0.55);
  store.scale.setScalar(0.72);
  const handset = phone([traceHome, traceCreators, traceLiveTv].map(picture), 4);
  handset.group.scale.setScalar(1.08);
  handset.group.rotation.y = -0.12;
  group.add(store, handset.group);
  const ring = lit(palette.sky, 0.9);
  for (let i = 0; i < 4; i++) {
    const disk = cylinder(0.72, 0.36, i % 2 ? metal : pale);
    disk.position.y = 0.2 + i * 0.46;
    const band = cylinder(0.68, 0.1, ring);
    band.position.y = 0.43 + i * 0.46;
    band.castShadow = false;
    store.add(disk);
    if (i < 3) store.add(band);
  }
  // Posts leave the database in a rising spiral.
  const cover = glossy(palette.sky);
  const posts = Array.from({ length: 14 }, () => {
    const post = new THREE.Group();
    const card = box(0.4, 0.5, 0.05, pale, 0.05);
    const image = box(0.32, 0.26, 0.03, cover, 0.03);
    image.position.set(0, 0.07, 0.025);
    post.add(card, image);
    store.add(post);
    return post;
  });
  group.rotation.y = 0.85;
  return {
    group,
    update(time) {
      handset.update(time);
      handset.group.position.set(0.66, 1.74 + Math.sin(time) * 0.04, 0.62);
      posts.forEach((post, i) => {
        const t = fract(time * 0.07 + i / posts.length);
        const angle = t * Math.PI * 4 + 0.6;
        const radius = 1.18 + Math.sin(t * Math.PI) * 0.12;
        post.position.set(Math.cos(angle) * radius, 0.35 + t * 2.5, Math.sin(angle) * radius);
        post.rotation.y = -angle + Math.PI / 2;
        post.scale.setScalar(Math.max(0.001, ease(t * 8) * ease((1 - t) * 8)));
      });
    },
  };
}

export function streaming(): Station {
  const group = platform(palette.yellow);
  // The two sides of the platform: the pipeline on the left, what viewers open on the right.
  const dashboard = transcoding();
  const pipeline = display(2.48, 1.55, 0.05, [dashboard.texture], 1000, 0.5);
  const home = display(2.48, 1.55, 0.05, [streamplayHome, streamplaySeries, streamplayShow].map(picture), 5);
  [pipeline, home].forEach(({ mesh }, i) => {
    const side = i ? 1 : -1;
    const monitor = new THREE.Group();
    mesh.position.z = 0.056;
    const stand = box(0.2, 0.95, 0.1, metal, 0.04);
    stand.position.set(-side * 0.3, -1.27, -0.04);
    monitor.add(box(2.58, 1.65, 0.09, dark, 0.045), mesh, stand);
    monitor.position.set(side * 1.31, 1.7, -0.45);
    monitor.rotation.y = -side * 0.09;
    group.add(monitor);
  });

  // One upload goes into the machine, and the same video comes out in three qualities.
  const rail = box(2.9, 0.1, 0.3, dark, 0.05);
  rail.position.set(0, 0.1, 1.2);
  const machine = new THREE.Group();
  machine.position.set(-0.45, 0, 1.2);
  const glow = lit(palette.yellow, 1);
  for (const [x, y, w, h] of [
    [-0.3, 0.52, 0.1, 0.9],
    [0.3, 0.52, 0.1, 0.9],
    [0, 0.97, 0.7, 0.12],
  ]) {
    const part = box(w, h, 0.42, pale, 0.04);
    part.position.set(x, y, 0);
    machine.add(part);
  }
  const strip = box(0.5, 0.05, 0.03, glow, 0.012);
  strip.position.set(0, 0.97, 0.215);
  machine.add(strip);
  group.add(rail, machine);

  const cover = glossy(palette.yellow);
  const clip = (height: number, name: string) => {
    const card = new THREE.Group();
    const width = height * 1.5;
    const title = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.92, height * 0.92),
      new THREE.MeshBasicMaterial({ map: label(name), transparent: true, toneMapped: false }),
    );
    title.position.z = 0.047;
    card.add(box(width, height, 0.08, cover, 0.05), title);
    group.add(card);
    return card;
  };
  const source = clip(0.46, 'Upload');
  const outputs = [
    { card: clip(0.42, '720p'), x: 0.24 },
    { card: clip(0.34, '480p'), x: 0.84 },
    { card: clip(0.26, '360p'), x: 1.27 },
  ];
  group.rotation.y = 0.5;
  return {
    group,
    update(time) {
      const turn = fract(time / dashboard.seconds);
      dashboard.update(turn);
      pipeline.update(0);
      home.update(time);
      const entering = ease(turn / 0.2);
      source.position.set(-1.3 + entering * 0.85, 0.39, 1.2);
      source.scale.setScalar(Math.max(0.001, ease(turn / 0.05) * (1 - ease((turn - 0.18) / 0.05))));
      outputs.forEach(({ card, x }, i) => {
        // Each one leaves when its bar on the dashboard is full.
        const out = ease((turn - dashboard.done[i]) / 0.12);
        card.position.set(-0.45 + out * (x + 0.45), 0.16 + [0.21, 0.17, 0.13][i], 1.2);
        card.scale.setScalar(Math.max(0.001, ease(out * 3) * (1 - ease((turn - 0.95) / 0.05))));
      });
      const isBusy = turn > 0.18 && turn < 0.7;
      glow.emissiveIntensity = isBusy ? 1 + 0.6 * Math.sin(time * 9) : 0.3;
    },
  };
}

function heart(material: THREE.Material) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.3);
  shape.bezierCurveTo(-0.5, 0.02, -0.36, 0.42, -0.14, 0.38);
  shape.bezierCurveTo(-0.05, 0.36, 0, 0.28, 0, 0.22);
  shape.bezierCurveTo(0, 0.28, 0.05, 0.36, 0.14, 0.38);
  shape.bezierCurveTo(0.36, 0.42, 0.5, 0.02, 0, -0.3);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelSize: 0.06,
    bevelThickness: 0.07,
    bevelSegments: 8,
    curveSegments: 24,
  });
  geometry.center();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  return mesh;
}

export function secretSpace(): Station {
  const group = platform(palette.rose);
  const pink = glossy(palette.rose);
  const mine = phone([secretHome, secretDiary, secretLovebot].map(picture), 5);
  const theirs = phone([secretCoupons, secretVault].map(picture), 5, 0.5);
  // The screens start again on every visit, so the home screen is always the first one seen.
  let isNewVisit = true;
  let start = 0;
  for (const handset of [mine, theirs]) handset.group.scale.setScalar(1.12);
  mine.group.rotation.y = 0.14;
  theirs.group.rotation.y = -0.14;
  const big = heart(pink);
  const small = Array.from({ length: 7 }, () => {
    const mesh = heart(pink);
    group.add(mesh);
    return mesh;
  });
  group.add(mine.group, theirs.group, big);
  group.rotation.y = Math.PI / 4;
  return {
    group,
    enter() {
      isNewVisit = true;
    },
    update(time) {
      if (isNewVisit) start = time - 0.3;
      isNewVisit = false;
      mine.update(time - start);
      theirs.update(time - start);
      mine.group.position.set(-0.86, 1.82 + Math.sin(time * 1.1) * 0.05, 0);
      theirs.group.position.set(0.86, 1.82 + Math.sin(time * 1.1 + 1.5) * 0.05, 0);
      // Two beats, then a rest.
      const beat = fract(time * 0.8);
      const pulse = Math.exp(-(((beat - 0.1) / 0.06) ** 2)) + 0.7 * Math.exp(-(((beat - 0.3) / 0.06) ** 2));
      big.position.set(0, 0.36, 1.1);
      big.scale.setScalar(0.72 + pulse * 0.1);
      small.forEach((mesh, i) => {
        const t = fract(time * 0.12 + i / small.length);
        // They rise on either side, never over the screens.
        mesh.position.set((i % 2 ? 1 : -1) * (1.86 + Math.sin(i * 2.4 + t * 3) * 0.14), 0.4 + t * 3, 0.2);
        mesh.rotation.y = time * 0.8 + i;
        mesh.scale.setScalar(Math.max(0.001, 0.26 * ease(t * 5) * ease((1 - t) * 4)));
      });
    },
  };
}

/** A medicine capsule, half white and half coloured. */
function capsule(color: string) {
  const group = new THREE.Group();
  const whole = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.34, 12, 32), pale);
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.138, 0.13, 12, 32), glossy(color));
  cap.position.y = 0.105;
  whole.castShadow = cap.castShadow = true;
  group.add(whole, cap);
  return group;
}

/** What patients open on the left, what doctors and admins open on the right, and a heartbeat in front. */
export function telemedicine(): Station {
  const teal = '#1d9c8a';
  const group = platform(palette.orange);
  const patients = display(2.48, 1.55, 0.05, [telemedicineLanding, telemedicineSearch, telemedicinePatient].map(picture), 5);
  const panels = display(2.48, 1.55, 0.05, [telemedicineAdmin, telemedicineDoctor, telemedicineAppointments].map(picture), 6);
  [patients, panels].forEach(({ mesh }, i) => {
    const side = i ? 1 : -1;
    const monitor = new THREE.Group();
    mesh.position.z = 0.056;
    const stand = box(0.2, 0.95, 0.1, metal, 0.04);
    stand.position.set(-side * 0.3, -1.27, -0.04);
    monitor.add(box(2.58, 1.65, 0.09, dark, 0.045), mesh, stand);
    monitor.position.set(side * 1.31, 1.7, -0.45);
    monitor.rotation.y = -side * 0.09;
    group.add(monitor);
  });

  // The heartbeat: a dark wire, and a light that draws the same line over it.
  const beat = [0, 0, 0.12, 0, 0, -0.12, 0.52, -0.2, 0, 0, 0.16, 0, 0];
  const line = new THREE.CatmullRomCurve3(
    [...beat, ...beat].map((y, i) => new THREE.Vector3(-1.35 + (i / (beat.length * 2 - 1)) * 2.7, 0.42 + y, 1.15)),
    false,
    'catmullrom',
    0.12,
  );
  const wire = new THREE.Mesh(new THREE.TubeGeometry(line, 260, 0.022, 10), dark);
  const trace = new THREE.Mesh(new THREE.TubeGeometry(line, 260, 0.034, 10), lit(palette.orange, 1.1));
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), lit(palette.orange, 2.2));
  const ringsOfTrace = 260;
  const indices = trace.geometry.index!.count / ringsOfTrace;
  group.add(wire, trace, spark);

  const cross = new THREE.Group();
  cross.add(box(0.5, 0.17, 0.17, glossy(teal), 0.05), box(0.17, 0.5, 0.17, glossy(teal), 0.05));
  const floating = [capsule(teal), cross, capsule(palette.orange)];
  const spots = [
    [-1.5, 2.87],
    [0, 2.93],
    [1.5, 2.87],
  ];
  group.add(...floating);
  group.rotation.y = 0.5;
  // The landing page and the admin panel are the first ones seen on every visit.
  let isNewVisit = true;
  let start = 0;
  return {
    group,
    enter() {
      isNewVisit = true;
    },
    update(time) {
      if (isNewVisit) start = time - 0.3;
      isNewVisit = false;
      patients.update(time - start);
      panels.update(time - start);
      const turn = fract(time / 4.5);
      const drawn = Math.min(1, turn / 0.82);
      const shown = Math.floor(drawn * ringsOfTrace);
      trace.geometry.setDrawRange(0, shown * indices);
      line.getPointAt(shown / ringsOfTrace, spark.position);
      spark.scale.setScalar(Math.max(0.001, 1 - ease((turn - 0.82) / 0.1)));
      floating.forEach((item, i) => {
        const [x, y] = spots[i];
        item.position.set(x, y + Math.sin(time * 1.2 + i * 1.9) * 0.07, -0.1);
        item.rotation.set(0, Math.sin(time * 0.7 + i * 2) * 0.5, item === cross ? 0 : (i ? -1 : 1) * 0.8);
      });
    },
  };
}

/** A website in a browser window. */
function browser(url: string) {
  const group = new THREE.Group();
  const { mesh } = display(2.8, 1.75, 0.04, [picture(url)], 1000, 0.5);
  mesh.position.set(0, -0.09, 0.066);
  group.add(box(2.92, 2.06, 0.11, metal, 0.055), mesh);
  [palette.rose, palette.yellow, palette.green].forEach((color, i) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 14), glossy(color));
    dot.position.set(-1.33 + i * 0.12, 0.9, 0.055);
    group.add(dot);
  });
  const address = box(1.7, 0.1, 0.03, dark, 0.015);
  address.position.set(0.05, 0.9, 0.055);
  group.add(address);
  return group;
}

/** A solid cut from a flat outline, with rounded edges. */
function solid(shape: THREE.Shape, material: THREE.Material) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelSize: 0.04,
    bevelThickness: 0.05,
    bevelSegments: 6,
    curveSegments: 20,
  });
  geometry.center();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  return mesh;
}

/** The two sites anyone can open: fraud reporting above, blood donation below. */
export function liveSites(): Station {
  const group = platform('#8fb4ff');
  const windows = [browser(edsecureHub), browser(healthSewa)];
  const spots = [
    { x: -0.2, y: 3.22, z: -0.3, turn: 0.1 },
    { x: 0.2, y: 1.1, z: 0.35, turn: -0.08 },
  ];

  const shield = solid(
    new THREE.Shape()
      .moveTo(0, 0.36)
      .quadraticCurveTo(0.16, 0.25, 0.32, 0.24)
      .bezierCurveTo(0.33, -0.08, 0.2, -0.27, 0, -0.38)
      .bezierCurveTo(-0.2, -0.27, -0.33, -0.08, -0.32, 0.24)
      .quadraticCurveTo(-0.16, 0.25, 0, 0.36),
    glossy('#12b5d8'),
  );
  const drop = solid(
    new THREE.Shape()
      .moveTo(0, 0.4)
      .bezierCurveTo(0.06, 0.2, 0.28, 0.04, 0.28, -0.14)
      .bezierCurveTo(0.28, -0.46, -0.28, -0.46, -0.28, -0.14)
      .bezierCurveTo(-0.28, 0.04, -0.06, 0.2, 0, 0.4),
    glossy('#e2382c'),
  );
  // A mouse pointer that visits both windows and clicks.
  const arrow = solid(
    new THREE.Shape()
      .moveTo(0, 0)
      .lineTo(0, -0.44)
      .lineTo(0.11, -0.34)
      .lineTo(0.18, -0.5)
      .lineTo(0.26, -0.46)
      .lineTo(0.19, -0.31)
      .lineTo(0.33, -0.31)
      .lineTo(0, 0),
    pale,
  );
  group.add(...windows, shield, drop, arrow);
  group.rotation.y = 0.84;
  const from = new THREE.Vector3(-0.75, 2.72, 0.12);
  const to = new THREE.Vector3(-0.42, 0.72, 0.78);
  return {
    group,
    update(time) {
      windows.forEach((window, i) => {
        const { x, y, z, turn } = spots[i];
        window.position.set(x, y + Math.sin(time * 1.1 + i * 1.6) * 0.035, z);
        window.rotation.y = turn + Math.sin(time * 0.5 + i) * 0.03;
      });
      shield.position.set(1.46, 2.62 + Math.sin(time * 1.3) * 0.06, 0.5);
      shield.rotation.y = -0.2 + Math.sin(time * 0.8) * 0.4;
      drop.position.set(-1.5, 1.86 + Math.sin(time * 1.3 + 2) * 0.06, 0.6);
      drop.rotation.y = 0.2 + Math.sin(time * 0.8 + 2) * 0.4;
      // Down, click, back up, click.
      const turn = fract(time / 7) * 2;
      const trip = ease((fract(turn) - 0.05) / 0.35);
      arrow.position.lerpVectors(from, to, turn < 1 ? trip : 1 - trip);
      const press = Math.exp(-(((fract(turn) - 0.55) / 0.05) ** 2));
      arrow.position.z += 0.12 + Math.sin(trip * Math.PI) * 0.3 - press * 0.12;
      arrow.scale.setScalar(0.62 - press * 0.1);
    },
  };
}

/** The middle of the world: me at work, on the server that everything else is wired to. */
export function core(pointer: THREE.Vector2): Station {
  const group = new THREE.Group();
  const base = box(3.3, 0.3, 2.3, metal, 0.14);
  base.position.y = -0.2;
  group.add(base);
  const lamps: { material: THREE.MeshStandardMaterial; seed: number }[] = [];
  const colors = [palette.rose, palette.green, palette.sky, palette.yellow, palette.lilac];
  for (let i = 0; i < 2; i++) {
    const slab = box(2.9, 0.4, 1.8, i % 2 ? pale : dark, 0.1);
    slab.position.y = 0.18 + i * 0.47;
    group.add(slab);
    for (let j = 0; j < 10; j++) {
      const material = lit(colors[(i + j) % 5], 2);
      lamps.push({ material, seed: i * 10 + j });
      const lamp = box(0.14, 0.08, 0.04, material, 0.02);
      lamp.position.set(-1.1 + j * 0.24, 0.18 + i * 0.47, 0.9);
      group.add(lamp);
    }
  }
  const me = character(pointer);
  me.group.position.set(0, 0.84, -0.38);
  group.add(me.group);
  group.rotation.y = 0.72;
  return {
    group,
    update(time) {
      me.update(time);
      for (const { material, seed } of lamps) {
        material.emissiveIntensity = Math.sin(time * (2 + (seed % 5)) + seed * 2.4) > -0.2 ? 1.5 : 0.15;
      }
    },
  };
}

/** A cable from the server to a station, with requests running along it. */
export function cable(to: THREE.Vector3, color: string): Station {
  const group = new THREE.Group();
  const from = new THREE.Vector3(0, -0.28, 0);
  const end = to.clone().setY(to.y - 0.28);
  const middle = from.clone().lerp(end, 0.5).setY(-0.5);
  const curve = new THREE.CatmullRomCurve3([from, middle, end]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.09, 12), metal);
  tube.receiveShadow = true;
  group.add(tube);
  const material = lit(color, 1.4);
  const packets = Array.from({ length: 4 }, () => {
    const packet = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), material);
    group.add(packet);
    return packet;
  });
  return {
    group,
    update(time) {
      packets.forEach((packet, i) => {
        curve.getPoint(fract(time * 0.16 + i / packets.length), packet.position);
        packet.position.y += 0.06;
      });
    },
  };
}

export { palette };
