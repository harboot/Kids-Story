import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createPainter } from '../../core/painter.js';
import { buildCity, createStrollers } from './city.js';
import { addAwning, addMarket } from './market.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The bazaar (scene 1): the cloth stall of Aladdin's mother in the middle, and round it spices,
// lanterns, fruit, a fountain, a dove tower, dye pots, a bread oven, clay jars and a camel.
export const BAZAAR = Object.freeze({
  counter: Object.freeze({ z: -1.95, top: .96, half: 1.95 }), rolls: Object.freeze([[-.42, 1.08, -1.9], [.42, 1.08, -1.9], [0, 1.3, -1.9]]),
  spices: Object.freeze([-5.6, -2.4]), lanterns: Object.freeze([5.4, -2.8]), fruit: Object.freeze([6.7, 1]), fountain: Object.freeze([5.3, -7.6]), doves: Object.freeze([-6.4, -7.4]),
  dyes: Object.freeze([-6, 4.4]), oven: Object.freeze([8.2, 4.9]), jars: Object.freeze([3.6, 9.4]), camel: Object.freeze([-8.8, .9]),
});
const B = BAZAAR, near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
/** The height the camera must clear. */
export const bazaarGround = (x, z) => (Math.abs(x) < 2.6 && z < -.95 && z > -3.6 ? 3.5 : near(x, z, B.spices, 1.8) || near(x, z, B.lanterns, 1.8) ? 3.2 : near(x, z, B.camel, 1.7) ? 3 : near(x, z, B.doves, 1.2) ? 4.4 : near(x, z, B.dyes, 1.7) || near(x, z, B.oven, 1.4) || near(x, z, B.fountain, 1.5) ? 2.2 : near(x, z, B.fruit, 1.4) ? 1.7 : near(x, z, B.jars, 1.2) ? 1.3 : Math.hypot(x, z) > 14.8 ? 9 : Math.hypot(x, z) > 11.2 ? 5.2 : .2);

