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

/** How long the light of a transition comes before a cut and goes after it, in seconds. */
const COMES = .3, GOES = .4;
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
    /** What lies over the picture at `t`: the light round a cut (`part` -1 to 1, the cut at 0), a veil at the start, a heart that closes at the end. */
    passage(t, aspect) {
      const shot = shotAt(t), next = SHOTS[SHOTS.indexOf(shot) + 1], before = next && !next.flows ? (t - next.at) / COMES : -1, after = shot.flows || shot.at <= FILM.from ? 1 : (t - shot.at) / GOES;
      const cut = before > -1 ? { part: before, way: next.way } : after < 1 ? { part: after, way: shot.way } : null;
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
