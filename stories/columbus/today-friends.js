import { addGroup } from '../../core/geometry.js';
import { waveAt } from './harbour.js';
import { HOUSES, ISLAND, PALMS } from './island.js';
import { TAU, chance, createPropSet, shapesOf } from './props.js';

// The beach of today: the old words and things that are still here.
export const TODAY_PLACES = Object.freeze({
  canoe: Object.freeze([7.6, -7.6]), hammock: Object.freeze([-7.6, 7.4]), corn: Object.freeze([-3, 2.4]), map: Object.freeze([-3, -2.8]),
  grill: Object.freeze([7.4, 3.4]), turtle: Object.freeze([-4, -7]),
});
const BULK = [['canoe', 2.2, .9], ['hammock', 1.8, 2], ['corn', .9, 1.1], ['map', 1.1, 1.9], ['grill', 1.1, 1.2], ['turtle', .9, .7]];
export const friendsGround = (x, z) => Math.max(z < ISLAND.shore ? ISLAND.sea : 0,
  ...BULK.map(([id, r, height]) => (Math.hypot(x - TODAY_PLACES[id][0], z - TODAY_PLACES[id][1]) < r ? height : -1)),
  ...PALMS.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 2 ? 6 : -1)), ...HOUSES.map(([px, pz]) => (Math.hypot(x - px, z - pz) < 3 ? 5 : -1)));

const INK = 0x2a1f22, WOOD = 0xa87848, DARK = 0x6a4428;

