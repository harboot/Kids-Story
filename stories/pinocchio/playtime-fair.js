import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { createVillager } from './folk.js';

// More of Playtime Island (scene 6): a wooden bridge with lights out to the Ferris
// wheel islet (children walking across), a bouncy castle, a see-saw, children dancing
// round a candy maypole, balloon bunches on the light poles and bunting. All original.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 4, speed = 1.5) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const glow = (THREE, color, intensity = .9) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: intensity, flatShading: true });
const LIGHTS = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];
const calmOf = reducedMotion => (reducedMotion?.() ? .4 : 1);
// Turns a yaw toward a target yaw by at most `speed` rad/s (no snapping round).
const turnToward = (yaw, target, dt, speed = 2.4) => {
  const d = Math.atan2(Math.sin(target - yaw), Math.cos(target - yaw));
  return yaw + Math.max(-dt * speed, Math.min(dt * speed, d));
};
// A villager sitting down: hips and knees bent (after the villager's own update).
const sitPose = turn => { for (const side of ['left', 'right']) { turn(`${side}Hip`, -1.45); turn(`${side}Knee`, 1.4); } };

/**
 * A humped wooden bridge from (x0, z0) to (x1, z1): planks, rails with little lights,
 * piles in the water and a lit arch at each end. Children walk across and back.
 * Returns { root, deck(u) -> height, walkers, update, reset }.
 */
export function createFairBridge(ctx, { from: [x0, z0], to: [x1, z1], y0 = .1, y1 = .25, rise = 1.3, width = 1.7, walkers = [] }) {
  const { THREE, scene, kit, reducedMotion } = ctx;
  const { mesh, matte } = kit;
  const length = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0);
  const root = addGroup(THREE, scene, 'Bridge to the Ferris wheel', x0, 0, z0, yaw);
  const deck = u => y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * rise;
  const deckGroup = addGroup(THREE, root, 'Bridge deck');
  const plank = [0xa87a4a, 0x8a6a4a, 0xb88a5a].map(matte), rail = matte(0xf6ecd8), pile = matte(0x6a4a34), bulbs = LIGHTS.map(c => glow(THREE, c, .9));
  const count = Math.round(length / .34);
  for (let k = 0; k < count; k++) {
    const u = (k + .5) / count, slope = Math.atan2(deck(Math.min(1, u + .01)) - deck(Math.max(0, u - .01)), length * .02);
    mesh(kit.box, plank[k % 3], 0, deck(u), u * length, width, .1, length / count - .03, deckGroup).rotation.x = -slope;
  }
  const posts = 9;
  for (const s of [-1, 1]) {
    for (let k = 0; k <= posts; k++) {
      const u = k / posts;
      mesh(new THREE.CylinderGeometry(.05, .06, .9, 5), rail, s * (width / 2 - .05), deck(u) + .45, u * length, 1, 1, 1, deckGroup);
      mesh(new THREE.IcosahedronGeometry(.09, 0), bulbs[(k + (s > 0 ? 2 : 0)) % bulbs.length], s * (width / 2 - .05), deck(u) + .95, u * length, 1, 1, 1, deckGroup);
      if (k < posts) { // the hand rail between two posts
        const a = deck(u), b = deck((k + 1) / posts), dz = length / posts;
        mesh(kit.box, rail, s * (width / 2 - .05), (a + b) / 2 + .86, (u + .5 / posts) * length, .07, .07, Math.hypot(dz, b - a) + .02, deckGroup).rotation.x = -Math.atan2(b - a, dz);
      }
    }
    for (const u of [.25, .5, .75]) mesh(new THREE.CylinderGeometry(.12, .14, deck(u) + 1.2, 6), pile, s * (width / 2 - .1), (deck(u) - 1.2) / 2, u * length, 1, 1, 1, deckGroup);
  }
  // A lit arch at each end, with a striped top.
  for (const u of [0, 1]) {
    const arch = addGroup(THREE, root, 'Bridge arch', 0, deck(u), u * length);
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.08, .1, 2.6, 6), rail, s * (width / 2 + .1), 1.3, 0, 1, 1, 1, arch);
    mesh(new THREE.TorusGeometry(width / 2 + .1, .09, 5, 14, Math.PI), glow(THREE, 0xff6b8a, .7), 0, 2.6, 0, 1, 1, 1, arch);
    for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI; mesh(new THREE.IcosahedronGeometry(.1, 0), bulbs[k % bulbs.length], Math.cos(a) * (width / 2 + .1), 2.6 + Math.sin(a) * (width / 2 + .1), 0, 1, 1, 1, arch); }
  }
  batchStaticMeshes(THREE, root);

  // Children walking across and back (slowing down and turning round at each end).
  const people = walkers.map(({ kind, id, side, phase }) => {
    const villager = createVillager({ ...ctx, scene: root }, kind, { id, x: side, z: 0 });
    return { villager, side, phase, yaw: 0, kind };
  });
  const span = .06; // stay off the arches
  return {
    root, deck, length,
    walkers: people.map(({ villager }) => villager),
    update(dt) {
      const calm = calmOf(reducedMotion);
      for (const person of people) {
        person.phase += dt * .045 * calm;
        const u = span + (1 - span * 2) * (1 - Math.cos(person.phase * TAU)) / 2;
        const going = Math.sin(person.phase * TAU) >= 0;
        person.yaw = turnToward(person.yaw, going ? 0 : Math.PI, dt);
        person.villager.root.position.set(person.side, deck(u), u * length);
        person.villager.root.rotation.y = person.yaw;
        person.villager.update(dt);
      }
    },
    reset() { people.forEach((person, i) => { person.phase = walkers[i].phase; person.yaw = 0; person.villager.reset(); }); },
  };
}

