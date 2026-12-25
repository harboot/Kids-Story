import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped in the great hall; all of it behind z = 2.5 (the front is open).
export const COURT_PLACES = Object.freeze({
  fountain: Object.freeze([-6.6, -3.4]), dog: Object.freeze([3.3, 1.4]), chest: Object.freeze([6.6, -3]),
  desk: Object.freeze([-3.4, 1.4]), candelabra: Object.freeze([3.4, -2.4]), globe: Object.freeze([-3.4, -2.4]),
});
const WOOD = 0x8a5a34, DARK = 0x5a3820, GOLD = 0xf0c860, INK = 0x2a1f22, WHITE = 0xffffff;

export function createCourtFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = COURT_PLACES, set = createPropSet(THREE, scene, sound);

  set.prop('fountain', 'Fountain', P.fountain, 0, { y: .9, radius: 1.2 }, 'water', object => {
    const { pipe, ball } = own(object); pipe(0xfff4e0, 0, .25, 0, 1, .85, .5, 14); pipe(0x5ac4ee, 0, .52, 0, .88, .88, .06, 14); pipe(0xfff4e0, 0, .85, 0, .16, .22, .7, 8); pipe(0xfff4e0, 0, 1.24, 0, .42, .28, .14, 12); ball(GOLD, 0, 1.45, 0, .12);
    const drops = createInstances(THREE, object, 'Drops', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xbfe8ff), 24);
    return (k, t) => { for (let i = 0; i < 24; i++) { const u = (t * .9 + chance(i)) % 1, a = i * 2.39996, r = u * (.5 + .4 * k); drops.put(i, [Math.sin(a) * r, 1.4 + (1.2 + 3 * k) * u - (2.1 + 3 * k) * u * u, Math.cos(a) * r], .045 + .03 * k); } };
  });

  set.prop('dog', 'Royal hound', P.dog, -.7, { y: .55, radius: .9 }, 'bark', object => {
    const dog = addGroup(THREE, object, 'Hound body'), { ball, pipe } = own(dog), TAN = 0xe0b888;
    ball(TAN, 0, .55, -.1, .28, .28, .56); for (const [x, z] of [[-.17, .26], [.17, .26], [-.17, -.46], [.17, -.46]]) pipe(TAN, x, .24, z, .065, .055, .48, 7); ball(0xa8262e, 0, .66, .36, .17, .08, .14);
    const head = addGroup(THREE, dog, 'Hound head', 0, .86, .5), h = own(head); h.ball(TAN, 0, 0, 0, .2, .19, .2); h.ball(TAN, 0, -.05, .2, .1, .09, .17); h.ball(INK, 0, -.03, .37, .045); for (const s of [-1, 1]) { h.ball(INK, s * .1, .05, .16, .03, .038, .02); h.ball(0xb88858, s * .18, .05, -.04, .06, .17, .1); }
    const tail = addGroup(THREE, dog, 'Hound tail', 0, .66, -.62); own(tail).ball(TAN, 0, .2, -.08, .05, .26, .05);
    return (k, t, phase) => { dog.position.y = .35 * k * Math.sin(phase * .5) ** 2; head.rotation.set(-.25 * k, .35 * Math.sin(t * .6) * (1 - k), .15 * k * Math.sin(phase)); tail.rotation.z = .5 * .4 * Math.sin(t * 3) * .5 + .7 * k * Math.sin(phase * 1.4); };
  });

  set.prop('chest', 'Treasure chest', P.chest, -.9, { y: .7, radius: 1 }, 'coins', object => {
    const { box, ball } = own(object); box(WOOD, 0, .4, 0, 1.4, .8, .9); for (const x of [-.5, .5]) box(GOLD, x, .4, 0, .1, .84, .94);
    const lid = addGroup(THREE, object, 'Treasure lid', 0, .82, -.45), l = own(lid); l.box(DARK, 0, .08, .45, 1.44, .16, .94); l.box(GOLD, 0, .02, .93, .2, .2, .04);
    const gold = addGroup(THREE, object, 'Coins', 0, .6, 0), g = own(gold); for (let i = 0; i < 16; i++) g.ball(GOLD, -.5 + chance(i), chance(i + 3) * .14, -.25 + .5 * chance(i + 7), .12, .05, .12);
    return (k, t, phase) => { lid.rotation.x = -1.2 * k; gold.position.y = .6 + .45 * k + .1 * k * Math.sin(phase); };
  });

  set.prop('desk', 'Writing desk', P.desk, .5, { y: 1, radius: 1 }, 'scroll', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, .9, 0, 1.4, .12, .8); for (const x of [-.6, .6]) for (const z of [-.3, .3]) pipe(DARK, x, .42, z, .07, .08, .84, 7);
    const paper = addGroup(THREE, object, 'Desk paper', 0, .98, 0), p = own(paper); p.box(0xfff0d0, -.1, 0, 0, .7, .02, .55); for (let i = 0; i < 4; i++) p.box(INK, -.1, .015, -.16 + i * .1, .52, .005, .022);
    pipe(0x2f5a8a, .48, 1.05, .15, .08, .1, .18, 8); const quill = addGroup(THREE, object, 'Quill', .48, 1.22, .15); own(quill).ball(WHITE, 0, .18, 0, .04, .26, .09).rotation.z = -.3; ball(0xa8262e, .42, 1, -.2, .08, .05, .08);
    return (k, t, phase) => { paper.position.y = .98 + .5 * k * Math.sin(phase * .4) ** 2; paper.rotation.y = .4 * k * Math.sin(phase * .5); quill.rotation.z = .5 * k * Math.sin(phase); };
  });

  set.prop('candelabra', 'Candelabra', P.candelabra, 0, { y: 1.5, radius: .9 }, 'flame', object => {
    const { box, pipe } = own(object); pipe(GOLD, 0, .06, 0, .34, .4, .12, 10); pipe(GOLD, 0, .7, 0, .05, .07, 1.25, 8); box(GOLD, 0, 1.3, 0, .9, .06, .08);
    const flames = [-.42, 0, .42].map((x, i) => { const y = i === 1 ? 1.6 : 1.45; pipe(0xfff0d0, x, y, 0, .07, .07, .42, 8); const flame = addGroup(THREE, object, 'Flame', x, y + .3, 0); own(flame).cone(0xffb830, 0, 0, 0, .08, .24, 7); return flame; });
    return (k, t) => flames.forEach((f, i) => f.scale.set(1 + .5 * k, 1 + .12 * Math.sin(t * 8 + i * 2) + 1.1 * k, 1 + .5 * k));
  });

  set.prop('globe', 'Court globe', P.globe, 0, { y: 1.3, radius: .9 }, 'spin', object => {
    const { pipe } = own(object); pipe(DARK, 0, .08, 0, .45, .5, .16, 12); pipe(GOLD, 0, .55, 0, .07, .1, .8, 8);
    const world = addGroup(THREE, object, 'Court world', 0, 1.45, 0), w = own(world); w.ball(0x4a9ac8, 0, 0, 0, .55); for (let i = 0; i < 12; i++) { const a = i * 2.39996, y = -.7 + 1.4 * (i + .5) / 12, r = Math.sqrt(1 - y * y); w.ball(i % 2 ? 0x8ab860 : 0xc8a860, Math.sin(a) * r * .5, y * .5, Math.cos(a) * r * .5, .14, .11, .14); }
    let angle = 0;
    return (k, t, phase, dt) => { angle += dt * (.2 + 4 * k); world.rotation.y = angle % TAU; };
  });

  return { targets: set.targets, update(dt) { set.update(dt); }, reset() { set.reset(); } };
}
