import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createGroundMesh } from '../../core/terrain.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { seededRandom } from '../../core/random.js';
import { smooth, hold } from '../../core/story-timeline.js';
import { createVillager } from './folk.js';
import { createLighthouse } from './shore.js';
import { createVillage } from './workshop.js';

// The rough sea at dawn (scene 9): rolling swells everything floats on, Geppetto's
// boat that breaks in two, a pair of dolphins, gulls, and the home shore with its
// lighthouse and the villagers who light their lanterns. All original designs.
const TAU = Math.PI * 2;
const ease = (value, target, dt, rate = 6, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));

/**
 * The sea round the scene's centre. `height(x, z)` is the water level there now (the
 * swells roll toward the shore, `toShore` radians, and calm down close to it). Flecks of
 * foam drift past the swimmers against their course, so they seem to move on; `speed(k)` hurries them.
 */
export function createRoughSea({ THREE, scene, reducedMotion }, { toShore, calmFrom = 13, color = 0x3f7fa8, emissive = 0x123048 }) {
  const dx = Math.sin(toShore), dz = Math.cos(toShore), swellSize = .42;
  let clock = 0, flow = 0, hurry = 0;
  const height = (x, z) => {
    const along = x * dx + z * dz, across = x * dz - z * dx;
    const size = swellSize * (1 - .85 * smooth((along - calmFrom) / 7)) * (1 - smooth((Math.hypot(x, z) - 30) / 12));
    return size * (.5 * Math.sin(along * .55 - clock * 1.1) + .3 * Math.sin(across * .8 + clock * .7 + 1) + .2 * Math.sin(along * .9 + across * .5 - clock * 1.6));
  };
  const material = new THREE.MeshLambertMaterial({ color, emissive, flatShading: true });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(88, 88, 44, 44).rotateX(-Math.PI / 2), material);
  water.name = 'Sea';
  water.frustumCulled = false;
  water.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 64);
  scene.add(water);
  const far = new THREE.Mesh(new THREE.RingGeometry(42, 170, 40).rotateX(-Math.PI / 2), material);
  far.name = 'Far sea';
  far.position.y = -.02;
  scene.add(far);
  const random = seededRandom(31), count = 90, reach = 24;
  const foam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xeaf6ff, emissive: 0x4a6a7a, flatShading: true }), count);
  foam.name = 'Foam';
  foam.frustumCulled = false;
  foam.raycast = () => {};
  scene.add(foam);
  const flecks = Array.from({ length: count }, () => ({ along: random() * reach * 2, across: (random() - .5) * reach * 2, size: .1 + random() * .2, turn: random() * TAU }));
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  const points = water.geometry.attributes.position;
  const draw = () => {
    for (let i = 0; i < points.count; i++) points.setY(i, height(points.getX(i), points.getZ(i)));
    points.needsUpdate = true;
    flecks.forEach((fleck, i) => {
      const along = reach - ((fleck.along + flow) % (reach * 2)), x = dx * along + dz * fleck.across, z = dz * along - dx * fleck.across;
      const k = Math.max(.001, 1 - smooth((Math.hypot(x, z) - 14) / 6)) * fleck.size;
      foam.setMatrixAt(i, matrix.compose(p.set(x, height(x, z) + .01, z), q.setFromAxisAngle(up, fleck.turn), s.set(k * 2.6, k * .25, k)));
    });
    foam.instanceMatrix.needsUpdate = true;
  };
  draw();
  return {
    height,
    speed(k) { hurry = k; },
    update(dt) { const calm = reducedMotion?.() ? .4 : 1; clock += dt * calm; flow += dt * (.5 + hurry * 2.2) * calm; draw(); },
    reset() { clock = flow = hurry = 0; },
  };
}

// One half of the wooden hull: from the break (z 0) to its pointed end (z `length`).
function hullHalf(THREE, { width, depth, length, rim }) {
  const rows = 6, cols = 8, vertices = [], index = [];
  const at = (i, j) => { const u = i / rows, w = Math.max(.05, width * (1 - u ** 2.4)), a = (j / cols - .5) * Math.PI; return [Math.sin(a) * w, rim + u * u * .22 - Math.cos(a) * depth * (1 - u * u * .55), u * length]; };
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) vertices.push(...at(i, j));
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + cols + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return { geometry, rows, edge: (i, s) => at(i, s < 0 ? 0 : cols) };
}

