import { createSparkles } from '../../core/effects/sparkles.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound, music } from './audio.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createDeer } from './critters.js';
import { FIVE_LAYOUT, createFiveElementsMountain, createPineShake, fiveGround } from './fivepeaks.js';
import { createMagicPuff } from './magic.js';
import { metadata } from './metadata.js';
import { addMonkeySky } from './sky.js';
import { createPheasant, createRabbits } from './valley-animals.js';

// Scene 6, "Under the Mountain": Wukong grins and shows off his kung fu, when a giant
// golden hand of light comes down from the clouds (no figure, only the hand, decided
// with the user). It lands on him and turns into five rock peaks like five fingers:
// the Five Elements Mountain. Only his head and one arm stick out at its foot, and a
// golden seal shines on the middle peak. Then the seasons go by while the camera turns
// round the valley (spring blossom, summer butterflies, autumn leaves, winter snow,
// spring again), and a golden pheasant brings him a peach. Taps: the mountain (story
// tap) turns the seasons once more; Wukong wiggles his fingers or sneezes; the
// pheasant brings fruit; the deer, the rabbits, the river (a fish leaps), the old pine.
export const MOUNTAIN_SCENE_LAYOUT = Object.freeze({
  wukong: [...FIVE_LAYOUT.wukong, 0], deer: [6.6, 1.2, -1.1], pheasant: FIVE_LAYOUT.perch, perchHeight: .5, gift: [1.1, -3.9],
  rabbits: { x: -5, z: 1.4, yaw: .6, members: [{ dx: 0, dz: 0 }, { dx: .75, dz: .4, size: .8, coat: 0xc8a07a }, { dx: -.65, dz: .5, size: .7 }] },
});
const L = MOUNTAIN_SCENE_LAYOUT;
export const mountainSceneGround = fiveGround;
export const MOUNTAIN_STEPS = Object.freeze({ kungfu: [.2, 1.6], lookUp: [1.3, 3.5], hand: [.5, 3.4], clouds: [.2, 5], crouch: [2.9, 3.5],
  land: 3.4, sink: [3.4, 3.9], rise: [3.4, 4.6], fade: [3.6, 4.8], seal: 4.8, pinned: 3.6, seasons: [5, 10.6], bird: 10.4, settle: 13.9 });
const S = MOUNTAIN_STEPS;
export const PINNED_DEPTH = 1.05;
export const MOUNTAIN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Wukong shows off; a golden light in the clouds; the hand comes down.
    { t: 0, look: [.5, 1.2, -4.6], angle: .25, distance: 6, height: .8 },
    { t: 1.8, look: [0, 9, -10], angle: .05, distance: 15, height: -3 },
    { t: 3.4, look: [0, 4, -9], angle: .1, distance: 14, height: -1 },
    // Pinned under the mountain: only his head and an arm.
    { t: 4.5, look: [.5, .7, -4.6], angle: .15, distance: 4.6, height: .8 },
    // The seasons turn round the valley.
    { t: 5.6, look: [0, 2.6, -6], angle: -1.1, distance: 9, height: 2.2 },
    { t: 7, look: [0, 2.6, -6], angle: -.4, distance: 9, height: 2.2 },
    { t: 8.4, look: [0, 2.6, -6], angle: .4, distance: 9, height: 2.2 },
    { t: 9.8, look: [0, 2.6, -6], angle: 1.1, distance: 9, height: 2.2 },
    // The pheasant brings him a peach; he smiles, patient.
    { t: 11, look: [1.4, .9, -3.8], angle: .5, distance: 4.6, height: .6 },
    { t: 12.2, look: [.5, .8, -4.4], angle: .1, distance: 3.4, height: .5 },
  ],
});
// The mountain's story tap: the seasons go round once more.
export const SEASONS = Object.freeze({ turn: [.3, 6.3], end: 6.6 });
export const SEASONS_CINEMATIC = Object.freeze({
  duration: 6.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [0, 3, -7], angle: -.35, distance: 12, height: 1.8 },
    { t: 5.4, look: [0, 3, -7], angle: .35, distance: 12, height: 1.8 },
  ],
});

