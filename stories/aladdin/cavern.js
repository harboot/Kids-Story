import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createPainter } from '../../core/painter.js';
import { shapesOf } from './bazaar.js';
import { CAVE, addCaveLand, caveHeight } from './cavern-land.js';
import { TAU, arc, chance, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The cave behind the stone door (scenes 3 and 4): a high hall of violet rock with five jewel
// trees, each with its own shape, and small wonders between them. All of it stands outside
// the ring where the camera turns, except the low stand of the lamp.
export const CAVERN = Object.freeze({
  stand: Object.freeze([-1.35, -.55]), standTop: .98, wall: CAVE.wall, high: CAVE.high,
  ruby: Object.freeze([-6, -8]), sapphire: Object.freeze([0, -10.4]), emerald: Object.freeze([6, -8]), amber: Object.freeze([-9.8, -3.2]), pearl: Object.freeze([9.8, -3.2]),
  chest: Object.freeze([-2.9, -8]), geode: Object.freeze([2.9, -8]), pool: Object.freeze([-9.6, 2.4]), mushrooms: Object.freeze([9.6, 2.2]), organ: Object.freeze([-7.4, 7.4]), bats: Object.freeze([-2.9, 11.4]), entrance: Object.freeze([9.4, 9.4]),
});
/** The cave turned round its middle by `angle`, so another side of it lies behind Aladdin; `moved` gives some things a new place. */
export const turnCavern = (angle, moved = {}) => Object.freeze({ ...Object.fromEntries(Object.entries(CAVERN).map(([id, p]) => [id, Array.isArray(p) ? Object.freeze([p[0] * Math.cos(angle) + p[1] * Math.sin(angle), p[1] * Math.cos(angle) - p[0] * Math.sin(angle)]) : p])), ...moved });
const near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
/** The height the camera must clear. */
export const groundOf = (C, without = []) => (x, z) => (Math.hypot(x, z) > 16.6 ? 14 : Math.hypot(x, z) > CAVE.garden ? 7 : ['ruby', 'sapphire', 'emerald', 'amber', 'pearl'].some(id => !without.includes(`${id}-tree`) && near(x, z, C[id], 2.1)) ? 5.2 : near(x, z, C.bats, 1.9) || near(x, z, C.entrance, 2.4) ? 4 : near(x, z, C.organ, 1.5) ? 2.8 : near(x, z, C.mushrooms, 1.4) ? 1.9 : near(x, z, C.pool, 1.8) || near(x, z, C.chest, 1.1) || near(x, z, C.geode, 1.2) ? 1.5 : !without.includes('lamp-stand') && near(x, z, C.stand, .5) ? 1.6 : .2);
export const cavernGround = groundOf(CAVERN);

/** The rock hall: one closed shell seen from inside, lighter round the opening in its roof, and a floor in soft violet. */
function buildHall(THREE, cave, kit) {
  const sheet = (rows, sides, at, paint, side, name) => {
    const points = [], colors = [], tint = new THREE.Color(), add = three => { const mid = [0, 1, 2].map(n => (three[0][n] + three[1][n] + three[2][n]) / 3); paint(tint, mid); for (const p of three) { points.push(...p); colors.push(tint.r, tint.g, tint.b); } };
    for (let i = 0; i < rows; i++) for (let j = 0; j < sides; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, (j + 1) % sides), d = at(i, (j + 1) % sides); add([a, b, c]); add([a, c, d]); }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
    const one = new THREE.Mesh(geometry, lambert(THREE, 0xffffff, { vertexColors: true, side })); one.name = name; cave.add(one);
  };
  const deep = new THREE.Color(0x4a3a94), violet = new THREE.Color(0x8260c4), rose = new THREE.Color(0xd890c8), sand = new THREE.Color(0xa98ad0), dusk = new THREE.Color(0x7c60b0);
  sheet(16, 64, (i, j) => { const e = i / 16 * Math.PI / 2, a = j / 64 * TAU, rough = 1 + (.14 * (chance(i * 64 + j) - .5) + .06 * Math.sin(a * 5 + i)) * Math.cos(e), r = CAVERN.wall * Math.cos(e) * rough; return [Math.sin(a) * r, -.3 + CAVERN.high * Math.sin(e) * (1 + .06 * (rough - 1)), Math.cos(a) * r]; },
    (tint, [x, y, z]) => tint.copy(deep).lerp(violet, Math.min(1, y / 13)).lerp(rose, Math.max(0, 1 - Math.hypot(x, z) / 15) * .8).multiplyScalar(.9 + .2 * chance(Math.round(x * 5 + z * 3 + y * 7))), THREE.DoubleSide, 'Cave walls');
  sheet(46, 96, (i, j) => { const r = i * .784, a = j / 96 * TAU; return [Math.sin(a) * r, -.02 + caveHeight(a, r), Math.cos(a) * r]; },
    (tint, [x, , z]) => tint.copy(dusk).lerp(sand, Math.max(0, 1 - Math.hypot(x, z) / 24)).multiplyScalar(.9 + .16 * chance(Math.round(x * 9 + z * 17))), THREE.DoubleSide, 'Cave floor');
  // Stone teeth from the roof and from the floor along the walls.
  const teeth = 120, spikes = createInstances(THREE, cave, 'Stone teeth', new THREE.ConeGeometry(1, 1, 7).translate(0, .5, 0), kit.matte(0xffffff), teeth);
  for (let i = 0; i < teeth; i++) { const up = i % 3 === 0, a = i * 2.4, r = up ? 14.5 + 15 * chance(i) : 5 + 25 * chance(i), top = CAVERN.high * Math.sqrt(Math.max(0, 1 - (r / CAVERN.wall) ** 2)), h = up ? 1 + 2 * chance(i + 5) : 1.6 + 3.4 * chance(i + 5); if (up && Math.abs(Math.atan2(Math.sin(a - .785), Math.cos(a - .785))) < .3) { spikes.put(i, [0, -9, 0], .001); continue; } spikes.put(i, [Math.sin(a) * r, up ? caveHeight(a, r) - .1 : top + .8, Math.cos(a) * r], [.3 + .2 * h * .6, up ? h : -h, .3 + .2 * h * .6], [0, i, 0]); spikes.color(i, [0x7a5cc0, 0x9a78d0, 0x5e48a8][i % 3]); }
  // Round stepping stones with a golden rim, from the stairs to the lamp.
  const stones = 9, rims = createInstances(THREE, cave, 'Golden rims', new THREE.CylinderGeometry(.5, .54, .05, 14), kit.matte(0xffc93c), stones), tops = createInstances(THREE, cave, 'Stepping stones', new THREE.CylinderGeometry(.42, .42, .05, 14), kit.matte(0xe8d4f4), stones);
  for (let i = 0; i < stones; i++) { const u = i / (stones - 1), x = 7.6 * u ** 1.1 + .25 * Math.sin(i * 2), z = 7.5 * u + .1, s = .9 + .15 * chance(i); rims.put(i, [x, .012, z], [s, 1, s]); tops.put(i, [x, .03, z], [s, 1, s]); }
  const worms = 130, glow = createInstances(THREE, cave, 'Glow worms', new THREE.IcosahedronGeometry(.075, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), worms), spots = Array.from({ length: worms }, (_, i) => { const e = .35 + 1.05 * chance(i), a = i * 2.4; return [Math.sin(a) * CAVERN.wall * .87 * Math.cos(e), CAVERN.high * .87 * Math.sin(e), Math.cos(a) * CAVERN.wall * .87 * Math.cos(e)]; });
  for (let i = 0; i < worms; i++) glow.color(i, [0x9af8e0, 0xfff0a0, 0xffb8e8][i % 3]);
  const motes = 34, dust = createInstances(THREE, cave, 'Floating lights', new THREE.IcosahedronGeometry(.045, 0), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), motes);
  const flow = addCaveLand(THREE, cave, { shine: (color, amount) => lambert(THREE, 0xffffff, { emissive: color, emissiveIntensity: amount }) });
  return time => {
    flow(time);
    spots.forEach((p, i) => glow.put(i, p, .7 + .5 * Math.sin(time * (.8 + chance(i)) + i * 2)));
    for (let i = 0; i < motes; i++) { const a = i * 2.4 + time * .05, r = 3 + 8 * chance(i); dust.put(i, [Math.sin(a) * r, 1 + 3.4 * chance(i + 7) + .4 * Math.sin(time * .5 + i), Math.cos(a) * r], .7 + .5 * Math.sin(time * 1.4 + i)); }
  };
}

