// The music video of one song: a scene whose whole picture follows from the song's second.
import * as THREE from '../../vendor/three.module.min.js';
import { createCreatures } from './creatures.js';
import { poseAt } from './dance.js';
import { createMagic } from './magic.js';
import { createKimci } from './model.js';
import { SPOTS, cameraAt, shotAt } from './shots.js';
import { createWorld, groundAt } from './world.js';

export function createFilm() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 120), stage = new THREE.Group(), world = createWorld(scene), kimci = createKimci();
  // The stage is the shot's space: she and what belongs to her dance move to a new spot with each cut.
  stage.name = 'stage';
  stage.add(kimci.object);
  scene.add(stage);
  const creatures = createCreatures(scene, groundAt), magic = createMagic(scene, stage, creatures);
  return {
    scene, camera,
    /** Shows second `t` on a screen of this shape; the order of calls never matters. */
    show(t, aspect, { calm = false } = {}) {
      const shot = shotAt(t), spot = SPOTS[shot.spot], pose = poseAt(t, { calm }), view = cameraAt(t, aspect, { calm });
      stage.position.set(spot[0], 0, spot[1]);
      stage.rotation.y = spot[2];
      kimci.update(pose);
      world.update(t, { calm, spot });
      creatures.update(t, { shot, calm });
      magic.update(t, { shot, pose, calm });
      camera.fov = view.fov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      camera.position.set(...view.position);
      camera.lookAt(...view.target);
    },
  };
}
