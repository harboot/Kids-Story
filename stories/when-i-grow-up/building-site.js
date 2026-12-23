import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createBirds, createButterflies, createInstances, createReaction } from './ambient.js';
import { TOWERS, createMeadow, createSkyline } from './skyline.js';
import { addHouse } from './town.js';

// The valley of scene 5: a river along z between two villages, and the bridge along x that
// will join them, its middle piece still missing. The builder works on a wooden jetty in
// front of it. The machines are in machines.js.
export const SITE = Object.freeze({ river: 4.9, water: -.85, road: 1.6, bridge: Object.freeze({ end: 5.6, gap: 1.65, half: 1.5 }), jetty: Object.freeze([-5.4, .9, 2.9, 6.1]), // x from, x to, z from, z to
  board: Object.freeze([-.45, 3.75]), windmill: Object.freeze([-20, -13]) });
export const VILLAGE_HOUSES = Object.freeze([ // x, z, yaw, width, depth, height, wall, roof
  [-13.5, -5.6, .5, 4.8, 4.2, 4, 0xf6d9a8, 0xc8553c], [-19.5, -5.8, .7, 4.8, 4.2, 4.4, 0xf4b8a8, 0x8a4a3a], [-14, -12.4, .4, 5, 4.4, 4.6, 0xc8e0c0, 0x4a7a5a], [-18.6, 6.4, 1.9, 4.8, 4.2, 4.2, 0xf8ecc8, 0xb8583c],
  [13.8, -6.2, -.5, 4.8, 4.2, 4.2, 0xbcd4f0, 0x3f5f86], [19.8, -5.6, -.7, 4.8, 4.2, 4, 0xe0c8ec, 0x6a4a86], [14.6, -13, -.4, 5, 4.4, 4.8, 0xf6e0b0, 0x46618a], [19, 6.6, -1.9, 4.8, 4.2, 4.4, 0xb8e0e0, 0x2f6a7a],
]);
export const SITE_TREES = Object.freeze([[-9.6, -8.6], [-9, -14], [-16.8, -17.5], [-24, 3.6], [-22, 11], [-14.5, 10.5], [9.8, -11], [10.4, -16.5], [18, -18], [24.5, 3.8], [22.5, 11.5], [14.8, 10.8], [-8.2, -21], [8.6, -23]]);
const FLOWERS = Object.freeze([[-11, 6.6], [-10.4, -6.6], [11.6, 7], [10.6, -7.4]]), CITY = TOWERS.filter(([, z]) => z < -30);

/** Height of the bridge's deck (and of the road) at x. */
export const bridgeHeight = x => { const u = Math.min(1, Math.abs(x) / SITE.bridge.end); return .02 + .85 * (1 - u * u); };

/** The height the camera must clear at (x, z). */
export function siteGround(x, z) {
  if (Math.abs(x) < SITE.bridge.end && Math.abs(z) < SITE.bridge.half + .2) return 2;
  if (Math.hypot(x - SITE.board[0], z - SITE.board[1]) < 1) return 2.1;
  for (const [hx, hz, , w, d, h] of VILLAGE_HOUSES) if (Math.hypot(x - hx, z - hz) < Math.max(w, d) * .75) return h + 2.2;
  for (const [tx, tz] of SITE_TREES) if (Math.hypot(x - tx, z - tz) < 1.9) return 4.2;
  if (Math.abs(x) > 6 && Math.abs(x) < 12.5 && z > -7 && z < 4.6) return 4; // the machines
  return 0;
}

