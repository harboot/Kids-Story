import { addGroup } from '../../core/geometry.js';
import { hold } from '../../core/story-timeline.js';
import { createSetGround, gardenTint } from './ground.js';

// The palace garden of scenes 1 and 3: a lotus pool with a stone rim, a split brick gate
// (candi bentar) behind it, frangipani trees, a peacock and butterflies. GARDEN is the
// quiet corner of scene 3 at dusk; scene 1 gives its own layout (MORNING_GARDEN).
export const GARDEN = Object.freeze({
  pool: { x: 0, z: -1.7, width: 5.6, depth: 3 },
  gate: { x: 0, z: -6.2, gap: 1.5 },
  peacock: { x: -4.4, z: -.7, yaw: 1.1 },
  bush: { x: 3.7, z: -.9 },
  trees: [[-4.6, -5.2, 3.3], [4.5, -5.4, 3.5], [-5.6, 1.8, 3.1], [5.4, 2.6, 3.2], [-5.2, 7.6, 3.4], [5.6, 8.2, 3.1]],
  lamps: [[-3.8, 3.4], [3.8, 3.4], [-2.4, -4.4], [2.4, -4.4]],
});

export function gardenGround(x, z, G = GARDEN) {
  for (const side of [-1, 1]) {
    if (Math.abs(x - side * (G.gate.gap / 2 + 1.05)) < 1.3 && Math.abs(z - G.gate.z) < 1.2) return 4.6;
  }
  if (Math.abs(z - G.gate.z) < .5 && Math.abs(x) < 12) return 1.7; // the garden wall
  for (const [tx, tz, h] of G.trees) if (Math.hypot(x - tx, z - tz) < 1.5) return h + 1;
  return .1;
}