/**
 * Geppetto's little blue boat, whole at first. `apart(k)` (0..1) breaks it in two: the
 * halves tip up and drift apart and loose planks float off. Tap: the halves bob and
 * roll with a creak and the planks spin.
 */
export function createBreakingBoat({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, yaw, height }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, "Geppetto's broken boat", x, 0, z, yaw);
  const wood = new THREE.MeshLambertMaterial({ color: 0x3a7ab8, flatShading: true, side: THREE.DoubleSide });
  const rim = matte(0xf6ecd8), dark = matte(0x6a4a30), raw = matte(0xc89a68);
  const axis = new THREE.Vector3(0, 1, 0), from = new THREE.Vector3(), to = new THREE.Vector3();
  const halves = [1, -1].map(end => {
    const half = addGroup(THREE, root, end > 0 ? 'Bow half' : 'Stern half');
    const shape = addGroup(THREE, half, 'Hull shape', 0, 0, 0, end > 0 ? 0 : Math.PI);
    const { geometry, rows, edge } = hullHalf(THREE, { width: .85, depth: .65, length: 1.8, rim: .42 });
    shape.add(new THREE.Mesh(geometry, wood));
    for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { // the pale rail along the edge
      from.set(...edge(i, s)); to.set(...edge(i + 1, s));
      const rail = mesh(new THREE.CylinderGeometry(.05, .05, from.distanceTo(to) + .04, 5), rim, (from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2, 1, 1, 1, shape);
      rail.quaternion.setFromUnitVectors(axis, to.clone().sub(from).normalize());
    }
    mesh(kit.box, dark, 0, .27, .55, 1.45, .06, .32, shape); // a bench
    for (let k = 0; k < 7; k++) { // splinters where it breaks
      const a = (k / 6 - .5) * Math.PI * .9;
      mesh(new THREE.ConeGeometry(.09, .3 + (k % 3) * .1, 4).rotateX(-Math.PI / 2), raw, Math.sin(a) * .8, .42 - Math.cos(a) * .6, -.06, 1, 1, 1, shape);
    }
    if (end > 0) { // a short mast with a little pennant
      mesh(new THREE.CylinderGeometry(.04, .05, 1.7, 5), dark, 0, .75, .2, 1, 1, 1, shape);
      mesh(new THREE.ConeGeometry(.16, .5, 3).rotateX(Math.PI / 2), matte(0xd8403a), 0, 1.45, .46, .15, 1, 1, shape);
    }
    return { half, end };
  });
  const planks = [[-1.6, -.6, .5], [1.7, .9, -.8], [-1.2, 2.3, 1.4]].map(([px, pz, turn]) => {
    const plank = addGroup(THREE, root, 'Loose plank', px, 0, pz, turn);
    mesh(kit.box, matte(0x3a7ab8), 0, 0, 0, .24, .06, 1.1, plank);
    mesh(kit.box, raw, 0, 0, .58, .14, .05, .14, plank);
    return { plank, px, pz, turn };
  });
  const hit = createHitBox(THREE, root, { radius: 1.4, y: .4, name: 'broken boat hit area' });
  hit.scale.set(1, .7, 2);
  let clock = 0, apart = 0, rock = 0, want = 0, spin = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, [0, .8]); }, rest() { want = 0; } });
  const world = new THREE.Vector3();
  const level = (lx, lz) => { world.set(x + lx * Math.cos(yaw) + lz * Math.sin(yaw), 0, z - lx * Math.sin(yaw) + lz * Math.cos(yaw)); return height(world.x, world.z); };
  return {
    id: 'boat', object: root, hit,
    onTap() { reaction.trigger(); sound('creak'); },
    apart(k) { apart = k; },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      rock = ease(rock, want, dt, 5, 2);
      clock += dt * 2.4;
      spin += dt * rock * 2;
      const whole = level(0, 0), roll = Math.sin(clock * .6) * .1 * calm;
      for (const { half, end } of halves) {
        const shift = end * 1.35 * apart, water = whole + (level(0, shift) - whole) * apart;
        half.position.set(end * .3 * apart, water - .08 * apart, shift);
        half.rotation.set(-end * .3 * apart + Math.sin(clock + end * apart) * (.03 + rock * .1) * calm, end * .35 * apart, roll + (end * .16 + Math.sin(clock * .8 + end) * (.05 + rock * .16) * calm) * apart);
      }
      for (const [k, { plank, px, pz, turn }] of planks.entries()) {
        plank.visible = apart > .02;
        plank.scale.setScalar(Math.max(.01, apart));
        plank.position.set(px * apart, level(px, pz) + .02, pz * apart);
        plank.rotation.set(Math.sin(clock * .7 + k) * .1 * calm, turn + spin * (k % 2 ? 1 : -1), 0);
      }
    },
    reset() { reaction.reset(); clock = apart = rock = want = spin = 0; },
  };
}

