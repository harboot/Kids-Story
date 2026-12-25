import { addGroup } from '../../core/geometry.js';
import { ROWS, createRainbow } from './food.js';
import { KITCHEN, TABLE } from './kitchen.js';
import { createCat } from './pets.js';
import { TAU, createPropSet, lerp, shapesOf } from './props.js';

// What can be tapped in the kitchen. Momo stands at 0, 0 behind the low table; `BACK` things
// stand on the counter, the others on the floor.
const BACK = -5.3;
export const KITCHEN_PLACES = Object.freeze({
  rainbow: Object.freeze([TABLE.x, TABLE.z + .46]), fridge: Object.freeze([-5.9, -5.1]), basket: Object.freeze([-3.2, -1.8]), pot: Object.freeze([3.72, BACK]), toaster: Object.freeze([-3.5, BACK]), blender: Object.freeze([5.6, BACK]), tap: Object.freeze([-.2, -5.45]),
  sparrow: Object.freeze([1.3, -5.7]), cat: Object.freeze([5.2, -2.2]), lamp: Object.freeze([0, -1.6]), pumpkins: Object.freeze([-5.7, .4]), teapot: Object.freeze([5.4, 1.2]), stool: Object.freeze([-5.4, 2.3]),
});
const BULK = [['fridge', 1.2, 3.8], ['basket', 1.1, 1.7], ['cat', .8, .9], ['pumpkins', 1, 1.1], ['teapot', .9, 1.6], ['stool', .6, 1.1]];
export const kitchenGround = (x, z) => Math.max(Math.abs(x) > KITCHEN.half - .5 || z < KITCHEN.back + 1.4 ? KITCHEN.height : 0, Math.abs(x) < TABLE.w + .2 && Math.abs(z - TABLE.z) < TABLE.d + .2 ? 1 : 0,
  BULK.reduce((top, [id, r, height]) => (Math.hypot(x - KITCHEN_PLACES[id][0], z - KITCHEN_PLACES[id][1]) < r ? Math.max(top, height) : top), 0));
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xc89058, DARK = 0x8a5a38, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, GREEN = 0x5cb344, ORANGE = 0xff8f2e;

