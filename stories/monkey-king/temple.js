import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addBirds, addBush, addButterflies } from './decor.js';
import { createBambooGrove, createFlowers, createPine } from './flora.js';
import { createPatternGround, hash2, waves } from './ground.js';

// The mountain temple of Master Subodhi (scene 3): a paved courtyard on a terrace high
// in the misty peaks. Stone stairs climb up to it from the south through a red gate;
// the great hall with its jade roof stands to the north; a bell pavilion, an incense
// burner, wooden training dummies, stone lanterns, banners and a lotus pond fill the
// courtyard; twisted pines, bamboo and clouds of mist ring the terrace.
const TAU = Math.PI * 2;
export const TEMPLE_LAYOUT = Object.freeze({
  hall: { x: 0, z: -19, width: 15, depth: 6 },
  gate: { z: 16.6, half: 2.3 },
  stairs: { from: 17, to: 23.5, half: 1.5, drop: .6 },
  paving: { half: 10, back: -14, front: 16 },
  bell: [-9.2, -5.6], incense: [0, -7.4], pond: { x: 8.2, z: -6.6, r: 2.1 },
  dummies: [[6.6, -1.4, -.6], [8.2, 2.2, -1.1]],
  lanterns: [[-3.4, -9.6], [3.4, -9.6], [-5.2, 10.6], [5.2, 10.6], [-8.6, 3.6], [8.8, 6.2]],
  banners: [[-6.4, -10.8], [6.4, -10.8]],
  lions: [[-3.6, 15.6], [3.6, 15.6]],
  pines: [[-14.4, -9], [15.6, -4.2], [-16.4, 3.4], [13.8, 9.6], [-11.8, 12.4], [11.2, -13.6], [-7.4, -16.4]],
  bamboo: [[-17.2, -3], [17, 2], [-15.6, 8.6], [16.2, -9.4], [-12.8, -14.2], [9.6, 15.4]],
});
const L = TEMPLE_LAYOUT;

/** The terrace: flat inside, stairs and a steep slope falling away south of the gate, a drop beyond r 18. */
export function templeTerrain(x, z) {
  const st = L.stairs;
  let h = 0;
  if (z > st.from) h = Math.abs(x) < st.half + .4 ? -(z - st.from) * st.drop : -(z - st.from) * 1.5;
  const r = Math.hypot(x, z);
  if (r > 18.5 && !(Math.abs(x) < 4 && z > 0)) h = Math.min(h, -(r - 18.5) * 1.4);
  return Math.max(h, -12);
}

/** The height the camera must clear at (x, z): the terrain and the tall pieces of the set. */
export function templeGround(x, z) {
  let h = Math.max(templeTerrain(x, z), 0);
  const { hall, gate } = L;
  if (Math.abs(x - hall.x) < hall.width / 2 + 2 && z < hall.z + hall.depth / 2 + 2) h = Math.max(h, 9.5);
  if (Math.abs(x) < gate.half + 1.2 && Math.abs(z - gate.z) < 1) h = Math.max(h, 5.4);
  if (Math.hypot(x - L.bell[0], z - L.bell[1]) < 2.4) h = Math.max(h, 5.2);
  if (Math.hypot(x - L.incense[0], z - L.incense[1]) < 1) h = Math.max(h, 1.8);
  if (L.lanterns.some(([lx, lz]) => Math.hypot(x - lx, z - lz) < .6)) h = Math.max(h, 1.7);
  if (L.banners.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < .6)) h = Math.max(h, 4);
  if (L.dummies.some(([dx, dz]) => Math.hypot(x - dx, z - dz) < .7)) h = Math.max(h, 1.8);
  if (L.lions.some(([lx, lz]) => Math.hypot(x - lx, z - lz) < .7)) h = Math.max(h, 1.6);
  const r = Math.hypot(x, z);
  if (r > 16.5) h = Math.max(h, (r - 16.5) * 3);
  return h;
}

/** Inside the paved courtyard (on whole slabs). */
const paved = (x, z) => Math.abs(x) < L.paving.half && z > L.paving.back && z < L.paving.front;

