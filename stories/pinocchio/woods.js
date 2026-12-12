import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// The woods of "Pinocchio" (scene 5): Stella's giant tree with its tree house (spiral
// stairs, a round window, lanterns, a rope bridge to a smaller tree), an old oak with
// a squirrel's hole, big mushrooms, a little stream with fish, a deer, and a forest
// of chestnut trees and cypresses at the edge. This story's own trees.
const TAU = Math.PI * 2;
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));

/** A chestnut tree: a stout trunk and a round, lobed crown (decoration). */
function chestnut(kit, parent, x, z, h, leaves, bark) {
  const { mesh } = kit;
  mesh(kit.box, bark, x, h * .3, z, h * .09, h * .6, h * .09, parent);
  mesh(kit.round, leaves[0], x, h * .72, z, h * .3, h * .26, h * .3, parent);
  mesh(kit.round, leaves[1], x + h * .16, h * .62, z + h * .05, h * .2, h * .18, h * .2, parent);
  mesh(kit.round, leaves[1], x - h * .14, h * .66, z - h * .06, h * .2, h * .18, h * .2, parent);
}

/**
 * The forest all round (decoration, batched): chestnut trees and cypresses from
 * `inner` outwards, bushes, ferns, stones and fallen logs; long slanting sunbeams.
 */
export function createForest({ THREE, scene, kit }, { inner = 17, outer = 34, count = 70, seed = 7, cypress } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Forest');
  const leaves = [[0x5f8a3a, 0x6f9a44], [0x7a9a3a, 0x8aa848], [0xa8983a, 0xb8a848]].map(pair => pair.map(matte)), bark = matte(0x6a4a30);
  const dark = [0x3f6a3a, 0x4a7642].map(matte), fern = matte(0x5a9a44), stone = matte(0x9a9a8a);
  for (let i = 0; i < count; i++) {
    const a = random() * TAU, r = inner + random() * (outer - inner), h = 5 + random() * 4;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (i % 4 === 3 && cypress) mesh(cypress, dark[i % 2], x, 0, z, h * .3, h * 1.1, h * .3, group);
    else chestnut(kit, group, x, z, h, leaves[i % 3], bark);
  }
  for (let i = 0; i < 40; i++) { // bushes and ferns closer in
    const a = random() * TAU, r = 9 + random() * 8;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (i % 2) mesh(kit.round, leaves[i % 3][1], x, .35, z, .8, .5, .7, group);
    else for (let k = 0; k < 5; k++) mesh(new THREE.ConeGeometry(.12, .9, 4), fern, x + Math.sin(k) * .2, .35, z + Math.cos(k) * .2, 1, 1, .3, group).rotation.set(Math.cos(k * 1.3) * .6, k, Math.sin(k * 1.3) * .6);
  }
  for (let i = 0; i < 18; i++) { const a = random() * TAU, r = 8 + random() * 10; mesh(kit.facet, stone, Math.sin(a) * r, .1, Math.cos(a) * r, .3 + random() * .4, .2 + random() * .2, .3 + random() * .3, group); }
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + .5, r = 12 + i; const log = mesh(new THREE.CylinderGeometry(.3, .35, 2.6, 7).rotateZ(Math.PI / 2), bark, Math.sin(a) * r, .3, Math.cos(a) * r, 1, 1, 1, group); log.rotation.y = a; }
  batchStaticMeshes(THREE, group);
  // Long slanting beams of the low afternoon sun.
  const beam = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let i = 0; i < 6; i++) {
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.4, 16, 8, 1, true), beam);
    ray.name = 'Sunbeam';
    ray.raycast = () => {};
    ray.position.set(-14 + i * 2.6, 6, -9 + (i % 3) * 3);
    ray.rotation.set(.15, 0, -.85);
    scene.add(ray);
  }
  return group;
}

/**
 * Stella's giant tree (scenery) with the tree house on a round deck: a cottage with
 * a big round window and a door, spiral stairs round the trunk, a rope bridge to a
 * smaller tree with its own little platform, and four lanterns hanging from the
 * deck (a tap target: they light up one after another). Returns the lanterns'
 * target, the window point and the deck height.
 */
