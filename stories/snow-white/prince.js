import { addGroup } from '../../core/geometry.js';
import { cleanFace, headdress, strand, tailor } from '../../core/wardrobe.js';
import { plain } from './characters.js';
import { createFigure } from './figure.js';

// The Prince (scenes 9 and 10): an original travelling prince in a teal coat with gold braid, an
// ivory lace collar, a wine sash that matches Snow White's gown, a short cape and a plain gold circlet.
const TAU = Math.PI * 2, TEAL = 0x2f7280, DEEP = 0x22505e, GOLD = 0xe0b354, IVORY = 0xf6ead2, WINE = 0x982f4e;
const LOOK = Object.freeze({
  id: 'prince', name: 'The Prince', height: 2.35, headSize: 1.17, preset: 'normal', skin: '#dcaa84',
  hair: { style: 'side_parted', color: '#5b3a2a' }, face: { preset: 'oval', expression: 'smile', eyeColor: '#4f6b58', eyeSize: 1.14, noseShape: 'straight', noseSize: .88 },
  clothing: plain('#2f7280', '#e6d8bc', '#5a3f30', 'boots'), reactions: Object.freeze([['bow', 'hello'], ['heart', 'relief']]),
  dress(tools) {
    const { THREE, kit, joint, k, head: s } = tools, { mesh, matte, box, round } = kit, chest = joint('chest'), hips = joint('hips'), head = headdress(THREE, joint, s), { on, part } = tailor(tools), gold = matte(GOLD), top = part('chest', 'top'), waist = part('spine', 'waist');
    // The coat: fitted, buttoned in two rows, with four tails edged in gold.
    top.fit(TEAL, { grow: .016, high: .17 }); waist.fit(TEAL, { grow: .014 }); top.fit(DEEP, { grow: .022, high: .15, from: -.3, to: .3, segments: 6 }); waist.fit(DEEP, { grow: .02, from: -.3, to: .3, segments: 6 });
    for (const q of [-1, 1]) for (const y of [-.06, .01, .08]) { const [x, h, z] = top.spot(y, q * .34, .03); mesh(round, gold, x, h, z, .015 * k, .015 * k, .01 * k, chest); }
    for (const a of [.12, 1.6, 3.18, 4.72]) { const cut = { from: a, to: a + 1.42, segments: 12 }; on('hips', [[-.3, .262, .235], [-.1, .228, .196], [.13, .2, .168]], TEAL, cut); on('hips', [[-.308, .267, .24], [-.28, .264, .237]], GOLD, { ...cut, off: .004 }); }
    on('hips', [[.06, .216, .184], [.118, .21, .178]], 0x5a3f30, { taper: false }); mesh(box, gold, 0, .09 * k, .186 * k, .07 * k, .06 * k, .018 * k, hips); mesh(box, matte(0x5a3f30), 0, .09 * k, .194 * k, .036 * k, .028 * k, .012 * k, hips);
    // A wine sash over the shoulder, a lace collar with a green stone.
    strand(tools, chest, [[.15, .17, .03], [.1, .1, .16], [0, -.01, .196], [-.12, -.13, .17], [-.19, -.19, .07]].map(p => p.map(n => n * k)), .03 * k, matte(WINE), { flat: 1.2 }); strand(tools, chest, [[-.15, .17, -.03], [.02, .0, -.17], [.19, -.19, -.05]].map(p => p.map(n => n * k)), .03 * k, matte(WINE));
    on('chest', [[.13, .15, .125, .005], [.17, .125, .11, .005], [.215, .085, .085, .005]], IVORY, { folds: 11, amp: .07, segments: 44, taper: false }); for (const [y, r] of [[.1, .045], [.055, .034]]) mesh(round, matte(IVORY), 0, y * k, .178 * k, r * k, .032 * k, .018 * k, chest); mesh(new THREE.OctahedronGeometry(.02 * k, 0), matte(0x4f9a78), 0, .135 * k, .178 * k, 1, 1.25, .6, chest);
    // Full sleeves, gold epaulettes, turned cuffs and boot tops.
    for (const side of ['left', 'right']) {
      on(`${side}Shoulder`, [[-.19, .075, .077], [-.1, .096, .094], [.0, .102, .096], [.055, .06, .06]], TEAL, { taper: false }); on(`${side}Shoulder`, [[.012, .114, .108], [.04, .098, .092], [.064, .056, .054]], GOLD, { folds: 12, amp: .05, segments: 36, taper: false });
      part(`${side}Elbow`, 'fore sleeve').fit(TEAL, { grow: .012 }); on(`${side}Elbow`, [[-.215, .078, .08], [-.13, .07, .072]], DEEP, { taper: false }); on(`${side}Elbow`, [[-.145, .074, .076], [-.128, .072, .074]], GOLD, { taper: false }); on(`${side}Elbow`, [[-.245, .066, .07], [-.21, .058, .06]], IVORY, { folds: 8, amp: .08, segments: 32, taper: false });
      on(`${side}Knee`, [[-.13, .094, .1], [-.06, .1, .105]], 0x7a563e, { taper: false });
    }
    const cape = addGroup(THREE, chest, 'Prince folded cape', 0, .18 * k, -.045 * k), open = { from: 1.55, to: TAU - 1.55, folds: 11, amp: .05, segments: 44 }; on(cape, [[-.74, .36, .33, -.08], [-.42, .3, .25, -.05], [-.12, .225, .165, -.02], [0, .17, .125, 0]], 0x35486e, open); on(cape, [[-.755, .365, .335, -.08], [-.71, .358, .326, -.078]], GOLD, { ...open, off: .005 }); for (const q of [-1, 1]) mesh(round, gold, q * .15 * k, -.008 * k, .085 * k, .024 * k, .024 * k, .016 * k, cape);
    // Chestnut hair swept to one side, and the circlet.
    const dark = matte(0x5b3a2a), light = matte(0x7d5238), sweep = (points, r, tone) => strand(tools, head, points.map(p => p.map(n => n * s)), r * s, tone);
    sweep([[-.07, .13, .07], [0, .158, .088], [.075, .13, .084], [.116, .066, .058]], .03, dark); sweep([[-.06, .145, .066], [.01, .168, .078], [.08, .14, .07], [.124, .075, .04]], .02, light); sweep([[-.075, .13, .066], [-.112, .09, .056], [-.124, .035, .035]], .024, dark);
    for (const [i, x] of [-.09, -.045, 0, .045, .09].entries()) sweep([[x * .9, .08, -.09], [x * 1.15, -.01, -.112], [x * 1.2, -.085, -.086]], .026, i % 2 ? light : dark);
    const ring = addGroup(THREE, head, 'Prince circlet', 0, .1 * s, -.002 * s); ring.rotation.x = -.14; mesh(new THREE.TorusGeometry(.126 * s, .0085 * s, 6, 30).rotateX(Math.PI / 2), gold, 0, 0, 0, 1, 1, 1, ring); mesh(new THREE.OctahedronGeometry(.017 * s, 0), matte(0x4f9a78), 0, .004 * s, .13 * s, 1, 1.35, .6, ring);
    cleanFace(tools, head, { lips: 0xb9695c, eye: 1 });
    return { cape, update({ time, walk, phase, lively }) { cape.rotation.x = .05 + .018 * Math.sin(time * 1.25) + .15 * walk + .05 * lively; cape.rotation.z = .035 * (walk + lively) * Math.sin(phase || time * 3); } };
  },
});
export function createPrince(THREE, scene, kit, options = {}) { return createFigure(THREE, scene, kit, LOOK, options); }
