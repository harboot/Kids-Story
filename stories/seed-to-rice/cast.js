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
