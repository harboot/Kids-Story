import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createAutumnPass, createTrickBasket, passGround } from './autumn-pass.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createDeer } from './critters.js';
import { createWhiteHorse, seatRider } from './horse.js';
import { createEyeBeams, createMagicPuff, leapArc } from './magic.js';
import { metadata } from './metadata.js';
import { addMonkeySky } from './sky.js';
import { createTrickster } from './trickster.js';

// Scene 9, "The White Bone Trickster": an autumn mountain pass. The four friends come up
// the road from the west; a kind old granny holds out a peach, and hungry Bajie cheers.
// Wukong leaps in between, his golden eyes shine, and the disguise goes up in a puff: she
// is a pale little trickster, and her peaches are frogs. He twirls his staff and she
// whirls away behind the big rock, where she peeks out for the rest of the scene. Nobody
// is hurt. Taps: Wukong (story tap) sees through her disguise again; the trickster turns
// into a pumpkin or the granny; Tang, Bajie, Sha, the horse, the basket (a frog hops
// out), the old maple, the deer.
export const TRICKSTER_LAYOUT = Object.freeze({
  // [start x, end x, z, yaw at the end]: everybody walks east along a lane of their own.
  horse: [-9.8, -3.4, -1.5, 1.2], bajie: [-7.2, -1, 2.6, 1.25], sha: [-10.6, -4.3, 1.3, 1.2],
  wukongWalk: [-8, -1.9, .3], wukong: [.6, 1.2, 1.1],
  granny: [2.6, 1.8, -1.75], hiding: [4.5, -.5, -.6], basket: [1.9, 3.1, .5], deer: [-7.6, -9.6, .7],
});
const L = TRICKSTER_LAYOUT;
export const tricksterGround = passGround;
export const TRICKSTER_STEPS = Object.freeze({ walk: [0, 3.3], offer: [2.4, 5.6], want: [3.4, 4.9], leap: [5, 5.8], eyes: [6, 7.9],
  reveal: 7.4, scared: [7.5, 9.7], stance: [8, 10.3], twirl: [8.2, 9.9], flee: [9.3, 11.1], cheer: [11.3, 12.7], turn: 12.6, settle: 13.7 });
const S = TRICKSTER_STEPS;
export const TRICKSTER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The four friends on the road.
    { t: 0, look: [-6, 1.3, .8], angle: .6, distance: 6.4, height: 1.3 },
    { t: 2.4, look: [-2.4, 1.3, 1], angle: .2, distance: 6.4, height: 1.1 },
    // The granny and her peach.
    { t: 4, look: [2.2, 1.1, 1.9], angle: -.75, distance: 4.4, height: .6 },
    // Wukong lands in between; his eyes shine.
    { t: 5.7, look: [1.1, 1.4, 1.4], angle: .3, distance: 4.6, height: .5 },
    { t: 6.8, look: [1.1, 1.5, 1.4], angle: .45, distance: 3.9, height: .5 },
    // The truth: a pale little trickster (and two frogs).
    { t: 7.9, look: [2.2, 1.2, 2], angle: -.3, distance: 4.8, height: .6 },
    { t: 9.4, look: [2, 1.4, 1.8], angle: -.1, distance: 5.8, height: .8 },
    // She whirls away behind the rock.
    { t: 11, look: [2.6, 1.5, 1], angle: -.05, distance: 7.4, height: 1.6 },
  ],
});
// Wukong's story tap: she tries the disguise once more, and he sees through it again.
export const SEE = Object.freeze({ disguise: .2, eyes: [.8, 2.9], reveal: 2.4, scared: [2.5, 4], twirl: [3, 4.2], end: 5.4 });
export const SEE_CINEMATIC = Object.freeze({
  duration: 5.7, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [2.5, 1.4, .5], angle: -.1, distance: 6.2, height: 1.2 },
    { t: 2.6, look: [2.8, 1.4, .3], angle: -.3, distance: 5.8, height: 1.2 },
    { t: 4.2, look: [2, 1.4, .7], angle: -.05, distance: 6.4, height: 1.4 },
  ],
});

// The camera orbits freely through 360° around the main character.
export const TRICKSTER_POSE = wukongPose([L.wukong[0], 1, L.wukong[1]], { orbitGround: tricksterGround });

