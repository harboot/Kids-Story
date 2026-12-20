import { addGroup } from '../../core/geometry.js';
import { caveFloorTint, createPatternGround } from './ground.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createWaterfall } from './mountain.js';

// The Water Curtain Cave behind the great waterfall (scene 2, and later the monkey
// court): a round cavern with rock walls leaning in to a high opening of daylight,
// the waterfall as a shining curtain over its mouth, a stone bridge over the stream
// that runs in under it, a stone throne on a dais, stone tables and stools, beds of
// leaves, fruit, glowing crystals, hanging lanterns, vines, a drum and an old stone
// tablet. Everything round the middle is low, so the camera can circle freely.
const TAU = Math.PI * 2;
export const CAVE_LAYOUT = Object.freeze({
  curtain: { x: 0, z: -11.2, width: 6, top: 7 },
  bridge: { x: 1.8, z: -8.4 },
  throne: { x: 0, z: -3.6 },
  stream: [[1.8, -11], [1.8, -6.8], [3.6, -3.6], [6.6, -1.4], [9.6, .8]],
  tables: [[-4.6, -1.2], [-3.6, 3.8]],
  beds: [[-8.6, -3.4, .6], [-7.6, 3.4, -.5]],
  fruit: [3.4, .6], drum: [5.6, 3.6], tablet: [-5.6, -6.6, .6], crystals: [[7.8, -5.2], [-9.4, .8], [6.4, 7.4]],
  lanterns: [[-3, -6], [3.6, -6.4], [-6.2, 2], [5.6, -1], [0, 5.2]],
  vine: [-7.4, -.6],
});
const C = CAVE_LAYOUT;

/** The height the camera must clear at (x, z) in the cave (walls, throne, tables). */
// The walls stand beyond the portrait camera's orbit (10.5 × 1.45 ≈ 15.2); the mouth
// with the curtain is a short rock passage reaching in from the north wall.
export function caveGround(x, z) {
  const r = Math.hypot(x, z);
  let h = r > 16 ? 9 : 0;
  if (Math.abs(x - C.curtain.x) < C.curtain.width / 2 + 2 && z < C.curtain.z) h = Math.max(h, 9);
  if (Math.abs(x - C.curtain.x) < C.curtain.width / 2 + 1 && z < C.curtain.z + .8) h = Math.max(h, C.curtain.top + 1);
  if (Math.hypot(x - C.throne.x, z - C.throne.z) < 2.2) h = Math.max(h, 2.9);
  if (C.tables.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 1.4)) h = Math.max(h, .9);
  if (Math.hypot(x - C.tablet[0], z - C.tablet[1]) < 1.2) h = Math.max(h, 2.8);
  return h;
}

