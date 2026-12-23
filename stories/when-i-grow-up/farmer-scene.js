import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { createCrops, createSpray } from './crops.js';
import { FARM, createFarm, crowing, farmGround } from './farm.js';
import { TRACTOR_SEAT, createCow, createHens, createTractor } from './farm-life.js';
import { metadata } from './metadata.js';
import { createJoinIn } from './people.js';
import { createPet } from './pets.js';
import { addSky } from './sky.js';

// Scene 8, "The Farmer": the rooster crows as the sun comes up. The farmer walks along the
// field sowing seeds, waters them, and a little rain cloud helps. The sun crosses the sky,
// day after day, while carrots, cabbages, pumpkins and maize grow tall; then the tractor comes
// with the harvest and she bites into a carrot. Every tap on her is the next job: watering
// (the field grows once more), harvesting into the crate, and feeding the hens.
export const FARMER_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-2.9, 1.4, 3.6]), look: Object.freeze([.3, 1.5, -.6]) }), // what the children see
  hero: Object.freeze({ x: -.95, z: -.1, yaw: .45 }), sow: Object.freeze([[5.2, 0, 2.85], [.4, 0, 2.85], [-.95, 0, 1.5], [-.95, 0, -.1]]), water: 1.5, // the way she looks at the field
  girl: Object.freeze({ x: -2.75, z: 1, yaw: 1 }), boy: Object.freeze({ x: -3.75, z: 1.75, yaw: 1.15 }),
  tractor: Object.freeze([-17, -3.1]), dog: Object.freeze({ x: -4.4, z: -1.5, yaw: .8 }), cow: Object.freeze({ x: -7.2, z: -1.7, yaw: .9 }), hens: Object.freeze([-5.5, 4.2]), food: Object.freeze([-.6, 1.45]),
});
const L = FARMER_LAYOUT;
export const FARMER_STEPS = Object.freeze({ crow: .3, sow: [1.7, 4.8], seeds: [1.9, 3.7], water: [4.9, 6.9], rain: [5.4, 7.4], grow: [6.6, 10], tractor: [9.3, 11.7], bite: [11.6, 12.4], cheer: [12.5, 13], settle: 13.9 });
const S = FARMER_STEPS;
export const farmerGround = farmGround;
export const FARMER_POSE = Object.freeze({ position: [.9, 3.7, 10.2], target: [.2, 1.5, 0], turnLimit: .85 });
export const FARMER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-2.1, 1.7, -2.4], angle: .25, distance: 6, height: .5 }, // cock-a-doodle-doo
    { t: 1.5, look: [-1, 2.2, -2], angle: .1, distance: 13, height: 3 }, // the whole farm
    { t: 3, look: [2.8, 1.2, 1.8], angle: .1, distance: 6.4, height: 1.2 }, // sowing
    { t: 5, look: [.2, 1.5, .1], angle: 0, distance: 6, height: .8 }, // watering
    { t: 6.8, look: [3, .5, .6], angle: .1, distance: 5.4, height: .9 }, // down with the seedlings
    { t: 9.6, look: [3, 1.5, -1], angle: -.1, distance: 7.6, height: .9 }, // up with the maize
    { t: 11.4, look: [-1.8, 1.4, -2], angle: .1, distance: 9.4, height: 1.8 }, // the harvest comes home
    { t: 13, look: [-.5, 1.6, -.2], angle: .1, distance: 6.4, height: 1 },
  ],
});
export const CHORES = Object.freeze({ order: Object.freeze(['water', 'harvest', 'feed']),
  water: Object.freeze({ end: 8.2, clear: [.2, 1], pour: [1, 3], rain: [1.4, 3.6], grow: [3, 6.4] }), harvest: Object.freeze({ end: 8.4, pick: [1, 4.2], clear: [4.5, 5.1], grow: [5, 7.6] }), feed: Object.freeze({ end: 7.4, throw: [.5, 3], run: [.8, 5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const CHORE_CINEMATICS = Object.freeze({
  water: view(8.4, { t: 1.4, look: [.6, 1.6, 0], angle: 0, distance: 7.4, height: 1 }, { t: 3.6, look: [2.8, .8, .2], angle: .05, distance: 6.6, height: 1.1 }, { t: 6.4, look: [2.4, 1.5, -.6], angle: -.05, distance: 8, height: 1.2 }),
  harvest: view(8.6, { t: 1.4, look: [1.2, 1.7, .1], angle: .05, distance: 8.4, height: 1.2 }, { t: 4.4, look: [-.6, 1.5, -.1], angle: .05, distance: 7.4, height: 1.2 }, { t: 6.8, look: [1.4, 1.4, -.2], angle: 0, distance: 8.4, height: 1.3 }),
  feed: view(7.6, { t: 1.4, look: [-1.4, 1.1, 1], angle: .05, distance: 7, height: 1.4 }, { t: 5.2, look: [-.8, 1.1, 1], angle: .15, distance: 6.4, height: 1.4 }),
});
const CAN = Object.freeze([-1.05, -.1, -.45, .3]), clamp = v => Math.max(0, Math.min(1, v)); // the arm that holds the can (see `reach` in people.js)
const lerp = (a, b, k) => a + (b - a) * k, lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createFarmerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'farmer'), ...FARMER_POSE, renderScene: scene, intro: FARMER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xd4ecf4, fog: [40, 100], fogColor: 0xf0eed8, hemisphere: [0xffffff, 0xa8a07c, 2.1], sun: { color: 0xffecc0, intensity: 2.3, position: [-6, 10, 9] } });
  const sky = addSky(THREE, scene, { top: 0x3f9ae8, mid: 0xa4d8f4, horizon: 0xffe4b4, sun: { direction: [-.42, .3, -.8], color: 0xfff0a0, size: 6 } });
  const sound = createStorySound(audio), farm = createFarm(THREE, scene, kit, { sound }), crops = createCrops(THREE, scene, kit);
  const hero = createWorker(THREE, scene, kit, 'farmer', { ...L.hero, sound }), tractor = createTractor(THREE, scene, kit, { x: L.tractor[1], z: FARM.track[0], sound }), hand = createWorker(THREE, tractor.body, kit, 'farmhand', { x: TRACTOR_SEAT[0], z: TRACTOR_SEAT[1], sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'farmer', copies: 'cheer', sound }), boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'farmer', copies: 'clap', sound }), crowd = [girl, boy, hand];
  const dog = createPet(THREE, scene, kit, 'sheepdog', { ...L.dog, sound }), cow = createCow(THREE, scene, kit, { ...L.cow, sound }), hens = createHens(THREE, scene, kit, { home: L.hens, food: L.food, sound });
  const water = createSpray(THREE, scene, 'Can water', 0x5ab4f0, .05, 24), seeds = createSpray(THREE, scene, 'Seeds', 0xf4d890, .045, 14), tip = new THREE.Vector3();
  const sparkles = createSparkles(THREE, scene, { count: 44 }), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 14, spread: 1.2, tint }); };
  const walk = createPathMover(L.sow);

  const sitDown = () => { hand.travel.sit = 1; };
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); settled(); } });
  const chore = createActionClock(Math.max(...CHORES.order.map(key => CHORES[key].end)), { onEnd() { resetTravel(hero.travel); joining.rest(); settled(); } }), joining = createJoinIn(crowd);
  const ready = () => clock.settled && !chore.active && !hero.busy;
  let next = 0, now = 'water', heading = 0, pouring = 0, sowing = 0;
  const story = {
    cinematic: () => (ready() ? CHORE_CINEMATICS[CHORES.order[next]] : null),
    onTap() { sound('hello'); if (!ready()) return; now = CHORES.order[next]; next = (next + 1) % CHORES.order.length; hero.gear.holding = now === 'water' ? 'can' : null; hero.aim = [...CAN]; chore.start(); },
  };
  function settled() { sitDown(); crops.grow = [1, 1, 1, 1]; crops.pick = 0; Object.assign(farm, { rain: 0, crow: 0, days: 0 }); tractor.x = L.tractor[1]; tractor.run = 0; hens.feed = 0; dog.happy = 0; hero.gear.holding = null; pouring = sowing = 0; }
  const growing = (u, order = 1) => [0, 1, 2, 3].map(row => clamp(u * 1.45 - row * .15 * order));

  function opening(t, step) {
    const T = hero.travel, way = walk.progress(smooth(span(t, S.sow))), [x, , z] = way.position, want = t < S.sow[1] - .4 ? way.yaw : t < S.grow[0] + .6 ? L.water : L.hero.yaw;
    heading = t < .05 ? -Math.PI / 2 : turnToward(heading, want, step, 4.5);
    const sow = hold(t, S.seeds, .5), pour = hold(t, S.water, .6); sowing = sow; pouring = hold(t, [S.water[0] + .5, S.water[1]], .4);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: hold(t, [S.sow[0], S.sow[1] - .3], .3), reach: Math.max(sow, pour), whistle: hold(t, S.bite, .7), cheer: hold(t, S.cheer, .7), wave: hold(t, [S.grow[1] - .8, S.grow[1] + .3], .7) });
    hero.aim = t < S.sow[1] - .2 ? [-.95, -.5 + .3 * Math.sin(t * 6), -.35, 0] : [...CAN]; hero.gear.holding = t < S.sow[1] - .2 ? null : t < S.grow[1] ? 'can' : 'carrot';
    farm.crow = crowing(t, S.crow); farm.rain = hold(t, S.rain, .8); farm.days = t > S.grow[0] && t < S.grow[1] ? 2 * span(t, S.grow) : 0; crops.grow = growing(span(t, S.grow));
    tractor.x = lerp(L.tractor[0], L.tractor[1], smooth(span(t, S.tractor))); tractor.run = hold(t, S.tractor, .5); dog.happy = hold(t, [S.tractor[0], S.settle - .8], .5);
    if (clock.passed(S.crow)) sound('crow');
    if (clock.passed(S.seeds[0]) || clock.passed(S.seeds[0] + 1)) sound('seeds');
    if (clock.passed(S.water[0] + .5)) sound('spray');
    if (clock.passed(S.rain[0] + .6)) sound('rain');
    for (const at of [0, .8, 1.6, 2.4]) if (clock.passed(S.grow[0] + .3 + at)) { sound('sprout'); sparkle(1.4 + at * 1.6, .8 + at * .4, 1.2 - at * 1.4, 0xd8ff8a); }
    if (clock.passed(S.tractor[0])) sound('tractor');
    if (clock.passed(S.bite[0] + .5)) sound('crunch');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(-.9, 2.6, 0, 0xffd24a); }
    girl.travel.cheer = Math.max(hold(t, S.cheer, .7), hold(t, [S.grow[1] - 1.3, S.grow[1] - .3], .7)); boy.travel.clap = girl.travel.cheer; hand.travel.wave = hold(t, [S.tractor[1] - .6, S.tractor[1] + .4], .7); sitDown();
  }

  function work(n) {
    if (n >= CHORES[now].end) { chore.stop(); return; }
    const T = hero.travel, I = CHORES[now], cheer = (from, to) => { girl.travel.cheer = hand.travel.cheer = boy.travel.clap = hold(n, [from, to], .7); }; Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z });
    if (now === 'water') { // back to little shoots, then the whole field grows again
      T.yaw = lerpAngle(L.hero.yaw, L.water, hold(n, [.1, I.pour[1]], .8)); T.reach = hold(n, [.3, I.pour[1]], .7); pouring = hold(n, I.pour, .4); farm.rain = hold(n, I.rain, .8); crops.grow = n < I.grow[0] ? Array(4).fill(1 - .95 * smooth(span(n, I.clear))) : growing(span(n, I.grow)).map(g => Math.max(.05, g)); farm.days = n > I.grow[0] && n < I.grow[1] ? span(n, I.grow) : 0; T.cheer = hold(n, [6.2, 7.2], .7); cheer(6, 7);
      if (chore.passed(I.pour[0])) sound('spray');
      if (chore.passed(I.rain[0] + .4)) sound('rain');
      for (const at of [.3, 1.2, 2.1]) if (chore.passed(I.grow[0] + at)) { sound('sprout'); sparkle(1.2 + at * 1.8, 1, .8 - at, 0xd8ff8a); }
    } else if (now === 'harvest') { // up they jump, over her head and into the crate; and new ones grow
      T.yaw = lerpAngle(L.hero.yaw, 1.2, hold(n, [.1, 3.4], .8)); T.raise = hold(n, [.5, 3.6], .8); T.clap = hold(n, [4.9, 6.4], .7); cheer(4, 6);
      if (n < I.clear[1]) { crops.pick = clamp(span(n, I.pick)); const left = 1 - smooth(span(n, I.clear)); crops.grow = [left, 1, left, 1]; } else { crops.pick = 0; const g = clamp(span(n, [I.clear[1], I.grow[1]])); crops.grow = [g, 1, g, 1]; }
      for (const at of [.3, 1, 1.7, 2.4]) if (chore.passed(I.pick[0] + at)) sound('pop');
      if (chore.passed(I.pick[1])) { sound('chime'); sparkle(FARM.crate[0], 1.1, FARM.crate[1], 0xffb03a); }
      if (chore.passed(I.grow[0] + .4)) sound('sprout');
    } else { // grain for the hens
      T.yaw = lerpAngle(L.hero.yaw, .2, hold(n, [.1, 5.6], .8)); T.reach = hold(n, I.throw, .7); hero.aim = [-.95, -.1 + .3 * Math.sin(n * 5), -.35, 0]; sowing = hold(n, [I.throw[0] + .3, I.throw[1]], .4); hens.feed = smooth(span(n, [I.run[0], I.run[0] + 1.5])) * (1 - smooth(span(n, [I.run[1], I.run[1] + 1.9]))); dog.happy = hold(n, [1, 5.4], .5); cheer(2.8, 4.4);
      if (chore.passed(I.throw[0] + .3) || chore.passed(I.throw[0] + 1.3)) sound('seeds');
      if (chore.passed(I.run[0]) || chore.passed(3.4)) sound('cluck');
    }
    sitDown(); joining.soften();
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step); else { const n = chore.update(step); joining.update(step); if (chore.active) work(n); }
    for (const thing of [hero, ...crowd, farm, crops, tractor, dog, cow, hens, sky, sparkles]) thing.update(step);
    const yaw = hero.object.rotation.y, ahead = [Math.sin(yaw), Math.cos(yaw)]; hero.gear.tip.getWorldPosition(tip); water.update(step, pouring, tip, [ahead[0] * .9, ahead[1] * .9], .5, .12);
    hero.joint('rightWrist').getWorldPosition(tip); const throwing = clock.settled ? ahead : [-.4, -1]; seeds.update(step, sowing, tip, throwing.map(v => v * 1.3), .6, .35);
  }
  function reset() {
    for (const thing of [clock, chore, hero, ...crowd, farm, crops, tractor, dog, cow, hens, sky, joining, water, seeds]) thing.reset();
    sparkles.clear(); hand.object.position.y = .28; settled(); next = 0; now = 'water'; heading = -Math.PI / 2; hero.aim = [...CAN];
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.farmer, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, hand, tractor, dog, cow, hens, ...farm.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