export function createKitchenFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = KITCHEN_PLACES, C = KITCHEN.counter, set = createPropSet(THREE, scene, sound), flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  // Set by the scene: how many rows of the rainbow lie on the table, and a wave through them.
  const state = { rows: ROWS, ripple: 0 };
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  set.prop('rainbow', 'Rainbow', P.rainbow, 0, { y: .8, radius: 1 }, 'xylophone', object => {
    object.position.y = TABLE.y + .04; const rainbow = createRainbow(THREE, object, kit);
    return (k, t, phase) => rainbow.show(state.rows, Math.max(k, state.ripple), phase);
  });

  // The fridge: its door opens, and milk, eggs and a cheese dance in the light.
  set.prop('fridge', 'Fridge', P.fridge, .12, { y: 1.8, radius: 1.5 }, 'fridge', object => {
    const { box, pipe } = own(object); for (const [x, w] of [[-.93, .12], [.93, .12]]) box(BLUE, x, 1.8, 0, w, 3.4, 1.4); for (const y of [.16, 1.2, 3.44]) box(BLUE, 0, y, 0, 1.98, .14, 1.4); box(BLUE, 0, 1.8, -.64, 1.9, 3.4, .12); box(0x8ad0ea, 0, .68, .7, 1.86, .9, .06); box(WHITE, .7, .9, .76, .1, .3, .06); for (const y of [2, 2.72]) box(0xe8f6fa, 0, y, 0, 1.76, .05, 1.2); const glow = mesh(kit.box, flat(0xfff6d8), 0, 2.3, -.56, 1.74, 2.1, .03, object); glow.name = 'Fridge light';
    pipe(RED, -.5, 2.95, 0, .16, .16, .4, 9); own(object).ball(0x7fcb54, 0, 2.92, .1, .24, .2, .2); own(object).ball(ORANGE, .5, 2.9, .05, .18);
    const guests = [['Milk', -.5, o => { o.box(WHITE, 0, .25, 0, .3, .5, .3); o.box(BLUE, 0, .22, .01, .31, .16, .31); o.cone(WHITE, 0, .58, 0, .21, .18, 4).rotation.y = Math.PI / 4; eyes(o.ball, .07, .4, .15, .03); }], ['Egg', 0, o => { o.ball(0xffe0c0, 0, .19, 0, .15, .19, .15); eyes(o.ball, .06, .22, .13, .025); }], ['Cheese', .48, o => { o.pipe(GOLD, 0, .14, 0, .24, .24, .26, 3); o.ball(0xf0b030, .02, .2, .13, .05, .05, .03); }]].map(([name, x, build]) => { const one = addGroup(THREE, object, name, x, 2.03, .2); build(own(one)); return one; });
    const door = addGroup(THREE, object, 'Fridge door', -.96, 2.32, .72), d = own(door); d.box(0x8ad0ea, .96, 0, 0, 1.9, 2.2, .1); d.box(WHITE, 1.68, -.3, .08, .1, .5, .07); for (const [x, y, tint] of [[.5, .6, RED], [.9, .3, GOLD], [.6, -.2, 0x7fcb54]]) d.ball(tint, x, y, .06, .09, .09, .03); d.box(WHITE, 1.15, .6, .06, .42, .34, .02); d.ball(0x6fcfbe, 1.15, .58, .075, .1, .11, .01);
    return (k, t, phase) => { door.rotation.y = -1.75 * k; guests.forEach((one, i) => { one.position.y = 2.03 + .16 * k * Math.sin(phase * .7 + i) ** 2; one.rotation.z = .16 * k * Math.sin(phase * .6 + i * 2); }); };
  });

  // The big basket that Momo hides behind.
  set.prop('basket', 'Vegetable basket', P.basket, .2, { y: .8, radius: 1.1 }, 'rustle', object => {
    const { pipe, ball } = own(object); pipe(0xd8a05a, 0, .46, 0, 1, .78, .9, 18); for (const y of [.2, .5, .8]) pipe(0xb87c3c, 0, y, 0, .84 + .2 * y, .82 + .2 * y, .07, 18); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.2, .05, 6, 12), matte(0xb87c3c), s * .98, .86, 0, 1, 1, 1, object);
    ball(0x8ad06a, -.5, .98, .1, .42, .36, .4); ball(0xa8e08a, -.5, 1.06, .24, .28, .28, .3); ball(0xf0483e, .1, .98, .5, .26, .23, .26); ball(0xf0483e, .5, .96, .42, .24, .22, .24); for (const [x, z] of [[.1, .5], [.5, .42]]) ball(GREEN, x, 1.2, z, .1, .03, .1); ball(0x7a3f9a, .1, .98, -.5, .5, .2, .2).rotation.y = .4;
    const corn = [[-.1, -.05, .15], [.4, -.1, -.3], [.75, 0, -.45]].map(([x, z, tilt], i) => { const one = addGroup(THREE, object, 'Corn', x, 1, z), c = own(one); c.ball(GOLD, 0, .2, 0, .14, .36, .14); for (const s of [-1, 1]) c.ball(GREEN, s * .12, .04, .02, .08, .28, .12).rotation.z = -s * .3; if (i === 0) eyes(c.ball, .055, .28, .12, .026); one.rotation.z = tilt; return { one, tilt }; });
    return (k, t, phase) => corn.forEach(({ one, tilt }, i) => { one.position.y = 1 + .5 * k * Math.sin(phase * .45 + i * .7) ** 2; one.rotation.z = tilt + .25 * k * Math.sin(phase * .5 + i); });
  });

  // Soup on the stove, its lid dancing in the steam.
  const steam = (object, y, count = 4) => Array.from({ length: count }, (_, i) => { const puff = addGroup(THREE, object, 'Steam puff', 0, y, 0); mesh(kit.round, flat(0xffffff), 0, 0, 0, .12, .1, .1, puff); return { puff, i, count, y }; });
  const rise = (puffs, k, t) => { for (const { puff, i, count, y } of puffs) { const u = (t * .3 + i / count) % 1; puff.position.set(.14 * Math.sin(t * .9 + i * 2), y + (.8 + .5 * k) * u, 0); puff.scale.setScalar(Math.max(.02, (1 + .9 * k) * Math.sin(Math.PI * u))); } };
  set.prop('pot', 'Soup pot', P.pot, 0, { y: C + .6, radius: .85 }, 'simmer', object => {
    const { pipe } = own(object); pipe(RED, 0, C + .36, 0, .5, .46, .6, 18); pipe(WHITE, 0, C + .5, 0, .505, .5, .08, 18); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.12, .035, 6, 10), matte(DARK), s * .54, C + .48, 0, 1, 1, 1, object); pipe(0xffb45e, 0, C + .66, 0, .45, .45, .02, 16);
    const lid = addGroup(THREE, object, 'Pot lid', 0, C + .7, 0), l = own(lid); l.cone(0xf79080, 0, .08, 0, .52, .18, 18); l.ball(DARK, 0, .2, 0, .08); const puffs = steam(object, C + .95);
    return (k, t, phase) => { lid.position.y = C + .7 + .03 * Math.sin(t * 4) ** 2 + .34 * k * Math.sin(phase * .6) ** 2; lid.rotation.z = .05 * Math.sin(t * 3) + .22 * k * Math.sin(phase * .8); rise(puffs, k, t); };
  });
  set.prop('toaster', 'Toaster', P.toaster, 0, { y: C + .4, radius: .7 }, 'toast', object => {
    const { box, ball } = own(object); box(GOLD, 0, C + .34, 0, .95, .56, .5); box(WHITE, 0, C + .07, 0, 1, .08, .54); box(DARK, 0, C + .625, .1, .7, .02, .1); box(DARK, 0, C + .625, -.1, .7, .02, .1); box(DARK, .5, C + .42, 0, .08, .1, .14); eyes(ball, .14, C + .4, .26, .05);
    const toasts = [.1, -.1].map(z => { const one = addGroup(THREE, object, 'Toast', 0, C + .55, z), o = own(one); o.box(0xe0a058, 0, 0, 0, .52, .42, .08); o.box(0xffdca0, 0, 0, .012, .42, .32, .08); return one; });
    return (k, t, phase) => toasts.forEach((one, i) => { one.position.y = C + .55 + .95 * k * Math.sin(phase * .45 + i * .5) ** 2; one.rotation.z = .5 * k * Math.sin(phase * .45 + i); });
  });
  // A blender that mixes a pink smoothie.
  set.prop('blender', 'Blender', P.blender, 0, { y: C + .6, radius: .75 }, 'whirr', object => {
    const { box, pipe, ball } = own(object); pipe(BLUE, 0, C + .2, 0, .26, .34, .36, 12); ball(GOLD, 0, C + .2, .31, .06); pipe(0xd8f0fa, 0, C + .82, 0, .34, .24, .84, 12); pipe(0xff8fb4, 0, C + .68, 0, .355, .27, .5, 12); pipe(BLUE, 0, C + 1.28, 0, .3, .35, .1, 12); box(0xd8f0fa, .42, C + .85, 0, .06, .5, .08);
    const mix = addGroup(THREE, object, 'Smoothie fruit', 0, C + .95, 0), m = own(mix); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.ball([0xf0483e, GOLD, 0x7fcb54, 0x9a4fd0, ORANGE][i], Math.sin(a) * .33, .06 * (i % 2), Math.cos(a) * .33, .075); } let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.4 + 6 * k); mix.rotation.y = turn; mix.position.y = C + .95 + .12 * k * Math.sin(phase * .7); };
  });
  set.prop('tap', 'Water tap', P.tap, 0, { y: C + .45, radius: .7 }, 'drip', object => {
    const { pipe, ball } = own(object); pipe(0xb8c8d0, 0, C + .32, -.22, .05, .07, .6, 8); mesh(new THREE.TorusGeometry(.2, .05, 6, 12, Math.PI).rotateY(Math.PI / 2), matte(0xb8c8d0), 0, C + .62, -.02, 1, 1, 1, object); const wheel = addGroup(THREE, object, 'Tap wheel', .2, C + .3, -.2); for (let i = 0; i < 4; i++) own(wheel).ball(RED, Math.sin(i / 4 * TAU) * .08, 0, Math.cos(i / 4 * TAU) * .08, .05); ball(RED, 0, C + .3, -.14, .04);
    const drops = Array.from({ length: 4 }, (_, i) => { const drop = addGroup(THREE, object, 'Drop', 0, C + .5, .18); own(drop).ball(0x7accf4, 0, 0, 0, .045, .07, .045); return { drop, i }; });
    return (k, t, phase) => { wheel.rotation.y = 1.6 * k; for (const { drop, i } of drops) { const u = (t * .9 + i / 4) % 1; drop.visible = i === 0 || k > .05; drop.position.y = C + .56 - .5 * u * u; drop.scale.setScalar(Math.max(.05, (i === 0 ? 1 : k) * (1 - u * .2))); } };
  });

  // A sparrow on the sill who would like a crumb.
  set.prop('sparrow', 'Sparrow', P.sparrow, -.3, { y: 2.45, radius: .6 }, 'chirp', object => {
    const bird = addGroup(THREE, object, 'Sparrow body', 0, 2.1, 0), { ball, cone } = own(bird); ball(0xb07a4a, 0, .2, 0, .19, .19, .24); ball(0xf4e0c4, 0, .16, .08, .15, .14, .17); ball(0x8a5a38, 0, .42, .08, .15, .13, .14); ball(0xf4e0c4, 0, .38, .15, .09, .07, .07); cone(GOLD, 0, .41, .25, .035, .1, 5).rotation.x = Math.PI / 2; eyes(ball, .07, .45, .17, .022); ball(0x7a4e30, 0, .2, -.3, .07, .03, .16);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Sparrow wing', s * .17, .26, 0); own(wing).ball(0x8a5a38, s * .03, -.08, -.03, .04, .12, .18); return { wing, s }; });
    return (k, t, phase) => { bird.position.y = 2.1 + .03 * Math.max(0, Math.sin(t * 3)) + .36 * k * Math.sin(phase * .5) ** 2; bird.rotation.y = .4 * Math.sin(t * .7); for (const { wing, s } of wings) wing.rotation.z = s * k * (.8 + .6 * Math.sin(phase * 1.2)); };
  });
  set.prop('cat', 'Cat', P.cat, -.8, { y: .5, radius: .85 }, 'purr', object => createCat(THREE, kit, object));
  set.prop('lamp', 'Kitchen lamp', P.lamp, 0, { y: 4.6, radius: .9 }, 'pop', object => {
    const lamp = addGroup(THREE, object, 'Lamp swing', 0, KITCHEN.height, 0), { pipe, cone } = own(lamp); pipe(DARK, 0, -.6, 0, .02, .02, 1.2, 5); cone(RED, 0, -1.4, 0, .62, .5, 18); pipe(WHITE, 0, -1.66, 0, .63, .63, .05, 18); const bulb = addGroup(THREE, lamp, 'Lamp bulb', 0, -1.72, 0); mesh(kit.round, flat(0xfff0b0), 0, 0, 0, .16, .16, .16, bulb);
    return (k, t, phase) => { lamp.rotation.set(.02 * Math.sin(t * .7), 0, .03 * Math.sin(t * .9) + .3 * k * Math.sin(phase * .4)); bulb.scale.setScalar(1 + .7 * k); };
  });
  // Pumpkins that hop on one another, a teapot that pours, and a stool that spins.
  set.prop('pumpkins', 'Pumpkins', P.pumpkins, .8, { y: .6, radius: 1 }, 'hop', object => {
    const all = [[-.42, 0, .5], [.5, .25, .4], [.05, .75, .3]].map(([x, z, r], i) => { const one = addGroup(THREE, object, 'Pumpkin', x, 0, z), o = own(one); for (let n = 0; n < 7; n++) { const a = n / 7 * TAU; o.ball(n % 2 ? 0xffa03a : ORANGE, Math.sin(a) * r * .42, r * .76, Math.cos(a) * r * .42, r * .58, r * .76, r * .58); } o.pipe(GREEN, 0, r * 1.6, 0, .04, .07, .24, 6).rotation.z = .2; if (i === 0) { eyes(o.ball, .16, r * .95, r * .96, .05); } return { one, i }; });
    return (k, t, phase) => { for (const { one, i } of all) { const up = Math.sin(phase * .5 + i * .9) ** 2; one.position.y = .55 * k * up; one.scale.y = 1 - .12 * k * (1 - up); } };
  });
  set.prop('teapot', 'Teapot', P.teapot, -.9, { y: 1.1, radius: .9 }, 'tea', object => {
    const { box, pipe } = own(object); for (const x of [-.6, .6]) for (const z of [-.35, .35]) { box(DARK, x, .45, z, .08, .8, .08); own(object).ball(INK, x, .06, z, .07); } for (const y of [.35, .86]) box(WOOD, 0, y, 0, 1.4, .08, .9); pipe(WHITE, .42, .98, .1, .13, .1, .18, 12); pipe(0xb06a30, .42, 1.06, .1, .11, .11, .02, 12); pipe(RED, -.3, .5, 0, .22, .22, .24, 12); pipe(GOLD, .3, .5, 0, .2, .2, .24, 12);
    const pot = addGroup(THREE, object, 'Teapot body', -.24, .92, 0), p = own(pot); p.ball(BLUE, 0, .26, 0, .3, .26, .3); p.ball(WHITE, 0, .28, .26, .1, .1, .05); p.ball(GOLD, 0, .55, 0, .06); p.pipe(BLUE, 0, .5, 0, .13, .16, .06, 12); p.pipe(BLUE, .36, .32, 0, .04, .08, .3, 8).rotation.z = -.8; mesh(new THREE.TorusGeometry(.15, .035, 6, 12), matte(BLUE), -.34, .28, 0, 1, 1, 1, pot); const puffs = steam(object, 1.3, 3);
    return (k, t) => { pot.rotation.z = -.55 * k; pot.position.y = .92 + .34 * k; rise(puffs, k * .4, t); };
  });
  set.prop('stool', 'Stool', P.stool, 0, { y: .6, radius: .7 }, 'whirr', object => {
    const top = addGroup(THREE, object, 'Stool top', 0, .9, 0), { pipe } = own(object); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; pipe(DARK, Math.sin(a) * .25, .42, Math.cos(a) * .25, .045, .055, .86, 7).rotation.set(-Math.cos(a) * .25, 0, Math.sin(a) * .25); } own(top).pipe(RED, 0, 0, 0, .45, .45, .12, 18); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; own(top).ball(WHITE, Math.sin(a) * .26, .065, Math.cos(a) * .26, .08, .015, .08); }
    let turn = 0; return (k, t, phase, dt) => { turn += dt * 5 * k; top.rotation.y = turn; top.position.y = lerp(.9, 1.15, k * Math.sin(phase * .25) ** 2); };
  });

  return { state, targets: set.targets, update: set.update, reset() { Object.assign(state, { rows: ROWS, ripple: 0 }); set.reset(); } };
}
