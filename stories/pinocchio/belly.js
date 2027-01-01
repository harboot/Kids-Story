import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { seededRandom } from '../../core/random.js';
import { createOutline } from './rooms.js';
import { createSeaMaterial } from './shore.js';
import { addPainted, leafGeometry, lobeGeometry, strandGeometry, turnedGeometry } from './finish.js';

// Inside Big Blue (scene 8): a soft pink-violet cave, the whale's belly, as a fixed
// doll's-house cutaway. The belly is a long arch along x (the open front faces +z)
// with ribs curving over like the arches of a cathedral; the mouth (left, -x) opens
// to the dark sea, the stomach end (right) is a soft wall of folds. Only the front of
// the arch is taken away and drawn as lines with the front ends of the ribs.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));

/**
 * Angles round the belly's axis (x) are measured from the front (+z) upward: a point
 * at angle θ and radius r sits at y = r sin θ, z = r cos θ. The wall covers FROM..TO
 * (from the front top, over the ceiling and the back, down under the floor).
 */
export const BELLY = Object.freeze({ radius: 5, length: 14, from: 50 * Math.PI / 180, to: 190 * Math.PI / 180, floorFront: 4.6, mouth: 3.3 });
const point = (x, θ, r) => [x, r * Math.sin(θ), r * Math.cos(θ)];
/**
 * The belly room: the arch wall with soft bumps, the mouth end with lips and a glimpse
 * of the night sea, the stomach end, the fleshy floor, and the ribs (a tap target:
 * they quiver as the whale hums "mmm"). `breathe(k)` swells the walls a little.
 */
