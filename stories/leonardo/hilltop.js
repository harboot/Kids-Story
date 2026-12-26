import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// The windy top of Monte Ceceri near Fiesole: a broad green crown, and far below the
// valley with Florence and its great dome.
export const HILLTOP = Object.freeze({ radius: 13 });
export const HILLTOP_PLACES = Object.freeze({ cage: Object.freeze([3.3, -2.2]), wing: Object.freeze([-4, -3.6]), paper: Object.freeze([4.8, -5.4]) });
const WOOD = 0xb98250, DARK = 0x6a4428, LOW = -7;

export function createHilltop(THREE, scene, kit) {
  const land = addGroup(THREE, scene, 'Monte Ceceri'), own = shapesOf(THREE, kit)(land), R = HILLTOP.radius;
  own.pipe(0x86b84a, 0, -1, 0, R, R + 2, 2, 40); own.pipe(0x9a7a54, 0, -4.5, 0, R + 2, R + 7, 5, 40);
  own.box(0x8ab06a, 0, LOW - .4, -20, 190, .5, 170);
  const tufts = createInstances(THREE, land, 'Grass tufts', new THREE.ConeGeometry(.11, .34, 4).translate(0, .17, 0), lambert(THREE, 0x5a9a34), 300);
  const blooms = createInstances(THREE, land, 'Flowers', new THREE.IcosahedronGeometry(.08, 0), lambert(THREE, 0xffffff), 220);
  for (let i = 0; i < 300; i++) { const a = chance(i + 1) * TAU, r = 2.2 + (R - 2.6) * Math.sqrt(chance(i + 401)); tufts.put(i, [Math.sin(a) * r, 0, Math.cos(a) * r], [1, .7 + .7 * chance(i + 90), 1]); }
  for (let i = 0; i < 220; i++) { const a = chance(i + 701) * TAU, r = 1.8 + (R - 2.2) * Math.sqrt(chance(i + 901)); blooms.put(i, [Math.sin(a) * r, .16, Math.cos(a) * r], [1, 1, 1]); blooms.color(i, [0xffe04a, 0xffffff, 0xd86aa8, 0x8a9aff][i % 4]); }
  for (let i = 0; i < 14; i++) { const a = Math.PI * .62 + i / 13 * Math.PI * .76, x = Math.sin(a) * (R - 1.4), z = Math.cos(a) * (R - 1.4), s = .5 + .5 * chance(i + 33); if (i % 3) own.ball([0xb8b0a0, 0xa8a090][i % 2], x, .1, z, s, s * .6, s * .8); else { own.pipe(0x6a4a30, x, .9, z, .1, .14, 1.8, 6); own.ball(0x4f7a3f, x, 2.4, z, .5, 1.3, .5); } }
  // Florence far below: the river, many red roofs, the dome and the bell tower.
  own.box(0x6ab4dc, 0, LOW - .1, -38, 190, .1, 3);
  for (let i = 0; i < 130; i++) { const x = -20 + 40 * chance(i + 11), z = -42 - 16 * chance(i + 211), h = .8 + 1.4 * chance(i + 311); own.box([0xf4d8a0, 0xe8b880, 0xf6e6c8][i % 3], x, LOW + h / 2, z, 1.1, h, 1.1); own.cone([0xc4533a, 0xd8673f][i % 2], x, LOW + h + .35, z, 1, .7, 4).rotation.y = Math.PI / 4; }
  own.box(0xf6eedc, 0, LOW + 2, -46, 6, 4, 4); own.pipe(0xf6eedc, 2, LOW + 4.6, -46, 2.6, 2.6, 1.4, 8); own.ball(0xc4533a, 2, LOW + 5.4, -46, 2.55, 2.6, 2.55); own.pipe(0xf6eedc, 2, LOW + 8.3, -46, .45, .55, 1, 8); own.ball(0xffd23a, 2, LOW + 9.2, -46, .4); own.box(0xf6eedc, -3.4, LOW + 4, -44, 1.1, 8, 1.1); own.cone(0xc4533a, -3.4, LOW + 8.5, -44, 1, 1, 4).rotation.y = Math.PI / 4;
  createValley(THREE, land, own);
}

