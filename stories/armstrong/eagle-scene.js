import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { EAGLE_PLACES, createEagleFriends, eagleFriendsGround } from './eagle-friends.js';
import { EAGLE, createEagle } from './eagle.js';
import { createSpaceSky } from './gemini.js';
import { metadata } from './metadata.js';
import { createMoonscape, moonscapeGround } from './moonscape.js';
import { MUSIC } from './music.js';
import { createPerson, townLook } from './people.js';
import { TAU, createInstances } from './props.js';

// Scene 8, "The Eagle Lands" (20 July 1969): the Eagle glides in over big boulders. Neil points at
// them, takes over and steers on to a smooth place; dust flies, the legs touch down and Houston
// cheers. Every tap on Neil is the next game: he checks the fuel, waves to Michael, looks at the Earth.
export const EAGLE_STEPS = Object.freeze({ glide: [0, 3], alarm: [2, 3.6], steer: [3, 7.4], down: [6.6, 9.8], touch: 9.8, wave: [10.2, 11.2], cheer: [10, 11.6], settle: 13 });
const S = EAGLE_STEPS;
const clamp = u => Math.max(0, Math.min(1, u));
/** Where the lander is at `t`: high on the left, across the boulders, down at [0, 0, 0]. */
export function eagleAt(t) {
  const a = smooth(clamp(span(t, S.glide)) * .5 + clamp(span(t, [0, S.steer[1]])) * .5), d = smooth(span(t, S.down));
  return { x: -13 * (1 - a), y: 7 * (1 - d) - 1.5 * d * (1 - d), z: -3 * (1 - a) };
}
export const openEagleGround = (x, z) => Math.max(moonscapeGround(x, z), eagleFriendsGround(x, z));
const F = EAGLE.floor;
export const EAGLE_POSE = neilPose([0, F, 0], { orbitGround: openEagleGround });
const follow = (t, angle, distance, height, up = F + 1.2) => { const p = eagleAt(t); return Object.freeze({ t, look: Object.freeze([p.x, p.y + up, p.z]), angle, distance, height }); };
export const EAGLE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    follow(0, .5, 15, 2.4), follow(1.6, .3, 11, 1.4),
    follow(2.6, -.05, 7.4, .8), follow(3.8, -.1, 8, 1.4), // big rocks below!
    follow(5.2, .35, 13, 3.4), follow(7, .2, 11, 1.6), // over to the smooth place
    follow(8.6, 0, 10, .4), follow(S.touch + .4, .1, 9.4, .2), // dust!
    follow(12.2, 0, 8, .8),
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['fuel', 'columbia', 'earth']),
  fuel: Object.freeze({ end: 8, point: [.6, 3], check: [1, 4], cheer: [4.6, 5.8] }),
  columbia: Object.freeze({ end: 8, wave: [1, 3.6], call: [1.6, 4.6], cheer: [4.8, 6] }),
  earth: Object.freeze({ end: 8, wave: [1, 3.6], wink: [2.4, 5.2], cheer: [4.8, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  fuel: view(8.2, { t: 1.8, look: [.4, F + 1.2, 0], angle: .3, distance: 6.4, height: 1.2 }, { t: 5, look: [0, F + 1.1, 0], angle: -.15, distance: 6.8, height: 1 }),
  columbia: view(8.2, { t: 2, look: [-3, F + 3, -5], angle: .3, distance: 12, height: -1.6 }, { t: 5.2, look: [-3.6, F + 3.4, -5], angle: .24, distance: 12.4, height: -1.7 }),
  earth: view(8.2, { t: 2, look: [7, F + 4.5, -12], angle: -.42, distance: 17, height: -2.6 }, { t: 5.4, look: [7.4, F + 5, -12], angle: -.46, distance: 17.4, height: -2.8 }),
});

export function createEagleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'eagle'), ...EAGLE_POSE, renderScene: scene, intro: EAGLE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x070c22, hemisphere: [0xf4f8ff, 0x5a6488, 1.8], sun: { color: 0xfff0d0, intensity: 2.3, position: [8, 9, 9] } });
  const sound = createStorySound(audio);
  createSpaceSky(THREE, scene); createMoonscape(THREE, scene, kit);
  const friends = createEagleFriends(THREE, scene, kit, { sound }), eagle = createEagle(THREE, scene, kit);
  const cabin = addGroup(THREE, eagle.object, 'Eagle cabin', 0, EAGLE.floor, 0);
  const neil = createPerson(THREE, cabin, kit, 'astronaut', { x: -.7, z: 0, yaw: .1, sound });
  const buzz = createPerson(THREE, cabin, kit, 'buzz', { x: 1, z: -.25, yaw: -.15, sound, look: townLook('man', 0, '#eef2f8', { name: 'Buzz', dress: 'pressure', hair: '#c8a870', height: 1.74, headSize: 1.2 }) });
  const sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  const dust = createInstances(THREE, scene, 'Landing dust', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xc4c8d0, transparent: true, opacity: .75, flatShading: true }), 40);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The dust thrown out round the feet: `u` 0..1 from the first puff until it has settled. */
  function puff(u) { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = 2 + 5 * Math.sqrt(u) * (.6 + .2 * (i % 3)), s = Math.max(.001, .55 * Math.sin(Math.PI * Math.min(1, u)) * (.6 + (i % 4) * .25)); dust.put(i, [Math.sin(a) * r, .2 + .5 * u * (i % 3), Math.cos(a) * r], s); } }
  function calm() {
    eagle.object.position.set(0, 0, 0); eagle.fire = 0; eagle.fuel = .12; puff(1);
    for (const person of [neil, buzz]) { resetTravel(person.travel); person.update(0); }
    Object.assign(friends.state, { moon: 0, cheer: 0 });
  }

  function opening(t) {
    const at = eagleAt(t); eagle.object.position.set(at.x, at.y, at.z);
    eagle.fire = .9 * (1 - smooth(span(t, [S.touch - .2, S.touch + .3]))); eagle.fuel = 1 - .88 * smooth(t / S.touch);
    puff(clamp(span(t, [S.down[1] - 1.4, S.down[1] + 2])));
    const cheer = hold(t, S.cheer, .9);
    Object.assign(neil.travel, { weight: 1, x: -.7, z: 0, yaw: .1, point: hold(t, S.alarm, .8), wave: hold(t, S.wave, .8), cheer });
    Object.assign(buzz.travel, { weight: 1, x: 1, z: -.25, yaw: -.15, cheer });
    friends.state.cheer = hold(t, [S.touch + .2, S.settle - 1], .6); friends.state.moon = hold(t, [10.6, 12], .5);
    if (clock.passed(.1)) sound('whoosh');
    if (clock.passed(S.alarm[0])) sound('alarm');
    if (clock.passed(S.steer[0])) sound('puff');
    if (clock.passed(S.down[0])) sound('puff');
    if (clock.passed(S.touch)) { sound('pop'); sparkle(0, F + 3.6, .5, 0xffd23a, 24); }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, 1.5);
    Object.assign(neil.travel, { weight: 1, x: -.7, z: 0, yaw: .1, cheer }); Object.assign(buzz.travel, { weight: 1, x: 1, z: -.25, yaw: -.15, cheer });
    if (now === 'fuel') {
      neil.travel.point = hold(n, I.point, 1.1); eagle.fuel = .12 + .8 * hold(n, I.check, 1);
      if (trick.passed(I.check[0])) sound('buttons');
    } else if (now === 'columbia') {
      neil.travel.wave = hold(n, I.wave, .8);
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.call[0])) friends.targets.find(entry => entry.id === 'columbia').onTap();
    } else {
      neil.travel.wave = hold(n, I.wave, .8); friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.wave[0])) friends.targets.find(entry => entry.id === 'earth').onTap();
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, F + 3.6, .5, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [eagle, neil, buzz, friends, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, neil, buzz, eagle, friends]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return template.complete({ update, reset, music: MUSIC.eagle, tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[buzz, { id: 'eagle', object: eagle.object, hit: eagle.hit, onTap: () => { sound('puff'); } }, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) });
}
