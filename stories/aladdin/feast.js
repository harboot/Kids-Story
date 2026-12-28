import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { shapesOf } from './bazaar.js';
import { TAU, arc, chance, createInstances, createReaction, lambert } from './props.js';

// The genie's feast (scene 5): a low table in front of Aladdin, ten dishes that fly onto it, and
// what the food does when he is tapped.
export const TABLE = Object.freeze({ x: 0, z: 1.95, top: .5, wide: 2.3, deep: .92 });
const PLACES = Object.freeze([[-1.55, 1.75], [-.8, 1.5], [0, 1.45], [.8, 1.5], [1.55, 1.75], [-1.2, 2.32], [-.42, 2.12], [.36, 2.12], [1.14, 2.32], [-.02, 2.6]]);
const FRUIT = [0xff8a2c, 0xe83c4a, 0x9ad048, 0xffd23a, 0x9a5ac8];

/** What lies on each plate, drawn round (0, 0) with the plate's top at y = 0. */
const DISHES = [
  ({ ball, pipe }) => { ball(0xfff4d0, 0, .12, 0, .3, .26, .3); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .05 + .022 * i; ball([0xffb02c, 0xe83c4a, 0x7ac048][i % 3], Math.sin(a) * r, .38 - r * r * 2.4, Math.cos(a) * r, .035); } pipe(0x7ac048, 0, .42, 0, 0, .05, .12, 5); }, // golden rice
  ({ ball }) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ball(FRUIT[i % 5], Math.sin(a) * .22, .09, Math.cos(a) * .22, .1); } for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; ball(FRUIT[(i + 2) % 5], Math.sin(a) * .12, .25, Math.cos(a) * .12, .1); } ball(FRUIT[1], 0, .4, 0, .1); ball(0x5aa844, .05, .5, 0, .06, .02, .03); }, // a hill of fruit
  ({ ball, pipe }) => { [0xf0c070, 0xf8d490, 0xffe0a8].forEach((tint, n) => { pipe(tint, 0, .1 + n * .22, 0, .32 - n * .09, .32 - n * .09, .2, 14); for (let i = 0; i < 7 - n; i++) { const a = i / (7 - n) * TAU; ball(0xb86a24, Math.sin(a) * (.32 - n * .09), .19 + n * .22, Math.cos(a) * (.32 - n * .09), .045); } }); ball(0xe83c4a, 0, .7, 0, .07); }, // a honey cake
  ({ ball, pipe }) => { pipe(0x2a8a9a, 0, .12, 0, .3, .18, .24, 14); pipe(0xf0843c, 0, .235, 0, .27, .27, .04, 14); for (let i = 0; i < 5; i++) ball([0x7ac048, 0xffe08a][i % 2], .16 * Math.sin(i * 1.3), .26, .16 * Math.cos(i * 1.3), .04, .02, .04); }, // soup
  ({ ball }) => { for (let n = 0; n < 5; n++) for (let i = 0; i < 6 - n; i++) { const a = i / (6 - n) * TAU + n; ball(n % 2 ? 0x9a5ac8 : 0x7a3aa8, Math.sin(a) * (.2 - n * .042), .06 + n * .09, Math.cos(a) * (.2 - n * .042), .068); } ball(0x5aa844, 0, .5, 0, .05, .07, .05); }, // grapes
  ({ pipe }) => { for (let i = 0; i < 5; i++) pipe(i % 2 ? 0xe8b068 : 0xf4c888, .02 * (i % 2), .04 + i * .065, .02 * (i % 3), .29, .29, .055, 12); }, // flat bread
  ({ ball }) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .075 * Math.sqrt(i); ball(0x9a4a28, Math.sin(a) * r, .07 + (i < 4 ? .06 : 0), Math.cos(a) * r, .055, .05, .085); } }, // dates
  ({ mesh, matte, object, THREE }) => { for (let i = 0; i < 4; i++) { const a = i * TAU / 4; for (const [r, tint] of [[.2, 0x4aa04a], [.175, 0xfff0d0], [.155, 0xf0485a]]) { const slice = mesh(new THREE.CylinderGeometry(r, r, .06 + (.2 - r) * .5, 12, 1, false, 0, Math.PI).rotateX(-Math.PI / 2), matte(tint), Math.sin(a) * .17, .02, Math.cos(a) * .17, 1, 1, 1, object); slice.rotation.set(0, a, 0); } } }, // melon
  ({ mesh, matte, object, THREE }) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, bun = mesh(new THREE.ConeGeometry(.12, .16, 4), matte(i % 2 ? 0xe8a04a : 0xf4c070), Math.sin(a) * .19, .08, Math.cos(a) * .19, 1, 1, 1, object); bun.rotation.y = a; } mesh(new THREE.ConeGeometry(.13, .18, 4), matte(0xf4c070), 0, .22, 0, 1, 1, 1, object); }, // pastries
  ({ ball, pipe }) => { ball(0xe8b04a, 0, .18, 0, .2, .19, .2); pipe(0xe8b04a, 0, .4, 0, .07, .11, .1, 10); ball(0xe8406a, 0, .47, 0, .04); pipe(0xe8b04a, .25, .24, 0, .025, .05, .26, 7).rotation.z = -.9; }, // teapot
];

