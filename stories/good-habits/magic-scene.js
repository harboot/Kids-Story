import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addGroup } from '../../core/geometry.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createMagicFilm } from './magic-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { STREET_PLACES, createBakeryFriends, streetGround } from './bakery-friends.js';
import { BAKERY, createBakery } from './bakery.js';
import { momoPose } from './camera.js';
import { createBuns, createWarmBun, createWords } from './magic.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { PEOPLE, createPerson } from './people.js';
import { TAU, arc, createKit, hopSquash, lerp, shapesOf } from './props.js';

// Scene 4, "The Magic Words": Momo follows his nose to the baker's stall and bumps into the table.
// The buns roll all over the street. "Sorry" (a heart), and everybody picks them up for the birds;
// "please" (a star), and the baker gives him a warm one; "thank you" (a flower). Every tap on Momo
// is the next word, with its own light.
export const MAGIC_LAYOUT = Object.freeze({ momo: Object.freeze({ x: 0, z: 0, yaw: .1 }), kirana: Object.freeze({ x: 2.3, z: .1, yaw: -.35 }), baker: Object.freeze({ x: -3, z: -3, yaw: .45 }), start: Object.freeze([4.6, -2.2]), bump: Object.freeze([-.85, -1.6]), basket: Object.freeze([-2.25, BAKERY.table.top, -1.75]), crate: STREET_PLACES.crate });
const L = MAGIC_LAYOUT;
export const MAGIC_STEPS = Object.freeze({ walk: [0, 2.3], follow: [.1, 2.9], bump: 2.3, sorry: [4.1, 5.6], come: [5.6, 7.3], collect: [5.4, 8.4], please: [8.7, 10], give: [9.2, 10.2], eat: [10.2, 11], thanks: [11, 12.4], bloom: [12.2, 12.9], cheer: [12.7, 13.3], settle: 13.95 });
const S = MAGIC_STEPS;
export const magicGround = (x, z) => Math.max(streetGround(x, z), Math.hypot(x - L.kirana.x, z - L.kirana.z) < .7 ? 1.9 : 0);
export const MAGIC_POSE = momoPose([0, 0, 0], { orbitGround: magicGround, turnLimit: .7 });
export const MAGIC_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [3, 1.5, -2], angle: .15, distance: 6.6, height: 1 }, // what smells so good?
    { t: 2.2, look: [-1.4, 1.3, -1.7], angle: .05, distance: 6, height: 1 }, // bump!
    { t: 3.8, look: [-.2, .9, .2], angle: 0, distance: 7.2, height: 2.4 }, // buns everywhere
    { t: 5, look: [-1.2, 1.8, -1.6], angle: .1, distance: 5.6, height: .8 }, // sorry
    { t: 7.2, look: [-.6, 1.2, 0], angle: -.05, distance: 7, height: 1.6 }, // into the crate
    { t: 9.8, look: [-.5, 1.8, -.2], angle: .15, distance: 5.8, height: .7 }, // please
    { t: 11.8, look: [0, 1.9, 0], angle: 0, distance: 5.6, height: .6 }, // thank you
    { t: 12.9, look: [0, 1.6, 0], angle: .08, distance: 4.9, height: .8 }, // his fourth flower
  ],
});
export const WORDS = Object.freeze({ order: Object.freeze(['please', 'sorry', 'thanks']),
  please: Object.freeze({ end: 7.4, light: [.4, 5.8], give: [1.5, 2.7], eat: [2.7, 4.4], cheer: [5.9, 6.6] }),
  sorry: Object.freeze({ end: 7.4, bow: [.3, 1.7], light: [1, 5.8], sway: [2.2, 5.4], cheer: [5.9, 6.6] }),
  thanks: Object.freeze({ end: 8.2, light: [.3, 6.3], float: [1.4, 5.4], cheer: [6.8, 7.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WORD_CINEMATICS = Object.freeze({
  please: view(7.5, { t: 1.5, look: [-.4, 1.8, 0], angle: .15, distance: 6, height: .7 }, { t: 5.4, look: [0, 1.7, 0], angle: -.12, distance: 5.6, height: .6 }),
  sorry: view(7.5, { t: 1.5, look: [0, 1.8, 0], angle: -.12, distance: 5.8, height: .7 }, { t: 5.4, look: [0, 1.8, 0], angle: .15, distance: 5.8, height: .6 }),
  thanks: view(8.3, { t: 1.6, look: [0, 2.1, 0], angle: .12, distance: 6.4, height: .5 }, { t: 5.2, look: [0, 2.7, 0], angle: -.12, distance: 7, height: .2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const HAND = [-2.45, 1.35, -2.6], MOUTH = [.32, .78, 1.3]; // the warm bun in the baker's hand and beside Momo's mouth

export function createMagicScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'magic-words'), ...MAGIC_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xa8def8, hemisphere: [0xf4fbff, 0xd8b890, 2.2], sun: { color: 0xffedc4, intensity: 2, position: [-5, 9, 7] } });
  const sound = createStorySound(audio);
  createBakery(THREE, scene, kit);
  const friends = createBakeryFriends(THREE, scene, kit, { sound }), words = createWords(THREE, scene), warm = createWarmBun(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 90 });
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { ...L.kirana, sound, look: PEOPLE['kirana-day'] }), baker = createPerson(THREE, scene, kit, 'baker', { ...L.baker, sound });
  const basket = addGroup(THREE, scene, 'Bun basket', ...L.basket), weave = shapesOf(THREE, kit)(basket); weave.pipe(0xc8945a, 0, .15, 0, .44, .32, .3, 16); weave.pipe(0xe0b070, 0, .28, 0, .47, .46, .07, 16);
  const buns = createBuns(THREE, scene, { basket: L.basket, crate: L.crate, roll: S.bump + .05, collect: S.collect });
  const follow = createPathMover([[6.7, 0, -1.9], [4.3, 0, -.8], [L.kirana.x, 0, L.kirana.z]]);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createMagicFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...WORDS.order.map(key => WORDS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = WORDS.order[0], heading = -1.4, turned = -.9;
  const story = {
    cinematic: () => (ready() ? WORD_CINEMATICS[WORDS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = WORDS.order[next]; next = (next + 1) % WORDS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  function calm() {
    momo.set({ ...L.momo, flowers: 4 }); momo.update(0); for (const person of [kirana, baker]) { resetTravel(person.travel); person.update(0); }
    buns.show(S.settle); warm.visible = false; words.show(null); basket.rotation.z = -.5; basket.position.y = L.basket[1] + .12;
  }
  /** The warm bun flies from the baker to Momo and gets smaller with every bite. */
  function hand(t, give, eat) {
    const u = smooth(part(t, give)), eaten = Math.ceil(part(t, eat) * 3 - .001), size = smooth(part(t, [give[0] - .5, give[0]])) * (1 - eaten / 3);
    warm.visible = size > .02; warm.scale.setScalar(Math.max(.02, size)); warm.position.set(...HAND.map((from, i) => lerp(from, MOUTH[i], u) + (i === 1 ? arc(u, 1) : 0))); warm.rotation.x = .5 * u;
  }
  const munch = (t, eat) => hold(t, eat, .15) * (.5 + .5 * Math.sin((t - eat[0]) * 14));
  const crumbs = () => sparkle(.25, .8, 1.35, 0xffd890, 8, { spread: .4, size: .1, life: .7 });

  function opening(t, dt) {
    const go = smooth(part(t, S.walk)), come = smooth(part(t, S.come)), hop = part(t, S.come) * 3 % 1, joy = hold(t, S.cheer, .4), walk = hold(t, [S.walk[0], S.walk[1] - .2], .25), oops = hold(t, [S.bump, S.bump + 1.4], .2), sorry = hold(t, S.sorry, .4), please = hold(t, S.please, .35), thanks = hold(t, S.thanks, .35);
    turned = turnToward(turned, t < S.bump + .1 ? -.9 : t < S.sorry[0] - .3 ? .15 : t < S.come[0] ? -.95 : t > S.please[0] && t < S.give[1] - .3 ? -.4 : L.momo.yaw, dt, 5);
    momo.set({ flowers: 3 + smooth(part(t, S.bloom)), x: lerp(lerp(L.start[0], L.bump[0], go), 0, come), z: lerp(lerp(L.start[1], L.bump[1], go), 0, come), yaw: turned, step: walk, y: arc(part(t, S.come) < 1 ? hop : 0, .4) + .06 * walk * Math.abs(Math.sin(t * 7)),
      squash: hopSquash(hop, t, S.come) + .16 * hold(t, [S.bump - .02, S.bump + .1], .12), roll: .09 * walk * Math.sin(t * 7), lean: .28 * sorry - .08 * walk, left: Math.max(joy, .3 * oops, .3 * thanks), right: Math.max(joy, .3 * oops, .32 * please, .3 * thanks), joy: Math.max(joy, walk, thanks), open: Math.max(.9 * oops, .5 * hold(t, [S.sorry[0] + .3, S.sorry[1] - .4], .2), .5 * hold(t, [S.please[0], S.give[0] + .4], .2), munch(t, S.eat)) });
    buns.show(t); const tip = smooth(part(t, [S.bump, S.bump + .35])); basket.rotation.z = -.5 * tip; basket.position.y = L.basket[1] + .12 * tip;
    hand(t, S.give, S.eat);
    const { x, z } = momo.pose; if (sorry > 0) words.show('sorry', .55 * sorry * (1 + .08 * Math.sin(t * 8)), [x, 3.2, z], 0, sorry); else if (please > 0) words.show('please', .55 * please, [x, 3.25, z], .3 * Math.sin(t * 3), please); else if (thanks > 0) words.show('thanks', .55 * thanks, [x, 3.25, z], t * 1.2, thanks); else words.show(null);
    // Kirana walks behind him, picks up the buns and waits beside him.
    const place = follow.progress(smooth(part(t, S.follow))), walking = t < S.follow[1] - .25;
    heading = turnToward(heading, walking ? place.yaw : t < S.collect[0] ? -1.2 : t < S.collect[1] ? -.1 : t < S.thanks[0] ? -1 : L.kirana.yaw, dt, 5);
    Object.assign(kirana.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, walk: hold(t, [S.follow[0], S.follow[1] - .3], .3), lift: hold(t, [2.9, 3.6], .7), weave: hold(t, S.collect, .5), point: hold(t, [8.6, 9.6], .6), cheer: hold(t, [12.1, 12.9], .6) });
    Object.assign(baker.travel, { weave: Math.max(hold(t, [-1, 1.8], .5), hold(t, S.collect, .5)), lift: hold(t, [2.7, 3.5], .7), wave: hold(t, [4.9, 5.2], .6), point: hold(t, [S.give[0] - .4, S.give[0] + .6], .6), cheer: hold(t, [11.7, 12.8], .6) });

    if (passed(.1)) sound('steps');
    if (passed(S.bump)) { sound('bump'); sound('tumble'); }
    if (passed(3.4)) sound('uhoh');
    if (passed(S.sorry[0] + .2)) sound('sorry');
    if (passed(S.come[0]) || passed(6.7)) sound('hop');
    if (passed(6.1) || passed(7.4) || passed(8.3)) sound('pop');
    if (passed(S.please[0] + .1)) sound('please');
    if (passed(S.eat[0])) { sound('munch'); crumbs(); }
    if (passed(S.thanks[0] + .1)) sound('thanks');
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0xff9a5a, 22); }
    if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= WORDS[now].end) { trick.stop(); return; }
    const I = WORDS[now], joy = hold(n, I.cheer, .5), light = hold(n, I.light, .7), pose = { ...L.momo, flowers: 4, left: joy, right: joy, joy, open: .7 * joy };
    if (now === 'please') { // a star, and a warm bun for a polite Momo
      const ask = hold(n, [.3, 2.4], .6); pose.right = Math.max(joy, .4 * ask); pose.yaw = L.momo.yaw - .45 * ask; pose.open = Math.max(pose.open, .5 * hold(n, [.4, 1.4], .3), munch(n, I.eat)); pose.joy = Math.max(joy, hold(n, [4.4, 5.8], .3)); hand(n, I.give, I.eat);
      words.show('please', .8 * light, [0, 3.35, 0], .35 * Math.sin(n * 2.6), light); baker.travel.point = hold(n, [1, 2.2], .7); kirana.travel.cheer = hold(n, [3.6, 5], .7);
      if (trick.passed(I.light[0])) sound('please');
      if (trick.passed(I.eat[0])) sound('munch');
      for (const k of [0, 1, 2]) if (trick.passed(I.eat[0] + .1 + k * .56)) crumbs();
    } else if (now === 'sorry') { // a bow, and a heart that beats
      const bow = hold(n, I.bow, .5), sway = hold(n, I.sway, .8), beat = Math.max(0, Math.sin(n * 5)) ** 3; pose.lean = .3 * bow; pose.roll = .12 * sway * Math.sin(n * 2.4); pose.left = pose.right = Math.max(joy, .3 * sway); pose.joy = Math.max(joy, sway);
      words.show('sorry', light * (.8 + .1 * beat), [0, 3.35, 0], .1 * Math.sin(n * 2.4), light); kirana.travel.wave = hold(n, [2.4, 4.8], .8); baker.travel.wave = hold(n, [2.8, 5], .8);
      if (trick.passed(I.light[0])) sound('sorry');
      if (trick.passed(3.4)) { sound('giggle'); sparkle(0, 3.3, .3, 0xffb0c4, 20); }
    } else { // a flower that carries him up like an umbrella
      const float = hold(n, I.float, 1.3); Object.assign(pose, { y: 1.25 * float, step: .5 * float, left: Math.max(joy, .85 * light), right: Math.max(joy, .85 * light), roll: .09 * float * Math.sin(n * 1.8), joy: Math.max(joy, float), open: Math.max(pose.open, .6 * float) });
      words.show('thanks', 1.05 * light, [0, pose.y + 3.55, 0], n * 1.3 % TAU, light); kirana.travel.lift = hold(n, [2.2, 4.8], .8); baker.travel.cheer = hold(n, [2.6, 5], .8);
      if (trick.passed(I.light[0])) sound('thanks');
      if (trick.passed(I.float[0])) sound('balloon');
      if (trick.passed(I.float[1] + 1.2)) sound('hop');
    }
    momo.set(pose);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step); words.update(step);
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [momo, kirana, baker, friends, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, baker, friends, words]) thing.reset();
    sparkles.clear(); next = 0; now = WORDS.order[0]; heading = -1.4; turned = -.9; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ ...L.momo, flowers: 10, wrap: 1, foam: 1, grin: 1 }); momo.update(0); warm.visible = true;
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC['magic-words'], tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, baker, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