/**
 * A bouncy castle: a soft, striped castle with four round towers. Two children bounce
 * inside. Tap: everyone bounces high and the castle squashes ("boing!").
 */
export function createBouncyCastle(ctx, { id = 'castle', x, z, yaw = 0, kids = [] }) {
  const { THREE, scene, kit, sound = () => {}, reducedMotion } = ctx;
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Bouncy castle', x, 0, z, yaw);
  const body = addGroup(THREE, root, 'Bouncy castle body');
  const colors = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff].map(matte), white = matte(0xfff6ec);
  const W = 1.3, wall = .8;
  mesh(kit.box, colors[2], 0, .2, 0, W * 2, .4, W * 2, body); // the soft floor
  for (const [sx, sz, w, d] of [[0, -W, W * 2, .3], [-W, 0, .3, W * 2], [W, 0, .3, W * 2]]) mesh(kit.box, colors[0], sx, .4 + wall / 2, sz, w, wall, d, body);
  for (let k = 0; k < 5; k++) mesh(kit.round, white, -W + .1 + k * (W * 2 - .2) / 4, .4 + wall + .04, -W, .2, .14, .2, body); // a soft rim
  mesh(kit.box, colors[1], 0, .4 + wall * .35, W, W * 2, wall * .7, .25, body); // a low front step
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    mesh(new THREE.CylinderGeometry(.32, .36, 2, 10), colors[sx * sz > 0 ? 3 : 1], sx * W, 1, sz * W, 1, 1, 1, body);
    mesh(new THREE.ConeGeometry(.4, .6, 10), colors[0], sx * W, 2.3, sz * W, 1, 1, 1, body);
    mesh(new THREE.IcosahedronGeometry(.09, 0), glow(THREE, 0xffd166, .8), sx * W, 2.65, sz * W, 1, 1, 1, body);
  }
  const flag = addGroup(THREE, body, 'Castle flag', 0, .4 + wall, -W);
  mesh(new THREE.CylinderGeometry(.03, .03, 1.4, 5), white, 0, .7, 0, 1, 1, 1, flag);
  mesh(new THREE.ConeGeometry(.18, .5, 3).rotateZ(-Math.PI / 2), colors[1], .25, 1.25, 0, 1, .6, 1, flag);
  const hit = createHitBox(THREE, root, { radius: 1.5, y: 1.1, name: `${id} hit area` });
  const bouncers = kids.map(({ kind, id: kidId, x: kx, z: kz, yaw: ky = 0 }, i) => ({ villager: createVillager({ ...ctx, scene: root }, kind, { id: kidId, x: kx, z: kz, yaw: ky }), phase: i * 1.7 }));
  let clock = 0, big = 0, bigWant = 0, squash = 0;
  const reaction = createTapReaction({ duration: 2.6, apply(t) { bigWant = hold(t, 0, .8); }, rest() { bigWant = 0; } });
  return {
    id, root, object: root, hit,
    onTap() { reaction.trigger(); sound('boing'); for (const { villager } of bouncers) villager.onTap(); },
    update(dt) {
      reaction.update(dt);
      const calm = calmOf(reducedMotion);
      clock += dt;
      big = ease(big, bigWant, dt);
      for (const { villager, phase } of bouncers) {
        villager.update(dt);
        villager.root.position.y = .4 + Math.abs(Math.sin(clock * 3 + phase)) * (.12 + big * .5) * calm;
      }
      squash = Math.abs(Math.sin(clock * 3)) * (.015 + big * .05) * calm;
      body.scale.set(1 + squash * .5, 1 - squash, 1 + squash * .5);
    },
    reset() { reaction.reset(); clock = big = bigWant = squash = 0; body.scale.set(1, 1, 1); for (const { villager } of bouncers) villager.reset(); },
  };
}

