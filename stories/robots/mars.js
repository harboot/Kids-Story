// Mars (red sand to the horizon, rocks, craters, layered table mountains, a pale sky with a
// big hot sun, one great hollow crater) and, in the front-left corner, a hologram projector that
// shows Raka and Tobo, who are really watching from Earth.
import { createDome } from '../../core/outside.js';
import { TAU } from './props.js';

export const MARS = Object.freeze({ half: 9, back: -6.6, front: 6.4 });
export const EARTH = Object.freeze({ x: -5.9, z: 3.1, halfX: 2.2, halfZ: 1.8, floor: .14 });
export const DRILL_ROCK = Object.freeze([.1, 0]);
/** The hologram room is turned so that everyone in it looks at the working robot. */
export const EARTH_TURN = Math.atan2(DRILL_ROCK[0] + 1.15 - EARTH.x, DRILL_ROCK[1] - EARTH.z);
/** A spot of the room as first drawn (its front toward +z), after the turn. */
export function turned(x, z) {
  const lx = x - EARTH.x, lz = z - EARTH.z, c = Math.cos(EARTH_TURN), s = Math.sin(EARTH_TURN);
  return [EARTH.x + lx * c + lz * s, EARTH.z - lx * s + lz * c];
}
/** The sun, big and hot over the far land. */
export const SUN = Object.freeze([-26, 15, -52]);
/** The great crater behind the working place: a real hollow with a raised rim. */
export const PIT = Object.freeze({ x: -1, z: -18, radius: 8, depth: 3.2, rim: .8 });
/** The ground's height at [x, z]: flat but for the great crater. */
export function marsHeight(x, z) {
  const u = Math.hypot(x - PIT.x, z - PIT.z) / PIT.radius;
  if (u >= 1.35) return 0;
  return u >= 1 ? PIT.rim * Math.sin(Math.PI * (1.35 - u) / .7) : u > .8 ? PIT.rim - (1 - u) / .2 * (PIT.rim + PIT.depth * .55) : -PIT.depth * .55 - PIT.depth * .45 * (1 - (u / .8) ** 2);
}

