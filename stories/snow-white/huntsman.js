import { addGroup } from '../../core/geometry.js';
import { cleanFace, headdress, strand, tailor } from '../../core/wardrobe.js';
import { plain } from './characters.js';
import { createFigure } from './figure.js';

// The huntsman: an original woodland guide with a brown beard, a leather jerkin, a moss cloak, a
// feathered hat and a satchel. He carries no weapon and nothing violent is ever shown.
const TAU = Math.PI * 2;
const LOOK = Object.freeze({
  id: 'huntsman', name: 'The Huntsman', height: 1.88, headSize: 1.16, preset: 'muscular', skin: '#cf9a72', expression: 'neutral',
  hair: { style: 'short', color: '#573c32' }, face: { preset: 'oval', expression: 'neutral', eyeColor: '#665039', eyeSize: 1.1, noseShape: 'straight', noseSize: 1, facialHair: 'beard', facialHairColor: '#5f4236' },
  clothing: plain('#8a9a70', '#665445', '#5a4334', 'boots'), reactions: Object.freeze([['point', 'guide'], ['bow', 'guide']]),
  dress(tools) {
    const { THREE, kit, joint, k, head: s } = tools, { mesh, matte, box, round } = kit, chest = joint('chest'), hips = joint('hips'), head = headdress(THREE, joint, s), { on, part } = tailor(tools), hide = 0x8b5b3b, seam = matte(0xe0bd84), brass = matte(0xd0a850), top = part('chest', 'top'), waist = part('spine', 'waist');
    // A laced leather jerkin with a skirt in four flaps, a belt with a buckle and a horn for calling.
    top.fit(hide, { grow: .016, high: .17 }); waist.fit(hide, { grow: .016 }); top.fit(0x6f4a30, { grow: .022, high: .17, from: -.16, to: .16, segments: 4 });
    for (const a of [0, 1.57, 3.14, 4.71]) on('hips', [[-.25, .245, .21], [-.08, .222, .187], [.13, .198, .166]], hide, { from: a + .04, to: a + 1.53, segments: 10 }); on('hips', [[.05, .214, .182], [.115, .207, .177]], 0x4e3426, { taper: false }); mesh(box, brass, 0, .082 * k, .184 * k, .075 * k, .062 * k, .02 * k, hips); mesh(box, matte(0x4e3426), 0, .082 * k, .192 * k, .04 * k, .03 * k, .014 * k, hips);
    for (let i = 0; i < 5; i++) { const [, y, z] = top.spot(-.08 + i * .05, 0, .03); for (const q of [-1, 1]) mesh(box, seam, 0, y, z, .07 * k, .009 * k, .008 * k, chest).rotation.z = q * .55; }
    for (const side of ['left', 'right']) { on(`${side}Shoulder`, [[-.06, .094, .094], [.0, .1, .096], [.055, .062, .062]], hide, { taper: false }); on(`${side}Elbow`, [[-.22, .068, .07], [-.08, .066, .068]], 0x6f4a30, { taper: false }); for (const y of [-.11, -.19]) on(`${side}Elbow`, [[y - .008, .071, .073], [y + .008, .071, .073]], 0xe0bd84, { taper: false }); }
    const satchel = addGroup(THREE, hips, 'Leather shoulder satchel', -.25 * k, -.06 * k, .02 * k, -1.3); mesh(box, matte(0x9a6a44), 0, 0, 0, .24 * k, .2 * k, .09 * k, satchel); mesh(box, matte(0x7a4f34), 0, .045 * k, .012 * k, .25 * k, .12 * k, .085 * k, satchel); mesh(round, brass, 0, -.02 * k, .06 * k, .018 * k, .018 * k, .01 * k, satchel);
    strand(tools, chest, [[.1, .2, .02], [.06, .1, .172], [-.08, -.06, .19], [-.19, -.2, .12]].map(p => p.map(n => n * k)), .02 * k, matte(0x6f4a30), { flat: 1.3 });
    // A cloak with a hood, closed by a brass leaf.
    const cape = addGroup(THREE, chest, 'Huntsman cloak', 0, .19 * k, -.04 * k), open = { from: 1.3, to: TAU - 1.3, folds: 11, amp: .05, segments: 44 }; on(cape, [[-.86, .37, .34, -.08], [-.5, .31, .26, -.06], [-.18, .26, .2, -.035], [.0, .17, .13, 0]], 0x4f6a4a, open); on(cape, [[-.875, .374, .344, -.08], [-.83, .366, .334, -.078]], 0x8a9a5c, { ...open, off: .005 }); on(cape, [[-.15, .19, .11, -.15], [-.05, .2, .13, -.12], [.05, .17, .11, -.08], [.08, .12, .08, -.05]], 0x5f7d56, { folds: 7, amp: .05, taper: false });
    mesh(new THREE.OctahedronGeometry(.034 * k, 0), brass, .05 * k, -.03 * k, .15 * k, 1, 1.5, .5, cape);
    // His hat with a turned-up brim and a long feather; a full beard under it.
    const hat = addGroup(THREE, head, 'Forest feather cap', 0, .1 * s, -.01 * s); hat.rotation.set(-.08, 0, -.06); const brim = new THREE.CylinderGeometry(.215 * s, .135 * s, .014 * s, 26, 1), at = brim.attributes.position; for (let i = 0; i < at.count; i++) { const x = at.getX(i) / s, z = at.getZ(i) / s; at.setY(i, at.getY(i) + (1.3 * Math.max(0, -z) ** 2 * 1.2 - .25 * Math.max(0, z) ** 2 + .9 * x * x) * s); } brim.computeVertexNormals();
    mesh(brim, matte(0x5f7a4c), 0, 0, 0, 1, 1, 1, hat); mesh(new THREE.CylinderGeometry(.085 * s, .134 * s, .13 * s, 18), matte(0x5f7a4c), 0, .07 * s, 0, 1, 1, 1, hat); mesh(round, matte(0x5f7a4c), 0, .135 * s, 0, .085 * s, .03 * s, .085 * s, hat); mesh(new THREE.CylinderGeometry(.13 * s, .138 * s, .03 * s, 18), matte(0x7a4f34), 0, .02 * s, 0, 1, 1, 1, hat);
    const feather = addGroup(THREE, hat, 'Hat feather', -.12 * s, .02 * s, -.01 * s); for (let i = 0; i < 6; i++) mesh(round, matte(i % 2 ? 0xf2dca0 : 0xd88a4a), (-.025 - .028 * i) * s, (.05 + .042 * i) * s, -.022 * i * s, (.03 - .002 * i) * s, .042 * s, .009 * s, feather).rotation.z = .55; strand(tools, feather, [[0, 0, 0], [-.07, .12, -.04], [-.18, .28, -.12]].map(p => p.map(n => n * s)), .006 * s, matte(0x8a5a34));
    const beard = matte(0x5f4236); for (let i = 0; i < 9; i++) { const a = (i - 4) * .34; mesh(round, beard, Math.sin(a) * .088 * s, (-.082 - .022 * Math.cos(a)) * s, (Math.cos(a) * .075 + .004) * s, .032 * s, (.036 + .014 * Math.cos(a)) * s, .026 * s, head); }
    cleanFace(tools, head, { lips: 0xb0685a, eye: 1.05 });
    return { update({ time, walk, phase }) { cape.rotation.x = .05 + .02 * Math.sin(time * 1.3) + .13 * walk; cape.rotation.z = .035 * walk * Math.sin(phase); feather.rotation.z = .06 * Math.sin(time * 2.1); } };
  },
});
export function createHuntsman(THREE, scene, kit, options = {}) { return createFigure(THREE, scene, kit, LOOK, options); }