export function createTodayFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = TODAY_PLACES, set = createPropSet(THREE, scene, sound);
  // Set by the scene: how brightly the old words shine (the canoe and the grill).
  const state = { words: 0, route: 0 };

  set.prop('canoe', 'Canoe', P.canoe, -.5, { y: .5, radius: 2 }, 'splash', object => {
    const boat = addGroup(THREE, object, 'Dugout'), b = own(boat); b.ball(WOOD, 0, .34, 0, .55, .34, 2.1); b.ball(DARK, 0, .56, 0, .38, .1, 1.7); b.box(0xffd23a, 0, .42, 0, 1.08, .07, 1.6);
    const paddle = addGroup(THREE, boat, 'Paddle', .15, .72, 0), p = own(paddle); p.box(WOOD, 0, 0, 0, .07, .07, 1.5); p.ball(WOOD, 0, 0, .86, .16, .04, .3);
    return (k, t, phase) => { const go = Math.max(k, state.words); boat.rotation.z = .2 * go * Math.sin(phase * .5); boat.position.y = .4 * go * Math.sin(phase * .4) ** 2; };
  });

  set.prop('grill', 'Barbecue', P.grill, 0, { y: .9, radius: 1.1 }, 'sizzle', object => {
    const { pipe, box, ball } = own(object); for (const x of [-.55, .55]) for (const z of [-.35, .35]) pipe(DARK, x, .42, z, .05, .06, .84, 6);
    for (let i = 0; i < 7; i++) box(WOOD, -.6 + i * .2, .86, 0, .08, .07, .9); for (const [x, tint] of [[-.35, 0xffd23a], [0, 0x8ab8d8], [.35, 0xffd23a]]) ball(tint, x, .98, 0, .12, .1, .3);
    const flames = addGroup(THREE, object, 'Flames', 0, .08, 0); for (const [x, c, hgt] of [[-.2, 0xff8a2a, .36], [.18, 0xffb52e, .44], [0, 0xffd23a, .3]]) own(flames).cone(c, x, hgt / 2, 0, .14, hgt, 6);
    return (k, t) => { flames.scale.set(1, 1 + .15 * Math.sin(t * 11) + .8 * Math.max(k, state.words), 1); };
  });

  set.prop('hammock', 'Hammock', P.hammock, .7, { y: 1, radius: 1.5 }, 'rope', object => {
    const { pipe } = own(object); for (const s of [-1, 1]) pipe(DARK, s * 1.4, 1, 0, .09, .12, 2, 7);
    const swing = addGroup(THREE, object, 'Hammock bed', 0, 1.6, 0), h = own(swing);
    for (let i = -5; i <= 5; i++) h.box([0xd8452e, 0xffd23a, 0x3aa0c8][(i + 6) % 3], i * .23, -.9 + (i / 5) ** 2 * .6, 0, .24, .06, .66);
    return (k, t, phase) => { swing.rotation.x = .08 * Math.sin(t * 1.1) + .5 * k * Math.sin(phase * .3); };
  });

  set.prop('corn', 'Corn basket', P.corn, 0, { y: .55, radius: .8 }, 'drum', object => {
    own(object).pipe(0xc08a4c, 0, .24, 0, .55, .4, .48, 12);
    const cobs = Array.from({ length: 6 }, (_, i) => { const one = addGroup(THREE, object, 'Corn', Math.sin(i * 1.05) * .26, .62, Math.cos(i * 1.05) * .26), c = own(one); c.ball(0xffd23a, 0, 0, 0, .1, .28, .1); c.ball(0x6ac04a, .06, -.12, 0, .07, .2, .07); one.rotation.z = .3 * Math.sin(i * 2); return one; });
    return (k, t, phase) => cobs.forEach((one, i) => { one.position.y = .62 + .5 * k * Math.sin(phase * .35 + i) ** 2; });
  });

  // A painted map of the world: Europe on the right, the Americas on the left.
  set.prop('map', 'World map', P.map, .55, { y: 1.3, radius: 1.1 }, 'route', object => {
    const { box, pipe, ball } = own(object); for (const x of [-.8, .8]) pipe(DARK, x, .75, -.06, .05, .07, 1.5, 6);
    box(WOOD, 0, 1.3, -.04, 1.96, 1.16, .06); box(0x58b8e8, 0, 1.3, 0, 1.82, 1.02, .04);
    for (const [x, y, w, h] of [[-.55, 1.55, .24, .18], [-.4, 1.12, .15, .26], [.38, 1.55, .2, .13], [.45, 1.17, .2, .26], [.68, 1.52, .18, .16]]) ball(0x6ac04a, x, y, .03, w, h, .03);
    ball(0xd8452e, -.3, 1.4, .08, .05);
    const dots = [0, 1, 2, 3, 4].map(i => { const one = addGroup(THREE, object, 'Route dot', .3 - .13 * i, 1.42 - .03 * Math.sin(i / 4 * Math.PI), .09); own(one).ball(0xd8452e, 0, 0, 0, .035); return one; });
    return (k, t) => { const show = Math.max(state.route, k); dots.forEach((one, i) => one.scale.setScalar(Math.max(.001, Math.min(1, show * 6 - i)))); };
  });

  set.prop('turtle', 'Sea turtle', P.turtle, .8, { y: .35, radius: .85 }, 'water', object => {
    const turtle = addGroup(THREE, object, 'Turtle body'), b = own(turtle); b.ball(0x4a8a52, 0, .26, 0, .45, .24, .55); b.ball(0x6aaa62, 0, .46, 0, .24, .08, .3); for (const s of [-1, 1]) for (const z of [-.3, .3]) b.ball(0x8ac47a, s * .46, .1, z, .2, .05, .11);
    const head = addGroup(THREE, turtle, 'Turtle head', 0, .24, .6), h = own(head); h.ball(0x8ac47a, 0, .04, .06, .15); for (const s of [-1, 1]) h.ball(INK, s * .08, .09, .18, .025);
    return (k, t, phase) => { head.position.z = .6 + .2 * k; head.rotation.y = .3 * Math.sin(t * .6); turtle.position.y = .2 * k * Math.sin(phase * .45) ** 2; };
  });

  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { Object.assign(state, { words: 0, route: 0 }); set.reset(); } };
}
