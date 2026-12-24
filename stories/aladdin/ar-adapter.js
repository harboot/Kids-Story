// The Genie of the Lamp in AR, opened from the reading page (The Complete Story): the old
// lamp stands on the real floor and shakes, the genie rises out of it, bows, waves, laughs,
// blows a star, a fish and a heart of smoke, and slips back into his lamp. Silent and
// automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { createSmokePictures } from './smoke.js';

export const AR_GENIE_HEIGHT = 1.1; // meters, from the floor to the top of his hat
export const AR_GENIE_CYCLE = 33; // seconds until the program starts again
// The program: from-to in seconds.
export const AR_GENIE_STEPS = Object.freeze({
  shake: [.8, 3], grow: [2.6, 5], cheer: [4.6, 6.4], bow: [7.2, 9], wave: [9.8, 12.2], laugh: [13, 15],
  blow: [16, 18.6], picture: [16.6, 18.4], fish: [19.4, 20.6], heart: [21.8, 23], gone: [24.4, 25.4],
  proud: [22.8, 24.6], bye: [26, 28.4], back: [29, 31.4],
});
const S = AR_GENIE_STEPS;
// Story units (one is about 26 cm): the lamp, the genie over it, and the smoke pictures beside his head.
const LAMP = { x: -.3, yaw: -.35 }, HIPS = [0, 1.6, 0], PICTURE = [1.75, 3.35, .75];
const SPOUT = [LAMP.x + .56 * Math.cos(LAMP.yaw), .4, -.56 * Math.sin(LAMP.yaw)];

export function createGenieAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Genie of the Lamp';
  const kit = createSceneKit(THREE, object, { flatShading: true }), lamp = createLamp(THREE, object, kit), genie = createGenie(THREE, object, kit);
  lamp.position.x = LAMP.x;
  // The invisible story tap target must not affect the AR size.
  genie.hit.removeFromParent();
  genie.hit.geometry.dispose();
  genie.hit.material.dispose();
  Object.assign(genie, { hips: HIPS, spout: SPOUT });
  const pictures = createSmokePictures(THREE, object), sparkles = createSparkles(THREE, object, { count: 60, name: 'AR lamp sparkles', fog: false });
  const mouth = new THREE.Vector3(), spout = new THREE.Vector3(...SPOUT), heart = new THREE.Vector3(...PICTURE);
  let clock = 0, shadow = null;

  function update(dt) {
    const before = clock, calm = reducedMotion(), P = genie.pose;
    clock = (clock + dt) % AR_GENIE_CYCLE;
    const passed = at => before < at && clock >= at, part = step => smooth(span(clock, step));
    // With reduced motion he is out of his lamp all the time, and the lamp stands still.
    genie.grow = calm ? 1 : part(S.grow) * (1 - part(S.back));
    genie.smoke = genie.grow;
    P.cheer = Math.max(hold(clock, S.cheer, .6), hold(clock, S.proud, .6));
    P.bow = hold(clock, S.bow, .6);
    P.wave = Math.max(hold(clock, S.wave, .6), hold(clock, S.bye, .6));
    P.laugh = hold(clock, S.laugh, .6);
    P.blow = hold(clock, S.blow, .6);
    genie.update(dt);

    // The lamp rocks on its foot: lifted a little, so its edge stays on the floor.
    const rock = calm ? 0 : .11 * hold(clock, S.shake, .7) * Math.sin(clock * 17);
    lamp.rotation.set(0, LAMP.yaw, rock);
    lamp.position.y = .17 * Math.abs(rock);
    shadow?.setHeight(1 - genie.grow); // a small shadow for the lamp, a wide one for both

    object.worldToLocal(mouth.fromArray(genie.mouth));
    pictures.show(part(S.picture) * (1 - part(S.gone)), part(S.fish) + part(S.heart), clock, mouth.toArray(), PICTURE);
    if (!calm && passed(S.grow[0] + .1)) sparkles.emit(spout, { amount: 22, sphere: 1.3, size: .1, life: 1.1, tint: 0xffe07a });
    if (passed(S.heart[1])) sparkles.emit(heart, { amount: 16, sphere: 1.1, size: .09, life: 1, tint: 0xff9ad0 });
    if (!calm && passed(S.back[1] - .3)) sparkles.emit(spout, { amount: 14, sphere: .9, size: .09, life: 1, tint: 0xc490f4 });
    sparkles.update(dt);
  }

  mergeRigidParts(THREE, object);
  // His size is taken with the genie out of the lamp, which stands on the floor.
  genie.update(0);
  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(genie.object, true), scale = AR_GENIE_HEIGHT / bounds.max.y;
  object.scale.setScalar(scale);
  shadow = createSoftShadow(THREE, object, { radius: 1.15, opacity: .55, y: .004 / scale });
  update(0);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: Math.PI / 12, update };
}