export function createTreeHouse({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, deck = 4.2, second }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Giant tree', x, 0, z);
  const tree = addGroup(THREE, root, 'Giant tree body');
  const bark = matte(0x7a5634), barkDark = matte(0x5a3e26), leaf = [0x4f8a3a, 0x5f9a44, 0x6aa84a].map(matte), wood = matte(0xa8784a), plank = matte(0xc89a62);
  const roof = matte(0x3a7a8a), wall = matte(0xf2e2b8), rope = matte(0xd8c090), glass = matte(0x9ad0f0), door = matte(0x8a5a8a);
  // Trunk, roots and a great crown.
  mesh(new THREE.CylinderGeometry(1.05, 1.6, 9.5, 10), bark, 0, 4.75, 0, 1, 1, 1, tree);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3; const root_ = mesh(new THREE.ConeGeometry(.45, 2.2, 5), barkDark, Math.sin(a) * 1.5, .35, Math.cos(a) * 1.5, 1, 1, 1, tree); root_.rotation.set(Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25); }
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .8; const branch = mesh(new THREE.CylinderGeometry(.18, .35, 3.4, 6), bark, Math.sin(a) * 1.4, 8.6, Math.cos(a) * 1.4, 1, 1, 1, tree); branch.rotation.set(Math.cos(a) * .8, 0, -Math.sin(a) * .8); }
  const lobes = [[0, 11.4, 0, 3.6], [2.6, 10, .8, 2.4], [-2.5, 10.2, -.6, 2.5], [.6, 10.1, 2.5, 2.3], [-.6, 10.4, -2.6, 2.4], [1.8, 12, -1.6, 2], [-1.6, 12.2, 1.6, 2]];
  lobes.forEach(([lx, ly, lz, s], k) => mesh(kit.round, leaf[k % 3], lx, ly, lz, s, s * .75, s, tree));
  // The deck round the trunk, railings.
  mesh(new THREE.CylinderGeometry(2.9, 2.9, .2, 16), plank, 0, deck, 0, 1, 1, 1, tree);
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; mesh(kit.box, wood, Math.sin(a) * 2.8, deck + .45, Math.cos(a) * 2.8, .08, .7, .08, tree); }
  mesh(new THREE.TorusGeometry(2.8, .05, 4, 24).rotateX(Math.PI / 2), wood, 0, deck + .8, 0, 1, 1, 1, tree);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4; const prop = mesh(new THREE.CylinderGeometry(.08, .08, 2.6, 5), wood, Math.sin(a) * 1.9, deck - .9, Math.cos(a) * 1.9, 1, 1, 1, tree); prop.rotation.set(-Math.cos(a) * .5, 0, Math.sin(a) * .5); }
  // The cottage on the deck: plaster walls, a pointed teal roof, a round window facing out, a door.
  const house = addGroup(THREE, tree, "Stella's cottage", -1.25, deck + .1, 1.05, -.45);
  mesh(kit.box, wall, 0, .8, 0, 1.7, 1.6, 1.3, house);
  mesh(new THREE.ConeGeometry(1.35, 1.2, 4).rotateY(Math.PI / 4), roof, 0, 2.2, 0, 1, 1, .85, house);
  mesh(new THREE.TorusGeometry(.34, .07, 5, 14), wood, 0, .95, .66, 1, 1, 1, house);
  mesh(new THREE.CylinderGeometry(.33, .33, .03, 14).rotateX(Math.PI / 2), glass, 0, .95, .65, 1, 1, 1, house);
  mesh(kit.box, door, .86, .55, .1, .04, 1, .5, house);
  mesh(kit.facet, matte(0xf2c23a), .2, 2.9, 0, .14, .14, .05, house); // a star on the roof tip
  mesh(kit.box, matte(0x8a5a34), -.5, .3, .7, .4, .15, .15, house); // a flower box
  for (let k = 0; k < 3; k++) mesh(kit.facet, matte([0xe8404a, 0xf6d83a, 0xf08aa0][k]), -.62 + k * .12, .44, .74, .06, .06, .06, house);
  // Spiral stairs round the trunk, from the ground up to the deck.
  const steps = 16;
  for (let k = 0; k < steps; k++) {
    const a = .9 + k * .38, r = 2.05, y = (k + 1) * deck / (steps + 1);
    const step = mesh(kit.box, plank, Math.sin(a) * r, y, Math.cos(a) * r, .8, .08, .38, tree);
    step.rotation.y = a + Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.03, .03, .7, 4), wood, Math.sin(a) * (r + .42), y + .35, Math.cos(a) * (r + .42), 1, 1, 1, tree);
  }
  // A rope bridge to the smaller tree, which has a little platform of its own.
  const from = new THREE.Vector3(Math.sin(1.1) * 2.9, deck, Math.cos(1.1) * 2.9);
  const to = new THREE.Vector3(second.x - x, deck - .4, second.z - z);
  const small = addGroup(THREE, root, 'Small tree', to.x, 0, to.z);
  mesh(new THREE.CylinderGeometry(.35, .55, 6, 8), bark, 0, 3, 0, 1, 1, 1, small);
  for (const [lx, ly, lz, s] of [[0, 6.6, 0, 1.9], [1, 5.8, .4, 1.3], [-.9, 5.9, -.3, 1.3]]) mesh(kit.round, leaf[1], lx, ly, lz, s, s * .8, s, small);
  mesh(new THREE.CylinderGeometry(1.1, 1.1, .16, 12), plank, 0, deck - .4, 0, 1, 1, 1, small);
  const sag = .6, count = 14, back = new THREE.Vector3().subVectors(from, to).normalize().multiplyScalar(1.1);
  to.add(back);
  const yaw = Math.atan2(to.x - from.x, to.z - from.z);
  for (let k = 0; k <= count; k++) {
    const t = k / count, p = new THREE.Vector3().lerpVectors(from, to, t);
    p.y -= Math.sin(Math.PI * t) * sag;
    const board = mesh(kit.box, plank, p.x, p.y, p.z, .7, .06, .2, tree);
    board.rotation.y = yaw;
    if (k % 2 === 0) for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.02, .02, .6, 4), rope, p.x + Math.cos(yaw) * s * .35, p.y + .3, p.z - Math.sin(yaw) * s * .35, 1, 1, 1, tree);
  }
  batchStaticMeshes(THREE, tree);
  batchStaticMeshes(THREE, small);
  // Lanterns hanging along the front of the deck. Tap: they light up one by one.
  const lanterns = addGroup(THREE, root, 'Lanterns');
  const frame = matte(0x3a3a3a);
  const lights = [-.75, -.25, .25, .75].map((a, k) => {
    const lantern = addGroup(THREE, lanterns, 'Lantern', Math.sin(a) * 2.75, deck - .25, Math.cos(a) * 2.75);
    mesh(new THREE.CylinderGeometry(.01, .01, .35, 3), frame, 0, -.1, 0, 1, 1, 1, lantern);
    const glow = new THREE.MeshLambertMaterial({ color: 0xffd27a, emissive: 0xffb040, emissiveIntensity: .35, flatShading: true });
    mesh(new THREE.IcosahedronGeometry(.17, 0), glow, 0, -.42, 0, 1, 1.3, 1, lantern);
    mesh(new THREE.ConeGeometry(.15, .12, 6), frame, 0, -.24, 0, 1, 1, 1, lantern);
    return { lantern, glow, k };
  });
  const hit = createHitBox(THREE, lanterns, { radius: 1.2, y: deck - .5, name: 'lanterns hit area' });
  hit.position.z = 2.6;
  const at = new THREE.Vector3();
  let clock = 0, light = 0, want = 0, sweep = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = 1; sweep = t; }, rest() { want = 0; } });
  const windowPoint = root.localToWorld(new THREE.Vector3(-1.25 + Math.sin(-.45) * .66, deck + 1.05, 1.05 + Math.cos(-.45) * .66));
  return {
    root, deck, windowPoint,
    lanterns: {
      id: 'lanterns', object: lanterns, hit,
      onTap() { reaction.trigger(); sound('lanterns'); sparkles?.emit(lanterns.localToWorld(at.set(0, deck - .5, 2.7)), { amount: 14, spread: 1, speed: .5, size: .09, life: 1.6, tint: 0xffd27a }); },
      update(dt) {
        reaction.update(dt);
        const calm = reducedMotion?.() ? .4 : 1;
        light = ease(light, want, dt, 5);
        clock += dt;
        for (const { lantern, glow, k } of lights) {
          const on = light * smooth((sweep * 4 - k * .6) / .4); // one after another
          glow.emissiveIntensity = .35 + .9 * on + Math.sin(clock * 3 + k) * .05;
          lantern.rotation.z = Math.sin(clock * 1.3 + k) * .06 * calm;
          lantern.scale.setScalar(1 + on * .15);
        }
      },
      reset() { reaction.reset(); light = want = sweep = 0; },
    },
  };
}

