import { addGroup } from '../../core/geometry.js';
import { createMoonFace } from './moon.js';
import { TAU, createPropSet, lambert, shapesOf } from './props.js';
import { createPassenger } from './tin-goose.js';

// What can be tapped over the Sea of Tranquility: Houston's screen with its controllers, Michael
// circling above in Columbia, the Wright cloth, the Earth, boulders and friendly Moon.
export const EAGLE_PLACES = Object.freeze({ houston: Object.freeze([7.4, -3.6]), keepsake: Object.freeze([4.4, 1.4]), columbia: Object.freeze([-7, -10]), earth: Object.freeze([22, -36]), flag: Object.freeze([10, -12]), probe: Object.freeze([-4.6, 3.6]), moon: Object.freeze([-22, -56]), meteor: Object.freeze([-14, -30]) });
export const eagleFriendsGround = (x, z) => (Math.hypot(x - EAGLE_PLACES.houston[0], z - EAGLE_PLACES.houston[1]) < 2.2 ? 4.2 : 0);

const WHITE = 0xffffff, GOLD = 0xffd23a, RED = 0xd8452e, TIN = 0xd4dce4, DARK = 0x3a4048, BLUE = 0x2f6ac4;

export function createEagleFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = EAGLE_PLACES, set = createPropSet(THREE, scene, sound), state = { moon: 0, cheer: 0 };
  set.prop('houston', 'Houston screen', P.houston, -.5, { y: 2.4, radius: 2.2 }, 'beep', object => {
    const panel = addGroup(THREE, object, 'Screen body', 0, 2.5, 0), { box, ball, pipe } = own(panel);
    box(DARK, 0, 0, -.14, 4.3, 2.9, .2); box(0x8fd0e8, 0, 0, -.02, 3.9, 2.5, .05); box(0x2a3a5a, 0, .85, .02, 2.2, .55, .03); for (let i = 0; i < 9; i++) ball([0x5fd06a, GOLD, 0x6ac4ff][i % 3], -.9 + i * .22, .85 + .1 * Math.sin(i * 1.7), .06, .045); box(0x8a96a2, 0, -.88, .3, 3.8, .24, .6); for (let i = 0; i < 12; i++) ball([RED, GOLD, 0x5fd06a][i % 3], -1.65 + i * .3, -.73, .4, .045);
    for (const s of [-1, 1]) pipe(TIN, s * 1.7, -1.9, -.14, .1, .14, 1, 8);
    const staff = [[-1.2, '#f6cfae', '#3a2418', 0xfff4f0], [0, '#c89068', '#2a1f22', 0x8ab4e8], [1.2, '#f0c4a0', '#c89a48', 0xfff4f0]].map(([x, skin, hair, top], i) => { const one = createPassenger(THREE, kit, panel, `Controller ${i + 1}`, [x, -.3, .12], 0, { skin: new THREE.Color(skin).getHex(), hair: new THREE.Color(hair).getHex(), top, bare: true }); one.seat.scale.setScalar(1.35); own(one.seat).box(DARK, 0, .02, -.02, .46, .05, .05); own(one.seat).ball(DARK, .22, .02, 0, .07, .09, .07); return one; });
    return (k, t, phase) => { const go = Math.max(k, state.cheer); staff.forEach(({ seat, arms }, i) => { seat.position.y = -.3 + .22 * go * Math.sin(phase * .5 + i * 1.3) ** 2; for (const { arm, s } of arms) arm.rotation.z = s * (-1.2 - .25 * Math.sin(t * 2 + i)) * (1 - go) - s * .3 * go * Math.sin(phase * .7 + i); }); };
  });
  set.prop('keepsake', 'Wright cloth', P.keepsake, -.5, { y: .9, radius: .9 }, 'rustle', object => {
    const stand = own(object); stand.pipe(0x8a8f9a, 0, .25, 0, .5, .65, .5, 8);
    const bag = addGroup(THREE, object, 'Keepsake box', 0, .5, 0), { box, pipe } = own(bag); box(0x8a5a38, 0, .14, 0, 1, .28, .6); box(0xa87048, 0, .3, 0, 1.05, .05, .65);
    const cloth = addGroup(THREE, bag, 'Old wing cloth', 0, .5, 0), c = own(cloth); c.box(0xf0e4c0, -.1, .25, 0, .7, .55, .04); for (let i = 0; i < 4; i++) c.box(0xd8c8a0, -.1, .06 + i * .13, .025, .68, .012, .005); c.pipe(0xc89058, .38, .22, 0, .045, .045, .8, 8).rotation.z = -.2;
    return (k, t, phase) => { cloth.position.y = .5 + .5 * k * Math.sin(phase * .4) ** 2 + .03 * Math.sin(t * 1.5); cloth.rotation.y = .3 * Math.sin(t * .6) + 1.2 * k * Math.sin(phase * .3); };
  });
  set.prop('columbia', 'Columbia', P.columbia, 0, { y: 0, radius: 2 }, 'whoosh', object => {
    object.position.y = 8.6; const ship = addGroup(THREE, object, 'Columbia body'), { box, pipe, cone, ball } = own(ship); pipe(TIN, -.7, 0, 0, .7, .7, 1.5, 18).rotation.z = Math.PI / 2; cone(0xf4f6fa, .55, 0, 0, .7, 1, 18).rotation.z = -Math.PI / 2; cone(DARK, -1.7, 0, 0, .42, .5, 14).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) box(BLUE, -.7, s * 1.05, 0, .5, .8, .05);
    mesh(new THREE.TorusGeometry(.34, .06, 8, 20), lambert(THREE, GOLD), -.6, 0, .71, 1, 1, 1, ship); mesh(new THREE.CircleGeometry(.32, 20), lambert(THREE, 0x1a2440), -.6, 0, .7, 1, 1, 1, ship);
    const michael = createPassenger(THREE, kit, ship, 'Michael', [-.6, .05, .76], 0, { skin: 0xf0c4a0, hair: 0x3a2418, top: 0xf4f6fa, bare: true }); michael.seat.scale.setScalar(1.05);
    return (k, t, phase) => { ship.position.set(2.5 * Math.sin(t * .22), .2 * Math.sin(t * .7), 0); ship.rotation.z = .08 * Math.sin(t * .5) + .3 * k * Math.sin(phase * .35); for (const { arm, s } of michael.arms) arm.rotation.z = s * (-1.3 + (s > 0 ? 1.2 * k + .3 * k * Math.sin(phase * .8) : 0)); };
  });
  set.prop('earth', 'Earth in the sky', P.earth, 0, { y: 0, radius: 5 }, 'sparkle', object => {
    object.position.y = 16; const globe = addGroup(THREE, object, 'Small Earth'), { ball } = own(globe); mesh(new THREE.IcosahedronGeometry(3.2, 3), lambert(THREE, 0x2f78d0), 0, 0, 0, 1, 1, 1, globe);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, h = -.8 + i / 13.5, r = Math.sqrt(1 - h * h) * 3.05; ball(i % 4 === 0 ? WHITE : i % 3 ? 0x4fae58 : 0xd8c070, Math.sin(a) * r, h * 3.05, Math.cos(a) * r, .75, .45, .75); }
    return (k, t, phase) => { globe.rotation.y = (t * .12 + 2 * k * Math.sin(phase * .15)) % TAU; globe.scale.setScalar(1 + .15 * k * Math.sin(phase * .5) ** 2); };
  });
  set.prop('old-lander', 'Old robot lander', P.flag, -.4, { y: 1, radius: 1.3 }, 'buttons', object => {
    const { pipe, box } = own(object); for (let i = 0; i < 3; i++) { const a = i * TAU / 3, leg = pipe(TIN, Math.sin(a) * .5, .45, Math.cos(a) * .5, .04, .04, 1.1, 6); leg.rotation.set(-Math.cos(a) * .6, 0, Math.sin(a) * .6); pipe(SHADE_, Math.sin(a) * .85, .05, Math.cos(a) * .85, .2, .24, .1, 10); } pipe(TIN, 0, 1.2, 0, .05, .05, 1, 8); box(BLUE, 0, 1.95, 0, 1, .06, .6);
    const head = addGroup(THREE, object, 'Robot head', 0, 1.1, 0), h = own(head); h.box(0xf4f6fa, 0, 0, 0, .55, .5, .5); h.pipe(DARK, 0, .02, .3, .13, .15, .14, 12).rotation.x = Math.PI / 2; h.ball(0x6ac4ff, 0, .02, .38, .09);
    return (k, t, phase) => { head.rotation.y = .5 * Math.sin(t * .5) + 1.4 * k * Math.sin(phase * .3); head.position.y = 1.1 + .25 * k * Math.sin(phase * .6) ** 2; };
  });
  set.prop('dust', 'Glittering rocks', P.probe, .3, { y: .5, radius: .9 }, 'twinkle', object => {
    const { box } = own(object); box(0x8a8f9a, 0, .1, 0, 1.1, .2, .8);
    const gems = addGroup(THREE, object, 'Moon crystals', 0, .2, 0); for (const [x, z, s, tint] of [[-.3, 0, .34, 0xbfe8ff], [.2, .1, .46, 0xd8c8ff], [.35, -.2, .24, 0xfff0b0], [-.05, -.25, .3, WHITE]]) mesh(new THREE.OctahedronGeometry(1, 0), lambert(THREE, tint, { emissive: 0x222838 }), x, s, z, s * .55, s, s * .55, gems);
    return (k, t, phase) => { gems.scale.set(1, 1 + .5 * k * Math.sin(phase * .7) ** 2, 1); gems.rotation.y = .4 * Math.sin(t * .8) * k; };
  });
  set.prop('meteor', 'Shooting star', P.meteor, 0, { y: 0, radius: 2.6 }, 'comet', object => {
    object.position.y = 14; const flight = addGroup(THREE, object, 'Meteor body'); mesh(new THREE.IcosahedronGeometry(.5, 1), new THREE.MeshBasicMaterial({ color: 0xfff4c0 }), 0, 0, 0, 1, 1, 1, flight); for (let i = 1; i < 10; i++) mesh(new THREE.OctahedronGeometry(.45 - i * .04, 0), new THREE.MeshBasicMaterial({ color: i < 4 ? 0xffd060 : 0xff9a40 }), i * .55, i * .22, 0, 1, 1, 1, flight);
    return (k, t, phase) => { const u = (t * .09) % 1; flight.position.set(9 - 18 * u + 3 * k * Math.sin(phase * .25), 3 - 5 * u, 0); flight.scale.setScalar(.2 + Math.sin(u * Math.PI)); };
  });
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 8 }, 'moon', object => {
    object.position.y = 13; object.lookAt(0, 6, 0); object.scale.setScalar(2.2);
    const face = createMoonFace(THREE, kit, object, { glow: 0x8a94b4 });
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });
  return { state, targets: set.targets, update: set.update, reset() { Object.assign(state, { moon: 0, cheer: 0 }); set.reset(); } };
}
const SHADE_ = 0xaab6c4;
