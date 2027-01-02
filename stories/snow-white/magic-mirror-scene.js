import { createPart, playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createRaven } from './animals.js';
import { createStorySound } from './audio.js';
import { MIRROR_FILM as F, MIRROR_STEPS as S, createMagicMirrorFilm } from './magic-mirror-watch.js';
import { metadata } from './metadata.js';
import { createMagicMirror, createMirrorRoom } from './mirror-room.js';
import { GARDEN_MUSIC } from './music.js';
import { createQueen } from './queen.js';
import { createWonders } from './wonders.js';

// Scene 2, "The Magic Mirror". Taps on the mirror take turns: it shows Snow White to the Queen,
// or the spirit of the mirror speaks and the Queen answers.
export const MIRROR_POSE = { position: [0, 2.85, 4.8], target: [-.15, 1.65, -1.35] };
export const mirrorGround = () => .10;
const HOME = Object.freeze({ x: -1.2, z: -.87, yaw: 1.95 }), view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const MIRROR_WONDERS = Object.freeze({
  reveal: view(8.6, { t: 1.5, look: [.95, 2.04, -2.75], angle: .12, distance: 4, height: .5 }, { t: 4.4, look: [.95, 2.04, -2.75], angle: .04, distance: 3.8, height: .45 }, { t: 6.6, look: [-.6, 1.8, -1.2], angle: .4, distance: 4.7, height: .6 }),
  spirit: view(7.4, { t: 1.5, look: [.95, 2.04, -2.75], angle: -.02, distance: 3.7, height: .4 }, { t: 3.6, look: [.95, 2.04, -2.75], angle: .1, distance: 3.6, height: .4 }, { t: 5.6, look: [-.5, 1.8, -1.3], angle: .5, distance: 4.6, height: .6 }),
});
const near = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, from: MIRROR_POSE });
export const MIRROR_CLOSE_UPS = Object.freeze({ fireplace: near([3.75, 1.1, -4.9], -.25, 3.9, .8), raven: near([2.75, 1.5, -1.1], -.1, 3.1, .5) });