export function createGarden(THREE, scene, kit, { layout: G = GARDEN, tint = gardenTint(G) } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Palace garden');
  // One patterned floor: grass, sand paths, damp grass round the pool and fallen frangipani.
  createSetGround(THREE, land, { size: 80, tint });
  // The pool: a stone rim round still water with lotus pads.
  const { x: px, z: pz, width, depth } = G.pool;
  const stone = matte(0x9c8f80), light = matte(0xb6a894);
  mesh(box, matte(0x4f8a8c), px, .02, pz, width, .06, depth, land);
  for (const side of [-1, 1]) {
    mesh(box, side < 0 ? stone : light, px, .12, pz + side * (depth / 2 + .15), width + .6, .24, .3, land);
    mesh(box, stone, px + side * (width / 2 + .15), .12, pz, .3, .24, depth, land);
  }
  const water = new THREE.MeshLambertMaterial({ color: 0x6fb2b0, transparent: true, opacity: .82 });
  const pool = addGroup(THREE, scene, 'Lotus pool', px, 0, pz);
  const surface = mesh(box, water, 0, .07, 0, width, .02, depth, pool);
  surface.name = 'Pool water';
  const pad = matte(0x5d8f4a), petal = matte(0xf2b5c4), heart = matte(0xf4d27a);
  const lotus = [];
  for (let i = 0; i < 9; i++) {
    const x = px + (width - 1.2) * ((i * 1.73) % 4.4 / 4.4 - .5), z = pz + (depth - 1) * ((i * .87) % 2 / 2 - .5);
    mesh(new THREE.CylinderGeometry(.26, .26, .02, 9), pad, x, .1, z, 1, 1, 1, land);
    if (i % 2) continue;
    const flower = addGroup(THREE, scene, 'Lotus flower', x + .06, .12, z + .04);
    for (let k = 0; k < 6; k++) {
      const leaf = mesh(facet, petal, Math.cos(k * 1.05) * .07, .06, Math.sin(k * 1.05) * .07, .06, .12, .04, flower);
      leaf.rotation.set(Math.sin(k * 1.05) * .5, 0, -Math.cos(k * 1.05) * .5);
    }
    mesh(round, heart, 0, .08, 0, .045, .04, .045, flower);
    lotus.push(flower);
  }
  // A koi that leaps out of the pool on a tap.
  const koi = addGroup(THREE, scene, 'Leaping koi', px + .8, .05, pz + .2);
  mesh(round, matte(0xe8873f), 0, 0, 0, .1, .09, .24, koi);
  mesh(round, matte(0xf4efe4), 0, .04, .06, .08, .06, .1, koi);
  mesh(facet, matte(0xe8873f), 0, 0, -.25, .02, .12, .1, koi);
  koi.visible = false;
  const ripple = mesh(new THREE.TorusGeometry(.3, .02, 4, 18), new THREE.MeshBasicMaterial({ color: 0xd6eeea, transparent: true, opacity: .8 }), px + .8, .09, pz + .2);
  ripple.name = 'Pool ripple';
  ripple.rotation.x = Math.PI / 2;
  ripple.visible = false;

  // The split gate: two stepped brick towers with a garden wall either side.
  const brick = matte(0xb0563c), dark = matte(0x8a3f2e), cap = matte(0xc9b08a);
  for (const side of [-1, 1]) {
    const tower = addGroup(THREE, scene, 'Split gate tower', side * (G.gate.gap / 2 + 1.05), 0, G.gate.z);
    const steps = [[2, .7], [1.75, .9], [1.5, .8], [1.2, .7], [.9, .6], [.6, .5]];
    let y = 0;
    steps.forEach(([w, h], i) => {
      mesh(box, i % 2 ? dark : brick, 0, y + h / 2, 0, w, h, w * .9, tower);
      mesh(box, cap, 0, y + h, 0, w + .08, .06, w * .9 + .08, tower);
      y += h;
    });
    mesh(new THREE.ConeGeometry(.22, .5, 4), cap, 0, y + .25, 0, 1, 1, 1, tower).rotation.y = Math.PI / 4;
    mesh(box, brick, side * 6.5, .8, 0, 10.5, 1.6, .5, tower);
    mesh(box, cap, side * 6.5, 1.62, 0, 10.6, .08, .58, tower);
  }
  // Frangipani trees with white flowers.
  const bark = matte(0x8a7766), leafGreen = matte(0x5f8a4a), blossom = matte(0xf8f1dc), sunny = matte(0xf2cf74);
  for (const [x, z, h] of G.trees) {
    const tree = addGroup(THREE, scene, 'Frangipani tree', x, 0, z);
    mesh(new THREE.CylinderGeometry(.12, .2, h * .55, 7), bark, 0, h * .27, 0, 1, 1, 1, tree);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + .4;
      const branch = mesh(new THREE.CylinderGeometry(.06, .09, h * .5, 6), bark, Math.cos(a) * .35, h * .65, Math.sin(a) * .35, 1, 1, 1, tree);
      branch.rotation.set(Math.sin(a) * .55, 0, -Math.cos(a) * .55);
      mesh(round, leafGreen, Math.cos(a) * .75, h * .88, Math.sin(a) * .75, .75, .4, .75, tree);
      for (let k = 0; k < 3; k++) {
        mesh(round, k % 2 ? sunny : blossom, Math.cos(a + k) * .85, h * .98 + .06 * k, Math.sin(a + k) * .85, .1, .06, .1, tree);
      }
    }
  }
  // A flowering bush where the butterflies live.
  const bush = addGroup(THREE, scene, 'Butterfly bush', G.bush.x, 0, G.bush.z);
  for (let i = 0; i < 4; i++) mesh(round, matte(i % 2 ? 0x6b8f4e : 0x58804a), Math.cos(i * 1.6) * .35, .45 + .1 * (i % 2), Math.sin(i * 1.6) * .3, .55, .45, .5, bush);
  for (let i = 0; i < 10; i++) mesh(round, matte(i % 3 ? 0xe69a6a : 0xf3d37f), Math.cos(i * 2.4) * .5, .7 + .2 * Math.sin(i), Math.sin(i * 2.4) * .45, .07, .06, .07, bush);
  const butterflies = Array.from({ length: 3 }, (_, i) => {
    const fly = addGroup(THREE, bush, 'Garden butterfly', 0, 1, 0);
    const wing = matte([0xf2b84b, 0x8fc3e8, 0xe58fb1][i]);
    const wings = [-1, 1].map(side => {
      const pivot = addGroup(THREE, fly, 'Butterfly wing', 0, 0, 0);
      mesh(round, wing, side * .07, 0, 0, .08, .01, .06, pivot);
      return pivot;
    });
    return { fly, wings, phase: i * 2.1 };
  });
  // Lanterns along the path (golden at dusk).
  const lamp = matte(0xf6c36a), post = matte(0x6c4b3a);
  for (const [x, z] of G.lamps) {
    mesh(box, post, x, .55, z, .1, 1.1, .1, land);
    mesh(box, lamp, x, 1.18, z, .24, .26, .24, land);
    mesh(new THREE.ConeGeometry(.21, .16, 4), matte(0xb0563c), x, 1.39, z, 1, 1, 1, land).rotation.y = Math.PI / 4;
  }
  // A peacock that fans its tail on a tap.
  const peacock = createPeacock(THREE, scene, kit, G.peacock);
  return { pool, surface, lotus, koi, ripple, bush, butterflies, peacock };
}