/** Colours for the floor: stone slabs with mossy grout, a pale central path, grass, rock on the slopes. */
function templeTint() {
  const slabs = [0xc9c1ae, 0xbdb5a2, 0xd2cab8, 0xb3ab98];
  const greens = [0x6fa04c, 0x7aac55, 0x84b55c, 0x6a9a4a];
  return (x, z, h) => {
    const y = templeTerrain(x, z);
    if (y < -.05) {
      if (Math.abs(x) < L.stairs.half + .4 && z > L.stairs.from) return h < .5 ? 0xa8a090 : 0xb4ac9c;
      return y < -3 ? (h < .5 ? 0x7a7466 : 0x86806e) : (h < .5 ? 0x8a8a6a : 0x6f8a4e);
    }
    if (Math.hypot(x - L.pond.x, z - L.pond.z) < L.pond.r + .5) return h < .5 ? 0x8a8070 : 0x948a78;
    if (paved(x, z)) {
      // Square slabs two grid cells wide (the grid stays square here), a pale path of
      // long slabs down the middle, and now and then a mossy slab.
      const u = Math.floor((x + 60) / 2), v = Math.floor((z + 60) / 2), k = hash2(u * 3.1, v * 1.7);
      if (Math.abs(x) < 2) return (v % 2 ? 0xe0d8c6 : 0xd6cebb);
      if (k < .06) return 0x9aa878;
      return slabs[Math.floor(k * slabs.length)];
    }
    if (h < .05) return 0xb6d87a;
    const g = waves(x, z) + (h - .5) * .35;
    return greens[Math.max(0, Math.min(greens.length - 1, Math.floor(g * greens.length)))];
  };
}

/** A curved Chinese roof: a hipped frustum with turned-up corners and a ridge, `w`×`d` at the eaves. */
export function addRoof(THREE, kit, parent, { y, w, d, h, color, edge, gold }) {
  const { mesh, matte, box } = kit;
  const roofMat = matte(color), edgeMat = matte(edge), goldMat = matte(gold);
  const roof = mesh(new THREE.CylinderGeometry(.42, 1, 1, 4, 1).rotateY(Math.PI / 4), roofMat, 0, y + h / 2, 0, w * .72, h, d * .72, parent);
  mesh(box, edgeMat, 0, y + .04, 0, w + .2, .14, d + .2, parent);
  mesh(box, roofMat, 0, y + h + .08, 0, w * .32, .2, .22, parent);
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.12, .5, 5), goldMat, s * w * .16, y + h + .32, 0, 1, 1, 1, parent);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const tip = mesh(new THREE.ConeGeometry(.12, .7, 4), edgeMat, sx * (w / 2 + .1), y + .3, sz * (d / 2 + .1), 1, 1, 1, parent);
    tip.rotation.set(sz * .6, 0, -sx * .6);
  }
  return roof;
}

/**
 * Builds the temple set. Returns { bell, incense, dummies, update(dt), reset() } with the
 * tap targets' parts; the scene adds their sounds.
 */
