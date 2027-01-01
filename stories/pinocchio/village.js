import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// The village square of "Pinocchio" (scene 3, and the start of scene 4): a ring of
// tall plastered town houses with balconies and laundry, the school with its bell
// tower at the end of the school street, a striped puppet tent on the other side,
// a stone fountain with pigeons in the middle, market stalls, lamp posts, benches
// and pots of lemons and geraniums. Static parts are batched.
const TAU = Math.PI * 2;
const angleOf = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Town houses round the square, facing in (decoration, batched). `gaps` are angle
 * ranges kept open (streets and views); `facade` places Geppetto's own little
 * house with a puppet sign over the door.
 */
export function createTownHouses({ THREE, scene, kit }, { inner = 13, count = 22, seed = 31, gaps = [], facade = null } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Town houses');
  const walls = [0xf2d08a, 0xf0b070, 0xf6e0b0, 0xe89a6a, 0xf4c8b0, 0xe8d8a0].map(matte), roofs = [0xc8643c, 0xb85a36, 0xd47048].map(matte);
  const shutters = [0x4f8a5a, 0x3a6ab8, 0x8ab86a].map(matte), glass = matte(0x3a4a5a), door = matte(0x6a4a2a), stone = matte(0xcdbda6);
  const flowers = [0xe8404a, 0xf08aa0, 0xf6d83a].map(matte), leaf = matte(0x4f8a3a), cloth = [0xffffff, 0xf08aa0, 0x8ac8f0, 0xf6d83a].map(matte);
  // A hipped roof in five overlapping courses of tiles, with a cap on top.
  const courses = [];
  for (let c = 0; c < 5; c++) courses.push([.79 - c * .155, -.27 + c * .105], [.79 - c * .155 - .012, -.235 + c * .105]);
  const hip = new THREE.LatheGeometry([[0, -.27], ...courses, [.03, .26], [0, .28]].map(([r, y]) => new THREE.Vector2(r, y)), 4).rotateY(Math.PI / 4);
  const arch = new THREE.CylinderGeometry(.5, .5, 1, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), frame = matte(0xf8f0dc), brass = matte(0xd8a840);
  // A window with a pale frame, a cross of bars and a sill.
  const window = (x, y, z, w, h, house) => {
    mesh(kit.box, frame, x, y, z, w + .12, h + .12, .03, house);
    mesh(kit.box, glass, x, y, z + .012, w, h, .03, house);
    mesh(kit.box, frame, x, y, z + .024, .035, h, .03, house); mesh(kit.box, frame, x, y + h * .12, z + .024, w, .035, .03, house);
    mesh(kit.box, stone, x, y - h / 2 - .08, z + .05, w + .2, .06, .12, house);
  };
  // An arched door with a stone surround, planks and a knob.
  const entrance = (x, z, w, h, house) => {
    mesh(kit.box, stone, x, h / 2, z, w + .2, h, .04, house); mesh(arch, stone, x, h, z, w + .2, w + .2, .04, house);
    mesh(kit.box, door, x, h / 2, z + .02, w, h, .05, house); mesh(arch, glass, x, h + .02, z + .02, w - .06, w - .1, .05, house);
    for (const s of [-1, 0, 1]) mesh(kit.box, stone, x + s * w * .25, h / 2, z + .045, .012, h * .92, .012, house);
    mesh(kit.round, brass, x + w * .34, h * .48, z + .07, .035, .035, .035, house);
    mesh(kit.box, stone, x, .06, z + .2, w + .3, .12, .4, house);
  };
  const blocked = a => gaps.some(([from, to]) => a > from && a < to);
  for (let i = 0; i < count; i++) {
    const a = i / count * TAU + random() * .08;
    if (blocked(angleOf(a))) continue;
    const d = inner + random() * 1.5, w = 2.6 + random() * 1, h = 3.6 + random() * 2.4, dd = 3;
    const house = addGroup(THREE, group, 'Town house', Math.sin(a) * d, 0, Math.cos(a) * d, a + Math.PI);
    mesh(kit.box, walls[i % walls.length], 0, h / 2, 0, w, h, dd, house);
    mesh(hip, roofs[i % 3], 0, h + .3 * w / 1.5, 0, w * 1.05, w / 1.5, dd * 1.05, house);
    mesh(kit.box, stone, 0, .3, dd / 2 + .02, w + .04, .6, .04, house); // a stone plinth
    mesh(kit.box, stone, 0, h - .06, 0, w + .14, .14, dd + .14, house); // the cornice
    for (let k = 0; k < Math.floor(h / .62); k++) for (const s of [-1, 1]) mesh(kit.box, stone, s * (w / 2 - (k % 2 ? .1 : .15)), .76 + k * .58, dd / 2 + .02, k % 2 ? .22 : .32, .34, .05, house); // corner stones
    entrance(-w * .2, dd / 2 + .02, .62, 1.3, house);
    // Upper windows with shutters, a flower box under each.
    for (const s of [-1, 1]) for (const fy of h > 4.6 ? [2.4, 3.8] : [2.5]) {
      window(s * w * .25, fy, dd / 2 + .01, .44, .62, house);
      for (const t of [-1, 1]) mesh(kit.box, shutters[i % 3], s * w * .25 + t * .37, fy, dd / 2 + .04, .17, .7, .04, house);
      mesh(kit.box, matte(0x8a5a34), s * w * .25, fy - .38, dd / 2 + .1, .5, .12, .16, house);
      for (let k = 0; k < 3; k++) mesh(kit.facet, k === 1 ? leaf : flowers[(i + k) % 3], s * w * .25 + (k - 1) * .15, fy - .26, dd / 2 + .12, .08, .08, .08, house);
    }
    // A ground-floor window, some with an awning.
    window(w * .22, 1.05, dd / 2 + .01, .62, .7, house);
    if (i % 3 === 0) for (let k = 0; k < 4; k++) mesh(kit.box, cloth[k % 2 ? 0 : 1 + (i % 3)], w * .2 - .3 + k * .2, 1.55, dd / 2 + .32, .2, .04, .6, house).rotation.x = .45;
    if (i % 4 === 1) { // a little balcony
      mesh(kit.box, stone, 0, 2.05, dd / 2 + .3, w * .5, .08, .6, house);
      for (let k = 0; k < 5; k++) mesh(kit.box, matte(0x3a3a3a), -w * .22 + k * w * .11, 2.3, dd / 2 + .58, .03, .45, .03, house);
    }
    if (random() > .5) mesh(kit.box, walls[(i + 2) % walls.length], w * .3, h + .55, -dd * .2, .35, .7, .35, house); // chimney
  }
  if (facade) { // Geppetto's house: a small workshop with a carved puppet sign over the door
    const { x, z, yaw } = facade;
    const house = addGroup(THREE, group, "Geppetto's house", x, 0, z, yaw);
    mesh(kit.box, matte(0xf2e2c0), 0, 1.6, 0, 3.4, 3.2, 3, house);
    mesh(hip, matte(0xb85a36), 0, 3.5, 0, 3.6, 1.8, 3.2, house);
    entrance(0, 1.51, .9, 1.5, house);
    mesh(kit.box, stone, 0, 3.14, 0, 3.54, .14, 3.14, house);
    mesh(new THREE.CylinderGeometry(.42, .42, .04, 14).rotateX(Math.PI / 2), glass, 0, 2.55, 1.52, 1, 1, 1, house);
    mesh(kit.box, matte(0x6a4a2a), .95, 2.1, 1.5, .05, .05, .7, house); // the sign's iron arm
    const sign = addGroup(THREE, house, 'Puppet sign', .95, 1.8, 1.85);
    mesh(kit.box, matte(0xa87a4a), 0, 0, 0, .05, .5, .55, sign);
    mesh(kit.round, matte(0xe8c48e), .03, .1, 0, .02, .09, .09, sign);
    mesh(kit.box, matte(0x5fae4a), .03, -.07, 0, .02, .14, .12, sign);
    mesh(kit.box, matte(0xe8c48e), .03, .1, .1, .02, .02, .08, sign); // the long nose
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/**
 * The square's furniture (decoration, batched): lamp posts, benches, potted lemon
 * trees and geraniums, barrels and crates, a well-worn cart wheel.
 */
export function createSquareDecor({ THREE, scene, kit }, { lamps = [], benches = [], pots = [], crates = [] }) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, scene, 'Square decor');
  const iron = matte(0x3a3a3a), wood = matte(0x9a6a40), terracotta = matte(0xc86a3a), leaf = matte(0x3f8a3a), lemon = matte(0xf6d83a), lampGlass = matte(0xfff0c0);
  const red = matte(0xe8404a);
  for (const { x, z } of lamps) {
    mesh(new THREE.CylinderGeometry(.06, .1, 3, 6), iron, x, 1.5, z, 1, 1, 1, group);
    mesh(kit.box, iron, x, 3, z, .5, .04, .04, group);
    mesh(new THREE.CylinderGeometry(.1, .16, .3, 6), lampGlass, x + .22, 2.8, z, 1, 1, 1, group);
    mesh(new THREE.ConeGeometry(.2, .14, 6), iron, x + .22, 3.02, z, 1, 1, 1, group);
  }
  for (const { x, z, yaw = 0 } of benches) {
    const bench = addGroup(THREE, group, 'Bench', x, 0, z, yaw);
    for (let k = 0; k < 4; k++) mesh(kit.box, wood, 0, .45, -.17 + k * .115, 1.6, .05, .095, bench);
    for (let k = 0; k < 3; k++) mesh(kit.box, wood, 0, .66 + k * .125, -.24 - k * .025, 1.6, .1, .04, bench).rotation.x = -.18;
    for (const s of [-1, 1]) mesh(kit.box, iron, s * .7, .22, 0, .06, .45, .4, bench);
  }
  for (const { x, z, kind } of pots) {
    mesh(new THREE.CylinderGeometry(.32, .24, .45, 8), terracotta, x, .22, z, 1, 1, 1, group);
    if (kind === 'lemon') {
      mesh(new THREE.CylinderGeometry(.04, .06, .7, 5), wood, x, .75, z, 1, 1, 1, group);
      mesh(kit.round, leaf, x, 1.25, z, .45, .42, .45, group);
      for (let k = 0; k < 4; k++) { const b = k / 4 * TAU; mesh(kit.facet, lemon, x + Math.sin(b) * .4, 1.2 + (k % 2) * .15, z + Math.cos(b) * .4, .07, .09, .07, group); }
    } else {
      mesh(kit.round, leaf, x, .55, z, .32, .22, .32, group);
      for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; mesh(kit.facet, red, x + Math.sin(b) * .2, .7, z + Math.cos(b) * .2, .07, .07, .07, group); }
    }
  }
  for (const { x, z, yaw = 0 } of crates) {
    const pile = addGroup(THREE, group, 'Crates', x, 0, z, yaw);
    mesh(kit.box, wood, 0, .25, 0, .6, .5, .5, pile);
    mesh(kit.box, matte(0x8a5a34), .55, .25, .1, .5, .5, .5, pile).rotation.y = .3;
    mesh(new THREE.CylinderGeometry(.28, .28, .7, 10), matte(0x7a5030), -.55, .35, -.1, 1, 1, 1, pile);
    for (let k = 0; k < 6; k++) mesh(kit.facet, k % 2 ? lemon : matte(0xf08a2a), -.15 + (k % 3) * .15, .55, -.1 + Math.floor(k / 3) * .15, .07, .07, .07, pile);
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/**
 * The stone fountain in the middle of the square, with a dolphin-free original
 * design: a round basin, a fluted column and a shell bowl that spills water, and
 * four pigeons on the rim. Tap: the spray jumps up high and the pigeons fly a
 * circle round it and land again.
 */
export function createFountain({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, radius = 1.6 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Fountain', x, 0, z);
  const water = new THREE.MeshLambertMaterial({ color: 0x6ac0e0, transparent: true, opacity: .8, flatShading: true });
  const turned = (profile, sides) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), sides);
  const marble = new THREE.MeshLambertMaterial({ color: 0xddd1bb }), shade = new THREE.MeshLambertMaterial({ color: 0xb8a890 });
  mesh(turned([[radius + .5, 0], [radius + .5, .1], [radius + .22, .1], [radius + .22, .2], [radius + .02, .2], [radius - .04, .46], [radius + .06, .52], [radius + .1, .58], [radius + .06, .64], [radius - .12, .64], [radius - .15, .56], [radius - .15, .3]], 8), shade, 0, 0, 0, 1, 1, 1, root).name = 'Fountain basin'; // two steps and an eight-sided basin
  mesh(new THREE.CylinderGeometry(radius - .15, radius - .15, .05, 24), water, 0, .5, 0, 1, 1, 1, root);
  mesh(turned([[.42, .5], [.4, .62], [.24, .7], [.17, .95], [.2, 1.2], [.15, 1.45], [.22, 1.62], [.2, 1.72], [.5, 1.86], [.78, 2.04], [.8, 2.1], [.74, 2.1], [.6, 2.02], [0, 1.98]], 16), marble, 0, 0, 0, 1, 1, 1, root); // a turned column and a shell bowl
  for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU; mesh(kit.round, shade, Math.sin(a) * .8, 2.08, Math.cos(a) * .8, .1, .05, .1, root); } // the bowl's scallops
  mesh(new THREE.CylinderGeometry(.66, .66, .04, 16), water, 0, 2.06, 0, 1, 1, 1, root);
  mesh(turned([[.16, 2.05], [.09, 2.14], [.07, 2.36], [.13, 2.46], [.15, 2.58], [.08, 2.7], [0, 2.74]], 12), marble, 0, 0, 0, 1, 1, 1, root);
  // Rings that spread on the water where it falls, and drops that leap from the bowl.
  const rippleMaterial = new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: .5, depthWrite: false });
  const ripples = [0, 1, 2].map(k => { const ring = mesh(new THREE.RingGeometry(.94, 1, 24).rotateX(-Math.PI / 2), rippleMaterial, 0, .532, 0, 1, 1, 1, root); ring.name = 'Ripple'; ring.raycast = () => {}; return { ring, k }; });
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035, 0), new THREE.MeshBasicMaterial({ color: 0xe4f8ff, transparent: true, opacity: .8, depthWrite: false }), 32);
  drops.name = 'Fountain drops'; drops.raycast = () => {}; drops.frustumCulled = false;
  root.add(drops);
  const dropAt = new THREE.Matrix4();
  // The spray (a tall soft cone) and falling curtains from the bowl.
  const spray = new THREE.Mesh(new THREE.ConeGeometry(.16, 1, 8, 1, true).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: 0xbfe8f6, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }));
  spray.name = 'Fountain spray';
  spray.position.set(0, 2.7, 0);
  spray.rotation.x = Math.PI;
  root.add(spray);
  const curtain = mesh(new THREE.CylinderGeometry(.8, 1.02, 1.5, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0xbfe8f6, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false }), 0, 1.32, 0, 1, 1, 1, root);
  curtain.name = 'Fountain curtain';
  // Pigeons on the rim.
  const grey = matte(0x9aa0b0), dark = matte(0x6a7080), pink = matte(0xe89aa0);
  const pigeons = [0, 1, 2, 3].map(k => {
    const a0 = k / 4 * TAU + .4;
    const bird = addGroup(THREE, root, 'Pigeon', 0, 0, 0);
    mesh(kit.round, grey, 0, .14, 0, .13, .12, .2, bird);
    mesh(kit.round, dark, 0, .26, .14, .08, .08, .08, bird);
    mesh(kit.facet, pink, 0, .25, .23, .025, .02, .05, bird);
    mesh(kit.box, dark, 0, .14, -.2, .12, .03, .14, bird);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Pigeon wing', s * .11, .18, 0); mesh(kit.box, grey, s * .1, 0, 0, .2, .02, .16, wing); return { wing, s }; });
    return { bird, wings, a0, k };
  });
  const hit = createHitBox(THREE, root, { radius: radius + .2, y: 1, name: 'fountain hit area' });
  const at = new THREE.Vector3();
  let clock = 0, jet = 0, jetWant = 0, fly = 0, flyWant = 0, orbit = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { jetWant = pulse(t); flyWant = pulse(Math.min(1, t * 1.15)); }, rest() { jetWant = flyWant = 0; } });
  return {
    id: 'fountain', object: root, hit,
    onTap() { reaction.trigger(); sound('fountain'); sparkles?.emit(at.set(x, 3.2, z), { amount: 16, spread: .5, speed: .9, size: .08, life: 1.4, tint: 0xd0f0ff }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      jet += Math.max(-dt * 2.4, Math.min(dt * 2.4, (jetWant - jet) * Math.min(1, dt * 6)));
      fly += Math.max(-dt * 2, Math.min(dt * 2, (flyWant - fly) * Math.min(1, dt * 6)));
      clock += dt; orbit += dt * 1.6 * calm * fly; // the circle advances only while they fly
      spray.scale.set(1 + jet * .3, -(.5 + Math.sin(clock * 6) * .04 + jet * 1.6), 1 + jet * .3);
      curtain.scale.set(1, 1 + Math.sin(clock * 4) * .05, 1);
      for (const { ring, k } of ripples) { const u = (clock * .35 * calm + k / 3) % 1; ring.scale.setScalar(.75 + u * (radius - .95)); ring.visible = u < .96; }
      for (let i = 0; i < 32; i++) { // out over the rim of the bowl and down into the basin
        const u = (clock * .9 * calm + i * .618) % 1, a = i * 2.4, r = .74 + u * (.34 + jet * .12), size = 1 - u * .35;
        drops.setMatrixAt(i, dropAt.makeScale(size, size * 1.5, size).setPosition(Math.sin(a) * r, 2.1 + u * (.5 + jet * 1.6) - u * u * (2.05 + jet * 1.6), Math.cos(a) * r));
      }
      drops.instanceMatrix.needsUpdate = true;
      for (const { bird, wings, a0, k } of pigeons) {
        const a = a0 + orbit, r = radius + fly * 1.2;
        bird.position.set(Math.sin(a) * r, .6 + fly * (2.4 + k * .3) + Math.abs(Math.sin(clock * 2 + k)) * .03 * (1 - fly), Math.cos(a) * r);
        bird.rotation.y = a + Math.PI / 2 + Math.PI / 2 * (1 - fly); // facing out on the rim, along the circle in flight
        for (const { wing, s } of wings) wing.rotation.z = s * fly * (.3 + Math.sin(clock * 10) * .45);
      }
    },
    reset() { reaction.reset(); jet = jetWant = fly = flyWant = orbit = 0; },
  };
}

