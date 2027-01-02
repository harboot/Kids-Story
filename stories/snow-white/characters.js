import { addGroup } from '../../core/geometry.js';
import { bodice, cleanFace, headdress, plait, skirt, strand, tailor } from '../../core/wardrobe.js';
import { createFigure } from './figure.js';

// Snow White: an original design after the Grimms' words (hair as black as ebony, skin as white
// as snow, lips as red as blood): a wine-red gown over cream, gold braid, a leaf tiara with red
// berries, and long loose hair. With `cloak: true` she wears her travelling cloak (scenes 3 and 4).
const TAU = Math.PI * 2;
export const SNOW_WHITE = Object.freeze({ wine: 0x982f4e, deep: 0x6e1f3a, rose: 0xb84a66, cream: 0xfaf0dc, gold: 0xe9b94e, hair: 0x2b2329, shine: 0x4a3c46 });
export const plain = (top, bottom, shoe, footwear = 'shoes') => ({ top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom }, footwear: { style: footwear, color: shoe } });

/** Long loose hair: a fall of locks behind the shoulders in a group `Hair` that swings. */
export function looseHair({ THREE, kit, joint, head: s }, head, { dark, light, length = .46, width = .15 }) {
  const fall = addGroup(THREE, head, 'Hair', 0, .05 * s, -.03 * s), { mesh, round, matte } = kit, tools = { THREE, kit };
  for (let i = 0; i < 13; i++) {
    const u = (i - 6) / 6, a = Math.PI + u * 1.42, x = Math.sin(a), z = Math.cos(a), long = length * (1 - .2 * u * u) + .02 * (i % 2);
    strand(tools, fall, [[x * .085, .075, z * .07 - .002], [x * .125, -.05, z * .092 - .004], [x * (width - .005), -.19, z * .1 - .028], [x * width, -.05 - long * .72, z * .088 - .034], [x * width * .82, -.05 - long, z * .07 - .016]].map(p => p.map(n => n * s)), .037 * s, matte(i % 3 === 1 ? light : dark), { steps: 9 });
  }
  mesh(round, matte(dark), 0, -.02 * s, -.065 * s, .105 * s, .13 * s, .055 * s, fall);
  return fall;
}

