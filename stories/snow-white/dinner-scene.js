import { playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { createSnowWhite } from './characters.js';
import { COTTAGE, cottageClear, cottageGround, createCottage, createCottageBroom, DINNER_TABLE, LONG_BED } from './cottage.js';
import { createCottageDinnerFilm, DINNER_FILM as F, DINNER_STEPS as S } from './cottage-dinner-watch.js';
import { createDinnerProps } from './dinner-props.js';
import { createDwarf, DWARFS } from './dwarfs.js';
import { createSnowForest } from './forest.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createWonders } from './wonders.js';

// Scene 6, "Dinner at the Cottage". Five dwarfs eat, Moss and Berry dance. A tap on Snow White:
// she serves and everybody cheers. A tap on the instruments: she joins the dance.
export { cottageGround };
export const DINNER_POSE = { position: [.55, 3.08, 7.8], target: [.55, 1.2, .5] };
const HOME = Object.freeze({ x: .26, z: .67, yaw: .42 }), DANCE = Object.freeze({ x: -.05, z: 1.75, yaw: -.1 });
const view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const DINNER_WONDERS = Object.freeze({
  serve: view(6.6, { t: 1.5, look: [1.5, 1.2, .2], angle: -.1, distance: 4.9, height: 1.3 }, { t: 4.8, look: [1.7, 1.2, .1], angle: -.3, distance: 4.6, height: 1.2 }),
  dance: view(8, { t: 1.6, look: [-1.2, 1.15, 2], angle: .12, distance: 4.7, height: 1 }, { t: 6.2, look: [-1.1, 1.15, 2], angle: -.14, distance: 4.7, height: .9 }),
});
/** Where they sit and dance while the child looks around. */
export const DINNER_CAST = Object.freeze(DWARFS.map((spec, i) => {
  if (i === 3) return Object.freeze({ x: -2.33, z: 2.15, yaw: .28, dancer: true });
  if (i === 4) return Object.freeze({ x: -1.2, z: 2.3, yaw: -.23, dancer: true });
  const [x, z, yaw] = DINNER_TABLE.settings[i];
  return Object.freeze({ x: x + DINNER_TABLE.x, z: z + DINNER_TABLE.z, yaw, dancer: false });
}));
const near = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, from: DINNER_POSE });
export const DINNER_CLOSE_UPS = Object.freeze({
  oak: near([1.5, 1.05, -.85], -.3, 3.1, .7), pip: near([2.5, 1.05, -.85], -.15, 3.2, .8), flint: near([3.5, 1.05, -.85], -.2, 3.2, .8), spark: near([4.3, 1.05, .2], -.75, 3.3, .8), moss: near([-2.3, 1.05, 2.15], .2, 3.1, .6), berry: near([-1.2, 1.05, 2.3], -.1, 3.1, .6),
  'dinner-feast': near([2.5, 1.1, .2], 0, 3.1, 1.2), 'dining-table': near([2.5, 1, .2], .1, 3.5, 1.4), 'cottage-hearth': near([3.6, 1.1, -3.3], -.1, 3.6, .8),
});
const SCALE = 1.13; // the seated cast stays big enough to tap
const PLACES = { // [x, z, yaw] of Oak, Pip, Flint, Moss, Berry, Pebble, Spark in each part of the film
  swept: [[-.35, .95, .5], [.7, 1.5, -1.1], [-1.05, 1.95, 1.9], [.65, -.1, -.7], [-2.2, 2, 1.7], [-.75, -.6, .5], [.3, 2.45, -2.6]],
  found: [[-.98, -1.2, -1.6], [-.98, -.2, -1.7], [-2.75, 1.75, 2.9], [-3.45, 1.1, 2.2], [-1.7, 1.75, -2.9], [-.98, .8, -2.1], [-.15, .25, -1.7]],
  round: [[-1.02, .35, 2.5], [.72, -1.5, -1.2], [-1.05, 1.5, 2.7], [.78, 1.55, -2.6], [.78, -.5, -1.3], [-.15, 2.15, 3.1], [.78, .5, -2.1]],
  friends: [[-2.85, 2, .35], [-1.9, 2.25, .25], [-.95, 2.4, .12], [0, 2.45, 0], [.95, 2.4, -.12], [1.9, 2.3, -.25], [2.85, 2.25, -.35]],
};
const ORDER = [3, 1, 2, 5, 4, 6, 0], ENTER = 1.05; // Spark first through the door, Oak second

