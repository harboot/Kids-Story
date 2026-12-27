import { addGroup } from '../../core/geometry.js';
import { createCountry } from './country.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// A loggia high over Florence in the afternoon: arches on slim columns, and beyond the
// parapet the river, roofs and blue hills. The country lies all round (country.js).
export const LOGGIA = Object.freeze({ half: 9, back: -5.8, front: 9.5 });
export const LOGGIA_PLACES = Object.freeze({ cat: Object.freeze([-3.1, -5.6]), boat: Object.freeze([2.4, -13]) });
const STONE = 0xf0e4cc, TRIM = 0xc89870;

export function createLoggia(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Loggia'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F } = LOGGIA;
  // The valley far below the loggia, up to the horizon.
  createCountry(THREE, scene, kit, 'day', { land: -3.22, keep: (x, z) => (z < -27 || z > -9 && Math.abs(x) > 15) });
  own.box(0x8a5a40, 0, -1.9, (B + F) / 2, H * 2 + .8, 3.5, F - B);
  const tiles = createInstances(THREE, room, 'Floor tiles', kit.box, lambert(THREE, 0xffffff), 15 * 13);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 13; j++) { const n = i * 13 + j; tiles.put(n, [-H + .6 + i * 1.2, -.08, B + .6 + j * 1.18], [1.16, .2, 1.14]); tiles.color(n, (i + j) % 2 ? 0xd8956a : 0xecc490); }
  // Parapet with little pillars, then tall columns and round arches.
  own.box(STONE, 0, 1.05, B, H * 2, .18, .6); own.box(TRIM, 0, .12, B, H * 2, .24, .5);
  for (let x = -H + .4; x < H; x += .8) { own.pipe(STONE, x, .58, B, .12, .12, .8, 8); own.ball(STONE, x, .55, B, .17, .17, .17); }
  for (const x of [-8.6, -4.8, 4.8, 8.6]) { own.pipe(STONE, x, 3, B, .22, .26, 4, 10); own.box(TRIM, x, 5.05, B, .65, .22, .65); }
  createArches(THREE, room, kit, B);
  own.box(STONE, 0, 6.95, B, H * 2 + .6, .5, .6); own.box(0xc4533a, 0, 7.4, B, H * 2 + 1, .45, 1);
  for (const s of [-1, 1]) { own.box(0xecd4a8, s * (H + .2), 2.6, (B + F) / 2, .4, 5.2, F - B); own.box(TRIM, s * (H + .15), 5.3, (B + F) / 2, .55, .25, F - B); own.pipe(0xc4673f, s * 7.9, .4, -4.6, .45, .32, .8, 10); for (let i = 0; i < 6; i++) own.ball(i % 2 ? 0x5a9a4a : 0x6aaa54, s * 7.9 + .3 * Math.sin(i * 2), 1 + .25 * (i % 3), -4.6 + .3 * Math.cos(i * 2), .34); }
  // River with a bridge, roofs of the city and cypresses.
  own.box(0x6ab4dc, 0, -3.1, -14, 150, .1, 5);
  for (const x of [-12, -9, -6, -3]) own.box(TRIM, x, -2.6, -14, .7, 1.2, 1.6); own.box(STONE, -7.5, -1.9, -14, 11, .3, 2);
  for (let i = 0; i < 44; i++) { const x = -26 + i * 1.2 + chance(i), z = -18 - 6 * chance(i + 5), h = 1.4 + 2.2 * chance(i + 70); own.box([0xf4d8a0, 0xe8b880, 0xf6e6c8, 0xe0a878][i % 4], x, -3.2 + h / 2, z, 1.1, h, 1); own.cone([0xc4533a, 0xd8673f][i % 2], x, -3.2 + h + .35, z, 1, .7, 4).rotation.y = Math.PI / 4; }
  for (let i = 0; i < 14; i++) { const x = -30 + i * 4.6 + 2 * chance(i + 2); own.ball(0x3f6a4a, x, -1.6, -11.5 - 9 * (i % 2), .45, 1.7, .45); }
}

