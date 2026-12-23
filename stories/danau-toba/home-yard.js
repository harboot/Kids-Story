import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createClouds, createMeadowPlants, createWoods } from './land.js';
import { createBolon } from './valley.js';

// Scene 3: the flower garden of the family's new Bolon house. A frangipani tree in
// bloom, the cradle Toba built, a mud pool for the buffalo, and terraced hills all round;
// the tallest one, at the back on the right, is the hill Samosir climbs later.
export const HOUSE = Object.freeze({ x: -4.4, z: -8.2, yaw: .3 });
export const CRADLE = Object.freeze({ x: .95, z: -1.2, beam: 1.78, half: .74 });
export const BLOOM_TREE = Object.freeze({ x: .7, z: -4.6 });
export const POOL = Object.freeze({ x: 4.7, z: -3.9, rx: 1.9, rz: 1.45 });
const PATH = [[-3.4, -4.6], [-2.6, -2.6], [-1.6, -.4], [-.6, 2], [.4, 7], [2, 15]];
//   x, z, height, half-width, half-depth
const HILLS = [[-28, -24, 8, 13, 9], [-5, -37, 9, 14, 9], [21, -30, 16, 9, 8], [37, -6, 8, 9, 12], [27, 25, 7, 12, 10], [-4, 36, 7, 15, 9], [-34, 10, 8, 10, 13]];
const smooth = k => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };

/** The garden is level; terraced hills rise beyond it. */
export function homeHeight(x, z) {
  const rise = smooth((Math.hypot(x, z + 2) - 13) / 10);
  if (!rise) return 0;
  let h = .3;
  for (const [hx, hz, top, w, d] of HILLS) h += top * Math.exp(-(((x - hx) / w) ** 2) - ((z - hz) / d) ** 2);
  return h * rise;
}

/** Height the camera must clear: the house, the tree, the cradle's frame, the land. */
export function homeGround(x, z) {
  if (Math.hypot(x - HOUSE.x, z - HOUSE.z) < 3.7) return 5.6;
  if (Math.hypot(x - BLOOM_TREE.x, z - BLOOM_TREE.z) < 2.2) return 4.4;
  if (Math.abs(x - CRADLE.x) < CRADLE.half + .15 && Math.abs(z - CRADLE.z) < .4) return CRADLE.beam;
  return homeHeight(x, z);
}

function tint(x, z, h) {
  const pool = Math.hypot((x - POOL.x) / (POOL.rx + .4), (z - POOL.z) / (POOL.rz + .4));
  if (pool < 1) return h < .5 ? 0x8a6f4c : 0x7d6444;
  if (distanceToPath(PATH, x, z) < .5 + .16 * Math.sin(x * 2 + z * 1.6)) return pickTone([0xb99767, 0xc6a573, 0xad8c5f], h);
  const land = homeHeight(x, z);
  if (land > 1.1) { // rice terraces: bands of young green and ripe gold along the contours
    const step = land / .85, edge = step - Math.floor(step);
    if (edge < .2) return h < .5 ? 0x5f7f43 : 0x6b8a48;
    return pickTone(Math.floor(step) % 3 ? [0x84a850, 0x92b45a, 0x9fbd62] : [0xc2b65c, 0xcdbf66, 0xb7ad55], h);
  }
  if (Math.hypot(x - CRADLE.x, z - CRADLE.z) < 1.5) return pickTone([0x9aa35a, 0xa8a964, 0x8f9d52], h); // trodden grass
  if (h < .04) return 0xc3d37c;
  return pickTone([0x6f9643, 0x7ca24b, 0x8aad53, 0x99b85d], waves(x * 1.6, z * 1.6) + (h - .5) * .5);
}

