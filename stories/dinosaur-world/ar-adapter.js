// Reuse the original story dinosaur, without its habitat, herd or tap targets.
import { createSceneKit } from '../../core/scene-kit.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { batchDinosaurSurfaces } from './dinosaur-geometry.js';
import { createTriceratops } from './triceratops.js';
import { createStegosaurus } from './stegosaurus.js';
import { createVelociraptor } from './velociraptor.js';
import { createAnkylosaurus } from './ankylosaurus.js';
import { createParasaurolophus } from './parasaurolophus.js';

import { createDilophosaurus } from './dilophosaurus.js';
import { createBrachiosaurus } from './brachiosaurus.js';
import { createSpinosaurus } from './spinosaurus.js';
import { createTyrannosaurus } from './tyrannosaurus.js';
import { createArgentinosaurus } from './argentinosaurus.js';

export const AR_DINOSAUR_LENGTH = 1; // meters
export const AR_FIRST_ACTION = 3.5;
export const AR_ACTION_INTERVAL = 5.5;

function createDinosaurAR({ THREE }, name, createDinosaur) {
  const object = new THREE.Group();
  object.name = 'AR ' + name;
  const kit = createSceneKit(THREE, object, { flatShading: true });
  // Same geometry, palette and idle/action controller as the story.
  // AR is quiet; visual actions run automatically without a tap or audio cue.
  const dino = createDinosaur(THREE, object, kit, () => {}, { yaw: 0 });
  // Invisible story tap targets must not affect AR size or ground alignment.
  if (dino.hit) {
    dino.hit.removeFromParent();
    dino.hit.geometry.dispose();
    dino.hit.material.dispose();
  }
  // Hidden habitat-only food props must not inflate the visible AR model.
  dino.object.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3();
  dino.object.traverseVisible(node => {
    if (node.isMesh) bounds.expandByObject(node, true);
  });
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  dino.object.position.set(-center.x, -bounds.min.y, -center.z);
  const scale = AR_DINOSAUR_LENGTH / Math.max(size.x, size.z);
  object.scale.setScalar(scale);
  batchDinosaurSurfaces(THREE, dino.object);
  mergeRigidParts(THREE, dino.object);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  // A soft oval shadow under the whole body, a little wider than its narrow silhouette.
  createSoftShadow(THREE, object, { radius: [Math.min(size.x * .75, size.z * .5), size.z * .5], opacity: .6, y: .004 / scale });
  let untilAction = AR_FIRST_ACTION;
  return {
    object,
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) {
        dino.actions.tap(); // internal action trigger only, never a user tap
        untilAction += AR_ACTION_INTERVAL;
      }
      dino.update(dt);
    },
  };
}


export function createTriceratopsAR(context) {
  return createDinosaurAR(context, 'Triceratops', createTriceratops);
}
export function createStegosaurusAR(context) {
  return createDinosaurAR(context, 'Stegosaurus', createStegosaurus);
}

export function createVelociraptorAR(context) {
  return createDinosaurAR(context, 'Velociraptor', createVelociraptor);
}

export function createAnkylosaurusAR(context) {
  return createDinosaurAR(context, 'Ankylosaurus', createAnkylosaurus);
}
export function createParasaurolophusAR(context) {
  return createDinosaurAR(context, 'Parasaurolophus', createParasaurolophus);
}

export function createDilophosaurusAR(context) {
  return createDinosaurAR(context, 'Dilophosaurus', createDilophosaurus);
}

export function createBrachiosaurusAR(context) {
  return createDinosaurAR(context, 'Brachiosaurus', createBrachiosaurus);
}

export function createSpinosaurusAR(context) {
  return createDinosaurAR(context, 'Spinosaurus', createSpinosaurus);
}

export function createTyrannosaurusAR(context) {
  return createDinosaurAR(context, 'Tyrannosaurus', createTyrannosaurus);
}

export function createArgentinosaurusAR(context) {
  return createDinosaurAR(context, 'Argentinosaurus', createArgentinosaurus);
}
