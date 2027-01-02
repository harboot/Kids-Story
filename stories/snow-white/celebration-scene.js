import { createPart, playCues, stride, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createButterflies, createRabbit } from './animals.js';
import { createStorySound } from './audio.js';
import { createCelebrationGarden, REST } from './celebration-garden.js';
import { createSnowWhite } from './characters.js';
import { createDwarf, DWARFS } from './dwarfs.js';
import { gardenGround } from './garden.js';
import { CELEBRATION_FILM as F, CELEBRATION_STEPS as S, createHappilyEverAfterFilm } from './happily-ever-after-watch.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createPrince } from './prince.js';
import { createWonders } from './wonders.js';

// Scene 10, "Happily Ever After". The child finds everybody at the feast, Snow White awake. A tap
// on the drum: all dance and the pair turns round. A tap on her: she thanks her friends, and
// fireworks rise over the castle. The flowers of her friends lie on the cushion where she woke.
export const CELEBRATION_POSE = { position: [.55, 3.65, 7], target: [0, 1.08, -.22] };
const PAVING = .06, PAIR = Object.freeze({ x: .1, z: .02, r: .67 }), LIES = Object.freeze({ x: .79, z: REST.z, yaw: 0 }), HERO = Object.freeze({ x: -.57, z: .02, yaw: .42 }), PRINCE = Object.freeze({ x: .77, z: .02, yaw: -.42 });
const face = (x, z, tx = 0, tz = 0) => Object.freeze({ x, z, yaw: Math.atan2(tx - x, tz - z) }), RING = 2.45;
export const CELEBRATION_CAST = Object.freeze([[-2.42, -1.35], [-2.5, .1], [-1.7, 1.55], [-.1, 2.18], [1.6, 1.74], [2.5, .9], [2.5, -1.35]].map(([x, z]) => face(x, z)));
const BEDSIDE = [[-2.45, -1.35], [-2.4, -2.5], [-1.35, -3.3], [-.35, -3.4], [.65, -3.3], [1.6, -2.9], [2.3, -1.95]].map(([x, z]) => face(x, z, -.4, REST.z)), RABBIT = Object.freeze({ x: -2.75, z: 2.6, yaw: 1.1 });
const view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const CELEBRATION_WONDERS = Object.freeze({
  dance: view(9.4, { t: 1.6, look: [.1, 1.15, 0], angle: .22, distance: 5.2, height: 1.5 }, { t: 7.6, look: [.1, 1.15, 0], angle: -.28, distance: 5.4, height: 1.7 }),
  thanks: view(8.8, { t: 1.4, look: [-.3, 1.4, 0], angle: .2, distance: 4.3, height: .7 }, { t: 3.6, look: [-.1, 1.35, 0], angle: .05, distance: 4.6, height: .8 }, { t: 5.2, look: [0, 2.6, -2], angle: .03, distance: 8.8, height: .3 }, { t: 7.3, look: [0, 2.7, -2], angle: -.02, distance: 8.8, height: .3 }),
});
const near = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, from: CELEBRATION_POSE });
export const CELEBRATION_CLOSE_UPS = Object.freeze({ 'celebration-cake': near([-3.45, 1.05, .5], .15, 3.3, .8), 'feast-rabbit': near([RABBIT.x, .55, RABBIT.z], .1, 3.2, .8), fountain: near([-7, 1.2, 0], .75, 5.4, 1) });

