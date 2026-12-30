import { createMoviesFilm } from './movies-watch.js';
import { FAR } from '../../core/outside.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { thomasPose } from './camera.js';
import { createGlim } from './glim.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { STUDIO, createFilmCamera, createPeepBox, createStudio } from './studio.js';

// Scene 9, "Achoo! Pictures That Move": a sunny January day of 1894 at the Black Maria. The roof
// opens, Thomas's team turns the camera and Fred Ott sneezes; then the peep box shows him doing
// it and a dancer twirls. Every other tap on Thomas makes Fred sneeze again.
export const MOVIES_LAYOUT = Object.freeze({
  fred: Object.freeze({ x: 0, z: -1, yaw: 0 }),
  thomas: Object.freeze({ x: -1.6, z: .6, yaw: .8 }),
  camera: Object.freeze({ x: 1.25, z: 1.1, yaw: -2.6 }),
  batchelor: Object.freeze({ x: 2.3, z: .7, yaw: -1 }),
  peep: Object.freeze({ x: -3.1, z: 1.3, yaw: .5 }),
  dancer: Object.freeze({ x: 2.4, z: -1.4, yaw: -.35 }),
  glim: Object.freeze([-1, 3, -.6]),
});
const L = MOVIES_LAYOUT;
export const MOVIES_STEPS = Object.freeze({ open: [.6, 2.8], roll: [3, 10.6], sneeze: 5.6, show: [7.4, 12], dance: [8.4, 11.6], settle: 12.8 });
const S = MOVIES_STEPS;
export const moviesGround = (x, z) => (z < STUDIO.z + 1.8 && Math.abs(x) < 4.4 ? 9 : Math.abs(x) > 7.4 || z < -7 ? 9 : Math.max(0, ...[[L.thomas, 2.6], [L.fred, 2.6], [L.batchelor, 2.5], [L.camera, 2.3], [L.peep, 3], [L.dancer, 2.2]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0))));
export const MOVIES_POSE = thomasPose([0, 1.5, -.2], { orbitGround: moviesGround, turnLimit: .8 });
export const MOVIES_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.8, -3.8], angle: -.1, distance: 9, height: 1.2 }, // the black house, roof opening
    { t: 3, look: [.5, 1.6, .2], angle: -.22, distance: 5.2, height: 1.4 }, // the camera turns
    { t: 4.6, look: [0, 1.9, -.9], angle: .06, distance: 3.6, height: .5 }, // ah... ah...
    { t: 6.6, look: [0, 1.8, -.9], angle: -.06, distance: 3.9, height: .6 }, // choo!
    { t: 8, look: [-2.6, 1.9, 1], angle: .2, distance: 4.2, height: .8 }, // the moving picture
    { t: 9.8, look: [1.6, 1.4, -1], angle: -.14, distance: 4.6, height: 1 }, // the dancer
    { t: 11.6, look: [-.3, 1.7, -.4], angle: 0, distance: 6.6, height: 1.6 },
  ],
});
export const AGAIN = Object.freeze({ end: 4.8, sneeze: 2 });
export const AGAIN_CINEMATIC = Object.freeze({ duration: 5.4, fromPose: true, absolute: true,
  keys: [{ t: 1.4, look: [0, 1.9, -.9], angle: .1, distance: 3.8, height: .6 }, { t: 3.6, look: [-1.4, 1.8, .2], angle: -.12, distance: 6, height: 1.1 }] });