/** Where every jewel of a tree hangs, `k` (0..1) being its tap reaction. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const TREES = {
  ruby: { name: 'Ruby tree', tints: [0xff3a5c, 0xff6a80, 0xe0204a], glow: 0xff2048, many: 74, top: 2.4, size: .31, // a round crown that takes a deep breath
    at(i, k, t, phase) { const y = 1 - 2 * (i + .5) / 74, a = i * GOLDEN, r = 1.32 * (1 + .3 * k * Math.sin(phase * .5 - y * 1.4) ** 2), flat = Math.sqrt(1 - y * y); return [Math.sin(a) * flat * r, 3.1 + y * r * .95, Math.cos(a) * flat * r]; } },
  sapphire: { name: 'Sapphire willow', tints: [0x3a8aff, 0x6ac0ff, 0x4a5af0], glow: 0x2060ff, many: 112, top: 4.5, size: .23, // hanging strings that wave
    at(i, k, t, phase) { const s = i % 16, n = Math.floor(i / 16), a = s / 16 * TAU, u = n / 6, sway = (.05 * Math.sin(t * 1.1 + s) + .42 * k * Math.sin(phase * .5 - n * .5 + s * .8)) * u, r = 1.6 * Math.min(1, .35 + u * 2.4) + sway; return [Math.sin(a) * r, 4.6 + .25 * Math.sin(Math.min(1, u * 2.4) * Math.PI) - 3 * u ** 1.3 * (.8 + .2 * (s % 2)), Math.cos(a) * r]; } },
  emerald: { name: 'Emerald tree', tints: [0x2ac878, 0x7af0a0, 0x18a868], glow: 0x10c060, many: 84, top: 4.1, size: .28, // a pointed tree whose rings turn against each other
    at(i, k, t, phase) { let ring = 0, first = 0, count = 21; while (i >= first + count) { first += count; count -= 3; ring++; } const a = (i - first) / count * TAU + ring * .3 + .9 * k * (ring % 2 ? 1 : -1) * Math.sin(phase * .3), r = 1.6 * (1 - ring / 7.6); return [Math.sin(a) * r, 1.35 + ring * .5, Math.cos(a) * r]; } },
  amber: { name: 'Amber tree', tints: [0xffb02e, 0xffd45a, 0xff8a2c], glow: 0xff9010, many: 80, top: 3.3, size: .29, // a parasol that opens and folds
    at(i, k, t, phase) { const u = Math.sqrt((i + .5) / 80), a = i * GOLDEN, fold = .5 * k * (1 - Math.cos(phase * .5)) / 2, r = 1.85 * u * (1 - fold); return [Math.sin(a) * r, 4 - (.75 + 2 * fold) * u * u + .04 * Math.sin(t + i), Math.cos(a) * r]; } },
  pearl: { name: 'Pearl tree', tints: [0xfff4f0, 0xffd4e8, 0xd8f0ff], glow: 0xffb0d8, many: 66, top: 4.3, size: .26, round: true, // two rows of pearls that wind round the trunk and roll
    at(i, k, t, phase, roll) { const u = (Math.floor(i / 2) / 33 + roll) % 1, a = u * TAU * 2.6 + (i % 2) * Math.PI, r = .35 + 1.25 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** .8; return [Math.sin(a) * r, 1.05 + 3.4 * u, Math.cos(a) * r, Math.min(1, 9 * u, 9 * (1 - u))]; } },
};
export const TREE_ORDER = Object.freeze(['amber', 'ruby', 'sapphire', 'emerald', 'pearl']);

/** A twisted golden trunk with roots that grip the floor and a ring of little jewels round them. */
function goldenTrunk(THREE, object, top, n) {
  const paint = createPainter(THREE), part = new THREE.CylinderGeometry(.86, 1, 1, 8).translate(0, .5, 0), root = new THREE.ConeGeometry(1, 1, 6).translate(0, .5, 0), ball = new THREE.IcosahedronGeometry(1, 0), steps = 9, GOLD = [0xe8b040, 0xf4c456, 0xd89c34];
  const bend = u => [.13 * Math.sin(u * 5 + n) * u * (1 - u) * 3, .11 * Math.cos(u * 6 + n * 2) * u * (1 - u) * 3];
  for (let i = 0; i < steps; i++) { const u = i / steps, v = (i + 1) / steps, [x, z] = bend(u), [x2, z2] = bend(v), h = top / steps, w = .26 * (1 - .62 * u) + .05 * (i === 0 ? 1 : 0); paint.add(part, GOLD[i % 3], { at: [x, u * top, z], turn: [Math.atan2(z2 - z, h), i * .4, -Math.atan2(x2 - x, h)], scale: [w, h * 1.08, w] }); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + n; paint.add(root, GOLD[i % 3], { at: [0, .2, 0], turn: [1.72, a, 0], scale: [.12, .75 + .3 * chance(i + n), .1] }); paint.add(ball, TREES[TREE_ORDER[n]].tints[i % 3], { at: [Math.sin(a + .4) * .8, .07, Math.cos(a + .4) * .8], scale: [.1, .09, .1] }); }
  paint.mesh('Golden trunk', object, { flatShading: true, emissive: 0x2a1800 });
}

