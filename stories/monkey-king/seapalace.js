import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createPatternGround, hash2, waves } from './ground.js';

// The Dragon King's palace under the sea (scene 4): a round floor of jade and pearl
// tiles in rings on the white sand, a ring of coral-and-jade pillars with lanterns, the
// throne under a shell canopy and the palace front to the north, treasure (a chest, a
// giant pearl in its clam, heaps of gold coins, vases), coral gardens, swaying seaweed,
// a school of fish, a sea turtle, jellyfish, rising bubbles and shafts of light.
const TAU = Math.PI * 2;
export const PALACE_LAYOUT = Object.freeze({
  floor: 11.5, pillar: [1.8, -3.4], throne: [0, -12.6], palace: { z: -20, width: 18 },
  chest: [-7.6, -6.4, .6], clam: [7.8, -7.4, -.6],
  coins: [[-6.4, -7.6], [-8.6, -5], [6.6, -8.8], [9, -6]],
  vases: [[-9.4, -2.6], [9.6, -2.2], [-4.6, -10.2], [4.6, -10.4]],
  corals: [[-10.6, 3.4], [10.2, 4.6], [-6.8, 8.8], [6.4, 9.6], [-1.6, 12.4], [2.6, 12.8], [-12.4, -1.2], [12.6, -.4]],
  seaweed: [[-11.4, 6.6], [11.6, 7.8], [-9.2, 10.6], [8.6, 11.8], [-13.2, 2], [13.4, 2.4], [0, 14], [-4, 13.6], [4.6, 14.2], [-12.8, -5.4], [12.8, -5]],
});
const L = PALACE_LAYOUT;

/** The height the camera must clear at (x, z): the pillar of iron, the throne, the palace, the pillar ring and the rocks beyond. */
export function palaceGround(x, z) {
  let h = 0;
  if (Math.hypot(x - L.pillar[0], z - L.pillar[1]) < 1) h = 11;
  if (Math.hypot(x - L.throne[0], z - L.throne[1]) < 3) h = Math.max(h, 4.8);
  if (Math.abs(x) < L.palace.width / 2 + 2 && z < L.palace.z + 4) h = Math.max(h, 10);
  if (L.vases.some(([vx, vz]) => Math.hypot(x - vx, z - vz) < .7)) h = Math.max(h, 1.6);
  if (Math.hypot(x - L.chest[0], z - L.chest[1]) < 1.1) h = Math.max(h, 1.3);
  if (Math.hypot(x - L.clam[0], z - L.clam[1]) < 1.3) h = Math.max(h, 1.8);
  const r = Math.hypot(x, z);
  if (r > 16.5) h = Math.max(h, (r - 16.5) * 3);
  return h;
}

/** Floor colours: rings of jade and pearl tiles (a gold ring and a star in the middle) on rippled white sand. */
function palaceTint() {
  const sand = [0xd8cfae, 0xcfc5a2, 0xe2dabb, 0xc6bc98];
  return (x, z, h) => {
    const r = Math.hypot(x, z), a = Math.atan2(x, z);
    if (r < L.floor) {
      if (Math.abs(r - 3) < .45 || Math.abs(r - L.floor + .5) < .45) return h < .5 ? 0xe8c04a : 0xdcb03e;
      if (r < 2.4) return (Math.floor((a + Math.PI) / TAU * 8 + .5) % 2) ? 0x5fb89c : 0xe6f0e8;
      const ring = Math.floor((r - 3.45) / 1.6), sectors = 12 + ring * 6;
      const sector = Math.floor((a + Math.PI) / TAU * sectors);
      return (ring + sector) % 2 ? (h < .5 ? 0x5fae96 : 0x56a48c) : (h < .5 ? 0xdce8de : 0xd2e0d6);
    }
    if (h < .04) return 0xf2ecdc;
    if (h < .07) return 0xb8a888;
    const ripple = .5 + .5 * Math.sin(x * .9 + Math.sin(z * .35) * 2.2);
    return sand[Math.max(0, Math.min(3, Math.floor((ripple * .6 + waves(x, z) * .4 + (h - .5) * .2) * 4)))];
  };
}

/** A coral clump: branching cones and knobs in one colour. */
function addCoral(kit, parent, x, z, color, s = 1) {
  const { mesh, matte, round } = kit;
  const m = matte(color);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.4 + x, lean = .35 + (i % 2) * .2, h = (.7 + (i % 3) * .3) * s;
    const branch = mesh(new kit.THREE.CylinderGeometry(.03 * s, .07 * s, h, 5), m, x + Math.sin(a) * .18 * s, h / 2, z + Math.cos(a) * .18 * s, 1, 1, 1, parent);
    branch.rotation.set(Math.cos(a) * lean, 0, -Math.sin(a) * lean);
    mesh(round, m, x + Math.sin(a) * (.18 + h * .35) * s, h * .95, z + Math.cos(a) * (.18 + h * .35) * s, .08 * s, .08 * s, .08 * s, parent);
  }
}

