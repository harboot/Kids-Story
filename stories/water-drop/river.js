import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, lerp } from './props.js';

// The land of scene 7, with the pool below the waterfall at the origin: a high valley where
// the river comes from its spring (far back, z = SPRING) to the edge of the cliff (z = EDGE),
// the waterfall, and the green ground round the pool.
export const EDGE = -12, TOP = 8, SPRING = -64, POOL = 9.2;
const FALL = .12, BANK = 3.3, pick = (list, n) => list[Math.floor(chance(n) * list.length)], clamp = v => Math.max(0, Math.min(1, v));
/** Middle of the river at z, and the height of its water. */
export const riverX = z => 2.6 * Math.sin((z - EDGE) * .13);
export const riverY = z => TOP + FALL * (EDGE - z);
/** The high valley at `side` metres beside the middle of the river. */
export const valleyAt = (side, z) => { const d = Math.abs(side), hills = smooth((d - 9) / 34) * (9 + 2.5 * Math.sin(z * .12 + side * .06)); return riverY(z) + lerp(-.8, .25, smooth((d - BANK + .3) / 1.4)) + hills + 9 * smooth((SPRING - 5 - z) / 26); };
const outX = z => 3 * Math.sin(z * .08);
/** The ground round the pool. */
export const lowAt = (x, z) => { const r = Math.hypot(x, z); return smooth((r - 18) / 40) * smooth((Math.abs(x - outX(z)) - 4) / 14 + (z < 0 ? .4 : 0)) * (6 + 1.6 * Math.sin(x * .12) + 1.4 * Math.cos(z * .15)); };

/** Colours each triangle by `color(x, y, z, n)`. */
export const painted = (THREE, geometry, color) => { const flat = geometry.toNonIndexed(), p = flat.attributes.position, colors = [], c = new THREE.Color(), mid = (axis, i) => (p[axis](i) + p[axis](i + 1) + p[axis](i + 2)) / 3; for (let i = 0; i < p.count; i += 3) { c.set(color(mid('getX', i), mid('getY', i), mid('getZ', i), i)); for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b); } flat.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); flat.computeVertexNormals(); return flat; };
/** A grid of `across` x `along` cells; at(u, v) gives [x, y, z] with u to the right and v towards us (or down). */
export function sheet(THREE, across, along, at) { const geometry = new THREE.PlaneGeometry(1, 1, across, along), p = geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(p.getX(i) + .5, .5 - p.getY(i))); geometry.computeVertexNormals(); return geometry; }

