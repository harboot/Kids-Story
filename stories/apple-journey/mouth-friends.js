import { addGroup } from '../../core/geometry.js';
import { toothAt, toothGeometry, TEETH } from './mouth.js';
import { createApples } from './orchard.js';
import { chance, createInstances, createPropSet, shapesOf } from './props.js';

// Who and what can be tapped in the mouth of scene 2. Inside the camera's ring (7.9 in
// portrait) only low things stand on the tongue.
export const OWN_TEETH = Object.freeze({ molar: 1, 'front-tooth': 6, 'milk-tooth': 9 }); // lower teeth with a face
const BUG_TOOTH = 12;
const tooth = i => { const { x, z } = toothAt(i); return Object.freeze([x, z]); };
export const MOUTH_PLACES = Object.freeze({
  molar: tooth(OWN_TEETH.molar), 'front-tooth': tooth(OWN_TEETH['front-tooth']), 'milk-tooth': tooth(OWN_TEETH['milk-tooth']), 'sugar-bug': tooth(BUG_TOOTH),
  uvula: Object.freeze([0, -11.8]), 'taste-buds': Object.freeze([-3.7, -2.3]), drops: Object.freeze([3.8, -2.2]), gland: Object.freeze([-8.4, -8.8]), toothbrush: Object.freeze([8.4, -8.8]), apple: Object.freeze([5, 34]),
});
/** What the camera must clear: the tongue, the small ones on it, the ring of teeth. */
export const mouthGround = (x, z) => {
  if (Math.hypot(x, z) > 9.2) return 5;
  return ['taste-buds', 'drops'].some(id => Math.hypot(x - MOUTH_PLACES[id][0], z - MOUTH_PLACES[id][1]) < 1.2) ? 2.3 : 1.05;
};

