import { addGroup } from '../../core/geometry.js';
import { TAU, lambert } from './props.js';
import { createSlipper } from './slipper.js';

// Who is who in "Cinderella": looks for createPerson (people.js). Original designs, not a
// film's look: Cinderella has a long chestnut plait and a patched russet skirt.

/**
 * Where hats, hair, glasses and jewellery hang: the head joint is at the neck, and this group
 * is in the middle of the head, between the ears (`s` is the scale of the head).
 */
export const headdress = (THREE, joint, s) => addGroup(THREE, joint('head'), 'Headdress', 0, .098 * s, 0);

/** A pleated skirt in a group at the waist, `length` metres long, with a hem band. */
export function skirt({ THREE, joint, k }, { color, hem, top = .175, wide = .36, length = .77, pleats = 9, depth = .06, layers = [] }) {
  const group = addGroup(THREE, joint('hips'), 'Skirt', 0, .06 * k, 0);
  const cone = (material, r0, r1, from, to) => {
    const geometry = new THREE.CylinderGeometry(r0 * k, r1 * k, (to - from) * k, pleats * 4, 3, true), at = geometry.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const px = at.getX(i), pz = at.getZ(i), down = .5 - at.getY(i) / ((to - from) * k), fold = 1 + depth * Math.cos(Math.atan2(px, pz) * pleats) * (.3 + .7 * down);
      at.setX(i, px * fold); at.setZ(i, pz * fold * .86);
    }
    geometry.computeVertexNormals();
    const part = new THREE.Mesh(geometry, material); part.position.y = -(from + to) / 2 * k; group.add(part);
  };
  const cloth = tint => lambert(THREE, tint, { side: THREE.DoubleSide }), at = y => top + (wide - top) * y / length;
  cone(cloth(color), top, wide, 0, length);
  cone(cloth(hem), at(length - .07) + .008, wide + .01, length - .07, length + .005);
  for (const [tint, from, to, out] of layers) cone(cloth(tint), at(from) + out * .5, at(to) + out, from, to);
  return { skirt: group, length: length * k };
}

/** A folding fan in the right hand. */
function handFan({ THREE, kit, joint, k }, color, edge) {
  const fan = addGroup(THREE, joint('rightWrist'), 'Fan', 0, -.1 * k, .03 * k), { mesh, matte, box } = kit;
  fan.rotation.x = Math.PI * .9; fan.scale.setScalar(k);
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * .27, blade = mesh(new THREE.CylinderGeometry(.05, .012, .24, 4), matte(i % 2 ? color : edge), Math.sin(a) * .14, Math.cos(a) * .14, 0, 1, 1, .12, fan);
    blade.rotation.z = -a;
  }
  mesh(box, matte(0xf0c850), 0, .01, 0, .03, .04, .02, fan);
  return fan;
}

/** Ringlets that bounce, on both sides of the head. */
function ringlets({ THREE, kit, joint, head: s }, material, { rows = 5, out = .125 } = {}) {
  return [-1, 1].map(side => {
    const lock = addGroup(THREE, joint('head'), 'Ringlet', side * out * s, .148 * s, -.02 * s);
    for (let i = 0; i < rows; i++) kit.mesh(kit.round, material, side * (i % 2 ? .012 : -.006) * s, -i * .05 * s, (i % 2 ? .012 : -.012) * s, .034 * s, .032 * s, .034 * s, lock);
    return { lock, side };
  });
}
const bounce = locks => (time, lively, swing) => { for (const { lock, side } of locks) { lock.rotation.z = side * (.08 + .04 * Math.sin(time * 1.5 + side)); lock.rotation.x = .05 * Math.sin(time * 1.9 + side) + .16 * lively * Math.sin(swing); } };

export const sleeves = (top, bottom, shoe) => ({ top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom }, footwear: { style: 'shoes', color: shoe } });