export function createTricksterScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'trickster'), ...TRICKSTER_POSE, renderScene: scene, intro: TRICKSTER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xe6d2e0, fog: [26, 82], fogColor: 0xecd8de,
    hemisphere: [0xfff0e6, 0x9a7a6a, 2.15],
    sun: { color: 0xffdcae, intensity: 2, position: [7, 11, 9] },
  });
  addMonkeySky(THREE, scene, { top: 0x8a9ad8, horizon: 0xf8dcd0, clouds: 0xfff0ea, sun: { direction: [.6, .35, -.6], color: 0xffe2b0, size: 4.5 } });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 48 });
  const sparkles = createSparkles(THREE, scene, { count: 44, name: 'Truth sparkles' });
  const set = createAutumnPass(THREE, scene, kit);
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], sound });
  const tang = createHero(THREE, scene, kit, 'tang', { sound });
  const horse = createWhiteHorse(THREE, scene, kit, { x: L.horse[1], z: L.horse[2], yaw: L.horse[3], sound });
  seatRider(THREE, horse, tang);
  const bajie = createHero(THREE, scene, kit, 'bajie', { x: L.bajie[1], z: L.bajie[2], yaw: L.bajie[3], sound });
  const sha = createHero(THREE, scene, kit, 'sha', { x: L.sha[1], z: L.sha[2], yaw: L.sha[3], sound });
  const trickster = createTrickster(THREE, scene, kit, { x: L.hiding[0], z: L.hiding[1], yaw: L.hiding[2], puff, sound });
  const basket = createTrickBasket(THREE, scene, kit, { x: L.basket[0], z: L.basket[1], yaw: L.basket[2], sound });
  const deer = createDeer(THREE, scene, kit, { x: L.deer[0], z: L.deer[1], yaw: L.deer[2], sound });
  const eyes = createEyeBeams(THREE, wukong, { length: 1.7, pitch: Math.PI / 2 + .06, width: .13 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => ![wukong, bajie, sha, trickster].some(figure => figure.busy),
    onSettle() {
      for (const hero of [wukong, bajie, sha]) { resetTravel(hero.travel); hero.expression = 'smile'; }
      wukong.object.position.y = 0;
      trickster.show('spirit', { quiet: true });
      basket.trick(true);
    } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  const see = createActionClock(SEE.end, { onEnd() { resetTravel(wukong.travel); wukong.props.staff.twirl(0); } });
  const storyTap = createStoryTap({ plan: SEE_CINEMATIC,
    ready: () => clock.settled && !see.active && !wukong.busy && !trickster.busy,
    playing: () => see.active,
    start() { see.start(); sound('eerie'); },
    react() { wukong.onTap(); } });
  const yaws = { wukong: Math.PI / 2, bajie: Math.PI / 2, sha: Math.PI / 2, horse: Math.PI / 2 };

  /** The opening's place on a lane at time t, with how much the figure is walking. */
  const lane = ([from, to], t) => ({ x: from + (to - from) * smooth(span(t, S.walk)), walk: hold(t, [S.walk[0] + .1, S.walk[1] - .4], .35) });

  function openingAt(t, step) {
    const last = t >= S.turn;
    const face = (key, to, speed = 2.4) => (yaws[key] = turnToward(yaws[key], to, step, speed));
    // Tang on the horse, Bajie and Sha.
    const h = lane(L.horse, t), b = lane(L.bajie, t), s = lane(L.sha, t);
    horse.object.position.set(h.x, 0, L.horse[2]);
    horse.object.rotation.y = face('horse', last ? L.horse[3] : Math.PI / 2);
    horse.pose(step, { walk: h.walk });
    const cheer = hold(t, S.cheer, .7);
    Object.assign(bajie.travel, { weight: 1, x: b.x, z: L.bajie[2], yaw: face('bajie', last ? L.bajie[3] : Math.PI / 2), walk: b.walk, cheer: Math.max(hold(t, S.want, .7), cheer) });
    Object.assign(sha.travel, { weight: 1, x: s.x, z: L.sha[2], yaw: face('sha', last ? L.sha[3] : Math.PI / 2), walk: s.walk, cheer });
    bajie.expression = sha.expression = t > S.reveal && t < S.flee[1] ? 'surprised' : 'smile';
    tang.expression = bajie.expression;
    // Wukong walks with them, then leaps in front of his friends.
    const w = lane(L.wukongWalk, t), k = smooth(span(t, S.leap));
    const toGranny = Math.atan2(L.granny[0] - L.wukong[0], L.granny[1] - L.wukong[1]);
    Object.assign(wukong.travel, { weight: 1, x: w.x + (L.wukong[0] - w.x) * k, z: L.wukongWalk[2] + (L.wukong[1] - L.wukongWalk[2]) * k,
      yaw: face('wukong', t < S.leap[0] ? Math.PI / 2 : last ? L.wukong[2] : toGranny, 3), walk: w.walk,
      point: hold(t, [S.eyes[0], S.eyes[1] - .3], .5), kungfu: .55 * hold(t, S.stance, .5), cheer });
    wukong.object.position.y = leapArc(span(t, S.leap), 1.5);
    eyes.shine(hold(t, S.eyes, .35));
    wukong.props.staff.twirl(t > S.twirl[0] && t < S.twirl[1] ? 1 : 0);
    // The trickster: a granny, then herself, then away in one whirl over the rock.
    const f = smooth(span(t, S.flee));
    trickster.object.position.set(L.granny[0] + (L.hiding[0] - L.granny[0]) * f, leapArc(f, 1.9), L.granny[1] + (L.hiding[1] - L.granny[1]) * f);
    trickster.object.rotation.y = L.granny[2] + (L.hiding[2] - L.granny[2] + Math.PI * 2) * f;
    Object.assign(trickster.act, { offer: hold(t, S.offer, .6), scared: hold(t, S.scared, .4), giggle: 0 });
    trickster.show(t < S.reveal ? 'granny' : 'spirit', { quiet: !clock.passed(S.reveal) });
    basket.trick(t >= S.reveal);
    if (clock.passed(S.walk[0] + .3) || clock.passed(S.walk[0] + 1.9)) sound('hooves');
    if (clock.passed(S.offer[0])) sound('hello');
    if (clock.passed(S.want[0])) sound('oink');
    if (clock.passed(S.leap[0])) sound('leap');
    if (clock.passed(S.eyes[0])) sound('shine');
    if (clock.passed(S.reveal)) {
      burst(L.granny[0], 1.2, L.granny[1], { amount: 18, spread: 1.2, tint: 0xffd64a });
      puff.emit({ x: L.basket[0], y: .6, z: L.basket[1] }, { amount: 8, size: .25, spread: .5 });
    }
    if (clock.passed(S.reveal + .5)) sound('croak');
    if (clock.passed(S.twirl[0])) sound('twirl');
    if (clock.passed(S.flee[0])) { sound('whoosh'); puff.emit({ x: L.granny[0], y: .4, z: L.granny[1] }, { amount: 12, size: .35, spread: 1, tint: 0xeadcff }); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); burst(L.wukong[0], 2, L.wukong[1], { amount: 14, spread: 1.6, tint: 0xffd64a }); }
  }

  function seeAt(t) {
    const toRock = Math.atan2(L.hiding[0] - L.wukong[0], L.hiding[1] - L.wukong[1]);
    const out = hold(t, [.1, SEE.end - .6], .5);
    Object.assign(wukong.travel, { weight: 1, x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2] + (toRock - L.wukong[2]) * out,
      point: hold(t, SEE.eyes, .5), kungfu: .5 * hold(t, SEE.twirl, .45) });
    eyes.shine(hold(t, SEE.eyes, .35));
    wukong.props.staff.twirl(t > SEE.twirl[0] && t < SEE.twirl[1] ? 1 : 0);
    if (see.passed(SEE.disguise)) trickster.show('granny');
    if (see.passed(SEE.reveal)) { trickster.show('spirit'); burst(L.hiding[0], 1.4, L.hiding[1], { amount: 14, spread: 1, tint: 0xffd64a }); }
    if (see.passed(SEE.eyes[0])) sound('shine');
    if (see.passed(SEE.twirl[0])) sound('twirl');
    trickster.act.offer = hold(t, [SEE.disguise + .2, SEE.reveal - .2], .5);
    trickster.act.scared = hold(t, SEE.scared, .4);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    const t = clock.update(dt);
    if (!clock.settled) openingAt(t, step);
    else {
      horse.object.position.set(L.horse[1], 0, L.horse[2]);
      horse.object.rotation.y = L.horse[3];
      horse.pose(step);
      trickster.object.position.set(L.hiding[0], 0, L.hiding[1]);
      trickster.object.rotation.y = L.hiding[2];
      const a = see.update(dt);
      if (a >= 0 && see.active) seeAt(a);
      else { eyes.shine(0); trickster.act.offer = trickster.act.scared = 0; }
    }
    for (const thing of [wukong, tang, bajie, sha, trickster, basket, deer, set]) thing.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, see, storyTap]) action.reset();
    for (const key of Object.keys(yaws)) yaws[key] = Math.PI / 2;
    for (const hero of [wukong, bajie, sha]) hero.reset();
    wukong.object.position.y = 0;
    tang.reset(); tang.travel.ride = 1;
    for (const thing of [horse, trickster, basket, deer, set]) thing.reset();
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  return template.complete({
    update, reset, music: MUSIC.trickster,
    tapTargets: [
      { ...wukong, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      // While the opening or Wukong's story tap moves her, a tap makes her giggle sound only.
      { ...trickster, onTap() { if (clock.settled && !see.active) trickster.onTap(); else sound('giggle'); } },
      tang, bajie, sha, horse, basket, deer,
      { id: 'old-maple', object: set.maple.object, hit: set.maple.hit, onTap() { set.maple.tap.trigger(); sound('leaves'); } },
    ].map(toTapTarget),
  });
}