/**
 * A see-saw with two children sitting on it, going up and down. Tap: higher swings
 * and a "hooray!" from both.
 */
export function createSeesaw(ctx, { id = 'seesaw', x, z, yaw = 0, kids = [] }) {
  const { THREE, scene, kit, sound = () => {}, reducedMotion } = ctx;
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'See-saw', x, 0, z, yaw);
  const red = matte(0xe8404a), yellow = matte(0xffd166), blue = matte(0x3a7ac0);
  mesh(new THREE.CylinderGeometry(.18, .32, .7, 4), red, 0, .35, 0, 1, 1, 1, root).rotation.y = Math.PI / 4;
  const plank = addGroup(THREE, root, 'See-saw plank', 0, .72, 0);
  mesh(kit.box, yellow, 0, 0, 0, 3.2, .1, .36, plank);
  for (const s of [-1, 1]) {
    mesh(kit.box, blue, s * 1.25, .06, 0, .4, .06, .4, plank); // seats
    mesh(new THREE.CylinderGeometry(.03, .03, .5, 5), red, s * 1.02, .3, 0, 1, 1, 1, plank); // handles
    mesh(kit.box, red, s * 1.02, .52, 0, .06, .06, .34, plank);
  }
  const hit = createHitBox(THREE, root, { radius: 1.7, y: .9, name: `${id} hit area` });
  const riders = kids.map(({ kind, id: kidId }, i) => {
    const s = i ? 1 : -1;
    const villager = createVillager({ ...ctx, scene: plank }, kind, { id: kidId, x: s * 1.25, z: 0, yaw: -s * Math.PI / 2 });
    plank.updateWorldMatrix(true, true);
    const hipY = plank.worldToLocal(villager.character.joints.get('hips').getWorldPosition(new THREE.Vector3())).y;
    villager.root.position.y = .14 - hipY; // the bottom on the seat
    return { villager, turn: createRigRotator(villager.character), y: villager.root.position.y };
  });
  let phase = 0, amp = 0, ampWant = 0;
  const reaction = createTapReaction({ duration: 2.6, apply(t) { ampWant = hold(t, 0, .85); }, rest() { ampWant = 0; } });
  return {
    id, root, object: root, hit,
    onTap() { reaction.trigger(); sound('hooray'); for (const { villager } of riders) villager.onTap(); },
    update(dt) {
      reaction.update(dt);
      const calm = calmOf(reducedMotion);
      phase += dt * 1.6;
      amp = ease(amp, ampWant, dt);
      plank.rotation.z = Math.sin(phase) * (.18 + amp * .14) * calm;
      for (const { villager, turn, y } of riders) { villager.update(dt); villager.root.position.y = y; sitPose(turn); turn('leftShoulder', -.7); turn('rightShoulder', -.7); }
    },
    reset() { reaction.reset(); phase = amp = ampWant = 0; plank.rotation.z = 0; for (const { villager } of riders) villager.reset(); },
  };
}

/**
 * A candy maypole with coloured ribbons; children hold the ribbons and skip round it.
 * Each child is its own tap target; a tap makes the ring skip faster for a while.
 * Returns { root, kids, update, reset } (the kids' taps already speed up the ring).
 */
