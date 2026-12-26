import { addGroup } from '../../core/geometry.js';
import { MEADOW } from './picnic.js';
import { TAU, createPropSet, shapesOf } from './props.js';

// What can be tapped at the picnic. The guests sit from x -3.4 to 3.7; the hedgehog comes from the
// left along z -.6, so that way stays free; things on the ground stay behind z = 2.6.
const [TX, TZ] = MEADOW.tree;
export const PICNIC_PLACES = Object.freeze({
  picnicbasket: Object.freeze([2.9, -2.3]), ants: Object.freeze([1.75, 2.15]), squirrel: Object.freeze([TX, TZ + .72]), apples: Object.freeze([1.5, -4.4]), balloon: Object.freeze([-7.5, -14]), mushrooms: Object.freeze([-6.4, -3.4]), sheep: Object.freeze([7, -4.6]),
  lunchbox: Object.freeze([-4.55, .55]), parasol: Object.freeze([5.7, -1.7]), jug: Object.freeze([5.2, 1.1]), windmill: Object.freeze([9.6, -13.5]), ladybird: Object.freeze([-6.4, 1.5]),
});
const BULK = [['picnicbasket', .9, 1.4], ['mushrooms', 1.1, 1.7], ['sheep', 1.4, 1.9], ['lunchbox', .6, .8], ['parasol', 1.9, 3.5], ['jug', .8, 1.5], ['ladybird', .8, 1.1]];
export const meadowGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - PICNIC_PLACES[id][0], z - PICNIC_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > 12.5 ? 5 : z < -3 && Math.abs(x - TX) < 5.8 ? 9 : 0);
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xd8a868, DARK = 0x9a6a3c, RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4, GREEN = 0x7cc85a;

