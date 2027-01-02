import { playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createButterflies, createSongbird } from './animals.js';
import { createStorySound } from './audio.js';
import { createMineCart, createMineValley, createOreStation, createSortingBench, mineGround } from './crystal-mine.js';
import { createDwarf, DWARFS } from './dwarfs.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createSevenDwarfsFilm, MINE_FILM as F, MINE_STEPS as S } from './seven-dwarfs-watch.js';
import { createWonders } from './wonders.js';

// Scene 5, "The Seven Dwarfs". All seven work in the mine yard. A tap on a dwarf takes the camera
// to them; a tap on the cart rolls it along the rails while everybody cheers.
export { mineGround };
export const MINE_POSE = { position: [1, 3.5, 7.1], target: [-.15, 1, -.2] };
export const MINE_WONDERS = Object.freeze({ cart: Object.freeze({ duration: 7, absolute: true, fromPose: true, keys: [{ t: 1.5, look: [-4.5, .8, -.2], angle: .6, distance: 4.6, height: 1.1 }, { t: 4, look: [-4.3, .85, 1], angle: .75, distance: 4.9, height: 1.2 }, { t: 5.6, look: [-.5, 1, .15], angle: .2, distance: 5.9, height: 1.9 }] }) });
// Seven coworkers round the middle. The cart is on the west side and the work faces are low, so
// the camera can turn all around.
export const MINE_CAST = Object.freeze([{ x: -2.45, z: -1.55, yaw: .35 }, { x: -.45, z: -2.35, yaw: .05 }, { x: 1.72, z: -1.52, yaw: -.22 }, { x: 3, z: .35, yaw: -.75 }, { x: 2.3, z: 1.95, yaw: -1.9 }, { x: -.15, z: 1.8, yaw: 1.9 }, { x: -2.72, z: 1.12, yaw: .4 }].map(Object.freeze));
const near = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, from: MINE_POSE });
export const MINE_CLOSE_UPS = Object.freeze({
  oak: near([-2.4, .95, -1.5], .55, 3, .6), pip: near([-.45, .9, -2.3], .1, 3, .6), flint: near([1.7, .9, -1.5], -.15, 3.1, .7), moss: near([3, .9, .35], .05, 3.1, .7), berry: near([2.3, .9, 1.95], -.9, 3.1, .6), pebble: near([-.1, .9, 1.8], .95, 3, .6), spark: near([-2.7, .9, 1.1], .4, 3, .6),
  'oak-crystals': near([-2.1, .6, -.7], .2, 3, .9), 'flint-crystals': near([1.5, .6, -.6], 0, 3, .9), 'moss-crystals': near([2.3, .6, .9], -.2, 3, .9), 'sorting-bench': near([1.05, .8, 1.35], .1, 3, 1), 'mine-songbird': near([5.6, 1.25, 1.6], -.2, 3.3, .6),
});
const ROAD = createPathMover([[0, 0, -15], [0, 0, -11.5], [-.9, 0, -6], [-1.1, 0, -2], [-.9, 0, 3], [-.3, 0, 8], [.9, 0, 12.8]], { smoothing: .5 }), GAP = 1.15, PACE = .9;
const ORDER = [6, 1, 0, 4, 2, 3, 5]; // Spark goes first with the lantern

