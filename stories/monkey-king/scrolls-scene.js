import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createCrane } from './critters.js';
import { createFerryCloud, createGoldenTemple, createKeeper, createScrollChest, createScrolls, goldenGround } from './golden-temple.js';
import { createWhiteHorse } from './horse.js';
import { createMagicCloud, createMagicPuff, leapArc } from './magic.js';
import { metadata } from './metadata.js';
import { addMonkeySky } from './sky.js';

// Scene 10, "The Sacred Scrolls", the end of the story: the four friends walk up to the
// golden temple in the West and bow to the keeper; the chest opens and three glowing
// scrolls float out to them. They cheer, a big golden cloud swells up under their feet,
// Wukong hops onto his own cloud, and they rise, fly a loop over the plaza and hover,
// facing home. Taps: Wukong (story tap) takes them all on another flight; the scrolls
// unroll and show golden pictures; Tang, Bajie, Sha, the horse, the keeper, the golden
// bell, the lotus pond, the crane.
//
// Everybody who flies lives in the `ferry` group (its middle is Wukong's spot): on the
// ground it stands still at `centre` and they walk inside it; then it flies as one piece.
const TAU = Math.PI * 2;
export const SCROLLS_LAYOUT = Object.freeze({
  centre: [0, 1], hover: 1.05, facing: .55, cloudZ: .8,
  // Spots inside the ferry (they face -z, the temple, before the flight).
  wukong: [0, 0], wukongCloud: .42, tang: [-1.6, -.1], bajie: [1.6, .1], sha: [1.35, 2], horse: [-1.35, 2.15],
  walkIn: 6.6, keeper: [-1, -3.9, .15], chest: [1.2, -4.1, -.15],
  scrolls: [[-1.25, 2.95, .9], [0, 3.35, .9], [1.25, 2.95, .9]],
  crane: [-5.4, -8.8, .5],
});
const L = SCROLLS_LAYOUT;
export const scrollsGround = goldenGround;
export const SCROLLS_STEPS = Object.freeze({ walk: [0, 3.2], bow: [3.3, 5], open: [4.8, 5.8], scrolls: [5.4, 7.2], cheer: [6.9, 8.2],
  cloud: [7.7, 8.6], hop: [7.8, 8.6], rise: [8.6, 10.3], loop: [9.6, 13.5], settle: 13.8 });
const S = SCROLLS_STEPS;
export const SCROLLS_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The golden temple, then down to the four friends walking up to it.
    { t: 0, look: [0, 4.4, -10], angle: .3, distance: 15, height: 2.6 },
    { t: 2.2, look: [0, 1.7, 1.4], angle: .75, distance: 8.4, height: 1.8 },
    // They bow; the chest opens.
    { t: 3.9, look: [0, 1.2, -.6], angle: 1.15, distance: 6.8, height: 1 },
    { t: 5.4, look: [.2, 1.4, -2], angle: .8, distance: 6.6, height: 1.3 },
    // The scrolls float over to them, and they cheer.
    { t: 7.4, look: [0, 1.8, .6], angle: 1.7, distance: 7, height: 1 },
    // Up they go: a loop over the plaza.
    { t: 9.4, look: [0, 2.2, 1], angle: 1.1, distance: 8.6, height: 1 },
    { t: 11.4, look: [-1.2, 3, 1.8], angle: .7, distance: 9.4, height: .9 },
    { t: 12.8, look: [-.4, 2.8, 1.3], angle: .3, distance: 8.6, height: 1.8 },
  ],
});
// The flight of the story tap: a wide loop over the plaza and back.
export const FLIGHT = Object.freeze({ loop: [.3, 6.5], cheer: [2, 4.4], radius: 4.2, lift: 1.7, end: 6.9 });
const OPENING_LOOP = Object.freeze({ radius: 2.5, lift: 1.3 });
export const FLIGHT_CINEMATIC = Object.freeze({
  duration: 7.2, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [-1.4, 3, 2], angle: .3, distance: 10.6, height: 1.6 },
    { t: 3.6, look: [-2.4, 3.4, 2.6], angle: .7, distance: 11, height: 1.4 },
    { t: 5.6, look: [-1, 2.8, 1.8], angle: .4, distance: 9.6, height: 2 },
  ],
});

/**
 * Where the ferry is at progress u (0..1) of a loop: a circle that starts and ends at the
 * centre in the direction they face, so it leaves and lands without a turn on the spot.
 */
export function ferryLoop(u, { radius, lift }) {
  const a = TAU * u, f = L.facing;
  return {
    x: L.centre[0] - radius * (1 - Math.cos(a)) * Math.cos(f) + radius * Math.sin(a) * Math.sin(f),
    z: L.centre[1] + radius * (1 - Math.cos(a)) * Math.sin(f) + radius * Math.sin(a) * Math.cos(f),
    y: lift * .5 * (1 - Math.cos(a)), yaw: f - a,
  };
}

// The camera orbits freely through 360° around the main character.
export const SCROLLS_POSE = wukongPose([L.centre[0], L.hover + L.wukongCloud + 1.2, L.centre[1]], { distance: 8.4, orbitGround: scrollsGround });