const SILK = [0xf0406a, 0x22a8b8, 0xffb52e, 0x7a5ac8, 0x5ab868, 0xf07a3c, 0x3f7ac8];
/** Tools for a prop: boxes, balls and tubes on `object`. */
export const shapesOf = (THREE, kit) => object => {
  const { mesh, box, round, matte } = kit;
  return [(color, x, y, z, w, h, d) => mesh(box, matte(color), x, y, z, w, h, d, object), (color, x, y, z, a, b = a, c = a) => mesh(round, matte(color), x, y, z, a, b, c, object),
    (color, x, y, z, top, low, h, sides = 12) => mesh(new THREE.CylinderGeometry(top, low, h, sides), matte(color), x, y, z, 1, 1, 1, object)];
};
/** The counter: planks, a cloth that hangs over its front in folds, and Mother's sewing things. */
function buildCounter(THREE, object, z, top, half) {
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), pipe = new THREE.CylinderGeometry(1, 1, 1, 12), bowl = new THREE.CylinderGeometry(.19, .14, .16, 14);
  for (let i = 0; i < 4; i++) paint.add(cube, [0xbd7e4c, 0xb07142, 0xc48752, 0xb5764a][i], { at: [0, top - .05, z - .357 + i * .238], scale: [half * 2, .1, .225] });
  // The folds: narrow strips, turned this way and that, with a golden hem.
  for (let i = 0; i < 26; i++) { const x = -half + .075 + i * (half * 2 - .15) / 25, turn = i % 2 ? .42 : -.42, tint = Math.floor(i / 2) % 2 ? 0x2a9a9c : 0x23888c; paint.add(cube, tint, { at: [x, .52, z + .47], turn: [0, turn, 0], scale: [.17, .72, .02] }).add(cube, 0xffc93c, { at: [x, .185, z + .472], turn: [0, turn, 0], scale: [.172, .06, .026] }); }
  paint.add(cube, 0xfff0d0, { at: [0, top - .1, z + .5], scale: [half * 2 + .04, .12, .03] });
  for (let i = 0; i < 13; i++) paint.add(ball, i % 2 ? 0xe8506a : 0xffc93c, { at: [-half + .15 + i * (half * 2 - .3) / 12, top - .2, z + .51], scale: [.035, .05, .03] });
  // At her end: a basket of yarn, spools, a pincushion and scissors. At the other: folded cloth and a brass bell.
  paint.add(bowl, 0xc89050, { at: [-1.72, top + .08, z + .3] }); [[-1.8, 0xf0406a], [-1.66, 0x22b8c8], [-1.73, 0xffb52e]].forEach(([x, tint], i) => paint.add(ball, tint, { at: [x, top + .19 + .05 * (i > 1), z + .26 + .1 * (i % 2)], scale: [.085, .085, .085] }));
  [0xf0406a, 0x7cc458, 0x7a5ac8].forEach((tint, i) => { const x = -1.36 + i * .12; paint.add(pipe, tint, { at: [x, top + .07, z + .36], scale: [.04, .09, .04] }); for (const y of [.015, .125]) paint.add(pipe, 0xf0d8a8, { at: [x, top + y, z + .36], scale: [.05, .02, .05] }); });
  for (const s of [-1, 1]) paint.add(cube, 0xc8d0d8, { at: [-1.0, top + .015, z + .37], turn: [0, 1.2 + s * .22, 0], scale: [.025, .014, .26] });
  for (let i = 0; i < 4; i++) paint.add(cube, [0x3f7ac8, 0xfff0d0, 0xf07a3c, 0x5ab868][i], { at: [1.66, top + .04 + i * .075, z + .3], turn: [0, .08 * (i % 2 ? 1 : -1), 0], scale: [.4 - i * .02, .07, .28] });
  paint.add(new THREE.SphereGeometry(.075, 12, 6, 0, TAU, 0, Math.PI / 2), 0xf0b83c, { at: [1.28, top, z + .36], scale: [1, 1.2, 1] }).add(ball, 0xffe08a, { at: [1.28, top + .1, z + .36], scale: [.02, .02, .02] });
  // Behind the counter: a chest with her best silks, and two tall baskets of carpets.
  paint.add(cube, 0x7a4a30, { at: [1.1, .3, -3.05], scale: [1.1, .55, .5] }).add(cube, 0xf0b83c, { at: [1.1, .3, -2.795], scale: [.14, .16, .02] }); for (const x of [.66, 1.54]) paint.add(cube, 0xc8943c, { at: [x, .3, -3.05], scale: [.07, .57, .52] });
  for (const [x, n] of [[-1.3, 0], [-1.05, 1], [-1.2, 2]]) paint.add(pipe, [0xb8304a, 0x2a6a8a, 0xf0b030][n], { at: [x, .75, -3.0 + .12 * n], turn: [0, n, .08 * (n - 1)], scale: [.1, 1.4, .1] });
  paint.add(new THREE.CylinderGeometry(.36, .28, .5, 14), 0xc89050, { at: [-1.18, .25, -2.95] });
  paint.mesh('Counter', object, { flatShading: true });
}

/** The cloth stall. `flutter` (0..1) makes the hanging silks wave and the rolls hop. */
function createStall(THREE, scene, kit, own) {
  const object = addGroup(THREE, scene, 'Cloth stall'), [part] = own(object), { z, top, half } = B.counter;
  addAwning(THREE, object, { w: 4.6, d: 2.3, y: 2.95, z: -2.25, color: 0xe8504a, stripes: 10 });
  part(0x9a6040, 0, .45, z, half * 2 - .2, .82, .72); part(0x9a6440, 0, 2.78, -3.08, 4.4, .07, .07);
  buildCounter(THREE, object, z, top, half);
  const places = []; for (const s of [-1, 1]) for (const [dx, dy] of [[0, 0], [.29, 0], [.58, 0], [.145, .25], [.435, .25], [.29, .5]]) places.push([s * (.98 + dx), top + .14 + dy, z]);
  const rolls = createInstances(THREE, object, 'Cloth rolls', new THREE.CylinderGeometry(.14, .14, .8, 12).rotateX(Math.PI / 2), kit.matte(0xffffff), 12), cores = createInstances(THREE, object, 'Roll ends', new THREE.CylinderGeometry(.06, .06, .84, 8).rotateX(Math.PI / 2), kit.matte(0xfff4dc), 12), silks = createInstances(THREE, object, 'Hanging silks', new THREE.BoxGeometry(.52, .5, .025).translate(0, -.25, 0), lambert(THREE, 0xffffff, { emissive: 0x201818 }), 21);
  places.forEach((_, i) => rolls.color(i, SILK[(i * 3 + 1) % 7])); for (let i = 0; i < 21; i++) silks.color(i, SILK[i % 7]);
  const stall = { object, flutter: 0, show(time) {
    const k = stall.flutter;
    places.forEach(([x, y, pz], i) => { const at = [x, y + .3 * k * Math.max(0, Math.sin(time * 5 - Math.abs(x) * 2.4)) ** 2, pz], spin = [0, 0, k * .5 * Math.sin(time * 5 - i)]; rolls.put(i, at, 1, spin); cores.put(i, at, 1, spin); });
    for (let i = 0; i < 7; i++) { // three pieces, one under the other, so a silk bends
      let y = 2.76, pz = -3.08; for (let n = 0; n < 3; n++) { const lean = (.05 + .32 * k) * Math.sin(time * (1.5) + i * .8 - n * .9) + .16 * k; silks.put(i + n * 7, [-1.8 + i * .6, y, pz + .004 * n], 1, [-lean, 0, 0]); y -= .49 * Math.cos(lean); pz += .49 * Math.sin(lean); }
    }
  } };
  return stall;
}