/**
 * Two friendly dolphins swimming in a ring, their backs rising out of the water. Tap:
 * they leap out one after the other and dive back in with a splash. A tap in mid-leap
 * makes them leap once more.
 */
export function createDolphins({ THREE, scene, kit, sound = () => {}, reducedMotion, splash }, { x, z, radius = 2.3, height }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Dolphins', x, 0, z);
  const grey = matte(0x6f93b4), pale = matte(0xe6eef4), black = matte(0x1a2430);
  const profile = [[0, -1.1], [.1, -1], [.2, -.6], [.31, 0], [.3, .45], [.2, .8], [0, .98]].map(([r, l]) => new THREE.Vector2(r, l));
  const bodyShape = new THREE.LatheGeometry(profile, 9).rotateX(Math.PI / 2);
  const LEAP = 1.3;
  const pod = [0, 1].map(k => {
    const pivot = addGroup(THREE, root, 'Dolphin');
    const body = addGroup(THREE, pivot, 'Dolphin body');
    mesh(bodyShape, grey, 0, 0, 0, 1, 1.05, 1, body);
    mesh(bodyShape, pale, 0, -.07, .06, .85, .85, .9, body);
    mesh(new THREE.ConeGeometry(.1, .42, 6).rotateX(Math.PI / 2), grey, 0, -.05, 1.08, 1.1, .7, 1, body); // the beak
    mesh(new THREE.ConeGeometry(.17, .42, 4), grey, 0, .42, -.12, .35, 1, 1, body).rotation.x = -.45; // the back fin
    for (const s of [-1, 1]) {
      mesh(kit.round, grey, s * .34, -.14, .3, .26, .04, .13, body).rotation.set(0, s * .5, -s * .5);
      mesh(kit.round, black, s * .2, .05, .72, .035, .045, .045, body);
    }
    const tail = addGroup(THREE, body, 'Dolphin tail', 0, 0, -1);
    for (const s of [-1, 1]) mesh(kit.round, grey, s * .22, 0, -.14, .28, .035, .13, tail).rotation.y = s * .5;
    return { pivot, body, tail, k, leap: -1, wait: -1, again: false, out: false, in: false };
  });
  const hit = createHitBox(THREE, root, { radius: radius + .5, y: .4, name: 'dolphins hit area' });
  hit.scale.y = .45;
  const at = new THREE.Vector3();
  let angle = 0, clock = 0;
  const wet = (d, amount) => splash.emit(d.pivot.getWorldPosition(at).setY(height(at.x, at.z)), { amount, speed: 2.8, spread: .5, size: .09 });
  return {
    id: 'dolphins', object: root, hit,
    onTap() { sound('dolphin'); for (const d of pod) if (d.leap >= 0) d.again = true; else if (d.wait < 0) d.wait = d.k * .4; },
    update(dt) {
      const calm = reducedMotion?.() ? .4 : 1;
      angle += dt * .75 * calm;
      clock += dt * 2.2;
      for (const d of pod) {
        if (d.wait >= 0) { d.wait -= dt; if (d.wait < 0) { d.leap = 0; d.out = d.in = false; } }
        if (d.leap >= 0) { d.leap += dt; if (d.leap >= LEAP) { d.leap = -1; if (d.again) { d.again = false; d.wait = .15; } } }
        const u = d.leap >= 0 ? d.leap / LEAP : 0, a = angle + d.k * 2.4, px = Math.sin(a) * radius, pz = Math.cos(a) * radius;
        const arc = Math.sin(Math.PI * u), window = smooth(u / .25) * (1 - smooth((u - .75) / .25));
        d.pivot.position.set(px, height(x + px, z + pz) - .16 + Math.sin(clock + d.k * 2) * .12 * (1 - window) + arc * 1.7 * calm, pz);
        d.pivot.rotation.y = a + Math.PI / 2;
        d.body.rotation.x = -Math.cos(Math.PI * u) * .95 * window * calm + Math.cos(clock + d.k * 2) * -.12 * (1 - window);
        d.tail.rotation.x = Math.sin(clock * 2 + d.k) * .3 * calm;
        if (u > .08 && !d.out) { d.out = true; wet(d, 8); }
        if (u > .92 && !d.in) { d.in = true; wet(d, 14); sound('splash'); }
      }
    },
    reset() { angle = clock = 0; for (const d of pod) { d.leap = d.wait = -1; d.again = d.out = d.in = false; } },
  };
}

