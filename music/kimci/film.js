// The music video of one song: a scene whose whole picture follows from the song's second.
import * as THREE from '../../vendor/three.module.min.js';
import { createCreatures } from './creatures.js';
import { poseAt } from './dance.js';
import { createMagic } from './magic.js';
import { createKimci } from './model.js';
import { SHOTS, SPOTS, cameraAt, shotAt } from './shots.js';
import { smooth } from '../../core/story-timeline.js';
import { FILM } from './song.js';
import { createWorld, groundAt } from './world.js';

/** How long one shot fades into the next, in seconds. */
const FADE = .5;
export function createFilm() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 120), stage = new THREE.Group(), world = createWorld(scene), kimci = createKimci();
  // The stage is the shot's space: she and what belongs to her dance move to a new spot with each cut.
  stage.name = 'stage';
  stage.add(kimci.object);
  scene.add(stage);
  const creatures = createCreatures(scene, groundAt), magic = createMagic(scene, stage, creatures);
  return {
    scene, camera,
    /** Seconds that together show everything once, for drawing them before the film starts. */
    rehearsal: SHOTS.flatMap(shot => [.02, .5, .9].map(u => shot.at + (shot.end - shot.at) * u)),
    /** What lies over the picture at `t`: the shot before, while it fades out (`part` 0 to 1), a veil at the start, a heart that closes at the end. */
    passage(t, aspect) {
      const shot = shotAt(t), part = (t - shot.at) / FADE, cut = !shot.flows && shot !== SHOTS[0] && part < 1 ? { from: SHOTS[SHOTS.indexOf(shot) - 1], part: smooth(part) } : null;
      const end = Math.min(.36, aspect * .46), closing = smooth((t - FILM.to + 2.6) / 2.3), start = t < 0;
      return { cut, veil: 1 - smooth((t - FILM.from) / .7), color: start ? [.5, .66, .63] : [.2, .15, .33], heart: closing > 0 ? 2.4 * (end / 2.4) ** closing : 9 };
    },
    /** Shows second `t` on a screen of this shape; the order of calls never matters. `shot` is another shot than the one of `t`: one that fades out. */
    show(t, aspect, { calm = false, shot = shotAt(t) } = {}) {
      const of = Math.max(shot.at, Math.min(shot.end - .001, t)), spot = SPOTS[shot.spot], pose = poseAt(t, { calm, of }), view = cameraAt(t, aspect, { calm, shot });
      stage.position.set(spot[0], 0, spot[1]);
      stage.rotation.y = spot[2];
      kimci.update(pose);
      world.update(t, { calm, spot });
      creatures.update(t, { shot, of, calm });
      magic.update(t, { shot, of, pose, calm });
      camera.fov = view.fov;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      camera.position.set(...view.position);
      camera.lookAt(...view.target);
    },
  };
}