export function createWaterCurtainCave(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const rock = matte(0x8a8378), rock2 = matte(0x77706a), rock3 = matte(0x9c9588), moss = matte(0x6a8a4a), sand = matte(0xb9ae98);
  // Patterned floor (flagstones round the throne, sand, moss by the stream): one surface.
  scene.add(createPatternGround(THREE, { size: 44, segments: 66, tint: caveFloorTint(C), name: 'Cave floor' }));
  const walls = addGroup(THREE, scene, 'Cave walls');
  // Rock columns all round, leaning in, with slabs above that leave a round skylight.
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU, r = 18 + (i % 3) * .6;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < .2) continue; // the mouth passage
    const x = Math.sin(a) * r, z = Math.cos(a) * r, h = 11 + (i * 37 % 4);
    const column = mesh(new THREE.CylinderGeometry(1.6, 2.6, h, 6), i % 2 ? rock : rock2, x, h / 2, z, 1, 1, 1, walls);
    column.rotation.set(Math.cos(a) * -.18, a, Math.sin(a) * .18);
    const slab = mesh(facet, rock3, Math.sin(a) * (r - 2.4), h + .6, Math.cos(a) * (r - 2.4), 3.4, .9, 2.6, walls);
    slab.rotation.y = a;
    if (i % 3 === 0) mesh(round, moss, x * .95, h * .5, z * .95, .8, .5, .6, walls);
  }
  // Stalactites hanging from the slabs, and boulders along the foot of the walls.
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + .1, r = 15;
    mesh(new THREE.ConeGeometry(.4, 1.8 + (i % 3) * .6, 5), rock3, Math.sin(a) * r, 10.4 - (i % 3) * .3, Math.cos(a) * r, 1, 1, 1, walls).rotation.x = Math.PI;
    mesh(facet, i % 2 ? rock : rock2, Math.sin(a) * 16.4, .5, Math.cos(a) * 16.4, 1.2, 1, 1.1, walls);
  }
  // The mouth: a rock passage from the curtain back to the north wall, with jambs
  // either side of the curtain and a lintel above it.
  const cu = C.curtain;
  for (const s of [-1, 1]) {
    mesh(facet, rock2, cu.x + s * (cu.width / 2 + .9), cu.top / 2, cu.z - .2, 1.4, cu.top * .62, 1.3, walls);
    mesh(box, rock, cu.x + s * (cu.width / 2 + 1.4), (cu.top + 2) / 2, cu.z - 3.4, 2, cu.top + 2, 6.4, walls);
  }
  mesh(box, rock2, cu.x, cu.top + .5, cu.z - .2, cu.width + 3, 1.2, 1.6, walls);
  mesh(box, rock, cu.x, cu.top + 1.6, cu.z - 3.4, cu.width + 4.8, 1.4, 6.4, walls);
  // Daylight beyond the curtain: a bright backdrop (unlit), so the water shines.
  const day = new THREE.Mesh(new THREE.PlaneGeometry(cu.width + 1, cu.top + .5), new THREE.MeshBasicMaterial({ color: 0xdff4ff, fog: false }));
  day.name = 'Daylight outside';
  day.position.set(cu.x, cu.top / 2, cu.z - 1.2);
  scene.add(day);
  const curtain = createWaterfall(THREE, scene, kit, { x: cu.x, z: cu.z, width: cu.width, top: cu.top, name: 'Water curtain', color: 0xc8eefa, glow: 0x6aa8c0 }); // daylight shines through it

  // The stream running in under the curtain, and the arched stone bridge over it.
  const waterMat = new THREE.MeshLambertMaterial({ color: 0x6cc0dc, emissive: 0x123a48, flatShading: true });
  const stream = addGroup(THREE, scene, 'Cave stream');
  for (let i = 1; i < C.stream.length; i++) {
    const [ax, az] = C.stream[i - 1], [bx, bz] = C.stream[i];
    const strip = mesh(box, waterMat, (ax + bx) / 2, .03, (az + bz) / 2, 1.3, .05, Math.hypot(bx - ax, bz - az) + 1, stream);
    strip.rotation.y = Math.atan2(bx - ax, bz - az);
  }
  const bridge = addGroup(THREE, scene, 'Stone bridge', C.bridge.x, 0, C.bridge.z, Math.PI / 2);
  for (let i = 0; i < 7; i++) {
    const a = (i / 6 - .5) * 1.6;
    mesh(box, rock3, Math.sin(a) * 1.6, .1 + Math.cos(a) * .55 - .2, 0, .5, .16, 1.3, bridge).rotation.z = -a * .6;
  }
  // The throne: a dais with steps, a high-backed stone seat, cushions of leaves and flowers.
  const throne = addGroup(THREE, scene, 'Stone throne', C.throne.x, 0, C.throne.z);
  mesh(new THREE.CylinderGeometry(2, 2.2, .5, 8), rock3, 0, .25, 0, 1, 1, 1, throne);
  mesh(new THREE.CylinderGeometry(1.3, 1.5, .4, 8), rock, 0, .7, 0, 1, 1, 1, throne);
  mesh(box, rock2, 0, 1.15, -.3, 1.4, .5, 1, throne);
  mesh(box, rock2, 0, 2, -.75, 1.5, 1.8, .4, throne);
  for (const s of [-1, 1]) mesh(box, rock2, s * .75, 1.55, -.25, .25, .5, 1, throne);
  mesh(round, matte(0x6fa84c), 0, 1.45, -.25, .6, .1, .45, throne);
  for (let i = 0; i < 5; i++) mesh(round, matte([0xf3a9bd, 0xf6d24a, 0xffffff][i % 3]), -.6 + i * .3, 2.95, -.75, .14, .14, .1, throne);
  // Stone tables with stools, stone bowls and cups.
  const tables = C.tables.map(([tx, tz], i) => {
    const table = addGroup(THREE, scene, 'Stone table', tx, 0, tz, i);
    mesh(new THREE.CylinderGeometry(.9, 1, .16, 9), rock3, 0, .72, 0, 1, 1, 1, table);
    mesh(new THREE.CylinderGeometry(.3, .5, .66, 7), rock, 0, .33, 0, 1, 1, 1, table);
    for (let k = 0; k < 3; k++) {
      const a = k / 3 * TAU;
      mesh(new THREE.CylinderGeometry(.28, .32, .4, 7), rock, Math.sin(a) * 1.4, .2, Math.cos(a) * 1.4, 1, 1, 1, table);
      mesh(new THREE.CylinderGeometry(.13, .09, .1, 8), rock2, Math.sin(a) * .5, .85, Math.cos(a) * .5, 1, 1, 1, table);
    }
    return table;
  });
  // Beds of leaves on low rock slabs.
  for (const [bx, bz, yaw] of C.beds) {
    const bed = addGroup(THREE, scene, 'Leaf bed', bx, 0, bz, yaw);
    mesh(box, rock, 0, .2, 0, 1.4, .4, 2.2, bed);
    for (let k = 0; k < 5; k++) mesh(facet, matte(k % 2 ? 0x6fa84c : 0x8cbc5a), (k % 2 - .5) * .5, .45, -.8 + k * .4, .5, .08, .35, bed).rotation.y = k;
  }
  // A heap of fruit (it tumbles and settles when tapped).
  const fruit = addGroup(THREE, scene, 'Fruit heap', C.fruit[0], 0, C.fruit[1]);
  mesh(new THREE.CylinderGeometry(.9, 1, .3, 9), rock3, 0, .15, 0, 1, 1, 1, fruit);
  const fruitTop = addGroup(THREE, fruit, 'Fruit pile', 0, .3, 0);
  const fruitColors = [0xf6a46a, 0xee7f6a, 0xf6d24a, 0x8cbc5a, 0xb05ab0];
  for (let k = 0; k < 14; k++) {
    const a = k * 2.4, r = k < 8 ? .6 : k < 12 ? .32 : 0, y = k < 8 ? .14 : k < 12 ? .38 : .6;
    mesh(round, matte(fruitColors[k % 5]), Math.sin(a) * r, y, Math.cos(a) * r, .17, .17, .17, fruitTop);
  }
  // A big drum on a stand.
  const drum = addGroup(THREE, scene, 'Drum', C.drum[0], 0, C.drum[1], -.9);
  for (const s of [-1, 1]) mesh(box, matte(0x8a5a2a), s * .55, .5, 0, .1, 1, .1, drum);
  const drumBody = addGroup(THREE, drum, 'Drum body', 0, 1.05, 0);
  mesh(new THREE.CylinderGeometry(.5, .5, .55, 12).rotateX(Math.PI / 2), matte(0xb8322c), 0, 0, 0, 1, 1, 1, drumBody);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.48, .48, .02, 12).rotateX(Math.PI / 2), matte(0xf1e2c2), 0, 0, s * .285, 1, 1, 1, drumBody);
  // The old stone tablet with golden marks (the cave's name in an old script; not readable).
  const tablet = addGroup(THREE, scene, 'Stone tablet', C.tablet[0], 0, C.tablet[1], C.tablet[2]);
  mesh(box, rock2, 0, .2, 0, 1.6, .4, .8, tablet);
  mesh(box, rock3, 0, 1.4, 0, 1.2, 2.1, .3, tablet);
  mesh(box, rock2, 0, 2.55, 0, 1.4, .25, .4, tablet);
  const marksMat = new THREE.MeshLambertMaterial({ color: 0xe0b041, emissive: 0x3a2800, flatShading: true });
  const marks = addGroup(THREE, tablet, 'Tablet marks', 0, 0, .16);
  for (let col = 0; col < 2; col++) for (let k = 0; k < 4; k++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(k % 2 ? .22 : .12, .06, .02), marksMat);
    m.name = 'Golden mark';
    m.position.set(-.22 + col * .44, 2.1 - k * .4, 0);
    marks.add(m);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(.05, .2, .02), marksMat);
    m2.name = 'Golden mark';
    m2.position.set(-.22 + col * .44 + (k % 2 ? .06 : -.04), 2 - k * .4, 0);
    marks.add(m2);
  }
  // Glowing crystals.
  const crystals = C.crystals.map(([cx, cz], i) => {
    const group = addGroup(THREE, scene, 'Crystals', cx, 0, cz, i);
    const glow = new THREE.MeshLambertMaterial({ color: [0x9ad8ff, 0xd8a8ff, 0xa8ffd8][i], emissive: [0x2a5a7a, 0x5a2a7a, 0x2a7a5a][i], flatShading: true });
    for (let k = 0; k < 5; k++) {
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), glow);
      c.name = 'Crystal';
      c.scale.set(.22, .7 + (k % 3) * .3, .22);
      c.position.set(Math.cos(k * 1.3) * .35, .5 + (k % 3) * .15, Math.sin(k * 1.3) * .35);
      c.rotation.z = (k % 2 ? 1 : -1) * .3;
      group.add(c);
    }
    return { group, glow, base: glow.emissive.clone() };
  });
  // Paper lanterns hanging from the walls on long cords.
  const lanternMat = new THREE.MeshLambertMaterial({ color: 0xe8503a, emissive: 0x7a2210, flatShading: true });
  for (const [lx, lz] of C.lanterns) {
    const lantern = addGroup(THREE, scene, 'Lantern', lx, 4.6, lz);
    mesh(box, matte(0x3a2a22), 0, 1.6, 0, .02, 3.2, .02, lantern);
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(.3, 1), lanternMat);
    body.scale.set(1, 1.2, 1);
    lantern.add(body);
    mesh(new THREE.CylinderGeometry(.12, .12, .08, 8), matte(0xe0b041), 0, .36, 0, 1, 1, 1, lantern);
  }
  // Vines hanging from the roof (a monkey swings on one).
  const vine = addGroup(THREE, scene, 'Hanging vine', C.vine[0], 7.6, C.vine[1]);
  mesh(box, matte(0x4f7a3a), 0, -2.6, 0, .05, 5.2, .05, vine);
  for (let k = 0; k < 6; k++) mesh(facet, matte(0x6fa84c), (k % 2 ? .1 : -.1), -.6 - k * .8, 0, .16, .06, .1, vine);

  let clock = 0, tumble = 0, ring = 0, gleam = 0, boom = 0;
  const fruitTap = createTapReaction({ duration: 2, apply(p) { tumble = pulse(p); }, rest() { tumble = 0; } });
  const crystalTap = createTapReaction({ duration: 2.4, apply(p) { gleam = hold(p, [.05, .6], .3); }, rest() { gleam = 0; } });
  const tabletTap = createTapReaction({ duration: 2.4, apply(p) { ring = hold(p, [.05, .6], .3); }, rest() { ring = 0; } });
  const drumTap = createTapReaction({ duration: 2.2, apply(p) { boom = p; }, rest() { boom = 0; } });
  const lit = new THREE.Color(0xfff2a0);
  return {
    curtain, throne, tables, fruit, drum, tablet, crystals, vine, bridge,
    targets: {
      fruit: { id: 'fruit-heap', object: fruit, hit: createHitBox(THREE, fruit, { y: .5, radius: 1.1 }), onTap() { fruitTap.trigger(); sound('chatter'); } },
      drum: { id: 'drum', object: drum, hit: createHitBox(THREE, drum, { y: 1, radius: .9 }), onTap() { drumTap.trigger(); sound('drum'); } },
      tablet: { id: 'stone-tablet', object: tablet, hit: createHitBox(THREE, tablet, { y: 1.4, radius: 1.1 }), onTap() { tabletTap.trigger(); sound('shine'); } },
      crystals: { id: 'crystals', object: crystals[0].group, hit: createHitBox(THREE, crystals[0].group, { y: .8, radius: .9 }), onTap() { crystalTap.trigger(); sound('sparkle'); } },
    },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step;
      for (const tap of [fruitTap, crystalTap, tabletTap, drumTap]) tap.update(step);
      curtain.update(step);
      fruitTop.position.y = .3 + .25 * tumble * Math.abs(Math.sin(clock * 6));
      fruitTop.rotation.y = 1.2 * tumble;
      crystals.forEach(({ group, glow, base }, i) => {
        glow.emissive.copy(base).lerp(lit, Math.min(1, .15 + .15 * Math.sin(clock * 1.3 + i) + .7 * gleam));
        group.scale.setScalar(1 + .12 * gleam);
      });
      marksMat.emissive.setRGB(.23 + .6 * ring, .16 + .45 * ring, 0);
      drumBody.scale.setScalar(1 + .06 * Math.max(0, Math.sin(boom * 40)) * (1 - boom));
      vine.rotation.z = .25 * Math.sin(clock * 1.1);
    },
    reset() {
      clock = 0; tumble = gleam = ring = boom = 0;
      for (const tap of [fruitTap, crystalTap, tabletTap, drumTap]) tap.reset();
      curtain.reset();
    },
  };
}
