// Mars (red sand to the horizon, rocks, craters, layered table mountains, a pale sky with a
// bluish sunset) and, in the front-left corner, the control room on Earth where Raka and Tobo watch.
import { createDome, createFloor } from '../../core/outside.js';
import { TAU } from './props.js';

export const MARS = Object.freeze({ half: 9, back: -6.6, front: 6.4 });
export const EARTH = Object.freeze({ x: -5.9, z: 3.1, halfX: 2.2, halfZ: 1.8, floor: .14 });
export const DRILL_ROCK = Object.freeze([.1, 0]);
/** The setting sun, low over the far land. */
export const SUN = Object.freeze([-46, 12, -66]);
/** Craters round the working place: [x, z, radius]. */
export const CRATERS = Object.freeze([[-17, -11, 3.4], [14, -17, 4.2], [-3, -24, 5], [25, -6, 3.6], [-27, 4, 4.6], [21, 14, 3.8], [-19, 19, 4], [4, 30, 5], [-36, -20, 6], [36, -26, 6.5], [38, 18, 5.5]].map(Object.freeze));

export function createMars(THREE, scene, kit) {
  const hall = kit.group(scene, 'Mars'), own = kit.shapes(kit.group(hall, 'Mars parts', .0037, .0023, .0029))
  createDome(THREE, hall, { below: 0xc98058, horizon: 0xf4c39c, above: 0xc47a62 });
  createFloor(THREE, hall, { tints: [0xc4673f, 0xcb6f45, 0xbb5f39, 0xd07a4e], edge: 0xe0a27a, name: 'Red sand' });
  for (let i = 0; i < 60; i++) { const x = -8.6 + (i * 5.37) % 17.2, z = MARS.back + .5 + (i * 2.71) % 12; if (Math.abs(z) > 1.3) own.ball(i % 3 ? 0xa9512f : 0xd97f52, x, 0, z, .12 + (i % 4) * .06, .08 + (i % 3) * .04, .12 + (i % 5) * .03); }
  own.ball(0xb85c38, DRILL_ROCK[0], .04, DRILL_ROCK[1], .48, .22, .42);
  createFarMars(own);
  // The control room: a floor on a rim, a big screen, a chair and little lights.
  const { x, z, halfX: w, halfZ: d, floor } = EARTH;
  own.box(0x27406a, x, floor / 2, z, w * 2, floor, d * 2); for (const side of [-1, 1]) { own.box(0x8fd0ff, x + side * w, floor + .02, z, .08, .06, d * 2); own.box(0x8fd0ff, x, floor + .02, z + side * d, w * 2, .06, .08); }
  own.box(0x333b49, x, 1.55, z - d + .18, 3.5, 2.3, .18); own.box(0xc4673f, x, 1.25, z - d + .28, 3.2, 1.2, .02); own.box(0xf0b48a, x, 2.25, z - d + .28, 3.2, .8, .02); own.box(0x333b49, x, .25, z - d + .18, .3, .4, .2);
  for (let i = 0; i < 7; i++) own.ball([0x5ce08a, 0xffd23a, 0xff6a5a][i % 3], x - 1.5 + i * .5, 2.82, z - d + .22, .05);
}