export function createSite(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, site = addGroup(THREE, scene, 'Building site'), R = SITE.river, B = SITE.bridge;
  const block = (color, x, y, z, w, h, d, parent = site) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 10, parent = site) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const wood = 0xc8935a, plank = 0xdcae74, earth = 0xb98a5c, stone = 0xd8d2c4, dark = 0x34404e, white = 0xf8f4ea, yellow = 0xffc42e;

  // Two green banks, the river between them, an earth road on both sides.
  for (const s of [-1, 1]) {
    block(0x86c266, s * (R + 50), -.95, 0, 100, 1.7, 200); block(earth, s * (R + .12), -.72, 0, .5, 1.25, 200); block(0xd0a878, s * (R + 9.3), -.075, 0, 18.4, .08, 10); block(0xe4c79a, s * (R + 26), -.028, 0, 52, .05, SITE.road * 2);
  }
  createMeadow(THREE, site, kit, { half: 5, paved: false, blocked: (x, z) => VILLAGE_HOUSES.some(([hx, hz, , w, d]) => Math.hypot(x - hx, z - hz) < Math.hypot(w, d) / 2 + .4) || CITY.some(([tx, tz, w]) => Math.hypot(x - tx, z - tz) < w) || SITE_TREES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < .7) || Math.hypot(x - SITE.windmill[0], z - SITE.windmill[1]) < 2.6 });
  createSkyline(THREE, site, kit, CITY);
  block(0x4ab0d8, 0, SITE.water - .1, 0, R * 2 + .2, .2, 200);
  const waves = createInstances(THREE, scene, 'River waves', new THREE.BoxGeometry(1, .03, .12), matte(0xbfeaf8), 90), dummy = new THREE.Object3D();
  VILLAGE_HOUSES.forEach((spec, i) => addHouse(THREE, kit, site, spec, [0xe8604a, 0, 0, 0, 0x4a9ae0, 0, 0, 0][i]));
  const matrix = new THREE.Matrix4(), scatter = (name, geometry, color, list) => { const m = createInstances(THREE, site, name, geometry, matte(color), list.length); list.forEach(([x, y, z, a, b = a], i) => m.setMatrixAt(i, matrix.makeScale(a, b, a).setPosition(x, y, z))); };
  scatter('Valley tree trunks', new THREE.CylinderGeometry(.16, .24, 2, 6), 0x8a6448, SITE_TREES.map(([x, z]) => [x, .9, z, 1])); scatter('Valley trees', new THREE.IcosahedronGeometry(1, 1), 0x58a85a, SITE_TREES.flatMap(([x, z], i) => [[x, 2.6, z, 1.3 + i % 3 * .16], [x + .4, 3.7, z, .95], [x - .5, 3.2, z + .4, .8]]));
  scatter('Hills', new THREE.IcosahedronGeometry(1, 2), 0x9ed086, [-30, -20, 21, 31, -44, 45].map((x, i) => [x, -2, -50 + Math.abs(x) * .4, 13 + i % 3, 8 + i % 4 * 1.5]));
  scatter('River stones', new THREE.IcosahedronGeometry(1, 0), 0xc4c0b4, Array.from({ length: 46 }, (_, i) => [(i % 2 ? 1 : -1) * (R - .15 - i % 5 * .12), SITE.water, -38 + i * 1.7 + i % 3 * .4, .3 + i % 4 * .12]).filter(([, , z]) => Math.abs(z) > 2 && (z < 2 || z > 6.6)));
  scatter('Reeds', new THREE.ConeGeometry(.07, 1.2, 4), 0x6aa84a, Array.from({ length: 60 }, (_, i) => [(i % 2 ? 1 : -1) * (R - .35 - i * 7 % 5 * .1), SITE.water + .5, -30 + i * 1.1, 1]).filter(([, , z]) => Math.abs(z) > 2.4 && (z < 2 || z > 6.8)));
  for (const [x, z] of FLOWERS) for (let k = 0; k < 9; k++) mesh(round, matte([0xff7a9a, 0xffd84a, 0xffffff][k % 3]), x + (k % 3 - 1) * .4, .18, z + (Math.floor(k / 3) - 1) * .4, .13, .13, .13, site);

  // The bridge: stone piers, the arched deck in planks, open in the middle; `span` builds one piece.
  const span = (from, to, parent, x0 = 0, y0 = 0) => { const n = Math.max(2, Math.round((to - from) / .42)), w = (to - from) / n; for (let i = 0; i < n; i++) { const x = from + (i + .5) * w, slope = Math.atan2(bridgeHeight(x + .1) - bridgeHeight(x - .1), .2); const deck = block(i % 2 ? plank : wood, x - x0, bridgeHeight(x) - .09 - y0, 0, w * 1.02, .16, B.half * 2, parent); deck.rotation.z = slope; for (const s of [-1, 1]) block(stone, x - x0, bridgeHeight(x) - .3 - y0, s * (B.half - .12), w * 1.04, .3, .26, parent).rotation.z = slope; } };
  span(-B.end, -B.gap, site); span(B.gap, B.end, site);
  for (const s of [-1, 1]) for (const [x, w] of [[2.35, .9], [4.95, .7]]) { block(stone, s * x, bridgeHeight(x) / 2 - .75, 0, w, bridgeHeight(x) + 1, B.half * 2 - .3); block(0xb8b2a4, s * x, SITE.water + .05, 0, w + .24, .3, B.half * 2); }
  // Its brick walls, which build themselves: 0..1 of the bricks are in place.
  const wall = []; for (const s of [-1, 1]) for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row % 2; i++) { const x = s * (B.gap + .24 + (i + row % 2 * .5) * .43); wall.push([x, bridgeHeight(x) + .12 + row * .21, side * (B.half - .12)]); }
  wall.sort((a, b) => a[1] - bridgeHeight(a[0]) - b[1] + bridgeHeight(b[0]) || Math.abs(b[0]) - Math.abs(a[0]));
  const bricks = createInstances(THREE, scene, 'Bridge bricks', new THREE.BoxGeometry(.41, .19, .24), new THREE.MeshLambertMaterial({ color: 0xffffff }), wall.length), tint = new THREE.Color(); wall.forEach((_, i) => bricks.setColorAt(i, tint.set([0xd8694a, 0xc85a40, 0xe07a56][i * 7 % 3])));

  // The missing middle piece, with its own walls and four rings for the hook.
  const middle = addGroup(THREE, scene, 'Middle piece'), top = bridgeHeight(0); span(-B.gap + .02, B.gap - .02, middle, 0, top);
  for (const side of [-1, 1]) { for (let row = 0; row < 3; row++) for (let i = 0; i < 7 - row % 2; i++) { const x = -1.29 + (i + row % 2 * .5) * .43; block([0xd8694a, 0xc85a40, 0xe07a56][(i + row) % 3], x, bridgeHeight(x) - top + .12 + row * .21, side * (B.half - .12), .41, .19, .24, middle); } block(yellow, 0, .78, side * (B.half - .12), .5, .14, .3, middle); }

  // The jetty with rails, buckets and planks.
  const [x0, x1, z0, z1] = SITE.jetty; for (let i = 0, n = 15; i < n; i++) block(i % 2 ? plank : wood, x0 + (i + .5) * (x1 - x0) / n, -.07, (z0 + z1) / 2, (x1 - x0) / n * .96, .14, z1 - z0); for (const x of [-4.4, -2, .6]) for (const z of [z0 + .2, z1 - .2]) tube(0x8a6448, x, -.75, z, .12, .14, 1.4, 7);
  tube(0x4a9ae0, .45, .2, 5.5, .2, .15, .4); block(plank, -.6, .08, 5.7, 1.5, .1, .2); block(wood, -.5, .18, 5.75, 1.4, .1, .2); for (const [x, z] of [[-7.2, 4.1], [-6.6, 4.5], [7, 3.9], [7.6, 4.3]]) { mesh(new THREE.ConeGeometry(.2, .6, 8), matte(0xff7a2a), x, .28, z, 1, 1, 1, site); block(white, x, .3, z, .24, .1, .24); }
  // Stacks on both banks: bricks on a pallet, beams, sand, a striped fence.
  block(wood, -7, .05, 2.5, 1.3, .1, 1); for (let i = 0; i < 24; i++) block(i % 3 ? 0xd8694a : 0xc85a40, -7.45 + i % 4 * .3, .2 + Math.floor(i / 8) * .22, 2.28 + (i >> 2) % 2 * .44, .28, .2, .42); for (let i = 0; i < 6; i++) block(i % 2 ? plank : wood, 7 + i % 3 * .3, .1 + (i / 3 | 0) * .2, -2.6, .26, .18, 2.4);
  mesh(new THREE.ConeGeometry(1.1, 1, 9), matte(0xe8c88a), 11.6, .4, -3.6, 1, 1, 1, site); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { block(i % 2 ? white : 0xe8503c, s * (6 + i * .5), .72, 5, .5, .2, .06); if (i % 4 === 0) block(dark, s * (6 + i * .5), .4, 5, .08, .8, .08); }

  // Things to tap: the plan (a little bridge pops out of it), the brick stack, a boat, the windmill.
  const board = addGroup(THREE, scene, 'Plan board', SITE.board[0], 0, SITE.board[1], -.12); for (const s of [-1, 1]) block(wood, s * .62, .85, -.08, .08, 1.7, .08, board); block(wood, 0, 1.35, 0, 1.66, 1.12, .07, board); block(0x3a78c8, 0, 1.35, .04, 1.5, .98, .03, board);
  const line = (x, y, w, h, tilt = 0) => { block(0xe8f4ff, x, y, .06, w, h, .01, board).rotation.z = tilt; }; line(0, 1.08, 1.3, .025); for (let i = 0; i < 9; i++) { const x = -.56 + i * .14; line(x, 1.2 + .24 * (1 - (x / .62) ** 2), .15, .03, -1.25 * x); } for (const x of [-.4, -.14, .14, .4]) line(x, 1.17, .02, .2); line(-.45, 1.72, .4, .03); line(-.5, 1.65, .3, .02); line(.5, 1.7, .18, .02);
  const model = addGroup(THREE, board, 'Little bridge', 0, 1.2, .1); for (let i = 0; i < 9; i++) { const x = -.56 + i * .14; block(i % 2 ? 0xffd84a : 0xf08a5a, x, .28 * (1 - (x / .62) ** 2), .16, .13, .07, .3, model); } for (const s of [-1, 1]) block(stone, s * .3, .06, .16, .12, .24, .26, model);
  const planTap = createReaction(() => sound('chime'));
  const boat = addGroup(THREE, scene, 'Boat', 2.9, SITE.water, 6, -.3); mesh(round, matte(0xe8503c), 0, .16, 0, .62, .32, 1.2, boat); mesh(round, matte(plank), 0, .32, 0, .5, .2, 1.02, boat); block(wood, 0, .5, 0, 1, .07, .26, boat); tube(wood, 0, 1.2, .35, .035, .045, 1.6, 6, boat); const sail = new THREE.BufferGeometry(); sail.setAttribute('position', new THREE.Float32BufferAttribute([0, .75, .3, 0, 1.95, .33, 0, .75, -.75], 3)); sail.computeVertexNormals(); mesh(sail, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x404850, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, boat); mesh(new THREE.ConeGeometry(.1, .3, 3).rotateX(-Math.PI / 2), matte(yellow), 0, 1.98, .2, .3, 1, 1, boat);
  const boatTap = createReaction(() => sound('splash'));
  const [wx, wz] = SITE.windmill, mill = addGroup(THREE, scene, 'Windmill', wx, 0, wz, .7); tube(0xfaf2e0, 0, 2.8, 0, 1.1, 1.8, 5.6, 10, mill); mesh(new THREE.ConeGeometry(1.4, 1.5, 10), matte(0xc8553c), 0, 6.3, 0, 1, 1, 1, mill); block(0x7a4a34, 0, .9, 1.62, .9, 1.8, .3, mill); for (const y of [2.8, 4.3]) block(0xbfe4f6, 0, y, 1.5 - y * .1, .5, .6, .2, mill);
  const sails = addGroup(THREE, mill, 'Windmill sails', 0, 5.2, 1.5); mesh(round, matte(0x8a6448), 0, 0, 0, .24, .24, .24, sails); for (let i = 0; i < 4; i++) { const arm = addGroup(THREE, sails, 'Windmill sail'); arm.rotation.z = i * Math.PI / 2; block(0x8a6448, 0, 1.5, 0, .1, 3, .08, arm); block(white, .28, 1.8, 0, .5, 2.2, .04, arm); for (let k = 0; k < 4; k++) block(0x8a6448, .28, 1 + k * .55, .03, .52, .04, .04, arm); }
  const millTap = createReaction(() => sound('whoosh'));
  const fliers = [createBirds(THREE, scene, { radius: 22, height: 12 }), createButterflies(THREE, scene, FLOWERS)];
  let time = 0, spin = 0;

  const all = {
    middle,
    /** 0..1: how many bricks of the walls are in place (they drop in one after the other). */
    built: 1,
    targets: [
      { id: 'plan', object: board, hit: createHitBox(THREE, board, { radius: .9, y: 1.2, name: 'Plan hit area' }), onTap: planTap.onTap },
      { id: 'boat', object: boat, hit: createHitBox(THREE, boat, { radius: 1.2, y: .7, name: 'Boat hit area' }), onTap: boatTap.onTap },
      { id: 'windmill', object: mill, hit: createHitBox(THREE, mill, { radius: 3.2, y: 4.2, name: 'Windmill hit area' }), onTap: millTap.onTap },
    ],
    update(dt) {
      time += dt;
      for (let i = 0; i < 90; i++) { const z = (i * 13.7 + time * (.8 + i % 4 * .12)) % 80 - 52, fade = smooth((40 - Math.abs(z + 12)) / 6); dummy.position.set(((i * 5.3) % 8.6) - 4.3, SITE.water + .02, z); dummy.scale.set(Math.max(.01, fade * (.5 + i % 3 * .3)), 1, 1); dummy.updateMatrix(); waves.setMatrixAt(i, dummy.matrix); } waves.instanceMatrix.needsUpdate = true;
      wall.forEach(([x, y, z], i) => { const u = Math.max(0, Math.min(1, all.built * (wall.length + 12) / 12 - i / 12)), size = Math.max(.001, smooth(u * 2)); bricks.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(x, y + 1.6 * (1 - smooth(u)), z)); }); bricks.instanceMatrix.needsUpdate = true;
      const plan = planTap.step(dt); model.visible = plan > .02; model.scale.setScalar(Math.max(.01, plan * 1.25)); model.rotation.y = .5 * plan * Math.sin(time * 2);
      const bob = boatTap.step(dt); boat.position.y = SITE.water + .05 * Math.sin(time * 1.3) + .1 * bob * Math.sin(time * 5); boat.rotation.set(.04 * Math.sin(time * 1.1), -.3, .05 * Math.sin(time * 1.4) + .16 * bob * Math.sin(time * 5));
      spin += dt * (.6 + 2.4 * millTap.step(dt)); sails.rotation.z = -spin;
      for (const flier of fliers) flier.update(dt);
    },
    reset() { time = spin = 0; all.built = 1; for (const one of [planTap, boatTap, millTap, ...fliers]) one.reset(); all.update(0); },
  };
  all.reset();
  return all;
}