/** Red sand to the horizon, its lines close together round the story and the crater. */
function createGround(THREE, parent) {
  const lines = steps => steps.reduce((all, [to, step]) => { while (all.at(-1) < to - step / 2) all.push(all.at(-1) + step); return all; }, [-94]);
  const xs = lines([[-40, 6], [-14, 2.6], [18, .8], [40, 2.75], [94, 6]]), zs = lines([[-46, 6], [-31, 2.5], [-3, .8], [20, 2.3], [44, 4], [94, 6.25]]);
  const position = [], color = [], tint = new THREE.Color(), far = new THREE.Color(0xe0a27a), at = (x, z) => [x, marsHeight(x, z), z];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    if (Math.hypot(xs[i], zs[j]) > 93) continue;
    const a = at(xs[i], zs[j]), b = at(xs[i], zs[j + 1]), c = at(xs[i + 1], zs[j + 1]), d = at(xs[i + 1], zs[j]);
    for (const [k, tri] of [[a, b, c], [a, c, d]].entries()) {
      const low = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, n = Math.floor(Math.abs(Math.sin(i * 12.9 + j * 4.7 + k)) * 4) % 4;
      // Darker the deeper it goes, lighter on the rim.
      tint.set(low < -2.4 ? 0x6e2e1c : low < -1.2 ? 0x843c24 : low < -.1 ? 0x9a4a2c : low > .25 ? 0xd98a58 : [0xc4673f, 0xcb6f45, 0xbb5f39, 0xd07a4e][n]);
      tint.lerp(far, Math.max(0, Math.min(1, (Math.hypot(tri[0][0], tri[0][2]) - 24) / 55)));
      for (const p of tri) { position.push(...p); color.push(tint.r, tint.g, tint.b); }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  ground.name = 'Red sand'; ground.receiveShadow = true; parent.add(ground);
}
/** Craters round the working place: [x, z, radius]. */
export const CRATERS = Object.freeze([[-17, -11, 3.4], [20, -18, 4.2], [-13, -31, 5], [25, -6, 3.6], [-27, 4, 4.6], [21, 14, 3.8], [-19, 19, 4], [4, 30, 5], [-36, -20, 6], [36, -26, 6.5], [38, 18, 5.5]].map(Object.freeze));

export function createMars(THREE, scene, kit) {
  const hall = kit.group(scene, 'Mars'), own = kit.shapes(kit.group(hall, 'Mars parts', .0037, .0023, .0029))
  createDome(THREE, hall, { below: 0xc98058, horizon: 0xf4c39c, above: 0xc47a62 });
  createGround(THREE, hall);
  // Boulders round the great crater's rim and fallen ones inside it.
  for (let i = 0; i < 70; i++) { const a = i * 2.39996, u = i % 3 === 0 ? .2 + .55 * ((i * .618) % 1) : 1.02 + .12 * ((i * .37) % 1), x = PIT.x + Math.sin(a) * PIT.radius * u, z = PIT.z + Math.cos(a) * PIT.radius * u, r = .22 + .42 * ((i * .41) % 1); own.ball([0xa9512f, 0x9a4228, 0xb85c38, 0x8a3e28][i % 4], x, marsHeight(x, z) + r * .15, z, r, r * .65, r * .85).rotation.y = i; }
  for (let i = 0; i < 60; i++) { const x = -8.6 + (i * 5.37) % 17.2, z = MARS.back + .5 + (i * 2.71) % 12; if (Math.abs(z) > 1.3 && marsHeight(x, z) === 0) own.ball(i % 3 ? 0xa9512f : 0xd97f52, x, 0, z, .12 + (i % 4) * .06, .08 + (i % 3) * .04, .12 + (i % 5) * .03); }
  own.ball(0xb85c38, DRILL_ROCK[0], .04, DRILL_ROCK[1], .48, .22, .42);
  createFarMars(own);
  // The hologram projector on the sand, and what it shows of the control room: the big screen.
  const { x, z, halfX: w, halfZ: d, floor } = EARTH;
  own.pipe(0x555d70, x, floor / 2, z, w, w + .15, floor, 36); own.ring(0x8fe6ff, x, floor + .012, z, w - .12, .045, 48).rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; own.ball(0x8fe6ff, x + Math.sin(a) * (w - .12), floor + .06, z + Math.cos(a) * (w - .12), .09, .05, .09); }
  const room = kit.group(scene, 'Hologram room'), seen = kit.shapes(kit.group(room, 'Hologram room parts', .0013, .0019, .0023));
  seen.box(0x333b49, x, 1.55, z - d + .18, 3.5, 2.3, .18); seen.box(0xc4673f, x, 1.25, z - d + .28, 3.2, 1.2, .02); seen.box(0xf0b48a, x, 2.25, z - d + .28, 3.2, .8, .02); seen.box(0x333b49, x, .25, z - d + .18, .3, .4, .2);
  for (let i = 0; i < 7; i++) seen.ball([0x5ce08a, 0xffd23a, 0xff6a5a][i % 3], x - 1.5 + i * .5, 2.82, z - d + .22, .05);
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
    if ((x > 8 && z > -2 && z < 7.5) || CRATERS.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr + .6) || Math.hypot(x - PIT.x, z - PIT.z) < PIT.radius * 1.4) continue;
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
  // The big hot sun with its glow and flames, thin clouds of dust and the two little moons.
  const face = Math.atan2(-SUN[0], -SUN[2]), disc = (tint, r, near) => { own.ball(tint, SUN[0] * near, SUN[1] * near, SUN[2] * near, r, r, .3).rotation.y = face; };
  disc(0xf08a4a, 10, 1); disc(0xffa63a, 7.6, .985); disc(0xffd04a, 6, .97); disc(0xfff6c8, 3.6, .955);
  const side = [Math.cos(face), -Math.sin(face)];
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, long = i % 2 ? 3.4 : 5.4, r = 10 + long / 2 - .3; own.cone(i % 2 ? 0xffb03a : 0xff8a2a, SUN[0] + side[0] * Math.sin(a) * r, SUN[1] + Math.cos(a) * r, SUN[2] + side[1] * Math.sin(a) * r, .9, long, 6).rotation.set(0, face, -a, 'YXZ'); }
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