const LOOK = Object.freeze({
  id: 'snow-white', name: 'Snow White', height: 2.28, headSize: 1.25, skin: '#f8e2d0', lie: .27,
  hair: { style: 'side_parted', color: '#2b2329' },
  face: { expression: 'smile', eyeColor: '#5a4034', eyeSize: 1.22, noseShape: 'button', noseSize: .72, mouthWidth: .78 },
  clothing: plain('#982f4e', '#6e1f3a', '#6e1f3a'),
  reactions: Object.freeze([['wave', 'hello'], ['curtsy', 'hello']]),
  dress(tools) {
    const { THREE, kit, joint, k, head: s, options } = tools, { mesh, round, matte } = kit, C = SNOW_WHITE, chest = joint('chest'), head = headdress(THREE, joint, s), { on, part } = tailor(tools), gold = matte(C.gold);
    // A cream underskirt with a gold hem; over it the wine gown, open in front, and a scalloped tier.
    const worn = skirt(tools, { color: C.cream, hem: C.gold, top: .165, wide: .43, length: .79, pleats: 12, curve: .68, layers: [[C.wine, 0, .755, .032, .42, .04], [C.gold, .715, .765, .039, .42, .04], [C.deep, 0, .31, .066, .56, .09], [C.gold, .285, .325, .072, .56, .09]] });
    // Embroidery: little red apples and gold leaves down the cream front, leaves round the hem.
    for (let i = 0; i < 4; i++) { const d = .27 + i * .125, [x, y, z] = worn.spot(d, 0, .03); mesh(round, matte(C.rose), x, y, z, .019 * k, .02 * k, .009 * k, worn.skirt); for (const q of [-1, 1]) mesh(round, gold, x + q * .034 * k, y + .014 * k, z - .002 * k, .022 * k, .009 * k, .006 * k, worn.skirt).rotation.z = q * .5; }
    for (let i = 0; i < 20; i++) mesh(new THREE.OctahedronGeometry(.02 * k, 0), gold, ...worn.spot(.64, .56 + (TAU - 1.12) * (i + .5) / 20, .05), .8, 1.5, .8, worn.skirt);
    // A wine bodice with a cream panel, laced in gold, a lace neckline and a leaf-green stone.
    const { chest: top, waist } = bodice(tools, { color: C.wine, panel: C.cream, neck: .15, ruffle: C.cream, band: C.gold, grow: .014 });
    for (const [one, name, y] of [[waist, 'spine', .05], [waist, 'spine', .12], [top, 'chest', -.05], [top, 'chest', .02], [top, 'chest', .085]]) { const [, h, z] = one.spot(y, 0, .025); for (const q of [-1, 1]) mesh(round, gold, 0, h, z, .05 * k, .006 * k, .006 * k, joint(name)).rotation.z = q * .5; }
    { const [, h, z] = top.spot(.15, 0, .046); mesh(new THREE.OctahedronGeometry(.032 * k, 0), gold, 0, h, z - .006 * k, 1.15, 1.35, .5, chest); mesh(new THREE.OctahedronGeometry(.024 * k, 0), matte(0x4f9a78), 0, h, z + .004 * k, 1, 1.3, .6, chest); }
    // Puffed sleeves, slashed with cream, and long fitted sleeves with gold cuffs.
    for (const side of ['left', 'right']) {
      const arm = joint(`${side}Shoulder`); on(arm, [[-.17, .066, .07], [-.1, .112, .112], [-.01, .118, .112], [.055, .064, .062]], C.wine, { folds: 9, amp: .07 }); on(arm, [[-.19, .066, .07], [-.16, .072, .076]], C.gold, { taper: false });
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; mesh(round, matte(C.cream), Math.sin(a) * .104 * k, -.06 * k, Math.cos(a) * .102 * k, .018 * k, .056 * k, .018 * k, arm); }
      part(`${side}Elbow`, 'fore sleeve').fit(C.wine, { grow: .008 }); on(`${side}Elbow`, [[-.215, .062, .066], [-.17, .058, .06]], C.gold, { taper: false });
    }
    // Hair as black as ebony: two locks beside the face, a plaited band, and a long fall behind.
    const dark = matte(C.hair), light = matte(C.shine), fall = looseHair(tools, head, { dark: C.hair, light: C.shine });
    for (const q of [-1, 1]) for (const [r, tint, out] of [[.019, dark, 0], [.013, light, .008]]) strand(tools, head, [[q * .03, .14, .07], [q * (.104 + out), .1, .062], [q * (.131 + out), .015, .026], [q * (.13 + out), -.09, .02], [q * (.112 + out), -.17, .04]].map(p => p.map(n => n * s)), r * s, tint);
    plait(tools, head, [[-.13, .03, -.03], [-.116, .1, .0], [-.066, .152, .016], [0, .17, .02], [.066, .152, .016], [.116, .1, .0], [.13, .03, -.03]].map(p => p.map(n => n * s)), .024 * s, [dark, light], 18);
    // A tiara of gold leaves with red berries.
    const tiara = addGroup(THREE, head, 'Golden leaf tiara', 0, .165 * s, .012 * s); tiara.rotation.x = -.12;
    for (let i = 0; i < 9; i++) { const q = i - 4, a = q * .3, tall = 1.9 - .22 * Math.abs(q), leaf = mesh(new THREE.OctahedronGeometry(.021 * s, 0), gold, Math.sin(a) * .11 * s, (.022 + .012 * tall - .004 * q * q) * s, Math.cos(a) * .075 * s, .72, tall, .4, tiara); leaf.rotation.set(0, a, -a * .55, 'YXZ'); if (q % 2) mesh(round, matte(0xc62f3c), Math.sin(a) * .112 * s, (.008 - .004 * q * q) * s, Math.cos(a) * .08 * s, .0105 * s, .0105 * s, .0105 * s, tiara); }
    cleanFace(tools, head, { lips: 0xc23644, lash: 0x2a2024 });
    const cape = options.cloak ? travelCloak(tools, chest, on) : null;
    return { ...worn, tiara, update({ time, walk, lively, phase, sleep }) {
      fall.rotation.x = (.03 * Math.sin(time * 1.3) + .1 * walk + .08 * lively) * (1 - sleep); fall.rotation.z = (.018 * Math.sin(time * 1.1) + .05 * (walk + lively) * Math.sin(phase || time * 4)) * (1 - sleep);
      if (cape) { cape.rotation.x = .05 + .02 * Math.sin(time * 1.2) + .13 * walk; cape.rotation.z = .03 * walk * Math.sin(phase); }
    } };
  },
});

/** A moss-green travelling cloak with its hood down. */
function travelCloak({ THREE, kit, k }, chest, on) {
  const cape = addGroup(THREE, chest, 'Travelling cloak', 0, .19 * k, -.03 * k), open = { from: 1.15, to: TAU - 1.15, folds: 13, amp: .05, segments: 52 };
  on(cape, [[-.98, .45, .42, -.06], [-.62, .37, .33, -.05], [-.28, .29, .235, -.035], [-.05, .235, .175, -.02], [.03, .15, .125, -.005]], 0x5f7a4c, open);
  on(cape, [[-1, .455, .425, -.06], [-.94, .445, .415, -.058]], 0xc8a860, { ...open, off: .006 });
  on(cape, [[-.17, .2, .12, -.15], [-.06, .215, .14, -.13], [.045, .18, .12, -.09], [.09, .12, .08, -.05]], 0x74905c, { folds: 7, amp: .05, taper: false });
  kit.mesh(kit.round, kit.matte(SNOW_WHITE.gold), 0, -.005 * k, .155 * k, .03 * k, .03 * k, .016 * k, cape);
  return cape;
}

export function createSnowWhite(THREE, scene, kit, options = {}) { return createFigure(THREE, scene, kit, LOOK, options); }