/**
 * The school at the end of the school street: a yellow building with a clock and a
 * little bell tower. Tap: the school bell swings and rings, birds fly up off the roof.
 */
export function createSchool({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'School', x, 0, z, yaw);
  const wall = matte(0xf6d88a), trim = matte(0xf6f0e0), roof = matte(0xc8643c), glass = matte(0x3a4a5a), door = matte(0x3a6ab8);
  const body = addGroup(THREE, root, 'School building');
  mesh(kit.box, wall, 0, 2.2, 0, 8, 4.4, 4, body);
  mesh(new THREE.CylinderGeometry(0, 2.9, 1.6, 4, 1).rotateY(Math.PI / 4), roof, 0, 5.2, 0, 1.95, 1, 1, body);
  mesh(kit.box, trim, 0, 4.45, 2.02, 8.1, .15, .05, body);
  mesh(kit.box, door, 0, 1, 2.02, 1.3, 2, .05, body);
  mesh(kit.box, trim, 0, 2.1, 2.04, 1.6, .2, .06, body);
  for (const s of [-3, -1.8, 1.8, 3]) for (const fy of [1.3, 3.2]) mesh(kit.box, glass, s, fy, 2.02, .7, .9, .04, body);
  for (let k = 0; k < 3; k++) mesh(kit.box, matte(0xcdbda6), 0, .1 + k * .1, 2.3 + (2 - k) * .2, 2.4 - k * .3, .1, .4, body); // steps
  // A big round clock and the word board.
  mesh(new THREE.CylinderGeometry(.5, .5, .06, 16).rotateX(Math.PI / 2), trim, 0, 3.4, 2.04, 1, 1, 1, body);
  mesh(kit.box, matte(0x3a3a3a), 0, 3.5, 2.08, .04, .32, .02, body);
  mesh(kit.box, matte(0x3a3a3a), .1, 3.4, 2.08, .22, .04, .02, body);
  mesh(kit.box, matte(0x5a8a5a), 0, 2.55, 2.04, 1.8, .4, .04, body);
  for (let k = 0; k < 6; k++) mesh(kit.box, trim, -.6 + k * .24, 2.55, 2.07, .14, .18, .02, body); // "SCHOOL" letters as blocks
  // The bell tower.
  const tower = addGroup(THREE, root, 'Bell tower', 0, 6, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(kit.box, trim, sx * .55, .7, sz * .55, .14, 1.4, .14, tower);
  mesh(kit.box, wall, 0, 0, 0, 1.4, .3, 1.4, tower);
  mesh(new THREE.ConeGeometry(1.05, 1, 4).rotateY(Math.PI / 4), roof, 0, 1.9, 0, 1, 1, 1, tower);
  const bell = addGroup(THREE, tower, 'School bell', 0, 1.25, 0);
  mesh(new THREE.CylinderGeometry(.14, .38, .55, 10, 1, true), new THREE.MeshLambertMaterial({ color: 0xd8a840, side: THREE.DoubleSide, flatShading: true }), 0, -.3, 0, 1, 1, 1, bell);
  mesh(kit.round, matte(0xa8782a), 0, -.55, 0, .07, .07, .07, bell);
  batchStaticMeshes(THREE, body);
  // Birds on the roof ridge.
  const birds = [0, 1, 2, 3, 4].map(k => {
    const bird = addGroup(THREE, root, 'Roof bird', -2.4 + k * 1.2, 5.9, .2);
    mesh(kit.round, matte(0x6a5a4a), 0, 0, 0, .12, .1, .16, bird);
    mesh(kit.round, matte(0xe8a060), 0, .02, .1, .07, .06, .05, bird);
    return { bird, k, home: bird.position.clone() };
  });
  const hit = createHitBox(THREE, tower, { radius: 1.3, y: .9, name: 'school bell hit area' });
  const at = new THREE.Vector3();
  let clock = 0, ring = 0, want = 0, swing = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'school-bell', object: tower, hit,
    onTap() { reaction.trigger(); sound('schoolBell'); sparkles?.emit(tower.localToWorld(at.set(0, 1, 0)), { amount: 12, spread: .7, speed: .7, size: .1, life: 1.6, tint: 0xffe6a0 }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      ring += Math.max(-dt * 2.4, Math.min(dt * 2.4, (want - ring) * Math.min(1, dt * 6)));
      clock += dt; swing += dt * 4;
      bell.rotation.z = Math.sin(swing) * .5 * ring * calm;
      for (const { bird, k, home } of birds) {
        const a = clock * .9 + k * 1.3;
        bird.position.set(home.x + Math.sin(a) * 2 * ring, home.y + ring * (2 + k * .4) + Math.abs(Math.sin(clock * 3 + k)) * .04, home.z + Math.cos(a) * 1.5 * ring);
      }
    },
    reset() { reaction.reset(); ring = want = 0; },
  };
}

/**
 * The striped puppet tent across the square (scene 4 happens inside): red and
 * cream stripes, pennants and a little stage window. Tap: the curtains part and a
 * tiny puppet pops up and bows; the pennants flutter.
 */
export function createPuppetTent({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Puppet tent', x, 0, z, yaw);
  const red = matte(0xd8403a), cream = matte(0xf6ecd8), gold = matte(0xe8b840), pole = matte(0x6a4a2a);
  const shell = addGroup(THREE, root, 'Tent shell');
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * TAU;
    const panel = mesh(new THREE.CylinderGeometry(2.2, 2.2, 3, 1, 1, true, a, TAU / 12), k % 2 ? cream : red, 0, 1.5, 0, 1, 1, 1, shell);
    panel.material = panel.material.clone(); panel.material.side = THREE.DoubleSide;
    mesh(new THREE.ConeGeometry(2.5, 2, 1, 1, true, a, TAU / 12), k % 2 ? red : cream, 0, 4, 0, 1, 1, 1, shell);
  }
  mesh(new THREE.CylinderGeometry(.05, .05, 1.4, 5), pole, 0, 5.4, 0, 1, 1, 1, shell);
  mesh(new THREE.TorusGeometry(2.25, .08, 4, 20).rotateX(Math.PI / 2), gold, 0, 3, 0, 1, 1, 1, shell);
  // The stage window facing out, with a gold frame.
  mesh(kit.box, matte(0x3a1a2a), 0, 1.9, 2.18, 1.4, 1, .05, shell);
  mesh(kit.box, gold, 0, 2.45, 2.2, 1.6, .12, .06, shell);
  mesh(kit.box, gold, 0, 1.35, 2.2, 1.6, .12, .06, shell);
  mesh(kit.box, matte(0xf6f0e0), 0, 2.75, 2.2, 1.2, .3, .04, shell); // a sign
  batchStaticMeshes(THREE, shell);
  const curtains = [-1, 1].map(s => { const c = addGroup(THREE, root, 'Tent curtain', s * .35, 1.9, 2.24); mesh(kit.box, matte(0x9a2a3a), 0, 0, 0, .7, .98, .04, c); return { c, s }; });
  const puppet = addGroup(THREE, root, 'Tiny puppet', 0, 1.4, 2.1);
  mesh(kit.round, matte(0xf0c8a8), 0, .5, 0, .15, .15, .15, puppet);
  mesh(kit.box, matte(0x3a7ac0), 0, .25, 0, .22, .28, .14, puppet);
  mesh(new THREE.ConeGeometry(.14, .3, 6), matte(0xf2c23a), 0, .74, 0, 1, 1, 1, puppet);
  const pennants = addGroup(THREE, root, 'Pennants', 0, 5.6, 0);
  const flags = [];
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU;
    const flag = addGroup(THREE, pennants, 'Pennant', Math.sin(a) * 1.3, -.9 - (k % 2) * .1, Math.cos(a) * 1.3, a);
    mesh(new THREE.ConeGeometry(.14, .4, 3).rotateZ(Math.PI), [red, gold, cream][k % 3], 0, -.15, 0, 1, 1, .3, flag);
    flags.push(flag);
  }
  const hit = createHitBox(THREE, root, { radius: 2.4, y: 2.2, name: 'puppet tent hit area' });
  const at = new THREE.Vector3();
  let clock = 0, show = 0, want = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'puppet-tent', object: root, hit,
    onTap() { reaction.trigger(); sound('tent'); sparkles?.emit(root.localToWorld(at.set(0, 2.6, 2.4)), { amount: 14, spread: .5, speed: .7, size: .1, life: 1.5, tint: 0xffd0a0 }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      show += Math.max(-dt * 2.4, Math.min(dt * 2.4, (want - show) * Math.min(1, dt * 6)));
      clock += dt;
      for (const { c, s } of curtains) { c.position.x = s * (.35 + show * .45); c.scale.x = 1 - show * .6; }
      puppet.position.y = 1.4 + show * .55;
      puppet.rotation.x = Math.sin(Math.PI * Math.max(0, show - .5) * 2) * .5;
      flags.forEach((flag, k) => { flag.rotation.x = Math.sin(clock * 3 + k) * (.1 + show * .35) * calm; });
    },
    reset() { reaction.reset(); show = want = 0; },
  };
}