// The camera orbits round Wukong pinned under the mountain, low, at his head. It stays in
// front of him: from the sides and behind, the five peaks and the valley slopes rise too close.
export const MOUNTAIN_POSE = wukongPose([L.wukong[0], .5, L.wukong[1]], { turnRange: [-60, 65] });

export function createMountainScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'mountain'), ...MOUNTAIN_POSE, renderScene: scene, intro: MOUNTAIN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xbfe0f0, fog: [26, 80], fogColor: 0xf0e8ea,
    hemisphere: [0xfff6ea, 0x8a9a7a, 2.2],
    sun: { color: 0xfff2d8, intensity: 1.9, position: [-6, 14, 8] },
  });
  addMonkeySky(THREE, scene, { top: 0x7ab6e2, horizon: 0xf2ece4, clouds: 0xffffff, sun: { direction: [-.5, .42, .6], color: 0xfff2c8, size: 4 } });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 40 });
  const sparkles = createSparkles(THREE, scene, { count: 44, name: 'Mountain sparkles' });
  const set = createFiveElementsMountain(THREE, scene, kit, { lights });
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], sound });
  const staff = wukong.props.staff;
  const pheasant = createPheasant(THREE, scene, kit, { x: L.pheasant[0], z: L.pheasant[1], ground: L.perchHeight, yaw: -2.2, to: L.gift, sound });
  const deer = createDeer(THREE, scene, kit, { x: L.deer[0], z: L.deer[1], yaw: L.deer[2], sound });
  const rabbits = createRabbits(THREE, scene, kit, { id: 'rabbits', ...L.rabbits, sound });
  const pineShake = createPineShake(set.pines[0]);
  // Wukong under the mountain: his own taps (no somersault down there): he wiggles the
  // fingers of his free hand, or a petal (or snowflake) makes him sneeze.
  const extra = createRigRotator(wukong.rig);
  let wiggle = 0, sneezeBack = 0, sneezeFwd = 0, variation = -1, pendingTap = false, fingers = 0;
  const pinnedTap = createTapReaction({ duration: 2.2, variations: 2,
    apply(p, v) {
      variation = v;
      wiggle = v === 0 ? hold(p, [.05, .8], .2) : 0;
      sneezeBack = v === 1 ? hold(p, [.05, .45], .25) : 0;
      sneezeFwd = v === 1 ? hold(p, [.5, .72], .14) : 0;
    },
    rest() { variation = -1; wiggle = sneezeBack = sneezeFwd = 0; } });
  let sneezed = false;
  const playPinned = v => { sneezed = false; sound(v ? 'achoo' : 'giggle'); };
  const pinnedHit = createHitBox(THREE, wukong.object, { y: PINNED_DEPTH + .35, radius: .6, name: 'Pinned Wukong hit area' });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !pheasant.busy,
    onSettle() { resetTravel(wukong.travel); } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  const seasons = createActionClock(SEASONS.end, { onEnd() { set.setSeason(0); } });
  const storyTap = createStoryTap({ plan: SEASONS_CINEMATIC,
    ready: () => clock.settled && !seasons.active,
    playing: () => seasons.active,
    start() { seasons.start(); sound('morning'); },
    react() { burst(0, 12.4, -12.6, { amount: 14, spread: 1.4, tint: 0xffd64a }); sound('shine'); } });
  const pinnedPose = () => ({ weight: 1, x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], point: 1, lookUp: .2 });

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    const t = clock.update(dt), settled = clock.settled;
    if (!settled) {
      if (clock.passed(.1)) sound('hiya');
      // Kung fu and a grin, a look up at the light, a crouch as the hand comes down.
      Object.assign(wukong.travel, {
        weight: 1, x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2],
        kungfu: hold(t, S.kungfu, .4), lookUp: .8 * hold(t, S.lookUp, .5) + .2 * smooth(span(t, [S.pinned, S.pinned + .8])),
        crouch: hold(t, S.crouch, .3), point: smooth(span(t, [S.pinned, S.pinned + .9])),
      });
      wukong.object.position.y = -PINNED_DEPTH * smooth(span(t, S.sink));
      // The golden hand comes down out of golden clouds, lands, and becomes the mountain.
      const down = smooth(span(t, S.hand)), fade = 1 - smooth(span(t, S.fade));
      set.handAt(down, smooth(span(t, [S.hand[0], S.hand[0] + .8])) * fade, hold(t, S.clouds, .8));
      set.rise(smooth(span(t, S.rise)));
      if (clock.passed(S.hand[0])) sound('shine');
      if (clock.passed(S.land)) {
        sound('stone');
        staff.object.visible = false;
        puff.emit({ x: L.wukong[0], y: .4, z: L.wukong[1] }, { amount: 24, size: .5, spread: 2.4 });
        burst(0, 3, -9, { amount: 24, spread: 5, tint: 0xffd64a });
      }
      if (clock.passed(S.seal)) { sound('sparkle'); burst(0, 12.2, -12.6, { amount: 16, spread: 1.2, tint: 0xffd64a }); }
      // The seasons go by.
      set.setSeason(4 * Math.max(0, Math.min(1, span(t, S.seasons))));
      if (clock.passed(S.seasons[0])) sound('morning');
      if (clock.passed(S.bird)) pheasant.bring();
    } else {
      Object.assign(wukong.travel, pinnedPose(), { kungfu: 0, crouch: 0 });
      wukong.object.position.y = -PINNED_DEPTH;
      staff.object.visible = false;
      set.rise(1);
      set.handAt(0, 0, 0);
    }
    // The mountain's story tap: round the seasons once more.
    const s = seasons.update(dt);
    if (s >= 0) set.setSeason(4 * Math.max(0, Math.min(1, span(s, SEASONS.turn))));
    else if (settled) set.setSeason(0);
    // Wukong's own taps (only once he is pinned).
    pinnedTap.update(step);
    if (pendingTap && !pinnedTap.active) { pendingTap = false; playPinned(pinnedTap.trigger()); }
    if (variation === 1 && !sneezed && sneezeFwd > .5) {
      sneezed = true;
      puff.emit({ x: L.wukong[0], y: .55, z: L.wukong[1] + .35 }, { amount: 10, size: .2, spread: .5 });
    }
    fingers += step * 7;
    wukong.update(dt);
    extra('rightWrist', 0, 0, .45 * wiggle * Math.sin(fingers));
    extra('rightElbow', -.25 * wiggle * (.5 + .5 * Math.sin(fingers * .5)));
    extra('head', -.35 * sneezeBack + .4 * sneezeFwd);
    pheasant.update(dt);
    deer.update(dt);
    rabbits.update(dt);
    pineShake.update(dt);
    set.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, seasons, storyTap]) action.reset();
    pinnedTap.reset(); pendingTap = false; wiggle = sneezeBack = sneezeFwd = 0; variation = -1; fingers = 0;
    wukong.reset();
    wukong.object.position.y = 0;
    staff.object.visible = true;
    for (const thing of [pheasant, deer, rabbits, pineShake, set]) thing.reset();
    set.rise(0);
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  return template.complete({
    update, reset, music,
    tapTargets: [
      { id: 'wukong', object: wukong.object, hit: pinnedHit, get busy() { return pinnedTap.active || pendingTap; }, onTap() {
        if (pinnedTap.active) { pendingTap = true; return; }
        playPinned(pinnedTap.trigger());
      } },
      { id: 'five-elements-mountain', object: set.mountain, hit: set.mountainHit, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      pheasant, deer, rabbits,
      { id: 'river', object: set.river.object, hit: set.river.hit, onTap() { set.river.tap.trigger(); sound('splash'); } },
      { id: 'old-pine', object: set.pines[0].pine, hit: createHitBox(THREE, set.pines[0].pine, { y: 2, radius: 1.2, name: 'Old pine hit area' }), onTap() {
        pineShake.tap.trigger(); sound('wood');
        const [px, pz] = FIVE_LAYOUT.pine;
        puff.emit({ x: px, y: 2.6, z: pz }, { amount: 12, size: .3, spread: 1.6 });
      } },
    ].map(toTapTarget),
  });
}
