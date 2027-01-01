// The music video of one song: a scene whose whole picture follows from the song's second.
import * as THREE from '../../vendor/three.module.min.js';
import { createCreatures } from './creatures.js';
import { poseAt } from './dance.js';
import { createMagic } from './magic.js';
import { createKimci } from './model.js';
import { SPOTS, cameraAt, shotAt } from './shots.js';
import { smooth } from '../../core/story-timeline.js';
import { FILM } from './song.js';
import { createWorld, groundAt } from './world.js';

/** How long a camera transition takes, in seconds. */
const CHANGE = .6;
export function createFilm() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 120), stage = new THREE.Group(), world = createWorld(scene), kimci = createKimci();
  // The stage is the shot's space: she and what belongs to her dance move to a new spot with each cut.
  stage.name = 'stage';
  stage.add(kimci.object);
  scene.add(stage);
  const creatures = createCreatures(scene, groundAt), magic = createMagic(scene, stage, creatures);
  return {
    scene, camera,
    /** What lies over the picture at `t`: a cut from the shot before (`part` 0 to 1), a veil at the start, a heart that closes at the end. */
    passage(t, aspect) {
      const shot = shotAt(t), part = (t - shot.at) / CHANGE, cut = !shot.flows && shot.at > FILM.from && part < 1 ? { at: shot.at, part: smooth(part), way: shot.way } : null;
      const end = Math.min(.36, aspect * .46), closing = smooth((t - FILM.to + 2.6) / 2.3), start = t < 0;
      return { cut, veil: 1 - smooth((t - FILM.from) / 1.2), color: start ? [1, .96, .86] : [.2, .15, .33], heart: closing > 0 ? 2.4 * (end / 2.4) ** closing : 9 };
    },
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