/** The valley all round the mountain: fields, farms, olive groves, cypresses, a lake and hills. */
function createValley(THREE, land, own) {
  const free = (x, z, gap = 0) => Math.abs(z + 38) > 2.4 + gap && !(Math.abs(x) < 22 + gap && z < -40 + gap && z > -60 - gap) && Math.hypot(x - 40, z - 12) > 9 + gap && Math.hypot(x, z) > 23 + gap;
  // Fields like a patchwork quilt, with rows of vines or wheat on them.
  const rows = [];
  for (let i = 0; i < 64; i++) {
    const a = i * 2.39996, r = 27 + 34 * Math.sqrt(chance(i + 41)), x = Math.sin(a) * r, z = Math.cos(a) * r, yaw = .5 * (chance(i + 71) - .5);
    if (!free(x, z, 2.5)) continue;
    own.box([0xb8c860, 0xe0c860, 0x6fa050, 0xc8a868, 0x9cbc58, 0xd8b058][i % 6], x, LOW - .12 + (i % 7) * .012, z, 5.4, .1, 4.4).rotation.y = yaw;
    if (i % 2) for (let row = 0; row < 5; row++) for (let n = 0; n < 6; n++) { const dx = -2.2 + n * .88, dz = -1.6 + row * .8; rows.push([x + dx * Math.cos(yaw) + dz * Math.sin(yaw), z - dx * Math.sin(yaw) + dz * Math.cos(yaw), i % 4 === 1]); }
  }
  const vines = createInstances(THREE, land, 'Vine rows', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), rows.length);
  rows.forEach(([x, z, vine], i) => { vines.put(i, [x, LOW + .15, z], [.42, .3, .26], [0, i, 0]); vines.color(i, vine ? 0x4f8a3a : 0xecc44a); });
  // Olive trees and cypresses, on the slopes of the mountain and over the whole valley.
  const trees = [];
  for (let i = 0; i < 620; i++) { const a = i * 2.39996 + .7, r = 17 + 48 * Math.sqrt(chance(i + 1201)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (r < 19.5 || free(x, z)) trees.push([x, r < 20 ? LOW + (20 - r) : LOW - .2, z, i]); }
  const trunks = createInstances(THREE, land, 'Valley trunks', new THREE.CylinderGeometry(.12, .2, 1, 5).translate(0, .5, 0), lambert(THREE, 0x7a5a42), trees.length), crowns = createInstances(THREE, land, 'Valley crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), trees.length);
  trees.forEach(([x, y, z, n], i) => { const tall = n % 3 === 0, s = .75 + .55 * chance(n + 9); trunks.put(i, [x, y, z], [1, tall ? .8 : 1.1, 1]); crowns.put(i, [x, y + (tall ? 2.1 : 1.35) * s, z], tall ? [.45 * s, 1.9 * s, .45 * s] : [1.05 * s, .8 * s, 1.05 * s], [0, n, 0]); crowns.color(i, tall ? [0x2f6a3c, 0x3a7a44][n % 2] : [0x8aa878, 0x9cb888, 0x6a9a50, 0x7a9c6c][n % 4]); });
  // Farmhouses, some with a tower, and a white road that winds away to the town.
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996 + 1.9, r = 26 + 34 * chance(i + 61), x = Math.sin(a) * r, z = Math.cos(a) * r, w = 1.8 + chance(i + 63), h = 1.5 + 1.1 * chance(i + 65);
    if (!free(x, z, 1)) continue;
    own.box([0xf4d8a0, 0xe8b880, 0xf6e6c8][i % 3], x, LOW + h / 2, z, w, h, w * .8); own.cone([0xc4533a, 0xd8673f][i % 2], x, LOW + h + .4, z, w * .82, .8, 4).rotation.y = Math.PI / 4;
    if (i % 3 === 0) { own.box(0xe8c890, x + w * .75, LOW + 1.7, z, .9, 3.4, .9); own.cone(0xc4533a, x + w * .75, LOW + 3.7, z, .8, .7, 4).rotation.y = Math.PI / 4; }
  }
  for (let i = 0; i < 44; i++) own.pipe(0xe8d8b0, 5 * Math.sin(i * .17), LOW - .08, -21 - i * .48, .75, .75, .06, 8);
  // A bridge over the river, boats on it, and a lake with sails.
  for (let i = 0; i < 7; i++) own.box(0xd8c4a0, 0, LOW + .1 + .5 * (1 - ((i - 3) / 3) ** 2), -38 + (i - 3) * .7, 1.7, .22, .74);
  own.pipe(0x6ab4dc, 40, LOW - .1, 12, 8.4, 8.4, .12, 30);
  for (const [x, z, tint] of [[-14, -38, 0xf6eedc], [9, -38.3, 0xd8443a], [22, -37.7, 0xffd23a], [38, 10, 0xf6eedc], [43, 14, 0xd8443a], [37, 16, 0x6a8ad8]]) { own.ball(0x8a5a38, x, LOW + .1, z, 1, .28, .42); own.pipe(0x6a4428, x, LOW + 1.1, z, .04, .05, 2, 5); own.cone(tint, x + .3, LOW + 1.2, z, .62, 1.5, 3); }
  // Hills all round, blue with distance, one with a small walled village.
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r = 66 + 8 * (i % 3); own.ball([0x7a9a7a, 0x8aaa84, 0x86a4a8][i % 3], Math.sin(a) * r, LOW, Math.cos(a) * r, 9.5, 5.5 + 5 * chance(i + 4) + (i % 3) * 1.6, 7); }
  own.ball(0x8ab06a, -46, LOW - .5, -8, 9, 5, 9); own.pipe(0xd8bc8c, -46, LOW + 4.7, -8, 3.9, 4.1, 1.3, 14);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = -46 + Math.sin(a) * 2.4, z = -8 + Math.cos(a) * 2.4, h = 2 + 3 * chance(i + 77); own.box([0xf4d8a0, 0xe8b880][i % 2], x, LOW + 5 + h / 2, z, 1, h, 1); own.cone(0xc4533a, x, LOW + 5.3 + h, z, .9, .6, 4).rotation.y = Math.PI / 4; }
  // On the crown itself, well outside the camera's turn: olive trees and a low stone wall.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (11.2 + .5 * (i % 2)), z = -4 + i * 2.7, y = 1.7 + .3 * chance(i + s); own.pipe(0x7a5a42, x, .7, z, .14, .24, 1.5, 6); own.ball(0x8aa878, x, y, z, .95, .7, .95); own.ball(0x9cb888, x + .4, y + .45, z + .3, .6, .5, .6); }
  for (let i = 0; i < 26; i++) { const a = -.86 + i / 25 * 1.72; own.ball([0xb8b0a0, 0xa8a090, 0xc4bcac][i % 3], Math.sin(a) * 12.4, .14, Math.cos(a) * 12.4, .5, .3, .38).rotation.y = a; }
}