export function createRiverLand(THREE, scene) {
  const world = addGroup(THREE, scene, 'River valley'), paint = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), white = lambert(THREE, 0xffffff), solid = (geometry, name) => { const mesh = new THREE.Mesh(geometry, paint); mesh.name = name; world.add(mesh); };
  const spread = u => { const s = u * 2 - 1; return Math.sign(s) * 78 * Math.abs(s) ** 2; }, GRASS = [0x78bc54, 0x88cc60, 0x6cb04c, 0x98d46c], ROCK = [0x9c9488, 0xaca498, 0x8c8680, 0xb8ac98];
  solid(painted(THREE, sheet(THREE, 52, 40, (u, v) => { const side = spread(u), z = lerp(-108, EDGE, v); return [riverX(z) + side, valleyAt(side, z), z]; }), (x, y, z, i) => { const d = Math.abs(x - riverX(z)); return pick(d < 4.4 ? [0xd8c08c, 0xccb480] : d > 34 ? [0x5c9c58, 0x689e60] : GRASS, i); }), 'High valley');
  solid(painted(THREE, sheet(THREE, 52, 9, (u, v) => { const side = spread(u), top = valleyAt(side, EDGE), inner = v > 0 && v < 1 ? .75 * chance(Math.round(u * 52) * 11 + Math.round(v * 9)) : 0; return [side, lerp(top, -.6, v), EDGE + inner * (Math.abs(side) < 4 ? .4 : 1) + .3 * v]; }), (x, y, z, i) => (y > 7.4 && Math.abs(x) > 4 && chance(i) > .4 ? pick(GRASS, i) : pick(ROCK, i))), 'Cliff');
  const low = new THREE.RingGeometry(.01, 92, 56, 28).rotateX(-Math.PI / 2), at = low.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i); at.setY(i, z < EDGE ? -.4 : lowAt(x, z)); } solid(painted(THREE, low, (x, y, z, i) => pick(Math.hypot(x, z) < 11 ? [0xe0c890, 0xd4bc84, 0xe8d4a0] : GRASS, i)), 'Low ground');
  // Water: the river, the waterfall, the pool and the river that leaves it.
  const wet = new THREE.MeshPhongMaterial({ color: 0x4cb0e0, emissive: 0x08283c, specular: 0xe0f6ff, shininess: 80 }), water = (geometry, name) => { const mesh = new THREE.Mesh(geometry, wet); mesh.name = name; world.add(mesh); };
  water(sheet(THREE, 6, 60, (u, v) => { const z = lerp(SPRING - 3, EDGE + .3, v), half = BANK + .5 - 1.4 * smooth((SPRING + 2 - z) / 5); return [riverX(z) + (u * 2 - 1) * half, riverY(z), z]; }), 'River');
  const drop = [[EDGE + .3, TOP - .04], [EDGE + .9, TOP - .5], [EDGE + 1.25, TOP - 1.8], [EDGE + 1.45, 4], [EDGE + 1.5, 0]], along = v => { const u = clamp(v) * (drop.length - 1), i = Math.min(drop.length - 2, Math.floor(u)); return [lerp(drop[i][0], drop[i + 1][0], u - i), lerp(drop[i][1], drop[i + 1][1], u - i)]; };
  water(sheet(THREE, 8, 12, (u, v) => { const [z, y] = along(v); return [(u * 2 - 1) * (BANK + .1), y, z + .22 * Math.sin(u * 14)]; }), 'Falling water');
  const edge = new THREE.Shape(); for (let i = 0; i <= 52; i++) { const a = i / 52 * TAU, r = POOL + .4 * Math.sin(a * 4) + .25 * Math.sin(a * 7 + 1); edge[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 1.12); } const pool = new THREE.ShapeGeometry(edge).rotateX(-Math.PI / 2).translate(0, .02, 0); water(pool, 'Pool');
  water(sheet(THREE, 2, 30, (u, v) => { const z = lerp(8, 88, v); return [outX(z) + (u * 2 - 1) * 2.8, .015 + lowAt(outX(z), z), z]; }), 'Leaving river');
  // Trees, stones and flowers on both levels.
  const spots = [], place = (count, seed, build) => { for (let i = 0, n = 0; n < count; i++) { const spot = build(chance(i + seed), chance(i + seed + 400), i); if (spot) { spots.push(spot); n++; } } };
  place(90, 1, (a, b) => { const z = lerp(-100, EDGE - 3, a), side = (b > .5 ? 1 : -1) * (8.6 + 34 * Math.abs(b * 2 - 1) ** 1.3); return z < SPRING - 8 || Math.abs(side) > 8.5 ? [riverX(z) + side, valleyAt(side, z), z] : null; }); place(60, 77, (a, b) => { const turn = a * TAU, r = 19 + 34 * b, x = Math.sin(turn) * r, z = Math.cos(turn) * r; return z > EDGE + 4 && Math.abs(x - outX(z)) > 6 ? [x, lowAt(x, z), z] : null; });
  const trunks = createInstances(THREE, world, 'River tree trunks', new THREE.CylinderGeometry(.22, .32, 1.6, 6).translate(0, .8, 0), lambert(THREE, 0x8a6040), spots.length), firs = createInstances(THREE, world, 'River firs', new THREE.ConeGeometry(1.4, 3, 7).translate(0, 2.8, 0), white, spots.length), tops = createInstances(THREE, world, 'River fir tops', new THREE.ConeGeometry(1, 2.2, 7).translate(0, 4.4, 0), white, spots.length);
  spots.forEach((spot, i) => { const s = .9 + .9 * chance(i + 9), at = [spot[0], spot[1] - .15, spot[2]]; trunks.put(i, at, s); for (const one of [firs, tops]) { one.put(i, at, s, [0, i, 0]); one.color(i, pick([0x348a54, 0x44a05c, 0x2c7a4c, 0x6cb858], i + 2)); } });
  const stones = createInstances(THREE, world, 'River stones', new THREE.DodecahedronGeometry(.6, 0), white, 110); for (let i = 0; i < 110; i++) { const s = .5 + .9 * chance(i + 3); if (i < 74) { const z = lerp(SPRING, EDGE - 1, i / 74), side = (i % 2 ? 1 : -1) * (3.9 + 1.2 * chance(i)); stones.put(i, [riverX(z) + side, valleyAt(side, z), z], [s, s * .7, s], [0, i, 0]); } else { const a = i * 2.39996, r = 9.9 + 7 * chance(i), x = Math.sin(a) * r, z = Math.max(EDGE + 1.4, Math.cos(a) * r); stones.put(i, [x, 0, z], [s * .7, s * .45, s * .7], [0, i, 0]); } stones.color(i, pick([0xa4a8b0, 0xb8b4ac, 0x90969e], i)); }
  const heads = createInstances(THREE, world, 'River flowers', new THREE.IcosahedronGeometry(.17, 0).scale(1, .6, 1).translate(0, .35, 0), white, 130); for (let i = 0; i < 130; i++) { if (i < 80) { const z = lerp(-66, EDGE - 1, chance(i)), side = (i % 2 ? 1 : -1) * (5 + 6 * chance(i + 40)); heads.put(i, [riverX(z) + side, valleyAt(side, z), z]); } else { const a = i * 2.39996, r = 12 + 9 * chance(i); heads.put(i, [Math.sin(a) * r, 0, Math.max(EDGE + 2, Math.cos(a) * r)]); } heads.color(i, pick([0xffffff, 0xffd84a, 0xff8fb8, 0xb48cf0], i + 5)); }
  // The spring between its rocks, and a log across the river to hop over.
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * .42, s = 1 + .8 * chance(i + 60), rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), lambert(THREE, pick([0x949ca8, 0xa8a8a4, 0x848c98], i))); rock.position.set(riverX(SPRING) + Math.sin(a) * 4.3, riverY(SPRING) + .3 * s, SPRING + .6 + Math.cos(a) * 4); rock.scale.set(s, s * (i === 4 ? 1.8 : 1.1), s); rock.rotation.y = i; world.add(rock); }
  const log = new THREE.Mesh(new THREE.CylinderGeometry(.42, .48, 11, 10).rotateZ(Math.PI / 2), lambert(THREE, 0x9a6c44)); log.name = 'Log'; log.position.set(riverX(LOG), riverY(LOG) + .15, LOG); log.rotation.y = .12; world.add(log);
  return world;
}
/** Where the log lies. */
export const LOG = -40;

