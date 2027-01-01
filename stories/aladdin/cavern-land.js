import { createPainter } from '../../core/painter.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The far side of the cave (scenes 3 and 4): the floor rises in soft hills, with stone
// columns, crystals, heaps of gold, more jewel trees in the distance and a waterfall that
// feeds the pool. Places are in the cave's own space, before it is turned; all of it stands
// more than 12.4 from the middle.
export const CAVE = Object.freeze({ wall: 34, high: 19, garden: 12.4 });

/** The height of the floor at angle `a` and distance `r`. */
export const caveHeight = (a, r) => (r < 13 ? 0 : (1 - Math.exp(-(r - 13) / 9)) * (1.9 + 1.2 * Math.sin(a * 4 + r * .12) + .7 * Math.sin(a * 7 - r * .1 + 2)));
const spot = (a, r, up = 0) => [Math.sin(a) * r, caveHeight(a, r) + up, Math.cos(a) * r];
const FALL = Object.freeze({ a: Math.atan2(-9.6, 2.4), r: 15.4, high: 6.4 }); // behind the pool
const STAIRS = Math.PI / 4;
const gap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export function addCaveLand(THREE, cave, { shine }) {
  const paint = createPainter(THREE), bright = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 8).translate(0, .5, 0), spike = new THREE.CylinderGeometry(.62, 1, 1, 6).translate(0, .5, 0), tip = new THREE.ConeGeometry(.62, 1, 6).translate(0, .5, 0), drum = new THREE.CylinderGeometry(1, 1, 1, 9).translate(0, .5, 0), coin = new THREE.CylinderGeometry(.1, .1, .03, 9), jar = new THREE.LatheGeometry([[0, 0], [.16, 0], [.3, .26], [.27, .46], [.12, .62], [.17, .72]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
  const ROCK = [0x7a5cc0, 0x9a78d0, 0x6a50b4], GEM = [0xff5a80, 0x5ab8ff, 0x5ae0a0, 0xffc04a, 0xc88aff, 0xff9ad8], GOLD = [0xffc93c, 0xf0b030, 0xffdc6a];
  // Columns where the teeth of the floor and the roof have grown together.
  for (let i = 0; i < 15; i++) {
    const a = i * 2.39996 + .5, r = 15.5 + 14 * ((i * .618) % 1); if (gap(a, STAIRS) < .4 || gap(a, FALL.a) < .3) continue;
    const [x, y, z] = spot(a, r, -.2), top = CAVE.high * Math.sqrt(1 - (r / CAVE.wall) ** 2) + .6, w = .5 + .5 * chance(i), tall = top - y;
    for (let n = 0; n < 7; n++) { const u = n / 7, wide = w * (1 + 1.5 * (2 * Math.abs(u + .07 - .5)) ** 3); paint.add(drum, ROCK[(n + i) % 3], { at: [x + .12 * (chance(i * 9 + n) - .5), y + u * tall, z + .12 * (chance(i * 5 + n) - .5)], turn: [0, n, 0], scale: [wide, tall / 7 * 1.03, wide] }); }
  }
  // Round rocks with moss on top, and crystals that grow in bunches.
  for (let i = 0; i < 30; i++) { const a = i * 2.39996 + 1.1, r = 13.2 + 17 * ((i * .618 + .2) % 1), s = .5 + 1.1 * chance(i + 3); if (gap(a, STAIRS) < .3 || gap(a, FALL.a) < .22) continue; paint.add(ball, (x, y) => (y > .55 ? 0x58b890 : ROCK[i % 3]), { at: spot(a, r, s * .2), turn: [0, i, 0], scale: [s * 1.2, s * .8, s] }); }
  const bunch = (a, r, s, n) => { const [x, y, z] = spot(a, r, -.05); for (let m = 0; m < 6; m++) { const turn = m / 5 * TAU, lean = m ? .45 : 0, h = s * (m ? .7 + .5 * chance(n * 7 + m) : 1.7), w = s * .17, tint = GEM[(n + (m > 3 ? 1 : 0)) % 6], up = [x + Math.sin(turn) * Math.sin(lean) * h, y + Math.cos(lean) * h, z + Math.cos(turn) * Math.sin(lean) * h]; bright.add(spike, tint, { at: [x, y, z], turn: [lean, turn, 0], scale: [w, h, w] }).add(tip, 0xfff0fa, { at: up, turn: [lean, turn, 0], scale: [w, w * 1.8, w] }); } };
  for (let i = 0; i < 26; i++) { const a = i * 2.39996 + 2.2, r = i < 9 ? 12.7 + .8 * chance(i) : 15 + 15 * ((i * .618 + .4) % 1); if (gap(a, STAIRS) > .32 && gap(a, FALL.a) > .25) bunch(a, r, .55 + (i < 9 ? .2 : 1) * chance(i + 8), i); }
  // Heaps of gold with jars, bowls and jewels in them.
  for (const [n, a] of [3.02, 2.28, 4.1, 5.35, .1, 1.62].entries()) {
    const [x, y, z] = spot(a, 13.3 + .5 * (n % 2)); bright.add(cone, GOLD[1], { at: [x, y - .05, z], turn: [0, n, 0], scale: [1.5, .9, 1.3] });
    for (let i = 0; i < 34; i++) { const b = i * 2.39996, d = 1.55 * Math.sqrt(chance(n * 50 + i)); bright.add(coin, GOLD[i % 3], { at: [x + Math.sin(b) * d, y + Math.max(.02, .88 * (1 - d / 1.45)), z + Math.cos(b) * d * .9], turn: [.5 * chance(i), b, .5 * (chance(i + 4) - .5)] }); }
    for (let i = 0; i < 7; i++) { const b = i * 2.39996 + n, d = .5 + .9 * chance(n * 9 + i); bright.add(ball, GEM[(i + n) % 6], { at: [x + Math.sin(b) * d, y + .12 + .7 * Math.max(0, 1 - d / 1.45), z + Math.cos(b) * d], turn: [0, i, 0], scale: [.13, .13, .13] }); }
    for (const [s, k] of [[-1, 1.1], [1, .8]]) bright.add(jar, n % 2 ? 0x3aa8b0 : 0xe8703c, { at: [x + s * 1.35 * Math.cos(a), y, z - s * 1.35 * Math.sin(a)], turn: [0, 0, s * .1], scale: [k, k, k] });
  }
  // The rock that carries the waterfall, and the rock round the door at the top of the stairs.
  const at = (a, r, side, up) => [Math.sin(a) * r + Math.cos(a) * side, up, Math.cos(a) * r - Math.sin(a) * side];
  for (const [side, up, s, n] of [[-1.9, .8, 1.7, 0], [1.9, .9, 1.6, 1], [-1.7, 3.2, 1.5, 2], [1.8, 3.1, 1.6, 0], [-1.2, 5.4, 1.4, 1], [1.3, 5.3, 1.4, 2], [0, 5.9, 1.5, 0], [0, 3, 1.9, 1]]) paint.add(ball, (x, y) => (y > .7 ? 0x58b890 : ROCK[n]), { at: at(FALL.a, FALL.r + 1.5, side, up), turn: [0, side + up, 0], scale: [s, s * .95, s] });
  for (const [side, up, s, n] of [[-3, 1.4, 2.3, 0], [3, 1.3, 2.3, 1], [-3, 4.6, 2, 2], [3, 4.5, 2.1, 0], [-1.6, 7, 2, 1], [1.7, 7.1, 2, 2], [0, 7.7, 2, 0], [0, 2, 2.3, 1], [0, 5, 2.3, 2]]) paint.add(ball, ROCK[n], { at: at(STAIRS, 13.3 + (side ? 2.7 : 5.4), side, up), turn: [0, side + up, 0], scale: [s, s, s] });
  // The stream from the fall to the pool, between pebbles.
  for (let i = 0; i < 7; i++) { const r = FALL.r - .2 - i * .62; paint.add(drum, 0x46bcdc, { at: at(FALL.a, r, .25 * Math.sin(i), -.03), scale: [.72, .07, .5] }); for (const s of [-1, 1]) paint.add(ball, 0xd8c0f0, { at: at(FALL.a, r, .25 * Math.sin(i) + s * .85, .05), turn: [0, i, 0], scale: [.2, .14, .24] }); }
  paint.mesh('Cave rocks', cave, { flatShading: true }); bright.mesh('Cave treasures', cave, { flatShading: true, emissive: 0x2c2030 });

  // More jewel trees, further and further away.
  const TREES = 24, EACH = 22, trunks = createInstances(THREE, cave, 'Far trunks', new THREE.CylinderGeometry(.1, .24, 1, 7).translate(0, .5, 0), lambert(THREE, 0xd8a040), TREES), gems = createInstances(THREE, cave, 'Far jewels', new THREE.OctahedronGeometry(1, 0), shine(0x8050a0, .35), TREES * EACH);
  for (let i = 0; i < TREES; i++) {
    const a = i * 2.39996 + 3, r = 15.2 + 15 * ((i * .618 + .1) % 1), s = 1 + .5 * chance(i), skip = gap(a, STAIRS) < .3 || gap(a, FALL.a) < .24, [x, y, z] = spot(a, r, skip ? -20 : -.1);
    trunks.put(i, [x, y, z], [s, 2.6 * s, s]);
    for (let n = 0; n < EACH; n++) { const v = 1 - 2 * (n + .5) / EACH, b = n * 2.39996 + i, flat = Math.sqrt(1 - v * v), shape = i % 3; gems.put(i * EACH + n, [x + Math.sin(b) * flat * 1.35 * s, y + (3 + v * [1.2, .8, 1.6][shape]) * s, z + Math.cos(b) * flat * 1.35 * s], [.27 * s, .4 * s, .27 * s], [0, n, 0]); gems.color(i * EACH + n, GEM[i % 6]); }
  }
  // The waterfall: sliding strands and drops that jump where it lands.
  const strands = 26, water = createInstances(THREE, cave, 'Cave waterfall', new THREE.BoxGeometry(.2, 1, .08), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8 }), strands + 14);
  for (let i = 0; i < strands + 14; i++) water.color(i, [0x8ae8f8, 0xc8f8ff, 0x5ac8f0][i % 3]);
  return time => {
    for (let i = 0; i < strands; i++) { const u = (time * .42 + chance(i)) % 1, side = (i / (strands - 1) - .5) * 1.5; water.put(i, at(FALL.a, FALL.r - .25 * Math.sin(u * 1.5), side, FALL.high * (1 - u * u * .94) - .2), [1, .7 + 1.1 * u, 1], [0, FALL.a, 0]); }
    for (let i = 0; i < 14; i++) { const u = (time * .8 + chance(i + 40)) % 1, b = i * 2.39996; water.put(strands + i, at(FALL.a, FALL.r - .5 + Math.cos(b) * .6 * u, Math.sin(b) * 1.1, .05 + 2.6 * u * (1 - u)), [.5, .1, .8], [0, b, 0]); }
  };
}
