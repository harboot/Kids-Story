import { addGroup } from '../../core/geometry.js';
import { createMoonFace } from './moon.js';
import { TAU, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped on the shore. The camera turns round Neil at 5.6 (8.2 in portrait): the beach
// things inside that ring stay low.
export const CAPE_PLACES = Object.freeze({
  wagon: Object.freeze([-11, -9.6]), van: Object.freeze([11.6, -8.6]), radio: Object.freeze([3.6, 2]), crab: Object.freeze([-3.4, 2.4]), pelican: Object.freeze([-7.6, -13]), boat: Object.freeze([2, -23]), boat2: Object.freeze([-16, -27]),
  gulls: Object.freeze([-9, -16]), scope: Object.freeze([9.8, -10.8]), moon: Object.freeze([-20, -74]),
});
const BULK = [['wagon', 2.6, 3.4], ['van', 2.4, 2.6], ['radio', .8, .8], ['scope', 1, 2], ['pelican', 1.2, 2]];
export const capeFriendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - CAPE_PLACES[id][0], z - CAPE_PLACES[id][1]) < r ? Math.max(top, height) : top), 0);

const INK = 0x2a1f22, WHITE = 0xffffff, DARK = 0x3a4048, RED = 0xd8452e, GOLD = 0xffd23a, TIN = 0xd4dce4;

