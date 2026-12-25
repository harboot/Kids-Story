import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { TAU, chance, createInstances, shapesOf } from './props.js';

// An American city today: a small park square with paths, grass and a pond, a street with
// zebra crossings and moving traffic round it, brick houses with stoops, and tall towers
// full of windows behind them.
export const CITY = Object.freeze({ street: 17.5, houses: 23.5 });
export const POND = Object.freeze([5.8, -8.4]);
/** Trees and street lamps: [x, z]. */
export const TREES = Object.freeze([[-12, -9], [12.5, -9.5], [-13.5, 2], [13.5, 1.5], [-10, 12.5], [10, 12.5], [-2.5, 14.5], [3.5, -13.5], [-6, -13]]);
export const LAMPS = Object.freeze([[-9.5, -11], [9.5, -12.5], [-13, 8], [13, 7.5], [0, 15]]);
/** The fair in the square: [x, z, radius, height]. */
export const FAIR = Object.freeze([[11.6, -2, 1.6, 2.9], [-11.4, 2.4, 1.5, 2.8], [8.4, -12.6, 1.5, 2.8], [-6.4, 11.6, 1.2, .2], [8.2, 12, 1.2, .2], [-12.2, -1.2, 1, 3.4]]);
/** How high the camera must stay over the city (-1 where there is nothing). */
export const cityBulk = (x, z) => {
  const r = Math.max(Math.abs(x), Math.abs(z));
  if (r > CITY.houses - 3) return 12;
  if (Math.abs(r - CITY.street) < 2) return 2.2;
  return Math.max(-1, ...FAIR.map(([px, pz, size, height]) => (Math.hypot(x - px, z - pz) < size ? height : -1)), ...TREES.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 2 ? 5 : -1)), ...LAMPS.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 1 ? 4.5 : -1)));
};

const INK = 0x24262e, GLASS = 0x9ad4f0, WHITE = 0xf4f4ee;

function createCar(THREE, kit, parent, name, tint, long) {
  const car = addGroup(THREE, parent, name), { box, pipe, ball } = shapesOf(THREE, kit)(car), L = long ? 4.4 : 2.6, H = long ? 1.5 : .5;
  box(tint, 0, .5 + (long ? .45 : 0), 0, 1.3, long ? 1.4 : .5, L);
  if (long) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) box(GLASS, s * .66, 1.25, -1.6 + i * .8, .03, .55, .6); box(GLASS, 0, 1.2, L / 2 + .01, 1.1, .65, .03); }
  else { box(tint, 0, .98, -.15, 1.18, H, 1.35); box(GLASS, 0, 1, -.15, 1.21, .34, 1.15); box(GLASS, 0, 1, -.15, 1, .34, 1.38); if (tint === 0xffc81e) box(WHITE, 0, 1.33, -.15, .5, .2, .3); }
  for (const x of [-.66, .66]) for (const z of [-L * .32, L * .32]) { pipe(INK, x, .3, z, .3, .3, .2, 10).rotation.z = Math.PI / 2; ball(0xc8ccd4, x * 1.16, .3, z, .06, .13, .13); }
  for (const x of [-.42, .42]) { ball(0xfff2b0, x, .58, L / 2, .13, .1, .05); ball(0xe83a3a, x, .58, -L / 2, .12, .09, .05); }
  mergeColoredParts(THREE, car);
  return car;
}