export function createFeast(THREE, scene, kit, { sound = () => {} } = {}) {
  const T = TABLE, table = addGroup(THREE, scene, 'Feast table', T.x, 0, T.z), { mesh, matte } = kit, own = shapesOf(THREE, kit), [, ball] = own(table), disc = (tint, r, y, h) => mesh(new THREE.CylinderGeometry(r, r, h, 28), matte(tint), 0, y, 0, T.wide, 1, T.deep, table);
  disc(0x8a4a30, .9, .2, .36); disc(0xc8803c, 1, T.top - .05, .1); disc(0xb8304a, .93, T.top - .035, .1); disc(0xffd070, .86, T.top - .03, .1); disc(0xc83c58, .82, T.top - .025, .1);
  mesh(kit.box, matte(0x3a7a9a), 0, .008, -.1, 5.6, .02, 3, table); mesh(kit.box, matte(0xf0c050), 0, .016, -.1, 5.3, .02, 2.7, table); mesh(kit.box, matte(0x2f6a8a), 0, .024, -.1, 5.1, .02, 2.5, table); for (let i = 0; i < 18; i++) ball(0xffd070, Math.sin(i / 18 * TAU) * .985 * T.wide, T.top - .1, Math.cos(i / 18 * TAU) * .985 * T.deep, .05);
  const bowl = addGroup(THREE, scene, 'Empty bowl', PLACES[6][0], T.top + .02, PLACES[6][1]), [, , cup] = own(bowl); cup(0xb07048, 0, .1, 0, .28, .16, .2, 14); cup(0x6a3c28, 0, .195, 0, .24, .24, .02, 14);
  const dishes = DISHES.map((draw, i) => { const dish = addGroup(THREE, scene, `Dish ${i + 1}`), food = addGroup(THREE, dish, 'Food', 0, .05, 0), [, dot, tube] = own(food), [, , plate] = own(dish); plate(i % 2 ? 0xf0b83c : 0xf4f0e8, 0, .02, 0, .38, .28, .05, 16); draw({ ball: dot, pipe: tube, mesh, matte, object: food, THREE }); return dish; });
  const hit = createHitBox(THREE, table, { y: .6, radius: 1.4, name: 'Table hit area' }), react = createReaction(() => sound('plates')); let time = 0;
  const feast = { target: { id: 'feast-table', object: table, hit, onTap: react.onTap },
    /** `arrive` 0..1: all dishes, one after another, from the genie's hands at `from` round Aladdin's head and down. */
    show(arrive, from, spacing = .11) {
      const n = dishes.length; bowl.visible = arrive < .5; bowl.scale.setScalar(Math.max(.001, 1 - smooth(arrive * 4)));
      dishes.forEach((dish, i) => { const u = Math.max(0, Math.min(1, (arrive * (1 + spacing * (n - 1)) - i * spacing))), k = smooth(u), [x, z] = PLACES[i], turn = (1 - k) * 4.4, r = 1.7 * Math.sin(Math.PI * k), hop = .32 * feast.hop * Math.max(0, Math.sin(time * 6 - i * .7)) ** 2; dish.visible = u > .004; dish.position.set(from[0] + (x - from[0]) * k + Math.sin(turn) * r, from[1] + (T.top + .01 - from[1]) * k + arc(k, 1) + hop, from[2] + (z - from[2]) * k + (Math.cos(turn) - 1) * r * .4); dish.rotation.set(0, -turn, .12 * Math.sin(turn * 2)); dish.scale.setScalar(Math.max(.001, Math.min(1, u * 5))); });
    }, hop: 0, party: 0,
    update(dt) { time += dt; feast.hop = Math.max(feast.party, react.step(dt)); }, reset() { time = 0; feast.hop = feast.party = 0; react.reset(); } };
  return feast;
}