export function createCapeFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = CAPE_PLACES, set = createPropSet(THREE, scene, sound), state = { moon: 0, cheer: 0 };
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const wheel = (parent, x, y, z, r, w = .22) => { mesh(new THREE.CylinderGeometry(r, r, w, 16).rotateZ(Math.PI / 2), matte(0x2a2e36), x, y, z, 1, 1, 1, parent); mesh(new THREE.CylinderGeometry(r * .5, r * .5, w + .04, 10).rotateZ(Math.PI / 2), matte(TIN), x, y, z, 1, 1, 1, parent); };
  // A family on the roof of their car.
  set.prop('wagon', 'Family wagon', P.wagon, .7, { y: 1.5, radius: 2.2 }, 'honk', object => {
    const car = addGroup(THREE, object, 'Wagon body'), { box, ball } = own(car), B = 0x3f9ad8; box(B, 0, .85, 0, 1.8, .7, 4); box(B, 0, 1.55, -.3, 1.7, .75, 2.6); box(0x5a3a26, 0, 2, -.3, 1.75, .1, 2.7); for (const s of [-1, 1]) { for (const z of [-1.1, -.3, .5]) box(0xbfe8f8, s * .86, 1.6, z, .04, .5, .66); box(0xb98250, s * .92, .85, 0, .04, .3, 3.4); ball(0xfff4b8, s * .6, .95, 2.02, .14, .14, .08); }
    const riders = [['#e8503a', -.45, -.6], ['#ffd23a', .45, -.2], ['#5fb85a', -.1, .5]].map(([tint, x, z], i) => { const rider = addGroup(THREE, object, 'Rider', x, 2.06, z, Math.PI - .7), o = own(rider), c = new THREE.Color(tint).getHex(); o.ball(c, 0, .28, 0, .22, .3, .2); o.ball(0xf6cfae, 0, .72, 0, .2); o.ball([0x2a1f22, 0x8a4a2a, 0xc89a4a][i], 0, .84, -.03, .21, .15, .19); eyes(o.ball, .07, .74, .18, .03); const arm = addGroup(THREE, rider, 'Rider arm', .22, .42, 0); own(arm).pipe(c, 0, .18, 0, .05, .06, .36, 7); own(arm).ball(0xf6cfae, 0, .4, 0, .07); return { rider, arm }; });
    for (const s of [-1, 1]) for (const z of [-1.3, 1.35]) wheel(object, s * .9, .45, z, .45);
    return (k, t, phase) => { const go = Math.max(k, state.cheer); riders.forEach(({ rider, arm }, i) => { rider.position.y = 2.06 + .25 * go * Math.sin(phase * .5 + i) ** 2; arm.rotation.z = -.5 - .4 * Math.sin(t * 3 + i) - .6 * go * Math.sin(phase + i) ** 2; }); car.position.y = .04 * k * Math.sin(phase * 1.1) ** 2; };
  });
  set.prop('van', 'Ice-cream van', P.van, -.8, { y: 1.4, radius: 2 }, 'pop', object => {
    const car = addGroup(THREE, object, 'Van body'), { box, ball, cone } = own(car); box(0xfff4f0, 0, 1.25, -.3, 1.8, 1.6, 2.8); box(0xf08ab0, 0, .75, -.3, 1.82, .24, 2.82); box(0xfff4f0, 0, 1, 1.5, 1.7, 1, .9); box(0xbfe8f8, 0, 1.55, 1.3, 1.5, .5, .6); box(0x8ad8c8, .92, 1.5, -.3, .04, .7, 1.6); for (let i = 0; i < 6; i++) box(i % 2 ? WHITE : 0xf08ab0, 1.15, 2, -.98 + i * .27, .5, .06, .27).rotation.z = -.4; for (const s of [-1, 1]) ball(0xfff4b8, s * .55, .9, 1.98, .12, .12, .08);
    const top = addGroup(THREE, car, 'Giant cone', 0, 2.55, -.3); const o = own(top); o.cone(0xe0a860, 0, 0, 0, .34, .8, 10).rotation.x = Math.PI; o.ball(0xf08ab0, 0, .5, 0, .4); o.ball(0xffe6b0, 0, .9, 0, .3); o.ball(RED, 0, 1.2, 0, .1);
    for (const s of [-1, 1]) for (const z of [-1.1, 1.3]) wheel(object, s * .92, .42, z, .42);
    return (k, t, phase) => { top.rotation.y = t * .5 + k * Math.sin(phase * .4) * 2; top.position.y = 2.55 + .4 * k * Math.sin(phase * .5) ** 2; };
  }, { duration: 2.2 });
  set.prop('radio', 'Beach radio', P.radio, -.6, { y: .5, radius: .75 }, 'radiotalk', object => {
    const body = addGroup(THREE, object, 'Radio case'), { box, pipe, ball } = own(body); box(0xc8452e, 0, .34, 0, .9, .56, .32); box(TIN, -.2, .34, .17, .38, .38, .02); for (let i = 0; i < 4; i++) box(DARK, -.2, .22 + i * .08, .185, .34, .025, .01); box(0xfff4dc, .22, .42, .17, .32, .14, .02); for (const x of [.13, .31]) ball(GOLD, x, .22, .17, .06, .06, .04); pipe(TIN, .3, .9, 0, .015, .015, .6, 5).rotation.z = -.4;
    return (k, t, phase) => { body.scale.set(1 + .08 * k * Math.sin(phase * 1), 1 + .08 * k * Math.sin(phase * 1 + 1.6), 1); body.position.y = .15 * k * Math.abs(Math.sin(phase * .7)); };
  });
  set.prop('crab', 'Crab', P.crab, .5, { y: .3, radius: .7 }, 'skitter', object => {
    const crab = addGroup(THREE, object, 'Crab body'), { ball, box } = own(crab); ball(0xf0663a, 0, .24, 0, .3, .17, .22); for (const s of [-1, 1]) { box(0xf0663a, s * .12, .42, .12, .04, .16, .04); for (let i = 0; i < 3; i++) box(0xd8502a, s * .34, .1, -.12 + i * .12, .24, .04, .05).rotation.z = -s * .6; } eyes(ball, .12, .52, .14, .045);
    const claws = [-1, 1].map(s => { const claw = addGroup(THREE, crab, 'Crab claw', s * .32, .24, .16); own(claw).ball(0xf0663a, s * .08, .1, .04, .11, .14, .08); return { claw, s }; });
    return (k, t, phase) => { crab.position.x = .5 * Math.sin(t * .7) + .6 * k * Math.sin(phase * .4); for (const { claw, s } of claws) claw.rotation.z = -s * (.2 + .2 * Math.sin(t * 2) + .7 * k * Math.sin(phase * .9) ** 2); };
  });
  set.prop('pelican', 'Pelican', P.pelican, .5, { y: 1, radius: 1.1 }, 'quack', object => {
    own(object).pipe(0x8a6a48, 0, .45, 0, .18, .24, .9, 8); const bird = addGroup(THREE, object, 'Pelican body', 0, .9, 0), { ball, box } = own(bird); ball(0xc8b8a8, 0, .32, -.08, .3, .28, .42); box(0xf0a030, .12, .06, .06, .08, .1, .14); box(0xf0a030, -.12, .06, .06, .08, .1, .14);
    const head = addGroup(THREE, bird, 'Pelican head', 0, .62, .22), h = own(head); h.ball(0xf4ecd8, 0, .08, 0, .16); h.ball(0xf0a030, 0, -.02, .36, .09, .1, .34); h.ball(0xf0c060, 0, -.1, .28, .07, .12, .22); eyes(h.ball, .1, .14, .11, .032);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Pelican wing', s * .28, .42, -.08); own(wing).ball(0x9a8a7a, s * .05, -.1, -.05, .06, .2, .36); return { wing, s }; });
    return (k, t, phase) => { head.rotation.set(.14 * Math.sin(t) - .5 * k * Math.abs(Math.sin(phase * .4)), .4 * Math.sin(t * .5), 0); for (const { wing, s } of wings) wing.rotation.z = s * k * (.8 + .5 * Math.sin(phase * 1.1)); bird.position.y = .9 + .5 * k * Math.sin(phase * .35) ** 2; };
  });
  const boat = (id, at, tint, sail) => set.prop(id, 'Boat', at, at[0] < 0 ? .5 : -.7, { y: 1.2, radius: 1.8 }, 'horn', object => {
    const hull = addGroup(THREE, object, 'Boat hull'), { box, ball, pipe, cone } = own(hull); ball(tint, 0, .22, 0, .75, .45, 1.8); box(WHITE, 0, .52, 0, 1.2, .14, 2.6); box(WHITE, 0, .9, -.5, .8, .6, 1); box(0xbfe8f8, 0, .95, .02, .66, .3, .04); pipe(DARK, 0, 1.9, .35, .04, .05, 2.6, 6); cone(sail, 0, 2, .9, .7, 2, 3).scale.x = .1;
    return (k, t, phase) => { hull.position.y = .08 * Math.sin(t * 1.1) + .3 * k * Math.sin(phase * .5) ** 2; hull.rotation.z = .06 * Math.sin(t * .9) + .1 * k * Math.sin(phase * .6); };
  });
  boat('boat-1', P.boat, RED, WHITE); boat('boat-2', P.boat2, 0x2f6ac4, GOLD);
  set.prop('gulls', 'Seagulls', P.gulls, 0, { y: 0, radius: 2.6 }, 'gull', object => {
    object.position.y = 6.5; const flock = addGroup(THREE, object, 'Gull flock'); const birds = [0, 1, 2, 3, 4].map(i => { const bird = addGroup(THREE, flock, 'Gull', 2.2 * Math.sin(i * 2.4), .6 * Math.sin(i * 1.7), 2.2 * Math.cos(i * 2.4)), o = own(bird); o.ball(WHITE, 0, 0, 0, .12, .11, .3); o.ball(0xffa030, 0, 0, .34, .035, .03, .08); return { wings: [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Gull wing', s * .08, .02, 0); own(wing).ball(TIN, s * .3, 0, -.03, .32, .02, .1); return { wing, s }; }), bird }; });
    let turn = 0; return (k, t, phase, dt) => { turn = (turn + dt * (.3 + 1.6 * k)) % TAU; flock.rotation.y = turn; flock.position.y = 1.6 * k * Math.sin(phase * .3) ** 2; birds.forEach(({ wings }, i) => wings.forEach(({ wing, s }) => { wing.rotation.z = s * .5 * Math.sin(t * 5 + i); })); };
  });
  set.prop('scope', 'Spyglass', P.scope, 2.6, { y: 1.3, radius: .9 }, 'click', object => {
    for (const [x, z] of [[-.3, .2], [.3, .2], [0, -.35]]) { const leg = own(object).pipe(0x8a5a38, x / 2, .6, z / 2, .03, .04, 1.3, 6); leg.rotation.set(-z * .5, 0, x * .5); }
    const head = addGroup(THREE, object, 'Spyglass tube', 0, 1.3, 0), h = own(head); h.pipe(0xd8a030, 0, 0, .1, .15, .18, 1, 14).rotation.x = Math.PI / 2; h.pipe(DARK, 0, 0, .62, .17, .17, .1, 14).rotation.x = Math.PI / 2; h.pipe(DARK, 0, 0, -.44, .08, .1, .16, 10).rotation.x = Math.PI / 2; head.rotation.x = -.3;
    return (k, t, phase) => { head.rotation.set(-.3 - .35 * k * Math.sin(phase * .3) ** 2, .4 * Math.sin(t * .4) + .8 * k * Math.sin(phase * .25), 0); };
  });
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 7 }, 'moon', object => {
    object.position.y = 20; object.lookAt(0, 1, 0); object.scale.setScalar(1.6);
    const face = createMoonFace(THREE, kit, object);
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });
  return { state, targets: set.targets, update: set.update, reset() { Object.assign(state, { moon: 0, cheer: 0 }); set.reset(); } };
}
