import { createPart, playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createRabbit, createSongbird } from './animals.js';
import { createStorySound } from './audio.js';
import { createSnowWhite } from './characters.js';
import { COTTAGE, cottageClear, cottageGround, createCottage, createCottageBroom, LONG_BED } from './cottage.js';
import { createSnowForest } from './forest.js';
import { COTTAGE_FILM as F, COTTAGE_STEPS as S, createLittleCottageFilm } from './little-cottage-watch.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createWonders } from './wonders.js';

// Scene 4, "The Little Cottage". Taps on Snow White take turns: she sweeps and twirls with the
// broom, or admires the seven little places at the table. A tap on the broom always sweeps.
export { cottageGround };
export const COTTAGE_POSE = { position: [.28, 3.15, 7.1], target: [.1, 1.15, -.35] };
const HOME = Object.freeze({ x: -.1, z: -.65, yaw: .1 }), TAU = Math.PI * 2;
const view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const COTTAGE_WONDERS = Object.freeze({
  sweep: view(7.4, { t: 1.4, look: [0, 1.15, -.5], angle: .15, distance: 4.6, height: 1 }, { t: 5.6, look: [0, 1.25, -.5], angle: -.15, distance: 4.5, height: .9 }),
  table: view(6.6, { t: 1.5, look: [1.45, 1.2, -.1], angle: .05, distance: 4.7, height: 1.2 }, { t: 4.8, look: [1.55, 1.15, -.1], angle: .2, distance: 4.4, height: 1.1 }),
});
const near = (look, angle, distance, height, more) => closeUpPlan({ look, angle, distance, height, from: COTTAGE_POSE, ...more });
export const COTTAGE_CLOSE_UPS = Object.freeze({
  ...Object.fromEntries([0, 1, 2, 3].map(i => [`bed-${i + 1}`, near([-4.6 + i * 1.3, .8, -3.2], .3 - i * .05, 3.4, 1.7)])), 'bed-5': near([-4.6, .8, -.9], .35, 3.4, 1.6), 'bed-6': near([-3.4, .8, -.9], .25, 3.4, 1.6), 'bed-7': near([-2.1, .8, -.5], .2, 3.5, 1.6),
  'cottage-hearth': near([3.6, 1.1, -3.3], -.1, 3.6, .8), 'dining-table': near([2.7, .95, .15], 0, 3.6, 1.3),
});