/**
 * The three round arches. Their stones are cut to fit: neighbours share their edges and
 * never lie over each other, which would flicker.
 */
function createArches(THREE, parent, kit, z) {
  const arches = addGroup(THREE, parent, 'Arches'), tints = [TRIM, STONE].map(color => lambert(THREE, color)), STONES = 15, SPRING = 5.16, DEPTH = .36;
  for (const [x, w] of [[-6.7, 3.8], [0, 9.6], [6.7, 3.8]]) {
    const at = (rx, ry, i) => { const a = -Math.PI / 2 + i / STONES * Math.PI; return new THREE.Vector2(x + Math.sin(a) * rx, SPRING + Math.cos(a) * ry); };
    for (let i = 0; i < STONES; i++) {
      const shape = new THREE.Shape([at(w / 2, 1.52, i), at(w / 2, 1.52, i + 1), at(w / 2 - .32, 1.2, i + 1), at(w / 2 - .32, 1.2, i)]);
      kit.mesh(new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false }), tints[i % 2], 0, 0, z - DEPTH / 2, 1, 1, 1, arches);
    }
  }
}

/** The cat on the parapet and the boat on the river. */
export function createLoggiaFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = LOGGIA_PLACES, set = createPropSet(THREE, scene, sound), state = { pounce: 0 };
  const loose = (parent, name, x, y, z) => addGroup(THREE, parent, name, x, y, z);
  set.prop('cat', 'Loggia cat', P.cat, .35, { y: 1.55, radius: .9 }, 'meow', object => {
    const cat = loose(object, 'Cat body', 0, 1.14, 0), c = own(cat), FUR = 0xe8a050;
    c.ball(FUR, 0, .26, 0, .26, .28, .32); c.ball(0xfff0d4, 0, .2, .2, .15, .18, .14); for (const s of [-1, 1]) c.ball(FUR, s * .13, .05, .24, .08, .06, .11);
    const head = loose(cat, 'Cat head', 0, .66, .12), h = own(head); h.ball(FUR, 0, 0, 0, .21, .19, .18); for (const s of [-1, 1]) { h.cone(FUR, s * .12, .2, 0, .07, .14, 4); h.ball(0x2a4a2a, s * .08, .03, .17, .032, .04, .015); } h.ball(0xff7a8a, 0, -.04, .19, .025);
    const tail = loose(cat, 'Cat tail', .22, .1, -.18); own(tail).ball(FUR, .06, .25, 0, .07, .3, .07).rotation.z = -.4;
    return (k, t, phase) => { const go = Math.max(k, state.pounce); cat.position.y = 1.14 + .35 * go * Math.sin(phase * .55) ** 2; head.rotation.set(0, .4 * Math.sin(t * .7) * (1 - go), .2 * go * Math.sin(t * 4)); tail.rotation.z = (.2 + .5 * go) * Math.sin(t * 3); };
  });
  set.prop('boat', 'River boat', P.boat, 0, { y: -2.3, radius: 1.6 }, 'splash', object => {
    const boat = loose(object, 'Boat hull', 0, -2.9, 0), b = own(boat);
    b.ball(0x8a5a38, 0, 0, 0, 1.3, .3, .55); b.pipe(0x6a4428, 0, .9, 0, .05, .06, 1.8, 6); b.ball(0xfff6e6, .45, 1.1, 0, .42, .65, .04); b.ball(0xd8443a, .14, 1.9, 0, .2, .1, .03);
    return (k, t, phase) => { boat.position.x = 1.2 * Math.sin(t * .25) + .8 * k * Math.sin(phase * .25); boat.position.y = -2.9 + .04 * Math.sin(t * 2) + .5 * k * Math.sin(phase * .5) ** 2; boat.rotation.z = .12 * k * Math.sin(phase * .6); };
  });
  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { state.pounce = 0; set.reset(); } };
}
