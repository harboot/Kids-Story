import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { crowdBeeShape } from './bee.js';
import { DOME, FILLS, RAINBOW, domePoint, downward, hexLid, hexRing } from './hive.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The dance hall of the hive in the evening (scene 5): a round stage of honey tiles in the
// middle, rows of seats full of bees, lanterns and garlands of flowers under the dome, and a
// wide window with the sunset over the mountains. Everything tall stays outside CLEAR.
export const CLEAR = 9;
export const STAGE = Object.freeze({ height: 1.3, radius: 3.5 });
export const ROWS = Object.freeze([[12.2, .5], [13.8, 1.5], [15.4, 2.6], [16.9, 3.8]].map(row => Object.freeze(row)));
const SIDE = Math.PI + .3;
export const WINDOW = Object.freeze({ side: SIDE, radius: 4.8, center: Object.freeze(domePoint(SIDE, .46)) });
/** Where the queen's box interrupts the first row (angle). */
export const BOX = -2.25;
export const LANTERNS = Object.freeze({ count: 8, distance: 9.8, height: 8 });
/** What the camera must clear at (x, z): the stage, then the dancers who wait round it. */
export const danceGround = (x, z) => { const r = Math.hypot(x, z); return r < CLEAR ? 1.65 : 6; };
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export function createDanceHall(THREE, scene, kit) {
  const { mesh, round, matte } = kit, hall = addGroup(THREE, scene, 'Dance hall'), color = new THREE.Color(), other = new THREE.Color(), near = (p, c, r) => Math.hypot(...p.map((v, i) => v - c[i])) < r;

  // The floor of big six-sided tiles in dark plum and toasted browns.
  mesh(new THREE.CircleGeometry(20, 48).rotateX(-Math.PI / 2), matte(0x3a2028), 0, -.03, 0, 1, 1, 1, hall).name = 'Hall floor';
  const spots = [], TILE = .95; for (let row = -14; row <= 14; row++) for (let i = -8; i <= 8; i++) { const x = (i + (row & 1) / 2) * TILE * Math.sqrt(3), z = row * TILE * 1.5, r = Math.hypot(x, z); if (r > 3 && r < 12.8) spots.push([x, z, row * 31 + i]); }
  const floor = createInstances(THREE, hall, 'Floor tiles', hexLid(THREE, TILE * .93, .05).rotateX(-Math.PI / 2), lambert(THREE, 0xffffff), spots.length), woods = [0x6a3a2c, 0x7e4a30, 0x5a3038, 0x93592f, 0x6e3c40]; spots.forEach(([x, z, n], i) => { floor.put(i, [x, 0, z]); floor.color(i, woods[Math.floor(chance(n) * 5)]); });

  // The stage: wax with drips of honey, tiles that light up, and a ring of little lamps.
  const H = STAGE.height, R = STAGE.radius, stage = addGroup(THREE, hall, 'Stage'); mesh(new THREE.CylinderGeometry(R, R + .35, H - .02, 36), matte(0xd8964a), 0, H / 2 - .01, 0, 1, 1, 1, stage); mesh(new THREE.TorusGeometry(R, .13, 7, 48).rotateX(Math.PI / 2), matte(0xf8cc78), 0, H - .04, 0, 1, 1, 1, stage);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, long = .25 + .4 * chance(i); mesh(round, lambert(THREE, 0xffa81e, { emissive: 0x5a2800 }), Math.sin(a) * (R + .06), H - .1 - long * .8, Math.cos(a) * (R + .06), .16, long, .13, stage); }
  const tiles = [], SMALL = .42; for (let row = -6; row <= 6; row++) for (let i = -6; i <= 6; i++) { const x = (i + (row & 1) / 2) * SMALL * Math.sqrt(3), z = row * SMALL * 1.5; if (Math.hypot(x, z) < R - .36) tiles.push([x, z, row * 13 + i + 200]); }
  const lids = createInstances(THREE, stage, 'Stage tiles', hexLid(THREE, SMALL * .93, .02).rotateX(-Math.PI / 2), lambert(THREE, 0xffffff, { emissive: 0x2a1204 }), tiles.length), rest = tiles.map(([, , n]) => new THREE.Color([0xf0a83a, 0xe0903a, 0xf8bc54][n % 3])), heat = tiles.map(() => 0); tiles.forEach(([x, z], i) => lids.put(i, [x, H + .005, z]));
  const LAMPS = 24, lamps = createInstances(THREE, stage, 'Stage lamps', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), LAMPS);

  // Rows of seats, like steps of wax, open in front of the window.
  const gap = .42, bench = (r, y, n) => { const ring = new THREE.RingGeometry(r - .85, r + .85, 60, 1, SIDE + gap - Math.PI / 2, TAU - 2 * gap).rotateX(-Math.PI / 2); mesh(ring, matte([0xc07a40, 0xa86438][n % 2]), 0, y, 0, 1, 1, 1, hall); mesh(new THREE.CylinderGeometry(r - .85, r - .85, y, 60, 1, true, SIDE + gap, TAU - 2 * gap), lambert(THREE, [0x8a4e30, 0x7a4238][n % 2], { side: THREE.DoubleSide }), 0, y / 2, 0, 1, 1, 1, hall); };
  ROWS.forEach(([r, y], n) => bench(r, y, n));
  const guests = ROWS.flatMap(([r, y], n) => Array.from({ length: 19 + n * 3 }, (_, i) => [(i + .5 * (n % 2)) / (19 + n * 3) * TAU, r, y, n * 40 + i])).filter(([a, , , n]) => apart(a, SIDE) > gap + .12 && !(n < 40 && apart(a, BOX) < .24));
  const crowd = createInstances(THREE, hall, 'Guests', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), guests.length), hats = createInstances(THREE, hall, 'Party hats', new THREE.ConeGeometry(.17, .42, 8), lambert(THREE, 0xffffff), guests.length); guests.forEach(([, , , n], i) => hats.color(i, RAINBOW[n % 6]));

  // The dome: a dark warm shell, and rooms that glow in amber and rose.
  const wall = [], tints = [], SIDES = 96, RISES = 24, p = (n, m) => domePoint(n / SIDES * TAU, m / RISES * Math.PI / 2);
  for (let i = 0; i < SIDES; i++) for (let k = -1; k < RISES; k++) { if (near(p(i + .5, k + .5), WINDOW.center, WINDOW.radius + .3)) continue; color.set(0x7a3c34).lerp(other.set(0x3e2244), smooth(k / RISES * 1.2)).multiplyScalar(.85 + .3 * chance(i * 37 + k)); for (const [n, m] of [[i, k], [i + 1, k], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i, k + 1]]) { wall.push(p(n, m)); tints.push(color.r, color.g, color.b); } }
  const shell = shapeOf(THREE, wall); shell.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); mesh(shell, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, hall).name = 'Hall wall';
  const cells = [], ROOM = 1.2; for (let row = 3; row < 14; row++) { const up = .04 + row * .1, count = Math.floor(TAU * DOME.radius * Math.cos(up) / (ROOM * 1.8)); for (let i = 0; i < count; i++) { const a = (i + (row % 2) / 2) / count * TAU, at = domePoint(a, up, .1); if (!near(at, WINDOW.center, WINDOW.radius + 1.5)) cells.push({ at, turn: [downward(up), a + Math.PI, 0], n: row * 101 + i }); } }
  const rims = createInstances(THREE, hall, 'Dome rooms', hexRing(THREE, ROOM, .5), matte(0xc07a44), cells.length), fills = createInstances(THREE, hall, 'Dome fillings', hexLid(THREE, ROOM * .9, .12), lambert(THREE, 0xffffff, { emissive: 0x301008 }), cells.length); cells.forEach(({ at, turn, n }, i) => { const area = Math.sin(n * .37) + .6 * chance(n), list = area > .5 ? FILLS.honey : area > -.3 ? FILLS.lid : [0xe07a6a, 0xb8607a, 0xf09a6a]; rims.put(i, at, 1, turn); fills.put(i, at.map((v, k) => (k === 1 ? v : v * .99)), 1, turn); fills.color(i, list[n % 3]); });

  // The window: a wax ring with a flowering vine, and the evening outside.
  const [wx, wy, wz] = WINDOW.center, out = addGroup(THREE, hall, 'Sunset window', wx, wy, wz, SIDE), looks = new Map(), bright = tint => { if (!looks.has(tint)) looks.set(tint, lambert(THREE, tint, { fog: false, emissive: tint, emissiveIntensity: .4 })); return looks.get(tint); }, W = WINDOW.radius;
  mesh(new THREE.TorusGeometry(W + .3, .75, 8, 34), matte(0xe0a050), 0, 0, -.1, 1, 1, 1, out);
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, x = Math.sin(a) * (W + .25), y = Math.cos(a) * (W + .25); mesh(round, matte([0x4f9a40, 0x6cb84a][i % 2]), x, y, -.85, .55, .34, .18, out).rotation.z = a * 2; if (i % 2) for (let n = 0; n < 5; n++) mesh(round, matte([0xff8ab8, 0xffffff, 0xb08af0][i % 3]), x + Math.sin(n / 5 * TAU) * .3, y + Math.cos(n / 5 * TAU) * .3, -1.1, .22, .22, .1, out); if (i % 2) mesh(round, matte(0xffd23c), x, y, -1.2, .15, .15, .1, out); }
  const sky = new THREE.PlaneGeometry(200, 130, 1, 14), skyTints = [], heights = sky.attributes.position; for (let i = 0; i < heights.count; i++) { const h = (heights.getY(i) + 16) / 46; color.set(0xffc05a).lerp(other.set(0xff7a78), smooth(h * 1.6)).lerp(other.set(0x6a58b8), smooth(h - .25)); skyTints.push(color.r, color.g, color.b); } sky.setAttribute('color', new THREE.Float32BufferAttribute(skyTints, 3));
  mesh(sky.rotateY(Math.PI), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), 0, 0, 64, 1, 1, 1, out).name = 'Evening sky'; mesh(new THREE.CircleGeometry(5, 30).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: 0xfff0b0, fog: false }), -4, 1, 61, 1, 1, 1, out).name = 'Evening sun';
  for (const [x, z, w, h, tint] of [[-24, 54, 15, 24, 0x7a68b0], [-9, 56, 12, 17, 0x8a72b8], [13, 55, 16, 26, 0x6e5ea8], [29, 53, 13, 20, 0x8070b4]]) { mesh(new THREE.ConeGeometry(w, h, 7), bright(tint), x, h / 2 - 14, z, 1, 1, .5, out); mesh(new THREE.ConeGeometry(w * .3, h * .3, 7), bright(0xffe0d8), x, h * .85 - 13.9, z - .3, 1.05, 1, .55, out); }
  for (const [x, y, z, w, h, tint] of [[-18, -14, 44, 26, 9, 0x6a8a5c], [18, -15, 42, 28, 10, 0x5c7e54], [0, -15, 30, 30, 8.5, 0x4a7448], [-14, -12, 20, 14, 5.5, 0x3f6a42], [13, -12, 18, 13, 5, 0x47744a]]) mesh(round, bright(tint), x, y, z, w, h, 6, out);
  for (let i = 0; i < 44; i++) { const row = i % 4, x = -17 + (i >> 2) * 3.2 + row; mesh(round, bright([0x8a68cc, 0xa080dc][row % 2]), x, -7.4 + row * .5 + .8 * Math.sin(x * .3), 22 + row * 2.4, 1.5, .8, .9, out); } // lavender
  for (let i = 0; i < 12; i++) { const x = (i < 6 ? -15 : 7) + (i % 6) * 1.8, h = 3 + 2 * chance(i); mesh(new THREE.CylinderGeometry(.2, .3, h, 5), bright(0x5a4038), x, -8 + h / 2, 17 + i % 3, 1, 1, 1, out); mesh(round, bright([0x4a7a44, 0x5c8c4a, 0x3f6c44][i % 3]), x, -7 + h, 17 + i % 3, 1.5, 1.8, 1.3, out); }

  // Combs hang from the dome, with garlands of leaves and flowers and honey lanterns between.
  const L = LANTERNS, spotOf = i => { const a = i / L.count * TAU + .39; return [Math.sin(a) * L.distance, L.height + .5 * (i % 2), Math.cos(a) * L.distance]; }, bits = [], flowers = [];
  for (let i = 0; i < L.count; i++) { const from = spotOf(i), to = spotOf(i + 1); for (let n = 0; n < 16; n++) { const u = n / 16, at = from.map((v, k) => v + (to[k] - v) * u); at[1] += 2.4 - 1.7 * 4 * u * (1 - u); (n % 3 === 1 ? flowers : bits).push([at, i * 16 + n]); } }
  const green = createInstances(THREE, hall, 'Garland leaves', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), bits.length), petals = createInstances(THREE, hall, 'Garland flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), flowers.length * 6); bits.forEach(([at, n], i) => { green.put(i, at, [.42, .16, .26], [chance(n), n, .5]); green.color(i, [0x4f9a40, 0x6cb84a, 0x8ad05a][n % 3]); });
  flowers.forEach(([[x, y, z], n], i) => { const a = Math.atan2(x, z), rx = Math.cos(a), rz = -Math.sin(a); for (let k = 0; k < 6; k++) { const b = k / 5 * TAU, r = k === 5 ? 0 : .27; petals.put(i * 6 + k, [x + rx * Math.sin(b) * r - Math.sin(a) * (k === 5 ? .12 : 0), y + Math.cos(b) * r, z + rz * Math.sin(b) * r - Math.cos(a) * (k === 5 ? .12 : 0)], .19); petals.color(i * 6 + k, k === 5 ? 0xffd23c : [0xff7ab0, 0xffffff, 0xffa04a, 0xb48af4][n % 4]); } });

  // A few bees fly round under the dome.
  const FLY = 10, flyers = createInstances(THREE, hall, 'Flying guests', crowdBeeShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), FLY);
  let time = 0;
  const place = {
    object: hall, spotOf,
    /** `cheer` 0..1 makes the guests jump, `disco` 0..1 lets every tile change colour. */
    cheer: 0, disco: 0,
    /** Tiles near (x, z) light up and slowly fade again. */
    warm(x, z, reach = .75) { tiles.forEach(([tx, tz], i) => { heat[i] = Math.max(heat[i], 1 - smooth((Math.hypot(tx - x, tz - z) - reach * .4) / reach)); }); },
    update(dt) {
      time += dt;
      tiles.forEach(([x, z, n], i) => { heat[i] = Math.max(0, heat[i] - dt * .55); const r = Math.hypot(x, z), k = Math.max(smooth(heat[i]), place.disco * (.5 + .5 * Math.sin(time * 4 - r * 2.2 + (n % 3) * 1.3))); lids.color(i, color.copy(rest[i]).lerp(other.set(RAINBOW[n % 6]), k).multiplyScalar(1 + .5 * k)); }); lids.mesh.instanceColor.needsUpdate = true;
      for (let i = 0; i < LAMPS; i++) { const a = i / LAMPS * TAU, k = .5 + .5 * Math.sin(time * 3 + (i % 3) * TAU / 3); lamps.put(i, [Math.sin(a) * (R + .02), H + .06, Math.cos(a) * (R + .02)], .075 + .035 * k); lamps.color(i, color.set(RAINBOW[i % 6]).lerp(other.set(0xffffff), .3 + .4 * k)); } lamps.mesh.instanceColor.needsUpdate = true;
      guests.forEach(([a, r, y, n], i) => { const up = .95 * place.cheer * Math.sin(time * 4 + n * 1.7) ** 2 + .05 * Math.sin(time * 2 + n), sway = .12 * Math.sin(time * 1.7 + n * .6), b = a + sway * .06, x = Math.sin(b) * r, z = Math.cos(b) * r; crowd.put(i, [x, y + .12 + up, z], 1.05, [-Math.PI / 2 + .3 + .25 * place.cheer, b, sway]); const s = n % 4 === 1 ? 1 : .001; hats.put(i, [x - Math.sin(b) * .6, y + .98 + up + .2 * place.cheer, z - Math.cos(b) * .6], s); });
      for (let i = 0; i < FLY; i++) { const way = i % 2 ? 1 : -1, a = i / FLY * TAU + way * time * (.13 + .05 * chance(i)), r = 11 + 1.5 * chance(i + 9); flyers.put(i, [Math.sin(a) * r, 11.5 + 1.6 * chance(i + 19) + .4 * Math.sin(time * 1.1 + i), Math.cos(a) * r], .85, [-Math.PI / 2, a + Math.PI + way * Math.PI / 2, 0]); }
    },
    reset() { time = 0; heat.fill(0); place.cheer = place.disco = 0; place.update(0); },
  };
  place.reset();
  return place;
}