function addProps(THREE, scene, kit, own, { prop }) {
  const { mesh, matte } = kit, wood = 0xb87848, dark = 0x7a4a30, clay = 0xd8885c, brass = 0xf0b83c;
  prop('spice-stall', 'Spice stall', B.spices, .5, { y: 1.2, radius: 1.4 }, 'spices', object => { // six hills of spice; a tap puffs them up
    const [part, , pipe] = own(object), tints = [0xe8502c, 0xffb82c, 0x9a5a2c, 0xc8d83c, 0xf07a4c, 0x7a3f28]; addAwning(THREE, object, { w: 3.2, d: 2, y: 2.7, z: -.1, color: 0xf0a030 });
    part(wood, 0, .72, .1, 3, .1, 1.3); part(dark, 0, .36, .1, 2.8, .66, 1.1); const spots = tints.map((_, i) => [(i % 3 - 1) * .92, .78, i < 3 ? .42 : -.22]);
    spots.forEach(([x, y, z]) => pipe(0xf0dcb0, x, y + .06, z, .36, .28, .14, 14)); for (const x of [-1.9, 1.95]) { mesh(kit.round, matte(0xe0c090), x, .34, .7, .36, .4, .36, object); mesh(kit.round, matte(x < 0 ? 0xffb82c : 0xe8502c), x, .68, .7, .26, .12, .26, object); }
    const hills = createInstances(THREE, object, 'Spice hills', new THREE.ConeGeometry(.31, .5, 14).translate(0, .25, 0), matte(0xffffff), 6), dust = createInstances(THREE, object, 'Spice dust', new THREE.IcosahedronGeometry(.075, 0), lambert(THREE, 0xffffff, { emissive: 0x281c10 }), 60);
    tints.forEach((tint, i) => hills.color(i, tint)); for (let i = 0; i < 60; i++) dust.color(i, tints[i % 6]);
    return (k, t, phase) => {
      spots.forEach(([x, y, z], i) => { const hop = k * Math.max(0, Math.sin(phase * .8 - i * .8)) ** 2; hills.put(i, [x, y + .12, z], [1 - .1 * hop, 1 + .6 * hop, 1 - .1 * hop]); });
      for (let i = 0; i < 60; i++) { const [x, y, z] = spots[i % 6], u = (phase * .09 + chance(i)) % 1, a = i * 2.4; dust.put(i, [x + Math.sin(a) * .4 * u, y + .5 + 1.15 * u, z + Math.cos(a) * .4 * u], Math.max(.0001, k * Math.sin(Math.PI * u) * 1.2)); }
    };
  });
  prop('lantern-stall', 'Lantern stall', B.lanterns, -.5, { y: 1.5, radius: 1.5 }, 'glow', object => { // colored glass that lights up; three brass oil lamps on the table
    const [part, ball, pipe] = own(object), many = 9; for (const x of [-1.5, 1.5]) for (const z of [-.7, .7]) pipe(dark, x, 1.45, z, .05, .07, 2.9); for (const z of [-.7, 0, .7]) part(dark, 0, 2.86, z, 3.3, .08, .08); for (const x of [-1.5, 1.5]) part(dark, x, 2.86, 0, .08, .08, 1.6);
    part(wood, 0, .78, .1, 2.8, .1, 1.1); part(0x7a5ac8, 0, .6, .67, 2.8, .34, .04); for (let i = 0; i < 9; i++) ball(brass, -1.2 + i * .3, .44, .68, .05); part(dark, 0, .36, .1, 2.6, .72, .9);
    for (const [i, x] of [-.9, 0, .9].entries()) { const y = .84, s = 1 + .15 * (i % 2); pipe(brass, x, y + .04, .2, .1, .14, .08); ball(brass, x, y + .17, .2, .19 * s, .11, .13); mesh(new THREE.ConeGeometry(.05, .26, 8).rotateZ(-1.15), matte(brass), x + .26, y + .24, .2, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.08, .02, 6, 14), matte(brass), x - .24, y + .2, .2, 1, 1, 1, object); ball(0xffe08a, x, y + .29, .2, .045); }
    const spots = Array.from({ length: many }, (_, i) => [(i % 3 - 1) * 1.02, 2.84, (Math.floor(i / 3) - 1) * .7, .5 + .3 * chance(i + 4)]), tints = [0xff6a5a, 0x4ad0d0, 0xffc83a, 0xa88af0, 0x7cd87a], glass = lambert(THREE, 0xffffff, { emissive: 0xffb050, emissiveIntensity: .12 });
    const lights = createInstances(THREE, object, 'Lantern glass', new THREE.IcosahedronGeometry(.19, 1).scale(1, 1.2, 1), glass, many), caps = createInstances(THREE, object, 'Lantern caps', new THREE.ConeGeometry(.17, .18, 8), matte(brass), many * 2), cords = createInstances(THREE, object, 'Lantern cords', new THREE.CylinderGeometry(.012, .012, 1, 5).translate(0, -.5, 0), matte(dark), many); for (let i = 0; i < many; i++) lights.color(i, tints[i % 5]);
    return (k, t, phase) => { glass.emissiveIntensity = .12 + .6 * k; spots.forEach(([x, y, z, long], i) => { const lean = .05 * Math.sin(t * 1.3 + i) + .22 * k * Math.sin(phase * .5 + i * .7), at = d => [x + Math.sin(lean) * d, y - Math.cos(lean) * d, z]; cords.put(i, [x, y, z], [1, long, 1], [0, 0, lean]); lights.put(i, at(long + .28), 1 + .1 * k, [0, 0, lean]); caps.put(i * 2, at(long + .06), 1, [0, 0, lean]); caps.put(i * 2 + 1, at(long + .52), .7, [0, 0, lean + Math.PI]); }); };
  });
  prop('fruit-cart', 'Fruit cart', B.fruit, -1, { y: .8, radius: 1.3 }, 'fruit', object => {
    const [part, , pipe] = own(object); part(0x2a9a9c, 0, .7, 0, 2.2, .36, 1.1); part(0xffc93c, 0, .9, 0, 2.3, .07, 1.2); for (const z of [-.6, .6]) { mesh(new THREE.TorusGeometry(.38, .055, 7, 20), matte(dark), -.4, .43, z, 1, 1, 1, object); for (let i = 0; i < 3; i++) part(dark, -.4, .43, z, .05, .72, .045).rotation.z = i * Math.PI / 3; } for (const z of [-.4, .4]) part(dark, 1.45, .74, z, .9, .07, .07); pipe(dark, .85, .28, 0, .05, .05, .56);
    const kinds = [[0xc8304a, .13], [0xf08a2c, .125], [0x8a4a28, .085], [0x9ac84a, .15]], fruit = createInstances(THREE, object, 'Bazaar fruit', new THREE.IcosahedronGeometry(1, 1), matte(0xffffff), 56); for (let i = 0; i < 56; i++) fruit.color(i, kinds[i % 4][0]);
    return (k, t, phase) => { for (let i = 0; i < 56; i++) { const a = i % 4, n = Math.floor(i / 4), low = n < 9, x = -.78 + a * .52 + (low ? n % 3 - 1 : (n - 9) % 2 - .5) * .155, z = low ? (Math.floor(n / 3) - 1) * .26 : (Math.floor((n - 9) / 2) - .75) * .24, r = kinds[a][1]; fruit.put(i, [x, .95 + r * (low ? .9 : 2.3) + .55 * k * Math.max(0, Math.sin(phase * .9 - a * .9 - n * .25)) ** 2, z], r, [i, i * 2, 0]); } };
  });
  prop('fountain', 'Fountain', B.fountain, 0, { y: .9, radius: 1.4 }, 'water', object => {
    const [, ball, pipe] = own(object), stone = 0xf6e6c8, tile = 0x2a9ab0, water = 0x7ad8ec; pipe(stone, 0, .25, 0, 1.42, 1.5, .5, 8); pipe(tile, 0, .3, 0, 1.455, 1.48, .16, 8); pipe(water, 0, .49, 0, 1.22, 1.22, .08, 16); pipe(stone, 0, .8, 0, .16, .24, .7); pipe(stone, 0, 1.2, 0, .68, .3, .2, 12); pipe(water, 0, 1.29, 0, .58, .58, .05, 14); pipe(stone, 0, 1.45, 0, .08, .12, .36); ball(0xffc93c, 0, 1.68, 0, .12);
    const many = 84, drops = createInstances(THREE, object, 'Fountain drops', new THREE.IcosahedronGeometry(.05, 0), lambert(THREE, 0xd8f8ff, { emissive: 0x4a7a88 }), many);
    return (k, t, phase) => { for (let i = 0; i < many; i++) { const inner = i < 28, a = i % 7 / 7 * TAU + (inner ? 0 : .3), u = (t * .62 + phase * .03 + Math.floor(i / 7) / (inner ? 4 : 8)) % 1, r = inner ? .1 + .4 * u : .62 + .42 * u, top = inner ? 1.7 : 1.26, end = inner ? 1.3 : .52; drops.put(i, [Math.sin(a) * r, top + (end - top) * u * u + (inner ? .9 + 2.4 * k : .16 + .9 * k) * u * (1 - u) * 1.6, Math.cos(a) * r], 1 + .5 * k); } };
  });
  prop('dove-tower', 'Dove tower', B.doves, .7, { y: 2.2, radius: 1.5 }, 'wings', object => { // seven white doves that fly a round
    const [part, , pipe] = own(object); pipe(0xf0c890, 0, 1.3, 0, .62, .85, 2.6, 10); pipe(0xfff0d0, 0, 2.66, 0, .78, .78, .16, 10); mesh(new THREE.SphereGeometry(.62, 14, 7, 0, TAU, 0, Math.PI / 2), matte(0x2aa8a8), 0, 2.74, 0, 1, 1.05, 1, object); mesh(new THREE.ConeGeometry(.07, .5, 6), matte(0xffc93c), 0, 3.6, 0, 1, 1, 1, object);
    for (let i = 0; i < 14; i++) { const a = i / 7 * TAU + (i > 6 ? .45 : 0), y = i > 6 ? 1.35 : 2.05, r = i > 6 ? .72 : .66; part(0x6a4434, Math.sin(a) * r, y, Math.cos(a) * r, .2, .28, .12).rotation.y = a; part(dark, Math.sin(a) * (r + .1), y - .18, Math.cos(a) * (r + .1), .24, .04, .16).rotation.y = a; }
    const n = 7, white = lambert(THREE, 0xffffff, { emissive: 0x303438 }), ball = new THREE.IcosahedronGeometry(1, 1), bodies = createInstances(THREE, object, 'Dove bodies', ball, white, n), heads = createInstances(THREE, object, 'Dove heads', ball, white, n), tails = createInstances(THREE, object, 'Dove tails', new THREE.BoxGeometry(.14, .02, .24).translate(0, 0, -.2), white, n), wings = createInstances(THREE, object, 'Dove wings', new THREE.BoxGeometry(.34, .02, .17).translate(.17, 0, 0), white, n * 2), beaks = createInstances(THREE, object, 'Dove beaks', new THREE.ConeGeometry(.022, .07, 5).rotateX(Math.PI / 2), matte(0xf08a3c), n), dots = createInstances(THREE, object, 'Dove eyes', new THREE.IcosahedronGeometry(.014, 0), matte(0x2a1c1a), n * 2);
    return (k, t, phase) => { for (let i = 0; i < n; i++) { // from the rim of the tower up into a wide ring and back
      const up = smooth(k), a = i / n * TAU + .9 * Math.sin(phase * .1) * up, r = .72 + (.95 + .2 * (i % 2)) * up, nod = (1 - up) * .03 * Math.sin(t * 2 + i * 2), c = [Math.sin(a) * r, 2.88 + 1.05 * up + .16 * up * Math.sin(phase * .5 + i), Math.cos(a) * r], yaw = a + (Math.PI / 2) * up, at = (x, y, z) => [c[0] + x * Math.cos(yaw) + z * Math.sin(yaw), c[1] + y, c[2] - x * Math.sin(yaw) + z * Math.cos(yaw)];
      bodies.put(i, c, [.11, .115, .18], [0, yaw, 0]); tails.put(i, c, 1, [.1, yaw, 0]); heads.put(i, at(0, .13 + nod, .15), .08, [0, yaw, 0]); beaks.put(i, at(0, .125 + nod, .25), 1, [0, yaw, 0]);
      for (const m of [0, 1]) { const s = m * 2 - 1; dots.put(i * 2 + m, at(s * .062, .15 + nod, .195), 1); wings.put(i * 2 + m, at(s * .08, .05, 0), 1, m ? [0, yaw, -1.25 * (1 - up) + .65 * up * Math.sin(phase * 2.2 + i)] : [0, yaw + Math.PI, -1.25 * (1 - up) + .65 * up * Math.sin(phase * 2.2 + i)]); }
    } };
  });
  prop('dye-pots', 'Dye pots', B.dyes, 2.2, { y: 1, radius: 1.5 }, 'bubbles', object => { // cloth freshly dyed on a line over four pots
    const [part, , pipe] = own(object), tints = [0xf0406a, 0x22a8b8, 0xffb52e, 0x7a5ac8]; for (const x of [-1.7, 1.7]) pipe(dark, x, 1.05, -.5, .05, .07, 2.1); part(0xfff0d0, 0, 2.06, -.5, 3.5, .03, .03); tints.forEach((tint, i) => { const x = -1.2 + i * .8; pipe(clay, x, .34, .35, .37, .28, .68, 14); pipe(0xf0b088, x, .67, .35, .4, .4, .07, 14); pipe(tint, x, .69, .35, .33, .33, .05, 14); });
    const sheets = createInstances(THREE, object, 'Dyed cloths', new THREE.BoxGeometry(.7, 1.1, .025).translate(0, -.55, 0), lambert(THREE, 0xffffff, { emissive: 0x201818 }), 4), bubbles = createInstances(THREE, object, 'Dye bubbles', new THREE.IcosahedronGeometry(.08, 1), lambert(THREE, 0xffffff, { emissive: 0x282028 }), 32); for (let i = 0; i < 4; i++) sheets.color(i, tints[i]); for (let i = 0; i < 32; i++) bubbles.color(i, tints[i % 4]);
    return (k, t, phase) => { for (let i = 0; i < 4; i++) sheets.put(i, [-1.2 + i * .8, 2.05, -.5], 1, [.07 * Math.sin(t * 1.1 + i) + .5 * k * Math.sin(phase * .55 + i * .7), 0, 0]); for (let i = 0; i < 32; i++) { const u = (phase * .08 + chance(i)) % 1, a = i * 2.4; bubbles.put(i, [-1.2 + i % 4 * .8 + .22 * Math.sin(a), .72 + 1.2 * u, .35 + .22 * Math.cos(a)], Math.max(.0001, k * Math.sin(Math.PI * u) * (.7 + .6 * chance(i + 6)))); } };
  });
  prop('bread-oven', 'Bread oven', B.oven, -2.1, { y: .9, radius: 1.3 }, 'bread', object => { // three flat breads that jump out and turn over
    const [part, ball, pipe] = own(object); mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), matte(clay), 0, .3, 0, 1, 1.15, 1, object); pipe(0xf0dcb0, 0, .16, 0, 1.12, 1.2, .32, 16); pipe(0xb86a44, 0, 1.55, -.1, .16, .2, .42); mesh(new THREE.SphereGeometry(.42, 12, 8), matte(0x4a2c24), 0, .56, .72, 1, .95, .7, object); ball(0xffa02c, -.12, .44, .92, .13, .2, .1); ball(0xffd84a, .1, .42, .95, .12, .16, .09); part(wood, 1.55, .5, .4, .8, .08, .8); for (const s of [-1, 1]) part(dark, 1.55 + s * .3, .24, .4, .08, .48, .6); for (let i = 0; i < 4; i++) pipe(i % 2 ? 0xe8b060 : 0xf0c078, 1.55, .57 + i * .06, .4, .3, .3, .055, 14);
    const breads = createInstances(THREE, object, 'Flat breads', new THREE.SphereGeometry(.3, 14, 6).scale(1, .16, 1), matte(0xffffff), 3); for (let i = 0; i < 3; i++) breads.color(i, [0xf0c078, 0xe8b060, 0xf6cc88][i]);
    return (k, t, phase) => { for (let i = 0; i < 3; i++) { const u = Math.max(0, Math.min(1, k * 1.5 - i * .18)); breads.put(i, [-.55 + i * .55, .5 + 1.5 * smooth(u) + .14 * u * Math.sin(phase * .6 + i), 1.25], Math.max(.0001, Math.min(1, u * 3)), [phase * .55 * u + i, 0, .2]); } };
  });
  prop('clay-jars', 'Clay jars', B.jars, 2.9, { y: .6, radius: 1.1 }, 'pots', object => { // five jars that hop and lift their lids in turn
    const jars = [[-.85, .2, .8, 0xd8885c], [-.3, -.3, 1.1, 0x2a9a9c], [.3, .25, .7, 0xf0b83c], [.85, -.15, .95, 0xc8604a], [0, .75, .55, 0x7a5ac8]].map(([x, z, s, tint], i) => {
      const jar = addGroup(THREE, object, 'Clay jar', x, 0, z), lid = addGroup(THREE, jar, 'Jar lid', 0, .86 * s, 0), turned = new THREE.LatheGeometry([[0, 0], [.2, 0], [.36, .3], [.34, .52], [.16, .72], [.22, .84]].map(([r, y]) => new THREE.Vector2(r * s, y * s)), 14), band = new THREE.CylinderGeometry(.365 * s, .37 * s, .07 * s, 14); mesh(turned, matte(tint), 0, 0, 0, 1, 1, 1, jar); mesh(band, matte(0xfff0d0), 0, .36 * s, 0, 1, 1, 1, jar); mesh(new THREE.CylinderGeometry(.2 * s, .25 * s, .06, 12), matte(tint), 0, 0, 0, 1, 1, 1, lid); mesh(kit.round, matte(0xffc93c), 0, .07, 0, .06, .06, .06, lid); return { jar, lid, s, i };
    });
    return (k, t, phase) => { for (const { jar, lid, s, i } of jars) { const hop = k * Math.max(0, Math.sin(phase * .9 - i * 1.2)) ** 2; jar.position.y = .16 * hop; jar.rotation.z = .08 * k * Math.sin(phase * .45 - i); lid.position.y = .86 * s + .34 * hop; } };
  });
  prop('camel', 'Camel', B.camel, 1.35, { y: 1.5, radius: 1.5 }, 'camel', object => buildCamel(THREE, kit, own, object), { duration: 2.6 });
}