/** Three gulls circling over the swimmers. Tap: they call, swoop low and flap up again. */
export function createGulls({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, y, z, radius = 3 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Gulls', x, y, z);
  const white = matte(0xffffff), grey = matte(0x9aa6b4), beak = matte(0xf2b030), black = matte(0x222222);
  const wingShape = new THREE.BoxGeometry(.8, .03, .26).translate(.4, 0, 0);
  const birds = [0, 1, 2].map(k => {
    const bird = addGroup(THREE, root, 'Gull');
    mesh(kit.round, white, 0, 0, 0, .14, .13, .34, bird);
    mesh(kit.round, white, 0, .08, .34, .11, .11, .12, bird);
    mesh(new THREE.ConeGeometry(.04, .16, 5).rotateX(Math.PI / 2), beak, 0, .06, .5, 1, 1, 1, bird);
    mesh(kit.box, white, 0, 0, -.4, .16, .02, .2, bird);
    for (const s of [-1, 1]) mesh(kit.round, black, s * .07, .11, .4, .02, .02, .02, bird);
    const wings = [-1, 1].map(s => {
      const wing = addGroup(THREE, bird, 'Gull wing', s * .08, .04, .03);
      mesh(wingShape, grey, 0, 0, 0, s, 1, 1, wing);
      return { wing, s };
    });
    return { bird, wings, k };
  });
  const hit = createHitBox(THREE, root, { radius: radius + .4, name: 'gulls hit area' });
  hit.scale.y = .35;
  let angle = 0, flap = 0, swoop = 0, want = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = hold(t, [0, .6], .3); }, rest() { want = 0; } });
  return {
    id: 'gulls', object: root, hit,
    onTap() { reaction.trigger(); sound('gull'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      swoop = ease(swoop, want, dt, 5, 1.6);
      angle -= dt * (.4 + swoop * .5) * calm;
      flap += dt * (3.4 + swoop * 3);
      for (const { bird, wings, k } of birds) {
        const a = angle + k / 3 * TAU, r = radius * (.75 + k * .12);
        bird.position.set(Math.sin(a) * r, k * .35 - swoop * (1.3 - k * .2) + Math.sin(flap * .3 + k) * .1, Math.cos(a) * r);
        bird.rotation.set(0, a - Math.PI / 2, .2);
        for (const { wing, s } of wings) wing.rotation.z = s * (.12 + Math.sin(flap + k * 1.4) * .38 * calm);
      }
    },
    reset() { reaction.reset(); angle = flap = swoop = want = 0; },
  };
}

const FOLK = Object.freeze([['teacher', -3.4, 2.5], ['boy', -2.1, 3.1], ['farmer', -.9, 2.3], ['girl', .3, 3.2], ['lady', 1.5, 2.4], ['badger', 2.8, 2.6]]);

/**
 * The village shore (`toShore` radians, `distance` from the centre): a sandy bay, houses
 * with lit windows, the lighthouse, and villagers on the beach. The grown-ups hold
 * lanterns: `light(k)` (0..1) lights them one after another. Tap the villagers: they
 * cheer, wave and lift their lanterns high.
 */
