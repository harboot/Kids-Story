import { addGroup } from '../../core/geometry.js';
import { PLAYGROUND } from './playground.js';
import { TAU, createPropSet, shapesOf } from './props.js';
import { SLIDE, slidePoint } from './slide.js';

// What can be tapped in the playground. Momo waits at 0, 0. The way back to the line, round
// Kirana (x up to 4.2) and in front of Momo (z 2.4), stays free.
const [deckX, , deckZ] = slidePoint(SLIDE.deck, 0, 0);
export const PLAY_PLACES = Object.freeze({
  slide: Object.freeze([deckX, deckZ]), swing: Object.freeze([6, -4.8]), seesaw: Object.freeze([1.6, -6]), roundabout: Object.freeze([-7.4, -.9]), rocker: Object.freeze([6.2, -1.2]), castle: Object.freeze([5.7, 1.5]),
  fountain: Object.freeze([-6.4, 1.9]), kite: Object.freeze([3.4, -7.4]), owl: Object.freeze([-7.6, -5]), teddy: Object.freeze([-.6, -7]), pinwheels: Object.freeze([8.2, .4]),
});
const BULK = [['slide', 2.3, 6.9], ['swing', 1.9, 4], ['seesaw', 1.8, 2], ['roundabout', 1.4, 2], ['rocker', .9, 1.7], ['castle', 1, 1.6], ['fountain', .7, 1.6], ['owl', 1.8, 5.4], ['pinwheels', .9, 2]];
export const playGround = (x, z) => {
  const top = BULK.reduce((high, [id, r, height]) => (Math.hypot(x - PLAY_PLACES[id][0], z - PLAY_PLACES[id][1]) < r ? Math.max(high, height) : high), Math.abs(x) > 12.5 || z < PLAYGROUND.back + .6 ? 5 : 0);
  return [.1, .3, .5, .7, .9].reduce((high, s) => { const [cx, , cz] = slidePoint(s * SLIDE.length, 0, 0); return Math.hypot(x - cx, z - cz) < 1.4 ? Math.max(high, 2.8) : high; }, top);
};
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xe0b070, DARK = 0x9a6a3c, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4, GREEN = 0x8ccf6a, SAND = 0xf4d89a;

