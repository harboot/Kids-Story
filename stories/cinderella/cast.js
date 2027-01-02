import { addGroup } from '../../core/geometry.js';
import { TAU, lambert } from './props.js';
import { createSlipper } from './slipper.js';
import { bodice, bow, makeUp, plait, skirt, strand, tailor } from './wardrobe.js';

// Who is who in "Cinderella": looks for createPerson (people.js). Original designs, not a
// film's look: Cinderella has a long chestnut plait and a patched russet skirt.

/**
 * Where hats, hair, glasses and jewellery hang: the head joint is at the neck, and this group
 * is in the middle of the head, between the ears (`s` is the scale of the head).
 */
export const headdress = (THREE, joint, s) => addGroup(THREE, joint('head'), 'Headdress', 0, .098 * s, 0);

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

/**
 * Cinderella's clean face: no freckles, soot or raised cheek spots (on a phone they read as
 * pimples and moles), and one small rosy mouth in place of the core's pale one.
 */
function cleanFace(tools, head) {
  const { kit, joint } = tools, rose = kit.matte(0xcc6a66);
  makeUp(tools, head, { blush: null });
  for (const part of joint('head').children) {
    if (part.name === 'mouth' || part.name === 'mouth corner') part.material = rose;
    // The little pale bead under the mouth reads as a spot too.
    else if (part.isMesh && Math.abs(part.position.x) < 1e-6 && part.position.y < part.parent.getObjectByName('mouth').position.y - .005) part.visible = false;
  }
}