const bird = (THREE, parent, own, name, tint) => {
  const object = addGroup(THREE, parent, name), b = own(object); b.ball(tint, 0, 0, 0, .12, .11, .19); b.ball(tint, 0, .09, .15, .09); b.cone(0xffb52e, 0, .08, .26, .025, .08, 5).rotation.x = Math.PI / 2; b.ball(tint, 0, .02, -.21, .05, .02, .12); for (const s of [-1, 1]) b.ball(0x2a1f22, s * .06, .12, .2, .018);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, object, 'Little wing', s * .09, .03, 0); own(wing).ball(tint, s * .14, 0, -.02, .16, .02, .09); return { wing, s }; });
  return { object, flap(n, amount) { for (const { wing, s } of wings) wing.rotation.z = s * .6 * amount * Math.sin(n); } };
};
const BIRD_TINTS = [0xe8c04a, 0x6a8ad8, 0xd8704a, 0x7ab86a, 0xb87ab8, 0xf0ead8];

/**
 * The cage of little birds, the model wing and the paper kite. `free` 0..1 lets the
 * birds out of the cage and up into the sky; `flap` 0..1 beats the model wing.
 */
export function createHilltopFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = HILLTOP_PLACES, set = createPropSet(THREE, scene, sound), state = { free: 1, flap: 0 };
  set.prop('cage', 'Bird cage', P.cage, -.5, { y: 1.3, radius: .9 }, 'chirp', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, .75, 0, 1.3, .12, .9); for (const x of [-.52, .52]) box(DARK, x, .34, 0, .1, .7, .7);
    pipe(0xc89a3a, 0, .86, 0, .48, .48, .1, 14); pipe(0xc89a3a, 0, 1.72, 0, .48, .48, .07, 14); ball(0xc89a3a, 0, 1.78, 0, .42, .2, .42); ball(0xc89a3a, 0, 2.02, 0, .07);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (Math.cos(a) < .85) pipe(0xd8ac4a, Math.sin(a) * .45, 1.29, Math.cos(a) * .45, .016, .016, .82, 5); }
    const door = addGroup(THREE, object, 'Cage door', -.22, 1.29, .45), d = own(door); for (let i = 0; i < 4; i++) d.pipe(0xd8ac4a, i * .145, 0, 0, .016, .016, .8, 5); d.box(0xc89a3a, .22, .38, 0, .5, .05, .04);
    return (k, t, phase) => { door.rotation.y = -2 * Math.max(Math.min(1, state.free * 4), k); object.rotation.z = .05 * k * Math.sin(phase * .8); };
  });
  set.prop('wing', 'Model wing', P.wing, .5, { y: 2, radius: 1.3 }, 'creak', object => {
    const { pipe } = own(object); pipe(DARK, 0, .85, 0, .08, .12, 1.7, 8); pipe(DARK, 0, .06, 0, .55, .62, .12, 12);
    const wings = [-1, 1].map(s => {
      const wing = addGroup(THREE, object, 'Cloth wing', s * .08, 1.75, 0), w = own(wing);
      w.box(WOOD, s * .75, .2, 0, 1.6, .08, .08).rotation.z = s * .26;
      for (let i = 0; i < 5; i++) { const x = .18 + i * .3; w.ball(0xf4e4bc, s * x, -.06 + i * .055, 0, .2, .4 - i * .045, .025); w.box(WOOD, s * x, .02 + i * .06, .04, .03, .5 - i * .06, .03).rotation.z = -s * .2; }
      return { wing, s };
    });
    return (k, t, phase) => { const go = Math.max(k, state.flap); for (const { wing, s } of wings) wing.rotation.z = s * (.05 * Math.sin(t * 1.3) + .5 * go * (k * Math.sin(phase * .5) + (1 - k) * Math.sin(t * 3.4))); };
  });
  set.prop('paper', 'Paper kite', P.paper, -.3, { y: 3.4, radius: 1.1 }, 'paper', object => {
    own(object).pipe(DARK, 0, .5, 0, .06, .08, 1, 6); own(object).pipe(0xf0e4c4, 0, 2.1, 0, .01, .01, 2.3, 4);
    const diamond = addGroup(THREE, object, 'Kite diamond', 0, 3.5, 0), d = own(diamond); d.box(0xd8443a, 0, 0, 0, .8, .8, .03).rotation.z = Math.PI / 4; d.box(0xffd23a, 0, 0, .02, .04, 1.1, .02); d.box(0xffd23a, 0, 0, .02, 1.1, .04, .02);
    for (let i = 1; i <= 4; i++) d.box(i % 2 ? 0x3f6ac4 : 0xffd23a, .09 * (i % 2 ? 1 : -1), -.56 - i * .24, 0, .2, .09, .02).rotation.z = i % 2 ? .4 : -.4;
    return (k, t, phase) => { diamond.position.set(.35 * Math.sin(t * .9) + .4 * k * Math.sin(phase * .4), 3.5 + .18 * Math.sin(t * 1.7) + .5 * k * Math.sin(phase * .3) ** 2, 0); diamond.rotation.z = .14 * Math.sin(t * 1.4) + .5 * k * Math.sin(phase * .5); };
  });
  // The little birds: waiting in the cage, then free and circling high above.
  const birds = BIRD_TINTS.map((tint, i) => bird(THREE, scene, own, 'Little bird', tint));
  const [cx, cz] = P.cage;
  let time = 0;
  const heading = birds.map((one, i) => i); // each turns gently to the way it flies
  return {
    state, targets: set.targets,
    update(dt) {
      time += dt; set.update(dt);
      birds.forEach((one, i) => {
        const out = Math.max(0, Math.min(1, state.free * 1.6 - i * .12)), k = out * out * (3 - 2 * out);
        const a = time * (.45 + .03 * i) + i * TAU / 6, r = 2.8 + .5 * (i % 3);
        const home = [cx + .24 * Math.sin(i * 2.1), 1.08 + .22 * (i % 2), cz + .22 * Math.cos(i * 2.1)];
        const sky = [r * Math.sin(a), 4 + .45 * (i % 3) + .2 * Math.sin(time * 2 + i), -4.5 + r * .6 * Math.cos(a)];
        one.object.position.set(home[0] + (sky[0] - home[0]) * k, home[1] + (sky[1] - home[1]) * k + 1.2 * Math.sin(k * Math.PI), home[2] + (sky[2] - home[2]) * k);
        const want = k > .02 ? a + Math.PI / 2 : i, off = Math.atan2(Math.sin(want - heading[i]), Math.cos(want - heading[i]));
        heading[i] += Math.max(-5 * dt, Math.min(5 * dt, off)); one.object.rotation.y = heading[i]; one.object.scale.setScalar(.8 + .5 * k);
        one.flap(time * 9 + i, Math.min(1, k * 5));
      });
    },
    reset() { time = 0; heading.forEach((value, i) => { heading[i] = i; }); state.free = 1; state.flap = 0; set.reset(); },
  };
}