function createPeacock(THREE, scene, kit, spot) {
  const { mesh, matte, round, facet } = kit;
  const root = addGroup(THREE, scene, 'Garden peacock', spot.x, 0, spot.z, spot.yaw);
  const blue = matte(0x2f6fa8), teal = matte(0x2f8c7c), beak = matte(0xd8b06a), dark = matte(0x2b2a33);
  const body = addGroup(THREE, root, 'Peacock body');
  mesh(round, blue, 0, .62, 0, .22, .26, .34, body);
  mesh(round, blue, 0, .98, .2, .08, .3, .08, body);
  mesh(round, blue, 0, 1.25, .25, .1, .11, .12, body);
  mesh(facet, beak, 0, 1.24, .38, .03, .03, .08, body);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .05, 1.28, .32, .018, .02, .015, body);
    mesh(round, beak, side * .08, .2, 0, .025, .22, .025, body);
  }
  for (let i = 0; i < 3; i++) mesh(round, teal, (i - 1) * .04, 1.42, .23, .015, .06, .015, body);
  // The tail trails behind at rest and fans up into a wheel.
  const tail = addGroup(THREE, root, 'Peacock tail', 0, .62, -.25);
  const feathers = Array.from({ length: 9 }, (_, i) => {
    const pivot = addGroup(THREE, tail, 'Tail feather', 0, 0, 0);
    pivot.userData.spread = (i - 4) * .28;
    mesh(facet, i % 2 ? teal : matte(0x3f8f5a), 0, 0, -.6, .16, .03, 1.2, pivot);
    mesh(round, matte(0xd9b44a), 0, .02, -1.05, .09, .03, .09, pivot);
    mesh(round, blue, 0, .035, -1.05, .045, .03, .045, pivot);
    return pivot;
  });
  return { root, body, tail, feathers };
}

/**
 * The garden's own life, the same in every scene that uses it: the koi leaps (`jump`, the
 * seconds into a 2.2 s action or -1), butterflies circle their bush and fly wide (`burst`),
 * and the peacock fans its tail (`show`, 2.6 s). `air` keeps the phases; reset it with the scene.
 */
export function moveGarden(garden, air, dt, { jump = -1, burst = -1, show = -1 } = {}, { pool } = GARDEN) {
  air.idle += dt;
  air.wings += dt * 10;
  garden.koi.visible = jump >= 0 && jump < 1.2;
  if (garden.koi.visible) {
    const k = jump / 1.2;
    garden.koi.position.set(pool.x + .8 - .6 * k, .05 + .9 * Math.sin(Math.PI * k), pool.z + .2);
    garden.koi.rotation.x = -1.2 + 2.4 * k;
  }
  const wave = jump < 0 ? -1 : (jump - 1.1) / 1.1;
  garden.ripple.visible = wave > 0 && wave < 1;
  if (garden.ripple.visible) {
    garden.ripple.scale.setScalar(.5 + 2 * wave);
    garden.ripple.material.opacity = .8 * (1 - wave);
  }
  garden.lotus.forEach((flower, i) => { flower.rotation.y = .1 * Math.sin(air.idle * .6 + i); });
  const wide = burst < 0 ? 0 : hold(burst, [0, 1.8], .5);
  air.circle += dt * (.8 + .5 * wide);
  garden.butterflies.forEach(({ fly, wings: pair, phase }) => {
    const a = air.circle + phase;
    fly.position.set(Math.cos(a) * (.6 + .9 * wide), 1 + .2 * Math.sin(a * 2) + .6 * wide, Math.sin(a) * (.5 + .9 * wide));
    fly.rotation.y = -a;
    pair.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * .7 * Math.sin(air.wings + phase); });
  });
  const open = show < 0 ? 0 : hold(show, [.1, 2], .5);
  garden.peacock.tail.rotation.x = -1.35 * open;
  garden.peacock.feathers.forEach(feather => { feather.rotation.y = feather.userData.spread * (.25 + .75 * open); });
  garden.peacock.body.rotation.y = .25 * open * Math.sin(Math.max(0, show) * 3);
}
export const gardenAir = () => ({ idle: 0, wings: 0, circle: 0 });
