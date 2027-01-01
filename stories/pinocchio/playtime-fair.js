import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { createVillager } from './folk.js';
import { addPainted, createHalo, strandGeometry, turnedGeometry } from './finish.js';

// More of Playtime Island (scene 6): a wooden bridge with lights out to the Ferris
// wheel islet (children walking across), a bouncy castle, a see-saw, children dancing
// round a candy maypole, balloon bunches on the light poles and bunting. All original.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 4, speed = 1.5) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const glow = (THREE, color, intensity = .9) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: intensity });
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
  const { THREE, scene, sound = () => {}, reducedMotion } = ctx;
  const root = addGroup(THREE, scene, 'Bouncy castle', x, 0, z, yaw);
  const body = addGroup(THREE, root, 'Bouncy castle body');
  const W = 1.3, wall = .8, tube = (x0, x1, y, pz, r, color, turned = 0) => ({ geometry: new THREE.CapsuleGeometry(r, x1 - x0 - r, 4, 12).rotateZ(Math.PI / 2), color, at: turned ? [pz, y, (x0 + x1) / 2] : [(x0 + x1) / 2, y, pz], turn: [0, turned, 0] });
  const tint = [0xff7a98, 0xffd166, 0x7bdff2, 0xb69cff];
  addPainted(THREE, body, 'Bouncy castle shape', [ // everything is made of fat, soft tubes of air
    ...Array.from({ length: 7 }, (_, k) => ({ ...tube(-W, W, .2, -W + .2 + k * .37, .2, k % 2 ? 0x7bdff2 : 0xa4ecfa) })),
    ...[.52, .84, 1.12].flatMap((y, k) => [tube(-W, W, y, -W, .2, tint[k % 2 ? 1 : 0]), tube(-W, W, y, -W, .2, tint[k % 2 ? 1 : 0], Math.PI / 2), tube(-W, W, y, W, .2, tint[k % 2 ? 1 : 0], Math.PI / 2)]),
    tube(-W, W, .5, W + .05, .19, 0xffd166), tube(-W, W, .2, W + .3, .2, 0xff7a98), // a step at the front
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([sx, sz]) => [
      ...[.3, .78, 1.26, 1.74].map((y, k) => ({ geometry: new THREE.SphereGeometry(.4, 14, 9), color: k % 2 ? 0xfff6ec : tint[sx * sz > 0 ? 3 : 1], low: k % 2 ? 0xe8d8e0 : sx * sz > 0 ? 0x8a6ad8 : 0xe0a040, at: [sx * W, y, sz * W], size: [1, .78, 1] })),
      { geometry: turnedGeometry(THREE, [[.46, 2], [.4, 2.16], [.2, 2.55], [0, 2.9]], 14), color: 0xff7a98, low: 0xc84068, at: [sx * W, 0, sz * W] }]),
  ], { double: true });
  const tips = addPainted(THREE, body, 'Castle lights', [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => ({ geometry: new THREE.IcosahedronGeometry(.1, 1), color: 0xffe08a, at: [sx * W, 2.95, sz * W] })), { lit: false });
  for (const sx of [-1, 1]) createHalo(THREE, tips, { color: 0xffc870, size: 1.1, opacity: .35, position: [sx * W, 2.95, W] });
  const flag = addGroup(THREE, body, 'Castle flag', 0, .4 + wall, -W);
  addPainted(THREE, flag, 'Castle flag cloth', [{ geometry: new THREE.CylinderGeometry(.03, .03, 1.4, 7), color: 0xfff6ec, at: [0, .7, 0] }, { geometry: strandGeometry(THREE, [[.02, 1.2, 0], [.25, 1.22, .05], [.55, 1.18, -.04], [.75, 1.2, 0]], [.17, .15, .08, .005], { sides: 6, flat: .15 }).rotateX(0), color: 0xffd166 }]);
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
        flag.rotation.y = Math.sin(clock * 1.6) * .3 * calm;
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
  const { THREE, scene, sound = () => {}, reducedMotion } = ctx;
  const root = addGroup(THREE, scene, 'See-saw', x, 0, z, yaw);
  addPainted(THREE, root, 'See-saw stand', [{ geometry: turnedGeometry(THREE, [[.5, 0], [.5, .08], [.32, .14], [.2, .5], [.16, .68], [0, .7]], 16), color: 0xf0506a, low: 0xa83050 }, { geometry: new THREE.CylinderGeometry(.09, .09, .56, 12).rotateX(Math.PI / 2), color: 0xffe08a, at: [0, .7, 0] }]);
  const plank = addGroup(THREE, root, 'See-saw plank', 0, .72, 0);
  addPainted(THREE, plank, 'See-saw board', [{ geometry: new THREE.BoxGeometry(3.3, .1, .36), color: 0xffd98a, low: 0xd89a40 }, ...[-1, 1].flatMap(s => [
    { geometry: new THREE.CapsuleGeometry(.1, .24, 4, 10).rotateX(Math.PI / 2), color: 0x5aa0e8, at: [s * 1.25, .05, 0], size: [2, .55, 1] },
    { geometry: strandGeometry(THREE, [[s * 1.02, .04, .15], [s * 1, .5, .17], [s * 1, .56, 0], [s * 1, .5, -.17], [s * 1.02, .04, -.15]], [.025, .025, .032, .025, .025], { sides: 6 }), color: 0xf0506a },
    { geometry: new THREE.SphereGeometry(.16, 10, 8), color: 0xff8aa4, at: [s * 1.64, 0, 0], size: [.5, .7, 1] }])]);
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
  const top = 3.3;
  addPainted(THREE, root, 'Maypole', [{ geometry: turnedGeometry(THREE, [[.34, 0], [.34, .1], [.2, .16], [.1, .3], [.08, top]], 14), color: 0xffffff, low: 0xf0c8d4 },
    { geometry: strandGeometry(THREE, Array.from({ length: 44 }, (_, i) => [Math.sin(i * .75) * .075, .3 + i * .068, Math.cos(i * .75) * .075]), Array(44).fill(.032), { sides: 5 }), color: 0xf0506a },
    ...LIGHTS.map((c, k) => ({ geometry: new THREE.SphereGeometry(.12, 9, 7), color: c, at: [Math.sin(k / 6 * TAU) * .2, top - .05, Math.cos(k / 6 * TAU) * .2] }))]);
  const crown = addPainted(THREE, root, 'Maypole star', [{ geometry: new THREE.IcosahedronGeometry(.24, 2), color: 0xfff0a8, low: 0xffc050, at: [0, top + .2, 0] }], { lit: false });
  createHalo(THREE, crown, { color: 0xffd080, size: 1.9, opacity: .4, position: [0, top + .2, 0] });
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
export function createBalloonBunches({ THREE, scene, reducedMotion }, { spots, seed = 12 }) {
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Balloon bunches');
  const shape = turnedGeometry(THREE, [[0, -.33], [.03, -.34], [.02, -.3], [.08, -.26], [.2, -.13], [.26, 0], [.24, .13], [.14, .24], [0, .29]], 12);
  const bunches = spots.map(([bx, bz, by = 3.9], i) => {
    const bunch = addGroup(THREE, group, 'Balloon bunch', bx, by, bz), parts = [];
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * TAU + random(), lean = .35 + random() * .2, len = .9 + random() * .5, tip = [Math.sin(a) * lean * len, len, Math.cos(a) * lean * len], c = LIGHTS[(i + k) % LIGHTS.length];
      parts.push({ geometry: shape, color: c, low: new THREE.Color(c).multiplyScalar(.72).getHex(), at: [tip[0], tip[1] + .3, tip[2]] }, { geometry: strandGeometry(THREE, [[0, 0, 0], [tip[0] * .4, tip[1] * .5, tip[2] * .4], tip], [.008, .008, .008], { sides: 3 }), color: 0xfff6e4 });
    }
    addPainted(THREE, bunch, 'Balloons and strings', parts);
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
