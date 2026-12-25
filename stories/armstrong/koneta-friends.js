import { addGroup } from '../../core/geometry.js';
import { createMoonFace } from './moon.js';
import { TAU, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped in Neil's home town. The camera turns round Neil at 5.6 (8.2 in portrait):
// only the bicycle, which is low, stands inside that ring.
export const KONETA_PLACES = Object.freeze({
  jar: Object.freeze([-15.3, 2.7]), car: Object.freeze([8.4, -5.2]), pump: Object.freeze([10.6, -1.6]), tractor: Object.freeze([12.6, 7.2]), stand: Object.freeze([2.6, 10.5]), icecream: Object.freeze([-1.7, 10.7]),
  scarecrow: Object.freeze([-3, 15.2]), crows: Object.freeze([8.4, 14.1]), ducks: Object.freeze([-8.4, -6.8]), engine: Object.freeze([13, 1.9]), moon: Object.freeze([-20, -72]),
});
const BULK = [['jar', .9, 1.5], ['car', 2, 1.9], ['pump', .8, 2.5], ['tractor', 1.9, 2.4], ['stand', 1.5, 2.8], ['icecream', 1.2, 2.7], ['scarecrow', 1.1, 3], ['crows', 1.2, 1.7], ['ducks', 1.8, .65], ['engine', .9, 1.6]];
export const townFriendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - KONETA_PLACES[id][0], z - KONETA_PLACES[id][1]) < r ? Math.max(top, height) : top), 0);

const INK = 0x2a1f22, WHITE = 0xffffff, WOOD = 0xb98250, DARK = 0x7a4e30, RED = 0xd8452e, GOLD = 0xffd23a, TIN = 0xd8dee4;