export function createMountainTemple(THREE, scene, kit, { puff = null } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  scene.add(createPatternGround(THREE, { size: 120, segments: 120, tint: templeTint(), height: templeTerrain, smooth: (x, z) => paved(x, z) || paved(x - 1, z - 1) || paved(x + 1, z + 1), name: 'Temple ground' }));
  const red = matte(0xb8322c), red2 = matte(0x9a2a24), jade = matte(0x3f8a6a), jade2 = matte(0x2f6e52), gold = matte(0xe0b041);
  const stone = matte(0xc4bcaa), stone2 = matte(0xa8a090), wood = matte(0x7a5230), wall = matte(0xd8b88a), dark = matte(0x3a2a22);

  // The great hall on its stone platform.
  const H = L.hall;
  const hall = addGroup(THREE, scene, 'Great hall', H.x, 0, H.z);
  mesh(box, stone2, 0, .5, 0, H.width + 2, 1, H.depth + 2, hall);
  for (let i = 0; i < 4; i++) mesh(box, stone, 0, .12 + i * .25, H.depth / 2 + 1.2 + (3 - i) * .35, 4, .25, .35, hall);
  mesh(box, wall, 0, 2.6, -.4, H.width - 1, 3.2, H.depth - 1.2, hall);
  for (let i = 0; i < 6; i++) {
    const px = -H.width / 2 + 1 + i * (H.width - 2) / 5;
    mesh(new THREE.CylinderGeometry(.22, .25, 3.4, 8), red, px, 2.7, H.depth / 2 - .3, 1, 1, 1, hall);
  }
  // Doors and lattice windows on the front wall.
  for (const dx of [-1.1, 1.1]) mesh(box, red2, dx, 2.2, H.depth / 2 - .95, 1.9, 2.4, .1, hall);
  for (const dx of [-4.6, 4.6]) {
    mesh(box, dark, dx, 2.7, H.depth / 2 - .95, 1.8, 1.4, .08, hall);
    for (let k = 0; k < 4; k++) mesh(box, red2, dx - .7 + k * .47, 2.7, H.depth / 2 - .9, .06, 1.4, .06, hall);
    for (let k = 0; k < 3; k++) mesh(box, red2, dx, 2.2 + k * .5, H.depth / 2 - .9, 1.8, .06, .06, hall);
  }
  mesh(box, red, 0, 4.4, H.depth / 2 - .3, H.width, .4, .4, hall);
  mesh(box, gold, 0, 4.9, H.depth / 2 + .1, 2.6, .9, .1, hall);
  mesh(box, red2, 0, 4.9, H.depth / 2 + .05, 2.8, 1.05, .08, hall);
  addRoof(THREE, kit, hall, { y: 4.6, w: H.width + 2.4, d: H.depth + 2, h: 1.6, color: 0x3f8a6a, edge: 0x2f6e52, gold: 0xe0b041 });
  mesh(box, red, 0, 6.6, 0, H.width * .55, 1, H.depth * .5, hall);
  addRoof(THREE, kit, hall, { y: 7.1, w: H.width * .65, d: H.depth * .7, h: 1.4, color: 0x3f8a6a, edge: 0x2f6e52, gold: 0xe0b041 });
  for (const s of [-1, 1]) mesh(round, matte(0xd8402e), s * 3, 3.9, H.depth / 2 + .1, .3, .38, .3, hall); // lanterns

  // The gate (paifang) over the top of the stairs, with a little roof and a golden plaque.
  const G = L.gate;
  const gate = addGroup(THREE, scene, 'Temple gate', 0, 0, G.z);
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.2, .22, 4, 8), red, s * G.half, 2, 0, 1, 1, 1, gate);
    mesh(box, stone2, s * G.half, .25, 0, .7, .5, .7, gate);
  }
  mesh(box, red, 0, 3.6, 0, G.half * 2 + 1, .3, .35, gate);
  mesh(box, red2, 0, 3.1, 0, G.half * 2 + .4, .2, .3, gate);
  mesh(box, gold, 0, 3.35, .16, 1.4, .4, .04, gate);
  addRoof(THREE, kit, gate, { y: 3.8, w: G.half * 2 + 1.6, d: 1, h: .7, color: 0x3f8a6a, edge: 0x2f6e52, gold: 0xe0b041 });
  // Stone lions guarding the gate.
  for (const [lx, lz] of L.lions) {
    const lion = addGroup(THREE, scene, 'Stone lion', lx, 0, lz, Math.PI);
    mesh(box, stone2, 0, .3, 0, .8, .6, .9, lion);
    mesh(round, stone, 0, .85, .05, .3, .32, .34, lion);
    mesh(round, stone, 0, 1.25, .2, .27, .26, .25, lion);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(facet, stone2, Math.sin(a) * .22, 1.27 + Math.cos(a) * .2, .1, .1, .1, .08, lion); }
    for (const s of [-1, 1]) mesh(round, dark, s * .1, 1.3, .44, .03, .03, .02, lion);
    mesh(round, stone2, lx < 0 ? .22 : -.22, .72, .32, .14, .14, .14, lion);
  }
  // The stairs down the slope.
  const st = L.stairs;
  const stairs = addGroup(THREE, scene, 'Stone stairs');
  for (let z = st.from; z < st.to; z += .5) {
    const y = -(z - st.from) * st.drop;
    mesh(box, z % 1 < .5 ? stone : stone2, 0, y - .15, z + .25, st.half * 2, .3, .5, stairs);
  }
  for (const s of [-1, 1]) for (let z = st.from; z < st.to; z += 1.5) mesh(box, stone2, s * (st.half + .2), -(z - st.from) * st.drop + .1, z + .75, .3, .5, 1.5, stairs);

  // The bell pavilion: four red posts, a jade roof, a bronze bell and a hanging striker log.
  const bellHouse = addGroup(THREE, scene, 'Bell pavilion', L.bell[0], 0, L.bell[1], .5);
  mesh(box, stone2, 0, .15, 0, 3.4, .3, 3.4, bellHouse);
  for (const [px, pz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) mesh(new THREE.CylinderGeometry(.13, .14, 3.4, 8), red, px, 1.9, pz, 1, 1, 1, bellHouse);
  mesh(box, red, 0, 3.6, 0, 3, .2, 3, bellHouse);
  addRoof(THREE, kit, bellHouse, { y: 3.7, w: 3.6, d: 3.6, h: 1.1, color: 0x3f8a6a, edge: 0x2f6e52, gold: 0xe0b041 });
  const bronze = matte(0x9a7a3a), bronze2 = matte(0xb8923e);
  const bell = addGroup(THREE, bellHouse, 'Temple bell', 0, 3.5, 0);
  mesh(new THREE.CylinderGeometry(.45, .7, 1.4, 12), bronze, 0, -.9, 0, 1, 1, 1, bell);
  mesh(round, bronze, 0, -.2, 0, .45, .22, .45, bell);
  mesh(new THREE.CylinderGeometry(.72, .72, .1, 12), bronze2, 0, -1.6, 0, 1, 1, 1, bell);
  for (const y of [-.6, -1.1]) mesh(new THREE.CylinderGeometry(.6, .6, .05, 12), bronze2, 0, y, 0, 1 + (y + .6) * .2, 1, 1 + (y + .6) * .2, bell);
  const striker = addGroup(THREE, bellHouse, 'Bell striker', 0, 3.4, 1.15);
  mesh(new THREE.CylinderGeometry(.13, .13, 1.2, 8), wood, 0, -1.3, 0, 1, 1, 1, striker).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) mesh(box, matte(0xc8b07a), s * .4, -.6, 0, .02, 1.3, .02, striker);
  let ring = 0, ringClock = 0;
  const bellTap = createTapReaction({ duration: 2.4, apply(p) { ring = pulse(p); }, rest() { ring = 0; } });

  // The incense burner: a bronze cauldron on three legs with a lid, sticks and drifting smoke.
  const burner = addGroup(THREE, scene, 'Incense burner', L.incense[0], 0, L.incense[1]);
  mesh(box, stone2, 0, .15, 0, 1.4, .3, 1.4, burner);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(new THREE.CylinderGeometry(.06, .08, .5, 6), bronze, Math.sin(a) * .35, .5, Math.cos(a) * .35, 1, 1, 1, burner); }
  mesh(round, bronze, 0, .9, 0, .55, .4, .55, burner);
  mesh(new THREE.TorusGeometry(.5, .05, 5, 14).rotateX(Math.PI / 2), bronze2, 0, 1.2, 0, 1, 1, 1, burner);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.13, .035, 4, 10), bronze2, s * .58, 1.2, 0, 1, 1, 1, burner).rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    mesh(new THREE.CylinderGeometry(.012, .012, .5, 4), matte(0xc84a2a), (i - 2) * .08, 1.4, (i % 2) * .06, 1, 1, 1, burner);
    mesh(round, matte(0xffb050), (i - 2) * .08, 1.66, (i % 2) * .06, .02, .02, .02, burner);
  }
  const smokeMat = new THREE.MeshLambertMaterial({ color: 0xe8e8ec, transparent: true, opacity: .6, depthWrite: false });
  const smoke = Array.from({ length: 6 }, (_, i) => {
    const s = new THREE.Mesh(kit.round, smokeMat);
    s.name = 'Incense smoke';
    burner.add(s);
    return { s, phase: i / 6 };
  });
  let swirl = 0;
  const incenseTap = createTapReaction({ duration: 2.4, apply(p) { swirl = pulse(p); }, rest() { swirl = 0; } });

  // Wooden training dummies: a post with three arms and a leg on a base (a tap spins one).
  const dummies = L.dummies.map(([x, z, yaw], i) => {
    const object = addGroup(THREE, scene, 'Training dummy', x, 0, z, yaw);
    mesh(new THREE.CylinderGeometry(.5, .55, .2, 10), stone2, 0, .1, 0, 1, 1, 1, object);
    const post = addGroup(THREE, object, 'Dummy post');
    mesh(new THREE.CylinderGeometry(.2, .22, 1.7, 10), wood, 0, 1.05, 0, 1, 1, 1, post);
    mesh(new THREE.CylinderGeometry(.21, .21, .06, 10), matte(0x5a3a22), 0, 1.75, 0, 1, 1, 1, post);
    for (const [ay, ar] of [[1.45, .5], [1.45, -.5], [1.15, 0]]) mesh(new THREE.CylinderGeometry(.04, .05, .55, 6), matte(0x9a6a3a), Math.sin(ar) * .25, ay, .3, 1, 1, 1, post).rotation.set(Math.PI / 2 - .15, ar, 0);
    mesh(new THREE.CylinderGeometry(.05, .06, .6, 6), matte(0x9a6a3a), 0, .55, .3, 1, 1, 1, post).rotation.x = .9;
    let spin = 0;
    const tap = createTapReaction({ duration: 2, apply(p) { spin = smooth(Math.min(1, p / .85)); }, rest() { spin = 0; } });
    return { object, post, tap, i, hit: createHitBox(THREE, object, { y: .9, radius: .6, name: 'Training dummy hit area' }),
      update(dt) { tap.update(dt); post.rotation.y = spin * TAU; },
      reset() { tap.reset(); spin = 0; post.rotation.y = 0; } };
  });

  // Stone lanterns, banner poles, a weapon rack, a drum, benches and potted bonsai.
  for (const [lx, lz] of L.lanterns) {
    const lantern = addGroup(THREE, scene, 'Stone lantern', lx, 0, lz);
    mesh(box, stone2, 0, .1, 0, .6, .2, .6, lantern);
    mesh(new THREE.CylinderGeometry(.1, .14, .6, 6), stone, 0, .5, 0, 1, 1, 1, lantern);
    mesh(box, stone, 0, .88, 0, .45, .14, .45, lantern);
    mesh(box, matte(0xffd890), 0, 1.07, 0, .26, .24, .26, lantern);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(box, stone, sx * .15, 1.07, sz * .15, .06, .26, .06, lantern);
    mesh(new THREE.ConeGeometry(.42, .3, 4), stone2, 0, 1.34, 0, 1, 1, 1, lantern).rotation.y = Math.PI / 4;
    mesh(round, stone, 0, 1.54, 0, .07, .09, .07, lantern);
  }
  for (const [bx, bz] of L.banners) {
    mesh(new THREE.CylinderGeometry(.07, .08, 3.8, 6), wood, bx, 1.9, bz, 1, 1, 1);
    mesh(round, gold, bx, 3.85, bz, .1, .1, .1);
    mesh(box, red, bx + (bx < 0 ? .3 : -.3), 2.6, bz, .55, 2, .04);
    mesh(box, gold, bx + (bx < 0 ? .3 : -.3), 1.55, bz, .55, .12, .05);
    mesh(round, gold, bx + (bx < 0 ? .3 : -.3), 2.9, bz + .03, .14, .14, .02);
  }
  const rack = addGroup(THREE, scene, 'Weapon rack', -7.2, 0, -1.8, 1.4);
  for (const s of [-1, 1]) mesh(box, wood, s * .8, .6, 0, .1, 1.2, .1, rack);
  mesh(box, wood, 0, 1.1, 0, 1.8, .08, .1, rack);
  mesh(box, wood, 0, .4, 0, 1.8, .08, .1, rack);
  for (let i = 0; i < 5; i++) {
    mesh(new THREE.CylinderGeometry(.025, .025, 1.6, 5), i % 2 ? matte(0x9a6a3a) : matte(0x5a3a22), -.6 + i * .3, .85, .08, 1, 1, 1, rack).rotation.x = -.15;
    if (i % 2 === 0) mesh(new THREE.ConeGeometry(.05, .2, 4), matte(0xb7c2cc), -.6 + i * .3, 1.72, -.05, 1, 1, 1, rack);
  }
  const drum = addGroup(THREE, scene, 'Temple drum', 7.6, 0, -10.6, -.4);
  for (const s of [-1, 1]) mesh(box, wood, s * .6, .7, 0, .1, 1.4, .1, drum);
  mesh(new THREE.CylinderGeometry(.55, .55, .6, 12).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), red, 0, 1.05, 0, 1, 1, 1, drum);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.5, .5, .02, 12).rotateX(Math.PI / 2), matte(0xf1e2c2), 0, 1.05, s * .31, 1, 1, 1, drum);
  for (const [bx, bz, yaw] of [[-5.6, -4.6, .3], [5.4, 7.2, -.6], [-6.4, 6.6, .7]]) {
    const bench = addGroup(THREE, scene, 'Stone bench', bx, 0, bz, yaw);
    mesh(box, stone, 0, .42, 0, 1.6, .12, .45, bench);
    for (const s of [-1, 1]) mesh(box, stone2, s * .6, .2, 0, .2, .4, .4, bench);
  }
  const pot = matte(0x5a7aa0), pot2 = matte(0x3f5a80), bonsaiLeaf = matte(0x3f6e48), bonsaiLeaf2 = matte(0x527f50);
  for (const [px, pz] of [[-2.2, -9.2], [2.2, -9.2], [-9.4, -1], [9.6, -2], [-1.9, 13.2], [1.9, 13.2]]) {
    mesh(new THREE.CylinderGeometry(.32, .24, .36, 8), pot, px, .18, pz, 1, 1, 1);
    mesh(new THREE.CylinderGeometry(.34, .34, .05, 8), pot2, px, .37, pz, 1, 1, 1);
    mesh(new THREE.CylinderGeometry(.04, .06, .45, 5), matte(0x5a4030), px, .6, pz, 1, 1, 1).rotation.z = .4;
    mesh(round, bonsaiLeaf, px + .15, .85, pz, .26, .12, .22);
    mesh(round, bonsaiLeaf2, px - .1, .95, pz + .05, .18, .09, .16);
  }
  // The lotus pond with stone rim, pads and a few koi.
  const P = L.pond;
  const water = new THREE.MeshLambertMaterial({ color: 0x5fb0c8, emissive: 0x123a48, flatShading: true });
  const pond = addGroup(THREE, scene, 'Lotus pond', P.x, 0, P.z);
  mesh(new THREE.CylinderGeometry(P.r, P.r, .1, 20), water, 0, .05, 0, 1, 1, 1, pond);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; mesh(facet, i % 2 ? stone : stone2, Math.sin(a) * (P.r + .15), .14, Math.cos(a) * (P.r + .15), .4, .22, .32, pond).rotation.y = a; }
  for (let i = 0; i < 6; i++) {
    const a = i * 2.2, r = .5 + (i % 3) * .45;
    mesh(new THREE.CylinderGeometry(.26, .26, .02, 9), matte(0x5f9a44), Math.sin(a) * r, .12, Math.cos(a) * r, 1, 1, 1, pond);
    if (i % 2 === 0) mesh(round, matte(0xf6b4c8), Math.sin(a) * r, .2, Math.cos(a) * r, .08, .07, .08, pond);
  }
  const koi = [0xf08a3a, 0xffffff, 0xe8463a].map((color, i) => {
    const fish = addGroup(THREE, pond, 'Koi');
    mesh(round, matte(color), 0, 0, 0, .06, .04, .16, fish);
    mesh(new THREE.ConeGeometry(.05, .1, 4), matte(color), 0, 0, -.18, 1, 1, .3, fish).rotation.x = -Math.PI / 2;
    return { fish, phase: i * 2.1 };
  });

  // Twisted pines and bamboo round the terrace edge, bushes, flowers.
  for (const [px, pz] of L.pines) createPine(THREE, scene, kit, px, pz, { yaw: px * .3, scale: 1.25 + (Math.abs(px) % 2) * .15 });
  createBambooGrove(THREE, scene, kit, L.bamboo);
  const leaf = matte(0x5e9440), leaf2 = matte(0x6aa24a), blossom = matte(0xf4a9c4);
  for (const [bx, bz, s, i] of [[-11.6, -7.6, .8, 0], [11.4, -9, .9, 1], [-12.4, 6.2, .8, 2], [12.8, 4.4, .75, 3], [-10.4, 9.6, .7, 4], [10.2, 10.4, .8, 5], [-4.8, -12.8, .7, 6], [4.6, -12.6, .7, 7]])
    addBush(kit, scene, bx, bz, s, i % 2 ? leaf : leaf2, i % 3 === 0 ? blossom : null);
  createFlowers(THREE, scene, [[-11, -4], [11.6, 1], [-12, 1.6], [10.6, -6], [-10.2, -10.4], [12, 8], [-13, 9], [9.6, 12]]);
  const butterflies = addButterflies(THREE, scene, kit, [[-6, 4], [7, 4.4], [-3.4, -6], [9.6, -4.6]]);
  const birds = addBirds(THREE, scene, kit, { count: 4, radius: 11, y: 11, color: 0xf6f4ee });
  // A sea of mist below the terrace and far misty peaks with a little pagoda.
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xf6fbff, transparent: true, opacity: .55, depthWrite: false });
  const mist = Array.from({ length: 14 }, (_, i) => {
    const m = new THREE.Mesh(kit.round, mistMat);
    m.name = 'Mist';
    m.scale.set(5 + (i % 3), 1.2, 3.4);
    scene.add(m);
    return { m, a: i / 14 * TAU, r: 25 + (i % 3) * 4, y: -5.5 + (i % 2) * 1.2 };
  });
  const peaks = addGroup(THREE, scene, 'Far peaks');
  const hill = [matte(0x7aa08a), matte(0x8fb59a), matte(0x6a9278)];
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * TAU + .1, r = 40 + (i * 53 % 12), h = 16 + (i * 31 % 12);
    mesh(new THREE.ConeGeometry(4 + (i % 3), h, 6), hill[i % 3], Math.sin(a) * r, h / 2 - 10, Math.cos(a) * r, 1, 1, 1, peaks);
  }
  const pagoda = addGroup(THREE, scene, 'Far pagoda', -30, 4.2, -34);
  for (let i = 0; i < 5; i++) {
    mesh(box, red, 0, i * 1.1 + .4, 0, 1.4 - i * .18, .8, 1.4 - i * .18, pagoda);
    mesh(new THREE.ConeGeometry(1.4 - i * .16, .45, 4), jade2, 0, i * 1.1 + 1, 0, 1, 1, 1, pagoda).rotation.y = Math.PI / 4;
  }

  let time = 0;
  const point = { x: 0, y: 0, z: 0 };
  const apply = () => {
    bell.rotation.x = .25 * ring * Math.sin(ringClock);
    striker.rotation.x = -.5 * ring * Math.max(0, Math.sin(ringClock + .4));
    smoke.forEach(({ s, phase }) => {
      const p = (time * .25 + phase) % 1;
      const size = .1 + p * (.25 + .2 * swirl);
      s.position.set(Math.sin(p * 5 + phase * 6) * (.1 + .4 * swirl * p), 1.7 + p * (1.4 + swirl), Math.cos(p * 5 + phase * 6) * (.1 + .4 * swirl * p));
      s.scale.setScalar(size);
    });
    smokeMat.opacity = .5;
    koi.forEach(({ fish, phase }) => {
      const a = time * .5 + phase;
      fish.position.set(Math.sin(a) * 1.1, .08, Math.cos(a) * .9);
      fish.rotation.y = a + Math.PI / 2;
    });
    butterflies(time); birds(time);
    mist.forEach(({ m, a, r, y }) => { const b = a + time * .01; m.position.set(Math.sin(b) * r, y, Math.cos(b) * r); m.rotation.y = b; });
  };
  apply();
  return {
    bell: { object: bellHouse, tap: bellTap, hit: createHitBox(THREE, bellHouse, { y: 2.2, radius: 1.6, name: 'Bell hit area' }) },
    incense: { object: burner, tap: incenseTap, hit: createHitBox(THREE, burner, { y: .9, radius: .8, name: 'Incense hit area' }),
      burst() { if (!puff) return; burner.updateWorldMatrix(true, false); point.x = L.incense[0]; point.y = 1.9; point.z = L.incense[1]; puff.emit(point, { amount: 10, size: .35, spread: .7, tint: 0xf4f0ff }); } },
    dummies,
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step;
      bellTap.update(step); incenseTap.update(step);
      ringClock += step * 5;
      for (const dummy of dummies) dummy.update(step);
      apply();
    },
    reset() {
      time = 0; ringClock = 0; ring = 0; swirl = 0;
      bellTap.reset(); incenseTap.reset();
      for (const dummy of dummies) dummy.reset();
      apply();
    },
  };
}

