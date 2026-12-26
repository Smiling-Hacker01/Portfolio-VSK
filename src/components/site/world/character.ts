import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/*
 * Me as a small designed figure at a laptop. It borrows a few features from life, the curls,
 * the moustache and the white shirt with a green collar, and keeps the rest simple.
 */

type Point = [number, number, number];

const matte = (color: string, roughness = 0.55) => new THREE.MeshPhysicalMaterial({ color, roughness });
const skin = new THREE.MeshPhysicalMaterial({ color: '#c98a63', roughness: 0.5, sheen: 0.4, sheenColor: new THREE.Color('#ff9d7a') });
const hair = new THREE.MeshPhysicalMaterial({ color: '#120e0d', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45 });
const lips = matte('#a9584f', 0.45);
const white = new THREE.MeshPhysicalMaterial({ color: '#fbf8f2', roughness: 0.12, clearcoat: 1 });
const iris = new THREE.MeshPhysicalMaterial({ color: '#24130c', roughness: 0.08, clearcoat: 1 });
const shirt = matte('#e9e7e1', 0.8);
const green = matte('#0f5a3d', 0.7);
const shell = new THREE.MeshStandardMaterial({ color: '#8d95a6', metalness: 0.75, roughness: 0.32 });
const mark = new THREE.MeshStandardMaterial({ color: '#ffc61a', emissive: '#ffc61a', emissiveIntensity: 0.9 });

function solid(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function ball(material: THREE.Material, [x, y, z]: Point, [w, h, d]: Point) {
  const mesh = solid(new THREE.SphereGeometry(1, 40, 28), material);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  return mesh;
}

/** A rounded tube through some points, whose thickness changes along its length. */
function strand(points: Point[], thickness: (t: number) => number, material: THREE.Material, sides = 14, steps = 28) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const geometry = new THREE.TubeGeometry(curve, steps, 1, sides);
  const position = geometry.attributes.position;
  const center = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    curve.getPointAt(i / steps, center);
    // The ends close to a point, so the tube needs no caps.
    const radius = i === 0 || i === steps ? 0.0001 : thickness(i / steps);
    for (let j = 0; j <= sides; j++) {
      const index = i * (sides + 1) + j;
      vertex.fromBufferAttribute(position, index).sub(center).multiplyScalar(radius).add(center);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  geometry.computeVertexNormals();
  return solid(geometry, material);
}

const rounded = (t: number) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
/** Repeatable randomness, so the hair is the same on every visit. */
const random = (n: number) => {
  const value = Math.sin(n * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

/** A sphere pulled into a head: full at the temples, narrower at the jaw, flatter in front. */
function skull() {
  const geometry = new THREE.SphereGeometry(1, 64, 48);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const low = Math.max(0, -y);
    const jaw = 1 - 0.24 * low ** 2.4;
    position.setXYZ(i, x * 0.56 * jaw, y * 0.67, (z > 0 ? z * 0.54 : z * 0.58) * (1 - 0.16 * low * low));
  }
  geometry.computeVertexNormals();
  return solid(geometry, skin);
}

function curls() {
  const group = new THREE.Group();
  group.add(ball(hair, [0, 0.29, -0.2], [0.66, 0.55, 0.56]), ball(hair, [0, -0.1, -0.3], [0.52, 0.5, 0.36]));

  // One short corkscrew, repeated in every direction the hair grows.
  class Helix extends THREE.Curve<THREE.Vector3> {
    getPoint(t: number, target = new THREE.Vector3()) {
      const angle = t * Math.PI * 3.4;
      const width = 0.075 * (1 - t * 0.35);
      return target.set(Math.cos(angle) * width, t * 0.24, Math.sin(angle) * width);
    }
  }
  const lock = new THREE.TubeGeometry(new Helix(), 18, 0.034, 6);
  const spots: { at: THREE.Vector3; out: THREE.Vector3; size: number }[] = [];
  const total = 640;
  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total;
    const angle = i * 2.39996;
    const ring = Math.sqrt(1 - y * y);
    const out = new THREE.Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring);
    const isFace = out.z > 0.12 && y < 0.2;
    const isNeck = y < (out.z < -0.2 ? -0.7 : -0.3);
    if (isFace || isNeck) continue;
    const at = new THREE.Vector3(out.x * 0.7, 0.27 + y * 0.56, -0.12 + out.z * 0.6);
    spots.push({ at, out, size: 0.72 + random(i) * 0.45 });
  }
  // The fringe falls forward over the forehead.
  for (let i = 0; i < 34; i++) {
    const x = -0.46 + (i / 33) * 0.92;
    spots.push({
      at: new THREE.Vector3(x, 0.52 + random(i + 9) * 0.06 - Math.abs(x) * 0.12, 0.43 - x * x * 0.55),
      out: new THREE.Vector3(x * 0.5 + random(i) * 0.4 - 0.2, -0.75 - random(i + 3) * 0.5, 0.42),
      size: 0.75 + random(i + 5) * 0.4,
    });
  }
  // Both temples, where the hair meets the face in front of the ears.
  for (let i = 0; i < 44; i++) {
    const side = i % 2 ? 1 : -1;
    const down = random(i + 60);
    spots.push({
      at: new THREE.Vector3(side * (0.47 + down * 0.08), 0.46 - down * 0.4, 0.3 - down * 0.24 + random(i + 70) * 0.06),
      out: new THREE.Vector3(side * 0.9, -0.3 + random(i + 30) * 0.5, 0.45),
      size: 0.6 + random(i + 50) * 0.35,
    });
  }
  const mesh = new THREE.InstancedMesh(lock, hair, spots.length);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const up = new THREE.Vector3(0, 1, 0);
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const twist = new THREE.Quaternion();
  spots.forEach(({ at, out, size }, i) => {
    out.x += (random(i + 40) - 0.5) * 0.7;
    out.y += (random(i + 80) - 0.6) * 0.7;
    turn.setFromUnitVectors(up, out.normalize());
    twist.setFromAxisAngle(up, random(i + 20) * Math.PI * 2);
    matrix.compose(at, turn.multiply(twist), new THREE.Vector3(size, size, size));
    mesh.setMatrixAt(i, matrix);
  });
  group.add(mesh);
  return group;
}

