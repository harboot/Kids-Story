import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createPropSet, shapesOf } from './props.js';

// What can be tapped in the chart room. Christopher stands at 0, 0 before the great table;
// the camera only looks in through the open front, so things stay behind z = 2.5.
export const IDEA_PLACES = Object.freeze({
  table: Object.freeze([0, -2.2]), globe: Object.freeze([-3, -.7]), candle: Object.freeze([3, -.9]), cat: Object.freeze([3.4, 1.5]),
  compass: Object.freeze([-3.3, 1.7]), telescope: Object.freeze([4.9, -4.6]), chest: Object.freeze([-6.6, 1.2]),
});
/** Where the dots of the route run over the table map, from Portugal (east) to the west. */
export const ROUTE = Object.freeze(Array.from({ length: 11 }, (_, i) => Object.freeze([1.25 - i * .25, 1.09, -2.2 + .34 * Math.sin(i * .55)])));
const INK = 0x2a1f22, WHITE = 0xffffff, WOOD = 0x8a5a34, DARK = 0x5a3820, GOLD = 0xe0b050;

export function createIdeaFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = IDEA_PLACES, set = createPropSet(THREE, scene, sound);
  const state = { spin: 0, ship: null }; // set by the scene: the globe turns, a ship sails round it
  const flat = color => new THREE.MeshBasicMaterial({ color });

  // The great table with the map of the known world.
  set.prop('table', 'Map table', P.table, 0, { y: 1, radius: 1.7 }, 'parchment', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, .92, 0, 3.4, .16, 1.9); for (const x of [-1.5, 1.5]) for (const z of [-.75, .75]) pipe(DARK, x, .42, z, .1, .13, .84, 8);
    const map = addGroup(THREE, object, 'Table map'), m = own(map); m.box(0xf4dfae, 0, 1.02, 0, 3, .03, 1.6); m.box(0x8ac4d8, -.25, 1.04, 0, 1.7, .012, 1.4);
    for (const [x, z, a, c, tint] of [[1.15, -.1, .32, .55, 0x9ab870], [.95, .5, .25, .22, 0xc8a860], [-1.25, -.15, .28, .5, 0xd8a860], [-1.1, .45, .1, .1, 0x9ab870]]) m.ball(tint, x, 1.05, z, a, .012, c);
    for (const x of [-1.55, 1.55]) m.pipe(0xe8cc90, x, 1.06, 0, .08, .08, 1.7, 8).rotation.x = Math.PI / 2;
    pipe(0x2f5a8a, 1.35, 1.14, .65, .09, .11, .2, 8); ball(WHITE, 1.42, 1.42, .6, .03, .28, .1).rotation.z = -.4;
    return (k, t, phase) => { map.position.y = .14 * k * Math.sin(phase * .6) ** 2; map.scale.x = 1 + .03 * k * Math.sin(phase); };
  });

  // The globe on its stand: as small as Columbus thought the world was.
  set.prop('globe', 'Globe', P.globe, 0, { y: 1.5, radius: 1 }, 'spin', object => {
    const { box, pipe } = own(object); pipe(DARK, 0, .08, 0, .5, .56, .16, 12); pipe(WOOD, 0, .55, 0, .09, .12, .85, 8); box(WOOD, 0, .98, 0, .6, .08, .14);
    mesh(new THREE.TorusGeometry(.72, .035, 6, 28, Math.PI * 1.25), matte(GOLD), 0, 1.7, 0, 1, 1, 1, object).rotation.z = -Math.PI * .72;
    const world = addGroup(THREE, object, 'Globe world', 0, 1.7, 0); mesh(new THREE.IcosahedronGeometry(.62, 2), matte(0x4a9ac8), 0, 0, 0, 1, 1, 1, world);
    const lands = own(world); for (let i = 0; i < 15; i++) { const a = i * 2.39996, y = -.75 + 1.5 * (i + .5) / 15, r = Math.sqrt(1 - y * y); lands.ball([0x8ab860, 0xc8a860, 0x6a9a50][i % 3], Math.sin(a) * r * .57, y * .57, Math.cos(a) * r * .57, .14 + .08 * chance(i), .11 + .06 * chance(i + 5), .14 + .08 * chance(i)); }
    const orbit = addGroup(THREE, object, 'Globe ship', 0, 1.7, 0), boat = addGroup(THREE, orbit, 'Little ship', 0, 0, .92), s = own(boat); s.ball(0x9a6238, 0, 0, 0, .17, .06, .08); s.box(WHITE, 0, .16, 0, .03, .2, .17); s.box(0xd8452e, .04, .1, 0, .03, .08, .1);
    orbit.visible = false;
    let angle = 0;
    return (k, t, phase, dt) => { const go = Math.max(k, state.spin); angle += dt * (.25 + 3 * go); world.rotation.y = angle; orbit.visible = state.ship !== null; if (state.ship !== null) { orbit.rotation.set(.15, state.ship * TAU * 2, 0); } };
  });

  // A tall candle stand with three flames.
  set.prop('candle', 'Candles', P.candle, 0, { y: 1.5, radius: .9 }, 'flame', object => {
    const { box, pipe } = own(object); pipe(GOLD, 0, .06, 0, .34, .4, .12, 10); pipe(GOLD, 0, .7, 0, .05, .07, 1.25, 8); box(GOLD, 0, 1.3, 0, .9, .06, .08);
    const flames = [-.42, 0, .42].map((x, i) => { const y = i === 1 ? 1.6 : 1.45; pipe(0xfff0d0, x, y, 0, .07, .07, .42, 8); pipe(GOLD, x, y - .22, 0, .13, .08, .06, 8); const flame = addGroup(THREE, object, 'Flame', x, y + .26, 0); mesh(new THREE.ConeGeometry(.08, .24, 7), flat(0xffb830), 0, .05, 0, 1, 1, 1, flame); mesh(new THREE.IcosahedronGeometry(.075, 0), flat(0xfff0a0), 0, -.05, 0, 1, 1, 1, flame); return flame; });
    return (k, t) => flames.forEach((f, i) => { const s = 1 + .12 * Math.sin(t * 8 + i * 2) + 1.1 * k; f.scale.set(1 + .5 * k, s, 1 + .5 * k); f.rotation.z = .1 * Math.sin(t * 5 + i); });
  });

  // The ginger cat again, asleep on a velvet cushion.
  set.prop('cat', 'Cat', P.cat, -.5, { y: .65, radius: .9 }, 'purr', object => {
    const { box, ball } = own(object); box(WOOD, 0, .2, 0, 1.2, .4, 1); ball(0xa8382e, 0, .45, 0, .62, .13, .52);
    const cat = addGroup(THREE, object, 'Cat body', 0, .5, 0), c = own(cat), G = 0xf09a48; c.ball(G, 0, .2, -.05, .48, .26, .34); c.ball(0xfff0d8, .2, .12, .2, .14, .09, .1); for (const x of [-.2, .05]) c.ball(0xd8742c, x, .42, -.05, .05, .05, .24);
    const head = addGroup(THREE, cat, 'Cat head', .4, .34, .16), h = own(head); h.ball(G, 0, 0, 0, .25, .23, .23); h.ball(0xfff0d8, 0, -.07, .17, .11, .08, .08); h.ball(0xff8a8a, 0, -.02, .25, .03, .023, .023); for (const s of [-1, 1]) { h.cone(G, s * .15, .23, 0, .09, .18, 4); h.ball(INK, s * .1, .04, .21, .045, .012, .02); }
    const tail = addGroup(THREE, cat, 'Cat tail', -.45, .12, .1); own(tail).ball(G, -.05, 0, .22, .3, .09, .09); own(tail).ball(0xfff0d8, .26, 0, .28, .1, .08, .08);
    return (k, t, phase) => { cat.scale.y = 1 + .05 * Math.sin(t * 1.7) + .18 * k; cat.position.y = .5 + .2 * k * Math.sin(phase * .5) ** 2; head.position.y = .34 + .2 * k; head.rotation.set(.2 * (1 - k), .5 * k * Math.sin(phase * .4), 0); tail.rotation.y = .7 * k * Math.sin(phase * .7); };
  });

  // A big brass compass on a little stand.
  set.prop('compass', 'Compass', P.compass, .5, { y: .8, radius: .9 }, 'clink', object => {
    const { pipe, box } = own(object); pipe(DARK, 0, .3, 0, .12, .28, .6, 8); pipe(GOLD, 0, .66, 0, .62, .6, .14, 20); pipe(0xfff4dc, 0, .74, 0, .52, .52, .04, 20); for (let i = 0; i < 4; i++) box(INK, Math.sin(i * TAU / 4) * .4, .77, Math.cos(i * TAU / 4) * .4, .07, .01, .07);
    const needle = addGroup(THREE, object, 'Needle', 0, .8, 0), n = own(needle); n.cone(0xd8452e, 0, 0, .22, .07, .44, 4).rotation.x = Math.PI / 2; n.cone(0x2f5a8a, 0, 0, -.22, .07, .44, 4).rotation.x = -Math.PI / 2;
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * 5 * k; needle.rotation.y = turn + .12 * Math.sin(t * 1.3); object.position.y = .25 * k * Math.sin(phase * .5) ** 2; };
  });

  // A brass spyglass on three legs, looking out of the window.
  set.prop('telescope', 'Spyglass', P.telescope, Math.PI - .6, { y: 1.8, radius: 1 }, 'clink', object => {
    const { pipe } = own(object); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, leg = pipe(DARK, Math.sin(a) * .3, .75, Math.cos(a) * .3, .04, .05, 1.6, 5); leg.rotation.set(-.22 * Math.cos(a), 0, .22 * Math.sin(a)); }
    const tube = addGroup(THREE, object, 'Spyglass tube', 0, 1.62, 0), t = own(tube); t.pipe(GOLD, 0, 0, 0, .13, .13, 1.2, 10).rotation.x = Math.PI / 2; t.pipe(0xc89030, 0, 0, .7, .17, .17, .3, 10).rotation.x = Math.PI / 2; t.pipe(DARK, 0, 0, -.66, .09, .09, .2, 8).rotation.x = Math.PI / 2;
    return (k, time, phase) => { tube.rotation.set(-.3 - .2 * k * Math.sin(phase * .5) ** 2, .5 * k * Math.sin(phase * .4), 0); };
  });

  // A sea chest full of charts and instruments.
  set.prop('chest', 'Sea chest', P.chest, 1.3, { y: .7, radius: 1 }, 'parchment', object => {
    const { box, ball, pipe } = own(object); box(WOOD, 0, .4, 0, 1.5, .8, .9); for (const x of [-.55, .55]) box(0x4a4048, x, .4, 0, .1, .84, .94);
    const lid = addGroup(THREE, object, 'Chest lid', 0, .82, -.45), l = own(lid); l.box(DARK, 0, .08, .45, 1.54, .16, .94); l.box(GOLD, 0, .02, .93, .2, .2, .04);
    const charts = addGroup(THREE, object, 'Chest charts', 0, .5, 0), c = own(charts); for (const x of [-.4, 0, .4]) c.pipe(0xf6e2b4, x, 0, 0, .1, .1, .7, 8).rotation.z = x * .6; ball(GOLD, .9, .18, .3, .18);
    return (k, t, phase) => { lid.rotation.x = -1.2 * k; charts.position.y = .5 + .6 * k + .1 * k * Math.sin(phase); };
  });

  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { Object.assign(state, { spin: 0, ship: null }); set.reset(); } };
}
