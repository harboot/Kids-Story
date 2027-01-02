import { createPart, playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createButterflies, createRabbit, createSongbird } from './animals.js';
import { createStorySound } from './audio.js';
import { CASTLE_Z, HILL } from './castle.js';
import { createSnowWhite } from './characters.js';
import { createFountain, createRoyalGarden, gardenGround } from './garden.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { GARDEN_FILM as F, GARDEN_STEPS as S, createRoyalGardenFilm } from './royal-garden-watch.js';
import { createRoyalStaff } from './royal-staff.js';
import { createWonders } from './wonders.js';

// Scene 1, "The Princess of the Kingdom": a morning in the royal garden. Every tap on Snow White
// is the next of two little scenes: the bluebird lands on her hand, or she twirls in falling petals.
export { gardenGround };
export const GARDEN_POSE = { position: [1.7, 3.3, 7.9], target: [0, 1.2, 0] };
const TAU = Math.PI * 2, view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const GARDEN_WONDERS = Object.freeze({
  bird: view(8.2, { t: 1.7, look: [-.35, 1.65, .2], angle: .05, distance: 4.4, height: .8 }, { t: 5.6, look: [-.3, 1.75, .3], angle: -.15, distance: 3.6, height: .5 }, { t: 6.8, look: [0, 1.5, .1], angle: 0, distance: 4.8, height: 1 }),
  twirl: view(6.8, { t: 1.5, look: [0, 1.35, 0], angle: .15, distance: 5.4, height: 1.3 }, { t: 5, look: [0, 1.3, 0], angle: .4, distance: 4.9, height: 1.1 }),
});
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: GARDEN_POSE, ...more });
export const GARDEN_CLOSE_UPS = Object.freeze({
  'cream-rabbit': near([2.15, .6, 1.3], .25, 3.3, .9), 'brown-rabbit': near([2.9, .6, -.5], .3, 3.3, .9), 'blue-songbird': near([-1.9, 1.3, 1], -.1, 3.1, .6), 'gold-songbird': near([2, 1.3, -2.6], .25, 3.4, .7), fountain: near([-3.55, 1.2, -1.5], -.1, 4.7, 1.3),
  'servant-1': near([-2.15, 1.05, 4.6], -.1, 4, .7), 'servant-2': near([2.1, 1.1, -5.5], .1, 4, .8), 'gardener-1': near([3.5, .9, 3.7], .25, 3.9, .9), 'gardener-2': near([-3.5, .95, -4.2], -.25, 4, .9), 'guard-1': near([-2.1, 1.1, -8.8], .05, 4, .6), 'guard-2': near([2.1, 1.1, -8.8], -.05, 4, .6),
});
const RABBITS = [{ id: 'cream-rabbit', x: 2.15, z: 1.2, yaw: -.6, color: 0xe6d6bc }, { id: 'brown-rabbit', x: 2.9, z: -.6, yaw: -.7, color: 0x9a6c4a }], BIRDS = [{ id: 'blue-songbird', x: -1.9, z: .75, yaw: .3, color: 0x4f8fc0 }, { id: 'gold-songbird', x: 1.95, z: -2.7, yaw: -.25, color: 0xe3a53c }];

/** The Queen far away on the balcony over the gate: one small painted figure. */
function balconyQueen(THREE, scene) {
  const paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), plum = 0x5c3a78, green = 0x3f9a78;
  paint.add(new THREE.CylinderGeometry(.13, .42, 1, 14), plum, { at: [0, .5, 0] }); paint.add(new THREE.CylinderGeometry(.19, .12, .42, 12), plum, { at: [0, 1.16, 0] }); paint.add(new THREE.CylinderGeometry(.42, .44, .06, 14), 0xd8b04c, { at: [0, .03, 0] });
  paint.add(new THREE.CylinderGeometry(.24, .5, 1.25, 12, 1, true, Math.PI * .6, Math.PI * .8), 0x35214c, { at: [0, .72, -.06] }); paint.add(new THREE.CylinderGeometry(.2, .1, .22, 12, 1, true, Math.PI * .6, Math.PI * .8), green, { at: [0, 1.43, -.02] });
  paint.add(ball, 0xeed0b8, { at: [0, 1.58, 0], scale: [.14, .165, .14] }); paint.add(ball, 0x3a2430, { at: [0, 1.63, -.04], scale: [.155, .17, .15] }); paint.add(ball, 0xeed0b8, { at: [0, 1.575, .05], scale: [.115, .14, .1] });
  for (const s of [-1, 1]) { paint.add(ball, plum, { at: [s * .23, 1.15, .08], scale: [.075, .22, .09], turn: [-.5, 0, s * .2] }); paint.add(ball, 0xeed0b8, { at: [s * .2, .98, .24], scale: [.05, .05, .06] }); paint.add(ball, 0x2a1a24, { at: [s * .045, 1.6, .145], scale: [.016, .02, .01] }); }
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; paint.add(new THREE.ConeGeometry(.03, i % 2 ? .12 : .17, 4), i === 3 ? green : 0xe9b94e, { at: [Math.sin(a) * .12, 1.79, Math.cos(a) * .1 - .03] }); }
  const queen = addGroup(THREE, scene, 'Queen on the balcony', 0, (HILL + 4.86) * .8, CASTLE_Z + .72 * .8); paint.mesh('Queen watching', queen); queen.scale.setScalar(1.15);
  return queen;
}