/** A friendly camel with a woven saddle and golden bells. Returns its `draw`. */
export function buildCamel(THREE, kit, own, object) {
  const { matte } = kit, body = addGroup(THREE, object, 'Camel body', 0, 1.5, 0), [part, ball] = own(body), coat = 0xe0a868, light = 0xf0c88c, brown = 0x9a6238, limb = (parent, tint, a, b, r0, r1) => { const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), one = kit.mesh(new THREE.CylinderGeometry(r1, r0, way.length(), 9), matte(tint), ...from.clone().addScaledVector(way, .5).toArray(), 1, 1, 1, parent); one.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()); };
  ball(coat, 0, 0, 0, .52, .5, .92); ball(coat, 0, .5, -.05, .34, .42, .44); ball(brown, 0, .84, -.05, .17, .14, .2); ball(light, 0, -.22, .1, .42, .34, .72);
  part(0xc8304a, 0, .34, .02, 1.06, .1, .78); for (const s of [-1, 1]) { part(0xc8304a, s * .53, .06, .02, .06, .56, .78); part(0xffc93c, s * .565, .06, .02, .02, .1, .78); part(0x2a9a9c, s * .565, -.1, .02, .02, .08, .78); for (let i = 0; i < 4; i++) ball(0xffc93c, s * .54, -.27, -.27 + i * .19, .05); }
  for (const s of [-1, 1]) for (const z of [-.6, .58]) { limb(object, coat, [s * .27, .04, z], [s * .28, 1.4, z * .9], .085, .16); kit.mesh(kit.round, matte(brown), s * .27, .07, z + .06, .15, .08, .19, object); kit.mesh(kit.round, matte(light), s * .275, .72, z * .96, .115, .1, .115, object); }
  const neck = addGroup(THREE, body, 'Camel neck', 0, -.02, .74), head = addGroup(THREE, neck, 'Camel head', 0, 1.04, .62), tail = addGroup(THREE, body, 'Camel tail', 0, .12, -.88);
  limb(neck, coat, [0, 0, 0], [0, .16, .42], .27, .2); limb(neck, coat, [0, .1, .4], [0, 1.02, .6], .2, .15); kit.mesh(kit.round, matte(coat), 0, .12, .42, .22, .21, .22, neck); for (let i = 0; i < 5; i++) kit.mesh(kit.round, matte(0xffc93c), .13 * Math.sin((i - 2) * .6), .44 - .05 * Math.cos((i - 2) * .6), .66 + .04 * Math.cos((i - 2) * .6), .05, .055, .05, neck);
  const face = (tint, x, y, z, a, b, c) => kit.mesh(kit.round, matte(tint), x, y, z, a, b, c, head); face(coat, 0, .05, .04, .2, .2, .25); face(light, 0, -.02, .28, .145, .125, .2); face(brown, 0, .24, -.02, .12, .07, .13); for (const s of [-1, 1]) { face(coat, s * .17, .22, -.06, .045, .1, .05); face(0xffffff, s * .145, .11, .15, .055, .06, .05); face(0x2a1c1a, s * .16, .11, .18, .034, .042, .034); face(brown, s * .05, .02, .465, .018, .014, .014); face(0xc8304a, s * .16, -.02, .1, .04, .04, .04); }
  const jaw = addGroup(THREE, head, 'Camel jaw', 0, -.1, .16); kit.mesh(kit.round, matte(light), 0, -.02, .1, .105, .06, .16, jaw); limb(tail, brown, [0, 0, 0], [0, -.55, -.12], .04, .03); kit.mesh(kit.round, matte(brown), 0, -.6, -.13, .075, .12, .075, tail);
  return (k, t, phase) => { neck.rotation.set(.05 * Math.sin(t * .8) - .3 * k, .16 * Math.sin(t * .45) + .2 * k * Math.sin(phase * .35), 0); head.rotation.set(-.08 * Math.sin(t * .8 + .6) + .3 * k, 0, .16 * k * Math.sin(phase * .5)); jaw.rotation.x = .1 + .08 * Math.sin(t * 2.4) + .22 * k * Math.sin(phase * .8) ** 2; tail.rotation.z = (.2 + .3 * k) * Math.sin(t * 1.7); body.position.y = 1.5 + .02 * Math.sin(t * 1.4) + .06 * k * Math.sin(phase * .5) ** 2; };
}

export function createBazaar(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), city = buildCity(THREE, scene, kit), strollers = createStrollers(THREE, scene, kit), stall = createStall(THREE, scene, kit, own), set = createPropSet(THREE, scene, sound);
  addProps(THREE, scene, kit, own, set); addMarket(THREE, scene);
  const flutter = createReaction(() => sound('silk')), hit = createHitBox(THREE, stall.object, { y: 1.5, radius: 1.5, name: 'Cloth stall hit area' }); hit.position.z = -2.7;
  let time = 0;
  return {
    stall, targets: [{ id: 'cloth-stall', object: stall.object, hit, onTap: flutter.onTap }, ...set.targets],
    update(dt) { time += dt; city.update(dt); strollers.update(dt); set.update(dt); stall.flutter = flutter.step(dt); stall.show(time); },
    reset() { time = 0; city.reset(); strollers.reset(); set.reset(); flutter.reset(); stall.flutter = 0; stall.show(0); },
  };
}