export function createMineScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0xb9d5df, fog: [25, 88], fogColor: 0xcbded8, hemisphere: [0xf1eee0, 0x7c8977, 1.95], sun: { color: 0xffe2bb, intensity: 2.05, position: [8, 13, 5] } });
  createMineValley(THREE, scene, kit);
  const sound = createStorySound(audio), dwarfs = DWARFS.map((spec, i) => createDwarf(THREE, scene, cast, spec, { ...MINE_CAST[i], mining: true, sound })), ores = [['oak-crystals', -2.12, -.68, 0x88d5dc], ['flint-crystals', 1.52, -.63, 0xbf9be2], ['moss-crystals', 2.3, .91, 0x83c0a0]].map(([id, x, z, color]) => createOreStation(THREE, scene, kit, { id, x, z, color, sound }));
  const cart = createMineCart(THREE, scene, kit, sound), bench = createSortingBench(THREE, scene, kit, sound), bird = createSongbird(THREE, scene, cast, { id: 'mine-songbird', x: 5.6, z: 1.6, yaw: -.9, color: 0x5f9fb0, sound }), butterflies = createButterflies(THREE, scene, [[5.4, 1.1, 4.2], [-6.9, 1.2, 4.6], [5.6, 1.3, -3.4]], { name: 'Mine butterflies' });
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'seven-dwarfs'), renderScene: scene, ...MINE_POSE, orbitGround: mineGround, lookUpLimit: 55 });
  mergeColoredParts(THREE, scene);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, 1.5], half: 10, intensity: .5, keep: node => !/pines|Mountain|clouds|grass|stones|rocks|butterflies|spark|dome|Mining railway/i.test(node.name) });
  const dome = scene.getObjectByName('Sky dome'), day = { sun: sun.color.clone(), power: sun.intensity, fog: scene.fog.color.clone() }, dusk = { sun: new THREE.Color(0xff9a5c), sky: new THREE.Color(0xffc9a0), fog: new THREE.Color(0xe8b99a), white: new THREE.Color(0xffffff) };
  /** 0: morning, 1: sunset. */
  const evening = v => { sun.color.copy(day.sun).lerp(dusk.sun, v); sun.intensity = day.power * (1 - .2 * v); scene.fog.color.copy(day.fog).lerp(dusk.fog, v); dome.material.color.copy(dusk.white).lerp(dusk.sky, v); };
  const closeUps = createCloseUps(), working = dwarfs.map(() => 0); let time = 0, rolling = 0;
  const wonders = createWonders([{ duration: 6.8, plan: MINE_WONDERS.cart, start() { sound('cart'); }, end() { rolling = 0; dwarfs.forEach(one => resetTravel(one.travel)); }, act(t, passed) {
    rolling = hold(t, [.8, 4.4], .9); dwarfs.forEach((one, i) => Object.assign(one.travel, { weight: 1, ...MINE_CAST[i], wave: hold(t, [2.2 + i * .12, 4.8 + i * .1], .7) })); if (passed(2.4)) sound('miner-call');
  } }], { ready: () => !film.playing && !closeUps.active && !reducedMotion(), react: () => cart.onTap(), block: closeUps.block });

  const CUES = [[1, () => sound('miner-call')], [3.4, () => bird.onTap()], [F.work + 2, () => ores[1].onTap()], [S.oak[0], () => sound('hello')], [S.flint[0], () => sound('miner-call')], [S.moss[0], () => sound('hello')], [S.berry[0], () => sound('gem')], [S.count[0] + .4, () => bench.onTap()], [S.count[0] + 3, () => bench.onTap()], [S.pip[0], () => sound('hello')], [S.spark[0], () => sound('miner-call')],
    [F.tap + 1.6, () => ores[0].onTap()], [F.tap + 4, () => ores[0].onTap()], [S.roll[0], () => sound('cart')], [S.cheer[0], () => sound('reveal')], [S.call[0], () => sound('miner-call')], [S.answer[0], () => sound('hello')], ...[0, 1.5, 3, 4.5, 6, 8, 10, 12, 14].map(at => [F.march + .4 + at, () => sound('steps')]), [S.wave[0], () => sound('miner-call')]];
  const GREET = { 0: S.oak, 1: S.pip, 2: S.flint, 3: S.moss, 4: S.berry, 6: S.spark }, near01 = (t, [a, b], edge = .8) => between(t, a, b, edge);
  // The sound falls with the low point of each tool, which follows the dwarf's own phase.
  const TINKS = [[0, F.oak, F.moss], [0, F.tap, F.cart], [2, F.work, F.oak]].flatMap(([i, from, to]) => { const list = []; for (let at = (1.5 * Math.PI - i * .8) / 4.5; at < to; at += Math.PI * 2 / 4.5) if (at >= from) list.push([at, () => sound('mine-tink')]); return list; });
  function act(t, passed) {
    rolling = smooth(span(t, S.roll)); evening(t < F.sunset ? 0 : t < F.march ? .55 : .9);
    dwarfs.forEach((one, i) => {
      const home = MINE_CAST[i], greet = GREET[i] ? near01(t, GREET[i], 1) : 0, cheer = near01(t, [S.cheer[0] + i * .1, S.cheer[1]], .7), call = i === 6 ? near01(t, S.call, .7) : 0, answer = i === 6 ? 0 : near01(t, [S.answer[0] + i * .12, S.answer[1]], .7);
      const pose = { weight: 1, ...home, walk: 0, look: 0, work: Math.max(0, near01(t, [S.work[0] + i * .15, S.work[1]], 1.2) * (1 - greet) * (1 - cheer)), wave: Math.max(greet, answer, call), cheer: 0, joy: Math.max(greet, cheer, answer), nod: i === 5 ? near01(t, S.count, .6) : 0, talk: call, clap: 0 };
      if (i === 5) pose.talk = near01(t, S.count, .3); if (cheer && i !== 6) pose.wave = Math.max(pose.wave, cheer);
      // They look at the camera while we hear their name.
      pose.yaw = home.yaw + (greet ? greet * [-.2, .15, .2, .95, 2, 0, -.2][i] : 0);
      if (t >= F.march) { const { position, yaw } = ROAD.at(PACE * (t - F.march) + 12.9 - ORDER.indexOf(i) * GAP); Object.assign(pose, { x: position[0], z: position[2], yaw, walk: 1, work: 0, wave: i === 6 ? near01(t, S.wave, .8) : i === 1 ? near01(t, [S.wave[0] + 1.2, S.wave[1]], .8) : 0, joy: 1, look: .5 * Math.sin(t * .9 + i * 1.7) }); }
      Object.assign(one.travel, pose);
    });
    playCues(CUES, passed); playCues(TINKS, passed);
  }
  function update(dt) {
    time += dt; closeUps.update(dt); wonders.update(dt);
    dwarfs.forEach((one, i) => { working[i] = film.playing || reducedMotion() ? 0 : .2 + .2 * Math.max(0, Math.sin(time * .65 + i * 1.4)); one.update(dt, { idleWork: working[i] }); });
    ores.forEach((ore, i) => ore.update(dt, dwarfs[[0, 2, 3][i]].activity)); bench.update(dt, Math.max(dwarfs[4].activity, dwarfs[5].activity)); cart.update(dt, rolling); bird.update(dt); butterflies.update(dt); shadows.update(dt);
  }
  function restore() { closeUps.reset(); wonders.reset(); time = rolling = 0; evening(0); [...dwarfs, ...ores, bench, cart, bird, butterflies].forEach(one => one.reset()); shadows.reset(); update(0); }
  const film = createSevenDwarfsFilm({ act, reset: restore, start: restore });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, MINE_CLOSE_UPS, () => film.playing || wonders.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, update, reset, tapTargets: [...[...dwarfs, ...ores, bench, bird].map(closer), { ...cart, ...wonders.target }].map(toTapTarget) }), { watch: film });
}
