import { addGroup } from '../../core/geometry.js';
import { BAKERY } from './bakery.js';
import { TAU, createPropSet, shapesOf } from './props.js';

// What can be tapped in the street of the bakery. Momo stands at 0, 0; things on the ground
// stay behind z = 2.6, and the way from the right (z -2.4 to .6) stays free.
export const STREET_PLACES = Object.freeze({
  oven: Object.freeze([-6.5, -3.4]), sign: Object.freeze([-1.6, -5.5]), door: Object.freeze([-.6, -5.94]), cakes: Object.freeze([2.6, -5.55]), bicycle: Object.freeze([5.4, -4.4]), flowers: Object.freeze([8, -3.4]), streetlamp: Object.freeze([7.2, .9]), dog: Object.freeze([5.1, 1.3]),
  crate: Object.freeze([-3.5, .75]), dough: Object.freeze([-3.95, -1.62]), weigh: Object.freeze([-3.1, -1.5]), flour: Object.freeze([-5.4, -1.1]), mailbox: Object.freeze([-5.9, 1.5]),
});
const BULK = [['oven', 1.5, 3.9], ['bicycle', 1.4, 1.8], ['flowers', 1, 1.7], ['streetlamp', .6, 4.2], ['dog', .8, 1.2], ['crate', .8, 1], ['flour', .7, 1.3], ['mailbox', .6, 1.8]], T = BAKERY.table;
export const streetGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - STREET_PLACES[id][0], z - STREET_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > 10.5 || z < BAKERY.back + 1.4 ? BAKERY.height : Math.abs(x - T.x) < T.width / 2 + .2 && z < T.z + .8 && z > -3.7 ? 2.2 : 0);
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xd8a868, DARK = 0x9a6a3c, CORAL = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4, STEEL = 0x8a9aa4, CRUST = 0xd88a3a, GREEN = 0x6fbf5a;