export const LOOKS = Object.freeze({
  cinderella: { name: 'Cinderella', height: 2.12, skin: '#efc3a0', hair: { style: 'side_parted', color: '#7a4526' }, broom: true,
    face: { eyeColor: '#4f7a3a', noseSize: .72, mouthWidth: .78 }, clothing: sleeves('#fbf0dc', '#d8c4a4', '#8a5a34'),
    reactions: ['wave', 'curtsy'], sounds: ['hello', 'curtsy'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), { on, part } = tailor(tools);
      const top = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem'), linen = 0xfbf0dc, mustard = 0xe4ac3e, teal = 0x3f8078;
      // A russet skirt in soft folds over a petticoat, an oat-coloured apron with a pocket, and patches.
      const worn = skirt(tools, { color: 0xc0623c, hem: 0x9a4a2e, wide: .37, pleats: 12, layers: [[linen, .735, .79, -.012]] }), { spot } = worn;
      const apron = (from, to, half, out, tint) => { const rows = []; for (let i = 0; i <= 5; i++) { const [, y, z] = spot(to + (from - to) * i / 5, 0, 0), r = z / .88; rows.push([y / k, r / k, r * .88 / k]); } return on(worn.skirt, rows, tint, { from: -half, to: half, segments: 16, folds: 12, amp: .02, off: out }); };
      apron(.0, .6, .78, .022, 0xf1e2c2).name = 'Apron'; apron(.55, .6, .8, .027, 0xd8b98a); apron(.24, .42, .27, .028, 0xe2cfa6); apron(.24, .262, .29, .031, 0xb98f5c);
      for (const [a, d, tint, roll] of [[1.15, .44, 0xe0a83c, .15], [-1.3, .56, 0x7fa6a0, -.2], [-.98, .3, 0x9a4a2e, .1]]) {
        const patch = addGroup(THREE, worn.skirt, 'Patch', ...spot(d, a, .016), a); patch.rotation.order = 'YXZ'; patch.rotation.x = -.24;
        mesh(box, matte(tint), 0, 0, 0, .1 * k, .11 * k, .012 * k, patch).rotation.z = roll;
        for (const [x, y, turn] of [[-.05, .01, 0], [.05, -.01, 0], [.01, .055, 1.57], [-.01, -.055, 1.57]]) mesh(box, matte(0xfbf0dc), x * k, y * k, .008 * k, .007 * k, .026 * k, .006 * k, patch).rotation.z = roll + turn;
      }
      on('hips', [hips.ring(.07, .019), hips.ring(.12, .018)], 0xd8b98a, { taper: false });
      bow(tools, joint('hips'), [0, .09 * k, -.15 * k], .07 * k, 0xf1e2c2, { yaw: Math.PI, tails: 1.5 });
      // A laced teal bodice, open over her linen shirt, and rolled sleeves.
      const open = { from: .3, to: TAU - .3 }; waist.fit(teal, { grow: .011, ...open }); top.fit(teal, { grow: .012, high: .085, ...open }); top.fit(0x2f635d, { grow: .016, low: .07, high: .088, ...open });
      for (const [source, name, y] of [[waist, 'spine', .03], [waist, 'spine', .1], [waist, 'spine', .17], [top, 'chest', -.03], [top, 'chest', .04]]) for (const side of [-1, 1]) { const [, h, z] = source.spot(y, 0, .016); mesh(box, matte(0xf4dca4), 0, h, z, .115 * k, .011 * k, .009 * k, joint(name)).rotation.z = side * .42; }
      for (const side of ['left', 'right']) { part(`${side}Elbow`, 'fore sleeve').fit(linen, { grow: .008, low: -.19 }); on(`${side}Elbow`, [[-.2, .064, .066], [-.17, .072, .074], [-.14, .066, .068]], 0xe8d6b4, { folds: 7, amp: .04, taper: false }); on(`${side}Shoulder`, [[-.17, .086, .09], [-.1, .1, .1], [-.02, .1, .096], [.05, .062, .062]], linen, { folds: 8, amp: .06 }); }
      // A mustard shawl over her shoulders, its two ends knotted in front.
      on('chest', [top.ring(.045, .032), top.ring(.1, .034), top.ring(.155, .028), [.212, .125, .1], [.236, .088, .082]], mustard, { from: .42, to: TAU - .42, folds: 15, amp: .035, segments: 45, taper: false });
      on('chest', [top.ring(.03, .036), top.ring(.056, .036)], 0xb9822a, { from: .48, to: TAU - .48, folds: 15, amp: .035, segments: 45, taper: false });
      const [, knotY, knotZ] = top.spot(.085, 0, .03); mesh(round, matte(mustard), 0, knotY, knotZ, .034 * k, .03 * k, .026 * k, chest);
      for (const side of [-1, 1]) { mesh(round, matte(mustard), side * .06 * k, knotY + .05 * k, knotZ - .012 * k, .062 * k, .032 * k, .02 * k, chest).rotation.z = side * .7; mesh(round, matte(0xd09a30), side * .028 * k, knotY - .06 * k, knotZ, .022 * k, .06 * k, .012 * k, chest).rotation.z = side * .25; }
      // A clean face, loose strands, and a long plait over her left shoulder.
      cleanFace(tools, head);
      const hair = matte(0x7a4526), light = matte(0x91562f);
      for (const side of [-1, 1]) { strand(tools, head, [[side * .03, .118, .088], [side * .088, .09, .088], [side * .122, .03, .052], [side * .119, -.05, .046]].map(p => p.map(n => n * s)), .013 * s, side < 0 ? light : hair); strand(tools, head, [[side * .01, .145, .06], [side * .08, .125, .07], [side * .126, .07, .02], [side * .09, .0, -.085]].map(p => p.map(n => n * s)), .018 * s, side < 0 ? hair : light); }
      mesh(round, hair, 0, .0, -.088 * s, .07 * s, .062 * s, .045 * s, head); // gathered at the nape
      const swing = addGroup(THREE, chest, 'Plait', .09 * k, .25 * k, -.05 * k), lies = (x, y, out) => { const [, rx, rz, dz] = top.ring(y); return [(x - .09) * k, (y - .25) * k, (Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) * rz + dz + out + .05) * k]; };
      const end = plait(tools, swing, [[-.045 * k, .07 * k, -.03 * k], [.02 * k, .035 * k, .01 * k], [.05 * k, .015 * k, .1 * k], lies(.125, .15, .07), lies(.12, .03, .068), lies(.11, -.08, .066), [.01 * k, -.44 * k, .225 * k]], .046 * k, [hair, light], 20);
      bow(tools, swing, [end.x, end.y, end.z + .02 * k], .036 * k, 0x7fa6a0, { knot: 0x5f8a84, tails: .8 }); mesh(new THREE.ConeGeometry(.026 * k, .1 * k, 7), light, end.x, end.y - .055 * k, end.z, 1, 1, 1, swing).rotation.x = Math.PI;
      // A small loaf in her left hand, shown when she shares it.
      const loaf = addGroup(THREE, joint('leftWrist'), 'Bread in her hand', 0, -.1 * k, .05 * k);
      mesh(round, matte(0xd8964a), 0, 0, 0, .06 * k, .045 * k, .1 * k, loaf); for (const z of [-.05, -.005, .04]) mesh(box, matte(0xf6dca4), 0, .04 * k, z * k, .06 * k, .01 * k, .014 * k, loaf).rotation.y = .4;
      loaf.visible = false;
      return { ...worn, loaf, update(time, lively, phase) { swing.rotation.x = -.03 - .02 * Math.sin(time * 1.1) - .1 * lively; swing.rotation.z = .02 * Math.sin(time * 1.4) + .05 * lively * Math.sin(phase * .5); } };
    } },
  // Cinderella in her ball gown, silver with gold, with glass slippers and her hair up.
  ball: { name: 'Cinderella at the ball', height: 2.12, skin: '#efc3a0', hair: { style: 'bun', color: '#7a4526' },
    face: { eyeColor: '#4f7a3a', noseSize: .72, mouthWidth: .78 }, clothing: sleeves('#f6f2ea', '#e8e4ec', '#d8f0fa'),
    reactions: ['curtsy', 'wave'], sounds: ['curtsy', 'hello'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 }), white = matte(0xfcfaff), shine = lambert(THREE, 0xffffff, { emissive: 0xb0a878 }), hair = matte(0x7a4526), light = matte(0x91562f), { on, part } = tailor(tools);
      // Silver over a white petticoat, open in front and edged in gold, with a scalloped tier on top.
      const worn = skirt(tools, { color: 0xfcfaff, hem: 0xf6cc58, top: .17, wide: .56, pleats: 14, curve: .6, layers: [[0xe6e4f2, 0, .73, .04, .5, .05], [0xf6cc58, .685, .745, .046, .5, .05], [0xf2f0fa, 0, .36, .09, .68, .09], [0xf6cc58, .33, .37, .096, .68, .09]] });
      for (let i = 0; i < 34; i++) { const d = .42 + .3 * ((i * 7 % 17) / 17), a = .62 + (TAU - 1.24) * (i + .5) / 34; mesh(new THREE.OctahedronGeometry(i % 3 ? .017 : .026, 0), i % 3 ? shine : gold, ...worn.spot(d, a, .05), 1, 1.5, 1, worn.skirt); }
      for (let i = 0; i < 6; i++) for (const side of [-1, 1]) mesh(round, gold, ...worn.spot(.1 + .11 * i, side * .5, .05), .014 * k, .02 * k, .014 * k, worn.skirt); // buttons down the opening
      // A golden bodice laced with pearls, soft off the shoulder, with puffed sleeves and long gloves.
      const { chest: top, waist } = bodice(tools, { color: 0xeec45c, panel: 0xfaf4e4, neck: .14, ruffle: 0xfcfaff, band: 0xe6e4f2, grow: .014 });
      for (const [one, name, y] of [[waist, 'spine', .05], [waist, 'spine', .13], [top, 'chest', -.04], [top, 'chest', .04]]) { const [, h, z] = one.spot(y, 0, .024); mesh(round, white, 0, h, z, .014 * k, .014 * k, .01 * k, joint(name)); for (const side of [-1, 1]) { const at = mesh(round, gold, side * .035 * k, h + .016 * k, z - .004 * k, .034 * k, .006 * k, .006 * k, joint(name)); at.rotation.z = side * .45; } }
      { const [, h, z] = top.spot(.13, 0, .045); mesh(new THREE.OctahedronGeometry(.03 * k, 0), shine, 0, h, z, 1, 1.3, .7, chest); }
      for (const side of ['left', 'right']) {
        on(`${side}Shoulder`, [[-.15, .07, .074], [-.08, .108, .108], [0, .11, .104], [.055, .062, .06]], 0xe6e4f2, { folds: 9, amp: .07 }); on(`${side}Shoulder`, [[-.175, .068, .072], [-.145, .074, .078]], 0xf6cc58, { taper: false });
        part(`${side}Elbow`, 'fore sleeve').fit(0xfcfaff, { grow: .007, low: -.2 }); on(`${side}Elbow`, [[-.01, .062, .064], [.03, .068, .07]], 0xfcfaff, { folds: 8, amp: .06, taper: false });
        const slipper = createSlipper(THREE, kit, joint(`${side}Ankle`), k * .98); slipper.position.set(0, -.085 * k, .045 * k);
      }
      // A bow with long silver tails at her back, which sway as she turns.
      const sash = addGroup(THREE, worn.skirt, 'Sash', ...worn.spot(.02, Math.PI, .06)); bow(tools, sash, [0, 0, 0], .085 * k, 0xf2f0fa, { knot: 0xf6cc58, yaw: Math.PI, tails: 0 });
      for (const side of [-1, 1]) strand(tools, sash, [[0, 0, 0], [side * .05, -.16, -.08], [side * .08, -.36, -.16], [side * .12, -.56, -.21]].map(p => p.map(n => n * k)), .04 * k, matte(0xe6e4f2), { flat: .5 });
      // Hair up in curls under a braided band, a star tiara and drops at her ears.
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, i % 2 ? hair : light, Math.sin(a) * .062 * s, .165 * s, (-.05 + Math.cos(a) * .062) * s, .042 * s, .045 * s, .042 * s, head); } mesh(round, light, 0, .2 * s, -.05 * s, .055 * s, .045 * s, .055 * s, head);
      plait(tools, head, [[-.124, -.01, -.02], [-.118, .07, -.005], [-.07, .131, .01], [0, .15, .015], [.07, .131, .01], [.118, .07, -.005], [.124, -.01, -.02]].map(p => p.map(n => n * s)), .03 * s, [hair, light], 18);
      for (const side of [-1, 1]) strand(tools, head, [[side * .03, .118, .088], [side * .088, .09, .088], [side * .122, .03, .052], [side * .121, -.07, .05]].map(p => p.map(n => n * s)), .013 * s, side < 0 ? light : hair);
      for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; mesh(new THREE.OctahedronGeometry(.02 * s, 0), i === 3 ? shine : gold, Math.sin(a) * .114 * s, (.13 + .012 * (3 - Math.abs(i - 3))) * s, (Math.cos(a) * .1 - .006) * s, .8, 1.3 + .3 * (3 - Math.abs(i - 3)), .6, head); }
      for (const side of [-1, 1]) { mesh(round, gold, side * .121 * s, -.045 * s, .012 * s, .007 * s, .007 * s, .007 * s, head); mesh(round, shine, side * .122 * s, -.068 * s, .012 * s, .012 * s, .02 * s, .012 * s, head); }
      cleanFace(tools, head);
      const locks = ringlets(tools, hair, { rows: 4, out: .116 }), curl = bounce(locks);
      return { ...worn, update(time, lively, swing) { curl(time, lively, swing); sash.rotation.x = .04 * Math.sin(time * 1.2) + .16 * lively; sash.rotation.z = .04 * Math.sin(time * 1.5) + .08 * lively * Math.sin(swing * .5); } };
    } },
  // The tall one, in plum, with her hair piled high.
  prunella: { name: 'Prunella', height: 1.68, skin: '#f2cdb4', hair: { style: 'short', color: '#3f2a34' }, expression: 'angry',
    face: { preset: 'oval', expression: 'neutral', noseShape: 'aquiline', noseSize: 1.15, eyebrowShape: 'arched', eyeColor: '#6a4a7a' }, clothing: sleeves('#8a4a8c', '#5a3a62', '#4a2c50'),
    reactions: ['fan', 'laugh'], sounds: ['fan', 'titter'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), hair = matte(0x3f2a34), shine = matte(0x59404c), pearl = matte(0xf6ecdc), gold = 0xf0c850, lilac = 0xb274b0;
      const worn = skirt(tools, { color: 0xe9cfe4, hem: gold, wide: .47, pleats: 13, curve: .62, layers: [[0x8a4a8c, 0, .72, .03, .55, .05], [gold, .69, .725, .036, .55, .05], [lilac, 0, .3, .07, .75, .1]] });
      const { chest: top, waist } = bodice(tools, { color: 0x8a4a8c, panel: 0xe9cfe4, neck: .14, ruffle: 0xf6ecdc, cuff: 0xf6ecdc, band: gold });
      for (const [one, name, y, r] of [[waist, 'spine', .05, .028], [waist, 'spine', .15, .034], [top, 'chest', .0, .04], [top, 'chest', .09, .046]]) { const [x, h, z] = one.spot(y, 0, .024); bow(tools, joint(name), [x, h, z], r * k, 0xf07aa0, { tails: 0 }); }
      for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; mesh(round, pearl, Math.sin(a) * .088 * k, (.232 - .012 * Math.cos(a)) * k, Math.cos(a) * .084 * k, .013 * k, .013 * k, .013 * k, chest); }
      bow(tools, joint('hips'), [0, .1 * k, -.17 * k], .1 * k, 0xf07aa0, { yaw: Math.PI, tails: 1.3 });
      // Hair piled up in coils, with pearls and a plume; a beauty spot and a long neck.
      for (const [y, r, tube] of [[.128, .092, .038], [.18, .076, .036], [.226, .056, .032]]) { mesh(new THREE.TorusGeometry(r * s, tube * s, 7, 18).rotateX(Math.PI / 2), y === .18 ? shine : hair, 0, y * s, -.022 * s, 1, 1, .95, head); } mesh(round, hair, 0, .25 * s, -.022 * s, .05 * s, .045 * s, .05 * s, head);
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; mesh(round, pearl, Math.sin(a) * .109 * s, .156 * s, (-.022 + Math.cos(a) * .104) * s, .0115 * s, .0115 * s, .0115 * s, head); }
      for (const [i, tint] of [0xf07aa0, 0xfbd0de, 0xf07aa0].entries()) strand(tools, head, [[.055, .24, -.04], [.085 + .02 * i, .33, -.05 - .02 * i], [.12 + .035 * i, .36 - .03 * i, -.07 - .03 * i]].map(p => p.map(n => n * s)), .019 * s, matte(tint), { flat: .6 });
      makeUp(tools, head, { lash: 0x2a1c24, blush: 0xe08a94, lips: 0xb04a68 }); mesh(round, matte(0x3a2430), .052 * s, -.052 * s, .094 * s, .0055 * s, .0055 * s, .004 * s, head);
      for (const side of [-1, 1]) mesh(round, pearl, side * .137 * s, -.058 * s, .01 * s, .012 * s, .019 * s, .012 * s, head);
      const fan = handFan(tools, 0xf07aa0, 0xfbe4ea), locks = ringlets(tools, hair, { rows: 4 });
      return { ...worn, fan, update: bounce(locks) };
    } },
  // The round one, in marigold yellow, all curls and bows.
  marigold: { name: 'Marigold', height: 1.6, headSize: 1.28, skin: '#f4c8a8', hair: { style: 'short', color: '#d8743a' }, expression: 'angry',
    face: { expression: 'neutral', cheekShape: 'full', eyebrowShape: 'arched', eyeColor: '#4a7a9a' }, clothing: sleeves('#f0b03a', '#c07a2a', '#a8502e'),
    reactions: ['point', 'laugh'], sounds: ['faster', 'titter'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, head = headdress(THREE, joint, s), hair = matte(0xd8743a), bright = matte(0xe88a4c), cream = 0xfff2d8, mint = 0x6cc0a8;
      const worn = skirt(tools, { color: 0xffe2a0, hem: mint, top: .2, wide: .54, pleats: 13, curve: .55, layers: [[0xf0b03a, 0, .5, .04, 0, .09], [cream, .44, .52, .034, 0, .09], [0xffcf6a, 0, .26, .085, 0, .08]] });
      const { chest: top, waist } = bodice(tools, { color: 0xf0b03a, panel: cream, neck: .135, ruffle: cream, cuff: cream, band: mint, grow: .03 });
      for (const [one, name, y, r] of [[waist, 'spine', .09, .03], [top, 'chest', -.03, .036]]) { const [x, h, z] = one.spot(y, 0, .045); bow(tools, joint(name), [x, h, z], r * k, mint, { knot: cream, tails: 0 }); }
      { const [x, h, z] = top.spot(.09, 0, .05); bow(tools, joint('chest'), [x, h, z], .06 * k, mint, { knot: cream }); }
      bow(tools, joint('hips'), [0, .1 * k, -.2 * k], .12 * k, mint, { knot: cream, yaw: Math.PI, tails: 1.2 }); bow(tools, head, [.03 * s, .2 * s, .0], .075 * s, mint, { knot: cream, tails: 0 });
      // A head full of curls, each a little different.
      for (let i = 0; i < 22; i++) { const a = i * 2.39996, up = .02 + .15 * (i / 22), r = .122 * Math.sqrt(Math.max(.1, 1 - (up / .19) ** 2)), z = Math.cos(a) * r - .018; if (z > .055 && up < .1) continue; mesh(round, i % 3 ? hair : bright, Math.sin(a) * r * s, up * s, z * s, .043 * s, .039 * s, .043 * s, head); }
      for (const x of [-.06, -.01, .045]) mesh(round, x ? bright : hair, x * s, .1 * s, .088 * s, .032 * s, .026 * s, .026 * s, head);
      makeUp(tools, head, { lash: 0x6a3a22, blush: 0xf08a7c, lips: 0xd0604e }); for (const side of [-1, 1]) mesh(round, matte(mint), side * .14 * s, -.058 * s, .01 * s, .014 * s, .016 * s, .014 * s, head);
      const fan = handFan(tools, mint, 0xe6fbf2), locks = ringlets(tools, hair, { rows: 5, out: .135 });
      return { ...worn, fan, update: bounce(locks) };
    } },
  // Tall and stiff, in bottle green, with a wide feathered hat.
  stepmother: { name: 'Stepmother', height: 1.77, headSize: 1.12, skin: '#ecc4a8', hair: { style: 'bun', color: '#8a4a34' }, expression: 'angry',
    face: { preset: 'oval', expression: 'neutral', noseShape: 'straight', noseSize: 1.1, eyebrowShape: 'arched', eyeColor: '#4a5a4a' }, clothing: sleeves('#2f6a52', '#26483c', '#3a2a24'),
    reactions: ['wag', 'hips'], sounds: ['no', 'hmph'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, head = headdress(THREE, joint, s), copper = matte(0xd88a4a), black = matte(0x26302c), cream = 0xf0e4c8, green = 0x2f6a52, { on, part } = tailor(tools);
      // Bottle green over old gold, open in front, with copper braid and black gloves.
      const worn = skirt(tools, { color: 0xc8b070, hem: 0x8a6a34, wide: .47, pleats: 12, curve: .66, layers: [[green, 0, .735, .03, .5, 0], [0xd88a4a, .69, .74, .036, .5, 0], [0x3f8468, 0, .28, .068, .62, .08]] });
      const { chest: top, waist } = bodice(tools, { color: green, panel: 0x244c3e, neck: .17, cuff: cream, band: 0xd88a4a });
      for (const [one, name, y] of [[waist, 'spine', .04], [waist, 'spine', .12], [top, 'chest', -.05], [top, 'chest', .03], [top, 'chest', .11]]) { const [, h, z] = one.spot(y, 0, .024); for (const side of [-1, 1]) mesh(box, copper, side * .035 * k, h, z - .004 * k, .06 * k, .012 * k, .01 * k, joint(name)); mesh(round, matte(0xf0c070), 0, h, z, .014 * k, .014 * k, .01 * k, joint(name)); }
      // A stiff lace collar that stands up behind her head, and a brooch.
      on('chest', [[.17, .125, .105], [.235, .14, .12, -.01], [.31, .2, .165, -.03]], cream, { from: .75, to: TAU - .75, folds: 15, amp: .05, segments: 45, taper: false }); on('chest', [[.3, .197, .163, -.03], [.325, .212, .175, -.035]], 0xd88a4a, { from: .75, to: TAU - .75, folds: 15, amp: .05, segments: 45, taper: false });
      { const [, h, z] = top.spot(.175, 0, .03); mesh(round, matte(0xf0c070), 0, h, z, .03 * k, .036 * k, .014 * k, joint('chest')); mesh(round, matte(0x7a3a4a), 0, h, z + .009 * k, .02 * k, .026 * k, .01 * k, joint('chest')); }
      for (const side of ['left', 'right']) { part(`${side}Elbow`, 'fore sleeve').fit(0x26302c, { grow: .006, low: -.19 }); on(`${side}Shoulder`, [[-.15, .07, .074], [-.08, .1, .1], [0, .105, .1], [.055, .06, .06]], green, { folds: 8, amp: .06 }); }
      // All the keys of the house hang at her belt.
      const keys = addGroup(THREE, worn.skirt, 'House keys', ...worn.spot(.06, .55, .075)); mesh(new THREE.TorusGeometry(.034 * k, .006 * k, 5, 14), copper, 0, 0, 0, 1, 1, 1, keys); for (const [a, l] of [[-.35, .1], [0, .13], [.35, .09]]) { const key = addGroup(THREE, keys, 'House key', Math.sin(a) * .03 * k, -.03 * k, 0); key.rotation.z = a; mesh(box, matte(0xf0c070), 0, -l / 2 * k, 0, .011 * k, l * k, .01 * k, key); mesh(box, matte(0xf0c070), .016 * k, -l * k, 0, .032 * k, .02 * k, .01 * k, key); }
      // The hat: a wide brim bent up at one side, a copper band, and three plumes.
      const hat = addGroup(THREE, head, 'Hat', 0, .15 * s, -.015 * s); hat.rotation.set(-.14, 0, .1); const brim = new THREE.CylinderGeometry(.27 * s, .13 * s, .016 * s, 28, 1), edge = brim.attributes.position; for (let i = 0; i < edge.count; i++) { const x = edge.getX(i), z = edge.getZ(i); edge.setY(i, edge.getY(i) + (.5 * Math.max(0, x / s) ** 2 * 2.2 - .35 * (z / s) ** 2) * s); } brim.computeVertexNormals(); mesh(brim, black, 0, 0, 0, 1, 1, 1, hat);
      mesh(new THREE.CylinderGeometry(.105 * s, .132 * s, .115 * s, 16), matte(green), 0, .06 * s, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.131 * s, .134 * s, .03 * s, 16), copper, 0, .022 * s, 0, 1, 1, 1, hat);
      const plume = addGroup(THREE, hat, 'Plume', .1 * s, .03 * s, .02 * s); for (const [i, tint] of [0xf0e4c8, 0xd88a4a, 0xf0e4c8].entries()) strand(tools, plume, [[0, 0, 0], [.03 + .03 * i, .11 - .02 * i, -.05], [.05 + .05 * i, .13 - .03 * i, -.16 - .02 * i], [.05 + .06 * i, .05 - .03 * i, -.26 - .03 * i]].map(p => p.map(n => n * s)), .032 * s, matte(tint), { flat: .5 });
      makeUp(tools, head, { lash: 0x2a2420, blush: 0xd89888, lips: 0x9a4a4a }); for (const side of [-1, 1]) { mesh(round, matte(0x8a4a34), side * .118 * s, .035 * s, .012 * s, .03 * s, .075 * s, .06 * s, head); mesh(round, matte(0xf0c070), side * .128 * s, -.062 * s, .008 * s, .011 * s, .024 * s, .011 * s, head); }
      return { ...worn, update(time, lively, swing) { plume.rotation.z = .07 * Math.sin(time * 1.3); keys.rotation.z = .08 * Math.sin(time * 1.9) + .1 * lively * Math.sin(swing); } };
    } },
  // Her fairy godmother: small, round and merry, in a lilac gown and a cloak of evening stars.
  godmother: { name: 'Fairy godmother', height: 1.7, headSize: 1.26, skin: '#f0c8a8', hair: { style: 'bun', color: '#f2eef6' },
    face: { cheekShape: 'full', eyeColor: '#5a4a9a', eyebrowShape: 'arched' }, clothing: sleeves('#a884d0', '#7a5aa8', '#f0c444'),
    reactions: ['cast', 'laugh'], sounds: ['wand', 'merry'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf6d060, { emissive: 0x6a4a08 }), night = lambert(THREE, 0x4a3a94, { side: THREE.DoubleSide, emissive: 0x0a0824 }), shine = lambert(THREE, 0xfff0a0, { emissive: 0xd8a828 });
      const { on, part } = tailor(tools), cream = 0xf8f2ff, violet = 0x7a5ab8;
      // A lilac gown with a scalloped overskirt, a violet bodice and bell sleeves.
      const worn = skirt(tools, { color: 0xe4d4f4, hem: 0xf6d060, top: .2, wide: .52, pleats: 13, curve: .55, layers: [[0xa884d0, 0, .6, .04, 0, .1], [0xf6d060, .55, .605, .045, 0, .1], [0xc4a4e4, 0, .3, .08, 0, .09]] });
      const { chest: top } = bodice(tools, { color: 0xa884d0, panel: violet, neck: .15, ruffle: cream, cuff: cream, band: 0xf6d060, grow: .034 }); for (const y of [.07, .0, -.07]) { const [, h, z] = top.spot(y, 0, .05); mesh(new THREE.OctahedronGeometry(.022 * k, 0), gold, 0, h, z, 1, 1.2, .6, chest); }
      for (const side of ['left', 'right']) on(`${side}Shoulder`, [[-.16, .08, .084], [-.08, .112, .112], [0, .112, .106], [.055, .062, .06]], 0xc4a4e4, { folds: 8, amp: .07 });
      // The cloak hangs from her shoulders in deep folds, open in front, with stars sewn on, and a hood behind.
      const cloak = addGroup(THREE, chest, 'Star cloak', 0, .2 * k, -.02 * k), rings = [[-1.02, .52, .46, -.06], [-.7, .43, .38, -.05], [-.35, .33, .27, -.035], [-.1, .255, .2, -.02], [.02, .17, .135, -.005]], open = { from: 1, to: TAU - 1, folds: 15, amp: .045, segments: 60 };
      on(cloak, rings, night, open); on(cloak, [[-1.04, .525, .465, -.06], [-.97, .505, .447, -.058]], 0xf6d060, { ...open, off: .006 }); on(cloak, [[-.16, .2, .13, -.16], [-.06, .225, .15, -.14], [.05, .19, .12, -.1], [.1, .12, .08, -.06]], 0x5a4aa8, { folds: 7, amp: .04, taper: false });
      for (let i = 0; i < 16; i++) { const a = 1.25 + i / 15 * (TAU - 2.5), d = .2 + .7 * (i * 5 % 8) / 8, r = .24 + .29 * d, big = i % 3 ? .024 : .036; mesh(new THREE.OctahedronGeometry(big, 0), shine, Math.sin(a) * r * k, -d * k, (Math.cos(a) * r * .88 - .045) * k, 1, 1.5, .6, cloak).rotation.y = a; }
      mesh(new THREE.OctahedronGeometry(.045 * k, 0), gold, 0, .15 * k, .17 * k, 1, 1.25, .5, chest);
      // Round spectacles, rosy cheeks, soft white curls and a little crown of stars.
      const white = matte(0xf2eef6), pearl = matte(0xdcd4ea); makeUp(tools, head, { lash: 0x6a5a80, blush: 0xf0a090, lips: 0xd0707a });
      for (const side of [-1, 1]) { mesh(new THREE.TorusGeometry(.036 * s, .0055 * s, 6, 18), gold, side * .05 * s, .012 * s, .122 * s, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.004 * s, .004 * s, .11 * s, 5).rotateX(Math.PI / 2), gold, side * .09 * s, .016 * s, .07 * s, 1, 1, 1, head).rotation.y = side * .25; for (let i = 0; i < 4; i++) mesh(round, i % 2 ? pearl : white, side * (.115 + .008 * (i % 2)) * s, (.075 - .045 * i) * s, (.03 - .012 * i) * s, .034 * s, .032 * s, .036 * s, head); } mesh(new THREE.CylinderGeometry(.004 * s, .004 * s, .03 * s, 5).rotateZ(Math.PI / 2), gold, 0, .018 * s, .125 * s, 1, 1, 1, head);
      for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; mesh(round, i % 2 ? white : pearl, Math.sin(a) * .1 * s, (.103 + .012 * Math.cos(a * 2)) * s, Math.cos(a) * .088 * s, .03 * s, .027 * s, .028 * s, head); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(round, i % 2 ? pearl : white, Math.sin(a) * .045 * s, .185 * s, (-.05 + Math.cos(a) * .045) * s, .035 * s, .036 * s, .035 * s, head); }
      for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; mesh(new THREE.OctahedronGeometry(.03 * s, 0), shine, Math.sin(a) * .108 * s, (.14 + (i === 2 ? .03 : 0)) * s, Math.cos(a) * .096 * s, .8, i === 2 ? 1.9 : 1.3, .6, head); }
      const wand = addGroup(THREE, joint('rightWrist'), 'Magic wand', 0, -.09 * k, .02 * k); mesh(new THREE.CylinderGeometry(.012, .018, .5, 7), matte(0xf8f2ff), 0, -.22, 0, 1, 1, 1, wand); const tip = addGroup(THREE, wand, 'Wand star', 0, -.52, 0); for (let i = 0; i < 3; i++) mesh(new THREE.OctahedronGeometry(.1, 0), shine, 0, 0, 0, .32, 1, .32, tip).rotation.z = i * Math.PI / 3;
      return { ...worn, tip, update(time, lively, swing) { tip.rotation.z = time * .9; tip.scale.setScalar(1 + .14 * Math.sin(time * 4)); cloak.rotation.x = .05 + .03 * Math.sin(time * 1.2) + .05 * lively * Math.sin(swing); } };
    } },
  // The prince: a friendly young man in cream and garnet, with a small gold crown, as tall as
  // Cinderella (user, 2026-12-24).
  prince: { name: 'Prince', height: 2.12, preset: 'slim', skin: '#b87c54', hair: { style: 'side_parted', color: '#2a1c1a' },
    face: { eyeColor: '#5a3a24', eyebrowShape: 'arched' }, clothing: { ...sleeves('#fbf3e0', '#8a2f46', '#3a2a28'), footwear: { style: 'boots', color: '#3a2a28' } },
    reactions: ['bow', 'wave'], sounds: ['gentle', 'hear'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 }), cream = 0xfbf3e0, garnet = 0xa83a54, { on, part } = tailor(tools);
      // A cream coat with tails and garnet lapels over a garnet waistcoat, gold buttons and a royal sash.
      const top = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem'), open = { from: .3, to: TAU - .3 };
      waist.fit(garnet, { grow: .012 }); top.fit(garnet, { grow: .013, high: .17 }); waist.fit(cream, { grow: .022, ...open }); top.fit(cream, { grow: .023, high: .2, ...open }); top.fit(0x8a2f46, { grow: .029, low: -.06, high: .19, from: .28, to: .62, segments: 5 }); top.fit(0x8a2f46, { grow: .029, low: -.06, high: .19, from: TAU - .62, to: TAU - .28, segments: 5 });
      const tails = [[-.44, .27, .25, -.04], [-.25, .24, .215, -.02], [-.05, .21, .178], [.13, .188, .158]]; on('hips', tails, cream, { from: .75, to: TAU - .75, folds: 7, amp: .05, segments: 36 }); on('hips', [[-.455, .272, .252, -.04], [-.415, .267, .247, -.037]], 0xf6cc58, { from: .75, to: TAU - .75, folds: 7, amp: .05, segments: 36, off: .005 }); on('hips', [hips.ring(.07, .03), hips.ring(.125, .028)], 0x8a2f46, { taper: false });
      for (const [one, name, y] of [[waist, 'spine', .04], [waist, 'spine', .12], [top, 'chest', -.05], [top, 'chest', .03]]) { const [, h, z] = one.spot(y, 0, .02); mesh(round, gold, 0, h, z, .014 * k, .014 * k, .01 * k, joint(name)); }
      on('chest', [[.17, .125, .108], [.245, .094, .088]], 0x8a2f46, { from: .55, to: TAU - .55, taper: false }); { const [, h, z] = top.spot(.16, 0, .03); for (const [dy, r] of [[.03, .05], [-.015, .042], [-.055, .03]]) mesh(round, matte(0xffffff), 0, h + dy * k, z, r * k, .032 * k, .028 * k, chest); mesh(round, gold, 0, h + .012 * k, z + .026 * k, .014 * k, .017 * k, .01 * k, chest); }
      { const rows = [-.16, -.1, -.04, .02, .08, .14, .19]; rows.slice(0, -1).forEach((y, n) => { const at = top.spot(y + .03, .75 - n * .3, .036), sash = mesh(box, matte(0x4f74c4), ...at, .1 * k, .085 * k, .014 * k, chest); sash.rotation.order = 'YXZ'; sash.rotation.set(0, .75 - n * .3, .75); }); }
      { const [x, h, z] = top.spot(.0, -.62, .036); mesh(new THREE.OctahedronGeometry(.036 * k, 0), gold, x, h, z, 1, 1.25, .4, chest); mesh(round, matte(garnet), x, h, z + .012 * k, .012 * k, .012 * k, .008 * k, chest); }
      for (const side of ['left', 'right']) { const q = side === 'left' ? 1 : -1; on(`${side}Shoulder`, [[-.17, .066, .07], [-.08, .078, .08], [0, .084, .084], [.05, .055, .055]], cream, { taper: false }); part(`${side}Elbow`, 'fore sleeve').fit(cream, { grow: .009 }); on(`${side}Elbow`, [[-.2, .07, .073], [-.12, .062, .064]], 0x8a2f46, { taper: false }); on(`${side}Elbow`, [[-.125, .065, .067], [-.11, .064, .066]], 0xf6cc58, { taper: false });
        mesh(round, gold, q * .2 * k, .185 * k, 0, .078 * k, .028 * k, .078 * k, chest); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; mesh(box, gold, q * (.2 + .068 * Math.cos(a)) * k, .15 * k, .068 * Math.sin(a) * k, .011 * k, .05 * k, .011 * k, chest); } }
      const cape = addGroup(THREE, chest, 'Prince cape', 0, .18 * k, -.08 * k), fall = [[-.95, .36, .3, -.06], [-.6, .3, .24, -.045], [-.25, .24, .18, -.03], [0, .17, .12, 0]], back = { from: 1.55, to: TAU - 1.55, folds: 13, amp: .05, segments: 44 }; on(cape, fall, garnet, back); on(cape, [[-.97, .363, .303, -.06], [-.91, .353, .293, -.058]], 0xf6cc58, { ...back, off: .006 }); for (const q of [-1, 1]) mesh(round, gold, q * .15 * k, -.01 * k, .09 * k, .024 * k, .024 * k, .016 * k, cape);
      // Dark waves of hair, kind eyes and a slim gold crown.
      const hair = matte(0x2a1c1a), soft = matte(0x3e2a24); makeUp(tools, head, { lash: 0x1e1412, blush: 0xc07a5a, lips: 0xa05a48, eye: 1.05 });
      for (const [i, pts] of [[[.06, .12, .07], [-.02, .15, .08], [-.09, .11, .075], [-.122, .05, .045]], [[.05, .13, .06], [.095, .11, .065], [.122, .06, .035], [.122, .01, .01]], [[.04, .15, .02], [-.05, .165, .03], [-.115, .11, .02], [-.125, .03, -.02]], [[-.03, .15, .05], [.05, .155, .05], [.11, .1, .02], [.12, .02, -.03]]].entries()) strand(tools, head, pts.map(p => p.map(n => n * s)), .026 * s, i % 2 ? soft : hair); for (const q of [-1, 0, 1]) mesh(round, q ? hair : soft, q * .06 * s, -.05 * s, -.105 * s, .045 * s, .05 * s, .03 * s, head);
      mesh(new THREE.CylinderGeometry(.103 * s, .1 * s, .03 * s, 18, 1, true), lambert(THREE, 0xf6cc58, { side: THREE.DoubleSide, emissive: 0x4a3204 }), 0, .158 * s, -.005 * s, 1, 1, 1, head); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, tall = i === 0 ? 1.5 : 1; mesh(new THREE.ConeGeometry(.017 * s, .05 * s, 4), gold, Math.sin(a) * .102 * s, (.192 + .01 * (tall - 1)) * s, (-.005 + Math.cos(a) * .102) * s, 1, tall, .7, head); } mesh(round, matte(garnet), 0, .16 * s, .1 * s, .013 * s, .015 * s, .008 * s, head);
      return { update(time, lively, swing) { cape.rotation.x = .06 + .03 * Math.sin(time * 1.3) + .1 * lively; cape.rotation.z = .02 * Math.sin(time * 1.1) + .05 * lively * Math.sin(swing * .5); } };
    } },
  // The king: round, merry and soon moved to tears.
  king: { name: 'King', height: 1.68, headSize: 1.26, preset: 'normal', skin: '#a86c48', hair: { style: 'short', color: '#e8e2dc' },
    face: { cheekShape: 'full', facialHair: 'beard', facialHairColor: '#e8e2dc' }, clothing: { ...sleeves('#4f74c4', '#33508c', '#5a3a2c'), footwear: { style: 'boots', color: '#5a3a2c' } },
    reactions: ['clap', 'laugh'], sounds: ['applause', 'chuckle'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf6cc58, { emissive: 0x4a3204 }), fur = matte(0xfaf6ee), spot = matte(0x3a3436), red = matte(0xb8405a), blue = 0x4f74c4, { on, part } = tailor(tools);
      // A royal blue robe over a cream waistcoat that is rather tight, a wide belt and a gold chain.
      const top = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem'), open = { from: .38, to: TAU - .38 };
      waist.fit(0xfaf0dc, { grow: .062 }); top.fit(0xfaf0dc, { grow: .045, high: .15 }); waist.fit(blue, { grow: .074, ...open }); top.fit(blue, { grow: .056, high: .19, ...open }); on('hips', [[-.2, .32, .28], [-.05, .275, .245], [.1, .25, .225]], blue, { folds: 9, amp: .05, segments: 36, ...open }); on('hips', [[-.215, .322, .282], [-.17, .314, .274]], 0xf6cc58, { folds: 9, amp: .05, segments: 36, off: .006, ...open }); on('hips', [hips.ring(.07, .075), hips.ring(.14, .074)], 0x7a4a30, { taper: false }); mesh(box, gold, 0, .105 * k, hips.ring(.1, .085)[2] * k, .09 * k, .07 * k, .016 * k, joint('hips'));
      for (const [one, name, y, out] of [[waist, 'spine', .05, .068], [waist, 'spine', .13, .068], [top, 'chest', -.04, .052], [top, 'chest', .03, .052]]) { const [, h, z] = one.spot(y, 0, out); mesh(round, gold, 0, h, z, .02 * k, .02 * k, .014 * k, joint(name)); }
      for (let i = 0; i < 11; i++) { const a = (i - 5) * .24, at = top.spot(.1 - .1 * Math.cos(a * 1.3), a, .07); mesh(round, gold, ...at, .018 * k, .018 * k, .012 * k, chest); } mesh(new THREE.OctahedronGeometry(.04 * k, 0), red, ...top.spot(-.05, 0, .075), 1, 1.2, .5, chest);
      for (const side of ['left', 'right']) { on(`${side}Shoulder`, [[-.17, .08, .084], [-.08, .1, .1], [0, .105, .102], [.055, .062, .06]], blue, { folds: 7, amp: .05 }); part(`${side}Elbow`, 'fore sleeve').fit(blue, { grow: .014 }); on(`${side}Elbow`, [[-.205, .082, .084], [-.13, .08, .082]], 0xfaf6ee, { folds: 9, amp: .05, taper: false }); }
      // The ermine cape, and a crown with arches over red velvet.
      on('chest', [[-.02, .31, .25, -.01], [.09, .27, .215, -.01], [.18, .17, .14], [.23, .11, .1]], 0xfaf6ee, { from: .3, to: TAU - .3, folds: 15, amp: .04, segments: 45, taper: false }); for (let i = 0; i < 14; i++) { const a = .5 + i / 13 * (TAU - 1), low = i % 2; mesh(round, spot, Math.sin(a) * (low ? .305 : .25) * k, (low ? .03 : .12) * k, (Math.cos(a) * (low ? .245 : .2) - .005) * k, .012 * k, .024 * k, .012 * k, chest); }
      on('chest', [[-.62, .38, .3, -.06], [-.3, .32, .25, -.04], [.02, .25, .19, -.02]], 0xb8405a, { from: 1.5, to: TAU - 1.5, folds: 12, amp: .05, segments: 40 });
      mesh(new THREE.CylinderGeometry(.118 * s, .112 * s, .045 * s, 18), gold, 0, .155 * s, -.01 * s, 1, 1, 1, head); mesh(round, red, 0, .19 * s, -.01 * s, .1 * s, .068 * s, .1 * s, head); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(round, i % 2 ? red : gold, Math.sin(a) * .117 * s, .157 * s, (-.01 + Math.cos(a) * .117) * s, .01 * s, .012 * s, .01 * s, head); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(new THREE.ConeGeometry(.026 * s, .075 * s, 4), gold, Math.sin(a) * .112 * s, .215 * s, (-.01 + Math.cos(a) * .112) * s, 1, 1, .7, head); mesh(round, gold, Math.sin(a) * .112 * s, .258 * s, (-.01 + Math.cos(a) * .112) * s, .012 * s, .012 * s, .012 * s, head); } for (const turn of [0, Math.PI / 2]) mesh(new THREE.TorusGeometry(.1 * s, .009 * s, 5, 14, Math.PI), gold, 0, .175 * s, -.01 * s, 1, 1, 1, head).rotation.y = turn; mesh(round, gold, 0, .285 * s, -.01 * s, .024 * s, .026 * s, .024 * s, head);
      // Bushy brows, rosy cheeks, curls at his ears and a curled moustache.
      const white = matte(0xe8e2dc); makeUp(tools, head, { lash: 0x6a5a54, blush: 0xd07a5e, eye: 1 }); for (const q of [-1, 1]) { mesh(round, white, q * .05 * s, .062 * s, .1 * s, .032 * s, .012 * s, .014 * s, head).rotation.z = -q * .15; strand(tools, head, [[q * .006, -.045, .112], [q * .05, -.055, .108], [q * .085, -.035, .088]].map(p => p.map(n => n * s)), .016 * s, white); for (let i = 0; i < 3; i++) mesh(round, white, q * .12 * s, (.07 - .04 * i) * s, (.01 - .006 * i) * s, .03 * s, .028 * s, .036 * s, head); }
      return {};
    } },
  // The family's coachman, in brown with a tall hat.
  coachman: { name: 'Coachman', height: 1.62, preset: 'slim', skin: '#d8a27c', hair: { style: 'short', color: '#8a8078' },
    face: { facialHair: 'mustache', facialHairColor: '#8a8078' }, clothing: { ...sleeves('#7a4a34', '#4a3a34', '#2e2420'), footwear: { style: 'boots', color: '#2e2420' } },
    reactions: ['wave', 'laugh'], sounds: ['hear', 'chuckle'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, head = headdress(THREE, joint, s), brown = matte(0x4a3028), red = matte(0x8a3a4a), brass = matte(0xe6b440), { on, part } = tailor(tools);
      // A long travelling coat with two shoulder capes, a red neckcloth and a tall hat.
      const top = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem'), coat = 0x7a4a34, open = { from: .16, to: TAU - .16 };
      waist.fit(0xe4ac3e, { grow: .01 }); top.fit(0xe4ac3e, { grow: .01, high: .12 }); waist.fit(coat, { grow: .02, ...open }); top.fit(coat, { grow: .021, high: .18, ...open }); on('hips', [[-.3, .3, .25, -.01], [-.15, .25, .205], [0, .21, .175], [.13, .19, .158]], coat, { folds: 9, amp: .05, ...open }); on('hips', [hips.ring(.08, .03), hips.ring(.12, .028)], 0x3a2620, { taper: false });
      on('chest', [[.0, .262, .21, -.01], [.12, .225, .175, -.005], [.2, .13, .11]], 0x8a5840, { folds: 9, amp: .03, from: .25, to: TAU - .25, segments: 40, taper: false }); on('chest', [[.08, .24, .19, -.01], [.16, .19, .15], [.225, .105, .095]], coat, { folds: 9, amp: .03, from: .3, to: TAU - .3, segments: 40, taper: false });
      for (const side of [-1, 1]) for (const y of [.02, -.05]) { const [x, h, z] = top.spot(y, side * .26, .028); mesh(round, brass, x, h, z, .016 * k, .016 * k, .011 * k, joint('chest')); } { const [, h, z] = top.spot(.16, 0, .03); mesh(round, red, 0, h, z, .05 * k, .035 * k, .035 * k, joint('chest')); mesh(round, red, 0, h - .05 * k, z + .004, .03 * k, .05 * k, .018 * k, joint('chest')); }
      for (const side of ['left', 'right']) { on(`${side}Shoulder`, [[-.16, .07, .074], [-.08, .084, .086], [0, .09, .088], [.05, .055, .055]], coat, { taper: false }); part(`${side}Elbow`, 'fore sleeve').fit(coat, { grow: .01 }); on(`${side}Elbow`, [[-.2, .072, .074], [-.14, .066, .068]], 0x3a2620, { taper: false }); }
      mesh(new THREE.CylinderGeometry(.215 * s, .2 * s, .018 * s, 22), brown, 0, .145 * s, -.01 * s, 1, 1, .92, head); mesh(new THREE.CylinderGeometry(.14 * s, .116 * s, .2 * s, 18), brown, 0, .245 * s, -.012 * s, 1, 1, 1, head); mesh(new THREE.CylinderGeometry(.122 * s, .121 * s, .036 * s, 18), red, 0, .175 * s, -.012 * s, 1, 1, 1, head); mesh(box, brass, 0, .176 * s, .111 * s, .04 * s, .034 * s, .01 * s, head);
      for (const side of [-1, 1]) for (let i = 0; i < 3; i++) mesh(round, matte(0x8a8078), side * .116 * s, (.05 - i * .032) * s, (.012 + .01 * i) * s, .022 * s, .026 * s, .032 * s, head);
      return {};
    } },
  herald: { name: 'Royal herald', height: 1.7, preset: 'slim', skin: '#a86c48', hair: { style: 'short', color: '#2e2220' },
    face: { facialHair: 'mustache', facialHairColor: '#2e2220' }, clothing: { ...sleeves('#4f74c4', '#f4ead4', '#3f3230'), footwear: { style: 'boots', color: '#4a3028' } },
    reactions: ['trumpet', 'wave'], sounds: ['fanfare', 'hear'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, chest = joint('chest'), head = headdress(THREE, joint, s), gold = lambert(THREE, 0xf0c444, { emissive: 0x2a1a00 }), blue = matte(0x4f74c4), cream = matte(0xfaf0dc), { on, part } = tailor(tools);
      // A royal tabard, cream and blue with a golden crown, puffed sleeves and a short red cape.
      const top = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem'), front = { from: -.5, to: .5, segments: 10 };
      waist.fit(0x4f74c4, { grow: .012 }); top.fit(0x4f74c4, { grow: .013, high: .17 }); waist.fit(0xfaf0dc, { grow: .02, ...front }); top.fit(0xfaf0dc, { grow: .021, high: .13, ...front });
      const tail = [[-.16, .25, .2], [-.05, .215, .175], [.05, .19, .158], [.13, .18, .148]]; on('hips', tail, 0x4f74c4, { folds: 10, amp: .05 }); on('hips', tail, 0xfaf0dc, { folds: 10, amp: .05, off: .007, ...front }); on('hips', [[-.17, .254, .203], [-.135, .245, .197]], 0xf0c444, { folds: 10, amp: .05, off: .008 }); on('hips', [hips.ring(.08, .022), hips.ring(.125, .02)], 0x7a4a30, { taper: false }); mesh(box, gold, 0, .1 * k, hips.ring(.1, .03)[2] * k, .06 * k, .05 * k, .016 * k, joint('hips'));
      { const [, h, z] = top.spot(.0, 0, .03); for (let i = -1; i <= 1; i++) { mesh(new THREE.ConeGeometry(.024 * k, .07 * k, 4), gold, i * .042 * k, h + .045 * k, z, 1, 1 + .25 * (i === 0), .4, chest); mesh(round, gold, i * .042 * k, h + (.085 + .01 * (i === 0)) * k, z, .011 * k, .011 * k, .008 * k, chest); } mesh(box, gold, 0, h, z, .13 * k, .032 * k, .012 * k, chest); }
      for (const side of ['left', 'right']) { on(`${side}Shoulder`, [[-.16, .066, .07], [-.09, .098, .1], [-.01, .1, .098], [.055, .058, .058]], 0xfaf0dc, { folds: 7, amp: .08 }); on(`${side}Shoulder`, [[-.175, .068, .072], [-.15, .07, .074]], 0xf0c444, { taper: false }); on(`${side}Elbow`, [[-.2, .068, .07], [-.15, .058, .06]], 0xf0c444, { taper: false }); }
      on('chest', [[-.34, .3, .24, -.05], [-.15, .26, .205, -.035], [.05, .225, .17, -.02], [.17, .165, .125, -.01], [.215, .1, .088]], 0xb0405a, { from: 1, to: TAU - 1, folds: 11, amp: .04, segments: 40, taper: false }); for (const side of [-1, 1]) mesh(round, gold, side * .12 * k, .17 * k, .085 * k, .024 * k, .024 * k, .016 * k, chest);
      // A soft cap with a golden band and a long feather.
      mesh(round, blue, .025 * s, .165 * s, -.02 * s, .16 * s, .062 * s, .15 * s, head).rotation.z = -.16; mesh(new THREE.CylinderGeometry(.128 * s, .13 * s, .03 * s, 18), gold, 0, .125 * s, -.01 * s, 1, 1, 1, head); for (const [i, tint] of [0xfaf0dc, 0xf7b0b8].entries()) strand(tools, head, [[-.1, .15, .04], [-.15, .25 - .02 * i, 0], [-.17 - .02 * i, .28 - .03 * i, -.12], [-.15 - .02 * i, .22 - .03 * i, -.24]].map(p => p.map(n => n * s)), .03 * s, matte(tint), { flat: .5 }); mesh(round, cream, -.11 * s, .145 * s, .045 * s, .018 * s, .018 * s, .014 * s, head);
      // The trumpet with the royal banner, at his lips while he plays.
      const horn = addGroup(THREE, head, 'Trumpet', 0, -.065 * s, .13 * s), tube = new THREE.CylinderGeometry(.013, .016, .62, 8).rotateX(Math.PI / 2); mesh(tube, gold, 0, 0, .33, 1, 1, 1, horn); mesh(new THREE.CylinderGeometry(.09, .016, .16, 14).rotateX(Math.PI / 2), gold, 0, 0, .7, 1, 1, 1, horn);
      const banner = addGroup(THREE, horn, 'Trumpet banner', 0, -.01, .4); mesh(box, blue, 0, -.14, 0, .012, .26, .3, banner); mesh(box, gold, 0, -.28, 0, .016, .03, .3, banner); mesh(round, gold, 0, -.13, 0, .02, .06, .06, banner); horn.visible = false;
      return { horn, update(time, lively, swing, trumpet) { horn.visible = trumpet > .03; horn.scale.setScalar(Math.max(.03, trumpet)); banner.rotation.z = .14 * Math.sin(time * 2.4); } };
    } },
});
