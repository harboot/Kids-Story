import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';

// The people at the breakfast table (scene 10), seen by a bee: giants. The top of the table
// is height 0. A person looks along +z of `object`, and the chest stands behind the edge.
const SHOULDER = Object.freeze([1.75, 2.35, .3]);
/** Where a person's mouth and nose are, seen from `object`. */
export const MOUTH = Object.freeze([0, 4.75, 2.1]);
export const NOSE = Object.freeze([0, 5.45, 2.35]);

/**
 * Channels: `open` (mouth), `joy` (happy closed eyes), `chew`, all 0..1; `look`, `nod`, `lean`
 * in radians. `hands` are two points [x, y, z] in the person's own space; the arms reach them.
 */
export function createPerson(THREE, parent, kit, { name, at: [x, z], yaw, skin, shirt, sleeve = shirt, hair, grown = false }) {
  const { mesh, round, box, matte } = kit, object = addGroup(THREE, parent, name, x, 0, z, yaw), body = addGroup(THREE, object, 'Person body'), skinny = matte(skin), cloth = matte(shirt), dark = matte(0x3a2830), hairy = matte(hair), white = matte(0xffffff);
  mesh(round, cloth, 0, -.4, 0, 2.15, 3.3, 1.45, body); mesh(new THREE.CylinderGeometry(.62, .75, 1, 10), skinny, 0, 3, .05, 1, 1, 1, body); mesh(new THREE.TorusGeometry(.8, .24, 6, 16).rotateX(Math.PI / 2 + .1), grown ? white : matte(0xffffff), 0, 2.65, .1, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(2.1, 2.5, 7, 12), grown ? white : matte(0x5a86c8), 0, -4.6, 0, 1, 1, .7, body);
  const head = addGroup(THREE, body, `${name} head`, 0, 3.4, .1); mesh(round, skinny, 0, 1.85, 0, 1.85, 1.8, 1.72, head); for (const s of [-1, 1]) { mesh(round, skinny, s * 1.82, 1.75, 0, .32, .42, .24, head); mesh(round, matte(0xff9c8c), s * 1.02, 1.25, 1.36, .36, .24, .16, head); } mesh(round, skinny, 0, 1.62, 1.75, .24, .22, .24, head);
  const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, head, 'Person eye', s * .68, 2.05, 1.5); mesh(round, dark, 0, 0, 0, .22, .3, .12, eye); mesh(round, white, -.07, .1, .1, .075, .09, .04, eye); const happy = addGroup(THREE, head, 'Happy eye', s * .68, 2, 1.6); mesh(new THREE.TorusGeometry(.24, .055, 5, 12, Math.PI), dark, 0, 0, 0, 1, 1, 1, happy); const brow = mesh(round, grown ? white : hairy, s * .68, 2.58, 1.48, .34, .08, .1, head); brow.rotation.z = -s * .12; return { eye, happy }; });
  const smile = addGroup(THREE, head, 'Smile', 0, 1.2, 1.62), mouth = addGroup(THREE, head, 'Open mouth', 0, 1.1, 1.52); mesh(new THREE.TorusGeometry(.42, .06, 5, 16, Math.PI).rotateZ(Math.PI), dark, 0, 0, 0, 1, .75, 1, smile); mesh(round, matte(0x9a3a44), 0, 0, 0, .42, .36, .16, mouth); mesh(round, matte(0xf07a84), 0, -.16, .08, .26, .13, .11, mouth); const cheek = addGroup(THREE, head, 'Full cheek', .85, 1.05, 1.15); mesh(round, skinny, 0, 0, 0, .5, .42, .4, cheek);
  if (grown) { // grandmother's grey bun, her straw hat and the rolled-up veil
    for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3.6 + Math.PI; mesh(round, hairy, Math.sin(a) * 1.62, 2.3 - .5 * Math.abs(Math.sin(a)), Math.cos(a) * 1.5, .6, .8, .55, head); } mesh(round, hairy, 0, 1.6, -1.9, .85, .8, .65, head); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.42, .05, 5, 20), matte(0xc88a3c), s * .68, 2, 1.68, 1, 1, 1, head); mesh(box, matte(0xc88a3c), 0, 2.05, 1.78, .5, .07, .06, head);
    mesh(new THREE.CylinderGeometry(3.1, 3.2, .16, 22), matte(0xf0cc78), 0, 3, -.1, 1, 1, .95, head); mesh(new THREE.CylinderGeometry(1.35, 1.75, 1.1, 16), matte(0xf4d68c), 0, 3.5, -.1, 1, 1, 1, head); mesh(new THREE.TorusGeometry(1.76, .16, 6, 20).rotateX(Math.PI / 2), matte(0xd86a8a), 0, 3.16, -.1, 1, 1, 1, head); mesh(new THREE.TorusGeometry(2.6, .2, 5, 24).rotateX(Math.PI / 2), matte(0xf4f8ff), 0, 3.14, -.1, 1, 1, .95, head);
  } else { // a head full of curls
    for (let i = 0; i < 26; i++) { const a = i * 2.39996, up = 1 - .82 * (i / 26), side = Math.sqrt(1 - up * up), px = Math.sin(a) * side, pz = Math.cos(a) * side; if (pz < .5 || up > .72) mesh(round, hairy, px * 1.72, 2.05 + up * 1.62, pz * 1.62 - .15, .66, .62, .66, head); }
    for (const s of [-1, 1]) mesh(box, matte(0x5a86c8), s * .95, .9, 1.22, .42, 2.4, .16, body).rotation.x = -.18; mesh(round, matte(0xffd23c), -.95, 1.9, 1.24, .16, .16, .1, body); mesh(round, matte(0xffd23c), .95, 1.9, 1.24, .16, .16, .1, body);
  }
  const ahead = new THREE.Vector3(0, 0, 1), way = new THREE.Vector3(), arms = [-1, 1].map(s => { const arm = addGroup(THREE, object, 'Person arm', s * SHOULDER[0], SHOULDER[1], SHOULDER[2]), hand = addGroup(THREE, object, 'Person hand'), bone = addGroup(THREE, arm, 'Sleeve'); mesh(new THREE.CylinderGeometry(.42, .66, 1, 9).rotateX(Math.PI / 2).translate(0, 0, .5), matte(sleeve), 0, 0, 0, 1, 1, 1, bone); mesh(round, matte(sleeve), 0, 0, 0, .7, .7, .7, arm); mesh(round, skinny, 0, 0, 0, .5, .42, .52, hand); mesh(round, skinny, -s * .38, .14, .14, .18, .18, .28, hand); return { arm, hand, bone, s }; });
  let time = 0;
  const REST = Object.freeze({ open: 0, joy: 0, chew: 0, look: 0, nod: 0, lean: 0 }), person = { object, head, ...REST, hands: [[-1.7, .42, 4], [1.7, .42, 4]],
    update(dt) {
      time += dt; body.rotation.set(person.lean, 0, 0); body.scale.y = 1 + .006 * Math.sin(time * 1.4); head.rotation.set(person.nod + .03 * Math.sin(time * .9), person.look, .04 * Math.sin(time * .6)); const happy = person.joy > .5, blink = smooth(1 - Math.abs((time % 4.4) - 4) / .13);
      for (const { eye, happy: curve } of eyes) { eye.visible = !happy; curve.visible = happy; eye.scale.y = 1 - .9 * blink; } mouth.visible = person.open > .03; smile.visible = !mouth.visible; mouth.scale.set(1, Math.max(.05, person.open), 1); smile.scale.set(1 - .25 * person.chew * Math.sin(time * 9) ** 2, 1, 1); const full = person.chew * (.75 + .25 * Math.sin(time * 9)); cheek.scale.setScalar(Math.max(.01, full)); cheek.visible = full > .02;
      arms.forEach(({ arm, hand, bone }, i) => { hand.position.set(...person.hands[i]); way.copy(hand.position).sub(arm.position); const long = way.length(); arm.quaternion.setFromUnitVectors(ahead, way.normalize()); bone.scale.z = Math.max(.1, long - .25); });
    },
    reset() { time = 0; Object.assign(person, REST); person.hands = [[-1.7, .42, 4], [1.7, .42, 4]]; person.update(0); } };
  person.reset();
  return person;
}
export const circle = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r];