export function createRoyalGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xcbe6ee, fog: [48, 125], fogColor: 0xdcebe8, hemisphere: [0xfff6e6, 0x8a9a74, 2], sun: { color: 0xffe9c0, intensity: 2.1, position: [7, 12, 8] } });
  addSkyDome(THREE, scene, { top: 0x5fb0e6, horizon: 0xe4f2ee, radius: 105, sun: { direction: [.55, .5, .35], color: 0xfff6d2, size: 5 } });
  const castle = createRoyalGarden(THREE, scene, kit), sound = createStorySound(audio);
  const hero = createSnowWhite(THREE, scene, cast, { sound });
  const rabbits = RABBITS.map(spec => createRabbit(THREE, scene, cast, { ...spec, sound })), birds = BIRDS.map(spec => createSongbird(THREE, scene, cast, { ...spec, sound })), [blue, gold] = birds;
  const fountain = createFountain(THREE, scene, cast, { sound }), staff = createRoyalStaff(THREE, scene, cast, { sound, reducedMotion });
  const butterflies = createButterflies(THREE, scene, [[-4.8, 1.2, 3.5], [5.2, 1.1, 3.4], [-5.2, 1.2, -4.3], [5, 1.3, -4.1], [-1.4, 1.5, 2.6], [3.2, 1.4, 1.4]]);
  const petals = createSparkles(THREE, scene, { count: 90, name: 'Falling rose petals' }), queen = balconyQueen(THREE, scene);
  const things = [hero, ...rabbits, ...birds, fountain, ...staff, butterflies];
  const template = createStoryScene({ ...metadata.scenes[0], renderScene: scene, ...GARDEN_POSE, orbitGround: gardenGround, lookUpLimit: 60 });
  // The castle is merged on its own (castle.js), in its own coordinates.
  castle.removeFromParent(); mergeColoredParts(THREE, scene); scene.add(castle);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, 0], half: 9.5, intensity: .5, keep: node => !/Trees|Hills|Bushes|Grass|stems|Queen|petals$/.test(node.name) });

  const hand = new THREE.Vector3(), at = { x: 0, y: 0, z: 0 };
  /** The bluebird's way to her raised hand (0..1); it faces her. */
  function birdToHand(amount) {
    blue.visit = amount;
    if (amount <= 0) return;
    hero.rightHand.updateWorldMatrix(true, false); hero.rightHand.getWorldPosition(hand); blue.spot.copy(hand); blue.spot.y += .06; blue.facing = hero.object.rotation.y + .55;
  }
  const rain = (amount = 3, spread = 2.6, y = 3) => petals.emit(Object.assign(at, { x: hero.object.position.x, y, z: hero.object.position.z }), { amount, spread, speed: -.55, size: .1, life: 2.6, tint: [0xf6a6b8, 0xfff0f2, 0xe4637f][Math.floor(petalClock * 7) % 3] });
  let petalClock = 0;
  const calm = () => { resetTravel(hero.travel); blue.visit = 0; };
  const closeUps = createCloseUps();
  const wonders = createWonders([
    { duration: 8, plan: GARDEN_WONDERS.bird, start() { sound('hello'); }, end: calm, act(t, passed) {
      Object.assign(hero.travel, { weight: 1, x: 0, z: 0, yaw: -.25 * hold(t, [.3, 7.4], .8), reach: hold(t, [.3, 6.2], 1), joy: hold(t, [1.5, 7.4], .5), look: -.3 * hold(t, [1, 6.4], .8) });
      birdToHand(smooth(span(t, [1, 2.9])) * (1 - smooth(span(t, [5.7, 7.5]))));
      for (const beat of [.9, 3.3]) if (passed(beat)) sound('bird');
      if (passed(3.5)) rabbits.forEach(one => one.onTap());
    } },
    { duration: 6.6, plan: GARDEN_WONDERS.twirl, start() { sound('reveal'); }, end: calm, act(t, passed, dt) {
      petalClock += dt; if (t < 4.8 && Math.floor(petalClock * 6) !== Math.floor((petalClock - dt) * 6)) rain();
      Object.assign(hero.travel, { weight: 1, x: 0, z: 0, yaw: TAU * smooth(span(t, [.9, 4.4])), dance: hold(t, [.5, 4.6], .8), curtsy: hold(t, [4.7, 5.9], .6), joy: hold(t, [.3, 6.4], .4) });
      if (passed(2.2)) gold.onTap();
    } },
  ], { ready: () => !film.playing && !hero.busy && !closeUps.active, react: () => hero.onTap(), block: closeUps.block });

  const [cream, brown] = rabbits, maid = staff[0], gardener = staff[2];
  const walk = createPart([{ at: 0, x: 0, z: 0, yaw: .3 }, { at: F.meet, yaw: -.1 }, { at: S.stroll[0], x: 0, z: -6.4, yaw: 0 }, { at: S.stroll[0] + .01, to: S.stroll[1], x: 0, z: 1.3, yaw: -.5, via: [[.15, -3], [-.05, -1]] }, { at: F.staff + 4, yaw: .9 }, { at: F.bird, x: 0, z: 0, yaw: -.45 }, { at: F.rabbits, yaw: .75 }, { at: F.dance, yaw: 0 }]);
  const CUES = [[.4, () => sound('forest')], [4, () => sound('bird')], [F.name + .5, () => sound('reveal')], [S.wave[0], () => sound('hello')], [F.walk + 2.5, () => gold.onTap()], [S.greet[0], () => sound('hello')], [S.answer[0] + .3, () => sound('servant')], [S.fly[0], () => sound('bird')], [F.song + .8, () => sound('bird')], [F.song + 2.8, () => sound('bird')],
    [F.rabbits + .2, () => sound('rabbit')], [F.rabbits + 2.4, () => sound('rabbit')], [F.rabbits + 4.2, () => brown.onTap()], [S.kneel[0] + 1, () => sound('hello')], [S.dance[0], () => sound('reveal')], [S.twirl[0] + 1, () => { cream.onTap(); gold.onTap(); }], [S.twirl[0] + 2.2, () => brown.onTap()], [F.queen + .4, () => sound('queen')]];
  let clock = 0;
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t;
    const spot = walk.move(t, dt), during = (a, b, edge = .8) => between(t, a, b, edge), turn = TAU * smooth(span(t, S.twirl));
    Object.assign(hero.travel, { weight: 1, x: spot.x, z: spot.z, yaw: spot.yaw + turn, walk: spot.walk, wave: hold(t, S.wave, .7) + hold(t, S.greet, .7), joy: 1, reach: hold(t, S.reach, 1), curtsy: hold(t, [F.meet + 4.3, F.meet + 5.5], .6), kneel: hold(t, S.kneel, 1), offer: .7 * hold(t, [S.kneel[0] + 1, S.kneel[1] - .6], .8),
      dance: hold(t, S.dance, .8), look: .35 * during(F.name + 2, F.meet - .3, 1.6) + .3 * during(F.staff + 4, F.bird, .8) - .3 * during(F.bird + 1.4, F.song + 5, .8), talk: during(S.greet[0], S.greet[1], .3) });
    birdToHand(smooth(span(t, S.fly)) * (1 - smooth(span(t, S.leave))));
    // The maid and the gardener stop their work to answer.
    const pause = t > F.staff - 2 && t < F.bird ? 1 : 0; maid.cue = t > F.bird ? null : { stop: pause, yaw: 2.5, wave: hold(t, S.answer, .8) }; gardener.cue = { wave: hold(t, [S.answer[0] + .8, S.answer[1] + .4], .8) };
    // The rabbits wait by the flowers, then hop to her feet.
    if (t < S.come) { cream.go({ x: 4, z: 1.9, yaw: -1 }); brown.go({ x: 4.3, z: .2, yaw: -1 }); } else { cream.go({ x: 1.05, z: 1.15, yaw: -2.2 }); brown.go({ x: 1.95, z: .55, yaw: -1.9 }); }
    cream.up = hold(t, S.up, .8); brown.up = hold(t, [S.up[0] + 1.4, S.up[1] + 4], .8);
    petalClock = t; if (dt && t > S.dance[0] && t < F.queen - 1.5 && Math.floor(t * 6) !== Math.floor((t - dt) * 6)) rain();
    playCues(CUES, passed);
  }
  function restore() { closeUps.reset(); wonders.reset(); petals.clear(); things.forEach(one => one.reset()); clock = petalClock = 0; walk.reset(); blue.visit = 0; queen.visible = false; shadows.reset(); }
  const film = createRoyalGardenFilm({ reset: restore, act, start() { restore(); queen.visible = true; cream.place({ x: 4, z: 1.9, yaw: -1 }); brown.place({ x: 4.3, z: .2, yaw: -1 }); } });
  const reset = () => film.reset();
  reset();
  const near = withCloseUps(closeUps, GARDEN_CLOSE_UPS, () => film.playing || wonders.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, tapTargets: [{ ...hero, ...wonders.target }, ...[...rabbits, ...birds, fountain, ...staff].map(near)].map(toTapTarget),
    update(dt) { closeUps.update(dt); wonders.update(dt); things.forEach(one => one.update(dt)); petals.update(dt); shadows.update(dt); }, reset }), { watch: film });
}