export function createMaypoleRing(ctx, { x, z, radius = 1.15, kids = [] }) {
  const { THREE, scene, kit, reducedMotion } = ctx;
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Candy maypole', x, 0, z);
  const white = matte(0xfff6ec), stripes = matte(0xe8404a), top = 3.3;
  mesh(new THREE.CylinderGeometry(.08, .1, top, 8), white, 0, top / 2, 0, 1, 1, 1, root);
  for (let k = 0; k < 8; k++) mesh(new THREE.TorusGeometry(.095, .03, 3, 8), stripes, 0, .25 + k * .4, 0, 1, 1, 1, root).rotation.x = Math.PI / 2 + .3;
  mesh(new THREE.IcosahedronGeometry(.26, 1), glow(THREE, 0xffd166, .8), 0, top + .2, 0, 1, 1, 1, root);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; mesh(kit.round, matte(LIGHTS[k]), Math.sin(a) * .22, top - .05, Math.cos(a) * .22, .1, .14, .1, root); }
  const ring = addGroup(THREE, root, 'Maypole ring');
  const people = kids.map(({ kind, id }, i) => {
    const a = i / kids.length * TAU;
    const villager = createVillager({ ...ctx, scene: ring }, kind, { id, x: Math.sin(a) * radius, z: Math.cos(a) * radius, yaw: a - Math.PI / 2 });
    // A ribbon from the top of the pole to the child's raised hand.
    const hand = new THREE.Vector3(Math.sin(a) * (radius - .2), 1.55, Math.cos(a) * (radius - .2)), from = new THREE.Vector3(0, top - .1, 0);
    const ribbon = mesh(kit.box, matte(LIGHTS[i % LIGHTS.length]), 0, 0, 0, .05, .02, hand.distanceTo(from), ring);
    ribbon.position.copy(hand).add(from).multiplyScalar(.5);
    ribbon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), hand.clone().sub(from).normalize());
    return { villager, turn: createRigRotator(villager.character) };
  });
  let angle = 0, speed = 0, speedWant = 0, timer = 0;
  const kidTargets = people.map(({ villager }) => ({ ...villager, update() {}, reset() {}, onTap() { villager.onTap(); timer = 2.4; } }));
  return {
    root, kids: kidTargets,
    update(dt) {
      timer = Math.max(0, timer - dt);
      speedWant = timer > 0 ? 1 : 0;
      speed = ease(speed, speedWant, dt, 3, 1);
      angle += dt * (.35 + speed * .5) * calmOf(reducedMotion);
      ring.rotation.y = -angle;
      for (const { villager, turn } of people) { villager.update(dt); turn('rightShoulder', -2.3, 0, -.2); turn('rightElbow', -.2); }
    },
    reset() { angle = speed = speedWant = timer = 0; ring.rotation.y = 0; for (const { villager } of people) villager.reset(); },
  };
}

/** Bunches of balloons tied to the tops of the light poles, swaying a little. */
export function createBalloonBunches({ THREE, scene, kit, reducedMotion }, { spots, seed = 12 }) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Balloon bunches');
  const string = matte(0xf6ecd8), balloon = new THREE.IcosahedronGeometry(.26, 1);
  const bunches = spots.map(([bx, bz, by = 3.9], i) => {
    const bunch = addGroup(THREE, group, 'Balloon bunch', bx, by, bz);
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * TAU + random(), lean = .35 + random() * .2, len = .9 + random() * .5;
      const tip = new THREE.Vector3(Math.sin(a) * lean * len, len, Math.cos(a) * lean * len);
      mesh(balloon, matte(LIGHTS[(i + k) % LIGHTS.length]), tip.x, tip.y + .25, tip.z, 1, 1.2, 1, bunch);
      const cord = mesh(new THREE.CylinderGeometry(.008, .008, tip.length(), 3), string, tip.x / 2, tip.y / 2, tip.z / 2, 1, 1, 1, bunch);
      cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().normalize());
    }
    return { bunch, phase: random() * TAU };
  });
  let clock = 0;
  return {
    root: group,
    update(dt) {
      clock += dt;
      const calm = calmOf(reducedMotion);
      for (const { bunch, phase } of bunches) { bunch.rotation.z = Math.sin(clock * .9 + phase) * .08 * calm; bunch.rotation.x = Math.sin(clock * .7 + phase * 1.3) * .06 * calm; }
    },
    reset() { clock = 0; },
  };
}

/** Strings of little triangle flags (bunting) between neighbouring poles, under the lights. */
export function createBunting({ THREE, scene, kit }, { poles, y = 2.7, sag = .55 }) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, scene, 'Bunting');
  const flags = LIGHTS.map(c => new THREE.MeshLambertMaterial({ color: c, flatShading: true, side: THREE.DoubleSide }));
  const flag = new THREE.ConeGeometry(.16, .34, 3).rotateX(Math.PI).translate(0, -.17, 0);
  for (let i = 0; i < poles.length; i++) {
    const [ax, az] = poles[i], [bx, bz] = poles[(i + 1) % poles.length];
    const count = Math.round(Math.hypot(bx - ax, bz - az) / .45), yaw = Math.atan2(bx - ax, bz - az);
    for (let k = 1; k < count; k++) {
      const t = k / count;
      mesh(flag, flags[(i + k) % flags.length], ax + (bx - ax) * t, y - Math.sin(Math.PI * t) * sag, az + (bz - az) * t, 1, 1, .25, group).rotation.y = yaw + Math.PI / 2;
    }
  }
  batchStaticMeshes(THREE, group);
  return group;
}