export function createBellyRoom({ THREE, scene, sound = () => {}, reducedMotion }, { seed = 21 } = {}) {
  const { radius: R, length: LEN, from, to } = BELLY, half = LEN / 2;
  const random = seededRandom(seed);
  const root = addGroup(THREE, scene, 'Whale belly');
  const walls = addGroup(THREE, root, 'Belly walls');
  const flesh = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const rose = new THREE.Color(0xf0a4b8), violet = new THREE.Color(0x8a4c86), groove = new THREE.Color(0xa85880), tint = new THREE.Color();
  // One sheet of flesh: `at(u, v)` gives its point and how deep a fold it lies in (0..1).
  const sheet = (name, nu, nv, at) => {
    const positions = [], colors = [], index = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const [x, y, z, fold] = at(i / nu, j / nv);
      positions.push(x, y, z);
      tint.copy(violet).lerp(rose, smooth(y / 4.4) * .75 + .25).lerp(groove, fold * .55); colors.push(tint.r, tint.g, tint.b);
      if (i && j) { const a = (i - 1) * (nv + 1) + j - 1, b = a + nv + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
    const skin = new THREE.Mesh(geometry, flesh); skin.name = name; walls.add(skin);
    return skin;
  };
  // The arch: soft cushions between the ribs, with winding folds (only ever thicker to the inside).
  const puff = (x, θ) => { const between = Math.abs(Math.sin((x + 6) / 1.5 * Math.PI)), wind = Math.sin(θ * 9 + Math.sin(x * 1.7) * 1.6) * .5 + .5; return { in: .05 + .2 * between ** .7 * (.55 + .45 * wind), fold: 1 - between ** .5 * (.5 + .5 * wind) }; };
  sheet('Belly wall', 84, 34, (u, v) => { const x = (u - .5) * LEN, θ = from + (to - from) * v, p = puff(x, θ); return [...point(x, θ, R - p.in), p.fold]; });
  // The stomach end (right): a hollow that narrows in rings of folds.
  sheet('Stomach wall', 30, 12, (u, v) => { const θ = from + (to - from + .05) * u, ring = Math.sin(v * 22 + Math.sin(θ * 5) * .8), r = (R - .05) * (1 - v * .94); return [half + (1 - (1 - v) ** 2) * 1.1 - .1 * (ring * .5 + .5), r * Math.sin(θ) + v * 1.5, r * Math.cos(θ) - v * 1.4, .5 - ring * .5]; });
  // The mouth end (left): a soft ring round an open throat to the night sea, its lip, and baleen like a comb.
  sheet('Mouth', 32, 6, (u, v) => { const θ = from + (to - from + .05) * u, r = BELLY.mouth + (R - BELLY.mouth) * v; return [-half - Math.sin(v * Math.PI) * .1, r * Math.sin(θ), r * Math.cos(θ), Math.abs(Math.sin(θ * 12)) * .5]; });
  const lipLine = Array.from({ length: 25 }, (_, k) => point(-half - .05, from + (to - from) * k / 24, BELLY.mouth));
  addPainted(THREE, walls, 'Lips', [{ geometry: strandGeometry(THREE, lipLine, lipLine.map(() => .34), { sides: 10 }), color: 0xf492a8, low: 0xa85078 },
    ...Array.from({ length: 23 }, (_, k) => { const θ = from + .12 + k * .085, [x, y, z] = point(-half - .12, θ, BELLY.mouth - .1); return y < .7 ? null : { geometry: new THREE.ConeGeometry(.085, .6 + .12 * Math.sin(k * 2), 5), color: 0xfff6e8, low: 0xd8c0b0, at: [x, y - .28, z], turn: [Math.PI, 0, 0], size: [1, 1, .55] }; }).filter(Boolean)]);
  // A glimpse of the night sea beyond the mouth, fading away round its edge.
  const outside = createSeaMaterial(THREE, { color: 0x4a88b4, emissive: 0x14324e, span: 20, size: 5 });
  outside.material.transparent = true;
  const glimpse = new THREE.RingGeometry(.01, 10, 40, 6).rotateX(-Math.PI / 2), gp = glimpse.attributes.position, rgba = [];
  for (let i = 0; i < gp.count; i++) rgba.push(1, 1, 1, 1 - smooth((Math.hypot(gp.getX(i), gp.getZ(i)) - 4) / 6));
  glimpse.setAttribute('color', new THREE.Float32BufferAttribute(rgba, 4));
  const sea = new THREE.Mesh(glimpse, outside.material); sea.name = 'Sea outside'; sea.position.set(-half - 9.6, -.45, -.6); sea.raycast = () => {};
  root.add(sea);
  // The soft floor, with a rolled front edge and low cushions.
  const floor = new THREE.PlaneGeometry(LEN, R + BELLY.floorFront, 42, 26).rotateX(-Math.PI / 2), fp = floor.attributes.position, fc = [];
  const floorHigh = new THREE.Color(0xd88aa6), floorLow = new THREE.Color(0x94527e);
  for (let i = 0; i < fp.count; i++) {
    const x = fp.getX(i), z = fp.getZ(i) + (BELLY.floorFront - R) / 2, wave = Math.sin(x * 1.5 + Math.sin(z * 1.3) * 1.2) * Math.sin(z * 1.7 + Math.sin(x * .9));
    fp.setXYZ(i, x, wave * .035, z);
    tint.copy(floorLow).lerp(floorHigh, .55 + wave * .35 - .25 * smooth((Math.abs(x) - 4) / 3)); fc.push(tint.r, tint.g, tint.b);
  }
  floor.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3)); floor.computeVertexNormals();
  const ground = new THREE.Mesh(floor, flesh); ground.name = 'Belly floor'; root.add(ground);
  const clearOf = (x, z) => Math.hypot(x + .6, z + 1.2) > 2.3 && Math.hypot(x - 3, z - .6) > 2 && Math.hypot(x + 3.9, z + 1.8) > 2 && !(x < 0 && Math.abs(z) < .8);
  addPainted(THREE, root, 'Belly cushions', [
    { geometry: strandGeometry(THREE, Array.from({ length: 29 }, (_, k) => [-half + k * .5, .02 + Math.sin(k * 1.3) * .02, BELLY.floorFront + Math.sin(k * .9) * .05]), Array.from({ length: 29 }, (_, k) => .2 + Math.sin(k * 1.9) * .03), { sides: 10 }), color: 0xf0a8be, low: 0x9a5884 },
    ...Array.from({ length: 30 }, () => { const x = -6.2 + random() * 12.4, z = -4.3 + random() * 8.2; return clearOf(x, z) ? { geometry: lobeGeometry(THREE, x, 1), color: 0xe89ab2, low: 0x98557e, at: [x, -.02, z], size: [.4 + random() * .5, .1 + random() * .12, .35 + random() * .4], turn: [0, random() * TAU, 0] } : null; }).filter(Boolean),
  ]);
  // Little lights of the deep sea glow on the walls.
  const sparks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .9 }), 64), spot = new THREE.Object3D();
  sparks.name = 'Glow spots'; sparks.raycast = () => {};
  for (let k = 0; k < 64; k++) { const θ = from + .1 + random() * 1.75, x = -6.5 + random() * 13; spot.position.set(...point(x, θ, R - .3)); spot.scale.setScalar(.5 + random()); spot.updateMatrix(); sparks.setMatrixAt(k, spot.matrix); sparks.setColorAt(k, tint.set([0x9af0e8, 0xffc0e8, 0xb8d0ff][k % 3])); }
  walls.add(sparks);
  // The ribs: pale arches inside the wall, thick at the back and slim in front, drawn on as lines.
  const ribs = addGroup(THREE, root, 'Ribs');
  const ribMaterial = new THREE.MeshLambertMaterial({ color: 0xfbe8e6 }), steps = 30;
  const ribGeometry = strandGeometry(THREE, Array.from({ length: steps + 1 }, (_, k) => point(0, from + .02 + (to - from - .12) * k / steps, R - .24)), Array.from({ length: steps + 1 }, (_, k) => .1 + .1 * Math.sin(Math.PI * Math.min(1, k / steps * 1.15)) + .015 * Math.sin(k * 1.7)), { sides: 8 });
  const ribList = [];
  for (let k = 0; k < 9; k++) {
    const rib = new THREE.Mesh(ribGeometry, ribMaterial);
    rib.name = 'Rib';
    rib.position.x = -6 + k * 1.5;
    ribs.add(rib);
    ribList.push({ rib, k });
  }
  const lines = [];
  const arc = (x, θ0, θ1, r, steps = 8) => { for (let i = 0; i < steps; i++) lines.push([point(x, θ0 + (θ1 - θ0) * i / steps, r), point(x, θ0 + (θ1 - θ0) * (i + 1) / steps, r)]); };
  for (const x of [-LEN / 2, LEN / 2]) arc(x, 0, from, R);
  for (const { rib } of ribList) arc(rib.position.x, .05, from, R - .2, 6);
  lines.push([[-LEN / 2, R * Math.sin(from), R * Math.cos(from)], [LEN / 2, R * Math.sin(from), R * Math.cos(from)]]);
  createOutline(THREE, root, lines, { color: 0xffe8f0, opacity: .7, name: 'Belly front outline' });
  const hit = createHitBox(THREE, ribs, { radius: 1.4, y: 4.2, name: 'ribs hit area' });
  hit.position.set(-2.2, 4.2, -1.6);
  let clock = 0, hum = 0, humWant = 0, breath = 0, shake = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { humWant = hold(t, 0, .85); }, rest() { humWant = 0; } });
  return {
    id: 'ribs', root, object: ribs, hit,
    onTap() { reaction.trigger(); sound('hum'); },
    /** The whole belly shudders (`k` 0..1), for a rumble or a sneeze. */
    shake(k) { shake = Math.max(shake, k); },
    breathe(k) { breath = k; },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      hum = ease(hum, humWant, dt, 5, 2);
      shake = Math.max(0, shake - dt * .8);
      clock += dt;
      const quiver = Math.sin(clock * 18) * (.02 * hum + .03 * shake) * calm;
      for (const { rib, k } of ribList) { const s = 1 + Math.sin(clock * 6 - k * .7) * .015 * hum * calm + quiver; rib.scale.set(1, s, s); }
      const swell = 1 + (Math.sin(clock * .7) * .012 * calm + breath * .04);
      walls.scale.set(1, swell + quiver, swell + quiver);
      sparks.material.opacity = .72 + Math.sin(clock * 1.3) * .2 + hum * .1;
      outside.flow(dt * calm);
    },
    reset() { reaction.reset(); hum = humWant = breath = shake = 0; },
  };
}