function face() {
  const head = new THREE.Group();
  head.add(skull(), curls());
  const lids: THREE.Mesh[] = [];
  const pupils: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    head.add(ball(skin, [side * 0.55, -0.06, -0.02], [0.075, 0.14, 0.1]));
    const eye = new THREE.Group();
    eye.position.set(side * 0.205, 0.02, 0.425);
    eye.rotation.y = side * 0.2;
    const pupil = new THREE.Group();
    pupil.add(ball(iris, [0, 0, 0.075], [0.056, 0.06, 0.036]), ball(white, [0.02, 0.024, 0.108], [0.012, 0.012, 0.008]));
    // A lid is half a sphere that turns down over the eye.
    const lid = solid(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skin);
    lid.scale.set(0.125, 0.105, 0.105);
    const lash = strand([[-1, 0, 0.12], [-0.6, 0, 0.8], [0, 0, 1.02], [0.6, 0, 0.8], [1, 0, 0.12]], () => 0.1, hair, 8);
    lid.add(lash);
    eye.add(ball(white, [0, 0, 0], [0.115, 0.095, 0.095]), pupil, lid);
    head.add(eye);
    lids.push(lid);
    pupils.push(pupil);
    head.add(
      strand(
        [[side * 0.075, 0.185, 0.535], [side * 0.21, 0.215, 0.515], [side * 0.375, 0.185, 0.41]],
        (t) => 0.038 * (1 - t * 0.45) * Math.min(1, t * 6 + 0.6),
        hair,
      ),
      strand(
        [[side * -0.03, -0.285, 0.545], [side * 0.07, -0.288, 0.535], [side * 0.14, -0.302, 0.505], [side * 0.2, -0.325, 0.455]],
        (t) => 0.036 * (1 - t * 0.5) * Math.min(1, t * 6 + 0.6),
        hair,
      ),
      ball(skin, [side * 0.055, -0.185, 0.545], [0.042, 0.036, 0.045]),
    );
  }
  head.add(
    strand([[0, 0.14, 0.42], [0, -0.03, 0.495], [0, -0.17, 0.57]], (t) => 0.06 + t * 0.012, skin),
    ball(skin, [0, -0.175, 0.592], [0.066, 0.055, 0.058]),
    // A small smile, higher at one end.
    strand([[-0.15, -0.355, 0.465], [0, -0.39, 0.52], [0.16, -0.345, 0.455]], (t) => 0.026 * rounded(t), lips),
    ball(lips, [0, -0.418, 0.5], [0.085, 0.026, 0.03]),
    ball(hair, [0, -0.485, 0.482], [0.035, 0.018, 0.014]),
  );
  return { head, lids, pupils };
}

function body() {
  const group = new THREE.Group();
  const geometry = new THREE.SphereGeometry(1, 56, 40);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    // Squarer than a sphere, with shoulders that slope.
    const square = (n: number, power: number) => Math.sign(n) * Math.abs(n) ** power;
    position.setXYZ(i, square(x, 0.8) * 0.76, square(y, 0.75) * 0.68 - x * x * 0.05, square(z, 0.85) * 0.42);
  }
  geometry.computeVertexNormals();
  const chest = solid(geometry, shirt);
  chest.position.y = 0.42;
  const neck = strand([[0, 0.85, -0.05], [0, 1.1, -0.02], [0, 1.5, 0]], () => 0.215, skin, 28);
  group.add(chest, neck);

  // The collar: a band behind the neck and two points in front.
  const collar = new THREE.Shape();
  collar.moveTo(0, 0);
  collar.lineTo(0.3, 0.13);
  collar.quadraticCurveTo(0.38, -0.02, 0.34, -0.17);
  collar.quadraticCurveTo(0.2, -0.24, 0.1, -0.22);
  collar.quadraticCurveTo(0.06, -0.1, 0, 0);
  const flap = new THREE.ExtrudeGeometry(collar, { depth: 0.02, bevelSize: 0.02, bevelThickness: 0.018, bevelSegments: 5, curveSegments: 16 });
  const band = strand(
    [[0.09, 1.01, 0.27], [0.27, 1.1, 0.12], [0.27, 1.18, -0.12], [0, 1.22, -0.28], [-0.27, 1.18, -0.12], [-0.27, 1.1, 0.12], [-0.09, 1.01, 0.27]],
    () => 0.06,
    green,
    14,
    60,
  );
  group.add(band);
  for (const side of [-1, 1]) {
    const point = solid(flap, green);
    point.scale.x = side;
    point.position.set(side * 0.055, 1.0, 0.33);
    point.rotation.set(-0.42, side * 0.5, 0);
    group.add(point);
  }
  group.add(ball(skin, [0, 0.98, 0.2], [0.13, 0.14, 0.12]));
  for (const y of [0.76, 0.6]) group.add(ball(white, [0, y, 0.41], [0.022, 0.022, 0.014]));
  return group;
}