export function createMouthFriends(THREE, scene, kit, mouth, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = MOUTH_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x3a2430, enamel = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x8a8a80, shininess: 70, emissive: 0x38342c });
  const face = (ball, y, z, r, wide = .4) => { for (const s of [-1, 1]) { ball(INK, s * wide, y, z, r, r * 1.3, r * .5); ball(WHITE, s * wide - r * .3, y + r * .45, z + r * .4, r * .35, r * .35, r * .2); ball(0xffb0b8, s * wide * 1.75, y - r * 1.8, z - .04, r * 1.1, r * .7, r * .3); } };
  const smile = (parent, y, z, r) => mesh(new THREE.TorusGeometry(r, r * .17, 6, 14, Math.PI).rotateZ(Math.PI), matte(INK), 0, y, z, 1, 1, 1, parent);
  /** A lower tooth with a face, in the gap the mouth left for it. */
  const toothFriend = (id, name, cue, build) => { const slot = toothAt(OWN_TEETH[id]);
    set.prop(id, name, P[id], slot.yaw, { y: 1.6, radius: 1.8 }, cue, object => {
      const body = addGroup(THREE, object, `${name} body`), deep = slot.molar ? 1.3 : .75; mesh(toothGeometry(THREE, { crown: slot.molar ? .22 : 0 }), enamel, 0, 1.45, 0, slot.half, 1.35, deep, body).name = 'Tooth';
      return build(body, own(body), deep); }); };

  toothFriend('molar', 'Grandpa Molar', 'grind', (body, { ball }, z) => { // broad and wise, with round glasses and a white moustache
    face(ball, 1.8, z + .02, .15, .45); smile(body, 1.15, z + .06, .22); for (const s of [-1, 1]) { mesh(new THREE.TorusGeometry(.33, .045, 6, 20), matte(0xd89a3c), s * .45, 1.82, z + .1, 1, 1, 1, body); ball(0xe8e8f0, s * .26, 1.32, z + .1, .3, .11, .1).rotation.z = -s * .3; } mesh(kit.box, matte(0xd89a3c), 0, 1.86, z + .12, .26, .05, .05, body);
    return (k, t, phase) => { body.position.x = .12 * k * Math.sin(phase); body.rotation.y = .16 * k * Math.sin(phase + 1); };
  });
  toothFriend('front-tooth', 'Shiny Tooth', 'sparkle', (body, { ball }, z) => {
    face(ball, 1.75, z + .02, .15); smile(body, 1.35, z + .05, .24); const star = addGroup(THREE, body, 'Tooth star', .85, 2.45, z + .15); for (const a of [0, Math.PI / 2]) mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6b0 }), 0, 0, 0, .1, .5, .1, star).rotation.z = a;
    return (k, t, phase) => { body.scale.y = 1 + .03 * Math.sin(t * 1.6) + .1 * k * Math.sin(phase * .7) ** 2; star.scale.setScalar(.35 + .15 * Math.sin(t * 2) + .9 * k); star.rotation.z = t * .5 + .8 * k; };
  });
  toothFriend('milk-tooth', 'Wobbly Tooth', 'wiggle', (body, { ball }, z) => { // a loose milk tooth
    face(ball, 1.7, z + .02, .16); ball(0x8c2440, 0, 1.2, z + .02, .17, .13, .05); body.scale.setScalar(.88);
    return (k, t, phase) => { body.rotation.set(.05 * Math.sin(t * 1.1) + .1 * k * Math.sin(phase * .9 + 1), 0, .04 * Math.sin(t * .9) + .2 * k * Math.sin(phase * .9)); body.position.y = .3 * k * Math.sin(phase * .45) ** 2; };
  });

  // A tiny sugar bug on a molar: it only stays where nobody brushes.
  set.prop('sugar-bug', 'Sugar bug', P['sugar-bug'], toothAt(BUG_TOOTH).yaw, { y: 3.5, radius: 1.3 }, 'bug', object => {
    const bug = addGroup(THREE, object, 'Sugar bug body', 0, TEETH.top, .2), { ball, cone } = own(bug); ball(0x8ed04a, 0, .62, 0, .66, .6, .56); face(ball, .72, .5, .12, .24); smile(bug, .5, .55, .13); for (const s of [-1, 1]) { cone(0xb06ae0, s * .32, 1.3, 0, .13, .42, 6).rotation.z = -s * .3; ball(0x6aa838, s * .66, .5, .12, .16, .12, .14); ball(0x6aa838, s * .28, .08, .16, .19, .12, .24); } for (const [x, y] of [[-.3, 1], [.05, 1.12], [.36, .92]]) ball(0xc4ec7a, x, y, .3, .08);
    return (k, t, phase) => { bug.scale.set(1 + .25 * k, 1 - .45 * k + .03 * Math.sin(t * 3), 1 + .25 * k); bug.rotation.y = .4 * Math.sin(t * .8) + .7 * k * Math.sin(phase * .5); };
  });

  // The uvula hangs over the throat like a little bell.
  set.prop('uvula', 'Uvula', P.uvula, 0, { y: 5, radius: 1.9 }, 'dangle', object => {
    const hang = addGroup(THREE, object, 'Uvula bell', 0, 9.2, 0), { ball, pipe } = own(hang); pipe(0xf07a8c, 0, -.9, 0, 1.25, .5, 6.2, 12); ball(0xff8ca0, 0, -4.6, 0, .95, 1.25, .9); face(ball, -4.5, .82, .14, .32); smile(hang, -4.8, .86, .18);
    return (k, t, phase) => { hang.rotation.set(.05 * Math.sin(t * .8), 0, .06 * Math.sin(t * 1.1) + .32 * k * Math.sin(phase * .75)); };
  });

  // Five taste buds: sweet, salty, sour, bitter and savoury.
  set.prop('taste-buds', 'Taste buds', P['taste-buds'], .9, { y: .6, radius: 1.35 }, 'tastes', object => {
    object.scale.setScalar(.8); const singers = [[0, .1, 0xff8ac0], [-.75, .2, 0x7ac4f0], [.75, .2, 0xffe04a], [-.4, -.65, 0x8ad07a], [.4, -.65, 0xf0a05a]].map(([x, z, tint], i) => { const one = addGroup(THREE, object, 'Taste bud', x, 0, z), { ball } = own(one); ball(tint, 0, .38, 0, .34, .5, .34); ball(0xffffff, 0, .88, 0, .1, .07, .1); face(ball, .55, .3, .06, .12); ball(0x8c2440, 0, .34, .32, .07, .06, .04); return { one, i }; });
    return (k, t, phase) => { object.position.y = mouth.at(...P['taste-buds']) - .05; for (const { one, i } of singers) { one.position.y = .5 * k * Math.sin(phase * .55 - i * .7) ** 2; one.rotation.z = .08 * Math.sin(t * 1.5 + i) + .12 * k * Math.sin(phase * .55 + i); } };
  });

  // Three drops of saliva play together.
  set.prop('drops', 'Saliva friends', P.drops, -1, { y: .6, radius: 1.3 }, 'drip', object => {
    const water = new THREE.MeshPhongMaterial({ color: 0x8edcff, specular: 0xffffff, shininess: 90, transparent: true, opacity: .88 }), shape = new THREE.LatheGeometry([[.001, 0], [.3, .04], [.46, .26], [.44, .52], [.28, .82], [.1, 1.1], [.001, 1.22]].map(p => new THREE.Vector2(...p)), 16);
    object.scale.setScalar(.85); const pals = [[0, .3, 1], [-.75, -.2, .85], [.75, -.25, .8]].map(([x, z, s], i) => { const one = addGroup(THREE, object, 'Saliva drop', x, 0, z), { ball } = own(one); one.scale.setScalar(s); mesh(shape, water, 0, 0, 0, 1, 1, 1, one).name = 'Water'; face(ball, .52, .42, .06, .15); smile(one, .38, .45, .08); return { one, i }; });
    return (k, t, phase) => { object.position.y = mouth.at(...P.drops) - .03; for (const { one, i } of pals) { one.position.y = .04 + .7 * k * Math.sin(phase * .5 + i * 1.05) ** 2; one.rotation.y = .3 * Math.sin(t * .9 + i); } };
  });

  // The gland under the tongue: the spring where saliva comes from.
  set.prop('gland', 'Saliva spring', P.gland, Math.atan2(8.4, 8.8), { y: 1.2, radius: 1.8 }, 'spring', object => {
    const { ball } = own(object); for (const [x, z, r] of [[0, 0, 1.1], [-.9, .2, .75], [.9, .2, .75], [0, .7, .7]]) ball(0xf58a9c, x, r * .55, z, r, r * .9, r); ball(0x7ad0f8, 0, 1.45, .1, .42, .16, .42); face(ball, .7, 1.32, .12, .26); smile(object, .5, 1.36, .15);
    const spray = createInstances(THREE, object, 'Spring drops', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhongMaterial({ color: 0xbfeaff, specular: 0xffffff, shininess: 90 }), 26);
    return (k, t) => { for (let i = 0; i < 26; i++) { const u = (t * .7 + chance(i)) % 1, a = i * 2.39996, r = (.5 + .9 * k) * u; spray.put(i, [Math.sin(a) * r, 1.4 + (1.4 + 3.2 * k) * 4 * u * (1 - u) * .7 - u, .1 + Math.cos(a) * r], .0001 + (.07 + .06 * k) * Math.sin(Math.PI * u)); } };
  });

  // The toothbrush waits for the evening, with a stripe of toothpaste.
  set.prop('toothbrush', 'Toothbrush', P.toothbrush, Math.atan2(-8.4, 8.8), { y: 3, radius: 2.2 }, 'brush', object => {
    const brush = addGroup(THREE, object, 'Toothbrush body', 0, 0, 0), { ball, box, pipe } = own(brush); pipe(0x3fb8d8, 0, 2, 0, .3, .42, 4, 10); pipe(0xffd23a, 0, 1, 0, .45, .45, .3, 10); box(0x3fb8d8, 0, 5, 0, .95, 2.2, .4); for (let i = 0; i < 15; i++) box([0xffffff, 0x8ae0f0, 0xffffff][i % 3], (i % 3 - 1) * .28, 4.2 + Math.floor(i / 3) * .4, .5, .22, .3, .65); for (let i = 0; i < 4; i++) ball(i % 2 ? 0xff8aa8 : 0xffffff, .1 * Math.sin(i * 2), 4.3 + i * .45, .98, .32, .3, .2); face(ball, 3.1, .3, .1, .16); smile(brush, 2.9, .34, .12);
    return (k, t, phase) => { brush.rotation.z = .1 + .02 * Math.sin(t) + .07 * k * Math.sin(phase * .9); brush.position.y = .35 * k * Math.sin(phase * .9); };
  });

  // Outside, in the sun: the rest of the apple.
  set.prop('apple', 'Big apple', P.apple, Math.PI, { y: 6, radius: 6 }, 'crunch', object => {
    const one = createApples(THREE, object, 'The rest of the apple', 1);
    return (k, t, phase) => { one.put(0, [0, 6 + .4 * Math.sin(t * .8) + 1.2 * k * Math.sin(phase * .5) ** 2, 0], 6, .15 * Math.sin(t * .5) + .25 * k * Math.sin(phase * .5)); };
  });
  return set;
}
