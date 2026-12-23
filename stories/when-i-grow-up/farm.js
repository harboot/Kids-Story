import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createBirds, createButterflies, createInstances, createReaction } from './ambient.js';
import { TOWERS, createMeadow, createSkyline } from './skyline.js';
import { addHouse } from './town.js';

// The farm of scene 8: a field with four rows to the right, the farmer's yard to the left, a
// farm track along x behind them, and beyond it the barn, the farmhouse and the wind pump.
// The crops are in crops.js, the tractor and the animals in farm-life.js.
export const FARM = Object.freeze({
  field: Object.freeze([.1, 6.3, -3.4, 2.1]), rows: Object.freeze([1.4, 0, -1.4, -2.8]), // x from, x to, z from, z to; the rows' z
  track: Object.freeze([-4.75, 1.15]), // z of its middle, half its width
  barn: Object.freeze([-8.6, -11.2, .3]), silo: Object.freeze([-13.4, -11.4]), pump: Object.freeze([10.8, -8.6]), coop: Object.freeze([-7.8, 3]), rooster: Object.freeze([-2.3, -2.6]), scarecrow: Object.freeze([7.4, -1.3]), pumpkin: Object.freeze([7.3, 2.2]), crate: Object.freeze([-2, -.8]),
});
export const FARM_HOUSES = Object.freeze([[4.4, -12.4, -.1, 5, 4.2, 4.2, 0xfff0d0, 0x4a7fb0], [17.6, -11, -.4, 4.6, 4, 4, 0xf6d9a8, 0xc8553c]]); // x, z, yaw, width, depth, height, wall, roof
export const FARM_TREES = Object.freeze([[-18.5, -9], [-3.2, -10.6], [9.6, -14], [-13, 1.4], [-15.4, 6.6], [12.6, .4], [14.2, 6], [-20, -14.6], [22.4, -9], [-24, -9.4], [13.6, -16]]);
const FLOWERS = Object.freeze([[-5.4, 5.6], [2.6, 4.6], [9.4, 3.8], [-9.6, -1.6]]), CITY = TOWERS.filter(([, z]) => z < -30);

/** The height the camera must clear at (x, z). */
export function farmGround(x, z) {
  const F = FARM; if (x > F.field[0] - .2 && x < F.field[1] + .2 && z > -3.6 && z < -.9) return 2.3;
  if (Math.abs(z - F.track[0]) < 1.4 && x < .5) return 2.7;
  if (Math.hypot(x - F.barn[0], z - F.barn[1]) < 4.8) return 7.5;
  if (Math.hypot(x - F.coop[0], z - F.coop[1]) < 1.7) return 2.4;
  if (Math.hypot(x - F.scarecrow[0], z - F.scarecrow[1]) < 1) return 2.3;
  if (Math.hypot(x - F.pumpkin[0], z - F.pumpkin[1]) < 1.2) return 1.7;
  for (const [hx, hz, , w, , h] of FARM_HOUSES) if (Math.hypot(x - hx, z - hz) < w * .8) return h + 2.2;
  for (const [tx, tz] of FARM_TREES) if (Math.hypot(x - tx, z - tz) < 1.9) return 4.2;
  return 0;
}