export function createKonetaFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = KONETA_PLACES, set = createPropSet(THREE, scene, sound), state = { moon: 0, coins: 0, car: 0 }; // set by the scene
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const wheel = (parent, x, y, z, r, w = .16, hub = 0xf4ead2) => { mesh(new THREE.CylinderGeometry(r, r, w, 18).rotateZ(Math.PI / 2), matte(0x3a4048), x, y, z, 1, 1, 1, parent); mesh(new THREE.CylinderGeometry(r * .5, r * .5, w + .04, 12).rotateZ(Math.PI / 2), matte(hub), x, y, z, 1, 1, 1, parent); };

  // The jar with Neil's wages, on a bench before the drugstore.
  set.prop('jar', 'Coin jar', P.jar, Math.PI / 2, { y: .9, radius: .75 }, 'coins', object => {
    const { box, pipe } = own(object); box(WOOD, 0, .55, 0, 1.5, .08, .5); for (const x of [-.6, .6]) box(DARK, x, .3, 0, .1, .5, .44);
    pipe(0xd8f0f8, 0, .66, 0, .24, .24, .12, 14); pipe(GOLD, 0, .78, 0, .225, .225, .14, 14); mesh(new THREE.CylinderGeometry(.24, .24, .5, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0xd8f4ff, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false }), 0, .94, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.22, .025, 6, 16).rotateX(Math.PI / 2), matte(TIN), 0, 1.2, 0, 1, 1, 1, object);
    const coins = [0, 1, 2, 3].map(i => { const coin = addGroup(THREE, object, 'Coin', 0, .88, 0); own(coin).pipe(i % 2 ? TIN : GOLD, 0, 0, 0, .09, .09, .03, 12); return coin; });
    return (k, t, phase) => { const go = Math.max(k, state.coins); coins.forEach((coin, i) => { const up = go * Math.sin(phase * .45 + i * .8) ** 2; coin.position.set(.1 * Math.sin(i * 1.6), .88 + 1.1 * up, .1 * Math.cos(i * 1.6)); coin.rotation.x = go * 1.4 * Math.sin(phase * .5 + i); }); };
  });

  // The open car that Neil may not drive yet.
  set.prop('car', 'Open car', P.car, .64, { y: .9, radius: 1.8 }, 'honk', object => {
    const car = addGroup(THREE, object, 'Open car body'), { box, ball, pipe } = own(car), B = 0x3f9ad8, CREAM = 0xfff0d0; box(B, 0, .72, 0, 1.6, .5, 3.6); ball(B, 0, .92, 1.15, .72, .28, .78); ball(B, 0, .92, -1.4, .76, .26, .6); box(DARK, 0, .98, -.2, 1.3, .06, 1.5); for (const s of [-1, 1]) { box(CREAM, s * .81, .74, -.1, .04, .1, 3.3); for (const z of [-1.1, 1.15]) ball(B, s * .74, .66, z, .24, .3, .56); ball(0xfff4b8, s * .5, .95, 1.76, .15, .15, .1); ball(RED, s * .6, .82, -1.86, .09, .09, .06); }
    for (const z of [-.75, .05]) { box(0xc8604a, 0, 1.04, z, 1.25, .16, .5); box(0xc8604a, 0, 1.26, z - .26, 1.25, .5, .14); } box(TIN, 0, 1.42, .66, 1.3, .05, .05); box(0xc8ecf8, 0, 1.24, .7, 1.24, .34, .03); box(TIN, 0, .5, 1.88, 1.7, .14, .1); box(TIN, 0, .5, -1.9, 1.7, .14, .1); for (let i = 0; i < 4; i++) box(TIN, 0, .64 + i * .08, 1.83, .7, .035, .06);
    const steer = addGroup(THREE, car, 'Steering wheel', .34, 1.26, .42), w = own(steer); steer.rotation.order = 'XYZ'; mesh(new THREE.TorusGeometry(.2, .025, 6, 18), matte(INK), 0, 0, 0, 1, 1, 1, steer); w.box(INK, 0, 0, 0, .38, .03, .03); w.box(INK, 0, 0, 0, .03, .38, .03);
    for (const s of [-1, 1]) for (const z of [-1.1, 1.15]) wheel(object, s * .74, .38, z, .38);
    return (k, t, phase) => { const go = Math.max(k, state.car); car.position.y = .1 * go * Math.sin(phase * .9) ** 2; car.rotation.z = .03 * go * Math.sin(phase * .8); steer.rotation.set(-.5, 0, .8 * go * Math.sin(phase * .4)); };
  }, { duration: 2.2 });

  // The red petrol pump with a glass globe.
  set.prop('pump', 'Petrol pump', P.pump, -1.2, { y: 1.2, radius: .8 }, 'pour', object => {
    const { box, pipe, ball } = own(object); box(0x9aa6b0, 0, .08, 0, .9, .16, .8); box(RED, 0, .95, 0, .62, 1.6, .5); box(WHITE, 0, 1.35, .26, .46, .46, .03); const hand = addGroup(THREE, object, 'Pump hand', 0, 1.35, .29); own(hand).box(INK, 0, .08, 0, .03, .2, .02); pipe(TIN, 0, 1.8, 0, .16, .22, .12, 12); const globe = addGroup(THREE, object, 'Pump globe', 0, 2.08, 0); own(globe).ball(GOLD, 0, 0, 0, .25); own(globe).ball(WHITE, 0, 0, .06, .2);
    pipe(INK, .38, .9, .05, .03, .03, 1, 6); ball(INK, .38, 1.4, .05, .06);
    return (k, t, phase) => { hand.rotation.z = -.6 * Math.sin(t * .3) - 1.2 * k * Math.sin(phase * .35); globe.scale.setScalar(1 + .16 * k * Math.sin(phase * .8) ** 2); };
  });

  // The farmer's red tractor.
  set.prop('tractor', 'Tractor', P.tractor, -2.3, { y: 1.1, radius: 1.7 }, 'tractor', object => {
    const body = addGroup(THREE, object, 'Tractor body'), { box, pipe, ball } = own(body); box(RED, 0, 1.05, .7, .62, .62, 1.7); box(0x3a4048, 0, 1.02, 1.57, .5, .5, .06); for (const s of [-1, 1]) ball(0xfff4b8, s * .3, 1.42, 1.3, .11); box(0x3a4048, 0, .8, -.4, .5, .4, 1); box(DARK, 0, 1.24, -.75, .55, .08, .5); box(DARK, 0, 1.5, -1, .55, .5, .08); for (const s of [-1, 1]) box(RED, s * .72, 1.42, -.6, .36, .08, 1.2); pipe(INK, 0, 1.6, -.1, .02, .02, .6, 6).rotation.x = -.5; mesh(new THREE.TorusGeometry(.2, .025, 6, 16).rotateX(Math.PI / 2 - .5), matte(INK), 0, 1.86, -.24, 1, 1, 1, body);
    const stack = addGroup(THREE, body, 'Tractor chimney', .16, 1.36, 1); own(stack).pipe(0x3a4048, 0, .4, 0, .06, .06, .8, 8); const puffs = [0, 1, 2].map(i => { const puff = addGroup(THREE, body, 'Tractor smoke', .16, 2.2, 1); own(puff).ball(0xf0f0f0, 0, 0, 0, .16); return { puff, i }; });
    for (const s of [-1, 1]) { wheel(object, s * .72, .74, -.6, .74, .28, GOLD); wheel(object, s * .42, .36, 1.2, .36, .18, GOLD); }
    return (k, t, phase) => { body.position.y = .06 * k * Math.sin(phase * 1.1) ** 2; stack.rotation.z = .1 * k * Math.sin(phase); for (const { puff, i } of puffs) { const u = (phase * .09 + i / 3) % 1; puff.position.y = 2.2 + 1.3 * u; puff.scale.setScalar(Math.max(.001, k * 2 * Math.sin(u * Math.PI))); } };
  });

  // Fresh corn and pumpkins for sale.
  set.prop('stand', 'Corn stand', P.stand, Math.PI + .1, { y: 1.2, radius: 1.4 }, 'rustle', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, .5, 0, 2.2, 1, .8); for (let i = 0; i < 4; i++) box(0x5fb85a, -.82 + i * .55, .5, .41, .25, .96, .03); box(DARK, 0, 1.03, 0, 2.4, .08, .95); for (const x of [-1.1, 1.1]) for (const z of [-.36, .36]) pipe(DARK, x, 1.7, z, .05, .05, 1.4, 6); for (let i = 0; i < 8; i++) box(i % 2 ? WHITE : 0x5fb85a, -1.1 + i * .314, 2.5, .05, .314, .07, 1.35).rotation.x = .16; for (const [x, z, r] of [[.8, .1, .22], [-1.5, .4, .3], [1.5, .5, .26]]) { const y = Math.abs(x) > 1 ? r * .8 : 1.07 + r * .8; ball(0xf08a24, x, y, z, r, r * .8, r); pipe(0x5c9c42, x, y + r * .85, z, .03, .04, .12, 5); }
    const ears = [0, 1, 2, 3].map(i => { const ear = addGroup(THREE, object, 'Ear of corn', -.85 + i * .34, 1.18, .1), o = own(ear); o.ball(GOLD, 0, .08, 0, .08, .24, .08); for (const s of [-1, 1]) o.ball(0x7ab850, s * .07, -.04, 0, .05, .2, .08); return ear; });
    return (k, t, phase) => ears.forEach((ear, i) => { ear.position.y = 1.18 + .8 * k * Math.sin(phase * .45 + i * .8) ** 2; ear.rotation.set(.9 - .9 * k, 0, .9 * k * Math.sin(phase * .5 + i)); });
  });

  // An ice-cream cart with a parasol.
  set.prop('icecream', 'Ice-cream cart', P.icecream, Math.PI, { y: 1.1, radius: 1.1 }, 'pop', object => {
    const { box, pipe } = own(object); box(0xfff4f0, 0, .75, 0, 1.4, .8, .8); box(0xf08ab0, 0, .5, .41, 1.4, .14, .03); box(0x8ad8c8, 0, .9, .41, 1.4, .14, .03); for (const s of [-1, 1]) wheel(object, s * .74, .32, 0, .32, .08, GOLD); pipe(TIN, -.4, 1.2, 0, .18, .18, .12, 12); pipe(WHITE, .45, 1.8, 0, .03, .03, 1.4, 6);
    const shade = addGroup(THREE, object, 'Cart parasol', .45, 2.45, 0); for (let i = 0; i < 8; i++) mesh(new THREE.ConeGeometry(1, .42, 2, 1, true, i * Math.PI / 4, Math.PI / 4), lambert(THREE, i % 2 ? WHITE : 0xf08ab0, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, shade);
    const cones = [0xffe6b0, 0xf08ab0, 0x9a6a48].map((tint, i) => { const cone = addGroup(THREE, object, 'Ice cream', -.05 + i * .24, 1.34, .15), o = own(cone); o.cone(0xe0a860, 0, 0, 0, .09, .28, 8).rotation.x = Math.PI; o.ball(tint, 0, .19, 0, .12); return cone; });
    return (k, t, phase) => { shade.rotation.y = t * .15 + .8 * k * Math.sin(phase * .25); cones.forEach((cone, i) => { cone.position.y = 1.34 + .6 * k * Math.sin(phase * .5 + i * .9) ** 2; }); };
  });

  // A friendly scarecrow in the corn, arms out like a plane.
  set.prop('scarecrow', 'Scarecrow', P.scarecrow, Math.PI - .2, { y: 1.9, radius: 1.1 }, 'wobble', object => {
    own(object).pipe(DARK, 0, .8, 0, .06, .07, 1.6, 6); const body = addGroup(THREE, object, 'Scarecrow body', 0, 1.3, 0), { box, ball, pipe } = own(body); pipe(0x3f7ac4, 0, .4, 0, .26, .32, .8, 8); pipe(0xe8c860, 0, -.06, 0, .3, .2, .2, 8); pipe(RED, 0, .78, 0, .16, .2, .1, 8); for (const s of [-1, 1]) { const sleeve = pipe(0xe8604a, s * .56, .64, 0, .12, .14, .8, 7); sleeve.rotation.z = Math.PI / 2; for (const y of [-.06, 0, .06]) box(0xe8c860, s * 1.06, .64 + y, 0, .26, .025, .025); box(GOLD, s * .14, .5, .28, .16, .16, .03); }
    const head = addGroup(THREE, body, 'Scarecrow head', 0, 1.06, 0), h = own(head); h.ball(0xf0dcb0, 0, 0, 0, .27, .28, .26); eyes(h.ball, .1, .05, .24, .035); h.cone(0xf08a24, 0, -.03, .32, .045, .18, 6).rotation.x = Math.PI / 2; h.ball(RED, 0, -.13, .23, .08, .025, .02); h.pipe(0xc89a4a, 0, .2, 0, .42, .44, .04, 14); h.cone(0xc89a4a, 0, .4, 0, .24, .42, 10);
    return (k, t, phase) => { body.rotation.set(0, .5 * k * Math.sin(phase * .3), .06 * Math.sin(t * .9) + .3 * k * Math.sin(phase * .5)); head.rotation.z = .1 * Math.sin(t * 1.1); };
  });

  // Three crows on the fence who are not afraid of him at all.
  set.prop('crows', 'Crows', P.crows, Math.PI, { y: 1.2, radius: 1.1 }, 'caw', object => {
    const crows = [-.7, 0, .7].map((x, i) => { const crow = addGroup(THREE, object, 'Crow', x, .92, 0, .4 * (1 - i)), { ball, box, cone } = own(crow); ball(0x34384a, 0, .2, 0, .16, .18, .24); ball(0x34384a, 0, .42, .14, .14); cone(0xffb52e, 0, .4, .32, .045, .16, 5).rotation.x = Math.PI / 2; eyes(ball, .07, .46, .24, .026); box(0x2a2e3e, 0, .14, -.3, .14, .04, .26).rotation.x = .4; for (const s of [-1, 1]) box(0xffb52e, s * .06, .02, .02, .025, .08, .06);
      const wings = [-1, 1].map(s => { const wing = addGroup(THREE, crow, 'Crow wing', s * .14, .28, 0); own(wing).ball(0x2a2e3e, s * .03, -.08, -.04, .04, .15, .2); return { wing, s }; }); return { crow, wings, i }; });
    return (k, t, phase) => { for (const { crow, wings, i } of crows) { crow.position.y = .92 + .7 * k * Math.sin(phase * .45 + i * .7) ** 2; crow.rotation.z = .08 * Math.sin(t * 1.2 + i * 2); for (const { wing, s } of wings) wing.rotation.z = s * k * (.8 + .5 * Math.sin(phase * 1.2 + i)); } };
  });

  // Ducks on a little pond.
  set.prop('ducks', 'Ducks', P.ducks, 0, { y: .4, radius: 1.5 }, 'quack', object => {
    const { pipe, ball } = own(object); pipe(0xd8c890, 0, .02, 0, 1.7, 1.75, .04, 22); pipe(0x6ac4e8, 0, .045, 0, 1.5, 1.5, .04, 22); for (let i = 0; i < 7; i++) ball([0xb8b0a4, 0xccc4b8][i % 2], 1.6 * Math.sin(i * .95), .08, 1.6 * Math.cos(i * .95), .17, .12, .15);
    const ducks = [[0, .8, 1, 0xffffff], [2.4, .75, .62, 0xffdc5a], [3.1, .8, .62, 0xffdc5a]].map(([from, r, size, tint]) => { const duck = addGroup(THREE, object, 'Duck'), o = own(duck); duck.scale.setScalar(size); o.ball(tint, 0, .14, 0, .2, .17, .3); o.ball(tint, 0, .24, -.26, .08, .08, .12); o.ball(tint, 0, .42, .2, .14); o.ball(0xff9a2e, 0, .39, .36, .08, .03, .09); eyes(o.ball, .07, .46, .3, .024); return { duck, from, r }; });
    let way = 0; return (k, t, phase, dt) => { way += dt * (.35 + .9 * k); for (const { duck, from, r } of ducks) { const a = way + from; duck.position.set(Math.sin(a) * r, .06 + .24 * k * Math.sin(phase * .5 + from) ** 2, Math.cos(a) * r); duck.rotation.y = a + Math.PI / 2; } };
  });

  // An engine on trestles that the mechanic mends.
  set.prop('engine', 'Engine', P.engine, -1.2, { y: 1, radius: .8 }, 'tinker', object => {
    const { box } = own(object); for (const s of [-1, 1]) for (const lean of [-1, 1]) box(WOOD, s * .4, .38, lean * .16, .08, .8, .08).rotation.x = lean * .3; box(WOOD, 0, .78, 0, 1.1, .08, .4); const core = addGroup(THREE, object, 'Engine core', 0, 1.1, 0), o = own(core); o.box(0x8a96a2, 0, 0, 0, .5, .36, .42); for (const s of [-1, 1]) for (const z of [-.12, .14]) { const pot = o.pipe(0x5a6470, s * .4, 0, z, .11, .11, .34, 10); pot.rotation.z = Math.PI / 2; } o.ball(GOLD, 0, 0, .26, .1);
    return (k, t, phase) => { core.position.y = 1.1 + .05 * k * Math.sin(phase * 1.3) ** 2; core.rotation.z = .1 * k * Math.sin(phase * 1.1); };
  });

  // The friendly Moon in the morning sky, a little nearer than when Neil was six.
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 7 }, 'moon', object => {
    object.position.y = 15.5; object.lookAt(0, 1, 0); object.scale.setScalar(1.15);
    const face = createMoonFace(THREE, kit, object);
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });

  // Butterflies over the grass.
  const flutter = createInstances(THREE, scene, 'Butterflies', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0x6ac0ff, { emissive: 0x204060 }), 16); let time = 0;
  const drift = () => { for (let i = 0; i < 16; i++) { const pair = i >> 1, a = pair * TAU / 8 + time * .12, r = 3.2 + pair % 4; flutter.put(i, [Math.sin(a) * r + (i % 2 ? .07 : -.07), .8 + .4 * Math.sin(time * 1.5 + pair), Math.cos(a) * r], [.08, .012, .1], [0, a, (i % 2 ? 1 : -1) * .9 * Math.sin(time * 12 + pair)]); } };
  drift();
  return { state, targets: set.targets,
    update(dt) { time += dt; set.update(dt); drift(); },
    reset() { Object.assign(state, { moon: 0, coins: 0, car: 0 }); time = 0; set.reset(); drift(); } };
}
