import { addGroup } from '../../core/geometry.js';
import { createPerson } from './people.js';
import { SHANIA } from './shania.js';

// Who is who in "From Seed to Rice": looks for createPerson (people.js). All original designs.

/** A caping, the woven cone hat of the rice fields, in its own group so it can be tossed (`s` is the head's scale). */
function caping({ THREE, kit, joint, head: s }, { wide = .36, tall = .24, band = 0xd8553c } = {}) {
  const { mesh, round, matte } = kit, straw = matte(0xf0d088), weave = matte(0xd8ac5c);
  const hat = addGroup(THREE, joint('head'), 'Caping', 0, .175 * s, -.012 * s);
  const cone = (material, from, to, lift = 0) => { // the part of the cone between two radii
    const y = r => tall * (1 - r / wide);
    mesh(new THREE.CylinderGeometry(from * s, to * s, (y(from) - y(to)) * s, 18, 1, false), material, 0, ((y(from) + y(to)) / 2 + lift) * s, 0, 1, 1, 1, hat);
  };
  cone(straw, .001, wide);
  for (const r of [.1, .19, .28]) cone(weave, r - .008, r + .012, .006);
  cone(matte(band), wide - .03, wide - .004, .008);
  mesh(round, weave, 0, tall * s, 0, .026 * s, .026 * s, .026 * s, hat);
  return hat;
}

/** A sarong in checks, folded over the left shoulder. */
function shoulderCloth({ kit, joint, k }) {
  const { mesh, box, matte } = kit, chest = joint('chest'), red = matte(0xc8443c), cream = matte(0xfff0d8);
  for (const [z, y, h, tilt] of [[.15, .06, .34, .1], [-.15, .08, .3, -.1]]) {
    const part = (material, dx, dy, w, high, out) => { const one = mesh(box, material, (.115 + dx) * k, (y + dy) * k, (z + Math.sign(z) * out) * k, w * k, high * k, .022 * k, chest); one.rotation.x = tilt; };
    part(red, 0, 0, .13, h, 0);
    for (const dx of [-.035, .035]) part(cream, dx, 0, .014, h, .004);
    for (const dy of [-.1, 0, .1]) part(cream, 0, dy, .13, .014, .005);
  }
  mesh(box, red, .115 * k, .232 * k, 0, .13 * k, .03 * k, .31 * k, chest);
}