export function createBakeryFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = STREET_PLACES, set = createPropSet(THREE, scene, sound), flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const ring = (tint, r, thick, object, x = 0, y = 0, z = 0) => mesh(new THREE.TorusGeometry(r, thick, 7, 26), matte(tint), x, y, z, 1, 1, 1, object);

  // A round brick oven with a dancing fire, and smoke from its chimney.
  set.prop('oven', 'Brick oven', P.oven, .55, { y: 1.3, radius: 1.35 }, 'oven', object => {
    const { ball, box, pipe } = own(object); box(0xc8a888, 0, .45, 0, 2.3, .9, 1.9); ball(0xe08a64, 0, 1.15, -.05, 1.12, 1.05, .95); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; box(i % 2 ? 0xc8644a : 0xf0b088, Math.sin(a) * .56, 1.08 + Math.cos(a) * .56, .84, .24, .2, .24).rotation.z = -a; } pipe(0xc8644a, .5, 2.5, -.3, .2, .24, 1.3, 8); ball(0x4a2a22, 0, 1.18, .74, .46, .46, .2); box(0xb08a6a, 0, .93, .95, 1.4, .08, .5);
    const flames = [-.22, 0, .22].map((x, i) => { const flame = addGroup(THREE, object, 'Flame', x, .98, .9); for (const [tint, s] of [[0xff8a2e, 1], [0xffe06a, .55]]) mesh(new THREE.ConeGeometry(.12 * s, .4 * s, 7), flat(tint), 0, .2 * s, .05 * (1 - s) * 2, 1, 1, 1, flame).name = 'Fire'; return { flame, i }; });
    const smoke = [0, 1, 2, 3].map(i => { const puff = addGroup(THREE, object, 'Smoke', .5, 3.2, -.3); own(puff).ball(0xf4f0ea, 0, 0, 0, .24); return { puff, i }; });
    return (k, t, phase) => { for (const { flame, i } of flames) flame.scale.set(1, .85 + .2 * Math.sin(t * 7 + i * 2) + .9 * k * Math.abs(Math.sin(phase * .7 + i)), 1); for (const { puff, i } of smoke) { const u = (t * .22 + i / 4) % 1; puff.position.set(.5 + .3 * Math.sin(u * 5 + i), 3.2 + 1.9 * u, -.3); puff.scale.setScalar(Math.max(.02, (.6 + .8 * u + .5 * k) * Math.min(1, 5 * (1 - u), 8 * u + .1))); } };
  });
  // A golden pretzel hangs over the door.
  set.prop('sign', 'Pretzel sign', P.sign, .5, { y: 3.2, radius: .75 }, 'boing', object => {
    const { box } = own(object); box(INK, 0, 3.95, -.15, .08, .08, .9); const pretzel = addGroup(THREE, object, 'Pretzel', 0, 3.92, .1); for (const s of [-1, 1]) { own(pretzel).box(INK, s * .2, -.12, 0, .03, .26, .03); ring(CRUST, .27, .085, pretzel, s * .23, -.52, 0); own(pretzel).ball(CRUST, s * .16, -.92, .03, .1, .22, .09).rotation.z = s * .9; } for (let i = 0; i < 8; i++) own(pretzel).ball(0xffffff, Math.sin(i * 1.9) * .42, -.52 + .24 * Math.cos(i * 2.7), .09, .03);
    return (k, t, phase) => { pretzel.rotation.z = .06 * Math.sin(t * 1.4) + .55 * k * Math.sin(phase * .6); };
  });
  // The shop door: behind it waits a gingerbread man.
  set.prop('door', 'Shop door', P.door, 0, { y: 1.4, radius: 1 }, 'doorbell', object => {
    const { box } = own(object); box(WHITE, 0, 1.4, .04, 1.66, 2.9, .12); box(0x7a4a32, 0, 1.35, .08, 1.36, 2.6, .1); box(0xb89878, 0, .08, .35, 1.9, .16, .7);
    const man = addGroup(THREE, object, 'Gingerbread man', 0, .3, .22), m = own(man), C = 0xc87a3a; m.ball(C, 0, 1.12, 0, .3, .3, .09); m.ball(C, 0, .62, 0, .27, .34, .08); for (const s of [-1, 1]) { m.ball(C, s * .33, .74, 0, .22, .1, .07).rotation.z = s * .5; m.ball(C, s * .15, .2, 0, .11, .24, .07).rotation.z = s * .2; } eyes(m.ball, .1, 1.18, .085, .035); for (const y of [.5, .68]) m.ball(CORAL, 0, y, .08, .04, .04, .03); m.ball(WHITE, 0, 1.02, .085, .1, .02, .015);
    const door = addGroup(THREE, object, 'Door leaf', -.68, .05, .32), d = own(door); d.box(0x4a9f8a, .68, 1.3, 0, 1.34, 2.56, .1); d.box(0xffe2a0, .68, 1.75, .04, .9, 1.1, .06); d.box(0x4a9f8a, .68, 1.75, .06, .06, 1.1, .05); d.box(0x3a8272, .68, .65, .04, .9, .7, .06); d.ball(GOLD, 1.2, 1.15, .1, .07);
    return (k, t, phase) => { door.rotation.y = -1.9 * k; man.position.y = .3 + .16 * k * Math.sin(phase * .7) ** 2; man.rotation.z = .16 * k * Math.sin(phase * .6); };
  });
  // Three cakes in the window hop in turn.
  set.prop('cakes', 'Cakes', P.cakes, 0, { y: 1.5, radius: 1.35 }, 'xylophone', object => {
    const cakes = [[-1.05, CORAL, PINK], [0, 0xa98af0, WHITE], [1.05, 0x7ae0c0, GOLD]].map(([x, tint, top], i) => { const cake = addGroup(THREE, object, 'Cake', x, .91, 0), { pipe, ball } = own(cake); pipe(WHITE, 0, .03, 0, .42, .3, .06, 16); pipe(tint, 0, .24, 0, .33, .33, .36, 16); pipe(top, 0, .52, 0, .22, .22, .22, 14); for (let n = 0; n < 8; n++) { const a = n / 8 * TAU; ball(top, Math.sin(a) * .31, .42, Math.cos(a) * .31, .075, .09, .06); } ball(0xe0343e, 0, .7, 0, .085); eyes(ball, .1, .27, .33, .03); return { cake, i }; });
    return (k, t, phase) => { for (const { cake, i } of cakes) { cake.position.y = .91 + .5 * k * Math.sin(phase * .5 + i * .9) ** 2; cake.rotation.y = .1 * Math.sin(t + i) + .5 * k * Math.sin(phase * .4 + i); } };
  });
  set.prop('bicycle', 'Bread bicycle', P.bicycle, -.25, { y: .95, radius: 1.25 }, 'bicycle', object => {
    const bike = addGroup(THREE, object, 'Bicycle frame'), b = own(bike), bar = (x1, y1, x2, y2, tint = 0x4a9f8a) => { b.pipe(tint, (x1 + x2) / 2, (y1 + y2) / 2, 0, .045, .045, Math.hypot(x2 - x1, y2 - y1), 7).rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; };
    for (const line of [[-.8, .48, -.1, .5], [-.8, .48, -.32, 1.12], [-.1, .5, -.36, 1.2], [-.1, .5, .62, 1.18], [-.32, 1.1, .6, 1.12], [.85, .48, .56, 1.42]]) bar(...line); b.ball(DARK, -.38, 1.26, 0, .24, .07, .13); b.pipe(STEEL, .55, 1.44, 0, .035, .035, .7, 6).rotation.x = Math.PI / 2; b.box(WOOD, 1.02, 1.3, 0, .6, .4, .56); for (let i = 0; i < 4; i++) b.pipe(CRUST, .86 + i * .11, 1.66, .12 * (i % 2 ? 1 : -1), .07, .07, .7, 8).rotation.z = .16 * (i - 1.5);
    const wheels = [-.8, .85].map(x => { const wheel = addGroup(THREE, bike, 'Bicycle wheel', x, .48, 0); ring(0x4a4040, .42, .05, wheel); for (let i = 0; i < 3; i++) own(wheel).box(STEEL, 0, 0, 0, .82, .025, .025).rotation.z = i * TAU / 6 + .13; return wheel; }); let turn = 0;
    return (k, t, phase, dt) => { turn += dt * 5 * k; for (const wheel of wheels) wheel.rotation.z = -turn; bike.position.y = .1 * k * Math.sin(phase * .9) ** 2; bike.rotation.z = .07 * k * Math.sin(phase * .7); };
  });
  set.prop('flowers', 'Flower barrow', P.flowers, -.5, { y: .9, radius: 1.05 }, 'grow', object => {
    const { box, pipe } = own(object); box(0x7ac4c8, 0, .62, 0, 1.5, .4, .9); for (const s of [-1, 1]) pipe(DARK, s * .45, .3, .48, .3, .3, .08, 14).rotation.x = Math.PI / 2;
    const blooms = Array.from({ length: 8 }, (_, i) => { const bloom = addGroup(THREE, object, 'Barrow flower', -.56 + (i % 4) * .37, .8, i < 4 ? .2 : -.2), f = own(bloom), tint = [PINK, GOLD, 0xa98af0, CORAL][(i * 3) % 4]; f.pipe(GREEN, 0, .22, 0, .025, .03, .5, 5); f.ball(GREEN, .08, .16, 0, .1, .03, .06); for (let n = 0; n < 5; n++) { const a = n / 5 * TAU; f.ball(tint, Math.sin(a) * .1, .5 + Math.cos(a) * .1, .03, .08, .08, .035); } f.ball(WHITE, 0, .5, .06, .055); return { bloom, i }; });
    return (k, t, phase) => { for (const { bloom, i } of blooms) { bloom.scale.setScalar(1 + .5 * k * Math.sin(phase * .5 + i * .6) ** 2); bloom.rotation.z = .08 * Math.sin(t * 1.3 + i) + .2 * k * Math.sin(phase * .6 + i); } };
  });
  set.prop('streetlamp', 'Street lamp', P.streetlamp, 0, { y: 2.4, radius: .85 }, 'lamp', object => {
    const { pipe, ball } = own(object), G = 0x3a6a62; pipe(G, 0, .15, 0, .22, .3, .3, 10); pipe(G, 0, 1.6, 0, .06, .09, 2.9, 8); const head = addGroup(THREE, object, 'Lamp head', 0, 3.05, 0), h = own(head); h.pipe(G, 0, .02, 0, .26, .16, .08, 6); h.cone(G, 0, .76, 0, .42, .32, 6); h.ball(GOLD, 0, .96, 0, .07); ball(G, 0, 3, 0, .12); const glow = addGroup(THREE, head, 'Lamp glow', 0, .32, 0); mesh(new THREE.SphereGeometry(1, 12, 9), flat(0xffe9a0), 0, 0, 0, .23, .27, .23, glow).name = 'Lamp light';
    const moths = [0, 1, 2].map(i => { const moth = addGroup(THREE, object, 'Butterfly', 0, 3.4, 0), wings = [-1, 1].map(s => { const wing = addGroup(THREE, moth, 'Butterfly wing'); own(wing).ball([PINK, GOLD, BLUE][i], s * .1, 0, 0, .1, .015, .12); return { wing, s }; }); return { moth, wings, i }; });
    return (k, t, phase) => { glow.scale.setScalar(1 + .25 * k * Math.sin(phase * .6) ** 2); head.rotation.z = .1 * k * Math.sin(phase * .6); for (const { moth, wings, i } of moths) { const a = t * 1.1 + i * 2.1; moth.position.set(Math.sin(a) * (.62 + .3 * k), 3.35 + .25 * Math.sin(t * 1.7 + i), Math.cos(a) * (.62 + .3 * k)); moth.rotation.y = a; for (const { wing, s } of wings) wing.rotation.z = s * (.5 + .45 * Math.sin(t * 6 + i)); } };
  });
  // The baker's little dog, who would like a crumb.
  set.prop('dog', 'Little dog', P.dog, -.75, { y: .55, radius: .85 }, 'woof', object => {
    const dog = addGroup(THREE, object, 'Dog body'), { ball } = own(dog), O = 0xf6e8d0, S = 0xa8704a; ball(O, 0, .42, -.12, .32, .34, .42); ball(S, .12, .56, -.24, .24, .2, .24); for (const s of [-1, 1]) { ball(O, s * .17, .12, .16, .1, .14, .15); ball(O, s * .26, .13, -.3, .13, .14, .2); } ball(CORAL, 0, .64, .1, .25, .06, .2);
    const head = addGroup(THREE, dog, 'Dog head', 0, .86, .14), h = own(head); h.ball(O, 0, 0, 0, .3, .28, .27); h.ball(S, .13, .07, .1, .15, .17, .16); h.ball(WHITE, 0, -.09, .23, .15, .11, .12); h.ball(INK, 0, -.03, .35, .055, .04, .035); eyes(h.ball, .12, .06, .245, .04); h.ball(PINK, 0, -.18, .3, .05, .06, .025); const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Dog ear', s * .25, .16, 0); own(ear).ball(S, s * .06, -.14, 0, .08, .19, .12); return { ear, s }; });
    const tail = addGroup(THREE, dog, 'Dog tail', 0, .5, -.5); own(tail).ball(S, 0, .14, -.06, .07, .19, .07);
    return (k, t, phase) => { dog.position.y = .4 * k * Math.sin(phase * .6) ** 2; tail.rotation.z = (.35 + .3 * k) * Math.sin(t * 5); head.rotation.set(-.12 - .15 * k, .2 * Math.sin(t * .6) * (1 - k), .14 * Math.sin(t * .9)); for (const { ear, s } of ears) ear.rotation.z = s * (.1 + .5 * k * Math.sin(phase * .6) ** 2); };
  });

  // The crate for the birds: buns that fell go in here.
  set.prop('crate', 'Bird crate', P.crate, 0, { y: .7, radius: .8 }, 'chirp', object => {
    const { box, ball } = own(object); box(WOOD, 0, .06, 0, 1.1, .1, 1.1); for (const s of [-1, 1]) for (const y of [.2, .42]) { box(WOOD, 0, y, s * .52, 1.12, .16, .07); box(0xc8945a, s * .52, y, 0, .07, .16, 1.0); } ball(BLUE, 0, .32, .57, .14, .11, .02); ball(BLUE, .13, .38, .57, .075, .07, .02); ball(GOLD, .21, .38, .57, .04, .025, .02);
    const birds = [[-.5, .15], [.5, -.25]].map(([x, z], i) => { const bird = addGroup(THREE, object, 'Crate bird', x, .52, z, i ? -.5 : .5), b = own(bird); b.ball(i ? 0xffb45e : 0x7ab8e8, 0, .14, 0, .13, .13, .17); b.ball(WHITE, 0, .1, .07, .09, .09, .1); b.ball(i ? 0xffb45e : 0x7ab8e8, 0, .3, .08, .11, .1, .1); eyes(b.ball, .05, .32, .165, .018); b.cone(0xff8a2e, 0, .29, .2, .03, .08, 6).rotation.x = Math.PI / 2; b.ball(DARK, 0, .16, -.2, .05, .025, .12); return { bird, i }; });
    return (k, t, phase) => { for (const { bird, i } of birds) { bird.position.y = .52 + .9 * k * Math.sin(phase * .45 + i * .7) ** 2; bird.rotation.x = .12 * Math.max(0, Math.sin(t * 2.2 + i * 2)); bird.rotation.z = .2 * k * Math.sin(phase + i); } };
  });
  // On the table: dough that swells, and a pair of scales.
  set.prop('dough', 'Bowl of dough', P.dough, 0, { y: T.top + .3, radius: .42 }, 'squeeze', object => {
    const { pipe } = own(object); pipe(BLUE, 0, T.top + .14, 0, .33, .2, .26, 16); pipe(WHITE, 0, T.top + .24, 0, .34, .33, .05, 16); const dough = addGroup(THREE, object, 'Dough', 0, T.top + .24, 0), d = own(dough); d.ball(0xfff0cc, 0, .04, 0, .28, .2, .28); eyes(d.ball, .09, .12, .235, .03); d.ball(PINK, 0, .06, .275, .035, .02, .01);
    return (k, t, phase) => { dough.scale.set(1 + .25 * k, 1 + .05 * Math.sin(t * 1.6) + 1.1 * k * (.7 + .3 * Math.sin(phase * .6)), 1 + .25 * k); };
  });
  set.prop('weigh', 'Kitchen scales', P.weigh, 0, { y: T.top + .3, radius: .42 }, 'spring', object => {
    const { box } = own(object); box(CORAL, 0, T.top + .13, 0, .42, .24, .3); own(object).pipe(WHITE, 0, T.top + .14, .15, .1, .1, .03, 16).rotation.x = Math.PI / 2; const hand = addGroup(THREE, object, 'Scales hand', 0, T.top + .14, .18), plate = addGroup(THREE, object, 'Scales plate', 0, T.top + .3, 0); own(hand).box(INK, 0, .04, 0, .02, .09, .01); own(plate).pipe(STEEL, 0, .04, 0, .27, .18, .06, 16); own(plate).ball(WHITE, 0, .16, 0, .1, .13, .1);
    return (k, t, phase) => { plate.position.y = T.top + .3 + .2 * k * Math.sin(phase * .7) ** 2; hand.rotation.z = -.4 - .1 * Math.sin(t) - 2 * k * Math.sin(phase * .4) ** 2; };
  });
  set.prop('flour', 'Flour sack', P.flour, .5, { y: .65, radius: .75 }, 'flour', object => {
    const sack = addGroup(THREE, object, 'Sack'), { ball, pipe } = own(sack); ball(0xf0e0c4, 0, .48, 0, .5, .5, .4); ball(0xf8ecd6, 0, .95, 0, .26, .12, .22); pipe(CORAL, 0, .87, 0, .21, .23, .06, 12); eyes(ball, .15, .62, .36, .05); ball(PINK, 0, .47, .395, .06, .035, .02); for (const s of [-1, 1]) ball(GOLD, s * .1, .26, .36, .035, .12, .02).rotation.z = s * .5;
    const puffs = Array.from({ length: 6 }, (_, i) => { const puff = addGroup(THREE, object, 'Flour puff', 0, 1, 0); own(puff).ball(0xffffff, 0, 0, 0, .15); return { puff, i }; });
    return (k, t, phase) => { sack.scale.set(1 + .12 * k * Math.sin(phase * .6), 1 - .16 * k * Math.sin(phase * .6), 1); for (const { puff, i } of puffs) { const u = (t * .5 + i / 6) % 1, a = i * 2.4; puff.visible = k > .05; puff.position.set(Math.sin(a) * .7 * u, 1 + 1.2 * u, Math.cos(a) * .7 * u); puff.scale.setScalar(Math.max(.05, k * (.5 + u) * Math.min(1, 5 * (1 - u)))); } };
  });
  set.prop('mailbox', 'Mailbox', P.mailbox, .8, { y: 1.1, radius: .75 }, 'post', object => {
    const { pipe, box, ball } = own(object); pipe(DARK, 0, .45, 0, .08, .1, .9, 8); box(GOLD, 0, 1.18, 0, .7, .56, .6); pipe(GOLD, 0, 1.46, 0, .35, .35, .6, 18).rotation.x = Math.PI / 2; ball(GREEN, 0, .06, .1, .3, .1, .24); eyes(ball, .15, 1.5, .3, .05);
    const flap = addGroup(THREE, object, 'Mailbox flap', 0, 1.3, .32), flag = addGroup(THREE, object, 'Mailbox flag', .37, 1.2, .1); own(flap).box(0xd8a02a, 0, -.12, 0, .46, .24, .05); own(flag).box(CORAL, .02, .22, 0, .04, .46, .05); own(flag).box(CORAL, .02, .4, .12, .04, .16, .24); const letter = addGroup(THREE, object, 'Letter', 0, 1.2, .1); own(letter).box(WHITE, 0, 0, 0, .4, .02, .3); own(letter).ball(CORAL, 0, .015, 0, .05, .015, .05);
    return (k, t, phase) => { flap.rotation.x = -1.5 * k; flag.rotation.x = -1.2 * (1 - k) + .1 * k * Math.sin(phase); letter.position.z = .1 + .5 * k * Math.sin(phase * .4) ** 2; };
  });
  return set;
}