/**
 * The old oak with a hole in its trunk, where a squirrel lives. Idle: she peeks
 * out now and then. Tap: she pops out with an acorn and nibbles it, then hides.
 */
export function createOakWithSquirrel({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Old oak', x, 0, z, yaw);
  const tree = addGroup(THREE, root, 'Oak body');
  const bark = matte(0x6a5a44), leaf = [0x5a8a3a, 0x6a9a3a].map(matte);
  mesh(new THREE.CylinderGeometry(.6, .95, 4.2, 8), bark, 0, 2.1, 0, 1, 1, 1, tree);
  for (let k = 0; k < 3; k++) { const a = k * 2.1; const b = mesh(new THREE.CylinderGeometry(.15, .3, 2.2, 6), bark, Math.sin(a) * .7, 4.4, Math.cos(a) * .7, 1, 1, 1, tree); b.rotation.set(Math.cos(a) * .7, 0, -Math.sin(a) * .7); }
  for (const [lx, ly, lz, s] of [[0, 5.6, 0, 2.2], [1.3, 5, .4, 1.4], [-1.2, 5.1, -.3, 1.5], [.2, 5.2, 1.3, 1.3], [-.2, 5.3, -1.3, 1.3]]) mesh(kit.round, leaf[ly > 5.4 ? 0 : 1], lx, ly, lz, s, s * .7, s, tree);
  mesh(new THREE.CylinderGeometry(.28, .28, .1, 10).rotateX(Math.PI / 2), matte(0x2a1e14), 0, 1.7, .72, 1, 1.3, 1, tree); // the hole
  batchStaticMeshes(THREE, tree);
  // The squirrel (in the hole's space).
  const squirrel = addGroup(THREE, root, 'Squirrel', 0, 1.55, .55);
  const red = matte(0xc8703a), cream = matte(0xf2dcb4), black = matte(0x1e1e1e);
  mesh(kit.round, red, 0, 0, 0, .17, .2, .15, squirrel);
  mesh(kit.round, cream, 0, -.02, .1, .1, .13, .06, squirrel);
  mesh(kit.round, red, 0, .25, .03, .13, .12, .12, squirrel);
  for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.04, .1, 4), red, s * .08, .38, .02, 1, 1, 1, squirrel); mesh(kit.facet, black, s * .06, .28, .13, .02, .02, .02, squirrel); }
  const tail = addGroup(THREE, squirrel, 'Squirrel tail', 0, .05, -.12);
  mesh(kit.round, red, 0, .2, -.05, .12, .26, .1, tail);
  const acorn = addGroup(THREE, squirrel, 'Acorn', 0, .14, .16);
  mesh(kit.round, matte(0xb8843a), 0, 0, 0, .05, .06, .05, acorn);
  mesh(kit.round, matte(0x6a4a2a), 0, .04, 0, .055, .03, .055, acorn);
  const hit = createHitBox(THREE, root, { radius: 1, y: 1.8, name: 'squirrel hit area' });
  hit.position.z = .6;
  let clock = Math.abs(x), out = 0, want = 0, nibble = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, 0, .8); }, rest() { want = 0; } });
  return {
    id: 'squirrel', object: root, hit,
    onTap() { reaction.trigger(); sound('squirrel'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt;
      const peek = Math.max(0, Math.sin(clock * .5)) > .92 ? .35 : 0; // now and then a little peek
      out = ease(out, Math.max(want, peek), dt, 5);
      nibble += dt * 9;
      squirrel.position.set(0, 1.55 + out * .25, .4 + out * .55);
      squirrel.scale.setScalar(Math.max(.01, smooth(out * 1.6)));
      squirrel.visible = out > .02;
      acorn.visible = want > .1 || out > .6;
      acorn.position.y = .14 + Math.sin(nibble) * .02 * want * calm;
      tail.rotation.x = -.3 + Math.sin(clock * 3) * .2 * out * calm;
    },
    reset() { reaction.reset(); out = want = 0; },
  };
}

