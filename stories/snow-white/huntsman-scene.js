import { createPart, playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createButterflies, createFawn, createRabbit, createSongbird } from './animals.js';
import { createStorySound } from './audio.js';
import { createSnowWhite } from './characters.js';
import { createForestLog, createSnowForest, forestGround } from './forest.js';
import { createHuntsman } from './huntsman.js';
import { FOREST_FILM as F, FOREST_STEPS as S, createHuntsmanFilm } from './huntsman-watch.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createWonders } from './wonders.js';

// Scene 3, "The Huntsman". A tap on the huntsman: he points out the safe path and she thanks him.
// Taps on Snow White take turns: a curtsy to the huntsman, or the fawn comes to be stroked.
export { forestGround };
export const FOREST_POSE = { position: [.85, 2.65, 6.35], target: [0, 1.1, .2] };
const HOME = Object.freeze({ hero: Object.freeze({ x: 1.25, z: 1.6, yaw: .2 }), guide: Object.freeze({ x: -1.3, z: -.65, yaw: .75 }), fawn: Object.freeze({ x: 3.3, z: .7, yaw: -1.1 }) });
const view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const FOREST_WONDERS = Object.freeze({
  path: view(6.4, { t: 1.4, look: [-1.1, 1.4, -.5], angle: .35, distance: 4, height: .7 }, { t: 4.4, look: [-.1, 1.35, .5], angle: .2, distance: 5, height: .9 }),
  fawn: view(8.6, { t: 1.8, look: [1.7, 1.2, 1.5], angle: -.1, distance: 4.3, height: .8 }, { t: 6, look: [1.7, 1.15, 1.6], angle: .15, distance: 3.9, height: .7 }),
});
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: FOREST_POSE, ...more });
export const FOREST_CLOSE_UPS = Object.freeze({ 'woodland-rabbit': near([2.85, .6, -.9], .2, 3.3, .9), 'woodland-songbird': near([-2.9, 1.3, -2], -.1, 3.3, .6), fawn: near([3.3, .95, .7], .1, 3.6, .8), 'forest-log': near([-3.8, .7, 1.1], -.3, 3.4, 1) });

