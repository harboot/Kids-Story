import { addGroup } from '../../core/geometry.js';
import { hangModelPlane } from './model-planes.js';
import { createMoonFace } from './moon.js';
import { ROOM } from './bedroom.js';
import { createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped in Neil's room. He stands at 0, 0 on the rug; the camera only looks in
// through the open front, so things on the floor stay behind z = 2.6.
export const HOME_PLACES = Object.freeze({
  bench: Object.freeze([-4.6, -4.7]), lamp: Object.freeze([-6, -4.8]), fan: Object.freeze([3.2, -.9]), bed: Object.freeze([5.7, -3.7]), cat: Object.freeze([5.6, -2.8]),
  radio: Object.freeze([3, -5.3]), chest: Object.freeze([-6.4, 1.7]), box: Object.freeze([2, 2.3]), globe: Object.freeze([-1.9, -4.9]), moon: Object.freeze([.7, -14]),
});
/** Where the models hang: [x, z, length of the thread], in the order in which Neil finishes them. */
export const FLEET = Object.freeze([[-1.5, -2, 1.5], [1.6, -2, 1.9], [0, -4.4, 1.3], [-3.8, .4, 1.4], [3.8, .4, 1.6], [-5.6, -2, 1.2], [5.4, -2, 1.3], [-2.6, 2.6, 1.1], [2.8, 2.6, 1.3], [-3.2, -4.4, 1.5], [3.6, -4.4, 1.7], [0, .4, 1], [-6, 2.6, 1.4], [6, 2.6, 1.2]].map(Object.freeze));
const BULK = [['bench', 1.7, 1.9], ['fan', .9, 2.4], ['bed', 2.1, 1.6], ['radio', .9, 2.1], ['chest', 1, 1.3], ['box', .8, .8], ['globe', .7, 1.9]];
export const homeGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - HOME_PLACES[id][0], z - HOME_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > ROOM.half - .5 || z < ROOM.back + .8 ? ROOM.height : 0);

const INK = 0x2a1f22, WHITE = 0xffffff, WOOD = 0xb98250, DARK = 0x7a4e30, RED = 0xd8452e, GOLD = 0xffd23a, CREAM = 0xfff0d0;
const ease = k => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };

