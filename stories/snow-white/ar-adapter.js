import { createSceneKit } from '../../core/scene-kit.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hold } from '../../core/story-timeline.js';
import { createSnowWhite } from './characters.js';
import { DWARFS, createDwarf } from './dwarfs.js';
import { createStorySound } from './audio.js';

export const AR_SCALE = .23;
export const AR_CYCLE = 18;
// Staggered rows facing the viewer; the taller princess can be seen above
// the front row. The group is about 1.2 m across, not a miniature landscape.
export const AR_SPOTS = Object.freeze([
  { x: 0, z: -.84, yaw: 0 },
  { x: -2.18, z: -.52, yaw: .15 },
  { x: -1.50, z: .78, yaw: .10 },
  { x: -.96, z: -.65, yaw: .08 },
  { x: 0, z: .88, yaw: 0 },
  { x: .96, z: -.65, yaw: -.08 },
  { x: 1.50, z: .78, yaw: -.10 },
  { x: 2.18, z: -.52, yaw: -.15 },
].map(Object.freeze));

export function createSnowWhiteAR({ THREE, reducedMotion = () => false, audio }) {
  const object = new THREE.Group();
  object.name = 'AR Snow White and the Seven Dwarfs';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const sound = createStorySound(audio);
  const cast = [
    createSnowWhite(THREE, object, kit, { ...AR_SPOTS[0], sound }),
    ...DWARFS.map((spec, i) => createDwarf(THREE, object, kit, spec, { ...AR_SPOTS[i + 1], celebrating: true, sound })),
  ];
  // Keep individual invisible hit spheres so taps reach the nearest character.
  // They are not rendered or used to compute the floor contact.
  mergeColoredParts(THREE, object);
  const floors = cast.map(actor => {
    actor.update(0);
    actor.object.updateWorldMatrix(true, true);
    const bounds = new THREE.Box3();
    actor.object.traverseVisible(node => {
      if (node.isMesh && node !== actor.hit && node.material.visible !== false) bounds.expandByObject(node, true);
    });
    return -bounds.min.y;
  });
  object.scale.setScalar(AR_SCALE);
  const shadows = cast.map((actor, i) => createSoftShadow(THREE, object, {
    radius: i === 0 ? [.57, .45] : [.40, .32], opacity: .55,
    x: AR_SPOTS[i].x, z: AR_SPOTS[i].z, y: .004 / AR_SCALE,
    name: 'AR ' + actor.id + ' shadow',
  }));
  const hits = cast.map(actor => actor.hit), owners = new Map(cast.map(actor => [actor.hit, actor]));
  let clock = 0;
  function update(dt) {
    const calm = reducedMotion();
    if (!calm) clock = (clock + dt) % AR_CYCLE;
    const allDance = calm ? 0 : hold(clock, [11.9, 15.4], .8);
    cast.forEach((actor, i) => {
      const spot = AR_SPOTS[i], waveStart = .6 + (i % 4) * 1.3 + (i >= 4 ? .48 : 0);
      const wave = calm ? 0 : .79 * hold(clock, [waveStart, waveStart + 1.45], .75);
      const solo = calm ? 0 : .55 * hold(clock, [6.9 + (i % 3) * .95, 8.4 + (i % 3) * .95], .7);
      const dance = Math.max(solo, (.72 + (i % 3) * .075) * allDance);
      Object.assign(actor.travel, {
        weight: 1, ...spot, wave, dance,
        ...(i === 0 ? { bow: calm ? 0 : .7 * hold(clock, [9.6, 10.5], .7) } : {}),
      });
      actor.update(dt);
      actor.object.position.y += floors[i];
      shadows[i].mesh.rotation.y = actor.object.rotation.y;
      shadows[i].setHeight(Math.max(0, actor.object.position.y - floors[i]) / .18);
    });
  }
  function tap(raycaster) {
    object.updateWorldMatrix(true, true);
    const nearest = raycaster.intersectObjects(hits, false)[0];
    if (!nearest) return false;
    owners.get(nearest.object).onTap();
    return true;
  }
  object.traverse(node => {
    if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; }
  });
  update(0);
  return { object, yaw: 0, update, tap };
}