export const LOOKS = Object.freeze({
  'pak-tani': { id: 'pak-tani', name: 'Pak Tani', height: 2.16, preset: 'normal', skin: '#a86c44', hair: { style: 'short', color: '#33292a' },
    face: { facialHair: 'mustache', facialHairColor: '#4a4040' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#2f6f9e' }, bottom: { style: 'trousers', color: '#5a4a3c' }, footwear: { style: 'sandals', color: '#7a4a2c' } },
    reactions: ['wave', 'nod'], sounds: ['hello', 'hello'],
    dress(tools) {
      const { THREE, kit, joint, k } = tools, { mesh, box, round, matte } = kit, hips = joint('hips');
      shoulderCloth(tools);
      mesh(new THREE.CylinderGeometry(.186 * k, .186 * k, .06 * k, 14, 1, true), matte(0xe8b84a), 0, .075 * k, 0, 1, 1, .78, hips); // cloth belt
      for (const y of [.12, .04, -.04]) mesh(round, matte(0xf4e4c0), 0, y * k, .138 * k, .014 * k, .014 * k, .01 * k, joint('chest')); // buttons
      mesh(round, matte(0xc89058), -.2 * k, -.02 * k, .06 * k, .075 * k, .095 * k, .07 * k, hips); // seed pouch
      mesh(box, matte(0x8a5a34), -.2 * k, .055 * k, .06 * k, .09 * k, .025 * k, .08 * k, hips);
      const hat = caping(tools), home = hat.position.y;
      return { hat,
        /** The hat's flight: `lift` metres above his head, `spin` radians. */
        toss(lift, spin) { hat.position.y = home + lift; hat.rotation.y = spin; },
        reset() { hat.position.y = home; hat.rotation.y = 0; } };
    } },
  shania: SHANIA,
  shopkeeper: { id: 'shopkeeper', name: 'Shopkeeper', height: 1.78, preset: 'female', skin: '#c48a60', hair: { style: 'bun', color: '#2a1c1a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#d8578a' }, bottom: { style: 'trousers', color: '#7a4a68' }, footwear: { style: 'sandals', color: '#6a4630' } },
    reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k, head }) { // an apron with a leaf on it, a flower in her hair
      const { mesh, box, round, matte } = kit, apron = matte(0xfff2dc), leaf = matte(0x5ab05a);
      mesh(box, apron, 0, .03 * k, .135 * k, .22 * k, .26 * k, .02 * k, joint('chest'));
      mesh(new THREE.CylinderGeometry(.19 * k, .25 * k, .34 * k, 14, 1, true, -1.1, 2.2), new THREE.MeshLambertMaterial({ color: 0xfff2dc, flatShading: true, side: THREE.DoubleSide }), 0, -.1 * k, .012 * k, 1, 1, .84, joint('hips'));
      for (const s of [-1, 1]) { mesh(box, apron, s * .08 * k, .19 * k, .115 * k, .03 * k, .12 * k, .02 * k, joint('chest')); mesh(round, leaf, s * .032 * k, .06 * k, .148 * k, .04 * k, .018 * k, .008 * k, joint('chest')).rotation.z = s * .6; }
      for (let i = 0; i < 5; i++) mesh(round, matte(0xffffff), (.15 + .035 * Math.cos(i * 1.257)) * head, (.17 + .035 * Math.sin(i * 1.257)) * head, .03 * head, .024 * head, .024 * head, .014 * head, joint('head'));
      mesh(round, matte(0xffd24a), .15 * head, .17 * head, .045 * head, .018 * head, .018 * head, .014 * head, joint('head'));
    } },
  neighbour: { id: 'neighbour', name: 'Neighbour', height: 1.7, preset: 'female', skin: '#b87c54', hair: { style: 'bun', color: '#2a1c1a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#8a5ad0' }, bottom: { style: 'trousers', color: '#3f6a5a' }, footwear: { style: 'sandals', color: '#6a4630' } },
    reactions: ['wave', 'cheer'],
    dress(tools) { // a caping with a green band and a yellow scarf
      const { THREE, kit, joint, k } = tools; caping(tools, { band: 0x3f9a5c, wide: .33 });
      kit.mesh(new THREE.TorusGeometry(.085 * k, .024 * k, 6, 16).rotateX(Math.PI / 2), kit.matte(0xffd24a), 0, .222 * k, 0, 1, 1, .9, joint('chest'));
    } },
  miller: { id: 'miller', name: 'Miller', height: 1.86, preset: 'normal', skin: '#a06a46', hair: { style: 'short', color: '#241c1c' },
    clothing: { top: { style: 't_shirt', color: '#ffd24a' }, bottom: { style: 'trousers', color: '#3f78b8' }, footwear: { style: 'shoes', color: '#5a4030' } },
    reactions: ['wave', 'cheer'],
    dress({ THREE, kit, joint, k, head }) { // blue dungarees and a cap
      const { mesh, box, round, matte } = kit, blue = matte(0x3f78b8), chest = joint('chest');
      mesh(box, blue, 0, .0, .128 * k, .24 * k, .26 * k, .03 * k, chest); mesh(box, matte(0x2f5f98), 0, -.02 * k, .148 * k, .12 * k, .1 * k, .012 * k, chest);
      for (const s of [-1, 1]) { mesh(box, blue, s * .09 * k, .17 * k, .118 * k, .035 * k, .14 * k, .02 * k, chest); mesh(round, matte(0xffe9a0), s * .09 * k, .11 * k, .15 * k, .016 * k, .016 * k, .01 * k, chest); mesh(box, blue, s * .09 * k, .05 * k, -.13 * k, .035 * k, .36 * k, .02 * k, chest); }
      mesh(new THREE.CylinderGeometry(.13 * head, .155 * head, .1 * head, 14), blue, 0, .22 * head, -.01 * head, 1, 1, 1, joint('head')); mesh(box, matte(0x2f5f98), 0, .185 * head, .15 * head, .2 * head, .02 * head, .14 * head, joint('head'));
    } },
  driver: { id: 'driver', name: 'Forklift driver', height: 1.74, preset: 'slim', skin: '#a8704a', hair: { style: 'short', color: '#241c1c' },
    clothing: { top: { style: 't_shirt', color: '#4a9ae0' }, bottom: { style: 'trousers', color: '#3a4a68' }, footwear: { style: 'shoes', color: '#5a4030' } },
    reactions: ['wave', 'cheer'],
    dress({ THREE, kit, joint, k, head }) { // an orange safety vest and a yellow helmet
      const { mesh, box, matte } = kit, vest = matte(0xff8a3a), shine = matte(0xfff6b0), sun = matte(0xffd24a), chest = joint('chest');
      for (const z of [-.13, .13]) { for (const s of [-1, 1]) mesh(box, vest, s * .085 * k, .03 * k, z * k, .12 * k, .34 * k, .025 * k, chest); mesh(box, shine, 0, -.03 * k, (z + Math.sign(z) * .014) * k, .29 * k, .04 * k, .012 * k, chest); }
      mesh(new THREE.SphereGeometry(.172 * head, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), sun, 0, .15 * head, -.01 * head, 1, .9, 1.06, joint('head')); mesh(new THREE.CylinderGeometry(.2 * head, .2 * head, .02 * head, 18), sun, 0, .152 * head, .012 * head, 1, 1, 1, joint('head')); mesh(box, sun, 0, .3 * head, -.01 * head, .05 * head, .03 * head, .3 * head, joint('head'));
    } },
  trucker: { id: 'trucker', name: 'Truck driver', height: 1.86, preset: 'normal', skin: '#9a6440', hair: { style: 'short', color: '#241c1c' },
    face: { facialHair: 'mustache', facialHairColor: '#241c1c' },
    clothing: { top: { style: 't_shirt', color: '#f0564a' }, bottom: { style: 'trousers', color: '#3a4a68' }, footwear: { style: 'shoes', color: '#5a4030' } },
    reactions: ['wave', 'cheer'],
    dress({ THREE, kit, joint, head }) { // a yellow cap
      const { mesh, box, matte } = kit, sun = matte(0xffd24a);
      mesh(new THREE.SphereGeometry(.166 * head, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), sun, 0, .15 * head, -.012 * head, 1, .8, 1, joint('head')); mesh(box, matte(0xe0a828), 0, .16 * head, .19 * head, .2 * head, .02 * head, .13 * head, joint('head'));
    } },
  sailor: { id: 'sailor', name: 'Sailor', height: 1.84, preset: 'normal', skin: '#b87a50', hair: { style: 'short', color: '#4a2c1c' },
    face: { facialHair: 'goatee', facialHairColor: '#4a2c1c' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#fffaf0' }, bottom: { style: 'trousers', color: '#2f4a7a' }, footwear: { style: 'shoes', color: '#2a2e38' } },
    reactions: ['wave', 'cheer'],
    dress({ THREE, kit, joint, k, head }) { // blue stripes, a red scarf and a round white cap
      const { mesh, matte } = kit, chest = joint('chest'), white = matte(0xffffff);
      for (const y of [-.1, -.02, .06, .14]) mesh(new THREE.CylinderGeometry(.172 * k, .172 * k, .03 * k, 14, 1, true), matte(0x3f78c8), 0, y * k, 0, 1, 1, .8, chest);
      mesh(new THREE.TorusGeometry(.085 * k, .024 * k, 6, 16).rotateX(Math.PI / 2), matte(0xe8503c), 0, .222 * k, 0, 1, 1, .9, chest);
      mesh(new THREE.CylinderGeometry(.19 * head, .17 * head, .09 * head, 16), white, 0, .25 * head, -.012 * head, 1, 1, 1, joint('head')); mesh(new THREE.CylinderGeometry(.163 * head, .163 * head, .06 * head, 16), matte(0x2f4a7a), 0, .19 * head, -.012 * head, 1, 1, 1, joint('head'));
    } },
  mum: { id: 'mum', name: 'Mum', height: 1.8, preset: 'female', skin: '#d8a27a', hair: { style: 'bun', color: '#1c1618' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f2a03c' }, bottom: { style: 'trousers', color: '#2f7a78' }, footwear: { style: 'shoes', color: '#c8504a' } },
    reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k, head }) { // a teal skirt with a golden hem, dots on her blouse, gold earrings and a red bow
      const { mesh, round, matte } = kit, gold = matte(0xffd24a), teal = new THREE.MeshLambertMaterial({ color: 0x2f8a86, flatShading: true, side: THREE.DoubleSide }), hips = joint('hips'), chest = joint('chest'), top = joint('head');
      mesh(new THREE.CylinderGeometry(.165 * k, .27 * k, .4 * k, 16, 1, true), teal, 0, -.12 * k, 0, 1, 1, .86, hips); mesh(new THREE.CylinderGeometry(.262 * k, .276 * k, .035 * k, 16, 1, true), gold, 0, -.3 * k, 0, 1, 1, .86, hips);
      for (const [x, y] of [[-.07, .12], [.06, .07], [-.04, .0], [.08, -.05], [0, .17], [-.08, -.08]]) mesh(round, matte(0xfff2dc), x * k, y * k, .135 * k, .016 * k, .016 * k, .008 * k, chest);
      for (const s of [-1, 1]) { mesh(round, gold, s * .165 * head, .03 * head, .02 * head, .022 * head, .028 * head, .022 * head, top); mesh(round, matte(0xe8504a), s * .05 * head, .3 * head, -.06 * head, .06 * head, .04 * head, .03 * head, top); }
    } },
  packer: { id: 'packer', name: 'Packer', height: 1.7, preset: 'female', skin: '#c08a62', hair: { style: 'bun', color: '#2a1c1a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#5ac0a8' }, bottom: { style: 'trousers', color: '#7a5a88' }, footwear: { style: 'shoes', color: '#5a4030' } },
    reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, k, head }) { // a white headscarf and an apron
      const { mesh, box, matte } = kit, white = matte(0xfffaf0);
      mesh(new THREE.SphereGeometry(.168 * head, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, .135 * head, -.012 * head, 1, .95, 1, joint('head')); mesh(new THREE.CylinderGeometry(.171 * head, .171 * head, .035 * head, 18, 1, true), matte(0xf58a78), 0, .145 * head, -.012 * head, 1, 1, 1, joint('head'));
      mesh(box, white, 0, .02 * k, .132 * k, .2 * k, .26 * k, .02 * k, joint('chest')); mesh(new THREE.CylinderGeometry(.19 * k, .24 * k, .34 * k, 14, 1, true, -1.1, 2.2), new THREE.MeshLambertMaterial({ color: 0xfffaf0, flatShading: true, side: THREE.DoubleSide }), 0, -.1 * k, .012 * k, 1, 1, .84, joint('hips'));
    } },
  grandpa: { id: 'grandpa', name: 'Grandpa', height: 1.8, preset: 'slim', skin: '#b07a54', hair: { style: 'buzz_cut', color: '#d8d8dc' },
    face: { facialHair: 'goatee', facialHairColor: '#e4e4e8' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f4ecd8' }, bottom: { style: 'trousers', color: '#5a7a4a' }, footwear: { style: 'sandals', color: '#6a4630' } },
    reactions: ['wave', 'clap'],
    dress({ THREE, kit, joint, head }) { // a round black village cap
      kit.mesh(new THREE.CylinderGeometry(.152 * head, .16 * head, .1 * head, 14), kit.matte(0x2a2830), 0, .215 * head, -.008 * head, 1, 1, 1.05, joint('head')).rotation.x = -.06;
    } },
});

export const createCharacter = (THREE, parent, kit, who, options) => createPerson(THREE, parent, kit, LOOKS[who], options);
/** Tapping Shania shows the scene through her eyes; she is hidden meanwhile (story shell, `humanView`). */
export const childView = (child, { eye, look }) => ({ targetIds: [child.id], objects: [child.object], position: [...eye], target: [...look] });
