import { addGroup } from '../../core/geometry.js';
import { TAU, createPropSet, shapesOf } from './props.js';
import { RIVER } from './river.js';

// What can be tapped at the river. The three bins stand on the left; Momo is at 0, 0 and runs
// as far as x 3.2; things on the ground stay behind z = 2.6.
const W = RIVER.water;
export const RIVER_PLACES = Object.freeze({
  paperbin: Object.freeze([-2.9, -1.5]), bottlebin: Object.freeze([-4.2, -1.4]), leafbin: Object.freeze([-5.5, -1.1]),
  heron: Object.freeze([-6, -5.4]), otter: Object.freeze([-2.9, -7.2]), boat: Object.freeze([1.6, -7]), frog: Object.freeze([4.4, -4.7]), mill: Object.freeze([6.4, -11.8]), reeds: Object.freeze([7.4, -4]), windsock: Object.freeze([5.8, -1.7]), snail: Object.freeze([5, 1.4]), bush: Object.freeze([-6.8, 1.3]),
});
export const BIN_TOP = 1.32;
const BULK = [['paperbin', .7, 1.8], ['bottlebin', .7, 1.8], ['leafbin', .7, 1.8], ['windsock', .5, 4], ['snail', .8, 1.2], ['bush', 1.1, 1.7]];
export const bankGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - RIVER_PLACES[id][0], z - RIVER_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > 11.5 ? 5 : Math.abs(z - RIVER.fence) < .5 ? 1.2 : 0);
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xd8a868, DARK = 0x9a6a3c, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4, GREEN = 0x7cc85a;