export function createHomeYard(THREE, scene, kit) {
  const { mesh, round, box, facet, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x9fd6ee, fog: [30, 82], fogColor: 0xc4e3e4,
    hemisphere: [0xfff3da, 0x86a05c, 1.55],
    sun: { color: 0xfff0cc, intensity: 2.1, position: [6, 12, 9] },
  });
  scene.add(createPatternGround(THREE, { size: 104, segments: 104, tint, height: homeHeight, name: 'Garden ground' }));
  createBolon(THREE, scene, kit, HOUSE.x, HOUSE.z, 1, HOUSE.yaw);

  // The buffalo's pool.
  mesh(new THREE.CylinderGeometry(1, 1, .02, 22), matte(0x8fa79a), POOL.x, .02, POOL.z, POOL.rx, 1, POOL.rz);
  for (let i = 0; i < 13; i++) {
    const a = i * Math.PI * 2 / 13, s = .12 + .1 * hash2(i, 3);
    mesh(facet, matte(i % 2 ? 0x9b9780 : 0x87876f), POOL.x + Math.cos(a) * (POOL.rx + .1), .04, POOL.z + Math.sin(a) * (POOL.rz + .1), s * 1.3, s, s).rotation.y = a;
  }

  // The frangipani: a short forked trunk and rounded crowns full of white-pink flowers.
  const tree = addGroup(THREE, scene, 'Frangipani tree', BLOOM_TREE.x, 0, BLOOM_TREE.z);
  const bark = matte(0x8d7f70);
  mesh(new THREE.CylinderGeometry(.17, .27, 1.7, 8), bark, 0, .85, 0, 1, 1, 1, tree);
  const crown = addGroup(THREE, tree, 'Frangipani crown', 0, 1.6, 0);
  const leaf = [0x4f7f43, 0x5f9149, 0x73a352].map(matte), petal = matte(0xfff4ea), blush = matte(0xf3a6b2), heart = matte(0xf6c84e);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + .3, out = i % 2 ? 1.15 : .8, top = i % 2 ? 1.0 : 1.55;
    const limb = new THREE.Vector3(Math.cos(a) * out, top, Math.sin(a) * out);
    mesh(new THREE.CylinderGeometry(.06, .12, limb.length(), 6), bark, limb.x / 2, limb.y / 2, limb.z / 2, 1, 1, 1, crown)
      .quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), limb.clone().normalize());
    mesh(round, leaf[i % 3], limb.x, limb.y + .2, limb.z, .82, .5, .78, crown);
    for (let k = 0; k < 7; k++) {
      const b = k * 2.4 + i, r = .32 + .1 * (k % 3);
      const fx = limb.x + Math.cos(b) * r * 1.5, fy = limb.y + .56 - r * .42 + (k % 2) * .06, fz = limb.z + Math.sin(b) * r * 1.5;
      mesh(facet, k % 3 ? petal : blush, fx, fy, fz, .13, .06, .13, crown).rotation.y = b;
      mesh(facet, heart, fx, fy + .05, fz, .04, .03, .04, crown);
    }
  }
  mesh(round, leaf[2], 0, 1.95, 0, .85, .5, .85, crown);

  // A woven bamboo fence with hibiscus bushes along the sides of the garden.
  const cane = [0xc2a36b, 0xad8d56].map(matte), red = matte(0xd9483f);
  for (const [fromX, fromZ, toX, toZ] of [[-7.6, -4.2, -7.2, 4.6], [7.6, -5.6, 7.4, 3.6]]) for (let i = 0; i <= 10; i++) {
    const t = i / 10, x = fromX + (toX - fromX) * t, z = fromZ + (toZ - fromZ) * t;
    mesh(box, cane[1], x, .42, z, .08, .84, .08);
    if (i < 10) for (const y of [.3, .62]) mesh(box, cane[0], x, y, z + (toZ - fromZ) / 20, .05, .06, .98);
    if (i % 3 === 1) {
      const inward = x < 0 ? .7 : -.7;
      mesh(round, leaf[i % 2], x + inward, .42, z, .55, .48, .55);
      for (let k = 0; k < 5; k++) mesh(facet, red, x + inward + .45 * Math.cos(k * 1.3 + i), .5 + .08 * (k % 3), z + .45 * Math.sin(k * 1.3 + i), .1, .09, .1);
    }
  }

  const plants = [];
  for (let i = 0; i < 620; i++) {
    const a = i * 2.39996, r = 1.6 + 11.5 * Math.sqrt(i / 620), x = Math.cos(a) * r, z = -1 + Math.sin(a) * r;
    if (distanceToPath(PATH, x, z) < .8 || Math.hypot(x - HOUSE.x, z - HOUSE.z) < 3.3 || Math.hypot((x - POOL.x) / 2.5, (z - POOL.z) / 2) < 1) continue;
    if (x > -4 && x < 2.8 && z > -1.9 && z < 1.4) continue; // where the family plays
    if (waves(x * 3, z * 3) > .36) plants.push([x, z]);
  }
  createMeadowPlants(THREE, scene, plants, homeHeight);
  const woods = [];
  for (let i = 0; i < 130; i++) {
    const a = i * 2.39996, r = 13 + 26 * Math.sqrt(i / 130), x = Math.cos(a) * r, z = Math.sin(a) * r - 2;
    if (waves(x * 2.4, z * 2.4) > .47 && distanceToPath(PATH, x, z) > 2) woods.push([x, z, 1.15 + .9 * hash2(x, z)]);
  }
  createWoods(THREE, scene, woods, homeHeight);
  const clouds = createClouds(THREE, scene, [[-30, 24, -44, 1], [10, 29, -54, 1.25], [44, 25, -18, 1.1], [30, 27, 42, 1.1], [-42, 26, 26, 1.2]]);
  return { ...lights, clouds, tree, crown };
}