export function createCity(THREE, scene, kit) {
  const { matte } = kit, group = addGroup(THREE, scene, 'City'), { box, pipe, ball, cone } = shapesOf(THREE, kit)(group);
  // The ground: paving, two crossing paths, grass beds, the street and its crossings.
  box(0xc8bcae, 0, -.5, 0, 90, .96, 90);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { box(0x6cae4c, sx * 8.3, -.02, sz * 8.3, 11, .06, 11); box(0x9a8a78, sx * 8.3, -.03, sz * 8.3, 11.4, .06, 11.4); }
  pipe(0xe0d4c0, 0, .01, 0, 4.6, 4.6, .04, 30); pipe(0xd08a6a, 0, .02, 0, 3.4, 3.4, .04, 30); pipe(0xe8dccb, 0, .03, 0, 2.9, 2.9, .04, 30);
  const S = CITY.street;
  for (const s of [-1, 1]) { box(0x50545e, 0, .0, s * S, S * 2 + 3.4, .04, 3.4); box(0x50545e, s * S, .0, 0, 3.4, .04, S * 2 + 3.4); for (let i = -7; i <= 7; i++) { box(0xf0d050, i * 2.3, .03, s * S, 1, .02, .1); box(0xf0d050, s * S, .03, i * 2.3, .1, .02, 1); } for (let i = 0; i < 6; i++) { box(WHITE, -1.5 + i * .6, .04, s * S, .34, .02, 3.1); box(WHITE, s * S, .04, -1.5 + i * .6, 3.1, .02, .34); } }
  // Flower beds, benches, hydrants and bins.
  for (let i = 0; i < 110; i++) { const sx = i % 2 ? 1 : -1, sz = i % 4 < 2 ? 1 : -1; ball([0xff5a6a, 0xffd23a, 0xffffff, 0xff8ab4, 0xa878e8][i % 5], sx * (3.4 + 9.6 * chance(i)), .14, sz * (3.4 + 9.6 * chance(i + 200)), .09); }
  for (const [x, z, yaw] of [[-11, -4, Math.PI / 2], [11.5, -3.5, -Math.PI / 2], [-4, 12, Math.PI], [5, 12.5, Math.PI]]) { const bench = addGroup(THREE, group, 'Bench', x, 0, z, yaw), b = shapesOf(THREE, kit)(bench); b.box(0xb07a44, 0, .5, 0, 2, .1, .6); b.box(0xb07a44, 0, .95, -.3, 2, .5, .08); for (const s of [-.8, .8]) b.box(INK, s, .25, 0, .1, .5, .55); }
  for (const [x, z] of [[14.6, 11], [-14.6, -11]]) { pipe(0xd8452e, x, .4, z, .2, .24, .8, 10); ball(0xd8452e, x, .85, z, .22); pipe(0xd8452e, x, .5, z, .09, .09, .62, 8).rotation.z = Math.PI / 2; }
  for (const [x, z] of [[-14.4, 6], [14.4, -6]]) { pipe(0x3a8a5a, x, .5, z, .36, .3, 1, 12); pipe(0x2a6a44, x, 1.03, z, .4, .4, .08, 12); }
  for (const [i, [x, z]] of TREES.entries()) { pipe(0x8a8078, x, .15, z, .8, .85, .3, 12); pipe(0x7a5238, x, 1.4, z, .18, .26, 2.6, 8); for (const [dx, dy, dz, s] of [[0, 3.4, 0, 1.3], [.8, 2.9, .2, .85], [-.75, 3, -.3, .9], [.1, 4.2, .1, .85]]) ball([0x3f9246, 0x56a84a, 0x74b84e][(i + Math.round(s * 10)) % 3], x + dx, dy, z + dz, s, s * .85, s); }
  for (const [x, z] of LAMPS) { pipe(INK, x, 1.8, z, .07, .11, 3.6, 8); pipe(INK, x, .15, z, .22, .26, .3, 8); ball(0xfff0b0, x, 3.75, z, .26); cone(INK, x, 4.1, z, .34, .3, 8); }
  // The pond where a canoe floats.
  const [px, pz] = POND; pipe(0x9a9aa4, px, .05, pz, 3.1, 3.2, .1, 26); pipe(0x3aa0d8, px, .09, pz, 2.85, 2.85, .06, 26);
  // Traffic lights at the corners.
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = sx * (S - 2), z = sz * (S - 2); pipe(INK, x, 1.7, z, .08, .1, 3.4, 8); box(INK, x, 3.6, z, .36, .9, .36); for (const [y, tint] of [[3.88, 0xe83a3a], [3.6, 0xffc81e], [3.32, 0x3ad060]]) ball(tint, x, y, z + .19 * -sz, .1); }

  // Brick houses with stoops and shop awnings all round the street, towers behind them.
  const panes = createInstances(THREE, group, 'Windows', new THREE.BoxGeometry(1, 1, 1), matte(0xffffff), 1800);
  let used = 0;
  const windows = (x, z, yaw, width, from, rows, gap, tint) => {
    const cols = Math.floor((width - .4) / 1.1);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols && used < 1800; c++) { const u = (c - (cols - 1) / 2) * 1.1; panes.put(used, [x + Math.cos(yaw) * u, from + r * gap, z - Math.sin(yaw) * u], [.6, .8, .08], [0, yaw, 0]); panes.color(used++, chance(used) < .25 ? 0xfff0a0 : tint); }
  };
  const bricks = [0xc4654a, 0xd8a060, 0x8a5a78, 0xe0c090, 0x5a8aa8, 0xb8503a], stone = [0x9ab0c8, 0xc8d0dc, 0x7a90b0, 0xd0c4b0, 0x8aa8b8];
  const H = CITY.houses;
  for (let side = 0; side < 4; side++) {
    const yaw = side * TAU / 4, place = (u, d) => [Math.sin(yaw) * d + Math.cos(yaw) * u, Math.cos(yaw) * d - Math.sin(yaw) * u], facing = yaw + Math.PI;
    for (let i = 0; i < 8; i++) {
      const n = side * 8 + i, u = -21 + i * 6, w = 5.4, h = 5 + 3.5 * chance(n), [x, z] = place(u, H);
      const body = addGroup(THREE, group, 'Town house', x, 0, z, facing), b = shapesOf(THREE, kit)(body);
      b.box(bricks[n % 6], 0, h / 2, 0, w, h, 4); b.box(0xf0e4d0, 0, h + .12, 0, w + .25, .3, 4.25); b.box(0x4a3a34, 0, .95, 2.02, 1, 1.9, .08); b.box(0x9a9490, 0, .12, 2.5, 1.6, .24, .9);
      if (n % 3 === 0) { b.box(n % 2 ? 0x2f9a8a : 0xd8452e, 0, 2.35, 2.5, w - .4, .14, 1.1).rotation.x = .28; for (const s of [-1, 1]) b.box(GLASS, s * 1.6, 1.15, 2.02, 1.5, 1.3, .06); }
      const [wx, wz] = place(u, H - 2.04); windows(wx, wz, facing, w, 3.1, Math.max(1, Math.floor((h - 3) / 1.6) + 1), 1.6, 0x5a7aa0);
    }
    for (let i = 0; i < 6; i++) {
      const n = side * 6 + i, u = -22 + i * 9 + 2 * chance(n + 70), w = 5 + 2 * chance(n + 30), h = 14 + 16 * chance(n + 50), d = H + 9 + 4 * chance(n + 90), [x, z] = place(u, d);
      const tower = addGroup(THREE, group, 'Tower', x, 0, z, facing), t = shapesOf(THREE, kit)(tower);
      t.box(stone[n % 5], 0, h / 2, 0, w, h, w); t.box(stone[(n + 2) % 5], 0, h + .8, 0, w * .62, 1.6, w * .62); if (n % 3 === 0) t.pipe(0xc8ccd4, 0, h + 3, 0, .05, .14, 3, 6);
      const [wx, wz] = place(u, d - w / 2 - .02); windows(wx, wz, facing, w, 8.4, Math.min(9, Math.floor((h - 8) / 2)), 2, 0x6a90b8);
    }
  }
  for (let i = used; i < 1800; i++) panes.put(i, [0, -20, 0], .001);
  // The fair: a food cart, two market stalls, picnic blankets, bicycles, planters and bunting.
  const [cart, stall, stall2, ...rest] = FAIR;
  for (const [n, [x, z]] of [cart, stall, stall2].entries()) {
    const booth = addGroup(THREE, group, n ? 'Stall' : 'Food cart', x, 0, z, Math.atan2(-x, -z)), b = shapesOf(THREE, kit)(booth), roof = [0xd8452e, 0x2f9a8a, 0xf0a030][n];
    b.box(0xb07a44, 0, .55, 0, 2, .9, .9); b.box(0xf0e4d0, 0, 1.04, 0, 2.2, .1, 1.1);
    for (const s of [-1, 1]) { b.pipe(0x6a4428, s * 1, 1.6, -.4, .05, .05, 1.6, 6); b.pipe(INK, s * .8, .2, .5, .22, .22, .12, 10).rotation.x = Math.PI / 2; }
    for (let i = 0; i < 6; i++) b.box(i % 2 ? WHITE : roof, -1.1 + i * .44, 2.45, -.1, .44, .1, 1.5).rotation.x = .2;
    for (let i = 0; i < 7; i++) b.ball([0xffd23a, 0xd8452e, 0x76b94c, 0xf08a3a][(i + n) % 4], -.84 + i * .28, 1.2, .2, .13);
  }
  for (const [n, [x, z]] of rest.slice(0, 2).entries()) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) box((i + j) % 2 ? WHITE : n ? 0x2f7ac4 : 0xd8452e, x - .75 + i * .5, .05, z - .75 + j * .5, .5, .03, .5);
    ball(0xc08a4c, x + .5, .25, z + .3, .25, .18, .2); ball(0xd8452e, x - .4, .18, z - .2, .11); ball(0xffd23a, x - .2, .18, z + .35, .11);
  }
  for (const [x, z, yaw] of [[-12.4, -12.6, .4], [12.6, 5.4, 1.5], [12.6, 4.4, 1.5]]) {
    const bike = addGroup(THREE, group, 'Bicycle', x, 0, z, yaw), b = shapesOf(THREE, kit)(bike);
    for (const s of [-.55, .55]) { b.pipe(INK, s, .36, 0, .36, .36, .08, 14).rotation.x = Math.PI / 2; b.pipe(0xc8ccd4, s, .36, 0, .1, .1, .1, 8).rotation.x = Math.PI / 2; }
    b.box(0x2f9a8a, 0, .55, 0, 1.1, .08, .08); b.box(0x2f9a8a, -.2, .65, 0, .08, .5, .08); b.box(INK, -.2, .93, 0, .3, .08, .14); b.box(INK, .55, .7, 0, .08, .65, .08); b.box(INK, .55, 1.02, 0, .08, .06, .5);
  }
  for (const [x, z] of [[-13, -3.2], [13.2, -1], [-2, -12.6], [2.4, 13], [-12.8, 11.5], [12.8, 10]]) { box(0x9a6238, x, .3, z, .9, .6, .9); for (let i = 0; i < 6; i++) ball([0x56a84a, 0xff5a6a, 0x74b84e, 0xffd23a][i % 4], x + .28 * Math.sin(i), .7 + .08 * (i % 2), z + .28 * Math.cos(i), .2); }
  for (const [ax, az, bx, bz] of [[-9.5, -11, 9.5, -12.5], [-13, 8, -9.5, -11], [13, 7.5, 9.5, -12.5], [-13, 8, 0, 15], [13, 7.5, 0, 15]]) for (let i = 1; i < 18; i++) {
    const k = i / 18, x = ax + (bx - ax) * k, z = az + (bz - az) * k, y = 3.6 - .5 * Math.sin(k * Math.PI), yaw = Math.atan2(-(bz - az), bx - ax);
    box(INK, x, y + .17, z, Math.hypot(bx - ax, bz - az) / 17, .03, .03).rotation.y = yaw; cone([0xff5a6a, 0xffd23a, 0x3aa0c8, 0x6ac04a, 0xa878e8][i % 5], x, y, z, .16, .32, 3).rotation.x = Math.PI;
  }
  mergeColoredParts(THREE, group);

  // A yellow taxi, a red car, a blue car and a bus drive round the square.
  const traffic = addGroup(THREE, scene, 'Traffic');
  const cars = [['Taxi', 0xffc81e, false, 0, 6, .85], ['Red car', 0xd8452e, false, .3, 5, -.85], ['Blue car', 0x2f7ac4, false, .62, 5.4, .85], ['City bus', 0x3ab06a, true, .48, 4, -.85]].map(([name, tint, long, from, speed, lane]) => ({ car: createCar(THREE, kit, traffic, name, tint, long), from, speed, lane }));
  let time = 0;
  /** Where a car is after `d` metres round a square of half width `a`, corners rounded. */
  const round = (d, a) => {
    const R = 3, straight = 2 * (a - R), turn = R * Math.PI / 2, side = straight + turn, m = ((d % (4 * side)) + 4 * side) % (4 * side), n = Math.floor(m / side), s = m - n * side;
    let x, z, yaw; // on the side z = +a, heading +x
    if (s < straight) { x = -a + R + s; z = a; yaw = Math.PI / 2; } else { const k = (s - straight) / R; x = a - R + Math.sin(k) * R; z = a - R + Math.cos(k) * R; yaw = Math.PI / 2 + k; }
    for (let i = 0; i < n; i++) { [x, z] = [z, -x]; yaw += Math.PI / 2; }
    return [x, z, yaw];
  };
  const drive = dt => {
    time += dt;
    for (const { car, from, speed, lane } of cars) {
      const a = S + lane, dir = lane > 0 ? 1 : -1, [x, z, yaw] = round(dir * time * speed + from * 8 * a, a);
      car.position.set(x, 0, z); car.rotation.y = yaw + (dir > 0 ? 0 : Math.PI);
    }
  };
  drive(0);
  return { update: drive, reset() { time = 0; drive(0); } };
}