/** What moves in the water: foam on the river and in the waterfall, mist and rings on the pool. `roar` 0..1 makes the waterfall wild. */
export function createFlow(THREE, world) {
  const plain = extra => new THREE.MeshBasicMaterial({ color: 0xf0fbff, ...extra }), foam = createInstances(THREE, world, 'River foam', new THREE.IcosahedronGeometry(1, 0).scale(.13, .03, .7), plain(), 90), falls = createInstances(THREE, world, 'Falling foam', new THREE.IcosahedronGeometry(1, 0).scale(.1, .6, .06), plain(), 80), mist = createInstances(THREE, world, 'Mist', new THREE.IcosahedronGeometry(.6, 1), plain({ transparent: true, opacity: .4, depthWrite: false }), 26), rings = createInstances(THREE, world, 'Pool rings', new THREE.RingGeometry(.92, 1, 48).rotateX(-Math.PI / 2), plain({ transparent: true, opacity: .55, depthWrite: false }), 5), bubbles = createInstances(THREE, world, 'Spring bubbles', new THREE.IcosahedronGeometry(.16, 1), plain({ transparent: true, opacity: .75 }), 24);
  let time = 0, run = 0;
  const flow = { roar: 0,
    update(dt) {
      time += dt; run += dt * (1 + 1.2 * flow.roar);
      for (let i = 0; i < 90; i++) { const u = (time * .13 + chance(i)) % 1, z = lerp(SPRING - 1, EDGE + .2, u); foam.put(i, [riverX(z) + (chance(i + 20) - .5) * 5.6, riverY(z) + .05, z], Math.min(1, 12 * Math.sin(Math.PI * u)) * (.6 + .8 * chance(i + 2)) + .0001, [-.12, Math.atan(.338 * Math.cos((z - EDGE) * .13)), 0]); }
      for (let i = 0; i < 80; i++) { const u = (run * (.75 + .3 * chance(i)) + chance(i + 5)) % 1, y = TOP * (1 - u * u); falls.put(i, [(chance(i + 30) - .5) * 6.2, y, EDGE + 1 + .75 * Math.sqrt(u) + .2 * chance(i + 9)], (.7 + .7 * chance(i)) * Math.min(1, 6 * u + .2)); }
      for (let i = 0; i < 26; i++) { const u = (run * .3 + chance(i + 3)) % 1; mist.put(i, [(chance(i) - .5) * 7.4 * (1 + .3 * u), .1 + 1.9 * u * (.6 + chance(i + 1)) * (1 + flow.roar), EDGE + 1.9 + 1.1 * u], Math.sin(Math.PI * u) * (.7 + .7 * chance(i + 8)) * (1 + .5 * flow.roar) + .0001); }
      for (let i = 0; i < 5; i++) { const u = (time * .16 + i / 5) % 1; rings.put(i, [0, .04 + i * .002, -4.5 + 4 * u], [.6 + 6 * u, 1, .4 + 4.2 * u].map(v => v * (u > .97 ? .0001 : 1))); }
      for (let i = 0; i < 24; i++) { const u = (time * .8 + chance(i)) % 1, a = i * 2.39996, r = 2.2 * Math.sqrt(chance(i + 6)); bubbles.put(i, [riverX(SPRING) + Math.sin(a) * r, riverY(SPRING) + .9 * u * (1 - u) * 2, SPRING + Math.cos(a) * r], Math.sin(Math.PI * u) * (.6 + chance(i + 4)) + .0001); }
    },
    reset() { time = run = flow.roar = 0; } };
  return flow;
}