/** A pool of water on the belly floor with a fleshy rim; bubbles rise now and then. Tap: bubbles and a splash. */
export function createBellyPool({ THREE, scene, sound = () => {}, bubbles, splash }, { x, z, rx = 1.5, rz = 1.1 }) {
  const root = addGroup(THREE, scene, 'Pool', x, 0, z);
  const rim = Array.from({ length: 37 }, (_, k) => { const a = k / 36 * TAU, r = 1 + .05 * Math.sin(a * 5); return [Math.cos(a) * rx * r, .1, Math.sin(a) * rz * r]; });
  addPainted(THREE, root, 'Pool rim', [{ geometry: strandGeometry(THREE, rim, rim.map((_, k) => .24 + .04 * Math.sin(k / 36 * TAU * 7)), { sides: 10 }), color: 0xf0a8be, low: 0x9a5884 }, { geometry: new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), color: 0x1f5468, at: [0, .05, 0], size: [rx, 1, rz] }]);
  const ripples = createSeaMaterial(THREE, { color: 0x7ad0dc, emissive: 0x1c5260, span: 3, size: 1.6, vertexColors: false });
  Object.assign(ripples.material, { transparent: true, opacity: .6 });
  const water = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), ripples.material);
  water.position.y = .24; water.scale.set(rx, 1, rz);
  water.name = 'Pool water';
  root.add(water);
  const hit = createHitBox(THREE, root, { radius: 1.2, y: .3, name: 'pool hit area' });
  hit.scale.set(rx / 1.2, .6, rz / 1.2);
  const at = new THREE.Vector3();
  let wait = 1.5, clock = 0;
  return {
    id: 'pool', object: root, hit,
    onTap() { sound('splash'); bubbles.emit(root.localToWorld(at.set(0, .24, 0)), { amount: 10, speed: 1.2, spread: .6, size: .09 }); splash.emit(root.localToWorld(at.set(0, .24, 0)), { amount: 14, speed: 2.4, spread: .7, size: .08 }); },
    update(dt) {
      clock += dt;
      wait -= dt;
      if (wait <= 0) { wait = 2 + (clock * 7.3) % 2; bubbles.emit(root.localToWorld(at.set(Math.sin(clock) * .6, .24, Math.cos(clock * 1.3) * .4)), { amount: 2, speed: .8, spread: .1, size: .06 }); }
      water.position.y = .24 + Math.sin(clock * 1.4) * .01;
      ripples.flow(dt * 2);
    },
    reset() { wait = 1.5; clock = 0; },
  };
}

