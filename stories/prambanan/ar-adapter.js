// Prambanan in AR, opened from the last scene (The Complete Story): only the main temple
// and Rara's statue beside its steps, both standing still (user, 2026-12-23: no animation).
// The statue is larger than true scale next to the temple, so that her face can be seen.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createRaraStatue } from './statue.js';
import { createTemple } from './temple.js';

export const AR_TEMPLE_HEIGHT = 1; // meters, to the tip of the spire
export const AR_STATUE_HEIGHT = .45; // meters, with her pedestal and niche
const STATUE_SPOT = { x: .5, z: .3, yaw: -.2 };

/** Scales `model` so that it is `height` meters tall and stands on the surface. */
function fit(THREE, model, height) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true), scale = height / (box.max.y - box.min.y);
  model.scale.multiplyScalar(scale);
  model.position.y = -box.min.y * scale;
}

export function createPrambananAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR Prambanan';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const temple = addGroup(THREE, object, 'AR main temple');
  createTemple(THREE, temple, kit, 0, 0, 1, { stairScale: 1.21, carved: true });
  const statue = addGroup(THREE, object, 'AR statue of Rara');
  createRaraStatue(THREE, statue, kit, { x: 0, z: 0, yaw: 0 });
  // The invisible story tap targets must not affect the AR size.
  const hidden = [];
  object.traverse(node => { if (node.isMesh && node.material.visible === false) hidden.push(node); });
  for (const node of hidden) { node.removeFromParent(); node.geometry.dispose(); node.material.dispose(); }
  fit(THREE, temple, AR_TEMPLE_HEIGHT);
  fit(THREE, statue, AR_STATUE_HEIGHT);
  statue.position.x = STATUE_SPOT.x;
  statue.position.z = STATUE_SPOT.z;
  statue.rotation.y = STATUE_SPOT.yaw;
  mergeRigidParts(THREE, object);
  createSoftShadow(THREE, object, { radius: [.62, .66], opacity: .6, z: .05, name: 'AR temple shadow' });
  createSoftShadow(THREE, object, { radius: .2, opacity: .6, x: STATUE_SPOT.x, y: .005, z: STATUE_SPOT.z, name: 'AR statue shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  // Turned a little, so that the statue's side comes toward the viewer. Nothing moves.
  return { object, yaw: -Math.PI / 12, update() {} };
}
