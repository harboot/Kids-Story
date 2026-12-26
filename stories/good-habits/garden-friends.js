import { addGroup } from '../../core/geometry.js';
import { BASIN, GARDEN } from './garden.js';
import { TAU, createPropSet, shapesOf } from './props.js';
import { createJet } from './washing.js';

// What can be tapped in the garden. Momo stands at 0, 0 behind the basin; his way from the carrot
// bed to the melon and back (z -1.6) stays free; things on the ground stay behind z = 2.6.
export const GARDEN_PLACES = Object.freeze({
  elephant: Object.freeze([-1.72, 1.85]), soapdish: Object.freeze([1.22, 1.68]), melon: Object.freeze([2.75, -2.3]), can: Object.freeze([4, -.5]), hen: Object.freeze([4.8, 1.4]), hive: Object.freeze([7.4, -2.6]),
  tomatoes: Object.freeze([4.7, -4.3]), scarecrow: Object.freeze([-.4, -5.6]), sunflower: Object.freeze([-7.8, -3.4]), barrow: Object.freeze([-5.6, -2.2]), mole: Object.freeze([-5, .65]), cabbage: Object.freeze([-3.3, .6]),
});
export const TRUNK = Object.freeze([-1.18, .98, 1.72]), BARROW = Object.freeze([-5.5, .8, -2.2]), PLATE = Object.freeze([2.75, 1.15, -2.2]);
const BULK = [['elephant', .75, 1.5], ['soapdish', .4, .9], ['melon', .7, 1.3], ['can', .7, 1], ['hen', .9, 1.2], ['hive', .9, 2.2], ['scarecrow', 1, 3], ['sunflower', .8, 3.3], ['barrow', 1.1, 1.3]], { bed: BED } = GARDEN;
export const gardenGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - GARDEN_PLACES[id][0], z - GARDEN_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > 12 || z < GARDEN.back + .6 ? 5 : Math.abs(x - BASIN.x) < 1.1 && Math.abs(z - BASIN.z) < .6 ? .7 : Math.abs(x - BED.x) < 2.2 && Math.abs(z - BED.z) < 1 ? 1 : 0);
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xd8a868, DARK = 0x9a6a3c, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4, GREEN = 0x6fbf5a, SOIL = 0x8a5a38;

