import { addGroup } from '../../core/geometry.js';
import { createMoonFace } from './moon.js';
import { TAU, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped round the dry lake. The camera turns round Neil at 5.6 (8.2 in portrait):
// only small creatures stand inside that ring.
export const DRY_PLACES = Object.freeze({
  lizard: Object.freeze([2.9, 1.8]), rabbit: Object.freeze([-3.4, 2.2]), weed: Object.freeze([-3.2, -3.6]), joshua: Object.freeze([-13.5, 4.5]), cactus: Object.freeze([13.6, -1.4]),
  truck: Object.freeze([-8.6, 1.6]), tanker: Object.freeze([10, -.6]), radar: Object.freeze([-13, 11]), heli: Object.freeze([8, -22]), jet1: Object.freeze([12, -19.5]), jet2: Object.freeze([-9, -19.5]), jet3: Object.freeze([3, -19.5]), moon: Object.freeze([-20, -72]),
});
const BULK = [['joshua', 1.6, 4.2], ['cactus', 1.2, 3], ['truck', 2.2, 2.2], ['tanker', 2.6, 2.4], ['radar', 2.4, 4.6], ['jet1', 2.4, 2], ['jet2', 2.4, 2], ['jet3', 2.4, 2]];
export const dryFriendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - DRY_PLACES[id][0], z - DRY_PLACES[id][1]) < r ? Math.max(top, height) : top), 0);

const INK = 0x2a1f22, WHITE = 0xffffff, DARK = 0x3a4048, RED = 0xd8452e, GOLD = 0xffd23a, TIN = 0xd4dce4;