export function createHuntsmanScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xc2d8d2, fog: [20, 88], fogColor: 0xc6dacb, hemisphere: [0xf4f4e0, 0x72865e, 1.95], sun: { color: 0xffe4b3, intensity: 2.2, position: [7, 12, 5] } });
  createSnowForest(THREE, scene, kit, { beams: true });
  const sound = createStorySound(audio), hero = createSnowWhite(THREE, scene, cast, { ...HOME.hero, cloak: true, sound }), guide = createHuntsman(THREE, scene, cast, { ...HOME.guide, sound }), fawn = createFawn(THREE, scene, cast, { ...HOME.fawn, sound });
  const rabbit = createRabbit(THREE, scene, cast, { id: 'woodland-rabbit', x: 2.85, z: -.95, yaw: -.65, color: 0xa58a72, sound }), bird = createSongbird(THREE, scene, cast, { id: 'woodland-songbird', x: -2.85, z: -2.25, yaw: .25, color: 0x5f9fb0, sound }), log = createForestLog(THREE, scene, kit, sound);
  const butterflies = createButterflies(THREE, scene, [[4.2, 1.1, 3.4], [-4.4, 1.2, 3.2], [-3.2, 1.3, -3.6]], { name: 'Forest butterflies' }), things = [hero, guide, fawn, rabbit, bird, log, butterflies];
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'huntsman'), renderScene: scene, ...FOREST_POSE, orbitGround: forestGround, lookUpLimit: 55 });
  mergeColoredParts(THREE, scene);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, 0], half: 9, intensity: .5, keep: node => !/grass|petals|stems|centers|Clouds|hills|butterflies|Sunbeam/i.test(node.name) });
  const closeUps = createCloseUps(), ready = () => !film.playing && !closeUps.active && !reducedMotion(), calm = () => { resetTravel(hero.travel); resetTravel(guide.travel); fawn.go(HOME.fawn); fawn.nuzzle = 0; };
  const fawnAt = { x: 2.35, z: 1.75, yaw: -1.5 };
  const path = createWonders([{ duration: 6.2, plan: FOREST_WONDERS.path, start() { sound('guide'); }, end: calm, act(t, passed) {
    Object.assign(guide.travel, { weight: 1, ...HOME.guide, point: hold(t, [.3, 3.2], .75), talk: hold(t, [.5, 2.6], .3), bow: hold(t, [3.8, 5.2], .7), joy: 1 });
    Object.assign(hero.travel, { weight: 1, ...HOME.hero, yaw: HOME.hero.yaw - 1.9 * hold(t, [.6, 5.2], .9), curtsy: hold(t, [3, 4.4], .7), relief: hold(t, [1.6, 5.2], .7) }); if (passed(3)) sound('relief');
  } }], { ready: () => ready() && !gentle.active, react: () => guide.onTap(), block: closeUps.block });
  const gentle = createWonders([{ duration: 8.4, plan: FOREST_WONDERS.fawn, start() { sound('hello'); fawn.go(fawnAt); }, end: calm, act(t, passed) {
    Object.assign(hero.travel, { weight: 1, ...HOME.hero, yaw: HOME.hero.yaw + 1.3 * hold(t, [.3, 7.4], .9), offer: hold(t, [2, 6.4], .9), lean: .6 * hold(t, [2, 6.4], .9), joy: 1 }); fawn.nuzzle = hold(t, [2.4, 6], .8);
    if (passed(2.6) || passed(4.6)) sound('fawn'); if (passed(6.6)) fawn.go(HOME.fawn);
  } }], { ready: () => ready() && !path.active && !hero.busy, react: () => hero.onTap(), block: closeUps.block });

  const lead = createPart([{ at: 0, x: -1.75, z: -9.4, yaw: .15 }, { at: S.walk[0], to: S.walk[1], x: -1.5, z: -5, yaw: .1 }, { at: F.deep, x: -1.45, z: -4.6, yaw: .1 }, { at: S.deep[0] + .01, to: S.deep[1], x: -1.05, z: .05, yaw: 0 }, { at: S.turn, yaw: 1.5 }, { at: F.thanks + 5.6, yaw: 1 }]);
  const follow = createPart([{ at: 0, x: -.55, z: -10.2, yaw: .15 }, { at: S.walk[0], to: S.walk[1], x: -.35, z: -5.8, yaw: .1 }, { at: F.deep, x: -.35, z: -5.4, yaw: .1 }, { at: S.deep[0] + .01, to: S.deep[1], x: .4, z: .15, yaw: 0 }, { at: F.where + .1, yaw: -1.35 }, { at: S.point[0] + .8, yaw: -.4 }, { at: F.thanks + .2, yaw: -1.35 }, { at: S.run[0], to: S.run[1], x: 2.05, z: 6.2, yaw: .35, via: [[1.1, 1.8]] }, { at: S.join[0] + .45, to: S.join[1], x: 3.75, z: 10.2, yaw: .4 }], { turn: 3 });
  const CUES = [[.3, () => sound('steps')], [3, () => sound('steps')], [F.deep + .4, () => sound('steps')], [F.deep + 2.5, () => bird.onTap()], [S.ask[0], () => sound('hello')], [S.sigh[0], () => sound('guide')], [S.tell[0], () => sound('guide')], [S.tell[0] + 2.4, () => sound('guide')], [S.fear[0] + 1, () => sound('forest')], [S.kneel[0] + 1, () => sound('guide')], [S.point[0], () => sound('guide')], [S.curtsy[0], () => sound('relief')], [S.wave[0], () => sound('hello')],
    [S.run[0], () => sound('steps')], [S.run[0] + 1.4, () => rabbit.onTap()], [S.run[0] + 2.6, () => sound('steps')], [F.fawn + .6, () => sound('fawn')], [F.fawn + 3, () => bird.onTap()], [F.fawn + 3.8, () => sound('fawn')]];
  let clock = 0;
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t; const during = (a, b, edge = .8) => between(t, a, b, edge), he = lead.move(t, dt), she = follow.move(t, dt);
    Object.assign(guide.travel, { weight: 1, ...he, look: .5 * during(1.5, F.deep - 1, 1) + .4 * during(F.deep + 2, F.where - .6, 1), shake: .5 * during(F.still + 2.6, F.truth - .2, .6), sad: during(F.still + .6, F.path, 1), talk: Math.max(during(...S.tell, .3), during(S.kneel[0] + 1.4, S.kneel[1] - .8, .3), during(S.point[0], S.point[1] - 1.4, .3)), heart: during(S.tell[0] + .4, F.fear, .9) + during(S.kneel[0] + 1, S.kneel[1], .9), kneel: hold(t, S.kneel, 1.1), point: hold(t, S.point, .9), bow: hold(t, S.bow, .9), joy: during(F.thanks, F.end + 1), wave: hold(t, S.farewell, .8) });
    Object.assign(hero.travel, { weight: 1, ...she, look: -.35 * during(2, F.deep - .6, 1), talk: Math.max(during(...S.ask, .3), during(S.curtsy[0], S.curtsy[1], .3)), fear: .75 * hold(t, S.fear, 1), wow: during(S.tell[0] + 1.2, S.fear[0] + .6, .5), sad: hold(t, S.sad, .8), relief: during(F.heart + 3.4, F.thanks + 1, 1), curtsy: hold(t, S.curtsy, .8), joy: during(F.thanks, F.end + 1), wave: hold(t, S.wave, .8), offer: 0 });
    // The fawn waits by the path and walks on beside her.
    if (t < F.fawn - .2) fawn.go({ x: 4.1, z: 6.6, yaw: -1.4 }); else { fawn.speed = .62; fawn.go({ x: 4.85, z: 9.9, yaw: .4 }); }
    if (passed(F.fawn)) fawn.place({ x: 3.2, z: 6.1, yaw: .4 }); fawn.graze = during(F.run - 2, F.run + 3.4, 1);
    playCues(CUES, passed);
  }
  function restore() { closeUps.reset(); path.reset(); gentle.reset(); clock = 0; lead.reset(); follow.reset(); things.forEach(one => one.reset()); shadows.reset(); }
  const film = createHuntsmanFilm({ act, reset: restore, start() { restore(); fawn.place({ x: 4.1, z: 6.6, yaw: -1.4 }); } });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, FOREST_CLOSE_UPS, () => film.playing || path.active || gentle.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, reset, tapTargets: [{ ...hero, ...gentle.target }, { ...guide, ...path.target }, ...[fawn, rabbit, bird, log].map(closer)].map(toTapTarget),
    update(dt) { closeUps.update(dt); path.update(dt); gentle.update(dt); things.forEach(one => one.update(dt)); shadows.update(dt); } }), { watch: film });
}