/**
 * Little fish swimming round and round in the pool (just under the water). Tap: they
 * swim faster in a tight ring and leap out of the water one after another.
 */
export function createLittleFish({ THREE, scene, sound = () => {}, reducedMotion }, { x, z, radius = .9, count = 6 }) {
  const root = addGroup(THREE, scene, 'Little fish', x, 0, z);
  const colors = [0xf28a3a, 0xf2d03a, 0x5ab8f0, 0xf26a8a, 0x8ae06a, 0xb69cff];
  const fish = Array.from({ length: count }, (_, k) => {
    const pivot = addGroup(THREE, root, 'Fish pivot');
    const body = addGroup(THREE, pivot, 'Fish', radius, .16, 0);
    const c = colors[k % colors.length], fin = colors[(k + 2) % colors.length];
    addPainted(THREE, body, 'Fish shape', [{ geometry: strandGeometry(THREE, [[0, .005, .2], [0, .01, .15], [0, .01, .05], [0, .005, -.07], [0, 0, -.17]], [.012, .06, .09, .065, .018], { sides: 9, flat: .62 }), color: c, low: 0xfff2dc },
      ...[-1, 1].map(s => ({ geometry: leafGeometry(THREE, .16, .09), color: fin, at: [0, 0, -.15], turn: [-Math.PI / 2 + s * .6, 0, 0] })), { geometry: leafGeometry(THREE, .1, .09), color: fin, at: [0, .07, .04], turn: [-.7, 0, 0] },
      ...[-1, 1].map(s => ({ geometry: leafGeometry(THREE, .09, .05), color: fin, at: [s * .045, -.01, .06], turn: [-2, 0, s * 1.2] })),
      ...[-1, 1].flatMap(s => [{ geometry: new THREE.IcosahedronGeometry(.024, 1), color: 0xffffff, at: [s * .05, .03, .13] }, { geometry: new THREE.IcosahedronGeometry(.014, 1), color: 0x1e1e28, at: [s * .067, .032, .138] }])], { double: true });
    return { pivot, body, k };
  });
  const hit = createHitBox(THREE, root, { radius: 1.2, y: .3, name: 'fish hit area' });
  let angle = 0, speed = 0, want = 0, t0 = -1;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, 0, .85); t0 = t; }, rest() { want = 0; t0 = -1; } });
  return {
    id: 'fish', object: root, hit,
    onTap() { reaction.trigger(); sound('fish'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      speed = ease(speed, want, dt, 4, 1.5);
      angle += dt * (.6 + speed * 1.4) * calm;
      for (const { pivot, body, k } of fish) {
        pivot.rotation.y = angle + k / count * TAU;
        body.position.x = radius * (1 - .3 * speed);
        const leap = t0 >= 0 ? hold(t0 * 2.4, .2 + k * .3, .5 + k * .3, .15) : 0;
        body.position.y = .16 + leap * .6;
        body.rotation.z = Math.sin(angle * 4 + k) * .1;
        body.rotation.x = -leap * .6;
      }
    },
    reset() { reaction.reset(); speed = want = 0; t0 = -1; },
  };
}

