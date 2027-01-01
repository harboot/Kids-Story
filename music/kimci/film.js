// The music video of one song: a scene whose whole picture follows from the song's second.
import * as THREE from '../../vendor/three.module.min.js';
import { cameraAt } from './camera.js';
import { poseAt } from './dance.js';
import { createKimci } from './model.js';
import { createWorld } from './world.js';

export function createFilm() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 120), world = createWorld(scene), kimci = createKimci();
  scene.add(kimci.object);
  return {
    scene, camera,
    /** Shows second `t` on a screen of this shape; the order of calls never matters. */
    show(t, aspect, { calm = false } = {}) {
      const pose = poseAt(t, { calm }), view = cameraAt(t, aspect, { calm });
      kimci.update(pose);
      world.update(t, { calm, x: pose.x });
      camera.fov = view.fov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      camera.position.set(...view.position);
      camera.lookAt(...view.target);
    },
  };
}
