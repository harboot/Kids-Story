import { addGroup } from '../../core/geometry.js';
import { TAU, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped on the airfield. The camera turns round Neil at 5.6 (8.2 in portrait):
// what stands inside that ring stays low.
export const FIELD_PLACES = Object.freeze({
  dog: Object.freeze([3.1, 1.9]), picnic: Object.freeze([-3.3, 2.4]), hen: Object.freeze([3.2, -3.1]),
  windsock: Object.freeze([-10.6, -2.2]), cow: Object.freeze([-15, -1.2]), biplane: Object.freeze([12.6, -2.8]), car: Object.freeze([-6, 11.4]),
  lemonade: Object.freeze([10.6, 4.2]), booth: Object.freeze([4.4, 11.4]), kite: Object.freeze([-12.6, 9.6]), moon: Object.freeze([20, -74]),
});
const BULK = [['dog', .9, .9], ['picnic', 1.1, .7], ['hen', .8, .7], ['windsock', 1.2, 5.6], ['cow', 2, 2.4], ['biplane', 3.1, 3], ['car', 2.6, 2.2], ['lemonade', 2, 3.2], ['booth', 1.6, 3.6]];
export const friendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - FIELD_PLACES[id][0], z - FIELD_PLACES[id][1]) < r ? Math.max(top, height) : top), 0);

const INK = 0x2a1f22, WHITE = 0xffffff, WOOD = 0xb98250, DARK = 0x7a4e30, RED = 0xd8452e, GOLD = 0xffd23a;