export const LOOKS = Object.freeze({
  cinderella: { name: 'Cinderella', height: 2.12, skin: '#efc3a0', hair: { style: 'side_parted', color: '#7a4526' }, broom: true,
    face: { eyeColor: '#4f7a3a' }, clothing: sleeves('#fbf0dc', '#d8c4a4', '#8a5a34'),
    reactions: ['wave', 'curtsy'], sounds: ['hello', 'curtsy'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s);
      const worn = skirt(tools, { color: 0xc0623c, hem: 0x9a4a2e, layers: [] });
      // An oat-coloured apron over the front, with a pocket, and patches on the skirt.
      const apron = new THREE.CylinderGeometry(.19 * k, .345 * k, .6 * k, 12, 1, true, -.75, 1.5); apron.scale(1.05, 1, .95);
      const cloth = lambert(THREE, 0xf1e2c2, { side: THREE.DoubleSide });
      worn.skirt.add(Object.assign(new THREE.Mesh(apron, cloth), { name: 'Apron' })); worn.skirt.children.at(-1).position.y = -.31 * k;
      mesh(box, matte(0x7fa6a0), .1 * k, -.4 * k, .305 * k, .1 * k, .1 * k, .02 * k, worn.skirt).rotation.set(-.26, .3, .1);
      mesh(box, matte(0xe0a83c), -.27 * k, -.52 * k, .15 * k, .1 * k, .12 * k, .03 * k, worn.skirt).rotation.set(-.2, -1.05, .15);
      // A laced teal bodice and a mustard shawl knotted in front.
      const teal = matte(0x3f8078), cord = matte(0xf4dca4), shawl = matte(0xe4ac3e);
      mesh(new THREE.CylinderGeometry(.176 * k, .165 * k, .27 * k, 14), teal, 0, -.065 * k, 0, 1, 1, .8, chest);
      for (let i = 0; i < 3; i++) for (const side of [-1, 1]) mesh(box, cord, 0, (.02 - i * .065) * k, .144 * k, .1 * k, .012 * k, .012 * k, chest).rotation.z = side * .5;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, shawl, Math.sin(a) * .155 * k, (.185 + .025 * Math.cos(a + Math.PI)) * k, Math.cos(a) * .115 * k, .062 * k, .042 * k, .055 * k, chest); }
      mesh(round, shawl, 0, .13 * k, .145 * k, .04 * k, .035 * k, .03 * k, chest);
      for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.035 * k, .13 * k, 5), shawl, side * .035 * k, .06 * k, .15 * k, 1, 1, .5, chest).rotation.z = side * .3;
      // Soot on one cheek, freckles, and the long plait over her left shoulder.
      for (const [dx, dy, r] of [[.075, -.035, .016], [.088, -.022, .01]]) mesh(round, matte(0xa88a78), dx * s, dy * s, .105 * s, r * s, r * .7 * s, .008 * s, head);
      const hair = matte(0x7a4526), light = matte(0x91562f), plait = addGroup(THREE, head, 'Plait', .1 * s, -.02 * s, -.07 * s);
      for (let i = 0; i < 8; i++) mesh(round, i % 2 ? light : hair, (.03 + .012 * (i % 2 ? 1 : -1) + .02 * Math.sin(i * .5)) * s, -i * .052 * s, (.012 * i + .01) * s, (.05 - i * .002) * s, .04 * s, .045 * s, plait);
      const ribbon = matte(0x7fa6a0); for (const side of [-1, 1]) mesh(round, ribbon, (.035 + side * .035) * s, -.415 * s, .115 * s, .036 * s, .022 * s, .018 * s, plait).rotation.z = side * .4;
      mesh(new THREE.ConeGeometry(.035 * s, .09 * s, 6), light, .035 * s, -.47 * s, .11 * s, 1, 1, 1, plait).rotation.x = Math.PI;
      // A small loaf in her left hand, shown when she shares it.
      const loaf = addGroup(THREE, joint('leftWrist'), 'Bread in her hand', 0, -.1 * k, .05 * k);
      mesh(round, matte(0xd8964a), 0, 0, 0, .06 * k, .045 * k, .1 * k, loaf); for (const z of [-.04, .02]) mesh(box, matte(0xf6dca4), 0, .042 * k, z * k, .06 * k, .01 * k, .016 * k, loaf);
      loaf.visible = false;
      return { ...worn, loaf, update(time, lively, swing) { plait.rotation.z = .05 * Math.sin(time * 1.4) + .14 * lively * Math.sin(swing * .5); plait.rotation.x = .04 * Math.sin(time * 1.1) - .1 * lively; } };
    } },
  // Cinderella in her ball gown, silver with gold, with glass slippers and her hair up.
  ball: { name: 'Cinderella at the ball', height: 2.12, skin: '#efc3a0', hair: { style: 'bun', color: '#7a4526' },
    face: { eyeColor: '#4f7a3a' }, clothing: sleeves('#f6f2ea', '#e8e4ec', '#d8f0fa'),
    reactions: ['curtsy', 'wave'], sounds: ['curtsy', 'hello'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 }), silver = matte(0xe6e4f2), white = matte(0xfcfaff), shine = lambert(THREE, 0xffffff, { emissive: 0xb0a878 }), hair = matte(0x7a4526), light = matte(0x91562f);
      const worn = skirt(tools, { color: 0xe6e4f2, hem: 0xf6cc58, top: .17, wide: .58, pleats: 12, depth: .05, layers: [[0xfcfaff, 0, .5, .04], [0xf6cc58, .48, .51, .045], [0xf8dc88, 0, .22, .06]] });
      for (let i = 0; i < 26; i++) { const a = i * 2.39996, d = .2 + .54 * ((i * 7 % 26) / 26), r = (.17 + (.58 - .17) * d / .77 + .055) * k; mesh(new THREE.OctahedronGeometry(.02, 0), i % 3 ? shine : gold, Math.sin(a) * r, -d * k, Math.cos(a) * r * .86, 1, 1.5, .7, worn.skirt); }
      // A golden bodice laced with pearls, puffed sleeves and long gloves.
      mesh(new THREE.CylinderGeometry(.178 * k, .165 * k, .27 * k, 16), gold, 0, -.065 * k, 0, 1, 1, .8, chest); for (let i = 0; i < 4; i++) mesh(round, white, 0, (.045 - i * .065) * k, .146 * k, .015 * k, .015 * k, .012 * k, chest);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, white, Math.sin(a) * .15 * k, (.115 + .02 * (i % 2)) * k, Math.cos(a) * .112 * k, .045 * k, .032 * k, .045 * k, chest); } mesh(new THREE.OctahedronGeometry(.032 * k, 0), shine, 0, .12 * k, .165 * k, 1, 1.3, .7, chest);
      for (const side of ['left', 'right']) { const arm = joint(`${side}Shoulder`); mesh(round, silver, 0, -.03 * k, 0, .085 * k, .085 * k, .085 * k, arm); mesh(round, gold, 0, -.095 * k, 0, .066 * k, .018 * k, .066 * k, arm); mesh(new THREE.CylinderGeometry(.043 * k, .036 * k, .2 * k, 10), white, 0, -.12 * k, 0, 1, 1, 1, joint(`${side}Elbow`)); const slipper = createSlipper(THREE, kit, joint(`${side}Ankle`), k * .98); slipper.position.set(0, -.085 * k, .045 * k); }
      // Hair up with a curl on each side, a star tiara and drops at her ears.
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, i % 2 ? hair : light, Math.sin(a) * .062 * s, .165 * s, (-.05 + Math.cos(a) * .062) * s, .042 * s, .045 * s, .042 * s, head); } mesh(round, light, 0, .2 * s, -.05 * s, .055 * s, .045 * s, .055 * s, head);
      for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; mesh(new THREE.OctahedronGeometry(.02 * s, 0), i === 3 ? shine : gold, Math.sin(a) * .112 * s, (.115 + .012 * (3 - Math.abs(i - 3))) * s, Math.cos(a) * .1 * s, .8, 1.3 + .3 * (3 - Math.abs(i - 3)), .6, head); }
      for (const side of [-1, 1]) mesh(round, shine, side * .113 * s, -.055 * s, .01 * s, .012 * s, .02 * s, .012 * s, head);
      const locks = ringlets(tools, hair, { rows: 3, out: .112 }); return { ...worn, update: bounce(locks) };
    } },
  // The tall one, in plum, with her hair piled high.
  prunella: { name: 'Prunella', height: 1.68, skin: '#f2cdb4', hair: { style: 'short', color: '#3f2a34' }, expression: 'angry',
    face: { preset: 'oval', expression: 'neutral', noseShape: 'aquiline', noseSize: 1.15, eyebrowShape: 'arched', eyeColor: '#6a4a7a' }, clothing: sleeves('#8a4a8c', '#5a3a62', '#4a2c50'),
    reactions: ['fan', 'laugh'], sounds: ['fan', 'titter'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), hair = matte(0x3f2a34), pearl = matte(0xf6ecdc);
      const worn = skirt(tools, { color: 0x8a4a8c, hem: 0xf0c850, wide: .46, pleats: 10, layers: [[0xb274b0, 0, .4, .05], [0xf0c850, .38, .41, .055]] });
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, pearl, Math.sin(a) * .1 * k, .215 * k, Math.cos(a) * .085 * k, .05 * k, .022 * k, .045 * k, chest); } // a ruff
      for (const y of [.1, .02, -.06]) mesh(round, matte(0xf0c850), 0, y * k, .135 * k, .018 * k, .018 * k, .012 * k, chest);
      for (const [y, r] of [[.18, .1], [.245, .083], [.3, .062]]) mesh(round, hair, 0, y * s, -.03 * s, r * s, .05 * s, r * s, head);
      for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; mesh(round, pearl, Math.sin(a) * .098 * s, .2 * s, (-.03 + Math.cos(a) * .098) * s, .014 * s, .014 * s, .014 * s, head); }
      const plume = mesh(round, matte(0xf07aa0), .05 * s, .35 * s, -.05 * s, .02 * s, .06 * s, .035 * s, head); plume.rotation.z = -.4;
      const fan = handFan(tools, 0xf07aa0, 0xfbe4ea), locks = ringlets(tools, hair, { rows: 3 });
      return { ...worn, fan, update: bounce(locks) };
    } },
  // The round one, in marigold yellow, all curls and bows.
  marigold: { name: 'Marigold', height: 1.6, headSize: 1.28, skin: '#f4c8a8', hair: { style: 'short', color: '#d8743a' }, expression: 'angry',
    face: { expression: 'neutral', cheekShape: 'full', eyebrowShape: 'arched', eyeColor: '#4a7a9a' }, clothing: sleeves('#f0b03a', '#c07a2a', '#a8502e'),
    reactions: ['point', 'laugh'], sounds: ['faster', 'titter'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), hair = matte(0xd8743a), mint = matte(0x6cc0a8), cream = matte(0xfff2d8);
      const worn = skirt(tools, { color: 0xf0b03a, hem: 0x6cc0a8, top: .2, wide: .52, pleats: 11, layers: [[0xffd27a, 0, .3, .05], [0xfff2d8, .28, .33, .06], [0xffd27a, .5, .56, .02]] });
      mesh(round, matte(0xf0b03a), 0, -.07 * k, .015 * k, .19 * k, .17 * k, .15 * k, chest);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(round, cream, Math.sin(a) * .15 * k, .17 * k, Math.cos(a) * .11 * k, .05 * k, .035 * k, .05 * k, chest); }
      const bow = (parent, x, y, z, r) => { for (const side of [-1, 1]) mesh(round, mint, x + side * r, y, z, r, r * .62, r * .4, parent).rotation.z = side * .35; mesh(round, cream, x, y, z + r * .2, r * .36, r * .36, r * .36, parent); };
      bow(chest, 0, .06 * k, .155 * k, .055 * k); bow(head, 0, .2 * s, .02 * s, .07 * s);
      for (let i = 0; i < 9; i++) { const a = Math.PI * .5 + (i / 8) * Math.PI; mesh(round, hair, Math.sin(a - Math.PI / 2 + Math.PI) * .115 * s, (.1 + .05 * (i % 2)) * s, Math.cos(a - Math.PI / 2 + Math.PI) * .115 * s, .045 * s, .042 * s, .045 * s, head); }
      const fan = handFan(tools, 0x6cc0a8, 0xe6fbf2), locks = ringlets(tools, hair, { rows: 5, out: .135 });
      return { ...worn, fan, update: bounce(locks) };
    } },
  // Tall and stiff, in bottle green, with a wide feathered hat.
  stepmother: { name: 'Stepmother', height: 1.8, headSize: 1.12, skin: '#ecc4a8', hair: { style: 'bun', color: '#8a4a34' }, expression: 'angry',
    face: { preset: 'oval', expression: 'neutral', noseShape: 'straight', noseSize: 1.1, eyebrowShape: 'arched', eyeColor: '#4a5a4a' }, clothing: sleeves('#2f6a52', '#26483c', '#3a2a24'),
    reactions: ['wag', 'hips'], sounds: ['no', 'hmph'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), copper = matte(0xd88a4a), black = matte(0x26302c), green = matte(0x2f6a52);
      const worn = skirt(tools, { color: 0x2f6a52, hem: 0xd88a4a, wide: .47, pleats: 10, layers: [[0x3f8468, 0, .3, .04], [0xd88a4a, .29, .315, .045]] });
      const collar = mesh(new THREE.CylinderGeometry(.19 * k, .1 * k, .17 * k, 14, 1, true, Math.PI * .6, Math.PI * .8), lambert(THREE, 0xd88a4a, { side: THREE.DoubleSide }), 0, .25 * k, -.01 * k, 1, 1, .85, chest); collar.rotation.x = -.1;
      for (const y of [.12, .05, -.02, -.09]) mesh(round, copper, 0, y * k, .14 * k, .015 * k, .015 * k, .01 * k, chest);
      mesh(new THREE.CylinderGeometry(.26 * s, .26 * s, .02 * s, 20), black, 0, .155 * s, -.01 * s, 1, 1, .85, head).rotation.x = -.1; mesh(new THREE.CylinderGeometry(.11 * s, .13 * s, .1 * s, 14), green, 0, .205 * s, -.02 * s, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.133 * s, .134 * s, .025 * s, 14), copper, 0, .175 * s, -.02 * s, 1, 1, 1, head);
      const plume = addGroup(THREE, head, 'Plume', .11 * s, .2 * s, -.04 * s); for (let i = 0; i < 5; i++) mesh(round, i % 2 ? matte(0xf0e4c8) : copper, (.01 + i * .012) * s, (.012 + i * .012) * s, -i * .042 * s, .026 * s, .03 * s, .04 * s, plume);
      return { ...worn, update(time) { plume.rotation.z = .1 * Math.sin(time * 1.3); } };
    } },
  // Her fairy godmother: small, round and merry, in a lilac gown and a cloak of evening stars.
  godmother: { name: 'Fairy godmother', height: 1.7, headSize: 1.26, skin: '#f0c8a8', hair: { style: 'bun', color: '#f2eef6' },
    face: { cheekShape: 'full', eyeColor: '#5a4a9a', eyebrowShape: 'arched' }, clothing: sleeves('#a884d0', '#7a5aa8', '#f0c444'),
    reactions: ['cast', 'laugh'], sounds: ['wand', 'merry'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf6d060, { emissive: 0x6a4a08 }), night = lambert(THREE, 0x4a3a94, { side: THREE.DoubleSide, emissive: 0x0a0824 }), shine = lambert(THREE, 0xfff0a0, { emissive: 0xd8a828 });
      const worn = skirt(tools, { color: 0xa884d0, hem: 0xf6d060, top: .2, wide: .5, pleats: 11, layers: [[0xc4a4e4, 0, .34, .05], [0xf6d060, .32, .35, .055]] });
      mesh(round, matte(0xa884d0), 0, -.06 * k, .015 * k, .185 * k, .17 * k, .15 * k, chest); for (const y of [.09, .01, -.07]) mesh(round, gold, 0, y * k, .155 * k, .018 * k, .018 * k, .012 * k, chest);
      // The cloak hangs from her shoulders, open in front, with stars sewn on.
      const cloak = addGroup(THREE, chest, 'Star cloak', 0, .2 * k, -.02 * k), cloth = new THREE.CylinderGeometry(.15 * k, .5 * k, 1.02 * k, 24, 2, true, 1, TAU - 2); mesh(cloth, night, 0, -.51 * k, 0, 1, 1, .9, cloak);
      for (let i = 0; i < 12; i++) { const a = 1.25 + i / 11 * (TAU - 2.5), d = .25 + .62 * (i * 5 % 7) / 7, r = (.15 + .35 * d / 1.02) * k + .012; mesh(new THREE.OctahedronGeometry(.03, 0), shine, Math.sin(a) * r, -d * k, Math.cos(a) * r * .9, 1, 1.4, .6, cloak).rotation.y = a; }
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(round, matte(0xf8f2ff), Math.sin(a) * .14 * k, .19 * k, Math.cos(a) * .105 * k, .055 * k, .035 * k, .05 * k, chest); } mesh(round, gold, 0, .16 * k, .15 * k, .035 * k, .035 * k, .02 * k, chest);
      // Round spectacles, rosy cheeks and a little crown of stars.
      for (const side of [-1, 1]) { mesh(new THREE.TorusGeometry(.036 * s, .006 * s, 5, 14), gold, side * .047 * s, .018 * s, .128 * s, 1, 1, 1, head); mesh(round, matte(0xf0a090), side * .075 * s, -.035 * s, .1 * s, .022 * s, .016 * s, .01 * s, head); }
      for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; mesh(new THREE.OctahedronGeometry(.03 * s, 0), shine, Math.sin(a) * .108 * s, (.125 + (i === 2 ? .03 : 0)) * s, Math.cos(a) * .096 * s, .8, i === 2 ? 1.9 : 1.3, .6, head); }
      const wand = addGroup(THREE, joint('rightWrist'), 'Magic wand', 0, -.09 * k, .02 * k); mesh(new THREE.CylinderGeometry(.012, .018, .5, 7), matte(0xf8f2ff), 0, -.22, 0, 1, 1, 1, wand); const tip = addGroup(THREE, wand, 'Wand star', 0, -.52, 0); for (let i = 0; i < 3; i++) mesh(new THREE.OctahedronGeometry(.1, 0), shine, 0, 0, 0, .32, 1, .32, tip).rotation.z = i * Math.PI / 3;
      return { ...worn, tip, update(time, lively, swing) { tip.rotation.z = time * .9; tip.scale.setScalar(1 + .14 * Math.sin(time * 4)); cloak.rotation.x = .05 + .03 * Math.sin(time * 1.2) + .05 * lively * Math.sin(swing); } };
    } },
  // The prince: a friendly young man in cream and garnet, with a small gold crown, as tall as
  // Cinderella (user, 2026-12-24).
  prince: { name: 'Prince', height: 2.12, preset: 'slim', skin: '#b87c54', hair: { style: 'side_parted', color: '#2a1c1a' },
    face: { eyeColor: '#5a3a24', eyebrowShape: 'arched' }, clothing: { ...sleeves('#fbf3e0', '#8a2f46', '#3a2a28'), footwear: { style: 'boots', color: '#3a2a28' } },
    reactions: ['bow', 'wave'], sounds: ['gentle', 'hear'],
    dress({ THREE, kit, joint, k, head: s }) {
      const { mesh, box, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), hips = joint('hips'), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 }), garnet = matte(0xa83a54), cream = matte(0xfbf3e0);
      mesh(box, garnet, 0, .01 * k, .127 * k, .075 * k, .36 * k, .02 * k, chest).rotation.z = .72; mesh(round, gold, -.1 * k, -.1 * k, .135 * k, .035 * k, .035 * k, .02 * k, chest); for (const side of [-1, 1]) { mesh(round, gold, side * .2 * k, .17 * k, 0, .075 * k, .035 * k, .075 * k, chest); for (let i = 0; i < 5; i++) mesh(box, gold, side * (.235 + .008 * Math.sin(i)) * k, .125 * k, (i - 2) * .028 * k, .012 * k, .06 * k, .014 * k, chest); }
      mesh(new THREE.CylinderGeometry(.18 * k, .235 * k, .19 * k, 14, 1, true), lambert(THREE, 0xfbf3e0, { side: THREE.DoubleSide }), 0, -.02 * k, 0, 1, 1, .85, hips); mesh(new THREE.CylinderGeometry(.188 * k, .188 * k, .05 * k, 14), garnet, 0, .09 * k, 0, 1, 1, .8, hips); mesh(round, cream, 0, .19 * k, .1 * k, .07 * k, .05 * k, .04 * k, chest);
      const cape = addGroup(THREE, chest, 'Prince cape', 0, .18 * k, -.08 * k); mesh(new THREE.CylinderGeometry(.17 * k, .34 * k, .86 * k, 16, 1, true, Math.PI * .62, Math.PI * .76), lambert(THREE, 0xa83a54, { side: THREE.DoubleSide }), 0, -.43 * k, .03 * k, 1, 1, .8, cape);
      mesh(new THREE.CylinderGeometry(.092 * s, .085 * s, .035 * s, 14, 1, true), lambert(THREE, 0xf6cc58, { side: THREE.DoubleSide, emissive: 0x4a3204 }), 0, .17 * s, -.01 * s, 1, 1, 1, head); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(new THREE.ConeGeometry(.018 * s, .05 * s, 4), gold, Math.sin(a) * .088 * s, .205 * s, (-.01 + Math.cos(a) * .088) * s, 1, 1, 1, head); }
      return { update(time, lively, swing) { cape.rotation.x = .06 + .03 * Math.sin(time * 1.3) + .06 * lively * Math.sin(swing); } };
    } },
  // The king: round, merry and soon moved to tears.
  king: { name: 'King', height: 1.68, headSize: 1.26, preset: 'normal', skin: '#a86c48', hair: { style: 'short', color: '#e8e2dc' },
    face: { cheekShape: 'full', facialHair: 'beard', facialHairColor: '#e8e2dc' }, clothing: { ...sleeves('#4f74c4', '#33508c', '#5a3a2c'), footwear: { style: 'boots', color: '#5a3a2c' } },
    reactions: ['clap', 'laugh'], sounds: ['applause', 'chuckle'],
    dress({ THREE, kit, joint, k, head: s }) {
      const { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 }), fur = matte(0xfaf6ee), spot = matte(0x3a3436), red = matte(0xb8405a);
      mesh(round, matte(0x4f74c4), 0, -.09 * k, .03 * k, .21 * k, .2 * k, .18 * k, chest); for (const y of [.08, -.01, -.1]) mesh(round, gold, 0, y * k, (y < .05 ? .205 : .16) * k, .02 * k, .02 * k, .014 * k, chest);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(round, fur, Math.sin(a) * .17 * k, .18 * k, Math.cos(a) * .125 * k, .07 * k, .05 * k, .065 * k, chest); if (i % 2) mesh(round, spot, Math.sin(a) * .215 * k, .2 * k, Math.cos(a) * .17 * k, .014 * k, .02 * k, .014 * k, chest); }
      mesh(new THREE.CylinderGeometry(.18 * k, .36 * k, .8 * k, 16, 1, true, Math.PI * .6, Math.PI * .8), lambert(THREE, 0xb8405a, { side: THREE.DoubleSide }), 0, -.24 * k, -.02 * k, 1, 1, .85, chest);
      mesh(new THREE.CylinderGeometry(.11 * s, .1 * s, .05 * s, 14), gold, 0, .175 * s, -.01 * s, 1, 1, 1, head); mesh(round, red, 0, .205 * s, -.01 * s, .095 * s, .06 * s, .095 * s, head); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(new THREE.ConeGeometry(.026 * s, .075 * s, 4), gold, Math.sin(a) * .105 * s, .225 * s, (-.01 + Math.cos(a) * .105) * s, 1, 1, 1, head); } mesh(round, gold, 0, .275 * s, -.01 * s, .025 * s, .028 * s, .025 * s, head);
      return {};
    } },
  // The family's coachman, in brown with a tall hat.
  coachman: { name: 'Coachman', height: 1.62, preset: 'slim', skin: '#d8a27c', hair: { style: 'short', color: '#8a8078' },
    face: { facialHair: 'mustache', facialHairColor: '#8a8078' }, clothing: { ...sleeves('#7a4a34', '#4a3a34', '#2e2420'), footwear: { style: 'boots', color: '#2e2420' } },
    reactions: ['wave', 'laugh'], sounds: ['hear', 'chuckle'],
    dress({ THREE, kit, joint, k, head: s }) {
      const { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), brown = matte(0x4a3028), red = matte(0x8a3a4a), brass = matte(0xe6b440);
      mesh(new THREE.CylinderGeometry(.21 * s, .21 * s, .02 * s, 18), brown, 0, .15 * s, -.01 * s, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.13 * s, .115 * s, .2 * s, 14), brown, 0, .25 * s, -.01 * s, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.122 * s, .122 * s, .035 * s, 14), red, 0, .18 * s, -.01 * s, 1, 1, 1, head);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, red, Math.sin(a) * .13 * k, .19 * k, Math.cos(a) * .1 * k, .055 * k, .04 * k, .05 * k, chest); } for (const side of [-1, 1]) for (const y of [.08, 0, -.08]) mesh(round, brass, side * .05 * k, y * k, .13 * k, .015 * k, .015 * k, .012 * k, chest);
      return {};
    } },
  // The royal messenger, in the palace's blue and gold.
  herald: { name: 'Royal herald', height: 1.7, preset: 'slim', skin: '#a86c48', hair: { style: 'short', color: '#2e2220' },
    face: { facialHair: 'mustache', facialHairColor: '#2e2220' }, clothing: { ...sleeves('#4f74c4', '#f4ead4', '#3f3230'), footwear: { style: 'boots', color: '#4a3028' } },
    reactions: ['trumpet', 'wave'], sounds: ['fanfare', 'hear'],
    dress({ THREE, kit, joint, k, head: s }) {
      const { mesh, box, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf0c444, { emissive: 0x2a1a00 }), blue = matte(0x4f74c4), cream = matte(0xfaf0dc);
      mesh(box, gold, 0, -.02 * k, .128 * k, .03 * k, .34 * k, .02 * k, chest); for (const side of [-1, 1]) { mesh(round, gold, side * .2 * k, .17 * k, 0, .07 * k, .035 * k, .07 * k, chest); for (const y of [.1, .02, -.06]) mesh(box, gold, side * .05 * k, y * k, .13 * k, .06 * k, .014 * k, .014 * k, chest); }
      mesh(new THREE.CylinderGeometry(.185 * k, .25 * k, .2 * k, 14, 1, true), lambert(THREE, 0x4f74c4, { side: THREE.DoubleSide }), 0, -.02 * k, 0, 1, 1, .85, joint('hips')); mesh(new THREE.CylinderGeometry(.19 * k, .19 * k, .05 * k, 14), gold, 0, .09 * k, 0, 1, 1, .8, joint('hips'));
      mesh(new THREE.CylinderGeometry(.15 * s, .13 * s, .09 * s, 14), blue, 0, .19 * s, -.01 * s, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.155 * s, .155 * s, .025 * s, 14), gold, 0, .16 * s, -.01 * s, 1, 1, 1, head); mesh(round, cream, -.13 * s, .255 * s, -.05 * s, .03 * s, .09 * s, .045 * s, head).rotation.z = .4;
      // The trumpet with the royal banner, at his lips while he plays.
      const horn = addGroup(THREE, head, 'Trumpet', 0, -.065 * s, .13 * s), tube = new THREE.CylinderGeometry(.013, .016, .62, 8).rotateX(Math.PI / 2); mesh(tube, gold, 0, 0, .33, 1, 1, 1, horn); mesh(new THREE.CylinderGeometry(.09, .016, .16, 14).rotateX(Math.PI / 2), gold, 0, 0, .7, 1, 1, 1, horn);
      const banner = addGroup(THREE, horn, 'Trumpet banner', 0, -.01, .4); mesh(box, blue, 0, -.14, 0, .012, .26, .3, banner); mesh(box, gold, 0, -.28, 0, .016, .03, .3, banner); mesh(round, gold, 0, -.13, 0, .02, .06, .06, banner); horn.visible = false;
      return { horn, update(time, lively, swing, trumpet) { horn.visible = trumpet > .03; horn.scale.setScalar(Math.max(.03, trumpet)); banner.rotation.z = .14 * Math.sin(time * 2.4); } };
    } },
});
