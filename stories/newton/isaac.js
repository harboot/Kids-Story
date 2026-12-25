import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createReaction, lambert } from './props.js';

const ROLL = .8, PILLOW = .3;
/** The baby is drawn this much smaller than the parts below say (user, 2026-12-26: not a giant). */
export const BABY_SIZE = .58;

/**
 * Baby Isaac in his wooden cradle: swaddled, his head on a pillow at the -x end, lying a
 * little on his side toward the reader. A scene sets `open` (eyes), `wave` (both little hands), `yawn`
 * and `rock` (0..1); a tap giggles and wiggles.
 */
export function createCradle(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit;
  const object = addGroup(THREE, scene, 'Baby Isaac', x, 0, z, yaw), rocker = addGroup(THREE, object, 'Cradle', 0, 0, 0);
  const wood = matte(0x9a6438), dark = matte(0x6e4426), linen = matte(0xfdf6e8), wool = matte(0xd9695a), band = matte(0xf2c14e);
  const skin = lambert(THREE, 0xf6c7a8), blush = matte(0xf19a94), black = matte(0x33242a), lip = matte(0xc86a6a);
  // Two curved runners and the box on them, low at the front so that the baby shows.
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(1.5, .07, 6, 24, 1.1).rotateZ(-Math.PI / 2 - .55), dark, s * .82, 1.58, 0, 1, 1, 1, rocker).rotation.y = Math.PI / 2;
  mesh(box, wood, 0, .34, 0, 2.1, .14, 1.1, rocker);
  mesh(box, wood, 0, .56, -.55, 2.15, .5, .1, rocker); mesh(box, wood, 0, .5, .55, 2.15, .34, .1, rocker);
  mesh(box, wood, -1.08, .68, 0, .1, .76, 1.2, rocker); mesh(box, wood, 1.08, .58, 0, .1, .54, 1.2, rocker);
  for (const s of [-1, 1]) for (const [px, h] of [[-1.08, 1.08], [1.08, .88]]) mesh(round, dark, px, h, s * .58, .1, .1, .1, rocker);
  // The hood over the head end.
  mesh(new THREE.CylinderGeometry(.62, .62, .55, 14, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), lambert(THREE, 0x9a6438, { side: THREE.DoubleSide }), -.82, 1.04, 0, 1, .95, 1, rocker);
  mesh(box, linen, 0, .48, 0, 2, .16, 1, rocker);
  // Pillow, body and head shrink together about a point on the mattress.
  const pivot = new THREE.Vector3(-.16, .56, 0), small = addGroup(THREE, rocker, 'Tiny baby', pivot.x, pivot.y, pivot.z), tiny = addGroup(THREE, small, 'Tiny baby parts', -pivot.x, -pivot.y, -pivot.z);
  small.scale.setScalar(BABY_SIZE);
  mesh(round, linen, -.66, .64, -.05, .42, .18, .42, tiny);
  // Swaddled body with a red blanket and a yellow band.
  const bundle = addGroup(THREE, tiny, 'Swaddled baby', .2, .7, 0); bundle.rotation.x = ROLL;
  mesh(round, linen, -.18, 0, 0, .42, .22, .3, bundle); mesh(round, wool, .2, -.02, 0, .62, .23, .36, bundle); mesh(new THREE.TorusGeometry(.245, .04, 6, 18).rotateY(Math.PI / 2), band, .12, -.02, 0, 1, 1, 1.45, bundle);
  // The crown points to the head end (-x), a little raised by the pillow; the face looks the
  // same way as the chest. `head` turns about its own neck axis.
  const crown = new THREE.Vector3(-Math.cos(PILLOW), Math.sin(PILLOW), 0), front = new THREE.Vector3(0, Math.cos(ROLL), Math.sin(ROLL));
  front.addScaledVector(crown, -front.dot(crown)).normalize();
  const neck = addGroup(THREE, tiny, 'Baby neck', -.5, .9, .08), head = addGroup(THREE, neck, 'Baby head');
  neck.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(crown, front), crown, front));
  mesh(round, skin, 0, 0, 0, .3, .29, .27, head);
  mesh(round, linen, 0, .09, -.07, .33, .28, .27, head); mesh(new THREE.TorusGeometry(.25, .03, 6, 22, Math.PI * 1.25).rotateZ(-.4), linen, 0, .02, .13, 1, 1.05, 1, head);
  mesh(round, matte(0xb0713c), .03, .235, .16, .07, .05, .05, head);
  mesh(round, skin, 0, -.04, .27, .045, .038, .04, head);
  const eyes = [-1, 1].map(s => {
    mesh(round, blush, s * .17, -.08, .2, .065, .045, .03, head);
    const eye = addGroup(THREE, head, 'Baby eye', s * .1, .025, .258);
    mesh(round, black, 0, 0, 0, .036, .05, .022, eye); mesh(round, linen, .012, .018, .018, .011, .013, .006, eye);
    return eye;
  });
  const mouth = addGroup(THREE, head, 'Baby mouth', 0, -.125, .245);
  mesh(round, lip, 0, 0, 0, .05, .022, .016, mouth);
  const hands = [-1, 1].map(s => { const arm = addGroup(THREE, bundle, 'Baby arm', -.3, .08, s * .22); mesh(round, linen, 0, .06, 0, .09, .14, .09, arm); mesh(round, skin, 0, .22, .01, .08, .085, .07, arm); return { arm, s }; });
  const hit = createHitBox(THREE, object, { y: .9, radius: 1.05, name: 'Baby Isaac hit area' });
  const react = createReaction(() => sound('giggle'));
  let time = 0, beat = 0, open = 0, wave = 0, yawn = 0, rock = 0;
  const cradle = {
    id: 'isaac', object, hit, head, open: 0, wave: 0, yawn: 0, rock: 0, onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; beat += step * 6;
      open = approach(open, Math.max(cradle.open, tapped), 3 * step); wave = approach(wave, Math.max(cradle.wave, tapped), 2 * step);
      yawn = approach(yawn, cradle.yawn, 2 * step); rock = approach(rock, cradle.rock, 1.5 * step);
      rocker.rotation.x = .012 * Math.sin(time * 1.6) + .08 * Math.max(rock, .5 * tapped) * Math.sin(beat * .5);
      for (const eye of eyes) eye.scale.y = Math.max(.12, open * (1 - .85 * yawn));
      mouth.scale.set(1 - .35 * yawn + .35 * tapped, 1 + 2.6 * yawn + .9 * tapped, 1);
      for (const { arm, s } of hands) { arm.rotation.z = -.3 + .45 * wave * Math.sin(beat * 1.1 + s); arm.rotation.x = s * (-1.05 + 1.1 * wave); }
      head.rotation.y = .2 * wave * Math.sin(beat * .5) + .05 * Math.sin(time * .9);
      bundle.scale.y = 1 + .025 * Math.sin(time * 2);
    },
    reset() { react.reset(); time = beat = open = wave = yawn = rock = 0; cradle.open = cradle.wave = cradle.yawn = cradle.rock = 0; cradle.update(0); },
  };
  /** How clearly the baby shows in his cradle (1) or not at all (0); for after the parts are merged. */
  let own = null;
  cradle.fade = k => {
    if (!own) {
      const copies = new Map(); own = [];
      small.traverse(part => {
        if (!part.isMesh) return;
        if (!copies.has(part.material)) { const copy = part.material.clone(); copy.transparent = true; copies.set(part.material, copy); own.push(copy); }
        part.material = copies.get(part.material);
      });
    }
    small.visible = k > .001;
    for (const material of own) material.opacity = k;
  };
  cradle.update(0);
  return cradle;
}