/** A cluster of big spotted mushrooms. Tap: they bounce one after another and puff glittering spores. */
export function createMushrooms({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Mushrooms', x, 0, z);
  const stalk = matte(0xf6efdc), caps = [0xd8403a, 0xe86a3a, 0xc8503a].map(matte), dot = matte(0xffffff);
  const shrooms = [[0, 0, 1.1, .55], [.6, .3, .75, .4], [-.5, .35, .6, .35], [.2, -.55, .5, .3]].map(([mx, mz, h, r], k) => {
    const m = addGroup(THREE, root, 'Mushroom', mx, 0, mz);
    mesh(new THREE.CylinderGeometry(r * .3, r * .38, h, 7), stalk, 0, h / 2, 0, 1, 1, 1, m);
    mesh(new THREE.SphereGeometry(r, 10, 5, 0, TAU, 0, Math.PI / 2), caps[k % 3], 0, h - .02, 0, 1, .7, 1, m);
    for (let d = 0; d < 5; d++) { const a = d / 5 * TAU + k; mesh(kit.facet, dot, Math.sin(a) * r * .6, h + r * .35, Math.cos(a) * r * .6, r * .12, r * .06, r * .12, m); }
    return { m, k, h };
  });
  const hit = createHitBox(THREE, root, { radius: .9, y: .6, name: 'mushrooms hit area' });
  const at = new THREE.Vector3();
  let t0 = -1;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { t0 = t; }, rest() { t0 = -1; } });
  let bounce = shrooms.map(() => 0);
  return {
    id: 'mushrooms', object: root, hit,
    onTap() { reaction.trigger(); sound('spores'); sparkles?.emit(at.set(x, 1.4, z), { amount: 16, spread: .6, speed: .5, size: .07, life: 1.8, tint: 0xfff2c0 }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      bounce = bounce.map((b, k) => ease(b, t0 >= 0 ? pulse((t0 - k * .12) * 2.5) : 0, dt, 9, 4));
      for (const { m, k } of shrooms) m.scale.set(1 + bounce[k] * .15 * calm, 1 - bounce[k] * .2 * calm, 1 + bounce[k] * .15 * calm);
    },
    reset() { reaction.reset(); t0 = -1; bounce = bounce.map(() => 0); },
  };
}

