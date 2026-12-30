import { createEagleFilm } from './eagle-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createSkyEarth } from './earth.js';
import { createEagleFriends } from './eagle-friends.js';
import { EAGLE, createEagle } from './eagle.js';
import { createSpaceSky } from './gemini.js';
import { metadata } from './metadata.js';
import { createMoonscape, moonscapeGround } from './moonscape.js';
import { MUSIC } from './music.js';
import { TAU, createInstances } from './props.js';

// Scene 8, "The Eagle Lands" (20 July 1969): the Eagle glides in over big boulders, steers on to a
// smooth place, dust flies and the legs touch down. Nobody is seen: the lander stays closed. Every
// tap on it is the next game: a little puff of its engine, Columbia above, the Earth.
export const EAGLE_STEPS = Object.freeze({ glide: [0, 3], alarm: [2, 3.6], steer: [3, 7.4], down: [6.6, 9.8], touch: 9.8, cheer: [10, 11.6], settle: 13 });
const S = EAGLE_STEPS;
const clamp = u => Math.max(0, Math.min(1, u));
/** Where the lander is at `t`: high on the left, across the boulders, down at [0, 0, 0]. */
export function eagleAt(t) {
  const a = smooth(clamp(span(t, S.glide)) * .5 + clamp(span(t, [0, S.steer[1]])) * .5), d = smooth(span(t, S.down));
  return { x: -13 * (1 - a), y: 7 * (1 - d) - 1.5 * d * (1 - d), z: -3 * (1 - a) };
}
export const openEagleGround = (x, z) => moonscapeGround(x, z);
const F = EAGLE.floor;
export const EAGLE_POSE = Object.freeze({ position: Object.freeze([1.8, 4.6, 11]), target: Object.freeze([0, 2.3, 0]), lookUpLimit: 60, orbitGround: openEagleGround });
const follow = (t, angle, distance, height, up = F + .4) => { const p = eagleAt(t); return Object.freeze({ t, look: Object.freeze([p.x, p.y + up, p.z]), angle, distance, height }); };
export const EAGLE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    follow(0, .5, 16, 2.4), follow(1.6, .3, 13, 1.6),
    follow(2.6, -.05, 10, 1), follow(3.8, -.1, 10.4, 1.6), // big rocks below!
    follow(5.2, .35, 13, 3.4), follow(7, .2, 11, 1.6), // over to the smooth place
    follow(8.6, 0, 12, .8), follow(S.touch + .4, .1, 11.6, .6), // dust!
    follow(12.2, 0, 10.8, 1.8),
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['puff', 'columbia', 'earth']),
  puff: Object.freeze({ end: 8, rise: [.6, 4.4] }),
  columbia: Object.freeze({ end: 8, call: [1.6, 4.6] }),
  earth: Object.freeze({ end: 8, spin: [1.4, 5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  puff: view(8.2, { t: 1.8, look: [0, 2.4, 0], angle: .5, distance: 11.4, height: 1.8 }, { t: 5, look: [0, 2.4, 0], angle: -.35, distance: 11.6, height: 1.6 }),
  columbia: view(8.2, { t: 2, look: [-3, F + 3, -5], angle: .3, distance: 12, height: -1.6 }, { t: 5.2, look: [-3.6, F + 3.4, -5], angle: .24, distance: 12.4, height: -1.7 }),
  earth: view(8.2, { t: 2, look: [-1.4, 6.6, -6.8], angle: .08, distance: 16.8, height: -2.6 }, { t: 5.4, look: [-1.5, 6.9, -7], angle: .16, distance: 17, height: -2.8 }),
});

export function createEagleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'eagle'), ...EAGLE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x070c22, hemisphere: [0xf4f8ff, 0x5a6488, 1.8], sun: { color: 0xfff0d0, intensity: 2.3, position: [8, 9, 9] } });
  const sound = createStorySound(audio);
  createSpaceSky(THREE, scene); createMoonscape(THREE, scene, kit);
  const friends = createEagleFriends(THREE, scene, kit, { sound }), earth = createSkyEarth(THREE, scene, { sound }), eagle = createEagle(THREE, scene, kit);
  eagle.object.rotation.y = .25;
  const sparkles = createSparkles(THREE, scene, { count: 60, fog: false });
  const dust = createInstances(THREE, scene, 'Landing dust', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xc4c8d0, transparent: true, opacity: .75, flatShading: true }), 40);

  let storyTime = 0, elapsed = 0, passed = () => false;
  const film = createEagleFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('puff'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The dust thrown out round the feet: `u` 0..1 from the first puff until it has settled. */
  function puff(u) { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = 2 + 5 * Math.sqrt(u) * (.6 + .2 * (i % 3)), s = Math.max(.001, .55 * Math.sin(Math.PI * Math.min(1, u)) * (.6 + (i % 4) * .25)); dust.put(i, [Math.sin(a) * r, .2 + .5 * u * (i % 3), Math.cos(a) * r], s); } }
  function calm() { eagle.object.position.set(0, 0, 0); eagle.fire = 0; puff(1); }

  function opening(t) {
    const at = eagleAt(t); eagle.object.position.set(at.x, at.y, at.z);
    eagle.fire = .9 * (1 - smooth(span(t, [S.touch - .2, S.touch + .3])));
    puff(clamp(span(t, [S.down[1] - 1.4, S.down[1] + 2])));
    if (passed(.1)) sound('whoosh');
    if (passed(S.alarm[0])) sound('alarm');
    if (passed(S.steer[0])) sound('puff');
    if (passed(S.down[0])) sound('puff');
    if (passed(S.touch)) { sound('pop'); sparkle(0, F + 3.6, .5, 0xffd23a, 24); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now];
    if (now === 'puff') { // a little hop on its engine, and down again
      const rise = hold(n, I.rise, 1.2); eagle.object.position.y = .7 * rise; eagle.fire = .7 * hold(n, [I.rise[0] - .3, I.rise[1]], .6);
      puff(clamp(span(n, [I.rise[0], I.rise[1] + 2])));
      if (trick.passed(I.rise[0])) sound('puff');
    } else if (now === 'columbia') {
      if (trick.passed(I.call[0])) friends.targets.find(entry => entry.id === 'columbia').onTap();
    } else if (trick.passed(I.spin[0])) earth.target.onTap();
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime; elapsed += step;
    if (film.playing) opening(t);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [eagle, friends, earth, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = 0; passed = () => false;
    for (const thing of [ trick, eagle, friends, earth]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC.eagle, tapTargets: [
    { id: 'eagle', object: eagle.object, hit: eagle.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[...friends.targets, earth.target].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