export function createPicnicFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = PICNIC_PLACES, set = createPropSet(THREE, scene, sound), state = { box: 0, feast: 0 }; // set by the scene: the lunch box is open; the ants have a slice of cake
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  set.prop('picnicbasket', 'Picnic basket', P.picnicbasket, -.3, { y: .7, radius: .95 }, 'munch', object => {
    const { box } = own(object); box(WOOD, 0, .36, 0, 1.4, .7, .9); for (let i = 0; i < 4; i++) box(0xb8843c, 0, .12 + i * .17, 0, 1.43, .05, .93); box(RED, .2, .62, .46, .5, .3, .03); const grip = kit.mesh(new THREE.TorusGeometry(.52, .05, 7, 20, Math.PI), kit.matte(0xb8843c), 0, .7, 0, 1, 1, 1, object); grip.rotation.y = 0;
    const lids = [-1, 1].map(s => { const lid = addGroup(THREE, object, 'Basket lid', 0, .73, 0); own(lid).box(0xe0b878, s * .36, .03, 0, .7, .06, .94); return { lid, s }; }), loaf = addGroup(THREE, object, 'Basket bread', 0, .3, 0), l = own(loaf); for (const x of [-.4, 0, .4]) { l.ball(0xd88a3a, x, .1, 0, .13, .3, .13); l.ball(0xf4c87a, x, .22, .11, .05, .025, .03); }
    return (k, t, phase) => { for (const { lid, s } of lids) lid.rotation.z = s * k * (.95 + .15 * Math.sin(phase * .8)); loaf.position.y = .3 + .75 * k * Math.sin(phase * .5) ** 2; };
  });
  // Ants in a row, each with a crumb.
  set.prop('ants', 'Ants', P.ants, .15, { y: .2, radius: .65 }, 'ants', object => {
    const ants = Array.from({ length: 6 }, (_, i) => { const ant = addGroup(THREE, object, 'Ant'), { ball } = own(ant), A = 0x8a3f2c; ball(A, -.1, .07, 0, .07, .055, .055); ball(A, 0, .07, 0, .045); ball(A, .09, .085, 0, .055); for (const s of [-1, 1]) { ball(0xffffff, .13, .105, s * .028, .018); for (const x of [-.06, 0, .05]) ball(A, x, .025, s * .06, .012, .03, .04); } const crumb = addGroup(THREE, ant, 'Crumb', 0, .16, 0); own(crumb).ball([0xf4c878, 0xff9ab0, 0xfff6ee][i % 3], 0, 0, 0, .07, .055, .06); return { ant, crumb, i }; });
    return (k, t, phase) => { for (const { ant, crumb, i } of ants) { const a = t * .35 + i * TAU / 6; ant.position.set(Math.sin(a) * .58, .02 + .3 * k * Math.sin(phase * .6 + i * .7) ** 2, Math.cos(a) * .3); ant.rotation.y = Math.atan2(Math.sin(a) * .3, Math.cos(a) * .58); crumb.scale.setScalar(1 + .7 * Math.max(k, state.feast)); } };
  });
  set.prop('squirrel', 'Squirrel in the tree', P.squirrel, .1, { y: 2.2, radius: .75 }, 'crunch', object => {
    own(object).ball(0x5a3a22, 0, 2.15, -.06, .36, .46, .14); const squirrel = addGroup(THREE, object, 'Tree squirrel', 0, 1.8, .05), { ball, cone } = own(squirrel), F = 0xd8783a; ball(F, 0, .16, 0, .21, .26, .17); ball(WHITE, 0, .14, .09, .13, .18, .1); ball(F, 0, .5, .03, .2, .18, .17); ball(WHITE, 0, .44, .15, .1, .07, .07); ball(INK, 0, .48, .22, .03); for (const s of [-1, 1]) cone(F, s * .12, .71, 0, .06, .17, 5); eyes(ball, .08, .54, .17, .03); const nut = addGroup(THREE, squirrel, 'Acorn', 0, .2, .24), n = own(nut); n.ball(0xc8843c, 0, 0, 0, .075, .1, .075); n.ball(0x7a4a2c, 0, .07, 0, .085, .045, .085);
    return (k, t, phase) => { squirrel.position.y = 1.8 + .03 * Math.sin(t * 1.6) + .14 * k; squirrel.rotation.z = .16 * k * Math.sin(phase * .7); nut.position.y = .2 + .5 * k * Math.sin(phase * .6) ** 2; };
  });
  set.prop('apples', 'Apples', P.apples, 0, { y: 3.9, radius: 1 }, 'xylophone', object => {
    const apples = [[-.75, 4.35, RED], [0, 4.15, 0x9ad84a], [.7, 4.4, RED]].map(([x, y, tint], i) => { const apple = addGroup(THREE, object, 'Hanging apple', x, y, 0), a = own(apple); a.pipe(DARK, 0, -.2, 0, .015, .015, .5, 5); a.ball(tint, 0, -.6, 0, .24, .22, .23); a.ball(GREEN, .1, -.36, 0, .11, .025, .06); eyes(a.ball, .08, -.56, .2, .026); a.ball(INK, 0, -.66, .215, .04, .015, .01); return { apple, i }; });
    return (k, t, phase) => { for (const { apple, i } of apples) apple.rotation.z = .08 * Math.sin(t * 1.3 + i) + .6 * k * Math.sin(phase * .55 + i * .6); };
  });
  // A hot-air balloon far away over the hills.
  set.prop('balloon', 'Hot-air balloon', P.balloon, 0, { y: 6.4, radius: 2 }, 'balloon', object => {
    const balloon = addGroup(THREE, object, 'Balloon', 0, 5, 0), { box, pipe } = own(balloon); for (let i = 0; i < 12; i++) kit.mesh(new THREE.SphereGeometry(1.7, 4, 12, i * TAU / 12, TAU / 12), kit.matte([RED, WHITE, GOLD, BLUE][i % 4]), 0, 1.9, 0, 1, 1.1, 1, balloon); pipe(DARK, 0, -.02, 0, .55, .3, .2, 12); for (const s of [-1, 1]) for (const d of [-1, 1]) pipe(DARK, s * .28, -.45, d * .28, .02, .02, .8, 4); box(WOOD, 0, -1.05, 0, .8, .55, .8); box(DARK, 0, -.78, 0, .88, .08, .88);
    const bear = addGroup(THREE, balloon, 'Balloon bear', 0, -.7, .1), b = own(bear); b.ball(0xc8925a, 0, .12, 0, .25, .24, .22); for (const s of [-1, 1]) b.ball(0xc8925a, s * .19, .33, 0, .09); b.ball(0xf0d0a0, 0, .06, .18, .12, .09, .07); eyes(b.ball, .09, .17, .19, .028);
    return (k, t, phase) => { balloon.position.set(1.4 * Math.sin(t * .16), 5 + .3 * Math.sin(t * .6) + 1.1 * k * Math.sin(phase * .3) ** 2, 0); balloon.rotation.z = .04 * Math.sin(t * .8) + .1 * k * Math.sin(phase * .5); };
  });
  set.prop('mushrooms', 'Mushrooms', P.mushrooms, .5, { y: .75, radius: 1.05 }, 'boing', object => {
    const caps = [[-.55, .55, RED], [.1, 1, 0xf08aa8], [.65, .45, GOLD]].map(([x, tall, tint], i) => { const mushroom = addGroup(THREE, object, 'Mushroom', x, 0, .2 * (i % 2)), m = own(mushroom); m.pipe(WHITE, 0, tall / 2, 0, .14 + tall * .06, .2 + tall * .05, tall, 12); eyes(m.ball, .08, tall * .55, .16 + tall * .05, .032); m.ball(tint, 0, tall, 0, .34 + tall * .18, .24 + tall * .08, .34 + tall * .18); for (let n = 0; n < 6; n++) { const a = n * 1.05; m.ball(WHITE, Math.sin(a) * (.24 + tall * .12), tall + .13 + tall * .04, Math.cos(a) * (.24 + tall * .12), .07, .04, .07); } return { mushroom, i }; });
    return (k, t, phase) => { for (const { mushroom, i } of caps) { const s = .2 * k * Math.sin(phase * .8 + i * .9); mushroom.scale.set(1 - s * .5, 1 + s + .015 * Math.sin(t * 2 + i), 1 - s * .5); } };
  });
  set.prop('sheep', 'Sheep', P.sheep, -.7, { y: .95, radius: 1.25 }, 'bleat', object => {
    const sheep = addGroup(THREE, object, 'Sheep body'), { ball, pipe } = own(sheep), SKIN = 0x6a5a58; for (const x of [-.32, .32]) for (const z of [-.4, .4]) pipe(SKIN, x, .25, z, .09, .08, .5, 7); ball(WHITE, 0, .85, 0, .6, .52, .75); for (let i = 0; i < 20; i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / 20, r = Math.sqrt(1 - y * y); ball(i % 3 ? WHITE : 0xf0e8dc, Math.sin(a) * r * .55, .87 + y * .46, Math.cos(a) * r * .7, .24); }
    const head = addGroup(THREE, sheep, 'Sheep head', 0, 1.15, .78), h = own(head); h.ball(SKIN, 0, 0, 0, .23, .27, .24); h.ball(WHITE, 0, .24, -.04, .24, .15, .2); eyes((tint, ...at) => h.ball(tint === INK ? 0xffffff : INK, ...at), .1, .05, .2, .045); h.ball(PINK, 0, -.1, .22, .05, .035, .03); const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Sheep ear', s * .2, .08, 0); own(ear).ball(SKIN, s * .12, -.03, 0, .14, .06, .07); return { ear, s }; });
    return (k, t, phase) => { sheep.position.y = .35 * k * Math.sin(phase * .6) ** 2; head.rotation.x = .18 * Math.sin(t * .8) + .25 * k * Math.sin(phase); for (const { ear, s } of ears) ear.rotation.z = s * (.1 * Math.sin(t * 2) + .5 * k * Math.sin(phase * .7)); };
  });
  // The hedgehog's lunch box: a moth is all there is inside.
  set.prop('lunchbox', 'Lunch box', P.lunchbox, .5, { y: .35, radius: .55 }, 'lid', object => {
    const { box, ball } = own(object); box(0x7accd8, 0, .15, 0, .7, .28, .48); box(0x4a5a58, 0, .285, 0, .6, .02, .38); ball(GOLD, 0, .2, .25, .06, .05, .02); const lid = addGroup(THREE, object, 'Lunch box lid', 0, .3, -.24); own(lid).box(0x5ab4c4, 0, .03, .24, .72, .07, .5); own(lid).ball(WHITE, 0, .07, .24, .13, .02, .1);
    const moth = addGroup(THREE, object, 'Moth'), wings = [-1, 1].map(s => { const wing = addGroup(THREE, moth, 'Moth wing'); own(wing).ball(0xe8dcc8, s * .11, 0, 0, .11, .012, .09); return { wing, s }; }); own(moth).ball(0xa89880, 0, 0, 0, .03, .03, .08);
    return (k, t, phase) => { const open = Math.max(k, state.box); lid.rotation.x = -1.7 * open; moth.visible = open > .3; moth.position.set(.25 * Math.sin(t * 1.7), .35 + .75 * open + .1 * Math.sin(t * 3), .2 * Math.cos(t * 1.7)); for (const { wing, s } of wings) wing.rotation.z = s * (.4 + .6 * Math.sin(t * 7)); };
  });
  set.prop('parasol', 'Parasol', P.parasol, 0, { y: 2.6, radius: 1.5 }, 'whoosh', object => {
    own(object).pipe(WHITE, 0, 1.5, 0, .05, .05, 3, 8); own(object).pipe(BLUE, 0, .08, 0, .35, .42, .16, 16); const top = addGroup(THREE, object, 'Parasol top', 0, 2.55, 0); for (let i = 0; i < 10; i++) kit.mesh(new THREE.ConeGeometry(1.75, .75, 2, 1, true, i * TAU / 10, TAU / 10), new THREE.MeshLambertMaterial({ color: [BLUE, WHITE, PINK, WHITE, GOLD][i % 5], side: THREE.DoubleSide }), 0, .4, 0, 1, 1, 1, top); own(top).ball(RED, 0, .82, 0, .1); for (let i = 0; i < 10; i++) { const a = (i + .5) * TAU / 10; own(top).ball(GOLD, Math.sin(a) * 1.68, -.02, Math.cos(a) * 1.68, .07); } let turn = 0;
    return (k, t, phase, dt) => { turn += dt * 2.6 * k; top.rotation.y = turn; top.rotation.z = .02 * Math.sin(t * .9); top.position.y = 2.55 + .16 * k * Math.sin(phase * .6) ** 2; };
  });
  set.prop('jug', 'Jug of juice', P.jug, -.6, { y: .95, radius: .8 }, 'tea', object => {
    const { box } = own(object); box(WOOD, 0, .3, 0, .95, .6, .7); for (const y of [.18, .42]) box(0xb8843c, 0, y, .36, .97, .1, .02); const jug = addGroup(THREE, object, 'Jug', -.05, .6, 0), { pipe, ball } = own(jug); pipe(0xffb43a, 0, .27, 0, .22, .28, .5, 16); pipe(0xf4fbff, 0, .58, 0, .23, .22, .14, 16); ball(0xf4fbff, .22, .62, 0, .07, .05, .06); kit.mesh(new THREE.TorusGeometry(.17, .035, 6, 16), kit.matte(0xf4fbff), -.28, .32, 0, 1, 1, 1, jug); eyes(ball, .09, .34, .235, .032); ball(RED, 0, .24, .265, .05, .02, .015); const slice = addGroup(THREE, jug, 'Orange slice', .06, .68, .05); own(slice).pipe(0xff9a2e, 0, 0, 0, .13, .13, .04, 16).rotation.x = Math.PI / 2; own(slice).pipe(0xffd890, 0, 0, .005, .1, .1, .04, 16).rotation.x = Math.PI / 2;
    return (k, t, phase) => { jug.rotation.z = .2 * k * Math.sin(phase * .7); jug.position.y = .6 + .22 * k * Math.sin(phase * .6) ** 2; slice.position.y = .68 + .3 * k * Math.sin(phase * .5) ** 2; };
  });
  set.prop('windmill', 'Windmill', P.windmill, -.35, { y: 3, radius: 2.4 }, 'mill', object => {
    const { pipe, cone, box, ball } = own(object); pipe(WHITE, 0, 1.8, 0, .85, 1.3, 3.6, 12); pipe(RED, 0, 1, 0, 1.13, 1.17, .22, 12); cone(RED, 0, 4.1, 0, 1.05, 1.1, 12); box(DARK, 0, .6, 1.18, .7, 1.2, .1); ball(0xffe2a0, 0, 2.3, .98, .22, .28, .08); const sails = addGroup(THREE, object, 'Windmill sails', 0, 3.4, 1.15), s = own(sails); s.ball(GOLD, 0, 0, .05, .18); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .3, along = (r, off) => [Math.sin(a) * r + Math.cos(a) * off, Math.cos(a) * r - Math.sin(a) * off]; const [x, y] = along(1.1, 0); s.box(DARK, x, y, 0, .08, 2.1, .06).rotation.z = -a; const [u, v] = along(1.25, .24); s.box(i % 2 ? PINK : WHITE, u, v, 0, .42, 1.6, .03).rotation.z = -a; } let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.5 + 3 * k); sails.rotation.z = -turn; };
  });
  set.prop('ladybird', 'Ladybird', P.ladybird, .9, { y: .5, radius: .8 }, 'flutter', object => {
    own(object).ball(GREEN, 0, .06, 0, .85, .07, .6); const bug = addGroup(THREE, object, 'Ladybird body', 0, .12, 0), { ball } = own(bug); ball(INK, 0, .2, .3, .22, .2, .19); eyes((tint, ...at) => ball(tint === INK ? 0xffffff : INK, ...at), .1, .27, .44, .055); ball(INK, 0, .18, -.08, .34, .2, .38); for (const s of [-1, 1]) ball(INK, s * .1, .45, .36, .02, .09, .02);
    const shells = [-1, 1].map(s => { const shell = addGroup(THREE, bug, 'Ladybird wing', s * .02, .2, .2), w = own(shell); w.ball(0xe8402e, s * .19, .06, -.28, .22, .27, .4); for (const [x, y, z] of [[.22, .28, -.18], [.33, .2, -.38], [.16, .28, -.46]]) w.ball(INK, s * x, y, z, .065, .045, .065); return { shell, s }; });
    return (k, t, phase) => { bug.position.y = .12 + .9 * k * Math.sin(phase * .4) ** 2; bug.rotation.y = .2 * Math.sin(t * .7); for (const { shell, s } of shells) shell.rotation.y = s * -k * (.6 + .3 * Math.sin(phase * 1.6)); };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.box = state.feast = 0; set.reset(); } };
}