export function createAirfieldFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = FIELD_PLACES, set = createPropSet(THREE, scene, sound), state = { moon: 0, biplane: 0 }; // set by the scene
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const wheel = (parent, x, y, z, r, w = .16) => { mesh(new THREE.CylinderGeometry(r, r, w, 16).rotateZ(Math.PI / 2), matte(0x3a4048), x, y, z, 1, 1, 1, parent); mesh(new THREE.CylinderGeometry(r * .5, r * .5, w + .04, 12).rotateZ(Math.PI / 2), matte(0xf4ead2), x, y, z, 1, 1, 1, parent); };

  // A spotted dog who loves the noise.
  set.prop('dog', 'Dog', P.dog, -.7, { y: .5, radius: .85 }, 'bark', object => {
    const body = addGroup(THREE, object, 'Dog body'), { ball, pipe, box } = own(body); ball(0xfff4e4, 0, .48, -.05, .24, .24, .4); ball(0xb8763c, .08, .6, -.18, .18, .14, .2); for (const [x, z] of [[-.14, .2], [.14, .2], [-.14, -.3], [.14, -.3]]) { pipe(0xfff4e4, x, .18, z, .06, .06, .36, 7); ball(0xfff4e4, x, .05, z + .04, .075, .05, .1); } pipe(RED, 0, .66, .24, .17, .17, .06, 12);
    const head = addGroup(THREE, body, 'Dog head', 0, .84, .34), h = own(head); h.ball(0xfff4e4, 0, 0, 0, .25, .23, .22); h.ball(0xb8763c, -.12, .06, .05, .14, .15, .16); h.ball(0xfff4e4, 0, -.07, .2, .13, .1, .13); h.ball(INK, 0, -.02, .32, .05, .04, .035); h.ball(0xf08a8a, .03, -.16, .24, .05, .02, .07); eyes(h.ball, .1, .06, .19, .034); for (const s of [-1, 1]) h.ball(0x9a5c2c, s * .24, -.02, -.02, .06, .17, .1);
    const tail = addGroup(THREE, body, 'Dog tail', 0, .58, -.42); own(tail).ball(0xb8763c, 0, .16, -.08, .06, .2, .06); box(GOLD, 0, .58, .4, .07, .08, .02);
    return (k, t, phase) => { body.position.y = .34 * k * Math.sin(phase * .55) ** 2; head.rotation.set(-.24 * k, .3 * Math.sin(t * .7), .1 * Math.sin(t * .9)); tail.rotation.z = (.45 + .4 * k) * Math.sin(phase * .8); };
  });

  // The family's picnic on a checked cloth.
  set.prop('picnic', 'Picnic', P.picnic, .4, { y: .4, radius: .95 }, 'picnic', object => {
    const { box, ball, pipe } = own(object); for (let i = 0; i < 25; i++) box(i % 2 ? 0xe8503a : WHITE, -.72 + i % 5 * .36, .03, -.72 + Math.floor(i / 5) * .36, .36, .03, .36);
    pipe(0xc08a4c, -.3, .26, -.25, .4, .32, .4, 14); mesh(new THREE.TorusGeometry(.36, .035, 6, 18, Math.PI), matte(0x9a6a38), -.3, .44, -.25, 1, 1, 1, object); ball(0xe0a860, -.32, .5, -.25, .1, .1, .26);
    const treats = [['Apple', .3, .16, .3, o => { o.ball(0xe8402e, 0, 0, 0, .13); o.pipe(DARK, 0, .15, 0, .012, .012, .08, 4); o.ball(0x5fb85a, .05, .17, 0, .05, .02, .03); }], ['Sandwich', .38, .12, -.2, o => { o.box(0xf0cc8a, 0, 0, 0, .3, .05, .26); o.box(0x76b94c, 0, .045, 0, .32, .03, .28); o.box(RED, 0, .07, 0, .3, .03, .25); o.box(0xf0cc8a, 0, .11, 0, .3, .05, .26); }], ['Pie', -.25, .1, .42, o => { o.pipe(0xd89a4a, 0, 0, 0, .24, .18, .12, 14); o.pipe(0xc8453a, 0, .055, 0, .2, .2, .03, 14); for (const r of [0, Math.PI / 2]) o.box(0xf0cc8a, 0, .08, 0, .4, .02, .05).rotation.y = r; }]].map(([name, x, y, z, build]) => { const one = addGroup(THREE, object, name, x, y, z); build(own(one)); return { one, y }; });
    return (k, t, phase) => treats.forEach(({ one, y }, i) => { one.position.y = y + .6 * k * Math.sin(phase * .5 + i * .8) ** 2; one.rotation.y = 1.2 * k * Math.sin(phase * .4 + i); });
  });

  // A curious hen from the farm next door.
  set.prop('hen', 'Hen', P.hen, -.5, { y: .4, radius: .75 }, 'cluck', object => {
    const hen = addGroup(THREE, object, 'Hen body'), { ball, box, cone } = own(hen); ball(0xf4e6cc, 0, .36, 0, .25, .24, .32); ball(0xe0c49a, 0, .5, -.3, .1, .18, .12); for (const s of [-1, 1]) { box(0xff9a2e, s * .09, .08, .02, .035, .18, .035); box(0xff9a2e, s * .09, .02, .07, .1, .025, .14); }
    const head = addGroup(THREE, hen, 'Hen head', 0, .62, .22), h = own(head); h.ball(0xf4e6cc, 0, 0, 0, .13, .15, .13); h.cone(0xffb52e, 0, -.01, .17, .045, .12, 5).rotation.x = Math.PI / 2; for (const z of [-.05, .03, .1]) h.ball(RED, 0, .15, z - .02, .03, .06, .045); h.ball(RED, 0, -.1, .12, .03, .05, .03); eyes(h.ball, .085, .04, .09, .022); cone(0xe0c49a, 0, .52, -.36, .1, .24, 6).rotation.x = -.8;
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, hen, 'Hen wing', s * .22, .44, 0); own(wing).ball(0xe0c49a, s * .03, -.08, -.02, .05, .13, .2); return { wing, s }; });
    return (k, t, phase) => { hen.position.y = .4 * k * Math.sin(phase * .5) ** 2; head.rotation.set(.3 * Math.max(0, Math.sin(t * 1.1)) * (1 - k), .3 * Math.sin(t * .6), 0); for (const { wing, s } of wings) wing.rotation.z = s * k * (.7 + .5 * Math.sin(phase * 1.2)); };
  });

  // The windsock shows where the wind comes from.
  set.prop('windsock', 'Windsock', P.windsock, 0, { y: 4, radius: 1.8 }, 'wind', object => {
    const { pipe, ball, box } = own(object); pipe(WHITE, 0, 2.5, 0, .07, .1, 5, 8); for (const y of [1, 2.2, 3.4]) pipe(RED, 0, y, 0, .1, .105, .4, 8); ball(GOLD, 0, 5.08, 0, .13); box(0x8a96a2, 0, .1, 0, .7, .2, .7);
    const joints = []; let parent = addGroup(THREE, object, 'Windsock swivel', 0, 4.7, 0);
    const swivel = parent; for (let i = 0; i < 5; i++) { const link = addGroup(THREE, parent, 'Windsock ring', i ? .52 : .1, 0, 0), r = .36 - i * .045; const one = own(link).pipe(i % 2 ? WHITE : 0xff7a2e, .26, 0, 0, r - .045, r, .53, 12); one.rotation.z = -Math.PI / 2; joints.push(link); parent = link; }
    return (k, t, phase) => { swivel.rotation.y = .35 * Math.sin(t * .5) + .5 * k * Math.sin(phase * .2); joints.forEach((link, i) => { link.rotation.z = -.13 * (1 - k) + .07 * Math.sin(t * 2.4 - i * .8) + .1 * k * Math.sin(phase - i); }); };
  });

  // A cow behind the fence, chewing.
  set.prop('cow', 'Cow', P.cow, 1.3, { y: 1.1, radius: 1.6 }, 'moo', object => {
    const { ball, pipe, box } = own(object); ball(0xfff8ee, 0, 1.15, -.1, .55, .55, .95); for (const [x, y, z, a] of [[.4, 1.3, .2, .3], [-.42, 1.2, -.4, .32], [.36, 1.1, -.6, .24], [0, 1.6, -.2, .34]]) ball(0x4a3a36, x, y, z, a * .75, a * .6, a); for (const [x, z] of [[-.3, .5], [.3, .5], [-.3, -.7], [.3, -.7]]) { pipe(0xfff8ee, x, .45, z, .13, .11, .9, 8); pipe(0x4a3a36, x, .09, z, .12, .14, .18, 8); } ball(0xf4a8a0, 0, .7, -.45, .24, .18, .26);
    const head = addGroup(THREE, object, 'Cow head', 0, 1.5, .9), h = own(head); h.ball(0xfff8ee, 0, .08, .16, .3, .34, .32); h.ball(0x4a3a36, .16, .16, .2, .17, .2, .22); h.ball(0xf4b8ae, 0, -.12, .42, .24, .17, .17); for (const s of [-1, 1]) { h.ball(INK, s * .09, -.1, .58, .03, .035, .02); h.ball(0x4a3a36, s * .38, .16, .04, .17, .08, .06); h.cone(0xf0dcb0, s * .19, .46, .08, .055, .22, 6).rotation.z = -s * .35; } eyes(h.ball, .16, .16, .42, .045); box(RED, 0, 1.2, .82, .5, .1, .1); ball(GOLD, 0, 1.04, .92, .11);
    const tail = addGroup(THREE, object, 'Cow tail', 0, 1.4, -1.02), l = own(tail); l.pipe(0xfff8ee, 0, -.35, 0, .03, .03, .7, 5); l.ball(0x4a3a36, 0, -.74, 0, .07, .12, .07);
    return (k, t, phase) => { head.rotation.set(.12 * Math.sin(t * .8) - .3 * k, .22 * Math.sin(t * .45), .05 * Math.sin(t * 2.2)); tail.rotation.set(.12, 0, .4 * Math.sin(t * 1.3) + .3 * k * Math.sin(phase * .6)); };
  });

  // A yellow biplane waiting before the hangar.
  set.prop('biplane', 'Yellow biplane', P.biplane, -1.1, { y: 1.4, radius: 2.4 }, 'engine', object => {
    const plane = addGroup(THREE, object, 'Biplane body'), { ball, box, pipe } = own(plane), Y = 0xffc42e, B = 0x2f6ac4; plane.rotation.order = 'YXZ';
    pipe(Y, 0, 1.15, .7, .48, .52, 1.6, 12).rotation.x = Math.PI / 2; pipe(Y, 0, 1.15, -1.1, .52, .2, 2.2, 12).rotation.x = Math.PI / 2; pipe(0x3a4048, 0, 1.15, 1.6, .42, .48, .24, 12).rotation.x = Math.PI / 2; for (const s of [-1, 1]) box(B, s * .5, 1.15, -.2, .06, .14, 2.6);
    box(Y, 0, .82, .6, 5.2, .12, 1); box(Y, 0, 2.25, .75, 5.6, .12, 1.05); for (const s of [-1, 1]) { box(B, s * 2.55, 2.26, .75, .36, .13, 1.06); box(B, s * 2.35, .83, .6, .36, .13, 1.01); for (const x of [.55, 2]) for (const z of [.35, .95]) box(DARK, s * x, 1.55, z, .06, 1.4, .06); box(0x8a96a2, s * .5, .62, .9, .07, .6, .1); wheel(plane, s * .62, .36, .95, .36); }
    ball(0x5a3a26, 0, 1.6, .05, .34, .1, .4); ball(0x5a3a26, 0, 1.6, -.75, .3, .1, .36); box(0xbfe8f8, 0, 1.82, .42, .5, .26, .05).rotation.x = -.4; box(Y, 0, 1.25, -2.1, 1.7, .08, .6); box(B, 0, 1.65, -2.15, .09, .8, .6); ball(B, 0, 2, -2.15, .05, .18, .3); ball(RED, 0, 1.15, 1.78, .16, .16, .2);
    const blades = new THREE.Mesh(new THREE.BoxGeometry(.16, 1.5, .05), lambert(THREE, 0x8a5a34)); blades.name = 'Biplane propeller'; blades.position.set(0, 1.15, 1.8); plane.add(blades);
    return (k, t, phase, dt) => { const go = Math.max(k, state.biplane); blades.rotation.z += dt * 15 * go; plane.position.y = .16 * go * Math.sin(phase * .5) ** 2; plane.rotation.z = .05 * go * Math.sin(phase * .7); };
  });

  // The family car of the 1930s.
  set.prop('car', 'Family car', P.car, 1.9, { y: 1, radius: 1.9 }, 'honk', object => {
    const car = addGroup(THREE, object, 'Car body'), { box, ball, pipe } = own(car), G = 0x3f7a6a; box(G, 0, .95, -.5, 1.5, .7, 2); box(G, 0, .9, 1, 1, .6, 1.2); box(G, 0, 1.6, -.6, 1.4, .8, 1.6); box(0x3a4048, 0, 2.05, -.6, 1.55, .12, 1.8); for (const s of [-1, 1]) { for (const z of [-1, -.2]) box(0xbfe8f8, s * .71, 1.62, z, .04, .5, .6); box(0x3a4048, s * .85, .5, 0, .3, .08, 2); for (const z of [-1.05, 1.15]) ball(0x2f5a4e, s * .82, .78, z, .22, .22, .56); ball(0xfff4b8, s * .42, 1.05, 1.62, .15, .15, .1); ball(GOLD, s * .42, 1.05, 1.56, .17, .17, .1); }
    box(0xbfe8f8, 0, 1.62, .22, 1.2, .5, .04); box(0xd8dee4, 0, .88, 1.62, .56, .56, .06); for (let i = 0; i < 4; i++) box(0x8a96a2, -.18 + i * .12, .88, 1.66, .03, .5, .03); box(0xd8dee4, 0, .45, 1.8, 1.7, .12, .08); pipe(0x3a4048, 0, .95, -1.66, .38, .38, .16, 14).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) for (const z of [-1.05, 1.15]) wheel(object, s * .82, .4, z, .4);
    return (k, t, phase) => { car.position.y = .12 * k * Math.sin(phase * .9) ** 2; car.rotation.z = .035 * k * Math.sin(phase * .8); };
  }, { duration: 2.2 });

  // Cold lemonade under a striped awning.
  set.prop('lemonade', 'Lemonade stand', P.lemonade, -1.95, { y: 1.3, radius: 1.6 }, 'pour', object => {
    const { box, pipe, ball } = own(object); box(0xf4ead2, 0, .5, 0, 2.3, 1, .9); for (let i = 0; i < 4; i++) box(GOLD, -.86 + i * .575, .5, .46, .26, .96, .03); box(WOOD, 0, 1.03, 0, 2.5, .08, 1.05); for (const x of [-1.15, 1.15]) for (const z of [-.4, .4]) pipe(DARK, x, 1.7, z, .05, .05, 1.4, 6); for (let i = 0; i < 8; i++) box(i % 2 ? WHITE : GOLD, -1.14 + i * .326, 2.5, .05, .326, .07, 1.45).rotation.x = .16;
    pipe(0xcdf0fa, -.55, 1.35, 0, .2, .24, .56, 12); pipe(0xffe06a, -.55, 1.28, 0, .215, .245, .42, 12); mesh(new THREE.TorusGeometry(.13, .03, 6, 12), matte(0xcdf0fa), -.8, 1.36, 0, 1, 1, 1, object); for (const [x, z] of [[.85, -.2], [.98, 0], [.85, .16]]) ball(GOLD, x, 1.17, z, .12, .1, .1);
    const cups = [0, 1, 2].map(i => { const cup = addGroup(THREE, object, 'Lemonade cup', -.1 + i * .3, 1.08, .2), c = own(cup); c.pipe(0xffe06a, 0, .12, 0, .1, .075, .24, 10); c.pipe(RED, .05, .26, 0, .014, .014, .26, 5).rotation.z = -.25; return cup; });
    return (k, t, phase) => cups.forEach((cup, i) => { cup.position.y = 1.08 + .45 * k * Math.sin(phase * .5 + i * .9) ** 2; cup.rotation.z = .2 * k * Math.sin(phase * .8 + i); });
  });

  // The booth where a ride costs a ticket.
  set.prop('booth', 'Ticket booth', P.booth, Math.PI - .25, { y: 1.5, radius: 1.5 }, 'ticket', object => {
    const { box, pipe, cone } = own(object); box(0x3f86c8, 0, .65, 0, 1.5, 1.3, 1.2); for (const s of [-1, 1]) for (const z of [-.5, .5]) box(WHITE, s * .7, 1.75, z, .12, 1, .12); box(0x2f5a8a, 0, 1.75, -.54, 1.4, 1, .06); box(WHITE, 0, 1.32, .16, 1.75, .1, 1.5); cone(RED, 0, 2.7, 0, 1.35, .95, 4).rotation.y = Math.PI / 4; pipe(DARK, 0, 3.35, 0, .03, .03, .5, 5);
    // The sign: a little plane, no words.
    box(WHITE, 0, .68, .62, 1.1, .8, .05); box(RED, 0, .66, .66, .74, .13, .03); box(RED, .02, .68, .665, .15, .56, .03); box(RED, -.3, .7, .665, .1, .28, .03);
    const pennant = addGroup(THREE, object, 'Booth pennant', 0, 3.45, 0); own(pennant).cone(GOLD, .26, 0, 0, .14, .5, 3).rotation.z = -Math.PI / 2;
    const tickets = [0, 1, 2].map(i => { const one = addGroup(THREE, object, 'Ticket', -.4 + i * .4, 1.4, .55), o = own(one); o.box([GOLD, 0xf08ab0, 0x8ad8a0][i], 0, 0, 0, .3, .02, .18); return one; });
    return (k, t, phase) => { pennant.rotation.y = .4 * Math.sin(t * 2.2); tickets.forEach((one, i) => { one.position.y = 1.4 + 1.1 * k * Math.sin(phase * .4 + i * .7) ** 2; one.rotation.set(k * .9 * Math.sin(phase * .6 + i), .2 * (i - 1), 0); }); };
  });

  // A red kite high over the field; its line comes down to a child.
  set.prop('kite', 'Kite', P.kite, 0, { y: 0, radius: 1.8 }, 'kite', object => {
    object.position.y = 7.4; const kite = addGroup(THREE, object, 'Kite sail'), { box, cone } = own(kite); for (const [tint, r] of [[RED, 0], [GOLD, Math.PI / 2], [0x3f9ad8, Math.PI], [WHITE, -Math.PI / 2]]) { const one = cone(tint, 0, 0, 0, .8, .9, 4); one.geometry.translate(0, .45, 0); one.scale.set(1, 1, .06); one.rotation.z = r; } box(DARK, 0, 0, .06, .05, 1.7, .04); box(DARK, 0, 0, .06, 1.7, .05, .04);
    const tail = []; let parent = kite; for (let i = 0; i < 6; i++) { const link = addGroup(THREE, parent, 'Kite tail', 0, i ? -.42 : -.9, 0), o = own(link); o.box(DARK, 0, -.21, 0, .025, .42, .025); for (const s of [-1, 1]) o.ball([GOLD, 0x3f9ad8, RED][i % 3], s * .1, -.36, 0, .1, .055, .04); tail.push(link); parent = link; }
    // The line down to the child who holds it (visitors.js).
    const line = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1, 4), matte(WHITE)), hand = new THREE.Vector3(1, -5.5, -2.2), way = new THREE.Vector3(), upright = new THREE.Vector3(0, 1, 0); line.name = 'Kite line'; object.add(line);
    const pull = () => { way.copy(kite.position).sub(hand); line.scale.y = way.length(); line.position.copy(hand).addScaledVector(way, .5); line.quaternion.setFromUnitVectors(upright, way.normalize()); };
    return (k, t, phase) => { kite.rotation.set(-.25, .25 * Math.sin(t * .7), .22 * Math.sin(t * 1.1) + .5 * k * Math.sin(phase * .35)); kite.position.set(.5 * Math.sin(t * .6), .35 * Math.sin(t * .9) + 1.1 * k * Math.sin(phase * .35) ** 2, 0); pull(); tail.forEach((link, i) => { link.rotation.z = .16 * Math.sin(t * 2 - i * .7) + .12 * k * Math.sin(phase * .8 - i); }); };
  });

  // The friendly Moon, pale in the morning sky. It is Neil's friend all through the story.
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 7 }, 'moon', object => {
    object.position.y = 15; object.lookAt(0, 1, 0); const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (parent, name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 32, from, sweep), flat(tint), x, y, z, 1, 1, 1, parent); one.name = name; return one; };
    disc(object, 'Moon glow', 0xd4ecfa, 6, 0, 0, -.2); disc(object, 'Moon disc', 0xfffaea, 5, 0, 0, 0); for (const [x, y, r] of [[-3, 2.4, .75], [2.9, 2.7, .95], [3.7, -1, .55], [-2.5, -3.2, .7], [.5, 3.9, .42], [1.6, -3.8, .4]]) disc(object, 'Moon crater', 0xe6e2d2, r, x, y, .1);
    const lids = [-1, 1].map(s => { const eye = addGroup(THREE, object, 'Moon eye', s * 1.6, .7, .3); disc(eye, 'Moon pupil', 0x4a5a7a, .58, 0, 0, 0); disc(eye, 'Moon gleam', 0xffffff, .2, -.16, .2, .1); disc(object, 'Moon cheek', 0xffc8b8, .72, s * 2.7, -.75, .2); return { eye, s }; }); disc(object, 'Moon smile', 0x4a5a7a, 1.15, 0, -.7, .25, Math.PI, Math.PI); disc(object, 'Moon tongue', 0xf08a8a, .55, 0, -1.2, .3, Math.PI, Math.PI);
    return (k, t, phase) => { const go = Math.max(k, state.moon), blink = Math.sin(t * .9) > .985 ? .2 : 1; object.scale.setScalar(1 + .025 * Math.sin(t * 1.2) + .1 * go * Math.sin(phase * .4) ** 2); for (const { eye, s } of lids) eye.scale.y = s > 0 ? Math.max(.12, blink - .9 * go) : blink; }; // a wink
  });

  // Butterflies over the clover, and swallows in the air.
  const flutter = createInstances(THREE, scene, 'Butterflies', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xffa040, { emissive: 0x603000 }), 16), flock = addGroup(THREE, scene, 'Swallows', 0, 11, 4);
  const swallows = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU, one = addGroup(THREE, flock, 'Swallow', Math.sin(a) * (7 + i), i % 3, Math.cos(a) * (7 + i), a + Math.PI / 2), o = own(one); o.ball(0x34465e, 0, 0, 0, .13, .12, .36); o.ball(WHITE, 0, -.06, .05, .1, .08, .26); for (const s of [-1, 1]) o.box(0x34465e, s * .07, 0, -.45, .05, .03, .34).rotation.y = -s * .25; return [-1, 1].map(s => { const wing = addGroup(THREE, one, 'Swallow wing', s * .08, .03, .02); own(wing).ball(0x34465e, s * .34, 0, -.06, .36, .025, .12); return { wing, s }; }); });
  let time = 0;
  const drift = () => {
    for (let i = 0; i < 16; i++) { const pair = i >> 1, a = pair * .9 + time * .12, r = 3 + pair % 4; flutter.put(i, [Math.sin(a) * r + (i % 2 ? .07 : -.07), .8 + .4 * Math.sin(time * 1.5 + pair), Math.cos(a) * r], [.08, .012, .1], [0, a, (i % 2 ? 1 : -1) * .9 * Math.sin(time * 12 + pair)]); }
    flock.rotation.y = time * .22; swallows.forEach((wings, i) => { for (const { wing, s } of wings) wing.rotation.z = s * .45 * Math.sin(time * 5 + i); });
  };
  drift();
  return { state, targets: set.targets,
    update(dt) { time += dt; set.update(dt); drift(); },
    reset() { Object.assign(state, { moon: 0, biplane: 0 }); time = 0; set.reset(); drift(); } };
}