export function createFarm(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, F = FARM, land = addGroup(THREE, scene, 'Farm'), matrix = new THREE.Matrix4();
  const block = (color, x, y, z, w, h, d, parent = land) => mesh(box, matte(color), x, y, z, w, h, d, parent), ball = (color, x, y, z, a, b = a, c = a, parent = land) => mesh(round, matte(color), x, y, z, a, b, c, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 10, parent = land) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const scatter = (name, geometry, color, list) => { const m = createInstances(THREE, land, name, geometry, matte(color), list.length); list.forEach(([x, y, z, s, h = s], i) => m.setMatrixAt(i, matrix.makeScale(s, h, s).setPosition(x, y, z))); };
  const red = 0xc8403a, white = 0xfaf6ea, wood = 0xb8865a, dark = 0x3a3440, straw = 0xf0cc70, soil = 0x8a5a3c, grey = 0xb8c0c8, orange = 0xf28a2a;

  // Meadows in many greens, the earth track all the way across, the yard, the field with its ridges, a second, golden field.
  const [z0, half] = F.track, [fx0, fx1, fz0, fz1] = F.field, inField = (x, z, more = 0) => x > fx0 - more && x < fx1 + more && z > fz0 - more && z < fz1 + more;
  tube(0x86c266, 0, -.28, 0, 60, 60, .3, 40); createSkyline(THREE, land, kit, CITY);
  createMeadow(THREE, land, kit, { half: 0, paved: false, level: (x, z) => smooth((Math.abs(z - z0) - 2) / 5), blocked: (x, z) => inField(x, z, .5) || Math.abs(z - z0) < half + .4 || (x > -4.6 && x < .4 && z > -3.6 && z < 3.8) || (z > 2 && z < 3.6 && Math.abs(x) < 7) || Math.hypot(x - F.barn[0], z - F.barn[1]) < 5.4 || Math.hypot(x - F.coop[0], z - F.coop[1]) < 2.2 || Math.hypot(x - F.silo[0], z - F.silo[1]) < 1.8 || Math.hypot(x - F.pumpkin[0], z - F.pumpkin[1]) < 1.4 || FARM_HOUSES.some(([hx, hz, , w]) => Math.hypot(x - hx, z - hz) < w * .75) || CITY.some(([tx, tz, w]) => Math.hypot(x - tx, z - tz) < w) || FARM_TREES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < .7) });
  block(0xd8b080, 0, -.05, z0, 118, .06, half * 2); for (const s of [-1, 1]) block(0xc29a68, 0, -.035, z0 + s * .55, 118, .06, .34);
  tube(0xe0bc8a, -1.7, -.06, .2, 2.7, 2.7, .08, 18); block(0xe0bc8a, 2.2, -.05, 2.85, 9, .06, 1.2);
  block(soil, (fx0 + fx1) / 2, -.02, (fz0 + fz1) / 2, fx1 - fx0, .1, fz1 - fz0); for (const z of F.rows) { const ridge = mesh(new THREE.CylinderGeometry(.42, .42, fx1 - fx0 - .2, 7).rotateZ(Math.PI / 2), matte(0x9a6846), (fx0 + fx1) / 2, .02, z, 1, .36, 1, land); ridge.name = 'Ridge'; }
  block(0xe8c860, 13.5, -.02, -21, 17, .1, 7); scatter('Golden wheat', new THREE.ConeGeometry(.16, .9, 4), 0xf0d070, Array.from({ length: 150 }, (_, i) => [5.6 + i % 25 * .66, .42, -24 + Math.floor(i / 25) * 1.15, 1]));
  scatter('Farm tree trunks', new THREE.CylinderGeometry(.16, .24, 2, 6), 0x8a6448, FARM_TREES.map(([x, z]) => [x, .9, z, 1])); scatter('Farm trees', new THREE.IcosahedronGeometry(1, 1), 0x5aaa52, FARM_TREES.flatMap(([x, z], i) => [[x, 2.6, z, 1.3 + i % 3 * .16], [x + .4, 3.7, z, .95], [x - .5, 3.2, z + .4, .8]])); scatter('Apples', new THREE.IcosahedronGeometry(.13, 0), 0xf0483a, FARM_TREES.flatMap(([x, z], i) => Array.from({ length: 6 }, (_, k) => { const a = k * 1.1 + i; return [x + Math.sin(a) * 1.35, 2.3 + k % 3 * .4, z + Math.cos(a) * 1.35, 1]; })));
  scatter('Hills', new THREE.IcosahedronGeometry(1, 2), 0x9ed086, [-32, -17, 5, 24, -46, 45].map((x, i) => [x, -2, -52 + Math.abs(x) * .4, 13 + i % 3, 7 + i % 4 * 1.5])); scatter('Hay bales', new THREE.CylinderGeometry(.75, .75, 1, 14).rotateX(Math.PI / 2), straw, [[-4.2, .72, -8.4, 1], [-2.7, .72, -8.2, 1], [-3.4, 2, -8.3, 1], [9.4, .72, -18, 1], [15, .72, -16.8, 1]]);
  const posts = []; for (let x = -30; x <= 30; x += 2) posts.push([x, .5, z0 - half - .5, 1]); scatter('Fence posts', new THREE.BoxGeometry(.14, 1.1, .14), white, posts); for (const y of [.45, .85]) block(white, 0, y, z0 - half - .5, 60, .1, .06);
  for (const [x, z] of FLOWERS) for (let k = 0; k < 9; k++) ball([0xff7a9a, 0xffd84a, 0xffffff][k % 3], x + (k % 3 - 1) * .4, .12, z + (Math.floor(k / 3) - 1) * .4, .12);
  FARM_HOUSES.forEach((spec, i) => addHouse(THREE, kit, land, spec, i ? 0 : red));

  // The red barn with its bent roof, white crosses on the doors, a hay loft; the silo; the hen house.
  const [bx, bz, bYaw] = F.barn, barn = addGroup(THREE, land, 'Barn', bx, 0, bz, bYaw), W = 6.4, D = 5; block(red, 0, 1.7, 0, W, 3.4, D, barn);
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(-W * .36, 1.7); gable.lineTo(0, 2.7); gable.lineTo(W * .36, 1.7); gable.lineTo(W / 2, 0); mesh(new THREE.ExtrudeGeometry(gable, { depth: D, bevelEnabled: false }), matte(red), 0, 3.4, -D / 2, 1, 1, 1, barn);
  for (const s of [-1, 1]) { const low = Math.hypot(W * .14, 1.7), high = Math.hypot(W * .36, 1); block(0x5a4a58, s * W * .43, 4.3, 0, .16, low + .3, D + .6, barn).rotation.z = s * Math.atan2(W * .14, 1.7); block(0x6a5868, s * W * .18, 5.66, 0, high + .16, .16, D + .6, barn).rotation.z = -s * Math.atan2(1, W * .36); block(white, s * (W / 2 - .06), 1.7, D / 2 + .02, .22, 3.4, .1, barn); const door = s * .92; block(0xa83430, door, 1.25, D / 2 + .05, 1.76, 2.5, .08, barn); for (const y of [.08, 2.42]) block(white, door, y, D / 2 + .1, 1.76, .14, .06, barn); for (const x of [-.82, .82]) block(white, door + x, 1.25, D / 2 + .1, .12, 2.4, .06, barn); for (const a of [-1, 1]) block(white, door, 1.25, D / 2 + .1, .12, 2.8, .05, barn).rotation.z = a * .59; }
  block(white, 0, 4.25, D / 2 + .04, 1.5, 1.4, .1, barn); block(dark, 0, 4.25, D / 2 + .08, 1.2, 1.1, .08, barn); ball(straw, 0, 3.98, D / 2 + .16, .55, .3, .2, barn);
  const [sx, sz] = F.silo; tube(grey, sx, 3, sz, 1.3, 1.3, 6, 14); mesh(new THREE.SphereGeometry(1.32, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), matte(red), sx, 6, sz, 1, .8, 1, land); for (const y of [1.2, 2.6, 4, 5.4]) tube(0x98a4b0, sx, y, sz, 1.34, 1.34, .1, 14);
  const [cx, cz] = F.coop, coop = addGroup(THREE, land, 'Hen house', cx, 0, cz, .95); for (const s of [-1, 1]) for (const d of [-.5, .5]) block(wood, s * .8, .25, d, .1, .5, .1, coop); block(0xf0c060, 0, 1, 0, 1.9, 1.1, 1.4, coop); block(dark, .35, .88, .71, .5, .66, .04, coop); block(white, -.45, 1.1, .71, .5, .4, .04, coop); for (const s of [-1, 1]) block(red, 0, 1.78, s * .42, 2.2, .1, 1.1, coop).rotation.x = s * .62; block(wood, .35, .3, 1.12, .44, .05, 1, coop).rotation.x = .5;

  // Things to tap: the wind pump, the scarecrow, the giant pumpkin with a mouse inside, the rooster on his post.
  const taps = Object.fromEntries([['wind-pump', 'whoosh'], ['scarecrow', 'rustle'], ['giant-pumpkin', 'boing'], ['rooster', 'crow']].map(([id, cue]) => [id, createReaction(() => sound(cue))]));
  const [px, pz] = F.pump, pump = addGroup(THREE, scene, 'Wind pump', px, 0, pz, -.3); for (const a of [-1, 1]) for (const b of [-1, 1]) { const leg = block(grey, a * .55, 2.9, b * .55, .1, 5.9, .1, pump); leg.rotation.set(-b * .15, 0, a * .15); } for (const y of [1.4, 2.9, 4.3]) for (const s of [-1, 1]) { const r = .98 - y * .15; block(grey, 0, y, s * r, r * 2, .07, .07, pump); block(grey, s * r, y, 0, .07, .07, r * 2, pump); } tube(0x4a9ad0, 1.7, .45, .4, .8, .8, .9, 14, pump); tube(0x8ad4f4, 1.7, .91, .4, .7, .7, .03, 14, pump);
  const wheel = addGroup(THREE, pump, 'Pump wheel', 0, 6, .5); ball(red, 0, 0, .05, .2, .2, .14, wheel); for (let i = 0; i < 12; i++) { const blade = addGroup(THREE, wheel, 'Pump blade'); blade.rotation.z = i * Math.PI / 6; mesh(box, matte(i % 2 ? white : 0xe8604a), 0, .95, 0, .3, 1.2, .04, blade).rotation.y = .4; } mesh(new THREE.TorusGeometry(1.1, .03, 5, 24), matte(grey), 0, 0, 0, 1, 1, 1, wheel); block(red, 0, 6, -.9, .05, .7, .9, pump); block(grey, 0, 6, -.2, .06, .06, 1.2, pump);
  const [kx, kz] = F.scarecrow, scarecrow = addGroup(THREE, scene, 'Scarecrow', kx, 0, kz, -.5); block(wood, 0, .9, 0, .1, 1.8, .1, scarecrow); const doll = addGroup(THREE, scarecrow, 'Scarecrow body', 0, .75, 0); block(0x4a7ac0, 0, .5, .02, .56, .7, .3, doll); block(red, .12, .4, .18, .16, .16, .02, doll); ball(0xf4d8a0, 0, 1.08, 0, .24, .25, .23, doll); for (const s of [-1, 1]) { ball(dark, s * .09, 1.12, .21, .035, .035, .02, doll); for (let k = 0; k < 4; k++) block(straw, s * (.1 + k * .05), .1, .02, .035, .26, .035, doll).rotation.z = s * .1 * k; } mesh(new THREE.ConeGeometry(.04, .16, 6).rotateX(Math.PI / 2), matte(orange), 0, 1.05, .28, 1, 1, 1, doll); tube(0xd8a850, 0, 1.27, 0, .4, .42, .05, 14, doll); mesh(new THREE.ConeGeometry(.24, .36, 10), matte(0xd8a850), 0, 1.45, 0, 1, 1, 1, doll);
  const sleeves = [-1, 1].map(s => { const arm = addGroup(THREE, doll, 'Scarecrow arm', s * .26, .76, 0); block(0x4a7ac0, s * .32, 0, .02, .64, .2, .2, arm); for (let k = 0; k < 4; k++) block(straw, s * .74, (k - 1.5) * .05, .02, .26, .03, .03, arm).rotation.z = s * (k - 1.5) * .2; return { arm, s }; });
  const [gx, gz] = F.pumpkin, giant = addGroup(THREE, scene, 'Giant pumpkin', gx, 0, gz); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ball(i % 2 ? orange : 0xf69a3a, Math.sin(a) * .46, .62, Math.cos(a) * .46, .5, .66, .5, giant); } const lid = addGroup(THREE, giant, 'Pumpkin lid', 0, 1.16, 0); tube(0xf69a3a, 0, .06, 0, .3, .42, .14, 10, lid); tube(0x5a8a3a, .03, .26, 0, .06, .09, .3, 6, lid);
  const mouse = addGroup(THREE, giant, 'Mouse', 0, .7, 0); ball(0xb0a4a8, 0, .1, 0, .17, .24, .15, mouse); ball(0xb0a4a8, 0, .4, .02, .15, .14, .15, mouse); ball(0xf28a92, 0, .37, .17, .03, .03, .03, mouse); for (const s of [-1, 1]) { ball(0xb0a4a8, s * .14, .53, 0, .09, .09, .03, mouse); ball(0xf4b8c0, s * .14, .53, .025, .055, .055, .02, mouse); ball(dark, s * .06, .43, .14, .02, .025, .015, mouse); }
  const [rx, rz] = F.rooster, rooster = addGroup(THREE, scene, 'Rooster', rx, 0, rz, .6); block(wood, 0, .6, 0, .2, 1.2, .2, rooster); block(wood, 0, .6, 0, 1.6, .1, .1, rooster); const bird = addGroup(THREE, rooster, 'Rooster body', 0, 1.45, 0); ball(0xc8602a, 0, .1, 0, .22, .22, .3, bird); ball(0xe88a3a, 0, .24, .18, .15, .2, .15, bird); for (const s of [-1, 1]) { ball(0x9a4420, s * .2, .12, -.02, .05, .14, .2, bird); block(0xffb83a, s * .08, -.18, .04, .03, .16, .03, bird); } for (let i = 0; i < 5; i++) { const feather = ball([0x2a6a5a, 0x3a8a6a, 0x2a4a7a, 0x3a8a6a, 0x2a6a5a][i], (i - 2) * .05, .32 + (i % 2) * .06, -.34, .05, .26, .1, bird); feather.rotation.x = -.7; }
  const crest = addGroup(THREE, bird, 'Rooster head', 0, .36, .22); ball(0xe88a3a, 0, .1, 0, .12, .13, .12, crest); mesh(new THREE.ConeGeometry(.045, .13, 6).rotateX(Math.PI / 2), matte(0xffd24a), 0, .1, .16, 1, 1, 1, crest); for (let i = 0; i < 3; i++) ball(0xe83a3a, 0, .25 - Math.abs(i - 1) * .025, .06 - i * .06, .03, .06, .045, crest); ball(0xe83a3a, 0, 0, .1, .03, .06, .03, crest); for (const s of [-1, 1]) ball(dark, s * .095, .13, .06, .02, .024, .02, crest);

  // The rain cloud and the harvest crate.
  const cloud = addGroup(THREE, scene, 'Rain cloud', 3.2, 5.6, -.6), puff = new THREE.MeshLambertMaterial({ color: 0xc8d8ec, emissive: 0x50607a, flatShading: true }); for (const [x, y, z, r] of [[0, 0, 0, 1.1], [-1.2, -.1, .1, .85], [1.2, -.1, 0, .9], [-2.1, -.25, 0, .55], [2.1, -.25, .1, .6], [.5, .5, -.2, .8], [-.6, .4, -.1, .75]]) mesh(round, puff, x, y, z, r, r * .72, r, cloud); for (const s of [-1, 1]) ball(dark, s * .3, 0, 1.06, .07, .1, .04, cloud); mesh(new THREE.TorusGeometry(.16, .03, 5, 10, Math.PI).rotateZ(Math.PI), matte(dark), 0, -.14, 1.06, 1, 1, 1, cloud);
  const drops = createInstances(THREE, scene, 'Rain drops', new THREE.BoxGeometry(.035, .3, .035), new THREE.MeshBasicMaterial({ color: 0x5ab4f0 }), 90);
  const [ax, az] = F.crate; for (const s of [-1, 1]) { block(0xd8a868, ax + s * .5, .28, az, .07, .5, .8); for (const y of [.14, .4]) block(0xd8a868, ax, y, az + s * .38, 1.06, .2, .06); } block(wood, ax, .06, az, 1, .08, .74);
  const target = (id, object, radius, y) => ({ id, object, hit: createHitBox(THREE, object, { radius, y, name: `${object.name} hit area` }), onTap: taps[id].onTap }), fliers = [createBirds(THREE, scene, { radius: 23, height: 12 }), createButterflies(THREE, scene, FLOWERS)];
  const sun = scene.getObjectByName('Sun'), dawn = sun.position.clone();
  let time = 0, spin = 0;
  const farm = {
    /** Driven by the scene: rain 0..1, the rooster's crow 0..1, days gone by (the sun crosses the sky once a day). */
    rain: 0, crow: 0, days: 0,
    targets: [target('wind-pump', pump, 2, 4.4), target('scarecrow', scarecrow, .95, 1.3), target('giant-pumpkin', giant, 1.05, .7), target('rooster', rooster, .75, 1.4)],
    update(dt) {
      const k = Object.fromEntries(Object.entries(taps).map(([id, tap]) => [id, tap.step(dt)])); time += dt; spin += dt * (1 + 3 * k['wind-pump']); wheel.rotation.z = -spin;
      const w = k.scarecrow; doll.rotation.set(0, .5 * w * Math.sin(time * 3), .03 * Math.sin(time * 1.3) + .1 * w * Math.sin(time * 5)); for (const { arm, s } of sleeves) arm.rotation.z = s * (-.12 + .06 * Math.sin(time * 1.6 + s) + .6 * w * Math.sin(time * 5 + (s > 0 ? 0 : 2)));
      const g = k['giant-pumpkin'], out = smooth(g * 1.3); lid.position.y = 1.16 + .75 * out; lid.rotation.z = .25 * out * Math.sin(time * 3); mouse.visible = out > .02; mouse.position.y = .55 + .72 * out; mouse.rotation.y = .5 * out * Math.sin(time * 2.4); giant.scale.set(1 + .03 * g * Math.sin(time * 6), 1 - .03 * g * Math.sin(time * 6), 1 + .03 * g * Math.sin(time * 6));
      const c = Math.max(farm.crow, k.rooster); bird.rotation.x = -.35 * c; crest.rotation.x = -.4 * c + .12 * Math.sin(time * 1.9) * (1 - c); bird.position.y = 1.45 + .05 * c * Math.sin(time * 6) ** 2;
      const r = smooth(farm.rain); cloud.visible = r > .01; cloud.scale.setScalar(Math.max(.01, r)); cloud.position.x = 3.2 + .25 * Math.sin(time * .8); const wet = smooth(farm.rain * 2 - 1); for (let i = 0; i < 90; i++) { const u = (time * 1.5 + i * .377) % 1, s = Math.max(.001, wet); drops.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(.5 + i * 7 % 23 / 22 * 5.5, 5.1 * (1 - u) + .1, -3.1 + i * 11 % 19 / 18 * 5)); } drops.instanceMatrix.needsUpdate = true;
      const day = farm.days % 1; if (farm.days > 0 && day > 0) { const a = Math.PI * day; sun.position.set(-Math.cos(a) * 60, 8 + Math.sin(a) * 48, -52); } else sun.position.copy(dawn); sun.lookAt(0, 0, 0);
      for (const flier of fliers) flier.update(dt);
    },
    reset() { for (const one of [...Object.values(taps), ...fliers]) one.reset(); time = spin = 0; Object.assign(farm, { rain: 0, crow: 0, days: 0 }); farm.update(0); },
  };
  farm.reset();
  return farm;
}
/** How strongly the rooster crows, `t` seconds after `from`. */
export const crowing = (t, from) => hold(t, [from, from + 1.1], .3);
