import { addGroup } from '../../core/geometry.js';
import { createMoonFace } from './moon.js';
import { createModelPlane } from './model-planes.js';
import { TAU, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped round the practice field. Inside the ring the camera turns in, only low things.
export const HOU_PLACES = Object.freeze({
  truck: Object.freeze([13, -6]), ambulance: Object.freeze([12.8, 2]), balloon: Object.freeze([-15, -3]), sock: Object.freeze([-11, -9]), longhorn: Object.freeze([-18, 14]), armadillo: Object.freeze([2.8, 2.2]),
  cap: Object.freeze([-3.4, -2.6]), desk: Object.freeze([-6.6, 1.6]), moon: Object.freeze([-20, -74]),
});
const BULK = [['truck', 3, 2.6], ['ambulance', 2.4, 2.4], ['balloon', 1.6, 6.5], ['sock', 1.2, 5.6], ['longhorn', 2.2, 2.6], ['desk', 1.2, 1.6]];
export const houFriendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - HOU_PLACES[id][0], z - HOU_PLACES[id][1]) < r ? Math.max(top, height) : top), 0);

const INK = 0x2a1f22, WHITE = 0xffffff, DARK = 0x3a4048, RED = 0xd8452e, GOLD = 0xffd23a, TIN = 0xd4dce4;

