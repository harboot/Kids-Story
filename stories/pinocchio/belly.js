import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { createOutline } from './rooms.js';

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
// A shape built in the xy plane (angle a from +x) turned to face along x: angle a maps to θ = π - a.
const facingX = geometry => geometry.rotateY(Math.PI / 2);

/**
 * The belly room: the arch wall with soft bumps, the mouth end with lips and a glimpse
 * of the night sea, the stomach end, the fleshy floor, and the ribs (a tap target:
 * they quiver as the whale hums "mmm"). `breathe(k)` swells the walls a little.
 */
export function createBellyRoom({ THREE, scene, kit, sound = () => {}, reducedMotion }, { seed = 21 } = {}) {
  const { mesh, matte } = kit;
  const { radius: R, length: LEN, from, to } = BELLY;
  const random = seededRandom(seed);
  const root = addGroup(THREE, scene, 'Whale belly');
  const walls = addGroup(THREE, root, 'Belly walls');
  const flesh = new THREE.MeshLambertMaterial({ color: 0xd88aa8, flatShading: true, side: THREE.DoubleSide });
  const deep = matte(0xb8648a), soft = matte(0xe8a0b8);
  // The arch: an open cylinder along x covering FROM..TO.
  const arch = new THREE.Mesh(new THREE.CylinderGeometry(R, R, LEN, 28, 6, true, from, to - from).rotateZ(Math.PI / 2), flesh);
  // CylinderGeometry's angle θ' puts a vertex at (r sin θ', y, r cos θ'); after rotateZ(π/2)
  // that is (-y, r sin θ', r cos θ'), so θ' is exactly our θ.
  arch.name = 'Belly wall';
  walls.add(arch);
  // Soft bumps and folds on the wall (batched).
  const bumps = addGroup(THREE, walls, 'Belly folds');
  for (let k = 0; k < 46; k++) {
    const θ = from + .1 + random() * (to - from - .3), x = -LEN / 2 + .6 + random() * (LEN - 1.2), s = .4 + random() * .7;
    const [px, py, pz] = point(x, θ, R - .05);
    const bump = mesh(kit.round, k % 3 ? deep : soft, px, py, pz, s * 1.4, s, s * .5, bumps);
    bump.lookAt(px, 0, 0);
  }
  // The stomach end (right): a disc of the same flesh with folds.
  const stomach = new THREE.Mesh(facingX(new THREE.CircleGeometry(R, 28, Math.PI - to, to - from + .05)), flesh);
  stomach.position.x = LEN / 2;
  stomach.name = 'Stomach wall';
  walls.add(stomach);
  for (let k = 0; k < 7; k++) { const a = Math.PI / 2 + (k - 3) * .3; mesh(kit.round, deep, LEN / 2 - .1, 2.3 + Math.sin(a) * 1.4, -1.2 + Math.cos(a) * 1.4 - .6, .3, 1.2, .5, walls).rotation.x = (k - 3) * .3; }
  // The mouth end (left): a ring of lip round an open throat to the night sea.
  const lip = new THREE.Mesh(facingX(new THREE.RingGeometry(BELLY.mouth, R, 28, 1, Math.PI - to, to - from + .05)), flesh);
  lip.position.x = -LEN / 2;
  lip.name = 'Mouth';
  walls.add(lip);
  const lipRoll = matte(0xe87a98);
  for (let k = 0; k <= 16; k++) { const θ = from + (to - from) * k / 16; const [, py, pz] = point(0, θ, BELLY.mouth); mesh(kit.round, lipRoll, -LEN / 2 - .05, py, pz, .3, .38, .38, walls); }
  for (let k = 0; k < 9; k++) { const θ = from + .3 + k * .22; const [, py, pz] = point(0, θ, BELLY.mouth + .1); if (py < .3) continue; mesh(new THREE.ConeGeometry(.12, .45, 4), matte(0xf6f0e6), -LEN / 2 - .1, py - .2, pz, 1, 1, 1, walls).rotation.x = Math.PI - θ + Math.PI / 2; } // baleen-like plates
  // The fleshy floor, with a soft rolled front edge.
  const floor = mesh(new THREE.PlaneGeometry(LEN, R + BELLY.floorFront, 14, 10).rotateX(-Math.PI / 2), matte(0xc8789a), 0, 0, (BELLY.floorFront - R) / 2, 1, 1, 1, root);
  floor.name = 'Belly floor';
  const fp = floor.geometry.attributes.position;
  for (let i = 0; i < fp.count; i++) fp.setY(i, Math.sin(fp.getX(i) * 1.3) * Math.sin(fp.getZ(i) * 1.1) * .05);
  floor.geometry.computeVertexNormals();
  mesh(new THREE.CylinderGeometry(.18, .18, LEN, 8).rotateZ(Math.PI / 2), soft, 0, .02, BELLY.floorFront, 1, 1, 1, root);
  for (let k = 0; k < 14; k++) mesh(kit.round, deep, -6 + random() * 12, .02, -4 + random() * 7.5, .4 + random() * .4, .06, .3 + random() * .3, root).rotation.y = random() * TAU;
  batchStaticMeshes(THREE, bumps);
  // The ribs: pale arches inside the wall, with their front ends drawn as lines.
  const ribs = addGroup(THREE, root, 'Ribs');
  const ribMaterial = matte(0xf8e4e8);
  const ribGeometry = facingX(new THREE.TorusGeometry(R - .2, .16, 5, 26, to - from - .1).rotateZ(Math.PI - to + .05));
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
    },
    reset() { reaction.reset(); hum = humWant = breath = shake = 0; },
  };
}