/**
 * The cave. `lights` holds how brightly each tree shines (0..1, in TREE_ORDER) and `beam` the
 * light on the stand; the scene sets both. `layout` and `turn` come from turnCavern,
 * `without` lists the ids of things to leave out, and with `closing` a stone slab falls over
 * the way out: `door` 0 (up) .. 1 (shut), and it can be tapped.
 */
export function createCavern(THREE, scene, kit, { sound = () => {}, layout: C = CAVERN, turn = 0, without = [], closing = false } = {}) {
  const own = shapesOf(THREE, kit), cave = addGroup(THREE, scene, 'Cave'), live = buildHall(THREE, cave, kit), set = createPropSet(THREE, scene, sound), { mesh, matte } = kit, gold = 0xe8b040, lights = TREE_ORDER.map(() => 0), here = id => !without.includes(id), prop = (id, name, at, yaw, ...rest) => { if (here(id)) set.prop(id, name, at, yaw + turn, ...rest); };
  cave.rotation.y = turn;
  const shine = (color, amount) => lambert(THREE, 0xffffff, { emissive: color, emissiveIntensity: amount });

  TREE_ORDER.forEach((id, n) => { const tree = TREES[id];
    prop(`${id}-tree`, tree.name, C[id], 0, { y: 2.9, radius: 1.8 }, id, object => {
      goldenTrunk(THREE, object, tree.top, n);
      const twigs = createInstances(THREE, object, 'Golden twigs', new THREE.CylinderGeometry(.03, .06, 1, 6).translate(0, .5, 0), matte(gold), 10); for (let i = 0; i < 10; i++) twigs.put(i, [0, tree.top * (.55 + .045 * i), 0], [1, 1.15 - .06 * i, 1], [.95, i * 2.4, 0]);
      const material = shine(tree.glow, .15), gems = createInstances(THREE, object, 'Jewels', tree.round ? new THREE.SphereGeometry(.62, 9, 7) : new THREE.OctahedronGeometry(1, 0), material, tree.many); for (let i = 0; i < tree.many; i++) gems.color(i, tree.tints[i % 3]);
      let roll = 0;
      return (k, t, phase, dt) => { roll = phase ? roll + dt * .28 * k : 0; material.emissiveIntensity = .1 + .5 * Math.max(lights[n], k); for (let i = 0; i < tree.many; i++) { const [x, y, z, fade = 1] = tree.at(i, k, t, phase, roll), s = tree.size * (1 + .1 * Math.sin(t * 2.2 + i * 1.9)) * Math.max(.001, fade); gems.put(i, [x, y, z], [s * .8, s * (tree.round ? .8 : 1.25), s * .8], [0, i, 0]); } };
    }, { duration: 3 });
  });

  prop('treasure-chest', 'Treasure chest', C.chest, .3, { y: .6, radius: 1 }, 'chest', object => { // it opens, and coins jump in and out
    const [part, ball] = own(object); part(0x9a4a34, 0, .36, 0, 1.4, .68, .9); for (const x of [-.62, 0, .62]) part(gold, x, .36, 0, .1, .72, .94); for (let i = 0; i < 12; i++) ball([0xffd84a, 0xff5a7a, 0x5ad0f0][i % 3], -.5 + i % 4 * .33, .7, -.26 + Math.floor(i / 4) * .26, .17, .13, .16);
    const lid = addGroup(THREE, object, 'Chest lid', 0, .72, -.45), [slab] = own(lid); slab(0xb0583c, 0, .13, .45, 1.44, .24, .94); for (const x of [-.62, 0, .62]) slab(gold, x, .14, .45, .1, .27, .98); slab(0xffe07a, 0, .02, .95, .22, .24, .06);
    const many = 22, coins = createInstances(THREE, object, 'Chest coins', new THREE.CylinderGeometry(.09, .09, .025, 10).rotateX(Math.PI / 2), shine(0xffa820, .3), many); for (let i = 0; i < many; i++) coins.color(i, 0xffd84a);
    return (k, t, phase) => { lid.rotation.x = -.3 - 1.3 * k; for (let i = 0; i < many; i++) { const u = (phase * .1 + chance(i)) % 1, a = i * 2.4; coins.put(i, [Math.sin(a) * .75 * u, .7 + arc(u, 1.5 + .7 * chance(i + 3)), .1 + Math.cos(a) * .5 * u], Math.max(.0001, k * Math.min(1, 8 * u * (1 - u))), [0, phase + i, 0]); } };
  });
  prop('geode', 'Geode', C.geode, -.3, { y: .7, radius: 1.1 }, 'geode', object => { // a plain stone with crystals inside
    const shell = new THREE.SphereGeometry(.85, 12, 6, 0, TAU, 0, Math.PI / 2), halves = [-1, 1].map(s => { const half = addGroup(THREE, object, 'Geode half', s * .1, .12, 0), inside = lambert(THREE, 0xb07af0, { emissive: 0x7a30e0, emissiveIntensity: .35 }); mesh(shell, matte(0x8a7a98), 0, 0, 0, 1, 1, 1, half).rotation.z = -s * Math.PI / 2; mesh(new THREE.CircleGeometry(.84, 16).rotateY(-s * Math.PI / 2), matte(0xf4e4ff), 0, 0, 0, 1, 1, 1, half); mesh(new THREE.CircleGeometry(.66, 16).rotateY(-s * Math.PI / 2), inside, -s * .015, 0, 0, 1, 1, 1, half); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .18 * Math.sqrt(i); mesh(new THREE.ConeGeometry(.09, .3 + .16 * chance(i), 6).rotateZ(s * Math.PI / 2), inside, -s * .12, Math.sin(a) * r, Math.cos(a) * r, 1, 1, 1, half); } return { half, s, inside }; });
    return (k, t, phase) => { for (const { half, s, inside } of halves) { const wide = .32 + .68 * k; half.position.set(s * (.22 + .5 * wide), .55 + .06 * k * Math.sin(phase * .6), 0); half.rotation.set(0, -s * wide * 1.15, 0); inside.emissiveIntensity = .35 + .6 * k * Math.sin(phase * .5) ** 2; } };
  });
  prop('crystal-pool', 'Crystal pool', C.pool, 0, { y: .7, radius: 1.7 }, 'fish', object => { // glowing fish that jump in turn
    const [, ball, pipe] = own(object); pipe(0xd8c0f0, 0, 0, 0, 1.75, 1.85, .16, 20); pipe(0x3ab8d8, 0, .05, 0, 1.5, 1.5, .1, 20); pipe(0x8af0f0, .15, .07, .1, 1, 1, .1, 18); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ball([0xff9ad0, 0xb0a0ff, 0x9af0d8][i % 3], Math.sin(a) * 1.72, .15, Math.cos(a) * 1.72, .2, .16 + .14 * chance(i), .18); }
    const fishes = [0xffa83c, 0xff6aa0, 0xfff07a].map((tint, i) => { const fish = addGroup(THREE, object, 'Glowing fish', (i - 1) * .8, 0, 0), skin = lambert(THREE, tint, { emissive: tint, emissiveIntensity: .35 }); mesh(kit.round, skin, 0, 0, 0, .15, .19, .32, fish); mesh(new THREE.ConeGeometry(.17, .26, 4).rotateX(Math.PI / 2), skin, 0, 0, -.38, .35, 1, 1, fish); mesh(new THREE.ConeGeometry(.1, .2, 4), skin, 0, .22, -.03, .3, 1, 1, fish); for (const s of [-1, 1]) { mesh(kit.round, matte(0xffffff), s * .11, .05, .2, .05, .055, .05, fish); mesh(kit.round, matte(0x201830), s * .145, .055, .22, .026, .03, .026, fish); } return fish; });
    return (k, t, phase) => fishes.forEach((fish, i) => { const a = phase * .5 + i * 2.1, up = Math.sin(a), lazy = t * .5 + i * 2.1; fish.position.set((i - 1) * .75, .12 + .03 * Math.sin(t + i) + k * Math.max(0, 1.5 * up), (.45 * Math.sin(lazy)) * (1 - k) - .6 * k * Math.cos(a)); fish.rotation.set(-.8 * k * Math.cos(a), .5 * Math.cos(lazy) * (1 - k), 0); });
  });
  prop('glow-mushrooms', 'Glowing mushrooms', C.mushrooms, 0, { y: .8, radius: 1.3 }, 'mushrooms', object => {
    const spots = [[0, 0, 1.5], [.75, .3, 1], [-.75, .25, 1.1], [.3, .85, .7], [-.4, .9, .6], [.6, -.6, 1.2], [-.6, -.65, .9]], n = spots.length, stems = createInstances(THREE, object, 'Mushroom stems', new THREE.CylinderGeometry(.1, .15, 1, 9).translate(0, .5, 0), matte(0xfff0e4), n), material = shine(0x20b8a0, .4), caps = createInstances(THREE, object, 'Mushroom caps', new THREE.SphereGeometry(.45, 14, 6, 0, TAU, 0, Math.PI / 2), material, n), dots = createInstances(THREE, object, 'Mushroom dots', new THREE.IcosahedronGeometry(.06, 0), new THREE.MeshBasicMaterial({ color: 0xfffbd0 }), n * 5); for (let i = 0; i < n; i++) caps.color(i, [0x3ad8c0, 0x6a9af8, 0xf07ad0][i % 3]);
    return (k, t, phase) => { material.emissiveIntensity = .35 + .1 * Math.sin(t * 1.2) + .4 * k; spots.forEach(([x, z, h], i) => { const tall = h * (1 + .02 * Math.sin(t * 1.4 + i) + .28 * k * Math.sin(phase * .75 + i * 1.3)), wide = (.55 + .45 * h) * (2 - tall / h); stems.put(i, [x, 0, z], [wide, tall, wide]); caps.put(i, [x, tall - .03, z], [wide, wide * .85, wide]); for (let m = 0; m < 5; m++) { const a = m * 1.257 + i, e = m ? .75 : 1.4; dots.put(i * 5 + m, [x + Math.sin(a) * .45 * wide * Math.cos(e), tall - .03 + .39 * wide * Math.sin(e), z + Math.cos(a) * .45 * wide * Math.cos(e)], wide); } }); };
  });
  prop('crystal-organ', 'Crystal organ', C.organ, 2.36, { y: 1.1, radius: 1.4 }, 'organ', object => { // eight crystals that ring one after another
    const [part] = own(object); part(0x7a5cc0, 0, .1, 0, 2.9, .2, .9); const n = 8, pipes = createInstances(THREE, object, 'Organ crystals', new THREE.CylinderGeometry(.13, .16, 1, 6).translate(0, .5, 0), shine(0x4060ff, .2), n), tips = createInstances(THREE, object, 'Organ tips', new THREE.ConeGeometry(.13, .28, 6).translate(0, .14, 0), shine(0x4060ff, .3), n); for (let i = 0; i < n; i++) for (const one of [pipes, tips]) one.color(i, [0xff6a7a, 0xffa04a, 0xffe05a, 0x7ae08a, 0x5ad0f0, 0x7a9aff, 0xb88aff, 0xff9ae0][i]);
    return (k, t, phase) => { for (let i = 0; i < n; i++) { const hop = k * Math.max(0, Math.sin(phase * .55 - i * .7)) ** 3, x = (i - 3.5) * .35, h = .9 + i * .17 + .3 * hop, w = 1 + .15 * hop; pipes.put(i, [x, .2, 0], [w, h, w]); tips.put(i, [x, .2 + h, 0], w); } };
  });
  prop('bats', 'Sleepy bats', C.bats, 2.89, { y: 2.2, radius: 1.5 }, 'bats', object => { // four little bats that hang from a stone arch
    const [part, ball] = own(object); for (const s of [-1, 1]) { part(0x7a5cc0, s * 1.6, 1.6, 0, .5, 3.2, .55); ball(0x9a78d0, s * 1.6, .2, 0, .55, .4, .5); } part(0x8a6acc, 0, 3.3, 0, 3.9, .45, .6);
    const bats = [0x6a4a9a, 0x8a5a7a, 0x5a5aa8, 0x7a4a8a].map((tint, i) => { const bat = addGroup(THREE, object, 'Bat', -.99 + i * .66, 3.08, 0), [, dot, tube] = own(bat); tube(0x3a2a50, -.05, -.07, 0, .015, .015, .14, 5); tube(0x3a2a50, .05, -.07, 0, .015, .015, .14, 5); dot(tint, 0, -.35, 0, .16, .24, .14); dot(tint, 0, -.68, .02, .17, .16, .15); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.07, .18, 5).rotateX(Math.PI), matte(tint), s * .11, -.87, 0, 1, 1, .6, bat); dot(0xffffff, s * .065, -.7, .15, .045, .05, .03); dot(0x201830, s * .062, -.705, .175, .024, .028, .016); } dot(0xffb0c0, 0, -.63, .17, .025, .02, .02);
      const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bat, 'Bat wing', s * .13, -.3, .02); mesh(new THREE.CircleGeometry(.36, 5, 0, Math.PI), lambert(THREE, 0x4a3470, { side: THREE.DoubleSide }), s * .02, .1, 0, 1, 1, 1, wing).rotation.z = -s * Math.PI / 2; return { wing, s }; }); return { bat, wings }; });
    return (k, t, phase) => bats.forEach(({ bat, wings }, i) => { bat.rotation.z = .05 * Math.sin(t * .9 + i * 1.4) + .28 * k * Math.sin(phase * .45 + i * .5); for (const { wing, s } of wings) wing.rotation.y = s * (1.25 * (1 - k) + .45 * k * Math.sin(phase * .9 + i)); });
  });
  const standLight = shine(0xffb020, .3);
  prop('lamp-stand', 'Lamp stand', C.stand, 0, { y: .5, radius: .55 }, 'stand', object => { // a low pillar with a cushion
    const [, ball, pipe] = own(object); pipe(0xc8a8e8, 0, .08, 0, .44, .5, .16, 12); pipe(0xe8d4f8, 0, .48, 0, .24, .32, .66, 10); pipe(gold, 0, .84, 0, .4, .3, .1, 12); ball(0xe03a6a, 0, .91, 0, .36, .07, .36); const n = 8, gems = createInstances(THREE, object, 'Stand jewels', new THREE.OctahedronGeometry(.07, 0), standLight, n); for (let i = 0; i < n; i++) gems.color(i, [0xff5a7a, 0x5ad0f0, 0x8af07a, 0xffd84a][i % 4]);
    return (k, t, phase) => { standLight.emissiveIntensity = .3 + .6 * k; for (let i = 0; i < n; i++) { const a = i / n * TAU + .5 * k * Math.sin(phase * .25); gems.put(i, [Math.sin(a) * (.41 + .3 * k), .84 + k * (.5 + .22 * Math.sin(phase * .6 + i)), Math.cos(a) * (.41 + .3 * k)], 1 + .7 * k, [0, a, 0]); } };
  });

  // The stairs up to the stone door, with daylight at the top.
  const stairs = addGroup(THREE, scene, 'Stairs', C.entrance[0], 0, C.entrance[1], Math.PI / 4 + turn), [step] = own(stairs); for (let i = 0; i < 6; i++) step(i % 2 ? 0xb898dc : 0xa484d0, 0, .2 + i * .2, i * .45, 2.4, .4 + i * .4, .46); for (const s of [-1, 1]) step(0x7a5cc0, s * 1.5, 2.4, 2, .6, 4.8, 1.6); step(0x7a5cc0, 0, 5, 2, 3.6, .7, 1.6);
  const day = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false, side: THREE.DoubleSide })); day.name = 'Daylight'; day.position.set(0, 3.7, 2.7); stairs.add(day);
  const slab = addGroup(THREE, stairs, 'Stone slab', 0, 6.8, 2.4), [face] = own(slab), knock = createReaction(() => sound('rumble')); slab.visible = closing;
  if (closing) {
    face(0xc89068, 0, 0, 0, 2.4, 3.1, .22); face(0xe0a878, 0, 1.3, -.13, 2.3, .3, .08); face(0xe0a878, 0, -1.3, -.13, 2.3, .3, .08); const carve = (x, y, a, b) => mesh(kit.round, matte(0xffc93c), x, y, -.13, a, b, .06, slab); carve(0, 0, .5, .24); carve(-.55, .12, .2, .08); carve(0, .28, .14, .1); carve(0, -.28, .26, .07); mesh(new THREE.TorusGeometry(.18, .05, 6, 14), matte(0xffc93c), .58, .06, -.13, 1, 1, 1, slab);
    set.targets.push({ id: 'stone-door', object: stairs, hit: createHitBox(THREE, stairs, { y: 3, radius: 1.8, name: 'Stairs hit area' }), onTap: knock.onTap });
  }
  // A round opening in the roof, and the sunbeam that falls on the lamp.
  const [sx, sz] = CAVERN.stand, hole = new THREE.Mesh(new THREE.CircleGeometry(1.25, 9).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff4c8, fog: false, side: THREE.DoubleSide })); hole.name = 'Opening in the roof'; hole.position.set(sx, CAVERN.high - 1.1, sz); if (here('lamp-stand')) cave.add(hole);
  const glare = new THREE.Mesh(new THREE.CylinderGeometry(1.25, .62, CAVERN.high - 1.2, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); glare.name = 'Sunbeam'; glare.position.set(sx, (CAVERN.high - 1.1) / 2, sz); if (here('lamp-stand')) cave.add(glare);

  let time = 0;
  const cavern = { targets: set.targets, lights, beam: 1, door: 0,
    update(dt) { time += dt; live(time); glare.material.opacity = cavern.beam * (.17 + .025 * Math.sin(time * 1.3)); slab.position.y = 6.8 - 3.05 * cavern.door + .03 * knock.step(dt) * Math.sin(time * 24); day.visible = cavern.door < .995; set.update(dt); },
    reset() { time = 0; cavern.beam = 1; cavern.door = 0; knock.reset(); lights.fill(0); live(0); set.reset(); } };
  return cavern;
}
/** Jewels leave from the middle of the crowns. */
export const crownOf = n => { const id = TREE_ORDER[n % TREE_ORDER.length]; return [CAVERN[id][0], 3.2, CAVERN[id][1]]; };
export const lit = (t, from, n) => smooth((t - from - n * .42) / .7);
