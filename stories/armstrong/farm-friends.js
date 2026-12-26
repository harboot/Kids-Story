import { addGroup } from '../../core/geometry.js';
import { createMoonFace } from './moon.js';
import { TAU, chance, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped on the farm in the evening.
export const FARM_PLACES = Object.freeze({ scope: Object.freeze([2.4, -3.4]), cow: Object.freeze([-10.6, -8.4]), tractor: Object.freeze([10.4, -8]), fire: Object.freeze([-2.6, -5.4]), lantern: Object.freeze([4.8, 3.2]), dog: Object.freeze([-3.2, 3.6]), owl: Object.freeze([7.4, -11]), jar: Object.freeze([2.4, 3]), moon: Object.freeze([-18, -60]) });
const BULK = [['scope', 1, 2], ['cow', 2, 2.4], ['tractor', 2.2, 2.8], ['fire', 1.2, 1.3], ['lantern', .7, 2.4], ['owl', 1, 4]];
export const farmFriendsGround = (x, z) => BULK.reduce((top, [id, r, h]) => (Math.hypot(x - FARM_PLACES[id][0], z - FARM_PLACES[id][1]) < r ? Math.max(top, h) : top), 0);

const INK = 0x2a1f22, WHITE = 0xffffff, GOLD = 0xffd23a, RED = 0xd8452e, TIN = 0xd4dce4, DARK = 0x3a4048, WOOD = 0x8a5a38;

export function createFarmFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = FARM_PLACES, set = createPropSet(THREE, scene, sound), state = { moon: 0, glow: 0 };
  const glowing = tint => new THREE.MeshBasicMaterial({ color: tint });
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  set.prop('telescope', 'Telescope', P.scope, -.4, { y: 1.3, radius: .9 }, 'click', object => {
    for (const [x, z] of [[-.3, .2], [.3, .2], [0, -.35]]) own(object).pipe(WOOD, x / 2, .6, z / 2, .03, .04, 1.3, 6).rotation.set(-z * .5, 0, x * .5);
    const head = addGroup(THREE, object, 'Telescope tube', 0, 1.35, 0), h = own(head); h.pipe(0xf4f6fa, 0, 0, -.1, .17, .14, 1.2, 14).rotation.x = Math.PI / 2; h.pipe(0x2f5a9a, 0, 0, -.74, .2, .2, .12, 14).rotation.x = Math.PI / 2; h.pipe(DARK, 0, 0, .58, .08, .1, .18, 10).rotation.x = Math.PI / 2; head.rotation.x = .5;
    return (k, t, phase) => head.rotation.set(.5 + .25 * k * Math.sin(phase * .3) ** 2, .15 * Math.sin(t * .4) + .7 * k * Math.sin(phase * .25), 0);
  });
  set.prop('cow', 'Cow', P.cow, .9, { y: 1.2, radius: 1.8 }, 'moo', object => {
    const cow = addGroup(THREE, object, 'Cow body'), { ball, pipe } = own(cow); ball(0xf4f0e8, 0, 1.15, -.2, .75, .7, 1.15); for (const [x, y, z, r] of [[.6, 1.4, -.5, .35], [-.62, 1.1, .1, .3], [.2, 1.75, .2, .28]]) ball(INK, x, y, z, r * .6, r, r); for (const x of [-.4, .4]) for (const z of [-.95, .5]) pipe(0xf4f0e8, x, .4, z, .13, .15, .8, 8); ball(0xf0a0a8, 0, .62, -.3, .25, .18, .3);
    const head = addGroup(THREE, cow, 'Cow head', 0, 1.55, .85), h = own(head); h.ball(0xf4f0e8, 0, .1, .15, .4, .42, .38); h.ball(0xf0a0a8, 0, -.08, .45, .3, .2, .2); for (const s of [-1, 1]) { h.ball(INK, s * .1, -.08, .64, .04); h.ball(0xf4f0e8, s * .46, .22, .05, .2, .08, .1); h.cone(0xf0d8a0, s * .22, .52, .1, .07, .22, 8); } eyes(h.ball, .17, .24, .47, .06);
    return (k, t, phase) => { head.rotation.set(.1 * Math.sin(t * .8) - .35 * k * Math.abs(Math.sin(phase * .25)), .2 * Math.sin(t * .4), 0); };
  });
  set.prop('tractor', 'Tractor', P.tractor, -.8, { y: 1.4, radius: 1.9 }, 'honk', object => {
    const body = addGroup(THREE, object, 'Tractor body'), { box, pipe, ball } = own(body); box(0x3a9a4a, 0, 1.15, .5, .9, .8, 1.8); box(0x3a9a4a, 0, 1.3, -.6, 1.4, .3, 1); box(DARK, 0, 1.8, -.85, .6, .7, .15); pipe(DARK, .3, 2, 1, .07, .07, 1, 8); pipe(DARK, 0, 1.9, -.2, .03, .03, .7, 6).rotation.x = -.6; for (const s of [-1, 1]) ball(0xfff4b8, s * .25, 1.3, 1.42, .1);
    for (const s of [-1, 1]) for (const [z, r] of [[-.7, .8], [1.05, .42]]) { mesh(new THREE.CylinderGeometry(r, r, .3, 18).rotateZ(Math.PI / 2), kit.matte(0x2a2e36), s * .82, r, z, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(r * .5, r * .5, .34, 12).rotateZ(Math.PI / 2), kit.matte(GOLD), s * .82, r, z, 1, 1, 1, object); }
    const puff = addGroup(THREE, body, 'Tractor smoke', .3, 2.6, 1); for (let i = 0; i < 3; i++) own(puff).ball(TIN, .1 * i, .3 * i, 0, .12 + .05 * i);
    return (k, t, phase) => { puff.visible = k > .05; puff.scale.setScalar(Math.max(.001, k * (1 + .2 * Math.sin(phase)))); body.position.y = .05 * k * Math.sin(phase * 1.2) ** 2; };
  });
  set.prop('campfire', 'Campfire', P.fire, 0, { y: .5, radius: 1 }, 'pop', object => {
    const { pipe, ball } = own(object); for (let i = 0; i < 4; i++) { const log = pipe(WOOD, 0, .18, 0, .11, .11, 1.3, 8); log.rotation.set(Math.PI / 2, 0, 0); log.rotation.z = i * Math.PI / 4; } for (let i = 0; i < 10; i++) ball(0x8a8f9a, Math.sin(i * TAU / 10) * .8, .1, Math.cos(i * TAU / 10) * .8, .18, .13, .18);
    const flames = addGroup(THREE, object, 'Fire flames', 0, .25, 0); for (const [x, z, r, h, tint] of [[0, 0, .34, 1, 0xff7a2e], [.14, .1, .22, .75, 0xffd23a], [-.15, -.05, .2, .65, 0xfff0a0]]) mesh(new THREE.ConeGeometry(r, h, 7), glowing(tint), x, h / 2, z, 1, 1, 1, flames);
    return (k, t, phase) => flames.scale.set(1 + .2 * k, 1 + .12 * Math.sin(t * 9) + .6 * k * Math.sin(phase * .5) ** 2, 1 + .2 * k);
  });
  set.prop('lantern', 'Lantern', P.lantern, 0, { y: 1.6, radius: .7 }, 'twinkle', object => {
    own(object).pipe(WOOD, 0, .9, 0, .06, .08, 1.8, 8); own(object).box(WOOD, .2, 1.8, 0, .5, .08, .08);
    const lamp = addGroup(THREE, object, 'Lamp body', .4, 1.74, 0); own(lamp).box(DARK, 0, -.05, 0, .34, .08, .34); mesh(new THREE.BoxGeometry(.28, .38, .28), glowing(0xffe070), 0, -.28, 0, 1, 1, 1, lamp); own(lamp).box(DARK, 0, -.5, 0, .34, .07, .34);
    return (k, t, phase) => { lamp.rotation.z = .08 * Math.sin(t) + .3 * k * Math.sin(phase * .4); };
  });
  set.prop('dog', 'Farm dog', P.dog, 2.4, { y: .6, radius: .9 }, 'woof', object => {
    const dog = addGroup(THREE, object, 'Dog body'), { ball, pipe } = own(dog), C = 0xc8905a; ball(C, 0, .5, -.1, .3, .3, .52); for (const x of [-.18, .18]) for (const z of [-.45, .25]) pipe(C, x, .2, z, .07, .08, .42, 7);
    const head = addGroup(THREE, dog, 'Dog head', 0, .85, .35), h = own(head); h.ball(C, 0, .05, .05, .28); h.ball(0xf0d8b0, 0, -.04, .3, .16, .12, .16); h.ball(INK, 0, .02, .45, .05); for (const s of [-1, 1]) h.ball(0x8a5a30, s * .26, .08, 0, .09, .22, .12); eyes(h.ball, .11, .12, .29, .045);
    const tail = addGroup(THREE, dog, 'Dog tail', 0, .65, -.58); own(tail).pipe(C, 0, .2, -.06, .04, .07, .44, 6).rotation.x = -.4;
    return (k, t, phase) => { tail.rotation.z = (.3 + .4 * k) * Math.sin(t * 6); head.rotation.z = .1 * Math.sin(t * .7); dog.position.y = .35 * k * Math.abs(Math.sin(phase * .45)); };
  });
  set.prop('owl', 'Owl', P.owl, -.3, { y: 3.2, radius: 1 }, 'hoot', object => {
    own(object).pipe(WOOD, 0, 1.35, 0, .12, .18, 2.7, 8);
    const owl = addGroup(THREE, object, 'Owl body', 0, 3.1, 0), { ball, cone } = own(owl); ball(0x9a7048, 0, 0, 0, .4, .5, .36); ball(0xe8d0a8, 0, -.08, .25, .26, .32, .16); for (const s of [-1, 1]) { ball(WHITE, s * .14, .2, .32, .14); ball(INK, s * .14, .2, .45, .065); cone(0x7a5638, s * .26, .48, 0, .09, .22, 6); } cone(0xf0a030, 0, .05, .45, .06, .14, 6).rotation.x = Math.PI / 2 + .5;
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, owl, 'Owl wing', s * .36, .1, 0); own(wing).ball(0x7a5638, s * .04, -.2, 0, .1, .34, .24); return { wing, s }; });
    return (k, t, phase) => { owl.rotation.y = .5 * Math.sin(t * .4); for (const { wing, s } of wings) wing.rotation.z = s * k * (.8 + .5 * Math.sin(phase * 1.2)); };
  });
  set.prop('jar', 'Firefly jar', P.jar, 0, { y: .5, radius: .7 }, 'sparkle', object => {
    mesh(new THREE.CylinderGeometry(.34, .34, .75, 16, 1, true), lambert(THREE, 0xbfe8f8, { transparent: true, opacity: .35, side: THREE.DoubleSide }), 0, .4, 0, 1, 1, 1, object); own(object).pipe(WOOD, 0, .82, 0, .36, .36, .1, 16); own(object).pipe(TIN, 0, .04, 0, .35, .35, .08, 16);
    const bugs = addGroup(THREE, object, 'Jar fireflies', 0, .4, 0); for (let i = 0; i < 7; i++) mesh(new THREE.IcosahedronGeometry(.05, 0), glowing(0xeaff70), .2 * Math.sin(i * 2.4), -.22 + i * .075, .2 * Math.cos(i * 2.4), 1, 1, 1, bugs);
    return (k, t) => { bugs.rotation.y = t * .8 % TAU; bugs.scale.setScalar(1 + .25 * Math.sin(t * 3) * k); };
  });
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 8 }, 'moon', object => {
    object.position.y = 17; object.lookAt(0, 2, 0); object.scale.setScalar(2);
    const face = createMoonFace(THREE, kit, object, { glow: 0xfff0c0 });
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });
  // Fireflies drifting over the yard; `state.glow` lifts them high.
  const flies = addGroup(THREE, scene, 'Fireflies'), swarm = Array.from({ length: 36 }, (_, i) => { const one = mesh(new THREE.IcosahedronGeometry(.055, 0), glowing(0xeaff70), 0, 0, 0, 1, 1, 1, flies); one.name = 'Firefly'; return { one, a: chance(i) * TAU, r: 2.6 + 9 * chance(i + 40), h: .5 + 2.4 * chance(i + 80) }; });
  let time = 0;
  const drift = dt => { time += dt; swarm.forEach(({ one, a, r, h }, i) => { one.position.set(Math.sin(a + .06 * Math.sin(time * .4 + i)) * r, h + .3 * Math.sin(time * 1.3 + i) + 1.6 * state.glow, Math.cos(a + .06 * Math.cos(time * .5 + i)) * r); one.scale.setScalar(.6 + .5 * Math.sin(time * 3 + i * 2) ** 2 + state.glow); }); };
  return { state, targets: set.targets, update(dt) { set.update(dt); drift(dt); }, reset() { Object.assign(state, { moon: 0, glow: 0 }); set.reset(); time = 0; drift(0); } };
}