export function createCelebrationScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xcde6ee, fog: [48, 125], fogColor: 0xe4ece2, hemisphere: [0xfff4e0, 0x8a9a74, 2], sun: { color: 0xffdfa8, intensity: 2.1, position: [8, 12, 7] } });
  addSkyDome(THREE, scene, { top: 0x6ab4e4, horizon: 0xfbeed8, radius: 105, sun: { direction: [.55, .42, .35], color: 0xfff0c4, size: 5 } });
  const sound = createStorySound(audio), garden = createCelebrationGarden(THREE, scene, kit, sound), { fountain, drum, cake, castle, rest } = garden;
  const hero = createSnowWhite(THREE, scene, cast, { ...HERO, sound }), prince = createPrince(THREE, scene, cast, { ...PRINCE, sound }), dwarfs = DWARFS.map((spec, i) => createDwarf(THREE, scene, cast, spec, { ...CELEBRATION_CAST[i], celebrating: true, sound }));
  const rabbit = createRabbit(THREE, scene, cast, { id: 'feast-rabbit', ...RABBIT, color: 0xe6d6bc, sound }), butterflies = createButterflies(THREE, scene, [[-4.8, 1.2, 3.5], [5.2, 1.1, 3.4], [-5.2, 1.2, -4.3], [5, 1.3, -4.1]]), people = [hero, prince, ...dwarfs], things = [...people, rabbit, butterflies, fountain];
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'happily-ever-after'), renderScene: scene, ...CELEBRATION_POSE, orbitGround: gardenGround, lookUpLimit: 60 });
  // The castle is merged on its own (castle.js), in its own coordinates.
  castle.removeFromParent(); mergeColoredParts(THREE, scene); scene.add(castle);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, 0], half: 9, height: .06, intensity: .5, keep: node => !/Trees|Hills|Bushes|Grass|stems|petals$|stars|fireworks|flame/.test(node.name) });
  const closeUps = createCloseUps(), pose = {}; let clock = 0;
  const calm = () => {
    Object.assign(pose, { joy: 0, magic: 0, flowers: 7, roll: 0, lie: 0, cushion: true }); for (const one of people) for (const key of Object.keys(one.travel)) one.travel[key] = 0;
    Object.assign(hero.travel, { weight: 1, ...HERO, joy: .6 }); Object.assign(prince.travel, { weight: 1, ...PRINCE, joy: .6 }); dwarfs.forEach((one, i) => Object.assign(one.travel, { weight: 1, ...CELEBRATION_CAST[i], joy: .6, dance: .16 }));
  };
  const toward = (a, b, u) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;
  /** The pair goes round its middle by the angle `a`, each looking at the other. */
  const spin = a => { const c = PAIR.r * Math.cos(a), s = PAIR.r * Math.sin(a); return [{ x: PAIR.x - c, z: PAIR.z - s, yaw: Math.atan2(c, s) }, { x: PAIR.x + c, z: PAIR.z + s, yaw: Math.atan2(-c, -s) }]; };

  const ready = () => !film.playing && !closeUps.active && !reducedMotion();
  const dance = createWonders([{ duration: 9.2, plan: CELEBRATION_WONDERS.dance, start() { drum.onTap(); }, end: calm, act(t, passed) {
    const joy = hold(t, [.3, 8], .9), u = stride(span(t, [1.3, 7.6])), [her, his] = spin(u * Math.PI * 2), facing = hold(t, [.3, 7.9], .9), going = hold(t, [1.3, 7.4], .5); pose.joy = joy;
    Object.assign(hero.travel, { weight: 1, x: her.x, z: her.z, yaw: toward(HERO.yaw, her.yaw, facing), dance: .9 * joy, walk: .7 * going, joy: 1 }); Object.assign(prince.travel, { weight: 1, x: his.x, z: his.z, yaw: toward(PRINCE.yaw, his.yaw, facing), dance: .8 * joy, walk: .7 * going, joy: 1 });
    dwarfs.forEach((one, i) => Object.assign(one.travel, { weight: 1, ...CELEBRATION_CAST[i], dance: .16 + .8 * joy, joy: 1, cheer: (i % 3 === 0 ? 1 : 0) * hold(t, [4 + i * .2, 6.4 + i * .2], .8), clap: (i % 3 === 1 ? 1 : 0) * joy }));
    if (passed(2.6) || passed(5.2)) drum.onTap(); if (passed(4)) sound('reveal');
  } }], { ready: () => ready() && !thanks.active, react: drum.onTap, block: closeUps.block });
  const thanks = createWonders([{ duration: 8.6, plan: CELEBRATION_WONDERS.thanks, start() { sound('relief'); }, end: calm, act(t, passed) {
    Object.assign(hero.travel, { weight: 1, ...HERO, heart: hold(t, [.3, 1.9], .7), curtsy: hold(t, [1.9, 3.5], .7), wave: hold(t, [3.6, 6.8], .8), joy: 1 }); Object.assign(prince.travel, { weight: 1, ...PRINCE, bow: hold(t, [2.1, 3.7], .7), clap: hold(t, [4.4, 7.2], .8), joy: 1 });
    dwarfs.forEach((one, i) => Object.assign(one.travel, { weight: 1, ...CELEBRATION_CAST[i], dance: .16, joy: 1, cheer: hold(t, [3.4 + i * .12, 6.8], .9) }));
    for (const at of [4.5, 5.2, 5.9, 6.5]) if (passed(at)) { garden.firework(); sound('gem'); }
  } }], { ready: () => ready() && !dance.active, react: () => hero.onTap(), block: closeUps.block });

  const she = createPart([{ at: 0, ...LIES }, { at: S.rise[1], yaw: .1 }, { at: F.thanks, x: -.35, z: -.75, yaw: .5 }, { at: F.ask, x: HERO.x, z: HERO.z, yaw: .5 }, { at: S.walk[0] + .9, yaw: 1.45 }]);
  const he = createPart([{ at: 0, x: 1.1, z: -.75, yaw: -2.3 }, { at: F.thanks, x: 1.35, z: -1.1, yaw: -.6 }, { at: F.ask, x: 2.3, z: -.85, yaw: -1.2 }, { at: S.walk[0], to: S.walk[1], x: PAIR.x + PAIR.r, z: PRINCE.z, yaw: -1.5 }]);
  const friends = CELEBRATION_CAST.map((home, i) => createPart([{ at: 0, x: BEDSIDE[i].x * 1.28, z: REST.z + (BEDSIDE[i].z - REST.z) * 1.5, yaw: BEDSIDE[i].yaw }, { at: S.gather[0] + i * .13, to: S.gather[1] - .9 + i * .13, ...BEDSIDE[i] }, { at: F.thanks, ...(i ? home : { x: 1.25, z: 1.5, yaw: -2.3 }) }, ...(i ? [] : [{ at: S.run[0], to: S.run[1], x: .32, z: .12, yaw: -2.4 }]), { at: F.ask, ...home }]));
  const CUES = [[.3, () => sound('steps')], [2, () => sound('steps')], ...Array.from({ length: 7 }, (_, i) => [S.flowers[0] + .5 + i * .85, () => sound(i % 2 ? 'gem' : 'dishes')]), [S.whisper[0], () => sound('guide')], [S.magic[0] + 1, () => sound('mirror')], [F.fade + 1, () => sound('reveal')], [F.fade + 3.6, () => sound('mirror')], [S.open[0], () => sound('relief')], [S.joy[0], () => sound('hello')],
    [S.run[0], () => sound('steps')], [S.thank[0], () => sound('relief')], [S.cheer[0], () => sound('hello')], [F.castle + .6, () => sound('reveal')], [S.walk[0], () => sound('steps')], [S.bow[0], () => sound('guide')], [S.curtsy[0], () => sound('relief')], [F.dance + .2, () => drum.onTap()], [F.dance + 3, () => rabbit.onTap()], [F.dance + 5, () => drum.onTap()], [F.ever + .4, () => sound('reveal')], [S.wave[0], () => sound('hello')]];
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t; const during = (a, b, edge = .8) => between(t, a, b, edge), on = (step, edge = .8) => hold(t, step, edge), dancing = t >= F.dance, joy = on(S.dance, 1.2), turn = Math.max(0, t - F.dance - .4), angle = .62 * turn * smooth(Math.min(1, turn / 2));
    Object.assign(pose, { joy, magic: on(S.magic, 1.6), flowers: 7.5 * span(t, S.flowers), roll: 1 - smooth(span(t, S.rise)), lie: 1 - smooth(span(t, S.open)), cushion: t < F.ask });
    const spots = spin(angle), her = she.move(t, dt), his = he.move(t, dt), pairWalk = .7 * hold(t, [F.dance + .6, F.end + 2], .6);
    Object.assign(hero.travel, { weight: 1, ...(dancing ? { ...spots[0], walk: pairWalk } : her), sleep: pose.lie, kneel: Math.max(.55 * on([S.rise[0], S.rise[1] + .2], 1.2), .8 * on(S.hug, .9)), relief: on(S.joy, .7), heart: on(S.joy, .8), carry: .8 * on(S.hug, .9), talk: during(...S.thank, .3), curtsy: on(S.curtsy, .7), dance: .9 * joy, wave: on(S.wave, .8), joy: during(F.wake + 3, F.end + 1) });
    Object.assign(prince.travel, { weight: 1, ...(dancing ? { ...spots[1], walk: pairWalk } : his), kneel: on(S.kneel, 1.1), heart: on(S.heart, .9), sad: during(F.home + 1, F.fade + .4, 1), talk: Math.max(during(...S.whisper, .3), during(S.bow[0] + .6, S.bow[1] + 1, .3)), offer: Math.max(on(S.help, .9), on([S.bow[1] - .6, S.curtsy[1]], .8)), wow: on(S.awe, .7), bow: on(S.bow, .7), clap: on(S.cheer, .8), dance: .8 * joy, joy: during(F.wake, F.end + 1) });
    dwarfs.forEach((one, i) => {
      const wait = i * .12, mine = S.flowers[0] + i * .85, a = Math.atan2(CELEBRATION_CAST[i].x, CELEBRATION_CAST[i].z) + .2 * turn, ring = { x: Math.sin(a) * RING, z: Math.cos(a) * RING, yaw: a + Math.PI - .5, walk: .6 * pairWalk / .7 }, place = friends[i].move(t, dt);
      Object.assign(one.travel, { weight: 1, ...(dancing ? ring : place), sad: during(F.home + 1, F.fade, 1), offer: on([mine - .4, mine + 1.1], .5), bow: .7 * on([mine - .3, mine + 1.1], .5), heart: on([S.heart[0] + wait, S.heart[1]], .9), wow: on([S.awe[0] + wait, S.awe[1]], .6), cheer: Math.max((i % 2 ? 0 : 1) * on([S.joy[0] + wait, S.joy[1]], .7), (i && i % 2 ? 1 : 0) * on([S.cheer[0] + wait, S.cheer[1]], .7), (i % 3 ? 0 : .9) * on([F.ever + 1 + wait, F.ever + 5 + wait], .9)),
        clap: Math.max((i % 2 ? 1 : 0) * on([S.joy[0] + wait, S.joy[1]], .7), (i && i % 2 === 0 ? 1 : 0) * on([S.cheer[0] + wait, S.cheer[1]], .7), (i % 3 === 1 ? .9 : 0) * on([F.ask + 4.4, F.dance + 3], .8)), carry: i ? 0 : .9 * on(S.hug, .9), dance: .95 * joy, joy: during(F.fade + 2, F.end + 1) });
    });
    for (const at of [F.castle + .5, F.castle + 1.3, F.castle + 2.1, F.castle + 3, F.castle + 3.9, F.castle + 4.7, F.ever + 1, F.ever + 2.2, F.ever + 3.4, F.ever + 4.6, F.ever + 5.8, F.ever + 7, F.ever + 8]) if (passed(at)) garden.firework();
    playCues(CUES, passed);
  }
  function update(dt) {
    closeUps.update(dt); dance.update(dt); thanks.update(dt); things.forEach(one => one.update(dt));
    // She rolls up round her heels from the cushion; everybody else stands on the paving.
    const roll = pose.roll * Math.PI / 2, high = film.playing && clock < F.thanks; hero.object.rotation.z = roll; hero.object.position.y += high ? REST.deck + .62 * Math.sin(roll) + .09 * Math.sin(2 * roll) : PAVING;
    for (const one of [prince, ...dwarfs]) one.object.position.y += PAVING; rabbit.object.position.y = PAVING; rest.visible = pose.cushion;
    garden.update(dt, pose.joy, pose.magic, pose.flowers); shadows.update(dt);
  }
  function restore() { closeUps.reset(); dance.reset(); thanks.reset(); clock = 0; [she, he, ...friends].forEach(one => one.reset()); things.forEach(one => one.reset()); calm(); garden.reset(); shadows.reset(); update(0); }
  const film = createHappilyEverAfterFilm({ act, reset: restore, start() { restore(); act(0, () => false); update(0); } });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, CELEBRATION_CLOSE_UPS, () => film.playing || dance.active || thanks.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, update, reset, tapTargets: [{ ...hero, ...thanks.target }, prince, ...dwarfs, closer(fountain), { ...drum, ...dance.target }, closer(cake), closer(rabbit)].map(toTapTarget) }), { watch: film });
}