/**
 * A little stream winding across the forest floor (`path(t)` gives points), with
 * stepping stones and reeds. Tap: a small fish jumps out in an arc and splashes back.
 */
export function createStream({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { path, width = 1.3, fishAt = .55 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Stream');
  const water = new THREE.MeshLambertMaterial({ color: 0x5ab0d0, transparent: true, opacity: .85, flatShading: true });
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false });
  const reed = matte(0x6a8a3a), stone = matte(0xa8a898);
  const n = 26, points = Array.from({ length: n + 1 }, (_, i) => path(i / n));
  for (let i = 0; i < n; i++) {
    const [ax, az] = points[i], [bx, bz] = points[i + 1];
    const len = Math.hypot(bx - ax, bz - az) + .15;
    const seg = mesh(kit.box, water, (ax + bx) / 2, .03, (az + bz) / 2, width, .04, len, root);
    seg.rotation.y = Math.atan2(bx - ax, bz - az);
    if (i % 3 === 1) { const glint = mesh(kit.box, shine, (ax + bx) / 2 + .2, .06, (az + bz) / 2, .08, .01, .5, root); glint.rotation.y = seg.rotation.y; glint.name = 'Water glint'; }
    if (i % 4 === 0) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) mesh(new THREE.ConeGeometry(.04, .8, 3), reed, ax + s * (width / 2 + .15) + k * .08, .4, az + k * .1, 1, 1, 1, root);
  }
  for (const t of [.3, .33, .36]) { const [sx, sz] = path(t); mesh(kit.facet, stone, sx + (t - .33) * 8, .1, sz, .3, .14, .26, root); }
  // The fish.
  const [fx, fz] = path(fishAt);
  const fish = addGroup(THREE, root, 'Fish', fx, 0, fz);
  mesh(kit.round, matte(0xf08a3a), 0, 0, 0, .1, .1, .22, fish);
  mesh(new THREE.ConeGeometry(.08, .14, 3).rotateX(-Math.PI / 2), matte(0xf08a3a), 0, 0, -.26, 1, 1, .3, fish);
  fish.visible = false;
  const hit = createHitBox(THREE, root, { radius: 1.1, y: .2, name: 'stream hit area' });
  hit.position.set(fx, 0, fz);
  const at = new THREE.Vector3();
  let leap = -1, clock = 0, splashed = false;
  const reaction = createTapReaction({ duration: 2, variations: 1, apply(t) { leap = t; }, rest() { leap = -1; } });
  return {
    id: 'stream', object: root, hit,
    onTap() { reaction.trigger(); sound('fish'); splashed = false; sparkles?.emit(at.set(fx, .2, fz), { amount: 10, spread: .3, speed: .8, size: .07, life: .9, tint: 0xd0f0ff }); },
    update(dt) {
      reaction.update(dt);
      clock += dt;
      shine.opacity = .25 + Math.sin(clock * 2) * .1;
      const arc = leap >= 0 ? smooth(leap / .7) : 0;
      fish.visible = leap >= 0 && leap < .72;
      fish.position.set(fx - .8 + arc * 1.6, Math.sin(Math.PI * arc) * (reducedMotion?.() ? .5 : 1.1), fz);
      fish.rotation.set(0, Math.PI / 2, 0);
      fish.rotation.x = (arc - .5) * 1.6;
      if (leap >= .7 && !splashed) { splashed = true; sparkles?.emit(at.set(fx + .8, .2, fz), { amount: 10, spread: .3, speed: .8, size: .07, life: .9, tint: 0xd0f0ff }); }
    },
    reset() { reaction.reset(); leap = -1; },
  };
}