/** A pool of water on the belly floor with a fleshy rim; bubbles rise now and then. Tap: bubbles and a splash. */
export function createBellyPool({ THREE, scene, kit, sound = () => {}, bubbles, splash }, { x, z, rx = 1.5, rz = 1.1 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Pool', x, 0, z);
  for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; mesh(kit.round, matte(k % 2 ? 0xd88aa8 : 0xc8789a), Math.cos(a) * rx, .12, Math.sin(a) * rz, .35, .2, .3, root).rotation.y = -a; }
  const water = mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x5ab0c0, emissive: 0x1a4a5a, transparent: true, opacity: .62, flatShading: true }), 0, .24, 0, rx, 1, rz, root);
  water.name = 'Pool water';
  mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), matte(0x2a5a6a), 0, .03, 0, rx, 1, rz, root);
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
    },
    reset() { wait = 1.5; clock = 0; },
  };
}

/**
 * Little fish swimming round and round in the pool (just under the water). Tap: they
 * swim faster in a tight ring and leap out of the water one after another.
 */
export function createLittleFish({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, radius = .9, count = 6 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Little fish', x, 0, z);
  const colors = [0xf28a3a, 0xf2d03a, 0x5ab8f0, 0xf26a8a, 0x8ae06a, 0xb69cff];
  const fish = Array.from({ length: count }, (_, k) => {
    const pivot = addGroup(THREE, root, 'Fish pivot');
    const body = addGroup(THREE, pivot, 'Fish', radius, .16, 0);
    mesh(kit.round, matte(colors[k % colors.length]), 0, 0, 0, .08, .1, .2, body);
    mesh(new THREE.ConeGeometry(.08, .14, 4).rotateX(-Math.PI / 2), matte(colors[(k + 2) % colors.length]), 0, 0, -.22, 1, 1, .4, body).rotation.z = Math.PI / 4;
    for (const s of [-1, 1]) mesh(kit.round, matte(0x1e1e1e), s * .06, .03, .12, .02, .02, .02, body);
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
 * Geppetto's things in the belly (batched): his little table, a crate to sit on,
 * barrels and crates from the swallowed boat, a coil of rope, a fishing net, a
 * blanket of sailcloth, a plate with a crust of bread and a tin cup.
 */
export function createGeppettoCamp({ THREE, scene, kit }, { table, seat, crates }) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, scene, "Geppetto's camp");
  const wood = matte(0x9a6a40), dark = matte(0x6a4a2c), cloth = matte(0xe8dcc0), tin = matte(0xa8a8b0);
  mesh(kit.box, wood, table.x, .58, table.z, .9, .06, .6, group);
  for (const [lx, lz] of [[-.38, -.24], [.38, -.24], [-.38, .24], [.38, .24]]) mesh(kit.box, dark, table.x + lx, .28, table.z + lz, .06, .56, .06, group);
  mesh(new THREE.CylinderGeometry(.14, .12, .03, 10), matte(0xf6f0e6), table.x + .25, .62, table.z + .1, 1, 1, 1, group);
  mesh(kit.round, matte(0xd8a060), table.x + .25, .66, table.z + .1, .08, .04, .05, group);
  mesh(new THREE.CylinderGeometry(.05, .045, .1, 8), tin, table.x - .28, .66, table.z + .12, 1, 1, 1, group);
  mesh(kit.box, wood, seat.x, .25, seat.z, .55, .5, .45, group);
  for (const [cx, cz, s] of crates) mesh(kit.box, wood, cx, s / 2, cz, s, s, s, group).rotation.y = cx;
  for (const [bx, bz] of [[-5.4, -3], [-4.8, -3.6]]) { mesh(new THREE.CylinderGeometry(.32, .32, .8, 10), wood, bx, .4, bz, 1, 1, 1, group); for (const y of [.15, .65]) mesh(new THREE.CylinderGeometry(.335, .335, .05, 10), dark, bx, y, bz, 1, 1, 1, group); }
  mesh(new THREE.TorusGeometry(.3, .07, 5, 12).rotateX(Math.PI / 2), matte(0xc8a870), -2, .07, -3.4, 1, 1, 1, group);
  mesh(new THREE.TorusGeometry(.2, .07, 5, 12).rotateX(Math.PI / 2), matte(0xc8a870), -2, .19, -3.4, 1, 1, 1, group);
  mesh(kit.box, cloth, -2.4, .06, -2.3, 1.3, .1, .8, group).rotation.y = .3; // a sailcloth blanket
  mesh(kit.box, matte(0x9aa070), 4.2, .03, -2.8, 1.4, .05, 1, group).rotation.y = -.4; // a fishing net
  batchStaticMeshes(THREE, group);
  return group;
}