/**
 * Geppetto's things in the belly (one mesh): a table of ship's planks, a crate to sit on,
 * barrels and crates from the swallowed boat, rope, a fishing net, a sailcloth blanket with
 * a pillow, bread on a plate, a tin cup, his little book and a boy carved from driftwood.
 */
export function createGeppettoCamp({ THREE, scene }, { table, seat, crates }) {
  const wood = 0xb8804e, dark = 0x6a4a2c, pale = 0xd8a870, rope = 0xdcc088, box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const at = (x, z, yaw, [dx, y, dz]) => [x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, y, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz];
  const crate = (x, z, w, h, d, yaw) => [
    { geometry: box(w * .94, h * .96, d * .94), color: 0x8a5c36, low: 0x5c3c26, at: [x, h / 2, z], turn: [0, yaw, 0] },
    ...[0, 1, 2].flatMap(k => [1, -1].flatMap(s => [{ geometry: box(w, h * .28, .03), color: k % 2 ? wood : pale, low: wood, at: at(x, z, yaw, [0, h * (.18 + k * .32), s * d * .48]), turn: [0, yaw, 0] }, { geometry: box(.03, h * .28, d * .96), color: k % 2 ? wood : pale, low: wood, at: at(x, z, yaw, [s * w * .48, h * (.18 + k * .32), 0]), turn: [0, yaw, 0] }])),
    ...[0, 1, 2].map(k => ({ geometry: box(w * 1.02, .03, d * .3), color: k % 2 ? wood : pale, at: at(x, z, yaw, [0, h, d * (k - 1) * .335]), turn: [0, yaw, 0] })),
    ...[-1, 1].flatMap(s => [-1, 1].map(t => ({ geometry: box(.06, h, .06), color: dark, at: at(x, z, yaw, [s * w * .47, h / 2, t * d * .47]), turn: [0, yaw, 0] }))),
  ];
  const barrel = (x, z, h) => [{ geometry: turnedGeometry(THREE, [[0, 0], [.27, 0], [.33, h * .3], [.345, h * .5], [.33, h * .7], [.27, h], [.25, h], [.25, h - .04], [0, h - .04]], 16), color: pale, low: 0x7c5234, at: [x, 0, z] }, ...[.14, .36, .64, .86].map(k => ({ geometry: new THREE.TorusGeometry(.275 + .072 * Math.sin(Math.PI * k), .018, 5, 20).rotateX(Math.PI / 2), color: 0x6c7080, at: [x, h * k, z] }))];
  const coil = (x, z) => ({ geometry: strandGeometry(THREE, Array.from({ length: 52 }, (_, k) => { const a = k * .5, r = .32 - k * .002; return [x + Math.sin(a) * r, .05 + k * .0052, z + Math.cos(a) * r]; }), Array(52).fill(.045), { sides: 5 }), color: rope, low: 0xa08050 });
  const netAt = (u, v) => [4.3 + (u - .5) * 1.7 + Math.sin(v * 4) * .1, .07 + .1 * Math.sin(u * 7 + v * 5) ** 2 + .22 * Math.exp(-((u - .5) ** 2 + (v - .5) ** 2) * 14), -2.1 + (v - .5) * 1.2 + Math.sin(u * 5) * .1];
  const blanket = new THREE.PlaneGeometry(1.5, .95, 14, 9).rotateX(-Math.PI / 2), bp = blanket.attributes.position;
  for (let i = 0; i < bp.count; i++) bp.setY(i, .09 + .04 * Math.sin(bp.getX(i) * 6 + bp.getZ(i) * 3) + .03 * Math.sin(bp.getZ(i) * 9) - .06 * smooth((Math.abs(bp.getX(i)) - .6) / .15));
  blanket.computeVertexNormals();
  const T = table, doll = at(T.x, T.z, 0, [.33, .61, -.16]);
  return addPainted(THREE, scene, "Geppetto's camp", [
    ...[-1, 0, 1].map(k => ({ geometry: box(.95 + (k === 0 ? .06 : 0), .05, .19), color: k ? wood : pale, low: dark, at: [T.x + k * .01, .585, T.z + k * .2] })), ...[-1, 1].map(s => ({ geometry: box(.06, .05, .6), color: dark, at: [T.x + s * .36, .535, T.z] })),
    ...[-1, 1].flatMap(s => [-1, 1].map(t => ({ geometry: new THREE.CylinderGeometry(.035, .028, .56, 7), color: wood, low: dark, at: [T.x + s * .37, .28, T.z + t * .22], turn: [t * -.06, 0, s * .06] }))),
    { geometry: turnedGeometry(THREE, [[0, .612], [.09, .612], [.15, .635], [.145, .64], [.085, .622], [0, .622]], 16), color: 0xfff6e8, at: [T.x + .2, 0, T.z + .14] }, { geometry: lobeGeometry(THREE, 4, 2), color: 0xe8b070, low: 0x9c6434, at: [T.x + .2, .66, T.z + .14], size: [.09, .05, .06] },
    { geometry: turnedGeometry(THREE, [[0, .61], [.045, .61], [.052, .71], [.046, .71], [.04, .625], [0, .625]], 12), color: 0xc8ccd8, low: 0x80849a, at: [T.x - .32, 0, T.z + .14] }, { geometry: new THREE.TorusGeometry(.028, .007, 5, 10), color: 0xb0b4c2, at: [T.x - .38, .66, T.z + .14] },
    { geometry: box(.2, .035, .15), color: 0xb04a4a, at: [T.x - .02, .63, T.z + .19], turn: [0, .3, 0] }, { geometry: box(.185, .02, .14), color: 0xfff2dc, at: [T.x - .02, .655, T.z + .19], turn: [0, .3, 0] },
    { geometry: new THREE.CapsuleGeometry(.03, .07, 3, 8), color: 0xe8c48e, at: [doll[0], doll[1] + .09, doll[2]] }, { geometry: new THREE.IcosahedronGeometry(.035, 2), color: 0xf0d09c, at: [doll[0], doll[1] + .19, doll[2]] }, { geometry: new THREE.ConeGeometry(.007, .05, 5).rotateX(Math.PI / 2), color: 0xe8c48e, at: [doll[0], doll[1] + .19, doll[2] + .05] }, // the boy he misses
    ...[-1, 1].flatMap(s => [{ geometry: new THREE.CapsuleGeometry(.01, .07, 2, 5), color: 0xe8c48e, at: [doll[0] + s * .04, doll[1] + .1, doll[2]], turn: [0, 0, s * .4] }, { geometry: new THREE.CapsuleGeometry(.012, .05, 2, 5), color: 0xe8c48e, at: [doll[0] + s * .016, doll[1] + .02, doll[2]] }]),
    ...crate(seat.x, seat.z, .55, .48, .42, seat.yaw ?? 0), ...crates.flatMap(([x, z, s]) => crate(x, z, s, s, s, x)), ...barrel(-5.5, -2.9, .85), ...barrel(-4.9, -3.6, .8), ...barrel(5.7, -1.5, .75),
    coil(-2, -3.5), { geometry: blanket, color: 0xfff0d4, low: 0xb89c80, at: [-2.5, 0, -2.75], turn: [0, .3, 0] }, { geometry: lobeGeometry(THREE, 2, 2), color: 0xa8c0dc, low: 0x6c80a8, at: [-3, .2, -2.55], size: [.2, .11, .3], turn: [0, .3, 0] },
    ...Array.from({ length: 9 }, (_, k) => ({ geometry: strandGeometry(THREE, Array.from({ length: 9 }, (_, i) => netAt(i / 8, k / 8)), Array(9).fill(.013), { sides: 3 }), color: 0xc8c890 })), ...Array.from({ length: 12 }, (_, k) => ({ geometry: strandGeometry(THREE, Array.from({ length: 7 }, (_, i) => netAt(k / 11, i / 6)), Array(7).fill(.013), { sides: 3 }), color: 0xc8c890 })),
    ...[[.05, .1], [.3, .95], [.7, .05], [.95, .8]].map(([u, v], k) => ({ geometry: new THREE.IcosahedronGeometry(.075, 1), color: k % 2 ? 0xffd166 : 0xf0705a, at: netAt(u, v) })),
  ], { double: true });
}