/**
 * Builds the sea palace. Returns the parts with tap reactions (chest, clam, turtle,
 * fish school) and update/reset; `puff` (createMagicPuff) is used for bursts of bubbles.
 */
export function createSeaPalace(THREE, scene, kit, { puff = null } = {}) {
  kit.THREE = THREE;
  const { mesh, matte, round, box, facet } = kit;
  scene.add(createPatternGround(THREE, { size: 110, segments: 110, tint: palaceTint(), jitter: .25, name: 'Sea floor' }));
  const jade = matte(0x5fae96), jade2 = matte(0x3f8a74), pearl = matte(0xeef2ee), gold = matte(0xe8b83a), coral = matte(0xf0806a), coral2 = matte(0xe85a6a);
  const rock = matte(0x6a8a8a), rock2 = matte(0x5a7a7c), red = matte(0xc8352a);
  const glowMat = new THREE.MeshLambertMaterial({ color: 0xfff0b0, emissive: 0x8a6a20, flatShading: true });

  // The ring of pillars beyond the floor: jade columns wound with coral, pearl caps, lanterns.
  const ring = addGroup(THREE, scene, 'Pillar ring');
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + .11, r = 17.4;
    if (Math.cos(a) < -.8) continue; // the palace front stands there
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(new THREE.CylinderGeometry(.55, .65, 7, 8), i % 2 ? jade : jade2, x, 3.5, z, 1, 1, 1, ring);
    mesh(new THREE.CylinderGeometry(.85, .85, .4, 8), gold, x, 7.1, z, 1, 1, 1, ring);
    mesh(round, pearl, x, 7.6, z, .5, .4, .5, ring);
    for (let k = 0; k < 4; k++) mesh(new THREE.TorusGeometry(.62, .1, 4, 10).rotateX(Math.PI / 2), coral, x, 1 + k * 1.6, z, 1, 1, 1, ring);
    mesh(round, glowMat, x - Math.sin(a) * .7, 3.6, z - Math.cos(a) * .7, .26, .32, .26, ring);
  }
  // Rocks and big corals beyond the pillars.
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU, r = 21 + (i * 37 % 6), h = 3 + (i * 53 % 5);
    mesh(facet, i % 2 ? rock : rock2, Math.sin(a) * r, h / 2 - .5, Math.cos(a) * r, 2.6, h, 2.2, ring).rotation.y = a;
    if (i % 2) addCoral(kit, ring, Math.sin(a) * (r - 2.6), Math.cos(a) * (r - 2.6), i % 4 === 1 ? 0xf08a5a : 0xb87ae0, 2.2);
  }
  // The palace front: a jade hall with pearl domes and a golden gate, to the north.
  const P = L.palace;
  const palace = addGroup(THREE, scene, 'Sea palace', 0, 0, P.z);
  mesh(box, jade2, 0, 1, 0, P.width + 2, 2, 6, palace);
  mesh(box, jade, 0, 4.4, -.5, P.width, 5, 5, palace);
  for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(.35, .4, 5, 8), pearl, -P.width / 2 + 1 + i * (P.width - 2) / 6, 4.4, 2.3, 1, 1, 1, palace);
  mesh(box, gold, 0, 7.1, 2, P.width + 1, .5, 1, palace);
  for (const [dx, s] of [[0, 3.2], [-6, 2], [6, 2]]) {
    mesh(round, pearl, dx, 7.4 + s * .4, -.6, s, s * .9, s, palace);
    mesh(new THREE.ConeGeometry(.2, .9, 6), gold, dx, 7.4 + s * 1.35, -.6, 1, 1, 1, palace);
  }
  mesh(box, gold, 0, 3.4, 2.55, 3.2, 4.2, .1, palace);
  mesh(box, matte(0xb8922e), 0, 3.4, 2.62, 2.6, 3.6, .08, palace);
  // The throne: a coral chair on a jade dais under a scallop-shell canopy.
  const [tx, tz] = L.throne;
  const throne = addGroup(THREE, scene, 'Coral throne', tx, 0, tz);
  mesh(new THREE.CylinderGeometry(2.4, 2.6, .5, 12), jade2, 0, .25, 0, 1, 1, 1, throne);
  mesh(new THREE.CylinderGeometry(1.8, 2, .3, 12), jade, 0, .65, 0, 1, 1, 1, throne);
  mesh(box, coral2, 0, 1.3, 0, 1.2, 1, .9, throne);
  mesh(box, coral, 0, 2.2, -.4, 1.3, 1.9, .25, throne);
  for (const s of [-1, 1]) mesh(round, gold, s * .7, 1.9, 0, .14, .14, .14, throne);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - .5) * 2.6;
    const rib = mesh(new THREE.CylinderGeometry(.05, .3, 2.6, 5), i % 2 ? pearl : matte(0xf4d8d0), Math.sin(a) * .6, 3.8, -.8 + Math.cos(a) * .1, 1, 1, .5, throne);
    rib.rotation.set(-.35, 0, -a * .9);
  }
  // Treasure: a chest that opens, a giant pearl in a clam, coin heaps, vases.
  const [cx, cz, cyaw] = L.chest;
  const chest = addGroup(THREE, scene, 'Treasure chest', cx, 0, cz, cyaw);
  const wood = matte(0x7a4a2a);
  mesh(box, wood, 0, .35, 0, 1.1, .7, .7, chest);
  for (const s of [-1, 1]) mesh(box, gold, s * .45, .35, 0, .08, .72, .72, chest);
  mesh(round, matte(0xf6d24a), 0, .7, 0, .45, .12, .26, chest);
  for (let i = 0; i < 5; i++) mesh(round, i % 2 ? matte(0xd83a5a) : matte(0x4aa0e8), -.3 + i * .15, .76, (i % 2) * .1 - .05, .06, .06, .06, chest);
  const lid = addGroup(THREE, chest, 'Chest lid', 0, .7, -.35);
  mesh(new THREE.CylinderGeometry(.35, .35, 1.1, 8, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), wood, 0, 0, .35, 1, 1, 1, lid);
  mesh(box, gold, 0, .02, .7, .16, .2, .04, lid);
  let open = 0;
  const chestTap = createTapReaction({ duration: 2.4, apply(p) { open = hold(p, [.04, .62], .3); }, rest() { open = 0; } });
  const [qx, qz, qyaw] = L.clam;
  const clam = addGroup(THREE, scene, 'Giant clam', qx, 0, qz, qyaw);
  const shellMat = matte(0xe8c8d8), shellMat2 = matte(0xd4a8c0);
  mesh(new THREE.SphereGeometry(.9, 12, 6, 0, TAU, Math.PI / 2, Math.PI / 2), shellMat, 0, .35, 0, 1, .5, 1, clam);
  for (let i = 0; i < 6; i++) mesh(box, shellMat2, Math.sin(i - 2.5) * .6, .3, Math.cos(i - 2.5) * .5 - .1, .05, .25, .05, clam);
  const top = addGroup(THREE, clam, 'Clam lid', 0, .35, -.8);
  mesh(new THREE.SphereGeometry(.9, 12, 6, 0, TAU, 0, Math.PI / 2), shellMat, 0, 0, .8, 1, .5, 1, top);
  const pearlBall = mesh(round, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a6a7a, flatShading: true }), 0, .62, .1, .34, .34, .34, clam);
  pearlBall.name = 'Giant pearl';
  let gape = .35;
  const clamTap = createTapReaction({ duration: 2.4, apply(p) { gape = .35 + .55 * hold(p, [.04, .62], .3); }, rest() { gape = .35; } });
  const coinMat = matte(0xf0c03c), coinMat2 = matte(0xd8a830);
  for (const [x, z] of L.coins) for (let i = 0; i < 9; i++) {
    const a = i * 2.3, r = (i % 4) * .14;
    mesh(new THREE.CylinderGeometry(.12, .12, .03, 8), i % 2 ? coinMat : coinMat2, x + Math.sin(a) * r, .02 + (3 - i % 4) * .04, z + Math.cos(a) * r, 1, 1, 1).rotation.z = (i % 3) * .2;
  }
  for (const [x, z] of L.vases) {
    mesh(round, matte(0x4a7ab8), x, .5, z, .38, .5, .38);
    mesh(new THREE.CylinderGeometry(.16, .22, .4, 8), matte(0x4a7ab8), x, 1.1, z, 1, 1, 1);
    mesh(new THREE.TorusGeometry(.38, .04, 4, 12).rotateX(Math.PI / 2), gold, x, .55, z, 1, 1, 1);
  }
  // Coral gardens, seaweed that sways, starfish and shells.
  const coralColors = [0xf0806a, 0xe85a6a, 0xb87ae0, 0xf6c04a, 0x5ac8c8];
  L.corals.forEach(([x, z], i) => addCoral(kit, scene, x, z, coralColors[i % coralColors.length], 1 + (i % 2) * .3));
  const weedMat = [matte(0x3f9a5a), matte(0x5ab86a), matte(0x2f7a4a)];
  const weeds = L.seaweed.map(([x, z], i) => {
    const clump = addGroup(THREE, scene, 'Seaweed', x, 0, z);
    const blades = [];
    for (let b = 0; b < 4; b++) {
      let joint = addGroup(THREE, clump, 'Seaweed blade', Math.sin(b * 1.7) * .25, 0, Math.cos(b * 1.7) * .25);
      for (let k = 0; k < 4; k++) {
        const next = addGroup(THREE, joint, 'Seaweed link', 0, k ? .5 : 0, 0);
        mesh(box, weedMat[(b + k) % 3], 0, .25, 0, .14 - k * .02, .52, .03, next);
        blades.push({ part: next, k, b });
        joint = next;
      }
    }
    return { clump, blades, phase: i * .9 };
  });
  for (const [x, z, c] of [[-3.6, 9.4, 0xf08a3a], [5.2, 8.2, 0xe85a8a], [-8.8, 1.2, 0xf6c04a], [9.4, -.4, 0xb87ae0], [1.2, 12, 0xf08a3a]]) {
    const star = addGroup(THREE, scene, 'Starfish', x, .03, z, x);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(round, matte(c), Math.sin(a) * .14, 0, Math.cos(a) * .14, .07, .03, .16, star).rotation.y = a; }
  }
  // Shafts of light from the surface, and drifting jellyfish beyond the floor.
  const rayMat = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .14, depthWrite: false });
  for (const [x, z] of [[-5, -2], [4, 3], [-2, 8], [8, -4], [-9, 6]]) {
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.6, 22, 8, 1, true), rayMat);
    ray.name = 'Light shaft';
    ray.position.set(x, 11, z);
    ray.rotation.z = .12;
    scene.add(ray);
  }
  const jellyMat = new THREE.MeshLambertMaterial({ color: 0xf0b8e8, emissive: 0x4a2a4a, transparent: true, opacity: .8, flatShading: true });
  const jellies = [[-14, 5, -6], [13, 6, -9], [-11, 7, 11], [12, 5.5, 10]].map(([x, y, z], i) => {
    const j = addGroup(THREE, scene, 'Jellyfish', x, y, z);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 6, 0, TAU, 0, Math.PI / 2), jellyMat);
    bell.name = 'Jellyfish bell';
    j.add(bell);
    for (let k = 0; k < 5; k++) mesh(box, matte(0xf6d0f0), Math.sin(k * 1.26) * .25, -.5, Math.cos(k * 1.26) * .25, .03, .9, .03, j);
    return { j, y, phase: i * 1.6 };
  });
  // A school of fish circling above the floor (one InstancedMesh; tap: they scatter and come back).
  const fishCount = 28;
  const school = addGroup(THREE, scene, 'Fish school', 0, 0, 0);
  const fishGeo = new THREE.ConeGeometry(.1, .4, 5).rotateX(Math.PI / 2);
  const fish = new THREE.InstancedMesh(fishGeo, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), fishCount);
  fish.name = 'Fish';
  const fishColors = [0xf6c04a, 0x4ab0e8, 0xf08a5a, 0xffffff].map(c => new THREE.Color(c));
  for (let i = 0; i < fishCount; i++) fish.setColorAt(i, fishColors[i % 4]);
  school.add(fish);
  const schoolHit = addGroup(THREE, school, 'Fish school spot', 0, 4.2, 7);
  let scatter = 0;
  const fishTap = createTapReaction({ duration: 2.4, apply(p) { scatter = pulse(p); }, rest() { scatter = 0; } });
  // A sea turtle gliding round the palace (tap: a happy roll).
  const turtle = addGroup(THREE, scene, 'Sea turtle');
  const turtleBody = addGroup(THREE, turtle, 'Turtle body');
  mesh(round, matte(0x4a7a4a), 0, 0, 0, .55, .22, .7, turtleBody);
  for (let i = 0; i < 5; i++) mesh(facet, matte(0x6a9a5a), (i % 2 ? .2 : -.2) * (i < 4 ? 1 : 0), .16, -.3 + i * .15, .16, .06, .14, turtleBody);
  mesh(round, matte(0xb8c88a), 0, .04, .78, .18, .15, .22, turtleBody);
  for (const s of [-1, 1]) mesh(round, matte(0x1e2a1e), s * .1, .1, .9, .03, .03, .02, turtleBody);
  const flippers = [-1, 1].map(s => { const f = addGroup(THREE, turtleBody, 'Turtle flipper', s * .5, 0, .3); mesh(round, matte(0xb8c88a), s * .3, 0, 0, .35, .04, .14, f); return { f, s }; });
  let roll = 0;
  const turtleTap = createTapReaction({ duration: 2.2, apply(p) { roll = smooth(Math.min(1, p / .8)); }, rest() { roll = 0; } });
  // Bubbles rising everywhere (one InstancedMesh).
  const bubbleCount = 40;
  const bubbles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.08, 0), new THREE.MeshLambertMaterial({ color: 0xe8fbff, emissive: 0x3a6a7a, flatShading: true }), bubbleCount);
  bubbles.name = 'Bubbles';
  scene.add(bubbles);
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  let time = 0, fishClock = 0, turtleClock = 0;
  const point = { x: 0, y: 0, z: 0 };
  const apply = () => {
    lid.rotation.x = -1.6 * open;
    top.rotation.x = -gape;
    pearlBall.scale.setScalar(.34 * (1 + .1 * (gape - .35)));
    for (const { blades, phase } of weeds) for (const { part, k, b } of blades) part.rotation.set(.12 * Math.sin(time * 1.1 + phase + k * .6 + b), 0, .1 * Math.sin(time * .8 + phase + b + k * .4));
    for (const { j, y, phase } of jellies) { j.position.y = y + .5 * Math.sin(time * .6 + phase); j.scale.y = 1 + .12 * Math.sin(time * 1.8 + phase); }
    // The fish: a band round the palace that swells outward when they scatter.
    for (let i = 0; i < fishCount; i++) {
      const a = fishClock * .25 + i / fishCount * TAU, r = 7 + (i % 4) * .4 + scatter * (2 + (i % 3)), y = 4 + (i % 5) * .25 + Math.sin(fishClock + i) * .15 + scatter * ((i % 2) - .5);
      v.set(Math.sin(a) * r, y, Math.cos(a) * r);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI / 2);
      sc.setScalar(1);
      matrix.compose(v, q, sc);
      fish.setMatrixAt(i, matrix);
    }
    fish.instanceMatrix.needsUpdate = true;
    schoolHit.position.set(Math.sin(fishClock * .25) * 7.5, 4.3, Math.cos(fishClock * .25) * 7.5);
    // The turtle: a slow circle, flippers rowing, a roll when tapped.
    const ta = turtleClock * .12 + 2;
    turtle.position.set(Math.sin(ta) * 9.5, 3 + .3 * Math.sin(turtleClock * .5), Math.cos(ta) * 9.5);
    turtle.rotation.y = ta + Math.PI / 2;
    turtleBody.rotation.z = roll * TAU;
    for (const { f, s } of flippers) f.rotation.z = s * .4 * Math.sin(turtleClock * 2.2);
    for (let i = 0; i < bubbleCount; i++) {
      const bx = (hash2(i, 1) - .5) * 26, bz = (hash2(i, 2) - .5) * 26, by = (time * (.6 + hash2(i, 3) * .5) + hash2(i, 4) * 12) % 12;
      v.set(bx + .2 * Math.sin(time * 2 + i), by, bz);
      sc.setScalar(.6 + hash2(i, 5));
      q.identity();
      matrix.compose(v, q, sc);
      bubbles.setMatrixAt(i, matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;
  };
  apply();
  const turtleHit = createHitBox(THREE, turtle, { y: 0, radius: .9, name: 'Turtle hit area' });
  return {
    chest: { object: chest, tap: chestTap, hit: createHitBox(THREE, chest, { y: .5, radius: .8, name: 'Chest hit area' }) },
    clam: { object: clam, tap: clamTap, hit: createHitBox(THREE, clam, { y: .5, radius: 1, name: 'Clam hit area' }) },
    turtle: { object: turtle, tap: turtleTap, hit: turtleHit },
    fish: { object: school, tap: fishTap, hit: createHitBox(THREE, schoolHit, { y: 0, radius: 1.6, name: 'Fish hit area' }) },
    bubbleBurst(x, y, z, amount = 10) { if (!puff) return; point.x = x; point.y = y; point.z = z; puff.emit(point, { amount, size: .18, spread: .8, tint: 0xe8fbff }); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      time += step; fishClock += step * (1 + 1.5 * scatter); turtleClock += step;
      chestTap.update(step); clamTap.update(step); fishTap.update(step); turtleTap.update(step);
      apply();
    },
    reset() {
      time = fishClock = turtleClock = 0; open = 0; gape = .35; scatter = 0; roll = 0;
      chestTap.reset(); clamTap.reset(); fishTap.reset(); turtleTap.reset();
      apply();
    },
  };
}