export function createHoustonFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = HOU_PLACES, set = createPropSet(THREE, scene, sound), state = { moon: 0, spray: 0, cap: null };
  const wheel = (parent, x, y, z, r, w = .22) => { mesh(new THREE.CylinderGeometry(r, r, w, 16).rotateZ(Math.PI / 2), matte(0x2a2e36), x, y, z, 1, 1, 1, parent); mesh(new THREE.CylinderGeometry(r * .5, r * .5, w + .04, 10).rotateZ(Math.PI / 2), matte(TIN), x, y, z, 1, 1, 1, parent); };
  // The red fire truck with a water cannon; its nose looks along +z.
  set.prop('truck', 'Fire truck', P.truck, -1.9, { y: 1.3, radius: 2.4 }, 'siren', object => {
    const car = addGroup(THREE, object, 'Fire truck body'), { box, pipe, ball } = own(car); box(RED, 0, 1.05, -.7, 1.8, 1, 3.2); box(RED, 0, 1.55, 1.55, 1.8, 1.6, 1.3); box(0xbfe8f8, 0, 1.85, 2.22, 1.5, .65, .04); for (const s of [-1, 1]) { box(0xbfe8f8, s * .92, 1.85, 1.55, .04, .6, .9); box(TIN, s * .92, 1.35, -.7, .04, .12, 3); ball(0xfff4b8, s * .6, 1, 2.24, .14, .14, .08); } box(TIN, 0, .62, 2.3, 2, .18, .16); for (let i = 0; i < 6; i++) box(TIN, -.6 + i * .24, 1.85, -1.2, .08, .08, 2); pipe(0xbfbfc8, 0, 1.75, -.2, .34, .34, 1.2, 12).rotation.x = Math.PI / 2;
    const beacon = addGroup(THREE, car, 'Beacon', 0, 2.5, 1.55); own(beacon).ball(0x4a8aff, 0, 0, 0, .18);
    const cannon = addGroup(THREE, car, 'Water cannon', 0, 2.55, -.6), jet = addGroup(THREE, cannon, 'Water jet', 0, 0, 0); own(cannon).pipe(TIN, 0, 0, .4, .12, .16, .9, 10).rotation.x = Math.PI / 2;
    for (let i = 0; i < 9; i++) { const u = (i + 1) / 9; mesh(new THREE.IcosahedronGeometry(.1 + u * .22, 1), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xbfe8ff : 0xe4f6ff, transparent: true, opacity: .75, depthWrite: false }), 0, -u * u * 1.6 + u * .8, .9 + u * 4, 1, 1, 1, jet); }
    for (const s of [-1, 1]) for (const z of [-1.5, 0, 1.6]) wheel(object, s * .95, .48, z, .48);
    return (k, t, phase) => { beacon.scale.setScalar(1 + .7 * Math.max(0, Math.sin(t * 9)) * Math.max(k, state.spray)); const go = Math.max(k, state.spray); jet.visible = go > .04; jet.scale.set(go, go, go); cannon.rotation.y = .12 * Math.sin(t * 3) * go; car.position.y = .06 * k * Math.sin(phase * 1.3) ** 2; };
  });
  set.prop('ambulance', 'Ambulance', P.ambulance, -1.3, { y: 1.3, radius: 2 }, 'honk', object => {
    const car = addGroup(THREE, object, 'Ambulance body'), { box, ball } = own(car); box(WHITE, 0, 1.25, -.4, 1.7, 1.5, 2.6); box(WHITE, 0, 1, 1.4, 1.7, 1, 1); box(0xbfe8f8, 0, 1.65, 1.1, 1.4, .5, .5); for (const s of [-1, 1]) { box(RED, s * .87, 1.45, -.5, .03, .7, .2); box(RED, s * .87, 1.45, -.5, .03, .2, .7); box(0xbfe8f8, s * .87, 1.75, .5, .04, .45, .5); ball(0xfff4b8, s * .55, .95, 1.92, .12, .12, .08); }
    const lamp = addGroup(THREE, car, 'Ambulance lamp', 0, 2.12, .2); own(lamp).ball(RED, 0, 0, 0, .17);
    for (const s of [-1, 1]) for (const z of [-1.2, 1.3]) wheel(object, s * .9, .42, z, .42);
    return (k, t, phase) => { lamp.scale.setScalar(1 + .9 * k * Math.sin(phase * 1.2) ** 2); car.position.y = .08 * k * Math.sin(phase * .9) ** 2; };
  }, { duration: 2.2 });
  set.prop('balloon', 'Weather balloon', P.balloon, 0, { y: 4.6, radius: 1.4 }, 'pop', object => {
    const lift = addGroup(THREE, object, 'Balloon body', 0, 4.8, 0), o = own(lift); o.ball(0xf4f8ff, 0, 0, 0, 1.1, 1.25, 1.1); o.ball(RED, 0, -1.3, 0, .14); const string = own(object).pipe(TIN, 0, 2, 0, .015, .015, 3.6, 4); string.name = 'Balloon string'; own(object).box(0xc08a4c, 0, .2, 0, .7, .4, .7);
    return (k, t, phase) => { lift.position.set(.3 * Math.sin(t * .8) + .5 * k * Math.sin(phase * .3), 4.8 + .2 * Math.sin(t * 1.2) + .8 * k * Math.sin(phase * .4) ** 2, 0); lift.scale.setScalar(1 + .25 * k * Math.sin(phase * .6) ** 2); string.rotation.z = -lift.position.x / 6; };
  });
  set.prop('sock', 'Windsock', P.sock, 0, { y: 4, radius: 1.6 }, 'wind', object => {
    const { pipe, ball, box } = own(object); pipe(WHITE, 0, 2.5, 0, .07, .1, 5, 8); for (const y of [1, 2.2, 3.4]) pipe(RED, 0, y, 0, .1, .105, .4, 8); ball(GOLD, 0, 5.1, 0, .13); box(0x8a96a2, 0, .1, 0, .7, .2, .7);
    const joints = []; let parent = addGroup(THREE, object, 'Sock swivel', 0, 4.7, 0); const swivel = parent;
    for (let i = 0; i < 5; i++) { const link = addGroup(THREE, parent, 'Sock ring', i ? .52 : .1, 0, 0), r = .36 - i * .045; own(link).pipe(i % 2 ? WHITE : 0xff7a2e, .26, 0, 0, r - .045, r, .53, 12).rotation.z = -Math.PI / 2; joints.push(link); parent = link; }
    return (k, t, phase) => { swivel.rotation.y = .5 * Math.sin(t * .7) + .5 * k * Math.sin(phase * .2); joints.forEach((link, i) => { link.rotation.z = -.05 + .1 * Math.sin(t * 3 - i * .8) + .1 * k * Math.sin(phase - i); }); };
  });
  set.prop('longhorn', 'Longhorn', P.longhorn, 2, { y: 1.1, radius: 1.8 }, 'moo', object => {
    const { ball, pipe, box } = own(object); ball(0xc8763a, 0, 1.15, -.1, .55, .55, .95); ball(0xfff4e0, .3, 1.3, .1, .3, .3, .35); for (const [x, z] of [[-.3, .5], [.3, .5], [-.3, -.7], [.3, -.7]]) pipe(0xc8763a, x, .45, z, .13, .11, .9, 8);
    const head = addGroup(THREE, object, 'Longhorn head', 0, 1.55, .9), h = own(head); h.ball(0xc8763a, 0, 0, .15, .28, .32, .3); h.ball(0xfff4e0, 0, -.15, .4, .22, .15, .16); for (const s of [-1, 1]) { h.ball(INK, s * .13, .08, .42, .05, .06, .04); h.pipe(0xf0dcb0, s * .55, .25, .05, .05, .07, .75, 8).rotation.z = Math.PI / 2 - s * .15; h.cone(0xf0dcb0, s * 1.05, .42, .05, .05, .35, 8).rotation.z = -s * .7; }
    const tail = addGroup(THREE, object, 'Longhorn tail', 0, 1.4, -1.02), l = own(tail); l.pipe(0xc8763a, 0, -.35, 0, .03, .03, .7, 5); l.ball(0x6a4428, 0, -.74, 0, .07, .12, .07);
    return (k, t, phase) => { head.rotation.set(.1 * Math.sin(t * .8) - .25 * k, .25 * Math.sin(t * .5), 0); tail.rotation.set(.12, 0, .4 * Math.sin(t * 1.3) + .3 * k * Math.sin(phase * .6)); };
  });
  set.prop('armadillo', 'Armadillo', P.armadillo, -1, { y: .35, radius: .65 }, 'skitter', object => {
    const body = addGroup(THREE, object, 'Armadillo body'), { ball, pipe } = own(body); ball(0xa89484, 0, .26, 0, .26, .22, .36); for (const z of [-.14, 0, .14]) ball(0x8a7668, 0, .3, z, .272, .21, .04); ball(0xc8b0a0, 0, .24, .38, .1, .09, .16); for (const s of [-1, 1]) { ball(INK, s * .05, .3, .48, .022); ball(0xc8b0a0, s * .08, .4, .36, .035, .1, .02); ball(0x8a7668, s * .16, .06, .16, .06, .09, .06); ball(0x8a7668, s * .16, .06, -.18, .06, .09, .06); } pipe(0x8a7668, 0, .2, -.5, .02, .07, .34, 8).rotation.x = -1.3;
    return (k, t, phase) => { body.position.set(0, .35 * k * Math.abs(Math.sin(phase * .7)), 0); body.rotation.set(0, .6 * Math.sin(t * .4) * (1 - k) + k * Math.sin(phase * .3), 0); };
  });
  set.prop('cap', 'Officer cap', P.cap, 0, { y: .5, radius: .6 }, 'kite', object => {
    const hat = addGroup(THREE, object, 'Flying cap', 0, .45, 0), { pipe, ball } = own(hat); pipe(0x2f4a7a, 0, .1, 0, .3, .26, .18, 16); pipe(0x2f4a7a, 0, .21, 0, .34, .34, .04, 16); pipe(INK, 0, 0, .12, .26, .26, .03, 16); ball(GOLD, 0, .1, .28, .05);
    let spin = 0; return (k, t, phase, dt) => { spin += dt * (.4 + 6 * k); if (state.cap) { object.position.set(state.cap.x, 0, state.cap.z); hat.position.y = state.cap.y; } else { object.position.set(P.cap[0], 0, P.cap[1]); hat.position.set(0, .45 + .7 * k * Math.sin(phase * .35) ** 2, 0); } hat.rotation.set(.2 * Math.sin(t) + .5 * k * Math.sin(phase * .5), (spin + (state.cap?.turn ?? 0)) % TAU, .2 * k * Math.sin(phase * .6)); };
  });
  set.prop('desk', 'Desk of papers', P.desk, .7, { y: 1, radius: 1.1 }, 'rustle', object => {
    const { box, pipe } = own(object); box(0xb98250, 0, .9, 0, 1.8, .1, .9); for (const x of [-.8, .8]) for (const z of [-.35, .35]) box(0x7a4e30, x, .45, z, .1, .9, .1); box(0x2f6ac4, .55, 1.02, -.1, .4, .12, .3); pipe(RED, .55, 1.18, -.1, .03, .03, .25, 6); pipe(0xf4f4f8, -.55, 1.04, .1, .1, .09, .18, 10);
    const sheets = [0, 1, 2, 3].map(i => { const one = addGroup(THREE, object, 'Paper', -.4 + i * .28, .97 + i * .004, 0); own(one).box(0xfff8ea, 0, 0, 0, .34, .01, .46); return one; });
    return (k, t, phase) => sheets.forEach((one, i) => { one.position.y = .97 + i * .004 + 1.2 * k * Math.sin(phase * .35 + i * .7) ** 2; one.rotation.set(k * Math.sin(phase * .5 + i), i * .4, k * Math.cos(phase * .4 + i)); });
  });
  // Three little planes cross the sky (the same shapes as Neil's models, grown up).
  const flying = (id, n, [cx, cz], r, y, speed, from) => set.prop(id, 'Flying plane', [cx, cz], 0, { y: 1, radius: 2.6 }, 'whoosh', object => {
    const plane = addGroup(THREE, object, 'Sky plane'); plane.scale.setScalar(2.6); plane.rotation.order = 'YXZ'; createModelPlane(THREE, kit, plane, n); const way = Math.sign(speed); let along = from;
    return (k, t, phase, dt) => { if (!dt) along = from; along += dt * speed; object.position.set(cx + Math.sin(along) * r, y + .5 * Math.sin(t * .6) + 1.4 * k * Math.sin(phase * .35) ** 2, cz + Math.cos(along) * r); object.rotation.y = along + way * Math.PI / 2; plane.rotation.z = -way * .25 + .6 * k * Math.sin(phase * .35); };
  });
  flying('sky-a', 1, [0, -30], 28, 14, .18, 0); flying('sky-b', 5, [8, -38], 34, 19, -.14, 2.4); flying('sky-c', 3, [-6, -26], 38, 24, .1, 3.6);
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 7 }, 'moon', object => {
    object.position.y = 17; object.lookAt(0, 1, 0); object.scale.setScalar(1.35);
    const face = createMoonFace(THREE, kit, object);
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });
  return { state, targets: set.targets, update: set.update, reset() { Object.assign(state, { moon: 0, spray: 0, cap: null }); set.reset(); } };
}