/** Fruit that rises from the table and whirls round him: `show(amount, time)`. */
export function createFruitWhirl(THREE, scene) {
  const n = 46, fruit = createInstances(THREE, scene, 'Fruit whirl', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x302018 }), n), leaves = createInstances(THREE, scene, 'Fruit leaves', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0x5ab848), n); for (let i = 0; i < n; i++) fruit.color(i, FRUIT[i % 5]);
  return { show(amount, time) {
    fruit.mesh.visible = leaves.mesh.visible = amount > .004; if (amount <= .004) return;
    for (let i = 0; i < n; i++) { const u = smooth(amount * 1.6 - .6 * i / n), v = i / n, a = v * TAU * 3 + time * 2.1, r = 1.28 + .35 * Math.sin(v * Math.PI * 2 + time), x = Math.sin(a) * r, z = Math.cos(a) * r, y = .55 + 2.9 * v + .1 * Math.sin(time * 3 + i), from = PLACES[1 + i % 3], s = (.12 + .04 * chance(i)) * Math.min(1, u * 4) + .0001, at = [from[0] + (x - from[0]) * u, .7 + (y - .7) * u, from[1] + (z - from[1]) * u]; fruit.put(i, at, s, [0, a, 0]); leaves.put(i, [at[0], at[1] + s * 1.05, at[2]], [s * .5, s * .16, s * .24], [0, a, .4]); }
  } };
}

/** Nine bowls that pile up on his hands: `show(pile, time)`; the pile sways but never falls. */
export function createBowlTower(THREE, scene) {
  const n = 9, shape = new THREE.LatheGeometry([[0, 0], [.13, 0], [.15, .03], [.3, .16], [.34, .24], [.31, .24], [.26, .15], [0, .06]].map(([r, y]) => new THREE.Vector2(r, y)), 18), bowls = createInstances(THREE, scene, 'Bowl tower', shape, lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x201810 }), n); for (let i = 0; i < n; i++) bowls.color(i, [0xf0506a, 0xffc93c, 0x3ab0b8, 0xfff0dc, 0x8a5ac8][i % 5]);
  return { show(pile, time, [x, y, z] = [0, 2.3, 0]) {
    bowls.mesh.visible = pile > .004; if (!bowls.mesh.visible) return; let px = x, py = y;
    for (let i = 0; i < n; i++) { const u = Math.max(0, Math.min(1, pile * (1 + .1 * (n - 1)) * 1.02 - i * .1)), k = smooth(u), lean = .05 * Math.sin(time * 1.7 - i * .25) * i ** .6, from = PLACES[i % 5]; bowls.put(i, [from[0] + (px - from[0]) * k, .75 + (py - .75) * k + arc(k, 1.3), from[1] + (z - from[1]) * k], Math.max(.0001, Math.min(1, u * 5)), [TAU * (1 - k), i, -lean]); px += Math.sin(lean) * .2; py += .2 * Math.cos(lean); }
  } };
}

/** A round bread that gets bigger every time he throws it, and bursts into star cookies. */
export function createGiantBread(THREE, scene, kit) {
  const bread = addGroup(THREE, scene, 'Giant bread'), { mesh, matte } = kit; mesh(new THREE.CylinderGeometry(1, 1, .09, 26), matte(0xf4c880), 0, 0, 0, 1, 1, 1, bread); mesh(new THREE.TorusGeometry(.94, .09, 7, 28).rotateX(Math.PI / 2), matte(0xe0a050), 0, .01, 0, 1, 1, 1, bread); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .22 * Math.sqrt(i); for (const y of [-.045, .045]) mesh(kit.round, matte(i % 3 ? 0xd08a40 : 0xb86c2c), Math.sin(a) * r, y, Math.cos(a) * r, .09, .02, .07, bread); }
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .07 : .16; star[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const n = 44, cookies = createInstances(THREE, scene, 'Star cookies', new THREE.ExtrudeGeometry(star, { depth: .04, bevelEnabled: false }), lambert(THREE, 0xffffff, { emissive: 0x302010 }), n); for (let i = 0; i < n; i++) cookies.color(i, [0xffd070, 0xf0a0b8, 0xfff0d0, 0x9ae0d0][i % 4]);
  return {
    show(size, y, time) { bread.visible = size > .004; bread.scale.set(Math.max(.001, size), 1, Math.max(.001, size)); bread.position.set(0, y, 0); bread.rotation.set(.1 * Math.sin(time * 5), time * 4.5, 0, 'YXZ'); },
    burst(u, y) { cookies.mesh.visible = u > 0 && u < 1; if (!cookies.mesh.visible) return; for (let i = 0; i < n; i++) { const a = i * 2.4, r = (.4 + 2.5 * chance(i)) * (1 - (1 - u) ** 2) + .3, high = Math.max(.12, y + (1.2 + chance(i + 3)) * u * 1.6 - 8.6 * u * u); cookies.put(i, [Math.sin(a) * r, high, Math.cos(a) * r], Math.max(.0001, 1.2 * Math.min(1, 9 * u, 5 * (1 - u))), [i + u * 5, a, 0]); } },
  };
}