export function createMojaveFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = DRY_PLACES, set = createPropSet(THREE, scene, sound), state = { moon: 0 };
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const wheel = (parent, x, y, z, r, w = .2) => { mesh(new THREE.CylinderGeometry(r, r, w, 16).rotateZ(Math.PI / 2), matte(0x2a2e36), x, y, z, 1, 1, 1, parent); mesh(new THREE.CylinderGeometry(r * .5, r * .5, w + .04, 10).rotateZ(Math.PI / 2), matte(TIN), x, y, z, 1, 1, 1, parent); };

  set.prop('lizard', 'Lizard', P.lizard, -1, { y: .3, radius: .6 }, 'skitter', object => {
    const { ball, box } = own(object); ball(0xb08a5a, 0, .24, 0, .3, .14, .2); ball(0x8a6a44, 0, .1, 0, .34, .09, .34);
    const body = addGroup(THREE, object, 'Lizard body', 0, .22, 0), o = own(body); o.ball(0x76a84a, 0, .1, 0, .13, .11, .3); const head = addGroup(THREE, body, 'Lizard head', 0, .17, .32), h = own(head); h.ball(0x86b85a, 0, 0, 0, .1, .08, .14); eyes(h.ball, .06, .04, .09, .022); for (const s of [-1, 1]) for (const z of [-.14, .14]) o.box(0x5f8a3a, s * .15, .04, z, .16, .04, .05);
    const tail = addGroup(THREE, body, 'Lizard tail', 0, .09, -.28); own(tail).ball(0x5f8a3a, 0, 0, -.18, .05, .04, .22);
    return (k, t, phase) => { head.rotation.set(-.3 * Math.max(0, Math.sin(t * 1.3)) - .3 * k, .4 * Math.sin(t * .8), 0); body.position.y = .22 + .25 * k * Math.sin(phase * .7) ** 2; tail.rotation.y = .5 * Math.sin(t * 2) + .7 * k * Math.sin(phase * 1.1); };
  });
  set.prop('rabbit', 'Jackrabbit', P.rabbit, .8, { y: .55, radius: .75 }, 'hop', object => {
    const hare = addGroup(THREE, object, 'Jackrabbit body'), { ball } = own(hare); ball(0xc8a478, 0, .34, -.04, .2, .22, .3); ball(WHITE, 0, .34, -.34, .09); for (const s of [-1, 1]) ball(0xb89468, s * .12, .1, .08, .06, .06, .16);
    const head = addGroup(THREE, hare, 'Jackrabbit head', 0, .6, .2), h = own(head); h.ball(0xc8a478, 0, 0, 0, .15, .15, .16); h.ball(0xf08a8a, 0, -.02, .16, .025, .02, .02); eyes(h.ball, .08, .04, .12, .028); const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Ear', s * .07, .1, -.02); own(ear).ball(0xc8a478, 0, .24, 0, .055, .26, .04); own(ear).ball(0xf4b8ae, 0, .24, .03, .03, .2, .015); return { ear, s }; });
    return (k, t, phase) => { hare.position.y = .8 * k * Math.abs(Math.sin(phase * .55)); for (const { ear, s } of ears) ear.rotation.z = -s * (.12 + .1 * Math.sin(t * 1.4 + s) + .5 * k * Math.sin(phase * .55) ** 2); };
  });
  set.prop('weed', 'Tumbleweed', P.weed, 0, { y: .5, radius: .8 }, 'wind', object => {
    const roll = addGroup(THREE, object, 'Tumbleweed ball', 0, .5, 0); for (let i = 0; i < 9; i++) mesh(new THREE.TorusGeometry(.42 - (i % 3) * .05, .018, 4, 14), matte([0xc89a5a, 0xa8783c, 0xd8b070][i % 3]), 0, 0, 0, 1, 1, 1, roll).rotation.set(i * .7, i * 1.3, i * .4);
    let spin = 0; return (k, t, phase, dt) => { spin += dt * (.4 + 4.6 * k); roll.rotation.set(spin, 0, spin * .6); roll.position.set(.8 * Math.sin(t * .4) * (1 - k) + 1.6 * k * Math.sin(phase * .25), .5 + .55 * k * Math.abs(Math.sin(phase * .6)), 0); };
  });
  set.prop('joshua', 'Joshua tree', P.joshua, .4, { y: 2.2, radius: 1.6 }, 'rustle', object => {
    own(object).pipe(0x8a6a48, 0, 1.2, 0, .24, .36, 2.4, 8); const arms = [[.7, 2.6, 0, -.75], [-.65, 2.3, .2, .8], [.1, 3.4, -.2, 0]].map(([x, y, z, lean]) => { const arm = addGroup(THREE, object, 'Joshua arm', 0, 2.1, 0), a = own(arm); a.pipe(0x8a6a48, x * .55, (y - 2.1) * .5, z * .5, .17, .21, 1.2, 7).rotation.z = lean; a.ball(0x6a9a4a, x, y - 1.6, z, .5, .42, .5); for (let i = 0; i < 6; i++) a.cone(0x8ab860, x + .42 * Math.sin(i), y - 1.45, z + .42 * Math.cos(i), .08, .34, 4).rotation.set(Math.cos(i) * .9, 0, -Math.sin(i) * .9); return arm; });
    return (k, t, phase) => arms.forEach((arm, i) => { arm.rotation.z = .02 * Math.sin(t * .7 + i) + .18 * k * Math.sin(phase * .6 + i * 2); arm.rotation.x = .14 * k * Math.sin(phase * .5 + i); });
  });
  set.prop('cactus', 'Cactus', P.cactus, -.5, { y: 1.5, radius: 1.1 }, 'yes', object => {
    const body = addGroup(THREE, object, 'Cactus body'), { pipe, ball } = own(body); pipe(0x5f9a4a, 0, 1.2, 0, .32, .36, 2.4, 10); ball(0x5f9a4a, 0, 2.4, 0, .32); for (const s of [-1, 1]) { pipe(0x5f9a4a, s * .55, 1.3 + .25 * s, 0, .17, .17, .55, 8).rotation.z = Math.PI / 2; pipe(0x5f9a4a, s * .8, 1.75 + .25 * s, 0, .17, .17, .85, 8); ball(0x5f9a4a, s * .8, 2.18 + .25 * s, 0, .17); }
    const face = own(body); eyes(face.ball, .13, 1.9, .34, .045); ball(RED, 0, 1.66, .33, .1, .04, .03); const flower = addGroup(THREE, body, 'Cactus flower', 0, 2.72, 0), f = own(flower); for (let i = 0; i < 6; i++) f.ball(0xf08ab0, .13 * Math.sin(i), 0, .13 * Math.cos(i), .11, .06, .11); f.ball(GOLD, 0, .05, 0, .08);
    return (k, t, phase) => { flower.rotation.y = t * .4; flower.scale.setScalar(1 + .7 * k * Math.sin(phase * .5) ** 2); body.rotation.z = .07 * k * Math.sin(phase * .7); };
  });
  set.prop('truck', 'Crew truck', P.truck, 1.2, { y: 1, radius: 2 }, 'honk', object => {
    const car = addGroup(THREE, object, 'Crew truck body'), { box, ball } = own(car), B = 0xf0c02e; box(B, 0, .9, -.6, 1.6, .5, 2.4); for (const s of [-1, 1]) box(B, s * .78, 1.3, -.8, .08, .4, 2); box(B, 0, 1.3, -1.8, 1.6, .4, .08); box(B, 0, 1.4, 1, 1.55, 1.1, 1); box(0xbfe8f8, 0, 1.65, 1.52, 1.3, .45, .04); for (const s of [-1, 1]) box(0xbfe8f8, s * .79, 1.65, 1, .04, .45, .7); box(B, 0, .95, 1.8, 1.4, .5, .6); box(TIN, 0, .6, 2.15, 1.7, .14, .1); for (const s of [-1, 1]) ball(0xfff4b8, s * .45, 1, 2.12, .13, .13, .08); const lamp = addGroup(THREE, car, 'Truck lamp', 0, 2.05, 1); own(lamp).ball(0xff8a2e, 0, 0, 0, .15, .13, .15); for (let i = 0; i < 3; i++) box([0x3f7a6a, RED, 0x9aa6b0][i], -.4 + i * .4, 1.35, -.8, .34, .4, .5);
    for (const s of [-1, 1]) for (const z of [-1.3, 1.3]) wheel(object, s * .82, .44, z, .44);
    return (k, t, phase) => { car.position.y = .09 * k * Math.sin(phase * .9) ** 2; lamp.scale.setScalar(1 + .9 * k * Math.sin(phase * 1.2) ** 2); };
  }, { duration: 2.2 });
  set.prop('tanker', 'Fuel tanker', P.tanker, -.9, { y: 1.2, radius: 2.4 }, 'pour', object => {
    const body = addGroup(THREE, object, 'Tanker body'), { box, pipe, ball } = own(body); box(DARK, 0, .7, -.2, 1.4, .2, 4); pipe(0xd8dee4, 0, 1.4, -.8, .68, .68, 2.6, 18).rotation.x = Math.PI / 2; for (const z of [-2.1, .5]) ball(0xd8dee4, 0, 1.4, z, .68, .68, .25); for (const z of [-1.5, -.1]) pipe(RED, 0, 1.4, z, .7, .7, .18, 18).rotation.x = Math.PI / 2; box(RED, 0, 1.35, 1.45, 1.5, 1.3, 1.1); box(0xbfe8f8, 0, 1.65, 2.02, 1.2, .45, .04); for (const s of [-1, 1]) ball(0xfff4b8, s * .45, .95, 2.02, .13, .13, .08);
    const needle = addGroup(THREE, body, 'Fuel needle', .7, 1.45, -.8); own(needle).box(RED, 0, .14, 0, .02, .3, .04); box(WHITE, .68, 1.45, -.8, .03, .5, .5);
    for (const s of [-1, 1]) for (const z of [-1.7, -.9, 1.4]) wheel(object, s * .74, .42, z, .42);
    return (k, t, phase) => { needle.rotation.x = .5 * Math.sin(t * .6) + 1.4 * k * Math.sin(phase * .5); body.position.y = .04 * k * Math.sin(phase * 1.4) ** 2; };
  });
  set.prop('radar', 'Radar dish', P.radar, 2.3, { y: 2.8, radius: 1.9 }, 'beep', object => {
    const { box, pipe } = own(object); box(0xd8dee4, 0, .6, 0, 1.6, 1.2, 1.6); box(0x8ac4e4, 0, .75, .82, .9, .4, .04); pipe(0x8a96a2, 0, 1.9, 0, .16, .24, 1.4, 10);
    const turn = addGroup(THREE, object, 'Radar turning', 0, 2.8, 0); const dish = addGroup(THREE, turn, 'Radar bowl', 0, .2, 0); dish.rotation.x = -.5; mesh(new THREE.SphereGeometry(1.4, 20, 8, 0, TAU, 0, .9).rotateX(-Math.PI / 2), lambert(THREE, 0xf4f4f8, { side: THREE.DoubleSide }), 0, 0, 1.1, 1, 1, 1, dish); own(dish).pipe(0x8a96a2, 0, 0, .5, .04, .04, 1.1, 6).rotation.x = Math.PI / 2; own(dish).ball(RED, 0, 0, 1.05, .12);
    let angle = 0; return (k, t, phase, dt) => { angle += dt * (.5 + 3 * k); turn.rotation.y = angle % TAU; };
  });
  // Jets waiting on the far side of the runway, and a helicopter that hovers behind them.
  const jet = (id, at, yaw, tint, trim) => set.prop(id, 'Parked jet', at, yaw, { y: 1, radius: 2.2 }, 'jet', object => {
    const body = addGroup(THREE, object, 'Jet body'), { box, ball, pipe, cone } = own(body); pipe(tint, 0, 1, 0, .34, .34, 3, 14).rotation.x = Math.PI / 2; cone(tint, 0, 1, 2.2, .34, 1.4, 14).rotation.x = Math.PI / 2; ball(0x9adcf4, 0, 1.3, .7, .2, .2, .55); pipe(DARK, 0, 1, -1.65, .24, .3, .35, 12).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { box(tint, s * .95, .96, -.35, 1.5, .08, .7).rotation.y = s * .45; box(trim, s * 1.6, .97, -.66, .25, .1, .5); box(tint, s * .5, 1.02, -1.4, .8, .06, .4).rotation.y = s * .4; box(0x8a96a2, s * .55, .55, -.2, .06, .7, .06); mesh(new THREE.CylinderGeometry(.18, .18, .12, 12).rotateZ(Math.PI / 2), matte(INK), s * .55, .18, -.2, 1, 1, 1, body); }
    box(tint, 0, 1.65, -1.35, .07, 1, .7).rotation.x = -.35; box(trim, 0, 2.05, -1.5, .09, .25, .45); box(0x8a96a2, 0, .55, 1.4, .06, .7, .06); mesh(new THREE.CylinderGeometry(.16, .16, .1, 12).rotateZ(Math.PI / 2), matte(INK), 0, .16, 1.4, 1, 1, 1, body);
    return (k, t, phase) => { body.position.y = .14 * k * Math.sin(phase * .6) ** 2; body.rotation.z = .08 * k * Math.sin(phase * .8); };
  });
  jet('jet-1', P.jet1, -1.3, TIN, RED); jet('jet-2', P.jet2, 1.35, 0xf4f4f8, 0x2f6ac4); jet('jet-3', P.jet3, 1.5, 0xd8dee4, 0xf0a030);
  set.prop('heli', 'Helicopter', P.heli, .5, { y: 4.4, radius: 2.2 }, 'heli', object => {
    const hover = addGroup(THREE, object, 'Helicopter body', 0, 4.4, 0), { box, ball, pipe } = own(hover); ball(0x3f7a6a, 0, 0, 0, .8, .7, 1.1); ball(0xbfe8f8, 0, .08, .6, .6, .5, .6); pipe(0x3f7a6a, 0, .1, -1.6, .2, .08, 2, 10).rotation.x = Math.PI / 2; box(RED, 0, .4, -2.6, .06, .6, .35); for (const s of [-1, 1]) { box(DARK, s * .55, -.95, 0, .07, .07, 1.7); box(DARK, s * .45, -.7, .3, .05, .55, .05); box(DARK, s * .45, -.7, -.3, .05, .55, .05); } pipe(DARK, 0, .85, 0, .06, .06, .35, 8);
    const rotor = addGroup(THREE, hover, 'Rotor', 0, 1.05, 0); const blades = [0, Math.PI / 2].map(a => { const one = mesh(new THREE.BoxGeometry(3.6, .04, .16), lambert(THREE, 0x2a2e36), 0, 0, 0, 1, 1, 1, rotor); one.name = 'Rotor blade'; one.rotation.y = a; return one; }); const tail = mesh(new THREE.BoxGeometry(.04, .9, .09), lambert(THREE, 0x2a2e36), .14, .1, -2.6, 1, 1, 1, hover); tail.name = 'Tail rotor blade';
    let angle = 0; return (k, t, phase, dt) => { angle = (angle + dt * (9 + 8 * k)) % TAU; blades.forEach((one, i) => { one.rotation.y = angle + i * Math.PI / 2; }); tail.rotation.x = angle * 1.5; hover.position.y = 4.4 + .25 * Math.sin(t * 1.1) + 1.2 * k * Math.sin(phase * .35) ** 2; hover.rotation.set(0, .4 * Math.sin(t * .3) + k * Math.sin(phase * .3), .1 * Math.sin(t * .8)); };
  });
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 7 }, 'moon', object => {
    object.position.y = 17; object.lookAt(0, 1, 0); object.scale.setScalar(1.25);
    const face = createMoonFace(THREE, kit, object);
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });
  return { state, targets: set.targets, update: set.update, reset() { state.moon = 0; set.reset(); } };
}