export function createRiverFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = RIVER_PLACES, set = createPropSet(THREE, scene, sound), state = { open: [0, 0, 0], wind: 0 }; // set by the scene
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  // Three bins with faces: paper (blue), bottles (yellow), leaves (green). Their lids open at the back.
  [['paper', BLUE, 0x3a8fb8, ({ box }) => { box(0xffffff, 0, .42, .5, .3, .36, .03); for (const y of [.34, .42, .5]) box(0xa8c0d0, 0, y, .52, .2, .025, .01); }],
    ['bottle', GOLD, 0xd8a02a, ({ box, ball }) => { box(0x5ac8a8, 0, .38, .5, .17, .28, .03); box(0x5ac8a8, 0, .56, .5, .08, .12, .03); ball(RED, 0, .64, .5, .05, .04, .03); }],
    ['leaf', GREEN, 0x4f9a3c, ({ ball, box }) => { ball(0xf09a3a, 0, .44, .49, .13, .2, .03); box(0xc87020, 0, .4, .52, .02, .34, .01); }]].forEach(([kind, tint, deep, mark], i) => {
    set.prop(`${kind}bin`, `Bin ${kind}`, P[`${kind}bin`], .1 + i * .12, { y: .85, radius: .85 }, 'lid', object => {
      const { box, pipe, ball } = own(object); pipe(tint, 0, .62, 0, .56, .46, 1.16, 18); pipe(deep, 0, 1.18, 0, .6, .6, .1, 18); pipe(0x4a3a34, 0, 1.225, 0, .5, .5, .02, 18); mark({ box, ball, pipe }); eyes(ball, .17, .92, .52, .06); for (const s of [-1, 1]) ball(PINK, s * .31, .8, .45, .06, .035, .03); box(deep, 0, .05, .5, .3, .06, .22);
      const lid = addGroup(THREE, object, `Bin lid ${kind}`, 0, 1.24, -.54), l = own(lid); l.pipe(tint, 0, .05, .54, .58, .62, .1, 18); l.ball(tint, 0, .1, .54, .5, .13, .5); l.ball(deep, 0, .25, .54, .1, .07, .1);
      return (k, t, phase) => { lid.rotation.x = -Math.max(1.25 * state.open[i], k * (.75 + .4 * Math.sin(phase * .9))); object.scale.y = 1 + .05 * k * Math.sin(phase * 1.8); };
    });
  });

  // In the water: a heron, an otter on its back, a boat with ducklings, a frog on a leaf.
  set.prop('heron', 'Heron', P.heron, .7, { y: .9, radius: .95 }, 'heron', object => {
    for (const x of [-.12, .12]) own(object).pipe(0xf0a03a, x, .1, 0, .03, .03, 1.1, 6); const bird = addGroup(THREE, object, 'Heron body', 0, .72, 0), { ball, cone } = own(bird); ball(0xe4eef8, 0, .12, -.05, .28, .28, .46); ball(0xa8c0dc, 0, .2, -.2, .3, .2, .42);
    const neck = addGroup(THREE, bird, 'Heron neck', 0, .25, .3), n = own(neck); n.pipe(0xe4eef8, 0, .35, .06, .07, .1, .8, 8).rotation.x = .15; n.ball(0xe4eef8, 0, .8, .14, .16, .15, .19); n.cone(0xffa83a, 0, .77, .52, .06, .55, 7).rotation.x = Math.PI / 2; n.ball(0x4a6a98, 0, .92, -.02, .05, .04, .24); eyes(n.ball, .12, .84, .2, .03); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Heron wing', s * .24, .24, 0); own(wing).ball(0x8aa8cc, s * .12, -.06, -.12, .12, .2, .4); return { wing, s }; });
    return (k, t, phase) => { neck.rotation.x = .08 * Math.sin(t * 1.1) + .5 * k * Math.sin(phase * .5) ** 2; bird.position.y = .72 + .2 * k; for (const { wing, s } of wings) wing.rotation.z = s * k * (1 + .6 * Math.sin(phase * 1.1)); };
  });
  set.prop('otter', 'Otter', P.otter, .3, { y: .1, radius: .95 }, 'otter', object => {
    const otter = addGroup(THREE, object, 'Otter body', 0, W, 0), { ball } = own(otter), F = 0xa87850; ball(F, 0, .06, 0, .66, .24, .32); ball(0xe8cca8, .02, .16, 0, .5, .18, .24); ball(F, .72, .2, 0, .27, .24, .26); ball(0xe8cca8, .76, .3, 0, .16, .15, .17); ball(INK, .72, .44, 0, .045, .035, .055); for (const s of [-1, 1]) { ball(INK, .86, .4, s * .1, .035); ball(F, .92, .26, s * .22, .06); ball(F, -.6, .24, s * .15, .1, .12, .08); } ball(F, -.95, .02, 0, .34, .07, .12); const shell = addGroup(THREE, otter, 'Otter shell', .12, .42, 0); own(shell).ball(PINK, 0, 0, 0, .15, .1, .15); for (const s of [-1, 1]) own(shell).ball(F, 0, -.03, s * .17, .08, .06, .1);
    return (k, t, phase) => { otter.position.y = W + .04 * Math.sin(t * 1.5); otter.rotation.x = .07 * Math.sin(t * 1.1) + .3 * k * Math.sin(phase * .6); shell.position.y = .42 + .7 * k * Math.sin(phase * .7) ** 2; shell.rotation.y = 1.6 * k * Math.sin(phase * .35); };
  });
  set.prop('boat', 'Little boat', P.boat, .15, { y: .7, radius: 1.35 }, 'quack', object => {
    const boat = addGroup(THREE, object, 'Boat hull', 0, W, 0), { ball, box, pipe } = own(boat); ball(RED, 0, .14, 0, 1.15, .32, .52); pipe(WHITE, 0, .33, 0, .98, 1, .08, 24).scale.z = .46; pipe(DARK, 0, .36, 0, .9, .9, .04, 24).scale.z = .42; pipe(WOOD, -.1, 1.15, 0, .04, .05, 1.7, 8); box(WHITE, .32, 1.35, 0, .72, .9, .04); box(BLUE, .32, 1.35, 0, .73, .2, .05);
    const ducks = [-.7, .45, .85].map((x, i) => { const duck = addGroup(THREE, boat, 'Duckling', x, .38, .1, .2), d = own(duck); d.ball(GOLD, 0, .13, 0, .16, .14, .17); d.ball(GOLD, 0, .34, .04, .13, .12, .12); d.ball(0xff8a2e, 0, .31, .17, .06, .025, .06); eyes(d.ball, .055, .37, .13, .02); return { duck, i }; });
    return (k, t, phase) => { boat.position.set(.35 * Math.sin(t * .35), W + .05 * Math.sin(t * 1.3), 0); boat.rotation.z = .04 * Math.sin(t * 1.1) + .13 * k * Math.sin(phase * .6); for (const { duck, i } of ducks) duck.position.y = .38 + .4 * k * Math.sin(phase * .55 + i) ** 2; };
  });
  set.prop('frog', 'River frog', P.frog, -.4, { y: .1, radius: .8 }, 'ribbit', object => {
    const { pipe, ball } = own(object); pipe(0x4fa85a, 0, W + .04, 0, .72, .72, .05, 20); ball(PINK, .42, W + .14, .3, .14, .1, .14); ball(WHITE, .42, W + .2, .3, .08, .07, .08); const frog = addGroup(THREE, object, 'River frog body', 0, W + .08, 0), f = own(frog), G = 0x7ad85a; f.ball(G, 0, .22, 0, .3, .23, .27); f.ball(0xf0f8c8, 0, .15, .12, .22, .15, .18); for (const s of [-1, 1]) { f.ball(G, s * .15, .43, .07, .11); f.ball(WHITE, s * .15, .45, .13, .08, .085, .05); f.ball(INK, s * .15, .45, .175, .042, .05, .025); f.ball(G, s * .3, .1, -.04, .12, .1, .18); }
    return (k, t, phase) => { frog.position.y = W + .08 + 1.1 * k * Math.sin(phase * .5) ** 2; frog.scale.y = 1 + .04 * Math.sin(t * 2.6); };
  });
  // The water mill on the far bank.
  set.prop('mill', 'Water mill', P.mill, -.25, { y: 1.9, radius: 2.1 }, 'mill', object => {
    const { box, pipe, ball } = own(object); box(0xfff0d0, 0, 1.2, 0, 2.8, 2.5, 2.2); for (const s of [-1, 1]) box(RED, s * .85, 2.95, 0, 2.1, .18, 2.7).rotation.z = -s * .72; kit.mesh(new THREE.CylinderGeometry(.01, 1.45, 1.25, 4, 1).rotateY(Math.PI / 4), kit.matte(0xfff0d0), 0, 2.95, 0, 1.3, 1, 1.05, object); box(DARK, .55, .75, 1.12, .75, 1.4, .08); box(0xffe2a0, -.6, 1.5, 1.12, .7, .7, .08); box(DARK, -.6, 1.5, 1.17, .06, .7, .03); ball(GOLD, .3, .75, 1.2, .05);
    const wheel = addGroup(THREE, object, 'Mill wheel', -1.75, .55, 1), w = own(wheel); kit.mesh(new THREE.TorusGeometry(1.15, .09, 7, 28), kit.matte(DARK), 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .1; w.box(WOOD, Math.sin(a) * .58, Math.cos(a) * .58, 0, .09, 1.16, .09).rotation.z = -a; w.box(WOOD, Math.sin(a) * 1.18, Math.cos(a) * 1.18, 0, .34, .08, .6).rotation.z = -a; } w.pipe(DARK, 0, 0, 0, .16, .16, .7, 10).rotation.x = Math.PI / 2; let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.55 + 2.6 * k); wheel.rotation.z = turn; };
  });
  // Reeds with dragonflies.
  set.prop('reeds', 'Reeds', P.reeds, 0, { y: .9, radius: 1.1 }, 'buzz', object => {
    const stalks = Array.from({ length: 9 }, (_, i) => { const stalk = addGroup(THREE, object, 'Reed', (i % 5 - 2) * .3, W, (i % 3 - 1) * .3), s = own(stalk), h = 1.5 + .3 * (i % 4); s.pipe(0x6ab84a, 0, h / 2, 0, .025, .035, h, 5); s.ball(0x8a5a34, 0, h, 0, .075, .2, .075); s.ball(0x7cc85a, .1, h * .4, 0, .04, .42, .02).rotation.z = -.25; return { stalk, i }; });
    const flies = [BLUE, PINK].map((tint, i) => { const fly = addGroup(THREE, object, 'Dragonfly'), f = own(fly); f.ball(tint, 0, 0, -.12, .045, .045, .24); f.ball(tint, 0, .02, .13, .075); for (const s of [-1, 1]) f.ball(INK, s * .05, .04, .18, .03); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, fly, 'Dragonfly wing'); for (const z of [-.07, .06]) own(wing).ball(0xf0fbff, s * .2, .02, z, .2, .012, .05); return { wing, s }; }); return { fly, wings, i }; });
    return (k, t, phase) => { for (const { stalk, i } of stalks) stalk.rotation.z = .05 * Math.sin(t * 1.2 + i) - .25 * state.wind + .22 * k * Math.sin(phase * .6 + i * .4); for (const { fly, wings, i } of flies) { const a = t * .9 + i * Math.PI; fly.position.set(Math.sin(a) * (.8 + .5 * k), 1.75 + .25 * Math.sin(t * 1.9 + i) + .4 * k, Math.cos(a) * (.6 + .4 * k)); fly.rotation.y = a + Math.PI / 2; for (const { wing, s } of wings) wing.rotation.z = s * .35 * Math.sin(t * 5 + i); } };
  });
  // The windsock shows how hard it blows.
  set.prop('windsock', 'Windsock', P.windsock, 0, { y: 2.6, radius: 1 }, 'gust', object => {
    const { pipe, ball } = own(object); pipe(WHITE, 0, 1.65, 0, .05, .07, 3.3, 8); ball(GOLD, 0, 3.35, 0, .11); const parts = []; let parent = object; for (let i = 0; i < 5; i++) { const part = addGroup(THREE, parent, 'Sock ring', i ? .3 : .06, i ? 0 : 3.05, 0); own(part).pipe(i % 2 ? WHITE : RED, .15, 0, 0, .23 - i * .03, .2 - i * .03, .31, 12).rotation.z = Math.PI / 2; parts.push(part); parent = part; }
    return (k, t, phase) => { const blow = Math.min(1, state.wind + k); parts.forEach((part, i) => { part.rotation.z = -(i ? .14 : .75) * (1 - blow) + .07 * Math.sin(t * (2.4) - i) + .1 * k * Math.sin(phase - i * .8); }); };
  });
  set.prop('snail', 'Snail', P.snail, -.7, { y: .55, radius: .8 }, 'slowly', object => {
    own(object).ball(0xc8c4bc, 0, .1, 0, .75, .24, .55); const snail = addGroup(THREE, object, 'Snail body', 0, .3, 0), { ball } = own(snail); ball(0xf4d0a0, 0, .08, .05, .2, .11, .5); ball(0xf4d0a0, 0, .3, .44, .16, .22, .15); ball(0xc88ae0, 0, .36, -.12, .2, .36, .36); ball(0xe4b8f4, 0, .36, -.12, .225, .24, .24); ball(0xa86ac8, 0, .36, -.12, .245, .12, .12); ball(PINK, 0, .27, .59, .05, .025, .02); const horns = [-1, 1].map(s => { const horn = addGroup(THREE, snail, 'Snail horn', s * .08, .46, .48), h = own(horn); h.pipe(0xf4d0a0, 0, .12, 0, .025, .03, .26, 6); h.ball(WHITE, 0, .27, 0, .065); h.ball(INK, 0, .28, .045, .035); return { horn, s }; });
    return (k, t, phase) => { snail.scale.z = 1 + .06 * Math.sin(t * 1.4) + .3 * k * Math.sin(phase * .4) ** 2; for (const { horn, s } of horns) { horn.rotation.z = -s * (.2 + .06 * Math.sin(t * 1.7 + s) + .35 * k * Math.sin(phase * .6) ** 2); horn.scale.y = 1 + .8 * k * Math.sin(phase * .5) ** 2; } };
  });
  set.prop('bush', 'Butterfly bush', P.bush, .5, { y: .8, radius: 1.05 }, 'cranes', object => {
    const { ball } = own(object); for (const [x, y, z, r] of [[0, .5, 0, .7], [-.55, .36, .1, .5], [.55, .4, .05, .52]]) ball(0x68b650, x, y, z, r, r * .85, r * .85); for (let i = 0; i < 12; i++) { const a = i * 2.4; ball([PINK, WHITE, GOLD][i % 3], Math.sin(a) * (.3 + .05 * i), .55 + .4 * Math.cos(i * 1.3), .55 + .1 * Math.sin(i), .09); }
    const flies = [PINK, GOLD, BLUE, 0xa98af0].map((tint, i) => { const fly = addGroup(THREE, object, 'Bush butterfly'); own(fly).ball(INK, 0, 0, 0, .025, .025, .1); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, fly, 'Bush wing'); own(wing).ball(tint, s * .13, 0, .03, .13, .015, .11); own(wing).ball(tint, s * .1, 0, -.1, .09, .015, .08); return { wing, s }; }); return { fly, wings, i }; });
    return (k, t, phase) => { for (const { fly, wings, i } of flies) { const a = i * TAU / 4 + t * .5; fly.position.set(Math.sin(a) * (.6 + .5 * k), 1.05 + .12 * Math.sin(t * 1.5 + i) + 1.1 * k * Math.sin(phase * .3 + i * .4) ** 2, .3 + Math.cos(a) * (.4 + .4 * k)); fly.rotation.y = a; for (const { wing, s } of wings) wing.rotation.z = s * (.5 + .5 * Math.sin(t * 5 + i)); } };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.open.fill(0); state.wind = 0; set.reset(); } };
}