export function createMoviesScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'movies'), ...MOVIES_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x5aa8e0, fog: [42, 100], fogColor: 0xdff0fa, hemisphere: [0xfff6ee, 0x8aa070, 2.2], sun: { color: 0xfff0c8, intensity: 1.9, position: [5, 9, 7] } });
  const studio = createStudio(THREE, scene, kit, { sound });
  const film = createFilmCamera(THREE, scene, kit, { ...L.camera, sound }), peep = createPeepBox(THREE, scene, kit, { ...L.peep, sound });
  const person = (who, spot) => createPerson(THREE, scene, kit, who, { ...spot, sound });
  const thomas = person('inventor', L.thomas), fred = person('fred', L.fred), batchelor = person('batchelor', L.batchelor), dancer = person('dancer', L.dancer), family = [thomas, fred, batchelor, dancer];
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.2, tint });
  const achoo = () => sparkle(L.fred.x, 1.8, L.fred.z + .8, 0xbfe8ff, 24);

  let storyTime = 0, passed = () => false;
  const watchFilm = createMoviesFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const again = createActionClock(AGAIN.end, { onEnd: calm });
  const story = createStoryTap({ plan: AGAIN_CINEMATIC, ready: () => !watchFilm.playing && !again.active && !thomas.busy, playing: () => again.active, start: () => again.start(), react: () => thomas.onTap() });

  /** Where play starts: the roof open and the camera quiet. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    studio.open = 1; studio.turn = 0; film.roll = 0; peep.show = 0; glim.bright = 0; dancer.object.rotation.y = L.dancer.yaw;
  }
  /** Fred tips back, "ah...", then bends forward, "choo!". `n` runs from the start of the sneeze. */
  const sneeze = n => -.22 * hold(n, [-1.5, -.3], .35) + .7 * hold(n, [0, .6], .35);
  function opening(t) {
    studio.open = smooth(span(t, S.open)); studio.turn = -.28 * (1 - smooth(span(t, S.open)));
    film.roll = hold(t, S.roll, .5); peep.show = hold(t, S.show, .6);
    Object.assign(thomas.travel, { point: hold(t, [1, 2.4], .5), mix: hold(t, [3, 4.6], .5), think: hold(t, [4.9, 5.2], .6), cheer: hold(t, [6.9, 7.8], .8), clap: hold(t, [10.4, 12], .6) });
    Object.assign(fred.travel, { wave: hold(t, [1.6, 3], .5), lean: sneeze(t - S.sneeze), heart: hold(t, [7.4, 8.8], .6), clap: hold(t, [10, 11.8], .6) });
    Object.assign(batchelor.travel, { mix: film.roll, cheer: hold(t, [6.8, 8], .6) });
    dancer.travel.cheer = hold(t, S.dance, .7);
    dancer.object.rotation.y = L.dancer.yaw + Math.PI * 4 * smooth(span(t, S.dance));
    glim.bright = hold(t, [8, 11], .6);
    if (passed(S.open[0])) sound('crank');
    if (passed(S.roll[0])) sound('reel');
    if (passed(S.sneeze - .68)) sound('achoo');
    if (passed(S.sneeze + .15)) achoo();
    if (passed(6.9)) sound('giggle');
    if (passed(S.show[0])) { sound('reel'); sparkle(L.peep.x, 2.3, L.peep.z + .4, 0xffe07a); }
    if (passed(S.dance[0])) sound('chime');
  }
  /** Thomas asks for one more: Fred sneezes again and the peep box plays it. */
  function playing(n) {
    film.roll = hold(n, [.3, 3.4], .5); peep.show = hold(n, [2.6, 4.2], .5);
    Object.assign(thomas.travel, { point: hold(n, [.2, 1.1], .7), cheer: hold(n, [3.2, 3.8], .8) });
    fred.travel.lean = sneeze(n - AGAIN.sneeze); batchelor.travel.mix = film.roll; dancer.travel.clap = hold(n, [2.8, 4.2], .6); glim.bright = hold(n, [2.2, 3.8], .6);
    if (again.passed(.3)) sound('reel');
    if (again.passed(AGAIN.sneeze - .68)) sound('achoo');
    if (again.passed(AGAIN.sneeze + .15)) achoo();
    if (again.passed(3.3)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (watchFilm.playing) opening(t);
    else { const n = again.update(step); if (again.active) playing(n); }
    passed = () => false;
    for (const thing of [...family, studio, film, peep, glim, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ again, story, ...family, studio, film, peep, glim]) thing.reset();
    sparkles.clear(); calm(); update(0);
  }
  function reset() { watchFilm.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.movies, tapTargets: [
    { ...targetOf(thomas), cinematic: story.cinematic, onTap: story.onTap },
    ...[fred, batchelor, dancer, studio, film, peep, glim].map(targetOf),
  ].map(toTapTarget) }), { watch: watchFilm });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