/**
 * A doe: a gentle deer grazing. Tap: she lifts her head and flicks her ears, or
 * gives a little hop with her white tail up.
 */
export function createDeer({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Deer', x, 0, z, yaw);
  const fur = matte(0xb8804a), light = matte(0xf2dcb4), dark = matte(0x3a2a20);
  const body = addGroup(THREE, root, 'Deer body', 0, 0, 0);
  mesh(kit.round, fur, 0, 1, 0, .32, .34, .7, body);
  mesh(kit.round, light, 0, .88, 0, .26, .2, .55, body);
  for (const [lx, lz] of [[-.17, .45], [.17, .45], [-.17, -.45], [.17, -.45]]) { mesh(new THREE.CylinderGeometry(.045, .035, .9, 5), fur, lx, .45, lz, 1, 1, 1, body); mesh(kit.facet, dark, lx, .03, lz, .05, .04, .06, body); }
  const tail = addGroup(THREE, body, 'Deer tail', 0, 1.1, -.68);
  mesh(kit.round, light, 0, 0, -.04, .07, .1, .06, tail);
  const neck = addGroup(THREE, body, 'Deer neck', 0, 1.2, .52);
  mesh(new THREE.CylinderGeometry(.1, .15, .65, 6), fur, 0, .28, .06, 1, 1, 1, neck).rotation.x = .35;
  const head = addGroup(THREE, neck, 'Deer head', 0, .62, .16);
  mesh(kit.round, fur, 0, 0, 0, .15, .15, .18, head);
  mesh(kit.round, fur, 0, -.05, .2, .09, .09, .14, head);
  mesh(kit.facet, dark, 0, -.03, .33, .04, .03, .03, head);
  for (const s of [-1, 1]) mesh(kit.facet, dark, s * .1, .04, .12, .03, .035, .02, head);
  const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Deer ear', s * .12, .12, -.04); mesh(new THREE.ConeGeometry(.06, .2, 4), fur, s * .06, .05, 0, 1, 1, .5, ear).rotation.z = -s * 1; return { ear, s }; });
  for (let k = 0; k < 4; k++) mesh(kit.facet, light, (k % 2 ? .12 : -.12) + (k - 1.5) * .04, 1.22, (k - 1.5) * .2, .04, .02, .04, body); // spots
  const hit = createHitBox(THREE, root, { radius: .85, y: 1, name: 'deer hit area' });
  let clock = x + z, graze = 0, w = { look: 0, hop: 0 }, want = { ...w };
  const reaction = createTapReaction({ duration: 2.2, variations: 2,
    apply(t, v) { want = { look: v ? 0 : hold(t, 0, .8), hop: v ? Math.sin(Math.PI * smooth(t / .45)) * (t < .45 ? 1 : 0) : 0 }; },
    rest() { want = { look: 0, hop: 0 }; } });
  return {
    id: 'deer', root, object: root, hit,
    onTap() { const v = reaction.trigger(); sound(v ? 'hop' : 'deer'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 9);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt;
      // Idle: grazing (head down), lifting it now and then to look round.
      graze = ease(graze, (Math.sin(clock * .45) > -.2 ? 1 : 0) * (1 - w.look) * (1 - w.hop), dt, 2, .8);
      neck.rotation.x = 1.05 * graze - .2 * w.look;
      head.rotation.y = Math.sin(clock * .7) * .3 * (1 - graze) * calm;
      for (const { ear, s } of ears) ear.rotation.z = s * (Math.sin(clock * 6) * .25 * w.look + .1);
      body.position.y = w.hop * .45 * calm;
      body.rotation.x = -w.hop * .15;
      tail.rotation.x = -1.2 * Math.max(w.hop, w.look * .5);
    },
    reset() { reaction.reset(); for (const key of Object.keys(w)) w[key] = want[key] = 0; graze = 0; },
  };
}
