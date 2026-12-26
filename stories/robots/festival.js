// The Robot Festival: a wide stage with a red curtain, strings of lamps, bunting and two
// screens at the back for the friends who are far away (under the sea and on Mars). Round it
// the festival grounds at night: visitors, tents, a big wheel, trees, a lake and the town.
import { createDome, createFloor } from '../../core/outside.js';
import { TAU } from './props.js';

export const STAGE = Object.freeze({ half: 8.6, back: -6.2, front: 6.6, height: 7 });
export const SCREENS = Object.freeze([[-3.1, 3.7], [3.1, 3.7]].map(Object.freeze));
/** The meadow lies this far below the stage. */
export const MEADOW = -.9;
const TINTS = [0xff5a6a, 0xffd23a, 0x5ce08a, 0x6fb0f0, 0xc08af0];

export function createFestival(THREE, scene, kit) {
  const hall = kit.group(scene, 'Festival'), own = kit.shapes(kit.group(hall, 'Festival parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = STAGE;
  for (let i = 0; i < 18; i++) own.box(i % 2 ? 0x8a5a48 : 0x96644e, -H + .48 + i * .955, -.15, (B + F) / 2, .94, .3, F - B);
  own.box(0x4a2e5a, 0, MEADOW / 2 - .16, (B + F) / 2, H * 2 - .1, -MEADOW - .28, F - B - .1);
  for (let i = 0; i < 14; i++) own.box(TINTS[i % 5], -H + .7 + i * 1.23, MEADOW / 2 - .1, F - .02, .5, .3, .06);
  own.pipe(0x5a3a86, 0, .012, -.4, 3, 3, .02, 48); own.ring(0xffd23a, 0, .026, -.4, 3, .05, 60).rotation.x = Math.PI / 2;
  own.box(0x141a3a, 0, T / 2, B - .3, H * 2 + 1, T, .4);
  for (let i = 0; i < 22; i++) own.pipe(i % 2 ? 0xb02a44 : 0xc0364f, -H + .4 + i * .8, T / 2, B, .34, .42, T, 10);
  own.box(0xffd23a, 0, T - .25, B + .5, H * 2, .2, .14);
  for (let i = 0; i < 26; i++) { const x = -H + .4 + i * .66; own.cone(TINTS[i % 5], x, T - .7 - .25 * Math.sin((i % 13) / 12 * Math.PI), B + .62, .2, .42, 3).rotation.x = Math.PI; }
  for (const [x, y] of SCREENS) { own.box(0x333b49, x, y, B + .55, 2.9, 2.1, .16); own.box(x < 0 ? 0x17508c : 0xc4673f, x, y, B + .65, 2.62, 1.82, .02); }
  for (let i = 0; i < 24; i++) own.ball(TINTS[(i + 2) % 5], -H + .4 + i * .7, .14, F - .25, .1);
  for (const side of [-1, 1]) { own.box(0x262c48, side * (H - .25), 2.4, B + 1, .3, 4.8, .3); for (let i = 0; i < 3; i++) own.pipe(0x333b49, side * (H - .5), 4.4 - i * .55, B + 1.1, .14, .2, .3, 12).rotation.z = side * .9; }
  createGrounds(THREE, hall, kit);
}

/** Everything round the stage; its ground is MEADOW, below the boards. */
function createGrounds(THREE, hall, kit) {
  createDome(THREE, hall, { below: 0x1c2c40, horizon: 0x6a5a9a, above: 0x141a3a });
  const land = kit.group(hall, 'Festival grounds', 0, MEADOW, 0), s = kit.shapes(kit.group(land, 'Grounds parts', .0029, .0031, .0017));
  createFloor(THREE, land, { tints: [0x3f6a4a, 0x477452, 0x3a6246, 0x4c7a50], edge: 0x2c4450, name: 'Meadow' });
  // Every little light is one copy in a single instanced mesh.
  const lights = [], WARM = 0xffe0a0, bulb = (tint, x, y, z, r = .16) => lights.push([tint, x, y, z, r]);
  // Paths of pale stone to both sides and round the back.
  for (const side of [-1, 1]) for (let i = 0; i < 26; i++) s.pipe(i % 2 ? 0x8a80a0 : 0x7c7294, side * (10 + i * 1.1), .02, 5 + 2.4 * Math.sin(i * .35 + side), 1.15, 1.15, .04, 9);
  // Visitors at both sides of the stage, all looking at it, with little lights in their hands.
  for (const side of [-1, 1]) for (let i = 0; i < 34; i++) {
    const row = i % 5, x = side * (10.6 + row * 1.35 + .3 * Math.sin(i * 3.1)), z = -5 + Math.floor(i / 5) * 1.75 + .4 * Math.sin(i * 1.7), tall = .8 + .35 * ((i * .37) % 1), skin = [0xf2c49a, 0xc98a5a, 0x8a5a3a, 0xe0a878][i % 4], shirt = [0xe8493f, 0x3f8fd8, 0xffc21f, 0x57b85a, 0xc08af0, 0xff8a1f][(i * 5 + (side > 0 ? 2 : 0)) % 6];
    for (const leg of [-.12, .12]) s.box(0x3a4468, x, tall * .22, z + leg, .16, tall * .46, .16);
    s.pipe(shirt, x, tall * .72, z, .2, .27, tall * .62, 8); s.ball(skin, x, tall * 1.22, z, .21); s.ball([0x3a2820, 0x6a4428, 0x2a2228, 0xb87838][(i * 3) % 4], x + side * .04, tall * 1.29, z, .22, .19, .22);
    const up = i % 3 !== 0; s.box(shirt, x - side * .2, tall * (up ? 1.1 : .75), z + .22, .12, .44, .12).rotation.z = side * (up ? .5 : 1.1);
    if (up) bulb(TINTS[i % 5], x - side * .32, tall * 1.1 + .28, z + .22, .13);
  }
  // Striped tents and stalls with lamps under their roofs.
  [[-15, -9.5, 0], [-21, -2, 1], [15.5, -10, 2], [21.5, -3, 3], [-20, 10, 4], [21, 11, 1], [-28, -12, 2], [28, -14, 0], [0, -30, 3], [-11, -31, 1]].forEach(([x, z, n]) => {
    const tint = TINTS[n], yaw = Math.atan2(-x, -z);
    s.pipe(0xfff6e4, x, 1.1, z, 2.1, 2.1, 2.2, 12); for (let k = 0; k < 6; k++) s.box(tint, x + Math.sin(k / 6 * TAU) * 2.02, 1.1, z + Math.cos(k / 6 * TAU) * 2.02, 1.06, 2.22, .24).rotation.y = k / 6 * TAU;
    s.cone(tint, x, 3.15, z, 2.6, 1.9, 12); s.ball(0xffd23a, x, 4.2, z, .2);
    s.box(0x3a2a4a, x + Math.sin(yaw) * 2.16, .85, z + Math.cos(yaw) * 2.16, 1, 1.7, .16).rotation.y = yaw;
    for (let k = 0; k < 10; k++) bulb(k % 2 ? WARM : tint, x + Math.sin(k / 10 * TAU) * 2.5, 2.2, z + Math.cos(k / 10 * TAU) * 2.5);
  });
  // The big wheel behind the stage, with coloured cabins and lamps on every spoke.
  const [wx, wy, wz, R] = [14, 10.5, -27, 8.6];
  for (const d of [-.7, .7]) { s.ring(0xb4c0d0, wx, wy, wz + d, R, .14, 48); s.ring(0x8a90b0, wx, wy, wz + d, R * .55, .08, 36); for (const side of [-1, 1]) s.pipe(0x8a90b0, wx + side * 2.6, wy / 2, wz + d * 1.6, .16, .26, wy + 1.6, 8).rotation.z = side * .46; }
  s.pipe(0xffd23a, wx, wy, wz, .7, .7, 1.9, 14).rotation.x = Math.PI / 2;
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU, x = wx + Math.sin(a) * R, y = wy + Math.cos(a) * R;
    for (const d of [-.7, .7]) s.box(0x9aa4c4, wx + Math.sin(a) * R / 2, wy + Math.cos(a) * R / 2, wz + d, .09, R, .09).rotation.z = -a;
    s.ball(TINTS[i % 5], x, y - .75, wz, .72, .6, .6); s.box(0xfff6e4, x, y - .62, wz, 1.2, .3, 1.24);
    for (let k = 2; k <= 6; k++) bulb(k % 2 ? WARM : TINTS[i % 5], wx + Math.sin(a) * R * k / 6, wy + Math.cos(a) * R * k / 6, wz + .95, .2);
  }
  // A carousel on the other side.
  s.pipe(0xc0364f, -16, .25, -21, 3.6, 3.8, .5, 20); s.pipe(0xffd23a, -16, 2.2, -21, .5, .5, 3.6, 12); s.cone(0xe8493f, -16, 4.9, -21, 4.3, 1.9, 16);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, x = -16 + Math.sin(a) * 2.7, z = -21 + Math.cos(a) * 2.7, y = 1.35 + .3 * Math.sin(i * 2.2); s.pipe(0xfff6e4, x, 2.2, z, .05, .05, 3.6, 6); s.ball(TINTS[i % 5], x, y, z, .55, .32, .3).rotation.y = a; s.ball(TINTS[i % 5], x + Math.cos(a) * .5, y + .4, z - Math.sin(a) * .5, .2, .28, .18); bulb(WARM, -16 + Math.sin(a) * 4.1, 3.95, -21 + Math.cos(a) * 4.1, .2); }
  // Trees with lanterns, round and pointed, thicker farther out.
  for (let i = 0; i < 190; i++) {
    const a = i * 2.39996, r = 18 + 36 * Math.sqrt((i * .618) % 1), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if ((z > 6 && Math.abs(x) < 13) || Math.hypot(x - wx, z - wz) < 9.5 || Math.hypot(x + 16, z + 21) < 5.5 || Math.hypot(x + 34, z - 2) < 9 || [[-15, -9.5], [-21, -2], [15.5, -10], [21.5, -3], [-20, 10], [21, 11], [-28, -12], [28, -14], [0, -30], [-11, -31]].some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 4)) continue;
    const k = .8 + .6 * ((i * .37) % 1); s.pipe(0x4a3a44, x, .7 * k, z, .14, .22, 1.4 * k, 6);
    if (i % 3) { s.ball([0x2f6a4e, 0x3a7a56, 0x346a5e][i % 3], x, 2.2 * k, z, 1.15 * k, 1.1 * k, 1.15 * k); s.ball(0x44845e, x + .5 * k, 2.8 * k, z + .2, .7 * k); } else for (let n = 0; n < 3; n++) s.cone(0x2a5a50, x, (1.6 + n * .8) * k, z, (1.2 - n * .3) * k, 1.4 * k, 8);
    if (i % 4 === 1 && r < 40) for (let n = 0; n < 3; n++) bulb(n % 2 ? WARM : TINTS[(i + n) % 5], x + Math.sin(n * 2.1 + i) * 1.15 * k, 1.75 * k, z + Math.cos(n * 2.1 + i) * 1.15 * k, .22);
  }
  // A lake with little lantern boats.
  s.pipe(0x35588c, -34, .03, 2, 7.6, 7.6, .06, 32);
  for (let i = 0; i < 5; i++) { const x = -34 + Math.sin(i * 1.9) * 4.6, z = 2 + Math.cos(i * 1.9) * 4.6; s.ball(0x8a5a48, x, .2, z, .9, .26, .42).rotation.y = i; bulb(WARM, x, .75, z, .34); }
  // The town with lit windows, then dark hills, stars and a round moon.
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * TAU, r = 50 + (i % 4) * 3, x = Math.sin(a) * r, z = Math.cos(a) * r, w = 2.6 + (i * .7) % 1.8, h = 3.6 + (i * 2.9) % 7;
    s.box([0x3a4270, 0x443e72, 0x344a72][i % 3], x, h / 2, z, w, h, w).rotation.y = a;
    for (let k = 0; k < 7; k++) { const across = (k % 3 - 1) * w * .28, y = 1 + (k * 1.7 + i) % (h - 1.4); bulb(WARM, x - Math.sin(a) * (w / 2 + .04) + Math.cos(a) * across, y, z - Math.cos(a) * (w / 2 + .04) - Math.sin(a) * across, .42); }
  }
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = 68 + (i % 3) * 4; s.ball(i % 2 ? 0x2c3a5c : 0x34426a, Math.sin(a) * r, 0, Math.cos(a) * r, 11, 7 + (i * 1.9) % 6, 8); }
  for (let i = 0; i < 170; i++) { const a = i * 2.39996, up = .22 + 1.2 * ((i * .618) % 1), r = Math.cos(up) * 88; bulb(0xf4f0ff, Math.sin(a) * r, Math.sin(up) * 88, Math.cos(a) * r, .22 + .22 * ((i * .37) % 1)); }
  kit.mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xfff4d0 }), -34, 36, -66, 4.2, 4.2, 4.2, land);
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), lights.length), matrix = new THREE.Matrix4(), color = new THREE.Color();
  lights.forEach(([tint, x, y, z, r], i) => { mesh.setMatrixAt(i, matrix.makeScale(r, r, r).setPosition(x, y, z)); mesh.setColorAt(i, color.set(tint)); });
  mesh.name = 'Festival lights'; mesh.frustumCulled = false; land.add(mesh);
}
