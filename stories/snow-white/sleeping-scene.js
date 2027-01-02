import { createPart, playCues, withCloseUps } from '../../core/blocking.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createFawn, createRabbit } from './animals.js';
import { createStorySound } from './audio.js';
import { createSnowWhite } from './characters.js';
import { createDwarf, DWARFS } from './dwarfs.js';
import { metadata } from './metadata.js';
import { GARDEN_MUSIC } from './music.js';
import { createPrince } from './prince.js';
import { clearingGround, createGlassRest, createSleepingClearing, REST } from './sleeping-clearing.js';
import { createSleepingPrincessFilm, SLEEPING_FILM as F, SLEEPING_STEPS as S } from './sleeping-princess-watch.js';
import { createWonders } from './wonders.js';

// Scene 9, "The Sleeping Princess". The child finds the prince at the glass bed among the seven
// dwarfs. A tap on him: he offers his help. A tap on her: light plays over the glass and her
// friends promise to stay. She never wakes here: that belongs to scene 10.
export { clearingGround };
export const SLEEPING_POSE = { position: [.18, 3.94, 7.25], target: [0, 1.26, 0] };
const HOME = Object.freeze({ x: 1.2, z: 0, yaw: .05 }), PRINCE = Object.freeze({ x: 1.59, z: 2.22, yaw: -2.52 }), ASK = Object.freeze({ x: .25, z: 2.45, yaw: 1.5 });
export const VIGIL_CAST = Object.freeze([[-2.66, 1], [-1.9, -1.94], [-.68, -2.28], [.67, -2.28], [1.98, -1.8], [2.74, -.56], [-2.6, -.62]].map(([x, z]) => Object.freeze({ x, z, yaw: Math.atan2(-x, -z) })));
const RABBIT = Object.freeze({ x: -3.15, z: 2.75, yaw: 2.2 }), FAWN = Object.freeze({ x: 3.35, z: 1.15, yaw: -1.9 });
const view = (duration, ...keys) => Object.freeze({ duration, absolute: true, fromPose: true, keys });
export const SLEEPING_WONDERS = Object.freeze({
  help: view(8, { t: 1.4, look: [1.2, 1.35, 1.8], angle: -.55, distance: 4.4, height: .8 }, { t: 6.3, look: [1.1, 1.3, 1.7], angle: -.3, distance: 4.7, height: 1 }),
  friends: view(7.8, { t: 1.4, look: [-.5, 1.25, 0], angle: .15, distance: 4.3, height: 1.6 }, { t: 3.8, look: [-.4, 1.25, 0], angle: -.05, distance: 4.3, height: 1.6 }, { t: 6.1, look: [0, 1.1, 0], angle: -.15, distance: 6.2, height: 2.4 }),
});
const near = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, from: SLEEPING_POSE });
export const SLEEPING_CLOSE_UPS = Object.freeze({ 'clearing-butterflies': near([-4.05, 1, 1.8], .2, 3.6, .9), 'vigil-rabbit': near([RABBIT.x, .55, RABBIT.z], .2, 3.4, .9), fawn: near([FAWN.x, .95, FAWN.z], .1, 3.8, .9) });