/**
 * The cradle Toba built: a bamboo frame and a woven basket on ropes that swings from side
 * to side. First baby Samosir lies in it; when he has grown, the cat sleeps there.
 */
export function createCradle(THREE, scene, kit) {
  const { mesh, round, box, facet, matte } = kit;
  const { x, z, beam, half } = CRADLE;
  const cradle = addGroup(THREE, scene, 'Bamboo cradle', x, 0, z);
  const cane = matte(0xb8995c), rope = matte(0xe0cc9c), weave = matte(0xc7995a), band = matte(0xa3703c);
  for (const side of [-1, 1]) {
    for (const lean of [-1, 1]) mesh(new THREE.CylinderGeometry(.036, .045, beam + .06, 7), cane, side * half, beam / 2, lean * .19, 1, 1, 1, cradle).rotation.x = -lean * .21;
    mesh(box, rope, side * half, beam - .02, 0, .12, .1, .12, cradle);
  }
  mesh(new THREE.CylinderGeometry(.042, .042, half * 2 + .3, 7), cane, 0, beam, 0, 1, 1, 1, cradle).rotation.z = Math.PI / 2;
  const swing = addGroup(THREE, cradle, 'Swinging basket', 0, beam, 0);
  const floor = .72 - beam;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const way = new THREE.Vector3(sx * .38, floor + .15, sz * .2);
    mesh(box, rope, way.x / 2, way.y / 2, way.z / 2, .016, way.length(), .016, swing).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize());
  }
  mesh(new THREE.CylinderGeometry(.44, .32, .28, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0xc7995a, side: THREE.DoubleSide, flatShading: true }), 0, floor, 0, 1, 1, .62, swing);
  mesh(new THREE.CylinderGeometry(.33, .32, .03, 16), band, 0, floor - .12, 0, 1, 1, .62, swing);
  for (const [y, r] of [[-.06, .372], [.05, .412], [.14, .44]]) {
    const hoop = mesh(new THREE.TorusGeometry(r, .02, 5, 20), y > .1 ? band : weave, 0, floor + y, 0, 1, .62, 1, swing);
    hoop.rotation.x = Math.PI / 2;
  }
  mesh(round, matte(0xf4e8cf), 0, floor + .02, 0, .36, .09, .21, swing); // the soft bedding

  const baby = addGroup(THREE, swing, 'Baby Samosir', 0, floor + .13, .02);
  const skin = matte(0xb7805b), hair = matte(0x3a2b25), cloth = matte(0x4c8e79), trim = matte(0xe6c987), dark = matte(0x2b211e);
  mesh(round, cloth, .11, .03, 0, .25, .12, .15, baby);
  for (const bx of [.0, .14, .27]) mesh(box, trim, bx, .135, .02, .025, .02, .17, baby);
  const babyHead = addGroup(THREE, baby, 'Baby head', -.2, .1, .02);
  mesh(round, skin, 0, 0, 0, .135, .13, .13, babyHead);
  mesh(round, hair, -.025, .055, -.03, .125, .095, .12, babyHead);
  mesh(facet, hair, 0, .155, .02, .03, .05, .03, babyHead);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .048, .015, .122, .016, .02, .012, babyHead);
    mesh(round, matte(0xdc8f77), side * .078, -.032, .102, .025, .017, .014, babyHead);
  }
  mesh(round, skin, 0, -.012, .134, .017, .014, .014, babyHead);
  mesh(new THREE.TorusGeometry(.034, .008, 4, 8, Math.PI), matte(0x7c3f35), 0, -.035, .12, 1, 1, 1, babyHead).rotation.z = Math.PI;
  const fists = [-1, 1].map(side => {
    const arm = addGroup(THREE, baby, 'Baby arm', side * .1 - .02, .1, .07);
    mesh(box, cloth, 0, .055, 0, .05, .11, .05, arm);
    mesh(round, skin, 0, .125, 0, .034, .034, .034, arm);
    return arm;
  });

  const cat = addGroup(THREE, swing, 'Sleeping cat', 0, floor + .05, .01);
  const ginger = matte(0xe19a4e), cream = matte(0xfbe6c4);
  mesh(round, ginger, .08, .06, 0, .23, .13, .16, cat);
  mesh(round, cream, .0, .05, .1, .12, .07, .07, cat);
  for (const bx of [.02, .12, .21]) mesh(box, matte(0xb9702f), bx, .17, 0, .035, .03, .15, cat);
  const catHead = addGroup(THREE, cat, 'Cat head', -.19, .10, .06);
  mesh(round, ginger, 0, .02, 0, .115, .1, .105, catHead);
  mesh(round, cream, 0, -.015, .085, .052, .038, .035, catHead);
  mesh(facet, matte(0xc9655f), 0, .008, .118, .016, .012, .01, catHead);
  for (const side of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.045, .09, 4), ginger, side * .065, .125, 0, 1, 1, 1, catHead);
    const eye = mesh(round, dark, side * .043, .04, .092, .015, .018, .01, catHead);
    eye.name = 'Cat eye';
  }
  const eyes = catHead.children.filter(part => part.name === 'Cat eye');

  let phase = 0, time = 0;
  return {
    object: cradle, swing, baby, cat,
    /** `rock` 0..1: how far it swings; `infant`: the baby is still in it; `peek` 0..1: the cat looks out. */
    update(dt, { rock, infant, peek }) {
      time += dt;
      phase += dt * 2.1;
      swing.rotation.z = (.02 + .17 * rock) * Math.sin(phase);
      baby.visible = infant;
      cat.visible = !infant;
      babyHead.rotation.z = .1 * Math.sin(time * 1.3);
      fists.forEach((arm, i) => { arm.rotation.set(.35 + .3 * Math.sin(time * 2.4 + i * 1.8), 0, (i ? -1 : 1) * .3 * Math.sin(time * 1.9 + i)); });
      catHead.position.y = .10 + .17 * peek;
      catHead.rotation.z = .3 * (1 - peek) + .12 * peek * Math.sin(time * 2);
      for (const eye of eyes) eye.scale.y = .003 + .017 * peek;
    },
    reset() { phase = 0; time = 0; },
  };
}
