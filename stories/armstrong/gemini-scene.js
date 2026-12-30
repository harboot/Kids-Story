import { createGeminiFilm } from './gemini-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { createOrbitFriends } from './gemini-friends.js';
import { createEarth } from './earth.js';
import { CRAFT, createAgena, createCapsule, createSpaceSky } from './gemini.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson, townLook } from './people.js';
import { TAU } from './props.js';

// Scene 5, "The Spinning Spaceship" (16 March 1966): the little capsule with Neil and David Scott
// docks with a silver rocket stage, and then the pair starts to spin, round and round. Neil stays
// calm: he lets go of the stage, fires small thrusters and stops it. Every tap on Neil is the next
// game: things float free, another twirl that he stops, and a hello to the Moon.
export const GEMINI_STEPS = Object.freeze({ arrive: [0, 2.6], dock: 2.8, spin: [3.6, 6], off: [7.4, 9.2], fix: [7.6, 11], cheer: [11.4, 12.8], settle: 13.8 });
const S = GEMINI_STEPS;
export const GEMINI_POSE = neilPose([0, 0, 0], { orbitGround: () => -6 });
/** The spin of the pair: how many turns at second t (it speeds up, and Neil slows it to a stop: exactly 3 turns). */
const RATE = t => smooth((t - S.spin[0]) / 1.6) * (1 - smooth((t - 8.6) / 2.2)) * (1 + .35 * smooth((t - 7.4) / .8) * (1 - smooth((t - 8.6) / 1)));
const STEP = .02, SUM = [0]; for (let t = 0; t < S.settle + STEP; t += STEP) SUM.push(SUM[SUM.length - 1] + RATE(t + STEP / 2) * STEP);
const WHOLE = SUM[SUM.length - 1];
export const spinAt = t => { const x = Math.max(0, Math.min(SUM.length - 1.001, t / STEP)), i = Math.floor(x); return 3 * TAU * (SUM[i] + (SUM[i + 1] - SUM[i]) * (x - i)) / WHOLE; };
export const GEMINI_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [2, 1.2, 0], angle: -.3, distance: 17, height: 3 },
    { t: 3, look: [1.8, 1.2, 0], angle: -.12, distance: 13, height: 2 }, // joined!
    { t: 6.4, look: [1.2, 1.2, 0], angle: .1, distance: 14, height: 1.6 }, // round and round
    { t: 8.4, look: [0, 1.4, 0], angle: .22, distance: 7.6, height: .7 }, // calm: buttons
    { t: 10.4, look: [.5, 1.3, 0], angle: .1, distance: 9.5, height: 1.2 },
    { t: 12.4, look: [0, 1.4, 0], angle: .12, distance: 6, height: .8 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['float', 'twirl', 'moon']),
  float: Object.freeze({ end: 9, loose: [.4, 6.4], wave: [2, 5], cheer: [6.8, 7.8] }),
  twirl: Object.freeze({ end: 9, spin: [.4, 6.8], fix: [3.2, 6.6], cheer: [7, 8] }),
  moon: Object.freeze({ end: 8.6, loose: [.4, 6], wave: [.8, 3.6], wink: [2.4, 6], cheer: [4.8, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  float: view(9.2, { t: 1.8, look: [.2, 2, 0], angle: .3, distance: 6.6, height: .6 }, { t: 6.4, look: [.2, 2, 0], angle: -.25, distance: 6.6, height: .5 }),
  twirl: view(9.2, { t: 1.8, look: [.2, 1.2, 0], angle: .12, distance: 10.5, height: 1.2 }, { t: 6.4, look: [.2, 1.2, 0], angle: -.12, distance: 10.5, height: 1.2 }),
  moon: view(8.8, { t: 1.8, look: [-1.3, 2.4, -1.5], angle: .38, distance: 9, height: .4 }, { t: 5.8, look: [-1.5, 2.6, -2], angle: .38, distance: 9.2, height: .3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createGeminiScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'gemini'), ...GEMINI_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x070c22, hemisphere: [0xf4f8ff, 0x3a5aa8, 1.9], sun: { color: 0xfff0d0, intensity: 2.3, position: [8, 9, 9] } });
  const sound = createStorySound(audio);
  createSpaceSky(THREE, scene);
  const earth = createEarth(THREE, scene);
  // The craft turns round its own middle; what rides in it turns with it.
  const pivot = addGroup(THREE, scene, 'Spinning pair', 0, 1.15, 0), craft = addGroup(THREE, pivot, 'Craft', 0, -1.15, 0);
  const capsule = createCapsule(THREE, craft, kit), agena = createAgena(THREE, craft, kit), friends = createOrbitFriends(THREE, scene, craft, kit, { sound });
  const neil = createPerson(THREE, craft, kit, 'astronaut', { x: 0, z: -.3, yaw: .08, sound });
  const scott = createPerson(THREE, craft, kit, 'scott', { x: 1.35, z: -.35, yaw: -.15, sound, look: townLook('man', 0, '#dde4ee', { name: 'David', dress: 'pressure', hair: '#5a2e1c', height: 1.9, headSize: 1.22 }) });
  neil.seated = scott.seated = true;
  const sparkles = createSparkles(THREE, scene, { count: 60 });

  let storyTime = 0, elapsed = 0, passed = () => false;
  const film = createGeminiFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const ship = { id: 'capsule', object: capsule.object, hit: capsule.hit, onTap() { sound('thrust'); if (!film.playing) puffs = 2.2; } };
  const stage = { id: 'agena', object: agena.object, hit: agena.hit, onTap() { sound('dock'); nod = 2.4; } };
  const planet = { id: 'earth', object: earth.root, hit: earth.hit, onTap() { sound('radiotalk'); spin = 3; } };
  let puffs = 0, nod = 0, spin = 0;
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const HOME = CRAFT.dock; // the stage sits against the nose
  function calm() {
    pivot.rotation.set(0, 0, 0); agena.object.position.set(HOME, 0, 0); agena.object.visible = true; capsule.fire = 0;
    for (const person of [neil, scott]) { resetTravel(person.travel); person.object.position.y = 0; person.update(0); }
    Object.assign(friends.state, { moon: 0, loose: 0 });
  }

  function opening(t) {
    const come = smooth(part(t, S.arrive)), away = smooth(part(t, S.off));
    agena.object.position.set(HOME + 5 * (1 - come) + 6 * away, .6 * away * Math.sin(t * 2), -1.2 * away);
    const turns = spinAt(t); pivot.rotation.set(.14 * Math.sin(turns * .5) * hold(t, [S.spin[0] + .6, S.fix[1] - 1], .9), 0, turns % TAU);
    capsule.fire = hold(t, S.fix, .4);
    Object.assign(neil.travel, { weight: 1, x: 0, z: -.3, yaw: .08, shake: .6 * hold(t, [S.spin[0] + .8, S.fix[0]], .5), weave: hold(t, S.fix, .5), cheer: hold(t, S.cheer, .5) });
    Object.assign(scott.travel, { weight: 1, x: 1.35, z: -.35, yaw: -.15, shake: hold(t, [S.spin[0] + .8, S.fix[0] + 1], .5), cheer: hold(t, S.cheer, .5) });
    friends.state.loose = hold(t, [S.spin[0] + .5, S.fix[1] - .6], .8);
    if (passed(.2)) sound('radiotalk');
    if (passed(S.dock)) { sound('dock'); sparkle(CRAFT.dock, 1.15, .5, 0x8affa0, 24); }
    if (passed(S.spin[0])) sound('spin');
    if (passed(S.spin[0] + 1.8)) sound('wobble');
    if (passed(S.off[0])) sound('buttons');
    if (passed(S.fix[0] + .2)) sound('thrust');
    if (passed(S.fix[0] + 1.8)) sound('thrust');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.7, .6, 0xffd23a, 24); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = neil.travel, cheer = hold(n, I.cheer, .65);
    Object.assign(travel, { weight: 1, x: 0, z: -.3, yaw: .08, cheer });
    if (now === 'float') {
      const loose = hold(n, I.loose, .9); friends.state.loose = loose; neil.object.position.y = .55 * loose * (1 + .12 * Math.sin(n * 2.4));
      Object.assign(travel, { wave: hold(n, I.wave, .7), fly: .5 * loose }); Object.assign(scott.travel, { weight: 1, x: 1.35, z: -.35, yaw: -.15, nod: hold(n, [2, 5], .7) }); scott.object.position.y = .35 * loose;
      if (trick.passed(I.loose[0])) sound('whoosh');
      if (trick.passed(I.wave[0])) sound('hello');
    } else if (now === 'twirl') {
      const u = smooth(part(n, I.spin)); pivot.rotation.z = (2 * TAU * u) % TAU; capsule.fire = hold(n, I.fix, .5);
      Object.assign(travel, { weave: hold(n, I.fix, .6) }); friends.state.loose = .7 * hold(n, [1, 5.4], 1);
      if (trick.passed(I.spin[0])) sound('spin');
      if (trick.passed(I.fix[0])) sound('buttons');
      if (trick.passed(I.fix[0] + 1.2)) sound('thrust');
    } else {
      friends.state.loose = .5 * hold(n, I.loose, .9); friends.state.moon = hold(n, I.wink, .7);
      Object.assign(travel, { wave: hold(n, I.wave, .7), yaw: .08 - .9 * smooth(part(n, [.3, 1.4])) * (1 - smooth(part(n, [6, 7.2]))) });
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.7, .6, 0xfff0c0); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime; elapsed += step;
    if (film.playing) opening(t);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    else capsule.fire = 0;
    puffs = Math.max(0, puffs - step); if (!trick.active && !film.playing) capsule.fire = hold(2.2 - puffs, [0, 1.8], .5);
    nod = Math.max(0, nod - step); spin = Math.max(0, spin - step);
    if (!film.playing) agena.object.position.y = .28 * hold(2.4 - nod, [0, 2.1], .5) * Math.sin((2.4 - nod) * 9);
    agena.lamp.scale.setScalar(1 + .8 * Math.max(0, Math.sin(elapsed * 4)) * (nod > 0 ? 2 : .5));
    passed = () => false;
    earth.update(step * (1 + 12 * hold(3 - spin, [0, 2.6], .6)));
    for (const thing of [neil, scott, capsule, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = 0; passed = () => false;
    for (const thing of [ trick, neil, scott, capsule, friends, earth]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; puffs = nod = spin = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); capsule.jets.forEach(jet => { jet.visible = true; }); mergeColoredParts(THREE, scene);
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC.gemini, tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[scott, ship, stage, planet, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