export function createSleepingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true }), cast = createSceneKit(THREE, scene);
  const lights = setupSceneLighting(THREE, scene, { sky: 0xc3d9dc, fog: [26, 95], fogColor: 0xd0dfd2, hemisphere: [0xfff0da, 0x7d9486, 1.85], sun: { color: 0xffe2bb, intensity: 1.95, position: [-6, 11, 7] } }), { sun, hemisphere } = lights;
  const sound = createStorySound(audio), clearing = createSleepingClearing(THREE, scene, kit, sound), rest = createGlassRest(THREE, scene, kit, sound);
  const hero = createSnowWhite(THREE, scene, cast, { ...HOME, sound }), dwarfs = DWARFS.map((spec, i) => createDwarf(THREE, scene, cast, spec, { ...VIGIL_CAST[i], watching: true, sound })), prince = createPrince(THREE, scene, cast, { ...PRINCE, sound });
  const rabbit = createRabbit(THREE, scene, cast, { id: 'vigil-rabbit', ...RABBIT, sound }), fawn = createFawn(THREE, scene, cast, { ...FAWN, sound }), things = [hero, prince, ...dwarfs, rabbit, fawn, clearing.butterflies];
  const template = createStoryScene({ ...metadata.scenes.find(one => one.id === 'sleeping-princess'), renderScene: scene, ...SLEEPING_POSE, lookUpLimit: 55, orbitGround: clearingGround });
  mergeColoredParts(THREE, scene);
  const shadows = createSunShadows({ THREE, scene }, sun, { center: [0, .4], half: 8, height: .05, intensity: .5, keep: node => !/grass|stems|leaves|petals|centers|Clouds|hills|butterfly|Sunbeam|glints|fireflies|halo|Vigil flower/i.test(`${node.name} ${node.parent?.name}`) });
  const closeUps = createCloseUps(), tint = { day: new THREE.Color(0xfff0da), night: new THREE.Color(0x8ea6dc), sun: new THREE.Color(0xffe2bb), moon: new THREE.Color(0xa9bcf0) }, pose = {}; let clock = 0;
  const calm = () => {
    Object.assign(pose, { glow: 0, night: 0, glass: true, prince: true }); for (const one of [prince, ...dwarfs]) for (const key of Object.keys(one.travel)) one.travel[key] = 0;
    Object.assign(prince.travel, { weight: 1, ...PRINCE, heart: .25, joy: .6 }); dwarfs.forEach((one, i) => Object.assign(one.travel, { weight: 1, ...VIGIL_CAST[i], watch: .72, hope: .5 + .08 * (i % 3) })); fawn.nuzzle = 0;
  };
  const turnTo = (i, x, z) => Math.atan2(x - VIGIL_CAST[i].x, z - VIGIL_CAST[i].z), toward = (a, b, u) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;

  const ready = () => !film.playing && !closeUps.active && !reducedMotion();
  const help = createWonders([{ duration: 7.8, plan: SLEEPING_WONDERS.help, start() { sound('guide'); }, end: calm, act(t, passed) {
    Object.assign(prince.travel, { weight: 1, ...PRINCE, yaw: toward(PRINCE.yaw, -1.5, hold(t, [3.2, 7], .9)), bow: hold(t, [.5, 2.3], .7), heart: .25 + .75 * hold(t, [2.3, 4.1], .8), offer: hold(t, [4, 6.4], .8), talk: between(t, 2.6, 5.6, .3), joy: .6 });
    dwarfs.forEach((one, i) => Object.assign(one.travel, { weight: 1, ...VIGIL_CAST[i], yaw: toward(VIGIL_CAST[i].yaw, turnTo(i, PRINCE.x, PRINCE.z), (i % 2 ? .35 : .55) * hold(t, [1 + i * .12, 7], .9)), watch: .72, hope: .5 + .08 * (i % 3) + .3 * hold(t, [3, 7.2], 1), nod: hold(t, [4.6 + i * .1, 6.4], .6) }));
    if (passed(2.6)) sound('guide'); if (passed(4.8)) sound('relief');
  } }], { ready: () => ready() && !friends.active, react: () => prince.onTap(), block: closeUps.block });
  const friends = createWonders([{ duration: 7.6, plan: SLEEPING_WONDERS.friends, start() { sound('gem'); }, end: calm, act(t, passed) {
    pose.glow = hold(t, [.3, 6], 1); dwarfs.forEach((one, i) => { const heart = hold(t, [2.6 + i * .15, 6.8], .9); Object.assign(one.travel, { weight: 1, ...VIGIL_CAST[i], watch: .72, hope: (.5 + .08 * (i % 3)) * (1 - heart), heart }); });
    fawn.nuzzle = hold(t, [1, 6], 1); if (passed(3)) sound('relief'); if (passed(5)) rabbit.onTap();
  } }], { ready: () => ready() && !help.active, react: () => rest.onTap(), block: closeUps.block });

  // They come in from the edge of the clearing. Oak later walks round the foot of the bed to the prince.
  const parts = VIGIL_CAST.map(({ x, z, yaw }, i) => createPart([{ at: 0, x: x * 1.3, z: z * 1.3, yaw }, { at: S.gather[0] + i * .12, to: S.gather[1] - .8 + i * .12, x, z, yaw }, { at: F.glass, x, z, yaw },
    ...(i ? [{ at: F.ask + i * .1, yaw: toward(yaw, turnTo(i, PRINCE.x, PRINCE.z), .55) }] : [{ at: S.oak[0], to: S.oak[1], x: ASK.x, z: ASK.z, yaw: ASK.yaw, via: [[-1.5, 2.1]] }, { at: F.garden + 5, yaw: 1 }])]));
  const comes = createPart([{ at: 0, x: 4.5, z: 6.2, yaw: -2.6 }, { at: S.come[0], to: S.come[1], x: 2.95, z: 3.9, yaw: -2.4, via: [[3.7, 5]] }, { at: S.stop[0], to: S.stop[1], x: PRINCE.x, z: PRINCE.z, yaw: PRINCE.yaw }, { at: F.answer - .1, yaw: -1.45 }, { at: S.face, yaw: -2.2 }, { at: F.garden - .2, yaw: -1.2 }, { at: F.hope, yaw: PRINCE.yaw }]);
  const CUES = [[.3, () => sound('steps')], [S.call[0], () => sound('miner-call')], [S.call[0] + 1.6, () => sound('miner-call')], [S.shine[0], () => sound('gem')], [S.shine[0] + 2.6, () => sound('reveal')], [S.doze[0], () => sound('bed')], [S.hop + .4, () => sound('rabbit')], [S.nuzzle[0] + .4, () => sound('fawn')], [F.visit + 4.6, () => sound('bird')], [S.come[0] + .2, () => sound('steps')], [S.come[0] + 2.6, () => sound('steps')], [F.arrive + 3, () => clearing.butterflies.onTap()], [S.wonder[0], () => sound('guide')], [S.tell[0], () => sound('miner-call')], [S.tell[0] + 2.4, () => sound('miner-call')], [S.bow[0], () => sound('hello')], [S.offer[0], () => sound('guide')], [S.talk[0], () => sound('guide')], [S.talk[0] + 2.2, () => sound('guide')], [S.cheer[0], () => sound('hello')], [S.promise[0], () => sound('relief')]];
  function act(t, passed) {
    const dt = Math.max(0, t - clock); clock = t; const during = (a, b, edge = .8) => between(t, a, b, edge), on = (step, edge = .8) => hold(t, step, edge), hope = smooth(span(t, S.hope));
    Object.assign(pose, { glass: t >= F.glass, prince: t >= F.arrive, night: t >= F.night && t < F.visit ? 1 : 0, glow: Math.max(on(S.shine, 1.3), .7 * during(S.promise[0], F.end + 1, 1.4)) });
    Object.assign(prince.travel, { weight: 1, ...comes.move(t, dt), look: .45 * during(F.arrive + .8, F.arrive + 3.4, .9), wow: on([F.ask + 1, F.ask + 2.8], .6), sad: during(...S.moved, .9), talk: Math.max(during(...S.wonder, .3), during(...S.offer, .3), during(...S.talk, .3)), heart: Math.max(on(S.moved, .9), on(S.promise, 1)), bow: on(S.bow, .8), offer: on([S.offer[0], S.offer[1]], .8), point: on(S.point, .9), joy: during(F.bow, F.end + 1) });
    dwarfs.forEach((one, i) => {
      const wait = i * .18, oak = i === 0, doze = (i === 1 || i === 3 || i === 6) ? on(S.doze, 1.2) : 0, heart = Math.max(on([S.hearts[0] + wait, S.hearts[1]], .9), .9 * on([S.promise[0] + wait, S.promise[1]], .9));
      Object.assign(one.travel, { weight: 1, ...parts[i].move(t, dt), watch: .72 * during(S.gather[1] - .4, F.end + 1, 1) * (1 - doze) * (oak ? 1 - during(S.oak[0], F.hope + .6, .8) : 1), hope: .7 * hope * (1 - heart) * (oak ? during(F.hope, F.end + 1, 1) : 1), heart, sad: during(...S.sad, 1), wow: 0,
        talk: Math.max((i % 3 ? 0 : 1) * during(S.call[0] + wait, S.call[1], .3), oak ? during(...S.tell, .3) : 0), reach: 0, rest: .6 * doze, point: 0, offer: oak ? .7 * on([S.tell[0], S.tell[0] + 3], .9) : 0, nod: on([S.nod[0] + wait, S.nod[1]], .6), cheer: (i % 3 === 1 ? .8 : 0) * on([S.cheer[0] + wait, S.cheer[1]], .9), clap: (i % 3 === 2 ? 1 : 0) * on([S.cheer[0] + wait, S.cheer[1]], .9), joy: during(F.hope, F.end + 1) });
    });
    if (passed(S.hop)) { rabbit.place({ x: -3.9, z: 3.5, yaw: 2.2 }); rabbit.go({ x: -1.45, z: 1.5, yaw: 2.9 }); fawn.place({ x: 4.3, z: 2.6, yaw: -2.2 }); fawn.go(FAWN); } if (passed(F.arrive)) rabbit.place(RABBIT);
    rabbit.up = during(F.visit + 2.6, F.arrive - .2, .9); fawn.nuzzle = on(S.nuzzle, 1); playCues(CUES, passed);
  }
  function update(dt) {
    closeUps.update(dt); help.update(dt); friends.update(dt);
    const { night } = pose; hemisphere.intensity = 1.85 - 1.05 * night; hemisphere.color.lerpColors(tint.day, tint.night, night); sun.intensity = 1.95 - 1.25 * night; sun.color.lerpColors(tint.sun, tint.moon, night);
    rest.panes.visible = rest.rails.visible = pose.glass; prince.object.visible = pose.prince;
    Object.assign(hero.travel, { weight: 1, ...HOME, sleep: 1 }); things.forEach(one => one.update(dt)); hero.object.rotation.z = Math.PI / 2; hero.object.position.y = REST.deck + .62;
    for (const one of [prince, ...dwarfs]) one.object.position.y += clearingGround(one.object.position.x, one.object.position.z);
    rest.update(dt, pose.glow, night); shadows.update(dt);
  }
  function restore() { closeUps.reset(); help.reset(); friends.reset(); clock = 0; comes.reset(); parts.forEach(one => one.reset()); things.forEach(one => one.reset()); rest.reset(); calm(); shadows.reset(); update(0); }
  const film = createSleepingPrincessFilm({ act, reset: restore, start() { restore(); act(0, () => false); update(0); } });
  const reset = () => film.reset();
  reset();
  // The clear panes stay out of the pick root, so a tap through the glass reaches the princess.
  const bed = { ...toTapTarget(rest), pickObject: rest.frame }, closer = withCloseUps(closeUps, SLEEPING_CLOSE_UPS, () => film.playing || help.active || friends.active);
  return Object.assign(template.complete({ music: GARDEN_MUSIC, update, reset, tapTargets: [toTapTarget({ ...hero, ...friends.target }), ...dwarfs.map(toTapTarget), toTapTarget({ ...prince, ...help.target }), bed, ...[clearing.butterflies, rabbit, fawn].map(closer).map(toTapTarget)] }), { watch: film });
}
