import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';
import { TAU, createInstances, lambert } from './props.js';

// The lake behind the Bali terrace, after the temple of Ulun Danu Beratan (the user's picture,
// 2026-12-26): a tall meru of eleven roofs and a small one of three on their own islets,
// mountains with cloud lying against them, and everything mirrored in the still water.
export const LAKE = Object.freeze({ level: -.45, great: Object.freeze([-3.2, -23]), small: Object.freeze([8.4, -27]) });

export function createLake(THREE, scene, kit, { shore = -10, side = 24 } = {}) {
  const { mesh, box, round, matte } = kit, W = LAKE.level;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const roofOf = (top, base, h) => new THREE.CylinderGeometry(top, base, h, 4).rotateY(Math.PI / 4);
  // What stands in or beyond the water is built once and then mirrored under it.
  const view = addGroup(THREE, scene, 'Lake view');

  /** A meru: a brick shrine and `tiers` black palm-fibre roofs, each smaller than the one below. */
  function meru(parent, x, z, tiers, width) {
    const tower = addGroup(THREE, parent, `Meru of ${tiers} roofs`, x, W, z);
    mesh(box, matte(0x8a7a70), 0, .35, 0, width * 1.15, .7, width * 1.15, tower);
    mesh(box, matte(0xc8603a), 0, 1.3, 0, width * .62, 1.2, width * .62, tower);
    for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(box, matte(0xf2c03a), a * width * .34, 1.3, b * width * .34, .14, 1.25, .14, tower);
    mesh(box, matte(0x6a3a2a), 0, 1.1, width * .32, width * .22, .8, .05, tower);
    let y = 2.05;
    for (let i = 0; i < tiers; i++) {
      const w = width * (1 - .62 * i / Math.max(3, tiers - 1)), h = .36;
      mesh(roofOf(w * .34, w * .86, h), matte(i % 2 ? 0x2c2a30 : 0x383238), 0, y, 0, 1, 1, 1, tower);
      mesh(box, matte(0xf2c03a), 0, y - h / 2 - .02, 0, w * 1.18, .05, w * 1.18, tower);
      mesh(box, matte(0xa8482e), 0, y + h / 2 + .09, 0, w * .26, .2, w * .26, tower);
      y += h + .2;
    }
    mesh(new THREE.ConeGeometry(.16, .7, 6), matte(0xf2c03a), 0, y + .12, 0, 1, 1, 1, tower);
  }
  /** An islet: grass on a stone wall, with shrubs round its edge. */
  function islet(x, z, rx, rz) {
    const land = addGroup(THREE, view, 'Islet', x, W, z);
    mesh(drum(1, 1.04, .34, 16), matte(0x8a8278), 0, .1, 0, rx, 1, rz, land);
    mesh(drum(.96, .96, .12, 16), matte(0x5a9a48), 0, .32, 0, rx, 1, rz, land);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, k = .3 + .3 * hash2(i, Math.abs(x) * 7); mesh(round, matte([0x2f7a44, 0x4a9a4c, 0x3a8650][i % 3]), Math.sin(a) * rx * .85, .42 + k * .4, Math.cos(a) * rz * .85, k, k * (i % 4 ? .9 : 1.9), k, land); }
  }
  const [gx, gz] = LAKE.great, [sx, sz] = LAKE.small;
  islet(gx + 1.2, gz, 5, 3.2); islet(sx, sz, 2.8, 2.1);
  meru(view, gx, gz, 11, 3); meru(view, sx, sz, 3, 2);
  // The open pavilion beside the great meru, under a thick thatched roof.
  const hall = addGroup(THREE, view, 'Temple pavilion', gx + 3.9, W, gz + .4);
  mesh(box, matte(0x8a7a70), 0, .6, 0, 2.5, .5, 2.1, hall);
  for (const a of [-1, 1]) for (const b of [-1, 1]) mesh(box, matte(0xc8603a), a, 1.5, b * .8, .2, 1.4, .2, hall);
  mesh(roofOf(.55, 2.3, 1.15), matte(0x3a3236), 0, 2.75, 0, 1, 1, .85, hall); mesh(box, matte(0xf2c03a), 0, 2.18, 0, 3.3, .08, 2.8, hall); mesh(box, matte(0x5a4a48), 0, 3.4, 0, .9, .18, .3, hall);
  // Dark blue mountains all along the far shore, and lower green hills before them.
  for (let i = 0; i < 15; i++) { const x = -105 + i * 15 + 5 * hash2(i, 3), h = 17 + 13 * hash2(i, 4) + (i > 2 && i < 8 ? 7 : 0); mesh(new THREE.ConeGeometry(17 + 7 * hash2(i, 5), h, 8), matte(i % 2 ? 0x34527e : 0x3f6090), x, W + h / 2 - .5, -82 - 5 * (i % 3), 1, 1, .5, view).rotation.y = i; }
  for (let i = 0; i < 22; i++) { const x = -68 + i * 6.4 + 3 * hash2(i, 6), h = 3 + 3.5 * hash2(i, 7); mesh(round, matte(i % 2 ? 0x2a5a52 : 0x336a56), x, W, -62 - 5 * hash2(i, 8), 4 + 3 * hash2(i, 9), h, 3, view); }
  // Clouds lying against the mountains, gold where the low sun finds them.
  const cloud = new THREE.IcosahedronGeometry(1, 1), soft = (color, emissive) => new THREE.MeshLambertMaterial({ color, emissive, flatShading: true });
  const white = createInstances(THREE, view, 'Lake clouds', cloud, soft(0xfff4ec, 0x8a7a80), 70), gold = createInstances(THREE, view, 'Golden clouds', cloud, soft(0xffd890, 0xa86a30), 34);
  const drift = time => {
    for (let i = 0; i < 70; i++) { const bank = Math.floor(i / 10), x = -52 + bank * 15 + (i % 10 - 5) * 1.7 + 1.5 * Math.sin(time * .05 + bank), y = 7 + 2.4 * hash2(bank, 11) + 1.6 * hash2(i, 12); white.put(i, [x, y, -67 + 3 * hash2(i, 13)], [2 + 1.6 * hash2(i, 14), 1 + hash2(i, 15), 1.6]); }
    for (let i = 0; i < 34; i++) { const x = 8 + (i % 12) * 2.1 + Math.sin(time * .04 + i), y = 10 + 7 * hash2(i, 16) * Math.sin(Math.PI * ((i % 12) + .5) / 12); gold.put(i, [x, y, -70 + 3 * hash2(i, 17)], [2.2 + 1.8 * hash2(i, 18), 1.3 + hash2(i, 19), 1.8]); }
  };
  drift(0);
  const mirror = view.clone(true);
  mirror.name = 'Lake reflection'; mirror.scale.y = -1; mirror.position.y = 2 * W;
  scene.add(mirror);
  // The clouds move; their reflections share the same instance places.
  mirror.traverse(node => {
    if (node.isInstancedMesh) node.instanceMatrix = (node.name === white.mesh.name ? white : gold).mesh.instanceMatrix;
  });
  // The still water over the reflections, open lake behind the terrace and off both its sides.
  const water = new THREE.MeshLambertMaterial({ color: 0x4a86c8, emissive: 0x10283c, transparent: true, opacity: .5, depthWrite: false });
  const sheet = (w, d, x, z) => { const one = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), water); one.name = 'Lake water'; one.position.set(x, W, z); scene.add(one); };
  sheet(260, 90, 0, shore - 45); for (const s of [-1, 1]) sheet(100, 90, s * (side + 50), shore + 45);
  // Streaks of light on the water, lotus leaves and a little fishing boat.
  const glints = createInstances(THREE, scene, 'Lake glints', new THREE.BoxGeometry(1, 1, 1), lambert(THREE, 0xfff0c8, { emissive: 0x8a6a40 }), 60);
  const pads = createInstances(THREE, scene, 'Lotus leaves', drum(1, 1, .04, 9), lambert(THREE, 0x4a9a4c), 40), lotus = createInstances(THREE, scene, 'Lotus flowers', new THREE.ConeGeometry(1, 1.4, 6), lambert(THREE, 0xf8a0c0), 14);
  for (let i = 0; i < 40; i++) { const x = (i < 20 ? -16 : 12) + 8 * hash2(i, 21), z = shore - 1.2 - 4 * hash2(i, 22); pads.put(i, [x, W + .03, z], .25 + .2 * hash2(i, 23)); if (i < 14) lotus.put(i, [x + (i % 2 ? 8 : 0), W + .2, z], .14); }
  const boat = addGroup(THREE, scene, 'Jukung boat', -11, W, -19, .5);
  mesh(round, matte(0xf4f0e0), 0, .15, 0, .45, .3, 1.7, boat); mesh(box, matte(0xd8402e), 0, .32, 0, .7, .08, 2.2, boat); mesh(round, matte(0x3a6a9a), 0, .75, -.2, .22, .34, .2, boat); mesh(new THREE.ConeGeometry(.42, .28, 8), matte(0xe8c878), 0, 1.22, -.2, 1, 1, 1, boat);

  return function draw(time) {
    drift(time);
    for (let i = 0; i < 60; i++) { const x = -30 + 60 * hash2(i, 31), z = shore - 2 - 38 * hash2(i, 32), k = .5 + .5 * Math.sin(time * 1.5 + i * 2); glints.put(i, [x, W + .02, z], [(.4 + .9 * hash2(i, 33)) * k + .001, .012, .05]); }
    boat.position.y = W + .05 * Math.sin(time * 1.2); boat.rotation.z = .04 * Math.sin(time * .9);
  };
}
