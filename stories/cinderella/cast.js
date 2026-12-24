import { addGroup } from '../../core/geometry.js';
import { TAU, lambert } from './props.js';

// Who is who in "Cinderella": looks for createPerson (people.js). Original designs, not a
// film's look: Cinderella has a long chestnut plait and a patched russet skirt.

/** A pleated skirt in a group at the waist, `length` metres long, with a hem band. */
function skirt({ THREE, joint, k }, { color, hem, top = .175, wide = .36, length = .77, pleats = 9, depth = .06, layers = [] }) {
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
    const lock = addGroup(THREE, joint('head'), 'Ringlet', side * out * s, .05 * s, -.02 * s);
    for (let i = 0; i < rows; i++) kit.mesh(kit.round, material, side * (i % 2 ? .012 : -.006) * s, -i * .05 * s, (i % 2 ? .012 : -.012) * s, .034 * s, .032 * s, .034 * s, lock);
    return { lock, side };
  });
}
const bounce = locks => (time, lively, swing) => { for (const { lock, side } of locks) { lock.rotation.z = side * (.08 + .04 * Math.sin(time * 1.5 + side)); lock.rotation.x = .05 * Math.sin(time * 1.9 + side) + .16 * lively * Math.sin(swing); } };

const sleeves = (top, bottom, shoe) => ({ top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom }, footwear: { style: 'shoes', color: shoe } });

export const LOOKS = Object.freeze({
  cinderella: { name: 'Cinderella', height: 2.12, skin: '#efc3a0', hair: { style: 'side_parted', color: '#7a4526' }, broom: true,
    face: { eyeColor: '#4f7a3a' }, clothing: sleeves('#fbf0dc', '#d8c4a4', '#8a5a34'),
    reactions: ['wave', 'curtsy'], sounds: ['hello', 'curtsy'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, chest = joint('chest'), head = joint('head');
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
  // The tall one, in plum, with her hair piled high.
  prunella: { name: 'Prunella', height: 1.68, skin: '#f2cdb4', hair: { style: 'short', color: '#3f2a34' }, expression: 'angry',
    face: { preset: 'oval', expression: 'neutral', noseShape: 'aquiline', noseSize: 1.15, eyebrowShape: 'arched', eyeColor: '#6a4a7a' }, clothing: sleeves('#8a4a8c', '#5a3a62', '#4a2c50'),
    reactions: ['fan', 'laugh'], sounds: ['fan', 'titter'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = joint('head'), hair = matte(0x3f2a34), pearl = matte(0xf6ecdc);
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
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = joint('head'), hair = matte(0xd8743a), mint = matte(0x6cc0a8), cream = matte(0xfff2d8);
      const worn = skirt(tools, { color: 0xf0b03a, hem: 0x6cc0a8, top: .2, wide: .52, pleats: 11, layers: [[0xffd27a, 0, .3, .05], [0xfff2d8, .28, .33, .06], [0xffd27a, .5, .56, .02]] });
      mesh(round, matte(0xf0b03a), 0, -.07 * k, .015 * k, .19 * k, .17 * k, .15 * k, chest);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(round, cream, Math.sin(a) * .15 * k, .17 * k, Math.cos(a) * .11 * k, .05 * k, .035 * k, .05 * k, chest); }
      const bow = (parent, x, y, z, r) => { for (const side of [-1, 1]) mesh(round, mint, x + side * r, y, z, r, r * .62, r * .4, parent).rotation.z = side * .35; mesh(round, cream, x, y, z + r * .2, r * .36, r * .36, r * .36, parent); };
      bow(chest, 0, .06 * k, .155 * k, .055 * k); bow(head, 0, .2 * s, .02 * s, .07 * s);
      for (let i = 0; i < 9; i++) { const a = Math.PI * .5 + (i / 8) * Math.PI; mesh(round, hair, Math.sin(a - Math.PI / 2 + Math.PI) * .115 * s, (.1 + .05 * (i % 2)) * s, Math.cos(a - Math.PI / 2 + Math.PI) * .115 * s, .045 * s, .042 * s, .045 * s, head); }
      const fan = handFan(tools, 0x6cc0a8, 0xe6fbf2), locks = ringlets(tools, hair, { rows: 5, out: .135 });
      return { ...worn, fan, update: bounce(locks) };
    } },
});