export function createScrollsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'scrolls'), ...SCROLLS_POSE, renderScene: scene, intro: SCROLLS_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xfbe6c0, fog: [32, 95], fogColor: 0xfbeacc,
    hemisphere: [0xfffaec, 0xb0a070, 2.2],
    sun: { color: 0xffe6b4, intensity: 2, position: [8, 13, 9] },
  });
  addMonkeySky(THREE, scene, { top: 0x74b4ec, horizon: 0xfdeac4, clouds: 0xffffff, sun: { direction: [-.35, .5, -.6], color: 0xfff0b8, size: 6 } });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 40 });
  const sparkles = createSparkles(THREE, scene, { count: 56, name: 'Scroll sparkles' });
  const set = createGoldenTemple(THREE, scene, kit);
  const keeper = createKeeper(THREE, scene, kit, { x: L.keeper[0], z: L.keeper[1], yaw: L.keeper[2], sound });
  const chest = createScrollChest(THREE, scene, kit, { x: L.chest[0], z: L.chest[1], yaw: L.chest[2] });
  const crane = createCrane(THREE, scene, kit, { x: L.crane[0], z: L.crane[1], yaw: L.crane[2], sound });

  const ferry = addGroup(THREE, scene, 'Ferry', L.centre[0], 0, L.centre[1]);
  const at = spot => ({ x: spot[0], z: spot[1], yaw: Math.PI, sound });
  const wukong = createHero(THREE, ferry, kit, 'wukong', at(L.wukong));
  const tang = createHero(THREE, ferry, kit, 'tang', at(L.tang));
  const bajie = createHero(THREE, ferry, kit, 'bajie', at(L.bajie));
  const sha = createHero(THREE, ferry, kit, 'sha', at(L.sha));
  const horse = createWhiteHorse(THREE, ferry, kit, at(L.horse));
  const cloud = createMagicCloud(THREE, ferry, kit, { x: L.wukong[0], y: L.wukongCloud, z: L.wukong[1] });
  cloud.object.rotation.y = Math.PI;
  const ferryCloud = createFerryCloud(THREE, ferry, kit, { z: L.cloudZ });
  const scrolls = createScrolls(THREE, ferry, kit, { sound });
  const walkers = [[wukong, L.wukong], [tang, L.tang], [bajie, L.bajie], [sha, L.sha]];
  // The chest's place in the ferry's space while it stands on the ground.
  const from = [L.chest[0] - L.centre[0], .95, L.chest[1] - L.centre[1]];

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !walkers.some(([hero]) => hero.busy),
    onSettle() { for (const [hero] of walkers) resetTravel(hero.travel); } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  const flight = createActionClock(FLIGHT.end, { onEnd() { for (const [hero] of walkers) hero.travel.cheer = 0; } });
  const storyTap = createStoryTap({ plan: FLIGHT_CINEMATIC,
    ready: () => clock.settled && !flight.active && !walkers.some(([hero]) => hero.busy),
    playing: () => flight.active,
    start() { flight.start(); cloud.spin(); sound('whoosh'); },
    react() { wukong.onTap(); } });
  let idle = 0, glitter = 0;

  /** The ferry in the air: hovering at its spot, or somewhere on a loop. */
  function fly(loop, height, turned = 1) {
    ferry.position.set(loop.x, height + loop.y, loop.z);
    // Their own front is -z in the ferry, so it is turned half a circle from their heading.
    ferry.rotation.y = (loop.yaw - Math.PI) * turned;
  }
  function placeWukong(k, extra = 0) {
    // His cloud swells up from the ground right under his feet while he hops.
    const y = -.26 + (L.wukongCloud + .26 + .04 * Math.sin(idle * 1.7)) * k;
    cloud.object.position.y = y;
    wukong.object.position.y = y + .26 + extra;
  }

  function openingAt(t, step) {
    const k = smooth(span(t, S.walk)), walk = hold(t, [S.walk[0] + .1, S.walk[1] - .45], .4), back = L.walkIn * (1 - k);
    const bow = hold(t, S.bow, .55), cheer = hold(t, S.cheer, .7), hop = smooth(span(t, S.hop));
    walkers.forEach(([hero, [x, z]], i) => Object.assign(hero.travel, { weight: 1, x, z: z + back, yaw: Math.PI, walk,
      bow: bow * (i ? 1 : .9), palms: i === 1 ? bow : 0, cheer: i === 0 ? cheer * (1 - hop) : cheer, lookUp: .6 * hold(t, S.scrolls, .5) }));
    wukong.travel.surf = smooth(span(t, [S.hop[1] - .2, S.hop[1] + .3]));
    horse.object.position.set(L.horse[0], 0, L.horse[1] + back);
    horse.pose(step, { walk, graze: .5 * bow });
    // The chest opens and the scrolls glide out, one after another.
    chest.open(smooth(span(t, S.open)));
    L.scrolls.forEach(([x, y, z], i) => {
      const g = smooth(span(t, [S.scrolls[0] + i * .25, S.scrolls[1] - .5 + i * .25]));
      scrolls.pose(i, { x: from[0] + (i - 1) * .3 + (x - from[0] - (i - 1) * .3) * g, y: from[1] + (y - from[1]) * g + leapArc(g, .5), z: from[2] + (z - from[2]) * g,
        yaw: Math.PI * g, scale: .4 + .6 * g });
    });
    scrolls.object.visible = t > S.open[0] + .3;
    glitter += step;
    if (t > S.scrolls[0] && t < S.scrolls[1] + .5 && glitter > .16) {
      glitter = 0;
      const p = scrolls.scrolls[Math.floor(t * 6) % 3].scroll.position;
      burst(p.x + L.centre[0], p.y, p.z + L.centre[1], { amount: 3, spread: .5, tint: 0xffd64a });
    }
    Object.assign(keeper.act, { palms: bow, offer: hold(t, [S.open[0] + .3, S.scrolls[1]], .6), wave: hold(t, [S.rise[0], S.settle], .7) });
    // The clouds, the hop, the rise and the loop.
    const grown = smooth(span(t, S.cloud));
    ferryCloud.grow(grown);
    cloud.object.visible = t >= S.cloud[0];
    cloud.object.scale.setScalar(Math.max(.01, grown));
    const up = smooth(span(t, S.rise)), u = smooth(span(t, S.loop));
    fly(ferryLoop(u, OPENING_LOOP), L.hover * up);
    // Before the loop they turn from the temple (heading π) to the way home.
    ferry.rotation.y = (L.facing - Math.PI) * up - TAU * u;
    cloud.pose({ fly: hold(t, [S.loop[0], S.loop[1] - .6], .6) });
    placeWukong(hop, leapArc(span(t, S.hop), .8));
    if (clock.passed(.3) || clock.passed(1.7)) sound('hooves');
    if (clock.passed(S.bow[0])) sound('bow');
    if (clock.passed(S.open[0])) { sound('treasure'); burst(L.chest[0], 1.3, L.chest[1], { amount: 14, spread: 1, tint: 0xffe08a }); }
    if (clock.passed(S.scrolls[0])) sound('shine');
    if (clock.passed(S.cheer[0])) sound('cheer');
    if (clock.passed(S.cloud[0])) { sound('puff'); puff.emit({ x: L.centre[0], y: .3, z: L.centre[1] + L.cloudZ }, { amount: 24, size: .5, spread: 4 }); }
    if (clock.passed(S.hop[0])) sound('flip');
    if (clock.passed(S.rise[0])) sound('whoosh');
    if (clock.passed(S.loop[0] + .6)) sound('crown');
  }

  function flyingAt(dt) {
    const f = flight.update(dt), flying = f >= 0 && flight.active;
    const u = flying ? smooth(span(f, FLIGHT.loop)) : 0;
    fly(ferryLoop(u, FLIGHT), L.hover + .05 * Math.sin(idle * 1.2));
    chest.open(1);
    ferryCloud.grow(1);
    cloud.object.visible = scrolls.object.visible = true;
    cloud.object.scale.setScalar(1);
    cloud.pose({ fly: flying ? hold(f, FLIGHT.loop, .8) : 0 });
    L.scrolls.forEach(([x, y, z], i) => scrolls.pose(i, { x, y, z, yaw: Math.PI }));
    horse.object.position.set(L.horse[0], 0, L.horse[1]);
    horse.pose(dt > 0 ? dt : 0);
    Object.assign(wukong.travel, { weight: 1, x: L.wukong[0], z: L.wukong[1], yaw: Math.PI, surf: 1 });
    placeWukong(1);
    keeper.act.palms = keeper.act.offer = 0;
    keeper.act.wave = flying ? hold(f, [.6, 5.4], .8) : 0;
    if (flying) {
      for (const [hero] of walkers) if (hero !== wukong) hero.travel.cheer = hold(f, FLIGHT.cheer, .8);
      if (flight.passed(FLIGHT.cheer[0])) { sound('cheer'); burst(ferry.position.x, ferry.position.y + 2.4, ferry.position.z, { amount: 18, spread: 3, tint: 0xffd64a }); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    idle += step;
    const t = clock.update(dt);
    if (clock.settled) flyingAt(dt);
    else openingAt(t, step);
    for (const thing of [wukong, tang, bajie, sha, cloud, scrolls, keeper, crane, set]) thing.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, flight, storyTap]) action.reset();
    idle = 0; glitter = 0;
    for (const thing of [wukong, tang, bajie, sha, horse, cloud, scrolls, keeper, crane, set]) thing.reset();
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  return template.complete({
    update, reset, music: MUSIC.scrolls,
    tapTargets: [
      { ...wukong, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      tang, bajie, sha, horse, scrolls, keeper, crane,
      { id: 'golden-bell', object: set.bell.object, hit: set.bell.hit, onTap() { set.bell.tap.trigger(); sound('bell'); } },
      { id: 'lotus-pond', object: set.pond.object, hit: set.pond.hit, onTap() { set.pond.tap.trigger(); sound('chime'); } },
    ].map(toTapTarget),
  });
}