export function createCottageScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, { sky: 0x9aabc1, fog: [22, 88], fogColor: 0x9faeb8, hemisphere: [0xe2e0de, 0x9d806e, 1.6], sun: { color: 0xffc69b, intensity: 1.55, position: [-7, 9, 5] } });
  createSnowForest(THREE, scene, kit, { dense: true, dusk: true, clear: cottageClear });
  const sound = createStorySound(audio), cottage = createCottage(THREE, scene, kit, sound, { facade: true, lit: true }), hero = createSnowWhite(THREE, scene, cast, { ...HOME, cloak: true, sound }), broom = createCottageBroom(THREE, scene, cast, hero, sound);
  const rabbit = createRabbit(THREE, scene, cast, { id: 'cottage-rabbit', x: -2.7, z: 5.5, yaw: .48, color: 0xa58a72, sound }), bird = createSongbird(THREE, scene, cast, { id: 'cottage-songbird', x: 3.3, z: 5.2, yaw: -.4, color: 0x849bbd, sound });
  const props = [...cottage.beds, cottage.dining, cottage.hearth, rabbit, bird], { front } = cottage;
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'little-cottage'), renderScene: scene, ...COTTAGE_POSE, turnLimit: .4, lookUpLimit: 20, lookDownLimit: 20, orbitGround: cottageGround });
  mergeColoredParts(THREE, scene);
  // The house itself throws no shadow, or the whole room would lie in the shade of its roof.
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, 2.6], half: 9, height: .1, intensity: .45, keep: node => { for (let n = node; n; n = n.parent) { if (/^(Dwarf bed|Seven place|Cottage hearth|Cottage entrance)/.test(n.name)) return !/flame|steam/.test(node.name); if (/^(Seven Dwarfs cottage|Snow White woodland)/.test(n.name) || /orest|rees|crowns|Swept|hills|Clouds/.test(n.name)) return false; } return true; } });
  const closeUps = createCloseUps(), ready = () => !film.playing && !closeUps.active && !reducedMotion();
  let sweeping = 0, open = .78, lying = 0, clock = 0;
  const calm = () => { resetTravel(hero.travel); sweeping = 0; };
  function actSweep(t, passed) {
    const go = hold(t, [.1, 5.4], .8); sweeping = go;
    Object.assign(hero.travel, { weight: 1, ...HOME, yaw: HOME.yaw + TAU * smooth(span(t, [2.6, 5])), sweep: go, dance: 0, joy: 1, curtsy: hold(t, [5.9, 6.8], .5) });
    for (const at of [.3, 1.7, 3.1]) if (passed(at)) sound('sweep'); if (passed(5.9)) sound('relief');
  }
  const sweep = { duration: 7.2, plan: COTTAGE_WONDERS.sweep, end: calm, act: actSweep };
  const wonders = createWonders([sweep, { duration: 6.4, plan: COTTAGE_WONDERS.table, start() { sound('hello'); }, end: calm, act(t, passed) {
    Object.assign(hero.travel, { weight: 1, ...HOME, yaw: HOME.yaw + 1.25 * hold(t, [.2, 5.4], .9), point: hold(t, [1, 4.2], .8), wow: hold(t, [1, 2.6], .5), joy: 1, nod: hold(t, [2.8, 4.6], .5) });
    if (passed(1.4)) cottage.dining.onTap();
  } }], { ready: () => ready() && !brush.active && !hero.busy, react: () => hero.onTap(), block: closeUps.block });
  const brush = createWonders([sweep], { ready: () => ready() && !wonders.active && !hero.busy, react: () => sound('sweep'), block: closeUps.block });

  const bedside = { x: LONG_BED.x + 1.3, z: -.15 }, walk = createPart([{ at: 0, x: 3.9, z: 12.4, yaw: 2.9 }, { at: S.walk[0], to: S.walk[1], x: 2.1, z: 7.6, yaw: -2.7 }, { at: S.arrive[0] - .01, x: 2.1, z: 7.6, yaw: -2.7 }, { at: S.arrive[0], to: S.arrive[1], x: -.05, z: 5, yaw: 3.1, via: [[1, 6.3]] }, { at: F.knock, x: -.05, z: 4.55, yaw: 3.1 }, { at: S.enter[0], to: S.enter[1], x: -.05, z: 2.1, yaw: 3.1 }, { at: F.chairs, x: .35, z: 1.25, yaw: 1.5 }, { at: F.bowls, x: .72, z: .35, yaw: 1.45 }, { at: S.beds[0] - .01, x: .6, z: 1, yaw: -1.9 }, { at: S.beds[0], to: S.beds[1], x: -.55, z: .35, yaw: -2.35 }, { at: F.tidy, ...HOME }, { at: F.sweep + 3.4, yaw: .9 }, { at: F.short, x: -.75, z: -1.75, yaw: 2.5 }, { at: F.right, ...bedside, yaw: -1.35 }, { at: F.asleep, x: LONG_BED.x, z: LONG_BED.z + 1.05, yaw: -Math.PI / 2 }]);
  const CUES = [[.4, () => sound('steps')], [3, () => sound('steps')], [5, () => rabbit.onTap()], [F.found + 1, () => sound('steps')], [F.found + 3, () => bird.onTap()], [S.see[0], () => sound('reveal')], [S.knock[0] + .2, () => sound('knock')], [S.call[0], () => sound('hello')], [S.open, () => sound('door')], [S.enter[0], () => sound('steps')], [S.wonder[0], () => sound('reveal')], [S.bowls[0] + .6, () => sound('dishes')],
    [S.count[0], () => cottage.beds[0].onTap()], [S.count[0] + .6, () => cottage.beds[2].onTap()], [S.count[0] + 1.2, () => cottage.beds[5].onTap()], [S.laugh[0], () => sound('relief')], [S.sweep[0] + .5, () => sound('sweep')], [S.sweep[0] + 2.2, () => sound('sweep')], [S.sweep[0] + 3.9, () => sound('sweep')], [S.look[0], () => cottage.beds[3].onTap()], [S.pat[0] + .8, () => cottage.beds[6].onTap()], [S.happy[0], () => sound('relief')], [F.asleep + 1, () => sound('fire')], [F.asleep + 3, () => sound('bed')]];
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t; const during = (a, b, edge = .8) => between(t, a, b, edge), spot = walk.move(t, dt);
    sweeping = hold(t, S.sweep, .9); lying = t >= S.sleep ? 1 : 0; front.visible = t < F.chairs; open = t < S.open ? 0 : t < F.chairs ? .8 : .78;
    Object.assign(hero.travel, { weight: 1, ...spot, sad: .9 * during(0, F.found + 2, 1), look: .35 * during(2, 4.4, 1) - .3 * during(F.peep + 1.6, F.peep + 3, .6) + .35 * during(S.count[0] + 1, S.count[1], .8), rest: .5 * during(3.6, 6.4, .8) + hold(t, S.yawn, .7), wow: Math.max(hold(t, S.see, .7), hold(t, S.wonder, .7), .9 * hold(t, [S.count[0], S.count[0] + 2], .6)),
      offer: Math.max(hold(t, S.knock, .5) * (.75 + .25 * Math.sin((t - S.knock[0]) * 8)), .8 * hold(t, S.pat, .7)), talk: Math.max(during(...S.call, .3), during(S.laugh[0], S.laugh[1], .3)), lean: Math.max(hold(t, S.lean, .8), .7 * hold(t, S.bowls, .9), .8 * hold(t, S.look, .8), .7 * hold(t, S.pat, .7)), point: Math.max(hold(t, S.point, .8), hold(t, S.count, .7)),
      hips: hold(t, S.hips, .7), nod: hold(t, S.nod, .5), think: hold(t, [S.look[0] + .6, S.shake[1]], .7), shake: hold(t, S.shake, .6), clap: hold(t, S.happy, .6), heart: hold(t, [S.bowls[0] + 1.4, S.bowls[1]], .8), joy: during(F.chairs, F.short, 1) + during(F.right, F.end), sweep: sweeping, sleep: lying });
    playCues(CUES, passed);
  }
  const deck = LONG_BED.deck + .62;
  function settle(dt) {
    hero.update(dt);
    if (lying) { hero.object.rotation.z = Math.PI / 2; hero.object.position.y = deck; } else { hero.object.rotation.z = 0; hero.object.position.y += COTTAGE.floor * smooth((COTTAGE.front + .48 - hero.object.position.z) / .66); }
  }
  function restore() {
    closeUps.reset(); wonders.reset(); brush.reset(); walk.reset(); clock = sweeping = lying = 0; open = .78; front.visible = false;
    [hero, broom, cottage.entrance, ...props].forEach(one => one.reset()); cottage.entrance.update(1, { storyOpen: open }); settle(0); broom.update(0, 0); shadows.reset();
  }
  const film = createLittleCottageFilm({ act, reset: restore, start() { restore(); cottage.entrance.reset(); front.visible = true; open = 0; } });
  const reset = () => film.reset();
  reset();
  const closer = withCloseUps(closeUps, COTTAGE_CLOSE_UPS, () => film.playing || wonders.active || brush.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, reset, tapTargets: [{ ...hero, ...wonders.target }, { ...broom, ...brush.target }, cottage.entrance, ...props.map(closer)].map(toTapTarget),
    update(dt) { closeUps.update(dt); wonders.update(dt); brush.update(dt); settle(dt); broom.update(dt, sweeping); cottage.entrance.update(dt, { storyOpen: open }); cottage.smoke.update(dt); props.forEach(one => one.update(dt)); shadows.update(dt); } }), { watch: film });
}