export function createMagicMirrorScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xb3d6e6, hemisphere: [0xfff0e6, 0x8a7088, 2], sun: { color: 0xffe6c4, intensity: 1.9, position: [-4, 8, 7] } });
  const sound = createStorySound(audio), fire = createMirrorRoom(THREE, scene, cast, sound), queen = createQueen(THREE, scene, cast, { ...HOME, sound }), mirror = createMagicMirror(THREE, scene, cast, sound), raven = createRaven(THREE, scene, cast, { x: 2.75, z: -1.1, yaw: -.5, sound }), glints = createSparkles(THREE, scene, { count: 50 });
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'magic-mirror'), renderScene: scene, ...MIRROR_POSE, turnLimit: .48, lookUpLimit: 24, lookDownLimit: 35, orbitGround: mirrorGround });
  mergeColoredParts(THREE, scene);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, -1], half: 6.5, height: .1, intensity: .5, keep: node => { for (let n = node; n; n = n.parent) if (/^(Queen royal chamber|Snow White mirror vision|Mirror oracle|Hills beyond|Garden trees)/.test(n.name)) return false; return true; } });
  const closeUps = createCloseUps(), spell = { magic: 0, reveal: 0, talk: 0, greet: 0 }, still = () => Object.assign(spell, { magic: 0, reveal: 0, talk: 0, greet: 0 }), at = { x: .95, y: 2.1, z: -2.45 };
  const calm = () => { resetTravel(queen.travel); still(); };
  const wonders = createWonders([
    { duration: 8.4, plan: MIRROR_WONDERS.reveal, start() { sound('mirror'); }, end: calm, act(t, passed) {
      Object.assign(spell, { magic: hold(t, [.3, 6.2], .6), reveal: hold(t, [1.7, 5.4], .6), greet: hold(t, [2.6, 4.6], .7) });
      const shock = hold(t, [3.4, 5.2], .7), resent = hold(t, [5.6, 7.4], .8); Object.assign(queen.travel, { weight: 1, ...HOME, yaw: HOME.yaw - .58 * shock - 1.1 * resent, cast: hold(t, [.1, 1.4], .7), wow: shock, cross: resent, hips: resent });
      if (passed(1.8)) { sound('reveal'); glints.emit(at, { amount: 16, ring: 1.3, size: .12, life: 1, tint: 0xfff2b0 }); } if (passed(5.6)) sound('queen');
    } },
    { duration: 7.2, plan: MIRROR_WONDERS.spirit, start() { sound('oracle'); }, end: calm, act(t, passed) {
      Object.assign(spell, { magic: hold(t, [.2, 6], .6), talk: hold(t, [1.4, 4], .4) });
      Object.assign(queen.travel, { weight: 1, ...HOME, think: hold(t, [1, 4], .8), hips: hold(t, [4.6, 6.4], .8), joy: hold(t, [4.4, 6.6], .6), nod: hold(t, [4.6, 6], .5) });
      if (passed(1.6) || passed(3)) sound('oracle');
    } },
  ], { ready: () => !film.playing && !closeUps.active && !reducedMotion(), react: () => mirror.onTap(), block: closeUps.block });

  const walk = createPart([{ at: 0, x: -3.3, z: 2.6, yaw: 2.4 }, { at: .01, to: S.enter[1], x: HOME.x, z: HOME.z, yaw: HOME.yaw + .25, via: [[-2.2, .8]] }, { at: F.proud + .4, yaw: 1 }, { at: F.but, yaw: HOME.yaw + .25 }, { at: F.shock + .2, yaw: 1.75 }, { at: S.turnAway, yaw: .35 }, { at: S.there[0], to: S.there[1], x: 1.15, z: -.35, yaw: 1.2 }, { at: S.there[1] + .05, yaw: -1.2 }, { at: S.back[0], to: S.back[1], x: -1.1, z: -.6, yaw: -.9 }, { at: F.send, yaw: .2 }], { turn: 2.6 });
  const CUES = [[.5, () => sound('steps')], [3, () => sound('steps')], [S.call[0], () => sound('queen')], [S.wake[0], () => sound('mirror')], [F.oracle + .5, () => { sound('oracle'); glints.emit(at, { amount: 16, ring: 1.2, size: .1, life: 1.2, tint: 0xbfeaff }); }], [S.ask[0], () => sound('queen')], [S.answer[0], () => sound('oracle')], [S.other[0], () => sound('oracle')], [S.other[0] + 2.4, () => sound('oracle')],
    [S.reveal[0] + .3, () => { sound('reveal'); glints.emit(at, { amount: 20, ring: 1.3, size: .13, life: 1.2, tint: 0xfff2b0 }); }], [S.greet[0], () => sound('hello')], [S.shock[0], () => sound('queen')], [S.shock[0] + 2, () => raven.onTap()], [S.turnAway, () => sound('steps')], [S.there[0], () => sound('steps')], [S.back[0], () => sound('steps')], [S.send[0], () => sound('queen')], [S.send[0] + 1.8, () => raven.onTap()]];
  let clock = 0;
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t;
    const during = (a, b, edge = .8) => between(t, a, b, edge), spot = walk.move(t, dt);
    Object.assign(queen.travel, { weight: 1, ...spot, cast: hold(t, S.call, 1), offer: .9 * hold(t, S.ask, .9), talk: Math.max(during(S.call[0], S.call[0] + 3, .3), during(S.ask[0], S.ask[1] - 1, .3), during(S.shock[0] + 1, S.shock[0] + 3, .3), during(S.send[0] + .4, S.send[1] - 2, .3)),
      hips: Math.max(hold(t, S.proud, .9), hold(t, [F.envy + 1, F.plan - .6], .9)), joy: during(F.secret, F.call) + during(F.proud, F.but + 1), nod: during(S.answer[0] + 1.4, S.answer[1], .5), lean: .5 * hold(t, [F.but + 1, F.vision + 2], 1), wow: during(F.vision + 2, F.envy, .8), cross: during(...S.envy, .9), think: hold(t, [F.plan + .4, F.send - .4], .9), point: hold(t, S.send, .8), shake: .6 * during(F.shock + 2.6, F.envy + .6, .7) });
    Object.assign(spell, { magic: hold(t, S.wake, 1.2) * (.92 + .08 * Math.cos(t * 2)), reveal: hold(t, S.reveal, .9), talk: Math.max(during(...S.answer, .4), during(...S.other, .4)), greet: hold(t, S.greet, .8) });
    playCues(CUES, passed);
  }
  const things = [queen, fire, raven];
  function restore() { closeUps.reset(); wonders.reset(); glints.clear(); still(); clock = 0; walk.reset(); things.forEach(one => one.reset()); mirror.reset(); shadows.reset(); }
  const film = createMagicMirrorFilm({ start: restore, reset: restore, act });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, MIRROR_CLOSE_UPS, () => film.playing || wonders.active);
  // Reuse the story's established original chamber music.
  return Object.assign(template.complete({ music: GARDEN_MUSIC, reset, tapTargets: [queen, { ...mirror, ...wonders.target }, ...[fire, raven].map(closer)].map(toTapTarget),
    update(dt) { closeUps.update(dt); wonders.update(dt); things.forEach(one => one.update(dt)); mirror.update(dt, spell); glints.update(dt); shadows.update(dt); } }), { watch: film });
}