export function createGardenFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = GARDEN_PLACES, set = createPropSet(THREE, scene, sound), state = { pour: 0 }; // set by the scene: water from the trunk
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  // The garden tap is an elephant; its trunk reaches over the basin.
  const jet = createJet(THREE, scene, TRUNK, [.02, .56, 1.42]);
  set.prop('elephant', 'Elephant tap', P.elephant, .75, { y: .75, radius: .72 }, 'elephant', object => {
    const { ball, pipe } = own(object), E = 0x8ab4e0, L = 0xb8d4f4; pipe(DARK, 0, .08, 0, .5, .56, .16, 16); ball(E, 0, .5, -.05, .4, .38, .42); for (const s of [-1, 1]) ball(E, s * .2, .24, .18, .13, .16, .14); const head = addGroup(THREE, object, 'Elephant tap head', 0, .92, .12), h = own(head); h.ball(E, 0, 0, 0, .33, .31, .29); eyes(h.ball, .13, .06, .26, .042); for (const s of [-1, 1]) h.ball(PINK, s * .2, -.07, .22, .05, .03, .03); h.ball(GOLD, 0, .32, 0, .1, .07, .1);
    const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Elephant tap ear', s * .27, .04, -.02), e = own(ear); e.ball(E, s * .16, 0, 0, .2, .25, .05); e.ball(L, s * .16, 0, .03, .14, .18, .04); return { ear, s }; }); const trunk = addGroup(THREE, head, 'Elephant tap trunk', 0, -.06, .26), n = own(trunk); [[0, 0, .04, .11], [0, -.03, .15, .1], [0, 0, .26, .09], [0, .07, .35, .085], [0, .14, .41, .09]].forEach(([x, y, z, r]) => n.ball(E, x, y, z, r));
    return (k, t, phase) => { const on = Math.max(k, state.pour); for (const { ear, s } of ears) ear.rotation.y = s * (.25 + .12 * Math.sin(t * 1.6) + .35 * k * Math.sin(phase * .9)); trunk.rotation.x = .1 * (1 - on) + .03 * Math.sin(t * 1.5); head.position.y = .92 + .02 * Math.sin(t * 1.7) + .06 * k * Math.sin(phase * .7) ** 2; jet.show(on, t); };
  });
  set.prop('soapdish', 'Soap', P.soapdish, 0, { y: .62, radius: .34 }, 'squeeze', object => {
    own(object).pipe(DARK, 0, .2, 0, .06, .08, .42, 8); own(object).pipe(WHITE, 0, .43, 0, .23, .16, .06, 16); const bar = addGroup(THREE, object, 'Soap bar', 0, .54, 0), b = own(bar); b.ball(PINK, 0, 0, 0, .19, .1, .13); eyes(b.ball, .06, .03, .12, .02); for (const [x, y, r] of [[-.12, .1, .05], [.1, .11, .06], [.02, .13, .045]]) b.ball(0xffffff, x, y, 0, r);
    return (k, t, phase) => { bar.position.y = .54 + .55 * k * Math.sin(phase * .6) ** 2; bar.rotation.z = .5 * k * Math.sin(phase * .5); };
  });
  // The plate of melon that Momo would like at once.
  set.prop('melon', 'Plate of melon', P.melon, -.2, { y: 1, radius: .75 }, 'crunch', object => {
    const { pipe } = own(object); pipe(RED, 0, .76, 0, .62, .62, .1, 22); for (const a of [.3, 2.4, 4.5]) pipe(WOOD, Math.sin(a) * .36, .37, Math.cos(a) * .36, .05, .06, .74, 7); pipe(WHITE, 0, .84, 0, .46, .34, .06, 22);
    const slices = [-.22, 0, .22].map((x, i) => { const slice = addGroup(THREE, object, 'Plate slice', x, .88, .03 * i), half = (r, thick) => new THREE.CylinderGeometry(r, r, thick, 16, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2); for (const [tint, r, thick] of [[0x4fae4a, .3, .1], [0xf0505a, .25, .11]]) kit.mesh(half(r, thick), kit.matte(tint), 0, 0, 0, 1, 1, 1, slice); slice.rotation.y = .9; return { slice, i }; });
    return (k, t, phase) => { for (const { slice, i } of slices) { slice.position.y = .88 + .5 * k * Math.sin(phase * .5 + i * .8) ** 2; slice.rotation.z = .2 * k * Math.sin(phase * .6 + i); } };
  });
  set.prop('can', 'Watering can', P.can, -.7, { y: .55, radius: .8 }, 'drip', object => {
    const can = addGroup(THREE, object, 'Can body', 0, 0, 0), { pipe, ball } = own(can); pipe(0x4ab8a0, 0, .36, 0, .34, .42, .7, 18); pipe(0xfff2d8, 0, .36, 0, .385, .4, .1, 18); pipe(0x4ab8a0, .56, .48, 0, .05, .08, .62, 8).rotation.z = -.9; pipe(GOLD, .84, .7, 0, .16, .07, .12, 12).rotation.z = -.9; kit.mesh(new THREE.TorusGeometry(.26, .045, 7, 18, Math.PI), kit.matte(0x4ab8a0), 0, .68, 0, 1, 1.1, 1, can); eyes(ball, .13, .48, .37, .045);
    const drops = Array.from({ length: 7 }, (_, i) => { const drop = addGroup(THREE, object, 'Can drop'); own(drop).ball(0x8adcf8, 0, 0, 0, .05, .07, .05); return { drop, i }; });
    return (k, t) => { can.rotation.z = -.55 * k; can.position.y = .3 * k; for (const { drop, i } of drops) { const u = (t * 1.3 + i / 7) % 1; drop.visible = k > .3; drop.position.set(1 + .2 * u + .05 * Math.sin(i * 2), .55 * (1 - u * u) + .03, .08 * Math.sin(i * 2.4)); } };
  });
  // A hen with three chicks.
  set.prop('hen', 'Hen', P.hen, -.8, { y: .55, radius: .9 }, 'cluck', object => {
    const hen = addGroup(THREE, object, 'Hen body'), { ball, cone } = own(hen); ball(0xf4e4d0, 0, .42, -.08, .34, .32, .44); ball(0xc88a5a, 0, .58, -.5, .1, .28, .16).rotation.x = -.5; for (const s of [-1, 1]) { ball(0xe0bc94, s * .32, .42, -.1, .07, .2, .3); ball(0xffa83a, s * .12, .06, .02, .09, .05, .14); } const head = addGroup(THREE, hen, 'Hen head', 0, .72, .24), h = own(head); h.ball(0xf4e4d0, 0, .08, 0, .18, .24, .18); for (const [y, z] of [[.33, .04], [.35, -.05], [.31, -.13]]) h.ball(RED, 0, y, z, .04, .08, .06); h.cone(0xffa83a, 0, .1, .23, .05, .14, 6).rotation.x = Math.PI / 2; h.ball(RED, 0, -.02, .17, .04, .07, .03); eyes(h.ball, .09, .15, .14, .03);
    const chicks = [[-.6, .42], [.1, .72], [.65, .3]].map(([x, z], i) => { const chick = addGroup(THREE, object, 'Chick', x, 0, z, .4 - i * .4), c = own(chick); c.ball(GOLD, 0, .15, 0, .15, .14, .16); c.ball(GOLD, 0, .33, .05, .11); c.cone(0xff8a2e, 0, .32, .18, .03, .08, 5).rotation.x = Math.PI / 2; eyes(c.ball, .05, .36, .13, .018); return { chick, i }; });
    return (k, t, phase) => { head.rotation.x = .12 * Math.sin(t * 2.4) + .7 * k * Math.sin(phase * .7) ** 2; for (const { chick, i } of chicks) { chick.position.y = .4 * k * Math.sin(phase * .6 + i * .9) ** 2; chick.rotation.z = .1 * Math.sin(t * 3 + i); } };
  });
  set.prop('hive', 'Beehive', P.hive, -.5, { y: 1.3, radius: .95 }, 'buzz', object => {
    const { ball, pipe } = own(object); pipe(WOOD, 0, .35, 0, .5, .56, .7, 12); for (let i = 0; i < 5; i++) pipe(i % 2 ? 0xe8a83a : GOLD, 0, .85 + i * .25, 0, .5 - .02 * i * i, .56 - .02 * (i - .5) ** 2, .26, 18); ball(0xe8a83a, 0, 1.98, 0, .22, .14, .22); ball(0x5a3a22, 0, .98, .48, .15, .15, .08);
    const bees = [0, 1, 2, 3].map(i => { const bee = addGroup(THREE, object, 'Bee'), b = own(bee); b.ball(GOLD, 0, 0, 0, .1, .09, .13); for (const z of [-.05, .03]) b.ball(INK, 0, 0, z, .103, .093, .02); b.ball(INK, 0, .01, .12, .06); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bee, 'Bee wing', 0, .08, 0); own(wing).ball(0xf4fbff, s * .1, 0, 0, .1, .012, .06); return { wing, s }; }); return { bee, wings, i }; });
    return (k, t) => { for (const { bee, wings, i } of bees) { const a = t * (.9 + .12 * i) + i * TAU / 4, r = .85 + .15 * Math.sin(t + i) + .35 * k; bee.position.set(Math.sin(a) * r, 1.4 + .3 * Math.sin(t * 1.4 + i * 2) + .5 * k, Math.cos(a) * r); bee.rotation.y = a + Math.PI / 2; for (const { wing, s } of wings) wing.rotation.z = s * (.3 + .35 * Math.sin(t * 6 + i)); } };
  });

  set.prop('tomatoes', 'Tomatoes', P.tomatoes, 0, { y: .8, radius: 1.1 }, 'bubble', object => {
    const plants = [-1.2, 0, 1.2].map((x, i) => { own(object).pipe(WOOD, x, .7, 0, .035, .04, 1.3, 6); const plant = addGroup(THREE, object, 'Tomato plant', x, .16, 0), p = own(plant); for (const [dx, y, r] of [[-.12, .3, .24], [.13, .55, .26], [-.05, .85, .22]]) p.ball(GREEN, dx, y, 0, r, r * .8, r * .8); const fruit = [[-.16, .42], [.2, .7], [.02, .2], [-.12, .95]].map(([dx, y], n) => { const one = addGroup(THREE, plant, 'Tomato', dx, y, .22), f = own(one); f.ball(0xf0402e, 0, 0, 0, .12, .11, .12); f.ball(0x4f9a3c, 0, .1, 0, .06, .02, .06); return { one, n }; }); return { plant, fruit, i }; });
    return (k, t, phase) => { for (const { plant, fruit, i } of plants) { plant.rotation.z = .03 * Math.sin(t * 1.2 + i) + .14 * k * Math.sin(phase * .7 + i); for (const { one, n } of fruit) one.scale.setScalar(1 + .5 * k * Math.sin(phase * .6 + n) ** 2); } };
  });
  set.prop('scarecrow', 'Scarecrow', P.scarecrow, .1, { y: 1.7, radius: 1.1 }, 'rustle', object => {
    own(object).pipe(DARK, 0, .6, 0, .07, .08, 1.2, 7); const doll = addGroup(THREE, object, 'Scarecrow doll', 0, 1.1, 0), { ball, box, pipe, cone } = own(doll); pipe(BLUE, 0, .4, 0, .3, .42, .8, 12); box(RED, .1, .3, .36, .2, .2, .04); for (const s of [-1, 1]) { pipe(BLUE, s * .62, .62, 0, .13, .13, .8, 9).rotation.z = Math.PI / 2; for (let i = -1; i < 2; i++) ball(GOLD, s * 1.1, .62 + i * .07, 0, .14, .025, .03).rotation.z = s * i * .4; } ball(0xf4d8a0, 0, 1.12, 0, .34, .33, .3); eyes(ball, .13, 1.17, .27, .045); cone(RED, 0, 1.07, .34, .05, .14, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) ball(PINK, s * .2, 1.03, .24, .06, .04, .03); pipe(GOLD, 0, 1.36, 0, .62, .66, .05, 20); cone(GOLD, 0, 1.6, 0, .36, .5, 14); pipe(RED, 0, 1.42, 0, .345, .36, .08, 16);
    const bird = addGroup(THREE, object, 'Scarecrow bird', .85, 1.85, 0), b = own(bird); b.ball(0x7ab8e8, 0, .13, 0, .14, .13, .17); b.ball(0x7ab8e8, 0, .3, .07, .11); b.cone(0xff8a2e, 0, .29, .2, .03, .09, 6).rotation.x = Math.PI / 2; eyes(b.ball, .05, .33, .15, .02);
    return (k, t, phase) => { doll.rotation.y = .06 * Math.sin(t * .9) + .7 * k * Math.sin(phase * .5); doll.rotation.z = .1 * k * Math.sin(phase); bird.position.y = 1.85 + .8 * k * Math.sin(phase * .45) ** 2; };
  });
  set.prop('sunflower', 'Sunflowers', P.sunflower, .6, { y: 1.8, radius: 1 }, 'sun', object => {
    const flowers = [[-.55, 2.1], [0, 2.75], [.55, 2.3]].map(([x, tall], i) => { const flower = addGroup(THREE, object, 'Sunflower', x, 0, 0), f = own(flower); f.pipe(0x4f9a3c, 0, tall / 2, 0, .05, .07, tall, 7); for (const s of [-1, 1]) f.ball(GREEN, s * .22, tall * .45, 0, .24, .05, .13).rotation.z = s * .5; const head = addGroup(THREE, flower, 'Sunflower head', 0, tall, .06), h = own(head); for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; h.ball(GOLD, Math.sin(a) * .36, Math.cos(a) * .36, 0, .1, .18, .04).rotation.z = -a; } h.ball(0x8a5a30, 0, 0, .03, .27, .27, .1); eyes(h.ball, .09, .05, .115, .03); h.ball(RED, 0, -.09, .12, .05, .025, .02); return { flower, head, i }; });
    return (k, t, phase) => { for (const { flower, head, i } of flowers) { flower.rotation.z = .04 * Math.sin(t * 1.1 + i) + .16 * k * Math.sin(phase * .6 + i * .7); head.rotation.z = .5 * k * Math.sin(phase * .5 + i); } };
  });
  set.prop('barrow', 'Wheelbarrow', P.barrow, .35, { y: .7, radius: 1.1 }, 'clank', object => {
    const barrow = addGroup(THREE, object, 'Barrow body'), { box, pipe, cone, ball } = own(barrow); box(RED, 0, .56, 0, 1.2, .1, .8); for (const s of [-1, 1]) { box(RED, 0, .76, s * .42, 1.3, .36, .07).rotation.x = s * .2; box(DARK, -.75, .55, s * .32, 1, .07, .07); box(DARK, -.4, .25, s * .32, .07, .5, .07); } for (const s of [-1, 1]) box(RED, s * .62, .76, 0, .07, .36, .84).rotation.z = -s * .2; pipe(INK, .82, .28, 0, .28, .28, .12, 18).rotation.x = Math.PI / 2; pipe(GOLD, .82, .28, 0, .13, .13, .14, 12).rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const x = -.4 + (i % 3) * .38, z = i < 3 ? -.18 : .18; cone(0xff8f2e, x, .78, z, .11, .5, 8).rotation.set(1.3, 0, i); ball(GREEN, x, .92, z - .24, .1, .12, .1); }
    return (k, t, phase) => { barrow.rotation.z = .12 * k * Math.sin(phase * .7) ** 2; barrow.position.x = .2 * k * Math.sin(phase * .5); };
  });
  // In the carrot bed: a mole, and a caterpillar on a cabbage.
  set.prop('mole', 'Mole', P.mole, .5, { y: .5, radius: .6 }, 'pop', object => {
    own(object).ball(0x7a4a2c, 0, .14, 0, .48, .2, .36); const mole = addGroup(THREE, object, 'Mole body', 0, .1, 0), { ball, pipe } = own(mole), M = 0x6a5a78; ball(M, 0, .24, 0, .26, .36, .24); ball(0xa898b8, 0, .16, .12, .17, .22, .14); ball(PINK, 0, .36, .26, .06, .05, .05); eyes(ball, .1, .45, .19, .028); for (const s of [-1, 1]) ball(PINK, s * .24, .22, .16, .08, .06, .05); pipe(GOLD, 0, .6, 0, .24, .26, .12, 14); ball(GOLD, 0, .65, 0, .23, .1, .22);
    return (k, t, phase) => { mole.position.y = .02 + .05 * Math.sin(t * 1.3) + .45 * k * Math.sin(phase * .5) ** 2; mole.rotation.y = .4 * Math.sin(t * .7) + .8 * k * Math.sin(phase * .4); };
  });
  set.prop('cabbage', 'Cabbage', P.cabbage, .2, { y: .5, radius: .6 }, 'munch', object => {
    const cabbage = addGroup(THREE, object, 'Cabbage head', 0, .16, 0), { ball } = own(cabbage); ball(0xb8ec88, 0, .24, 0, .3, .28, .3); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ball(i % 2 ? 0x8cd862 : 0x74c452, Math.sin(a) * .3, .16, Math.cos(a) * .3, .2, .22, .1).rotation.y = a; }
    const parts = Array.from({ length: 5 }, (_, i) => { const part = addGroup(THREE, object, 'Caterpillar part'), p = own(part); p.ball(i % 2 ? GOLD : 0xff9a4a, 0, 0, 0, i ? .085 : .115); if (!i) { eyes(p.ball, .045, .03, .095, .022); for (const s of [-1, 1]) p.ball(INK, s * .06, .14, 0, .02, .06, .02); } return part; });
    return (k, t, phase) => { cabbage.scale.y = 1 + .02 * Math.sin(t * 1.5) + .1 * k * Math.sin(phase * .8); parts.forEach((part, i) => { const a = .5 - i * .42; part.position.set(Math.sin(a) * .26, .7 - .03 * i * i * .5 + (.03 + .16 * k) * Math.max(0, Math.sin(t * 2.4 - i * .9)), .1 + Math.cos(a) * .16); }); };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.pour = 0; set.reset(); } };
}