const ISLE = Object.freeze({ z: -6, depth: 12 });
export function createHomeShore(ctx, { toShore, distance }) {
  const { THREE, scene, kit, sound = () => {}, reducedMotion } = ctx;
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Village shore', Math.sin(toShore) * distance, .35, Math.cos(toShore) * distance, toShore + Math.PI); // +z here looks out to sea
  const local = { ...ctx, scene: root };
  const sand = new THREE.Color(0xe6cf9c), wet = new THREE.Color(0xa89878), grass = new THREE.Color(0x86a866);
  // A rounded island with a wavy waterline: `edge` is 1 at the rim of the flat ground,
  // and beyond it the sand slopes down under the sea.
  const edge = (x, z) => { const u = x / 18, v = (z - ISLE.z) / ISLE.depth, a = Math.atan2(v, u); return Math.hypot(u, v) / (1 + .06 * Math.sin(3 * a + 1) + .04 * Math.sin(7 * a + 2)); };
  root.add(createGroundMesh(THREE, {
    size: [56, 40], segments: [84, 60], offsetZ: -ISLE.z, name: 'Home beach',
    height: (x, z) => -1.6 * smooth((edge(x, z) - 1) / .2),
    tint: (x, z, color) => (edge(x, z) > .96 ? color.copy(wet) : z < -1 + Math.sin(x * .6) * .6 && edge(x, z) < .86 ? color.copy(grass) : color.copy(sand)),
  }));
  createVillage(local, { center: [0, -4], inner: 6.5, outer: 12, count: 15, seed: 8, night: true, clear: [[-1.45, 1.45]] });
  const lighthouse = createLighthouse(local, { x: -11, z: 1, aim: [0, distance] });

  const crowd = addGroup(THREE, root, 'Villagers');
  const folk = FOLK.map(([kind, x, z]) => createVillager({ ...ctx, scene: crowd, sound: () => {} }, kind, { x, z, yaw: -x * .06 }));
  const dim = new THREE.Color(0x5a5448), warm = new THREE.Color(0xffc860);
  const lamp = (parent, x, y, z, frame) => {
    const holder = addGroup(THREE, parent, 'Lantern', x, y, z);
    mesh(kit.box, frame, 0, -.06, 0, .2, .04, .2, holder); mesh(kit.box, frame, 0, -.4, 0, .2, .04, .2, holder);
    const glass = mesh(kit.box, new THREE.MeshBasicMaterial({ color: 0x5a5448 }), 0, -.23, 0, .16, .3, .16, holder);
    glass.name = 'Lantern glass';
    const halo = mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0, depthWrite: false }), 0, -.23, 0, .5, .5, .5, holder);
    halo.name = 'Lantern halo';
    halo.raycast = () => {};
    return { holder, glass, halo };
  };
  const iron = matte(0x4a4038);
  const held = folk.filter(f => ['teacher', 'farmer', 'lady', 'badger'].includes(f.id)).map(f => ({ ...lamp(f.character.joints.get('leftWrist'), 0, -.1, .03, iron), turn: createRigRotator(f.character) }));
  const posts = [[-5.4, 3], [5.6, 3], [-7.4, 1.6], [7.6, 1.6]].map(([x, z]) => {
    mesh(new THREE.CylinderGeometry(.05, .08, 2, 5), iron, x, 1, z, 1, 1, 1, root);
    mesh(kit.box, iron, x, 2, z + .15, .07, .07, .4, root);
    return lamp(root, x, 2, z + .3, iron);
  });
  const lamps = [...held, ...posts];
  const hit = createHitBox(THREE, crowd, { radius: 2.2, y: 1, name: 'villagers hit area' });
  hit.position.z = 2.7;
  hit.scale.set(2.2, 1, .8);
  let lit = 0, cheer = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = hold(t, [0, .8]); }, rest() { want = 0; } });
  const onTap = () => { reaction.trigger(); for (const f of folk) f.onTap(); sound('hooray'); };
  return {
    root, lighthouse,
    villagers: { id: 'villagers', object: crowd, hit, onTap },
    light(k) { lit = k; },
    get lit() { return lit; },
    update(dt) {
      lighthouse.update(dt);
      reaction.update(dt);
      cheer = ease(cheer, want, dt, 5, 1.6);
      clock += dt * 4;
      const calm = reducedMotion?.() ? .4 : 1;
      for (const f of folk) f.update(dt);
      lamps.forEach(({ glass, halo }, k) => {
        const on = smooth(lit * lamps.length - k);
        glass.material.color.copy(dim).lerp(warm, on);
        halo.material.opacity = on * (.2 + .12 * cheer);
        halo.scale.setScalar(.42 + .12 * on + .06 * Math.sin(clock * .5 + k) * calm);
      });
      held.forEach(({ holder, turn }, k) => { // the lantern arm comes up as it is lit, higher in a cheer; the lantern hangs straight down
        const on = smooth(lit * lamps.length - k), lift = on * 1.1 + cheer * (.8 + Math.sin(clock + k) * .15 * calm);
        turn('leftShoulder', -lift); turn('leftElbow', .2 * on);
        holder.rotation.x = lift + .4 - .2 * on;
      });
    },
    reset() { lighthouse.reset(); reaction.reset(); for (const f of folk) f.reset(); lit = cheer = want = clock = 0; },
  };
}