export function createPlaygroundFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = PLAY_PLACES, set = createPropSet(THREE, scene, sound), { mesh, matte } = kit;
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  // The flag on the roof of the slide.
  set.prop('slide', 'Slide flag', P.slide, SLIDE.yaw, { y: 6, radius: 1.5 }, 'whoosh', object => {
    own(object).pipe(WHITE, 0, 7.2, 0, .05, .05, 1.2, 8); own(object).ball(GOLD, 0, 7.85, 0, .11); const parts = []; let parent = object; for (let i = 0; i < 4; i++) { const part = addGroup(THREE, parent, 'Flag part', i ? .3 : .05, i ? 0 : 7.45, 0); own(part).box(i % 2 ? WHITE : BLUE, .15, 0, 0, .31, .56 - i * .1, .04); parts.push(part); parent = part; }
    return (k, t, phase) => parts.forEach((part, i) => { part.rotation.y = (.18 + .3 * k) * Math.sin(t * 3 - i * .9) + .1 * k * Math.sin(phase - i); });
  });
  // A swing with a sleepy hippo.
  set.prop('swing', 'Swing', P.swing, -.35, { y: 1.5, radius: 1.5 }, 'creak', object => {
    const { pipe } = own(object); for (const x of [-1.35, 1.35]) for (const s of [-1, 1]) pipe(RED, x, 1.75, s * .5, .08, .08, 3.65, 8).rotation.x = -s * .28; pipe(GOLD, 0, 3.5, 0, .09, .09, 3, 10).rotation.z = Math.PI / 2;
    const seat = addGroup(THREE, object, 'Swing seat', 0, 3.45, 0), { ball, box, pipe: rope } = own(seat); for (const x of [-.55, .55]) rope(0xc8a070, x, -1.3, 0, .03, .03, 2.6, 6); box(WOOD, 0, -2.62, 0, 1.3, .1, .6); const H = 0xb0a0d8; ball(H, 0, -2.18, 0, .4, .4, .36); ball(H, 0, -1.6, .1, .36, .3, .32); ball(0xc8bce8, 0, -1.7, .34, .3, .2, .2); for (const s of [-1, 1]) { ball(INK, s * .1, -1.62, .53, .03); ball(H, s * .22, -1.33, 0, .09); ball(H, s * .2, -2.4, .4, .14, .13, .24); ball(H, s * .44, -2, .1, .14, .1, .1); } eyes(ball, .15, -1.48, .36, .045); let swing = 0;
    return (k, t, phase, dt) => { swing += dt * 2.1; seat.rotation.x = (.1 + .42 * k) * Math.sin(swing); };
  });
  // Two squirrels on a seesaw.
  set.prop('seesaw', 'Seesaw', P.seesaw, .1, { y: .9, radius: 1.5 }, 'boing', object => {
    const { cone } = own(object); cone(BLUE, 0, .32, 0, .42, .64, 10); const plank = addGroup(THREE, object, 'Seesaw plank', 0, .68, 0); own(plank).box(GREEN, 0, 0, 0, 3.4, .12, .5);
    const riders = [-1, 1].map(s => { own(plank).pipe(RED, s * .95, .3, 0, .035, .035, .55, 6); const rider = addGroup(THREE, plank, 'Squirrel', s * 1.4, .06, 0, -s * .75), { ball, cone: ear } = own(rider), F = s < 0 ? 0xd8783a : 0xb0683c; ball(F, 0, .26, 0, .2, .26, .19); ball(WHITE, 0, .24, .1, .13, .18, .1); ball(F, 0, .62, .03, .2, .18, .18); ball(WHITE, 0, .56, .16, .1, .07, .07); ball(INK, 0, .6, .23, .03); for (const e of [-1, 1]) ear(F, e * .12, .82, 0, .06, .16, 5); eyes(ball, .08, .66, .18, .03); ball(F, 0, .4, -.26, .13, .32, .13); ball(F, 0, .7, -.36, .15, .15, .15); return { rider, s }; });
    return (k, t, phase) => { const tilt = (.12 + .16 * k) * Math.sin(t * (1.6) + .3) + .06 * k * Math.sin(phase * .7); plank.rotation.z = tilt; for (const { rider, s } of riders) rider.position.y = .06 + .45 * k * Math.max(0, Math.sin(phase * .5 + (s > 0 ? Math.PI : 0))); };
  });
  set.prop('roundabout', 'Roundabout', P.roundabout, 0, { y: .8, radius: 1.3 }, 'spin', object => {
    own(object).pipe(DARK, 0, .1, 0, .3, .4, .2, 12); const disc = addGroup(THREE, object, 'Roundabout disc', 0, .26, 0), { pipe, ball } = own(disc); pipe(RED, 0, 0, 0, 1.25, 1.25, .14, 26); pipe(GOLD, 0, .08, 0, 1.05, 1.05, .03, 26); pipe(BLUE, 0, .55, 0, .08, .08, 1, 8); ball(BLUE, 0, 1.08, 0, .15);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, x = Math.sin(a), z = Math.cos(a); pipe([GREEN, PINK, BLUE, WHITE][i], x * 1.05, .4, z * 1.05, .05, .05, .7, 8); ball([GREEN, PINK, BLUE, WHITE][i], x * 1.05, .78, z * 1.05, .1); } for (const [a, tint] of [[.8, 0xf0f0f0], [3.9, 0xb8a898]]) { const x = Math.sin(a) * .62, z = Math.cos(a) * .62; ball(tint, x, .3, z, .2, .2, .2); ball(tint, x * 1.05, .58, z * 1.05, .17); for (const s of [-1, 1]) { ball(PINK, x + s * .15, .72, z, .09, .09, .03); ball(INK, x * 1.05 + s * .06, .61, z * 1.05 + Math.sign(z) * .15, .025); } } let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.35 + 3.2 * k); disc.rotation.y = turn; };
  });
  // A rooster on a spring.
  set.prop('rocker', 'Spring rooster', P.rocker, -.6, { y: .9, radius: .95 }, 'spring', object => {
    own(object).pipe(DARK, 0, .05, 0, .4, .46, .1, 14); for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.18, .035, 6, 16).rotateX(Math.PI / 2 + .12), matte(0x9aa8b0), 0, .16 + i * .1, 0, 1, 1, 1, object);
    const bird = addGroup(THREE, object, 'Rooster body', 0, .52, 0), { ball, cone } = own(bird); ball(WHITE, 0, .34, 0, .34, .34, .52); ball(WHITE, 0, .82, .4, .22, .3, .22); for (const [y, z] of [[1.13, .5], [1.17, .38], [1.12, .26]]) ball(RED, 0, y, z, .05, .1, .08); cone(GOLD, 0, .86, .66, .07, .18, 7).rotation.x = Math.PI / 2; ball(RED, 0, .72, .62, .05, .09, .04); for (const s of [-1, 1]) { ball(INK, s * .16, .92, .53, .035, .045, .03); ball(GOLD, s * .32, .38, -.02, .07, .2, .3); } for (const [x, tint] of [[-.12, RED], [0, GOLD], [.12, BLUE]]) ball(tint, x, .72, -.56, .07, .34, .16).rotation.x = -.4;
    return (k, t, phase) => { bird.rotation.x = .04 * Math.sin(t * 1.6) + .42 * k * Math.sin(phase * .7); bird.position.y = .52 + .08 * k * Math.sin(phase * 1.4) ** 2; };
  });
  set.prop('castle', 'Sandcastle', P.castle, -.4, { y: .6, radius: .95 }, 'grow', object => {
    const { pipe } = own(object); pipe(0xf0c070, 0, .05, 0, 1.15, 1.2, .12, 24); pipe(SAND, 0, .1, 0, 1.02, 1.02, .1, 24);
    const castle = addGroup(THREE, object, 'Castle', 0, .14, 0), c = own(castle); c.box(SAND, 0, .22, 0, 1, .44, .7); c.ball(0xc89858, 0, .14, .35, .13, .2, .03); for (let i = 0; i < 4; i++) c.box(SAND, -.33 + i * .22, .49, .3, .12, .1, .1); for (const s of [-1, 1]) for (const d of [-1, 1]) { c.pipe(SAND, s * .5, .36, d * .33, .17, .21, .72, 10); c.cone(0xf0c070, s * .5, .84, d * .33, .21, .26, 10); }
    const crab = addGroup(THREE, object, 'Crab', .2, .6, 0), r = own(crab); r.ball(RED, 0, .1, 0, .19, .13, .14); for (const s of [-1, 1]) { r.ball(RED, s * .26, .22, .05, .08, .1, .06); r.ball(WHITE, s * .08, .26, .06, .05); r.ball(INK, s * .08, .27, .1, .025); }
    return (k, t, phase) => { castle.scale.y = 1 + .25 * k * Math.sin(phase * .5) ** 2; crab.position.set(.2 * Math.sin(t * .6), .6 + .5 * k * Math.sin(phase * .5) ** 2, 0); crab.rotation.z = .3 * k * Math.sin(phase); };
  });
  // A drinking fountain, its arc of water made of drops.
  set.prop('fountain', 'Drinking fountain', P.fountain, .7, { y: .9, radius: .75 }, 'splash', object => {
    const { pipe, ball } = own(object); pipe(BLUE, 0, .42, 0, .18, .28, .84, 12); pipe(WHITE, 0, .92, 0, .48, .26, .24, 18); pipe(0x9ae0f4, 0, 1.035, 0, .4, .4, .02, 18); ball(GOLD, -.3, 1.1, 0, .08); ball(BLUE, .06, .5, .24, .05, .08, .02);
    const drops = Array.from({ length: 9 }, (_, i) => { const drop = addGroup(THREE, object, 'Fountain drop', 0, 1, 0); own(drop).ball(0x8adcf8, 0, 0, 0, .055, .065, .055); return { drop, i }; });
    return (k, t) => { for (const { drop, i } of drops) { const u = (t * .9 + i / 9) % 1; drop.position.set(-.3 + .52 * u, 1.08 + (1.3 + 4 * k) * u * (1 - u), 0); drop.scale.setScalar(Math.min(1, 8 * (1 - u), 8 * u + .1)); } };
  });
  // A kite far up behind the trees.
  set.prop('kite', 'Kite', P.kite, 0, { y: 5.6, radius: 1.1 }, 'whoosh', object => {
    const kite = addGroup(THREE, object, 'Kite sail', 0, 5.6, 0), quarter = [[0, .95], [.62, .2], [0, -.95], [-.62, .2]], at = ([x, y]) => new THREE.Vector2(x, y); quarter.forEach((point, i) => { const next = quarter[(i + 1) % 4], shape = new THREE.Shape([at([0, .2]), at(point), at(next)]); mesh(new THREE.ExtrudeGeometry(shape, { depth: .04, bevelEnabled: false }), matte([RED, GOLD, BLUE, GREEN][i]), 0, 0, 0, 1, 1, 1, kite); }); eyes(own(kite).ball, .17, .28, .06, .06); own(kite).ball(WHITE, 0, .02, .05, .13, .03, .02);
    const tail = Array.from({ length: 6 }, (_, i) => { const bow = addGroup(THREE, object, 'Kite bow'); for (const s of [-1, 1]) own(bow).ball([PINK, GOLD, BLUE][i % 3], s * .11, 0, 0, .12, .07, .04); return bow; });
    return (k, t, phase) => { const x = .7 * Math.sin(t * .5) + .9 * k * Math.sin(phase * .4), y = 5.6 + .3 * Math.sin(t * .8); kite.position.set(x, y, 0); kite.rotation.z = -.25 * Math.sin(t * .5 + .5) - .4 * k * Math.sin(phase * .4); tail.forEach((bow, i) => { bow.position.set(x + .16 * (i + 1) * Math.sin(t * 1.8 - i * .7) * .7, y - 1.15 - i * .3, 0); bow.rotation.z = .4 * Math.sin(t * 2 - i); }); };
  });
  // An owl sleeps in the hollow of the big tree.
  set.prop('owl', 'Owl tree', P.owl, .5, { y: 2.2, radius: 1.3 }, 'hoot', object => {
    const { pipe, ball } = own(object); pipe(DARK, 0, 1.5, 0, .5, .75, 3, 10); for (const [x, y, z, r] of [[0, 4.2, 0, 1.5], [-1.1, 3.7, .2, 1], [1.1, 3.8, .1, 1.05], [.2, 5.1, 0, 1]]) ball(r > 1.2 ? 0x74c25a : 0x8ad05e, x, y, z, r, r * .85, r); ball(0x5a3a22, 0, 1.75, .47, .36, .46, .16);
    const owl = addGroup(THREE, object, 'Owl', 0, 1.38, .55), o = own(owl); o.ball(0xb0845a, 0, .3, 0, .27, .33, .2); o.ball(0xf0dcb8, 0, .22, .1, .18, .22, .12); for (const s of [-1, 1]) { o.ball(WHITE, s * .11, .45, .15, .12, .12, .05); o.cone(0xb0845a, s * .16, .64, .02, .06, .14, 5); } o.cone(0xff9a3a, 0, .37, .22, .04, .1, 6).rotation.x = Math.PI; const lids = [-1, 1].map(s => { const eye = addGroup(THREE, owl, 'Owl eye', s * .11, .45, .2); own(eye).ball(INK, 0, 0, 0, .065, .075, .03); return eye; });
    return (k, t, phase) => { owl.position.set(0, 1.38 + .1 * k, .55 + .2 * k); owl.rotation.z = .3 * k * Math.sin(phase * .5); for (const eye of lids) eye.scale.y = .18 + .82 * k; };
  });
  set.prop('teddy', 'Bench with a teddy', P.teddy, 0, { y: .9, radius: 1.1 }, 'giggle', object => {
    const { box } = own(object); box(WOOD, 0, .52, 0, 2.2, .12, .6); for (const y of [.86, 1.12]) box(WOOD, 0, y, -.3, 2.2, .18, .08); for (const s of [-1, 1]) box(BLUE, s * .9, .26, 0, .12, .52, .5);
    const bear = addGroup(THREE, object, 'Teddy', -.3, .58, .02), { ball } = own(bear), F = 0xc8925a; ball(F, 0, .28, 0, .28, .3, .24); ball(0xf0d0a0, 0, .26, .12, .18, .2, .14); ball(F, 0, .74, .02, .27, .25, .23); ball(0xf0d0a0, 0, .68, .2, .12, .09, .08); ball(INK, 0, .72, .28, .04, .03, .02); for (const s of [-1, 1]) { ball(F, s * .2, .95, 0, .1); ball(F, s * .17, .08, .24, .11, .11, .16); } eyes(ball, .1, .79, .22, .032); const arms = [-1, 1].map(s => { const arm = addGroup(THREE, bear, 'Teddy arm', s * .24, .42, .04); own(arm).ball(F, 0, -.13, 0, .08, .18, .08); return { arm, s }; }); own(object).ball(RED, .55, .82, 0, .24); own(object).ball(WHITE, .55, .82, 0, .245, .06, .245);
    return (k, t, phase) => { bear.position.y = .58 + .35 * k * Math.sin(phase * .5) ** 2; for (const { arm, s } of arms) arm.rotation.z = s * (.4 + 1.9 * k + .2 * k * Math.sin(phase)); };
  });
  set.prop('pinwheels', 'Pinwheels', P.pinwheels, -.6, { y: 1.3, radius: .95 }, 'cranes', object => {
    const wheels = [[-.55, 1.35, RED], [0, 1.75, GOLD], [.55, 1.4, BLUE]].map(([x, y, tint], i) => { own(object).pipe(WHITE, x, y / 2, 0, .035, .035, y, 7); const wheel = addGroup(THREE, object, 'Pinwheel', x, y, .08), w = own(wheel); for (let n = 0; n < 4; n++) { const a = n / 4 * TAU; const blade = w.ball(n % 2 ? WHITE : tint, Math.sin(a) * .2 + Math.cos(a) * .06, Math.cos(a) * .2 - Math.sin(a) * .06, 0, .1, .2, .03); blade.rotation.z = -a; } w.ball(GOLD, 0, 0, .04, .06); return { wheel, i }; }); let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.9 + 5.5 * k); for (const { wheel, i } of wheels) wheel.rotation.z = -turn * (1 + i * .1); };
  });
  return set;
}