/** An arm bent toward the keyboard. */
function arm(side: number) {
  const group = new THREE.Group();
  const shoulder: Point = [side * 0.6, 0.76, 0];
  const elbow: Point = [side * 0.93, 0.26, 0.2];
  const wrist: Point = [side * 0.42, 0.1, 0.74];
  const cuff: Point = [side * 0.9, 0.36, 0.13];
  group.add(
    strand([[side * 0.36, 0.74, -0.02], shoulder, [side * 0.82, 0.55, 0.06], cuff], (t) => (0.225 - t * 0.045) * Math.min(1, 0.55 + t * 3), shirt, 22),
    strand([[side * 0.84, 0.5, 0.08], elbow, [side * 0.72, 0.13, 0.5], wrist], (t) => 0.125 - t * 0.045, skin, 20),
  );
  const direction = new THREE.Vector3(...cuff).sub(new THREE.Vector3(side * 0.82, 0.55, 0.06)).normalize();
  for (const [step, color] of [[0.02, green], [0.09, green]] as const) {
    const ring = solid(new THREE.TorusGeometry(0.176, 0.02, 12, 40), color);
    ring.position.set(side * 0.82, 0.55, 0.06).addScaledVector(direction, 0.04 + step);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
    group.add(ring);
  }
  const hand = new THREE.Group();
  hand.position.set(wrist[0], wrist[1], wrist[2]);
  hand.add(ball(skin, [-side * 0.03, 0, 0.05], [0.1, 0.055, 0.105]));
  for (let i = 0; i < 4; i++) {
    const x = -side * 0.03 + (i - 1.5) * 0.045;
    hand.add(strand([[x, 0.01, 0.1], [x, 0.03, 0.17], [x, -0.035, 0.225]], () => 0.024, skin, 10, 12));
  }
  group.add(hand);
  return { group, hand };
}

function laptop() {
  const group = new THREE.Group();
  const base = solid(new RoundedBoxGeometry(1.3, 0.05, 0.78, 4, 0.024), shell);
  const lid = new THREE.Group();
  const back = solid(new RoundedBoxGeometry(1.3, 0.76, 0.045, 4, 0.022), shell);
  back.position.y = 0.38;
  // My initial on the lid.
  const letter = strand([[-0.1, 0.48, 0.03], [-0.045, 0.37, 0.03], [0, 0.29, 0.03], [0.045, 0.37, 0.03], [0.1, 0.48, 0.03]], () => 0.019, mark, 10, 40);
  lid.add(back, letter);
  lid.position.set(0, 0.02, 0.39);
  lid.rotation.x = 0.3;
  group.add(base, lid);
  return group;
}

/** `pointer` is where the mouse is, from -1 to 1 each way; the figure looks toward it. */
export function character(pointer: THREE.Vector2) {
  const group = new THREE.Group();
  const { head, lids, pupils } = face();
  const chest = body();
  const arms = [arm(-1), arm(1)];
  const computer = laptop();
  head.position.set(0, 1.86, 0.06);
  computer.position.set(0, 0.03, 0.86);
  group.add(chest, head, ...arms.map(({ group: limb }) => limb), computer);
  const gaze = new THREE.Vector2();
  return {
    group,
    update(time: number) {
      gaze.lerp(pointer, 0.06);
      const breath = Math.sin(time * 1.5);
      chest.scale.y = 1 + breath * 0.006;
      head.position.y = 1.86 + breath * 0.01;
      head.rotation.set(0.06 + gaze.y * 0.14 + Math.sin(time * 0.6) * 0.02, gaze.x * 0.35 + Math.sin(time * 0.4) * 0.07, Math.sin(time * 0.5) * 0.025);
      for (const pupil of pupils) pupil.position.set(gaze.x * 0.02, -gaze.y * 0.014, 0);
      // A blink every four seconds or so; in between, the lids rest a little low.
      const blink = Math.exp(-((((time + 1) % 4.2) - 4) ** 2) / 0.004);
      for (const lid of lids) lid.rotation.x = -0.66 + blink * 1.4;
      arms.forEach(({ hand }, i) => {
        hand.rotation.x = Math.max(0, Math.sin(time * 9 + i * 2.1) * Math.sin(time * 1.3 + i)) * 0.16;
      });
    },
  };
}