export function createDinnerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x677f9f, fog: [22, 88], fogColor: 0x8395a9, hemisphere: [0xefe0cc, 0x8c7566, 1.62], sun: { color: 0xffc17e, intensity: 1.48, position: [-4, 8, 6] } });
  createSnowForest(THREE, scene, kit, { dense: true, dusk: true, clear: cottageClear });
  const sound = createStorySound(audio), cottage = createCottage(THREE, scene, kit, sound, { dinner: true, facade: true, lit: true }), hero = createSnowWhite(THREE, scene, cast, { ...HOME, sound }), broom = createCottageBroom(THREE, scene, cast, hero, sound);
  const dwarfs = DWARFS.map((spec, i) => createDwarf(THREE, scene, cast, spec, { ...DINNER_CAST[i], dinner: true, sound })); dwarfs.forEach(one => one.object.scale.setScalar(SCALE));
  const { food, instruments } = createDinnerProps(THREE, scene, cast, cottage.table, sound), props = [cottage.entrance, ...cottage.beds, cottage.dining, cottage.hearth, food], { front } = cottage;
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'cottage-dinner'), renderScene: scene, ...DINNER_POSE, turnLimit: .36, lookUpLimit: 20, lookDownLimit: 20, orbitGround: cottageGround });
  mergeColoredParts(THREE, scene);
  // The house itself throws no shadow, or the whole room would lie in the shade of its roof.
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, .8], half: 7.5, height: .1, intensity: .45, keep: node => { for (let n = node; n; n = n.parent) { if (/^(Dwarf bed|Seven place|Cottage hearth)/.test(n.name)) return !/flame|steam/.test(node.name); if (/^(Seven Dwarfs cottage|Snow White woodland)/.test(n.name) || /orest|rees|crowns|Swept|hills|Clouds/.test(n.name)) return false; } return true; } });
  const closeUps = createCloseUps(), pose = dwarfs.map((_, i) => ({ ...DINNER_CAST[i] })); let time = 0, beat = .2, lying = 0;
  const ready = other => () => !film.playing && !closeUps.active && !reducedMotion() && !other().active;
  /** Everybody at supper: five on their chairs, two dancing as much as `beat`. */
  function supper(extra = () => ({})) {
    dwarfs.forEach((one, i) => {
      const home = DINNER_CAST[i], sway = home.dancer ? beat : 0;
      Object.assign(pose[i], { weight: 1, x: home.x + .1 * sway * Math.sin(time * 2.2 + i), z: home.z, yaw: home.yaw + .2 * sway * Math.sin(time * 1.7 + i), walk: 0, wave: 0, cheer: 0, clap: 0, talk: 0, nod: 0, point: 0, shake: 0, think: 0, lean: 0, wow: 0, look: 0, joy: 1, sit: home.dancer ? 0 : 1, eat: home.dancer ? 0 : .55 + .4 * (.5 + .5 * Math.sin(time * 1.1 + i * .43)), dance: sway }); Object.assign(pose[i], extra(i, pose[i].eat));
    });
  }
  const serve = createWonders([{ duration: 6.4, plan: DINNER_WONDERS.serve, start() { sound('hello'); }, act(t, passed) {
    supper((i, eat) => { const cheer = DINNER_CAST[i].dancer ? 0 : hold(t, [2.6 + i * .1, 5], .7); return { cheer, eat: eat * (1 - cheer) }; }); Object.assign(hero.travel, { weight: 1, ...HOME, yaw: HOME.yaw + .8 * hold(t, [.2, 5.4], .8), offer: hold(t, [.6, 3.4], .8), curtsy: hold(t, [4, 5.6], .7), dance: 0, clap: 0, joy: 1 });
    if (passed(1.6)) food.onTap(); if (passed(3)) sound('reveal');
  } }], { ready: () => ready(() => dance)() && !hero.busy, react: () => hero.onTap(), block: closeUps.block });
  const dance = createWonders([{ duration: 7.8, plan: DINNER_WONDERS.dance, start() { instruments.onTap(); sound('hello'); }, act(t, passed) {
    beat = .2 + .8 * hold(t, [.4, 6.6], 1); supper(); const go = smooth(t / 1.3) * (1 - smooth((t - 6.3) / 1.3)), step = (a, b) => hold(t, [a, b], .4);
    Object.assign(hero.travel, { weight: 1, x: HOME.x + (DANCE.x - HOME.x) * go, z: HOME.z + (DANCE.z - HOME.z) * go, yaw: HOME.yaw + (DANCE.yaw - HOME.yaw) * go + .25 * go * Math.sin(t * 2), walk: step(.1, 1.1) + step(6.4, 7.5), dance: hold(t, [1.3, 6.4], .8), clap: 0, offer: 0, curtsy: 0, joy: 1 });
    if (passed(2.2) || passed(4.4)) instruments.onTap();
  } }], { ready: ready(() => serve), react: () => instruments.onTap(), block: closeUps.block });

  const CUES = [[.3, () => sound('door')], ...[1, 2.6, 4.2].map(at => [at, () => sound('steps')]), [S.ask[0], () => sound('miner-call')], [S.peep[0], () => sound('bed')], [F.wake + .2, () => sound('bed')], [S.hello[0], () => sound('hello')], [S.tell[0], () => sound('hello')], [S.invite[0], () => sound('miner-call')], [S.cheer[0], () => sound('reveal')], [S.serve[0] + .4, () => food.onTap()], [S.serve[0] + 3, () => sound('dishes')],
    ...[.5, 2.6, 4.7].map(at => [F.music + at, () => instruments.onTap()]), ...[.4, 2.5, 4.6].map(at => [F.dance + at, () => instruments.onTap()]), [F.dance + 1.4, () => sound('reveal')], [S.warn[0], () => sound('miner-call')], [S.nod[0], () => sound('hello')], [S.wave[0], () => sound('hello')], [S.wave[0] + 2, () => sound('miner-call')]];
  const at = (set, i) => { const [x, z, yaw] = PLACES[set][i]; return { x, z, yaw }; }, clear = { walk: 0, wave: 0, cheer: 0, clap: 0, talk: 0, nod: 0, point: 0, shake: 0, think: 0, lean: 0, wow: 0, look: 0, joy: 0, sit: 0, eat: 0, dance: 0 };
  function act(t, passed) {
    const during = (a, b, edge = .8) => between(t, a, b, edge), on = (step, edge = .8, late = 0) => hold(t, [step[0] + late, step[1]], edge), shown = { weight: 1, ...HOME, look: 0 };
    lying = t < F.wake ? 1 : 0; front.visible = t < F.swept; cottage.entrance.object.visible = t < F.swept; beat = t < F.soup ? 0 : 1;
    if (t >= F.soup && t < F.warn) { // supper, then music
      beat = t < F.music ? .15 : .55 + .45 * during(F.music + .4, F.warn - .2, 1);
      supper((i, eat) => (DINNER_CAST[i].dancer ? {} : { clap: t < F.music ? 0 : hold(t, [F.music + 1 + i * .2, F.warn - .5], .9), eat: t < F.music ? eat : 0 }));
      if (t < F.music) Object.assign(shown, { yaw: 1.15, offer: on(S.serve), joy: 1, talk: during(S.serve[0], S.serve[0] + 2, .3) });
      else if (t < F.dance) Object.assign(shown, { x: -.15, z: 1.3, yaw: -.75, clap: on(S.clap), joy: 1 });
      else Object.assign(shown, { ...DANCE, yaw: DANCE.yaw + .45 * Math.sin((t - F.dance) * 1.1), dance: on(S.dance, 1), joy: 1 });
    } else dwarfs.forEach((one, i) => {
      const next = { weight: 1, ...clear };
      if (t < F.swept) { const d = 5.6 - ENTER * t + ORDER[i] * 1.08, z = -.2 + (d > .8 ? d : Math.max(0, d + .8) ** 2 / 3.2); Object.assign(next, { x: -.05 - .25 * smooth((2.4 - z) / 2.4) + .1 * Math.sin(i * 2), z, yaw: Math.PI, walk: smooth((d + .7) / 1.2), look: .45 * Math.sin(t * 1.1 + i * 1.3), wow: .8 * smooth((2.9 - z) / .8) }); }
      else if (t < F.found) Object.assign(next, at('swept', i), { wow: i ? on(S.wonder, .6, i * .15) : 0, lean: i % 2 ? .7 * on(S.wonder, .9) : 0, think: i && i % 2 === 0 ? on(S.wonder, .9, .6) : 0, talk: i ? 0 : during(...S.ask, .3), point: i ? 0 : on(S.ask, .8), look: .4 * Math.sin(t * .9 + i * 2) });
      else if (t < F.wake) Object.assign(next, at('found', i), { lean: .8 * on(S.peep, 1, i * .2), wow: on(S.peep, .6, i * .2), joy: 0, look: .3 * during(F.found + 3, F.wake - .5, 1) * (i % 2 ? 1 : -1) });
      else if (t < F.soup) Object.assign(next, at('round', i), { wave: Math.max(i % 2 ? on(S.hello, .8, i * .15) : 0), joy: t > S.calm[0] - 1 && t < F.tell || t > F.stay ? 1 : 0, nod: t > F.tell && t < F.stay ? .6 * on([F.tell + 2, F.stay - .6], .8, i * .3) : 0, talk: i === 4 ? during(...S.invite, .3) : 0, cheer: i % 2 || i === 0 ? on(S.cheer, .7, i * .12) : 0, clap: i % 2 === 0 && i > 0 && i !== 4 ? on(S.cheer, .7, .1 * i) : 0 });
      else if (t < F.friends) Object.assign(next, at('round', i), { talk: i ? 0 : during(...S.warn, .3), shake: i ? 0 : on([S.warn[0] + 1.6, S.warn[1]], .6), point: i ? 0 : on([S.warn[0] + .2, S.warn[1]], .8), nod: i ? on(S.warn, .8, i * .2) : 0 });
      else Object.assign(next, at('friends', i), { wave: on(S.wave, .8, i * .14), joy: 1 });
      Object.assign(pose[i], next);
    });
    if (t < F.wake) Object.assign(shown, { x: LONG_BED.x, z: LONG_BED.z + 1.05, yaw: -Math.PI / 2, sleep: 1 });
    else if (t < F.soup) Object.assign(shown, { x: -.45, z: -1.15, yaw: t < F.stay ? .1 : .45, fear: .8 * on(S.fright), relief: on(S.calm), sad: during(F.tell + .4, F.stay + .6, 1), talk: during(...S.tell, .3), heart: on([S.tell[0] + .4, S.tell[1]], .9), joy: t > F.stay ? 1 : 0, curtsy: on(S.thanks) });
    else if (t >= F.friends) Object.assign(shown, { x: 0, z: 1.2, yaw: 0, wave: on(S.wave, .9), joy: 1 });
    else if (t >= F.warn) Object.assign(shown, { x: -.25, z: -.85, yaw: -.55, nod: on(S.nod, .6), joy: during(S.nod[0], F.friends, .5), lean: .3 * on(S.warn, .9) });
    Object.assign(hero.travel, { walk: 0, wave: 0, offer: 0, clap: 0, curtsy: 0, dance: 0, sleep: 0, fear: 0, relief: 0, sad: 0, talk: 0, heart: 0, joy: 0, nod: 0, lean: 0 }, shown);
    playCues(CUES, passed);
  }
  const step = z => COTTAGE.floor * smooth((COTTAGE.front + .48 - z) / .66);
  function update(dt) {
    time += dt; closeUps.update(dt); serve.update(dt); dance.update(dt);
    if (!film.playing && !serve.active && !dance.active) { beat += Math.max(-dt, Math.min(dt, (reducedMotion() ? 0 : .2) - beat)); supper(); Object.assign(hero.travel, { weight: 1, ...HOME, walk: 0, offer: 0, clap: 0, dance: 0, curtsy: 0, joy: 1 }); }
    hero.update(dt); hero.object.rotation.z = lying ? Math.PI / 2 : 0;
    if (lying) hero.object.position.y = LONG_BED.deck + .62; else hero.object.position.y += step(hero.object.position.z);
    dwarfs.forEach((one, i) => { Object.assign(one.travel, pose[i]); one.update(dt); one.object.position.y += step(one.object.position.z) - (SCALE - 1) * one.rig.joints.get('hips').position.y * pose[i].sit; });
    props.forEach(one => one.update(dt)); cottage.smoke.update(dt); broom.update(dt, 0); instruments.update(dt, beat); shadows.update(dt);
  }
  function restore() {
    closeUps.reset(); serve.reset(); dance.reset(); time = lying = 0; beat = .2; front.visible = false; cottage.entrance.object.visible = true;
    [hero, ...dwarfs, ...props, instruments, broom].forEach(one => one.reset()); shadows.reset(); update(0);
  }
  const film = createCottageDinnerFilm({ act, reset: restore, start() { restore(); front.visible = true; cottage.entrance.update(2, { storyOpen: .8 }); } });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, DINNER_CLOSE_UPS, () => film.playing || serve.active || dance.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, update, reset, tapTargets: [{ ...hero, ...serve.target }, ...[...dwarfs, cottage.entrance, cottage.dining, cottage.hearth, food].map(closer), { ...instruments, ...dance.target }].map(toTapTarget) }), { watch: film });
}