/**
 * A washing line strung between two houses across a lane, with shirts, socks and a
 * striped sheet. Tap: a gust makes the washing flap and a sock flies a loop.
 */
export function createLaundry({ THREE, scene, kit, sound = () => {}, reducedMotion }, { from, to, y = 4 }) {
  const { mesh, matte } = kit;
  const [x0, z0] = from, [x1, z1] = to;
  const root = addGroup(THREE, scene, 'Washing line', (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2);
  const length = Math.hypot(x1 - x0, z1 - z0);
  mesh(kit.box, matte(0xf6f0e0), 0, 0, 0, length, .02, .02, root);
  const colors = [0xffffff, 0x8ac8f0, 0xf08aa0, 0xf6d83a, 0x8ab86a, 0xe8404a];
  const items = [];
  const count = Math.max(4, Math.floor(length / .8));
  for (let k = 0; k < count; k++) {
    const piece = addGroup(THREE, root, 'Washing', -length / 2 + (k + .5) * length / count, 0, 0);
    const small = k % 3 === 2;
    const cloth = mesh(kit.box, matte(colors[k % colors.length]), 0, small ? -.18 : -.35, 0, small ? .14 : .5, small ? .36 : .7, .03, piece);
    cloth.material = cloth.material.clone(); cloth.material.side = THREE.DoubleSide;
    items.push({ piece, k });
  }
  const hit = createHitBox(THREE, root, { radius: Math.min(1.6, length / 2), y: -.3, name: 'washing hit area' });
  let clock = 0, gust = 0, want = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'laundry', object: root, hit,
    onTap() { reaction.trigger(); sound('laundry'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      gust += Math.max(-dt * 2.4, Math.min(dt * 2.4, (want - gust) * Math.min(1, dt * 6)));
      clock += dt;
      for (const { piece, k } of items) piece.rotation.x = (Math.sin(clock * 1.5 + k * .9) * .08 + gust * (.7 + Math.sin(clock * 7 + k) * .2)) * calm;
    },
    reset() { reaction.reset(); gust = want = 0; },
  };
}

/**
 * A wooden signpost pointing to the school (Chirp the cricket perches on its top
 * arm in scene 3). Returns the group to parent Chirp to, and the arm's top height.
 */
export function createSignpost({ THREE, scene, kit }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Signpost', x, 0, z, yaw);
  const wood = matte(0x9a6a40), board = matte(0xe8d0a0), dark = matte(0x5a3a24);
  mesh(kit.box, wood, 0, .9, 0, .14, 1.8, .14, root);
  mesh(kit.box, board, .35, 1.55, 0, .9, .26, .06, root);
  mesh(new THREE.ConeGeometry(.13, .22, 3).rotateZ(-Math.PI / 2), board, .9, 1.55, 0, 1, 1, .5, root);
  mesh(kit.box, board, -.3, 1.15, 0, .8, .24, .06, root);
  mesh(new THREE.ConeGeometry(.12, .2, 3).rotateZ(Math.PI / 2), board, -.8, 1.15, 0, 1, 1, .5, root);
  for (let k = 0; k < 4; k++) mesh(kit.box, dark, .1 + k * .16, 1.55, .035, .1, .1, .01, root); // little painted letters
  mesh(kit.box, matte(0xcdbda6), 0, .08, 0, .5, .16, .5, root);
  return { root, top: 1.68 };
}

/**
 * The second-hand stall where Geppetto sold his coat: a little wooden stall with a
 * striped awning, folded clothes and hats; the coat hangs from its front beam.
 */
export function createClothesStall({ THREE, scene, kit }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Clothes stall', x, 0, z, yaw);
  const wood = matte(0x9a6a40);
  mesh(kit.box, wood, 0, .45, 0, 1.8, .9, .7, root);
  for (const s of [-1, 1]) mesh(kit.box, wood, s * .85, 1.4, .3, .08, 2.8, .08, root);
  mesh(kit.box, wood, 0, 2.75, .3, 1.8, .08, .08, root); mesh(kit.box, wood, 0, 2.3, .34, 1.8, .06, .06, root); // the rail the coat hangs from
  for (let k = 0; k < 7; k++) mesh(kit.box, matte(k % 2 ? 0xf6ecd8 : 0x4f8a5a), -.78 + k * .26, 2.85, .1, .26, .04, .8, root).rotation.x = -.25;
  const cloths = [0xe8404a, 0x8ac8f0, 0xf6d83a, 0xf6ecd8, 0x8a6ad0];
  for (let k = 0; k < 5; k++) mesh(kit.box, matte(cloths[k]), -.6 + k * .3, .95 + (k % 2) * .06, 0, .26, .1 + (k % 2) * .06, .4, root);
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.16, .16, .1, 10), matte(s > 0 ? 0x3a3a3a : 0x7a5a3a), s * .55, 1.08, -.2, 1, 1, 1, root); mesh(new THREE.CylinderGeometry(.25, .25, .02, 10), matte(s > 0 ? 0x3a3a3a : 0x7a5a3a), s * .55, 1.03, -.2, 1, 1, 1, root); }
  batchStaticMeshes(THREE, root);
  // Where the coat hangs (world space), for createCoatPeg.
  const hook = root.localToWorld(new THREE.Vector3(0, 2.26, .4));
  return { root, hook: { x: hook.x, y: hook.y, z: hook.z, yaw } };
}