/** The land beyond the working place, all round, up to the horizon. */
function createFarMars(own) {
  // The wheel marks of the long way the robot has come: a bend from the hills to its start.
  for (let i = 0; i < 74; i++) {
    const x = 9.3 + i * .46, bend = 5 * Math.sin(i * .045) ** 2, turn = -Math.atan(5 * .045 / .46 * Math.sin(i * .09));
    for (const side of [-.84, .84]) own.box(0x9a4a2c, x, .008, bend + side, .16, .012, .26).rotation.y = turn;
  }
  // Craters with a raised rim of stones.
  for (const [x, z, r] of CRATERS) {
    own.pipe(0x9a4a2c, x, .012, z, r, r, .02, 30); own.pipe(0x843c24, x, .026, z, r * .62, r * .62, .02, 24);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, out = r * (1 + .06 * Math.sin(i * 4.7)); own.ball(i % 3 ? 0xd07a4e : 0xb85c38, x + Math.sin(a) * out, 0, z + Math.cos(a) * out, .5 + .16 * Math.sin(i * 2.3), .2 + .1 * Math.sin(i * 3.1) ** 2, .46); }
  }
  // Stones, small near the story and bigger far away; low sand waves between them.
  for (let i = 0; i < 330; i++) {
    const a = i * 2.39996, r = 10 + 42 * Math.sqrt((i * .618) % 1), x = Math.sin(a) * r, z = Math.cos(a) * r, big = r > 26 ? 1.6 : .75;
    if ((x > 8 && z > -2 && z < 7.5) || CRATERS.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr + .6)) continue;
    if (i % 9 === 0) { own.ball(0xd58455, x, -.05, z, 2.6, .24, .7).rotation.y = .5 + .2 * Math.sin(i); continue; }
    const s = big * (.28 + .5 * ((i * .37) % 1));
    own.ball([0xa9512f, 0x9a4228, 0xb85c38, 0x8a3e28][i % 4], x, s * .15, z, s, s * .62, s * .8).rotation.y = i;
    if (i % 4 === 0) own.ball(0xc4673f, x + s * .9, s * .06, z + s * .5, s * .45, s * .3, s * .4);
  }
  // The landing place: the empty platform on its four legs and the striped parachute.
  own.pipe(0xd8dce4, -13.5, .75, -15.5, 1.3, 1.3, .3, 8); own.pipe(0xffc21f, -13.5, .95, -15.5, 1, 1.1, .12, 8);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; own.box(0x8a8f9c, -13.5 + Math.sin(a) * 1.35, .4, -15.5 + Math.cos(a) * 1.35, .12, .9, .12); own.pipe(0x8a8f9c, -13.5 + Math.sin(a) * 1.4, .05, -15.5 + Math.cos(a) * 1.4, .32, .36, .08, 10); }
  for (let i = 0; i < 9; i++) own.ball(i % 2 ? 0xf6f7fa : 0xff8a1f, 9.4 + i * .42, .08, -21.6 + .3 * Math.sin(i), .34, .22 + .16 * Math.sin(i / 8 * Math.PI), 1.9);
  // Table mountains in layers, round hills between them, and a far range at the horizon.
  const LAYERS = [0x8a3e28, 0xa34c30, 0xb85c38, 0xc96f48];
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU + .3, r = 38 + (i * 7) % 13, x = Math.sin(a) * r, z = Math.cos(a) * r, w = 3.4 + (i * 1.7) % 3.2, h = 1.1 + (i * .43) % .9;
    for (let k = 0; k < 4; k++) own.pipe(LAYERS[(k + i) % 4], x + .3 * Math.sin(i + k), h * (k + .5) - .1, z, w * (1 - k * .15) - .2, w * (1 - k * .15) + .25, h, 11);
    for (let k = 0; k < 7; k++) own.ball(LAYERS[k % 3], x + Math.sin(k * .9 + i) * (w + .7), .1, z + Math.cos(k * .9 + i) * (w + .7), .8, .5, .7);
  }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 60 + (i % 3) * 5; own.ball([0xb86a4a, 0xc27a58, 0xad6246][i % 3], Math.sin(a) * r, -.5, Math.cos(a) * r, 9.5, 3.4 + (i * 1.9) % 5, 8); }
  // The small bluish sun with its glow, thin clouds of dust and the two little moons.
  const face = Math.atan2(-SUN[0], -SUN[2]), disc = (tint, r, near) => { own.ball(tint, SUN[0] * near, SUN[1] * near, SUN[2] * near, r, r, .3).rotation.y = face; };
  disc(0xc8d4e4, 7, 1); disc(0x9fc8f0, 4.4, .985); disc(0xeaf6ff, 2.4, .97);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .1; own.ball(0xf0c4a4, Math.sin(a) * 80, 17 + (i * 5) % 14, Math.cos(a) * 80, 9, .7, 2).rotation.y = a; }
  own.ball(0xd8c8c0, 30, 26, -66, 1.5, 1.2, 1.3); own.ball(0xc8b8b0, 6, 34, -70, .8, .7, .7);
}

/** A faint make-believe Tobo with a bowl helmet, shown for a moment on Mars. */
export function createDream(THREE, parent, kit) {
  const { group, mesh, round, box } = kit, object = group(parent, 'Dream Tobo');
  const faint = (tint, opacity) => new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity, depthWrite: false });
  const body = faint(0xffd88a, .42), eye = faint(0x333b49, .5), bowl = faint(0xcfefff, .25);
  mesh(box, body, 0, .65, 0, .8, .6, .55, object); mesh(box, body, 0, 1.3, 0, .66, .46, .48, object); for (const x of [-.15, .15]) mesh(round, eye, x, 1.34, .26, .08, .08, .03, object);
  for (const x of [-.32, .32]) mesh(round, body, x, .18, 0, .14, .18, .18, object);
  const arm = group(object, 'Dream arm', .45, .8, 0); mesh(box, body, .2, .18, 0, .12, .5, .12, arm);
  mesh(round, bowl, 0, 1.36, 0, .56, .5, .52, object);
  return { object, arm };
}