export function createBedroomFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = HOME_PLACES, set = createPropSet(THREE, scene, sound);
  // Set by the scene: how many models hang already, the fan's wind, the winking Moon.
  const state = { finished: FLEET.length, wind: 0, moon: 0 };
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };

  // The models under the ceiling; each one can be tapped.
  FLEET.forEach(([x, z, thread], n) => set.prop(`plane-${n + 1}`, 'Hanging plane', [x, z], n * 1.7, { y: -thread, radius: .85 }, 'glide', object => {
    object.position.y = ROOM.height - .08;
    const { swing, body } = hangModelPlane(THREE, kit, object, n, thread);
    return (k, t, phase) => {
      const grown = ease(state.finished - n), wind = state.wind;
      object.visible = grown > .01; object.scale.setScalar(Math.max(.001, grown));
      swing.rotation.set(.05 * Math.sin(t * .8 + n) + (.16 * wind + .22 * k) * Math.sin(phase * .4 + n), .5 * Math.sin(t * .3 + n * 2) + 1.2 * k * Math.sin(phase * .25), .05 * Math.sin(t * .7 + n * 3) + (.14 * wind + .2 * k) * Math.cos(phase * .4 + n));
      body.rotation.z = .1 * Math.sin(t * .9 + n) + .35 * k * Math.sin(phase * .5);
    };
  }));

  // The bench: a half-built plane, glue, strips of balsa wood.
  set.prop('bench', 'Workbench', P.bench, 0, { y: 1.2, radius: 1.4 }, 'tinker', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, 1.1, 0, 3.1, .12, 1.3); for (const x of [-1.4, 1.4]) for (const z of [-.5, .5]) box(DARK, x, .53, z, .14, 1.05, .14); box(DARK, .8, .82, .1, 1.2, .42, 1.05); ball(GOLD, .8, .82, .66, .06); box(0x4a8a6a, -.1, 1.17, .15, 1.6, .02, .9);
    for (let i = 0; i < 6; i++) box(0xe8c890, 1, 1.18 + i * .03, -.3 + .05 * (i % 2), .9, .025, .08).rotation.y = .1 * (i - 3);
    for (const [x, tint] of [[.75, RED], [.98, 0x3f9ad8], [1.2, GOLD]]) { pipe(0xe8eef0, x, 1.27, .3, .08, .08, .2, 8); pipe(tint, x, 1.25, .3, .082, .082, .12, 8); }
    pipe(0xffffff, -1.05, 1.28, .35, .05, .09, .24, 8); pipe(0xff8a2e, -1.05, 1.44, .35, .015, .045, .1, 6);
    const work = addGroup(THREE, object, 'Half-built plane', -.1, 1.36, .12), w = own(work); for (const z of [-.45, -.15, .15, .4]) { w.box(0xf0d8a0, 0, 0, z, .2 - Math.abs(z) * .16, .2 - Math.abs(z) * .16, .03); } for (const s of [-1, 1]) for (const y of [-.07, .07]) w.box(0xe0b878, s * .07, y, 0, .02, .02, 1); for (const z of [-.02, .3]) w.box(0xe0b878, 0, .1, z, 1.5, .025, .03); for (let i = 0; i < 9; i++) w.box(0xf0d8a0, -.72 + i * .18, .1, .14, .02, .05, .34);
    return (k, t, phase) => { work.position.y = 1.36 + .4 * k * Math.sin(phase * .4) ** 2; work.rotation.set(0, .3 + .7 * k * Math.sin(phase * .3), .2 * k * Math.sin(phase * .6)); };
  });
  set.prop('lamp', 'Desk lamp', P.lamp, .7, { y: 1.75, radius: .6 }, 'lamp', object => {
    const { pipe, ball } = own(object); pipe(RED, 0, 1.2, 0, .2, .24, .08, 12); pipe(0x5a5a66, 0, 1.55, 0, .03, .03, .7, 6); ball(0x5a5a66, 0, 1.9, 0, .05);
    const head = addGroup(THREE, object, 'Lamp head', 0, 1.9, 0), h = own(head); h.cone(RED, 0, 0, .22, .3, .4, 12).rotation.x = -1.1; const bulb = addGroup(THREE, head, 'Lamp bulb', 0, -.06, .32); mesh(new THREE.IcosahedronGeometry(.13, 1), new THREE.MeshBasicMaterial({ color: 0xffe890 }), 0, 0, 0, 1, 1, 1, bulb);
    return (k, t, phase) => { head.rotation.set(.12 * Math.sin(t * .6) + .3 * k * Math.sin(phase * .4), .4 * k * Math.sin(phase * .5), 0); bulb.scale.setScalar(1 + .06 * Math.sin(t * 5) + .9 * k); };
  });

  // The fan on a stool: Neil tests his planes in its wind.
  set.prop('fan', 'Fan', P.fan, -1.3, { y: 1.5, radius: .9 }, 'fan', object => {
    const { box, pipe, ball } = own(object); for (const x of [-.26, .26]) for (const z of [-.26, .26]) box(DARK, x, .35, z, .08, .7, .08); box(WOOD, 0, .74, 0, .78, .09, .78); pipe(0x3f7a6a, 0, .84, 0, .24, .3, .12, 12); pipe(0x3f7a6a, 0, 1.05, 0, .05, .07, .36, 8);
    const head = addGroup(THREE, object, 'Fan head', 0, 1.6, 0), h = own(head); h.ball(0x3f7a6a, 0, 0, -.18, .18, .18, .24); for (const z of [-.02, .2]) mesh(new THREE.TorusGeometry(.58, .025, 6, 28), matte(GOLD), 0, 0, z, 1, 1, 1, head); for (let i = 0; i < 8; i++) h.box(GOLD, 0, 0, .2, 1.14, .018, .018).rotation.z = i * Math.PI / 8; h.ball(GOLD, 0, 0, .22, .1, .1, .05);
    const shape = []; for (let i = 0; i < 4; i++) shape.push(new THREE.BoxGeometry(.24, .5, .02).translate(0, .28, 0).rotateZ(i * Math.PI / 2)); const blades = addGroup(THREE, head, 'Fan blades', 0, 0, .09), wings = shape.map(geometry => { const one = mesh(geometry, lambert(THREE, 0xc8dce8), 0, 0, 0, 1, 1, 1, blades); one.name = 'Fan blade'; return one; });
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * 13 * Math.max(k, state.wind); for (const one of wings) one.rotation.z = turn; head.rotation.y = .16 * Math.sin(t * .6) * (1 - state.wind); };
  });

  // The bed with a quilt, and the cat who sleeps on it.
  set.prop('bed', 'Bed', P.bed, 0, { y: .8, radius: 1.5 }, 'toys', object => {
    const { box, ball } = own(object); box(DARK, 0, .4, 0, 2.3, .3, 3.9); box(CREAM, 0, .68, 0, 2.15, .3, 3.75); for (const [z, h] of [[-1.95, 1.9], [1.95, 1.2]]) { box(WOOD, 0, h / 2, z, 2.4, h, .14); for (const s of [-1, 1]) ball(GOLD, s * 1.15, h + .08, z, .11); }
    const pillow = addGroup(THREE, object, 'Pillow', 0, .95, -1.4); own(pillow).ball(WHITE, 0, 0, 0, .8, .2, .42);
    const quilt = addGroup(THREE, object, 'Quilt', 0, .86, .45), q = own(quilt); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) q.box([0x4a90d0, 0xffd23a, 0xe8604a, CREAM][(i * 3 + j) % 4], -.84 + i * .56, 0, -1.1 + j * .56, .56, .1, .56); for (const s of [-1, 1]) q.box(0x4a90d0, s * 1.14, -.2, 0, .06, .5, 2.8);
    return (k, t, phase) => { pillow.position.y = .95 + .7 * k * Math.sin(phase * .4) ** 2; pillow.rotation.z = .4 * k * Math.sin(phase * .5); quilt.scale.y = 1 + .5 * k * Math.sin(phase * .5) ** 2; };
  });
  set.prop('cat', 'Cat', P.cat, -.9, { y: 1.3, radius: .6 }, 'purr', object => {
    const cat = addGroup(THREE, object, 'Cat body', 0, .93, 0), c = own(cat), G = 0x8a8490; c.ball(G, 0, .22, -.08, .3, .24, .42); for (const z of [-.3, -.08, .14]) c.ball(0x5a5460, 0, .42, z, .2, .05, .05); c.ball(WHITE, 0, .14, .26, .18, .13, .13);
    const head = addGroup(THREE, cat, 'Cat head', 0, .46, .3), h = own(head); h.ball(G, 0, 0, 0, .25, .22, .22); h.ball(WHITE, 0, -.07, .17, .12, .08, .08); h.ball(0xff8a8a, 0, -.03, .25, .03, .024, .024); for (const s of [-1, 1]) h.cone(G, s * .15, .22, 0, .09, .18, 4); eyes(h.ball, .1, .04, .2, .03);
    const tail = addGroup(THREE, cat, 'Cat tail', 0, .14, -.46); own(tail).ball(G, .14, .05, -.08, .08, .08, .26); own(tail).ball(0x5a5460, .22, .08, -.32, .075, .07, .09);
    return (k, t, phase) => { cat.scale.y = 1 + .03 * Math.sin(t * 1.5) + .1 * k; cat.position.y = .93 + .2 * k * Math.sin(phase * .5) ** 2; head.rotation.set(-.25 * k, .4 * Math.sin(t * .5) * (1 - k), .1 * Math.sin(t * .8)); tail.rotation.y = .3 * Math.sin(t * 1.2) + .5 * k * Math.sin(phase * .6); };
  });

  // The big wooden radio of the 1930s.
  set.prop('radio', 'Radio', P.radio, 0, { y: 1, radius: .9 }, 'radio', object => {
    const body = addGroup(THREE, object, 'Radio body'), { box, pipe, ball } = own(body); box(0x9a5c34, 0, .85, 0, 1.25, 1.5, .7); pipe(0x9a5c34, 0, 1.6, 0, .625, .625, .7, 18).rotation.x = Math.PI / 2; for (const x of [-.5, .5]) box(DARK, x, .06, 0, .16, .14, .6); box(0xe8c890, 0, .7, .36, .9, .9, .03); for (let i = 0; i < 5; i++) box(DARK, -.36 + i * .18, .7, .385, .05, .9, .03); for (const x of [-.32, .32]) ball(GOLD, x, 1.3, .38, .07, .07, .05);
    const dial = addGroup(THREE, body, 'Radio dial', 0, 1.68, .37); mesh(new THREE.CylinderGeometry(.3, .3, .03, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe6a0 }), 0, 0, 0, 1, 1, 1, dial); const needle = addGroup(THREE, dial, 'Radio needle', 0, 0, .03); own(needle).box(RED, 0, .1, 0, .03, .24, .02);
    return (k, t, phase) => { needle.rotation.z = .5 * Math.sin(t * .4) + 1.1 * k * Math.sin(phase * .4); body.scale.set(1 + .05 * k * Math.sin(phase * 1), 1 + .05 * k * Math.sin(phase * 1 + 1.6), 1); };
  });

  // The toy chest: a ball, a bear and a boat jump out.
  set.prop('chest', 'Toy chest', P.chest, 1.2, { y: .7, radius: .9 }, 'toys', object => {
    const { box, ball } = own(object); box(0x3f86c8, 0, .38, 0, 1.4, .7, .85); for (const s of [-1, 1]) box(GOLD, s * .5, .38, .01, .1, .72, .88); ball(GOLD, 0, .5, .45, .07);
    const lid = addGroup(THREE, object, 'Chest lid', 0, .73, -.42); own(lid).box(0x2f6aa4, 0, .05, .43, 1.46, .1, .9); lid.rotation.x = -.5;
    const toys = [['Ball', -.4, o => { o.ball(RED, 0, 0, 0, .2); o.ball(WHITE, 0, .02, 0, .205, .06, .205); }], ['Bear', 0, o => { o.ball(0xb8763c, 0, 0, 0, .2, .2, .17); for (const s of [-1, 1]) o.ball(0xb8763c, s * .15, .17, 0, .07); o.ball(0xf0d0a0, 0, -.05, .14, .09, .07, .06); eyes(o.ball, .08, .04, .15, .025); }], ['Boat', .42, o => { o.ball(DARK, 0, 0, 0, .13, .1, .24); o.box(WHITE, 0, .2, 0, .02, .26, .2); }]].map(([name, x, build]) => { const one = addGroup(THREE, object, name, x, .74, .06); build(own(one)); return one; });
    return (k, t, phase) => { lid.rotation.x = -.5 - .7 * k; toys.forEach((one, i) => { one.position.y = .74 + .9 * k * Math.sin(phase * .45 + i * .8) ** 2; one.rotation.y = k * Math.sin(phase * .5 + i); }); };
  });

  // An opened model kit, with loose wings and wheels.
  set.prop('box', 'Model kit', P.box, -.5, { y: .4, radius: .8 }, 'pop', object => {
    const { box } = own(object); box(0xe8503a, 0, .14, 0, 1.1, .26, .75); box(CREAM, 0, .275, 0, 1, .02, .65); const cover = box(GOLD, -.55, .12, -.62, 1.1, .06, .75); cover.rotation.set(.12, .3, 0);
    const bits = [['Kit wing', -.28, o => o.box(0x3f9ad8, 0, 0, 0, .6, .03, .16)], ['Kit wheel', .1, o => { o.pipe(INK, 0, 0, 0, .11, .11, .06, 12); o.pipe(GOLD, 0, 0, 0, .05, .05, .07, 8); }], ['Kit propeller', .36, o => { o.box(0xe0b878, 0, 0, 0, .34, .03, .06); o.ball(RED, 0, .02, 0, .05); }]].map(([name, x, build], i) => { const one = addGroup(THREE, object, name, x, .33, .1 * (i - 1)); build(own(one)); return one; });
    return (k, t, phase) => bits.forEach((one, i) => { one.position.y = .33 + .75 * k * Math.sin(phase * .45 + i * .9) ** 2; one.rotation.set(k * Math.sin(phase * .5 + i), .3 * i, 0); });
  });

  // A little globe under the window.
  set.prop('globe', 'Globe', P.globe, 0, { y: 1.2, radius: .7 }, 'yes', object => {
    const { box, pipe } = own(object); box(WOOD, 0, .4, 0, .8, .8, .7); pipe(DARK, 0, .85, 0, .2, .26, .1, 12); pipe(GOLD, 0, 1, 0, .03, .03, .26, 6); mesh(new THREE.TorusGeometry(.43, .025, 6, 22, Math.PI * 1.2), matte(GOLD), 0, 1.45, 0, 1, 1, 1, object).rotation.z = -Math.PI * .7;
    const world = addGroup(THREE, object, 'Globe world', 0, 1.45, 0), w = own(world); mesh(new THREE.IcosahedronGeometry(.37, 2), matte(0x4a9ad8), 0, 0, 0, 1, 1, 1, world); for (let i = 0; i < 12; i++) { const a = i * 2.4, y = -.8 + 1.6 * (i + .5) / 12, r = Math.sqrt(1 - y * y); w.ball([0x7ab850, 0xd8b060][i % 2], Math.sin(a) * r * .34, y * .34, Math.cos(a) * r * .34, .1, .08, .1); }
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.25 + 3 * k); world.rotation.y = turn; };
  });

  // The friendly Moon looks in at the window, closer than on the airfield.
  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 1.6 }, 'moon', object => {
    object.position.y = 4.2; object.scale.setScalar(.3); const face = createMoonFace(THREE, kit, object, { glow: 0x4a5c94 });
    return (k, t, phase) => face(Math.max(k, state.moon), t, phase);
  });

  return { state, targets: set.targets, update: set.update,
    reset() { Object.assign(state, { finished: FLEET.length, wind: 0, moon: 0 }); set.reset(); } };
}
