import { addGroup } from '../../core/geometry.js';
import { bodice, cleanFace, headdress, plait, skirt, strand, tailor } from '../../core/wardrobe.js';
import { plain } from './characters.js';
import { createFigure } from './figure.js';

// The Queen: an original Grimm queen in plum brocade over smoky rose, with an emerald crown, a
// standing collar, a long night-blue mantle and a chestnut plait wound round her head.
const TAU = Math.PI * 2, PLUM = 0x5a3b80, DARK = 0x3d2a5c, ROSE = 0xc9a0b0, GOLD = 0xe0b354, GREEN = 0x36a78f;

const twoSided = (THREE, color) => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });

const LOOK = Object.freeze({
  id: 'queen', name: 'The Queen', height: 2.4, headSize: 1.14, skin: '#ecc8ae', expression: 'neutral',
  hair: { style: 'side_parted', color: '#5c332c' },
  face: { preset: 'oval', expression: 'neutral', eyeColor: '#3f8a74', eyeSize: 1.1, noseShape: 'straight', noseSize: .85, mouthWidth: .85, eyebrowShape: 'arched' },
  clothing: plain('#5a3b80', '#3d2a5c', '#3d2a5c'),
  reactions: Object.freeze([['cast', 'queen'], ['hips cross', 'queen']]),
  dress(tools) {
    const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), { on, part } = tailor(tools), gold = matte(GOLD), green = matte(GREEN);
    // Plum brocade, open over smoky rose, edged in gold, with a diamond pattern.
    const worn = skirt(tools, { color: ROSE, hem: GOLD, top: .165, wide: .47, length: .82, pleats: 12, curve: .74, layers: [[PLUM, 0, .8, .034, .4, 0], [GOLD, .765, .81, .041, .4, 0], [DARK, 0, .36, .062, .52, .1], [GOLD, .335, .375, .068, .52, .1]] });
    for (let i = 0; i < 26; i++) { const row = i % 2, a = .55 + (TAU - 1.1) * (i + .5) / 26; mesh(new THREE.OctahedronGeometry(.024 * k, 0), gold, ...worn.spot(row ? .5 : .66, a, .048), .8, 1.5, .8, worn.skirt); }
    for (let i = 0; i < 6; i++) { const [x, y, z] = worn.spot(.16 + i * .1, 0, .02); mesh(new THREE.OctahedronGeometry((.016 + .003 * i) * k, 0), i % 2 ? green : gold, x, y, z, 1, 1.5, .5, worn.skirt); }
    const { chest: top, waist } = bodice(tools, { color: PLUM, panel: DARK, neck: .165, band: GOLD, grow: .014 });
    for (const [one, name, y] of [[waist, 'spine', .05], [waist, 'spine', .13], [top, 'chest', -.04], [top, 'chest', .04]]) { const [, h, z] = one.spot(y, 0, .026); for (const q of [-1, 1]) mesh(round, gold, q * .034 * k, h + .012 * k, z - .003 * k, .036 * k, .006 * k, .006 * k, joint(name)).rotation.z = q * .4; mesh(round, green, 0, h, z, .012 * k, .014 * k, .009 * k, joint(name)); }
    { const [, h, z] = top.spot(.13, 0, .03); mesh(new THREE.OctahedronGeometry(.04 * k, 0), gold, 0, h, z - .006 * k, 1.1, 1.35, .45, chest); mesh(new THREE.OctahedronGeometry(.03 * k, 0), green, 0, h, z + .006 * k, 1, 1.3, .55, chest); }
    // A collar that stands up behind her head, lined in green.
    const fan = { from: 1, to: TAU - 1, folds: 13, amp: .04, segments: 52, taper: false };
    on(chest, [[.16, .13, .11], [.235, .155, .13, -.015], [.33, .235, .185, -.045]], GREEN, fan); on(chest, [[.155, .136, .116], [.235, .163, .138, -.016], [.325, .243, .193, -.048]], DARK, fan); on(chest, [[.318, .24, .19, -.046], [.342, .252, .2, -.052]], GOLD, fan);
    // Bell sleeves over tight ones.
    for (const side of ['left', 'right']) {
      const arm = joint(`${side}Shoulder`), low = joint(`${side}Elbow`); on(arm, [[-.18, .07, .072], [-.09, .096, .096], [0, .106, .1], [.055, .062, .06]], PLUM, { folds: 8, amp: .05 });
      on(low, [[-.3, .125, .15, -.045], [-.18, .098, .11, -.02], [-.05, .07, .074], [.01, .066, .068]], PLUM, { folds: 8, amp: .05 }); on(low, [[-.308, .13, .155, -.046], [-.28, .124, .147, -.042]], GOLD, { folds: 8, amp: .05 }); part(`${side}Elbow`, 'fore sleeve').fit(ROSE, { grow: .007 });
    }
    // The mantle hangs from her shoulders and trails a little.
    const mantle = addGroup(THREE, chest, 'Queen mantle', 0, .18 * k, -.05 * k), open = { from: 1.45, to: TAU - 1.45, folds: 15, amp: .045, segments: 60 };
    on(mantle, [[-1.14, .5, .5, -.14], [-.8, .41, .38, -.09], [-.4, .31, .25, -.05], [-.1, .225, .165, -.02], [.0, .18, .125, 0]], 0x2c2f5c, open); on(mantle, [[-1.16, .506, .506, -.142], [-1.09, .49, .485, -.134]], GOLD, { ...open, off: .006 });
    for (let i = 0; i < 12; i++) { const a = 1.75 + (TAU - 3.5) * (i + .5) / 12, d = [.45, .75, .98][i % 3], r = .2 + .3 * d / 1.14; mesh(new THREE.OctahedronGeometry(.022 * k, 0), gold, Math.sin(a) * (r + .03) * k, -d * k, (Math.cos(a) * (r + .01) - .09 * d) * k, .8, 1.5, .8, mantle); } for (const q of [-1, 1]) mesh(round, gold, q * .155 * k, -.005 * k, .09 * k, .026 * k, .026 * k, .018 * k, mantle);
    // Chestnut hair, parted, with a plait round the head, and the emerald crown.
    const hair = matte(0x5c332c), light = matte(0x7d4a3c);
    for (const q of [-1, 1]) strand(tools, head, [[q * .015, .145, .06], [q * .085, .118, .07], [q * .126, .05, .036], [q * .118, -.035, -.02], [q * .05, -.06, -.085]].map(p => p.map(n => n * s)), .024 * s, q < 0 ? hair : light);
    plait(tools, head, [[-.12, .03, -.05], [-.07, -.03, -.108], [0, -.05, -.122], [.07, -.03, -.108], [.12, .03, -.05]].map(p => p.map(n => n * s)), .036 * s, [hair, light], 14); mesh(round, hair, 0, .03 * s, -.075 * s, .105 * s, .1 * s, .06 * s, head);
    const crown = addGroup(THREE, head, 'Emerald crown', 0, .15 * s, -.004 * s), ring = new THREE.CylinderGeometry(.113 * s, .106 * s, .036 * s, 22, 1, true); mesh(ring, twoSided(THREE, GOLD), 0, 0, 0, 1, 1, 1, crown);
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, front = Math.max(0, Math.cos(a)), tall = .055 + .055 * front * front; mesh(new THREE.ConeGeometry(.019 * s, tall * s, 4), gold, Math.sin(a) * .111 * s, (.016 + tall / 2) * s, Math.cos(a) * .111 * s, 1, 1, .6, crown).rotation.y = a; mesh(round, i % 2 ? gold : green, Math.sin(a) * .114 * s, (.022 + tall) * s, Math.cos(a) * .114 * s, .01 * s, .012 * s, .01 * s, crown); }
    mesh(new THREE.OctahedronGeometry(.022 * s, 0), green, 0, .012 * s, .118 * s, 1, 1.4, .5, crown);
    cleanFace(tools, head, { lips: 0x9c2f48, lash: 0x2a1c24 }); for (const q of [-1, 1]) mesh(round, green, q * .134 * s, -.06 * s, .004 * s, .01 * s, .02 * s, .01 * s, head);
    return { ...worn, mantle, update({ time, walk, lively, phase }) { mantle.rotation.x = .05 + .016 * Math.sin(time * 1.1) + .09 * walk + .04 * lively; mantle.rotation.z = (.03 * walk + .03 * lively) * Math.sin(phase || time * 3); } };
  },
});

/** `update(dt, { ask, shock, resent })` is the short form for a scene where she stays at her place. */
export function createQueen(THREE, scene, kit, options = {}) {
  const figure = createFigure(THREE, scene, kit, LOOK, options), { x = 0, z = 0, yaw = 0 } = options, { travel } = figure, act = figure.update;
  return Object.assign(figure, { update(dt, pose) {
    if (pose) { const { ask = 0, shock = 0, resent = 0 } = pose; Object.assign(travel, { weight: 1, x, z, yaw: yaw - .98 * resent - .58 * shock, cast: .8 * ask, wow: shock, cross: resent, talk: ask }); }
    act(dt);
  } });
}
