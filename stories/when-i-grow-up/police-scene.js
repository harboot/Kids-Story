import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { CROSSROADS, createCrossroads, createDucks, createTraffic, crossGround } from './crossroads.js';
import { metadata } from './metadata.js';
import { addSky } from './sky.js';
import { createVehicle } from './vehicles.js';

// Scene 3, "The Police Officer": a bright noon at the crossroads. The officer on his round
// stand blows the whistle and spreads his arms: the cars stop at the lines. The two
// children cross on one side, a family of ducks on the other; last comes a mother, whom
// he has shown the way to her lost little girl. Story tap (the officer): he stops the
// traffic again and the ducks cross back.
export const POLICE_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-3.6, 1.35, 5]), look: Object.freeze([.2, 1.6, 0]) }), // what the children see
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), west: -CROSSROADS.zebra, east: CROSSROADS.zebra,
  girl: Object.freeze({ x: -3.95, z: 4.5, yaw: .35 }), boy: Object.freeze({ x: -4.95, z: 5.1, yaw: .4 }),
  lost: Object.freeze({ x: -7.1, z: 4.1, yaw: Math.PI / 2 }), mum: Object.freeze({ x: -6.35, z: 4.1, yaw: -Math.PI / 2 }),
});
const L = POLICE_LAYOUT;
export const POLICE_STEPS = Object.freeze({ whistle: [1.6, 2.7], stop: [2.6, 9.6], girl: [4.5, 7.6], boy: [4.7, 7.9], ducks: [4.4, 9.6], point: [6.3, 7.5], mum: [6.6, 9.7], hug: [9.7, 12], salute: [10.4, 12.2], settle: 13.2 });
const S = POLICE_STEPS;
export const policeGround = crossGround;
export const POLICE_POSE = Object.freeze({ position: [1.1, 3.4, 8.6], target: [-.3, 1.35, .6], orbitGround: crossGround, lookUpLimit: 55 });
export const POLICE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, .8, 0], angle: .75, distance: 11, height: 7.6 }, // the busy crossroads
    { t: 2.1, look: [0, 1.8, 0], angle: .35, distance: 5, height: .7 }, // the whistle
    { t: 4, look: [0, 1.6, .2], angle: .1, distance: 7.4, height: 1.5 }, // everybody stops
    { t: 6, look: [-3, 1.1, .8], angle: .3, distance: 7.2, height: 1.5 }, // the children
    { t: 8, look: [3.2, .9, 1.6], angle: -.15, distance: 6.4, height: 1.5 }, // the ducks
    { t: 10.2, look: [-5.8, 1.15, 3.9], angle: .35, distance: 5, height: .9 }, // found!
    { t: 12, look: [-1.6, 1.4, 1.4], angle: .2, distance: 7, height: 1.5 },
  ],
});
export const CROSSING = Object.freeze({ whistle: [.1, 1.1], stop: [.9, 7.6], ducks: [2.6, 7.4], wave: [7.6, 8.5], end: 9.2 });
export const CROSSING_CINEMATIC = Object.freeze({ duration: 9.2, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [0, 1.7, .1], angle: .2, distance: 6.4, height: 1 }, { t: 4.6, look: [2.4, 1.1, .8], angle: -.05, distance: 7.4, height: 1.8 }, { t: 7.4, look: [1.6, 1.2, .4], angle: 0, distance: 7.6, height: 1.8 }] });

export function createPoliceScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'police'), ...POLICE_POSE, renderScene: scene, intro: POLICE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe6fa, fog: [36, 98], fogColor: 0xdcf0f6, hemisphere: [0xffffff, 0x9aa890, 2.2], sun: { color: 0xfff6e0, intensity: 2.3, position: [5, 11, 8] } });
  const sky = addSky(THREE, scene, { top: 0x2f8ae6, mid: 0x86ccf6, horizon: 0xe2f5fb, sun: { direction: [.6, .75, -.6], color: 0xfff6c0, size: 4 } });
  const sound = createStorySound(audio), town = createCrossroads(THREE, scene, kit, { sound }), ducks = createDucks(THREE, scene, kit, { sound });
  const vehicle = (kind, options = {}) => createVehicle(THREE, scene, kit, kind, { sound, ...options });
  const [taxi, lorry, van, car] = ['taxi', 'lorry', 'van', 'car'].map(kind => vehicle(kind));
  const traffic = createTraffic([{ vehicle: taxi, lane: 1, start: -4 }, { vehicle: van, lane: 1, start: -28 }, { vehicle: car, lane: -1, start: -27 }, { vehicle: lorry, lane: -1, start: -34 }]);
  const parked = [vehicle('bus', { x: 2.15, z: -10.8 }), vehicle('police', { x: 8.6, z: -6.1, yaw: -Math.PI / 2, cue: 'siren' })];
  const hero = createWorker(THREE, scene, kit, 'police', { ...L.hero, sound }), mum = createWorker(THREE, scene, kit, 'mum', { ...L.mum, sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'police', copies: 'stop', sound }), boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'police', copies: 'salute', sound });
  const lost = createWorker(THREE, scene, kit, 'lost', { ...L.lost, sound }), crowd = [girl, boy, mum, lost];
  const sparkles = createSparkles(THREE, scene, { count: 36 }), spot = { x: 0, y: 0, z: 0 };
  const hearts = (x, y, z, tint = 0xff7a9a) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 12, spread: .9, tint }); };
  const west = L.west;
  const walks = [
    { who: girl, window: S.girl, path: createPathMover([[west + .45, 0, -4.6], [west + .45, 0, 3.6], [L.girl.x, 0, L.girl.z]]), end: L.girl.yaw },
    { who: boy, window: S.boy, path: createPathMover([[west - .5, 0, -5], [west - .5, 0, 3.8], [L.boy.x, 0, L.boy.z]]), end: L.boy.yaw },
    { who: mum, window: S.mum, path: createPathMover([[west - .1, 0, -8], [west - .1, 0, 2.6], [west - .7, 0, 3.8], [L.mum.x, 0, L.mum.z]]), end: L.mum.yaw },
  ];
  hero.object.position.y = CROSSROADS.stand;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(),
    onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); lost.expression = 'smile'; ducks.lead = ducks.south; ducks.walking = 0; traffic.hold = false; } });
  const crossing = createActionClock(CROSSING.end, { onEnd() { resetTravel(hero.travel); ducks.walking = 0; ducks.lead = from + half; traffic.hold = false; } });
  const story = createStoryTap({ plan: CROSSING_CINEMATIC, ready: () => clock.settled && !crossing.active && !hero.busy, playing: () => crossing.active,
    start() { from = ducks.lead; crossing.start(); }, react() { if (crossing.active) sound('hello'); else hero.onTap(); } });
  const half = ducks.loop.length / 2;
  let from = ducks.south;

  /** The officer's signals: the whistle, then both arms out. */
  const signal = (t, { whistle, stop }) => { hero.travel.whistle = hold(t, whistle, .4); hero.travel.stop = hold(t, stop, .6); };

  function opening(t, step) {
    if (clock.passed(S.whistle[0] + .3)) sound('whistle');
    if (clock.passed(S.whistle[1] + .1)) sound('brakes');
    signal(t, S); traffic.hold = t > S.whistle[0] + .4 && t < S.stop[1] + .3;
    Object.assign(hero.travel, { weight: 1, x: 0, z: 0, yaw: L.hero.yaw - .55 * hold(t, S.point, .6), wave: 0, salute: hold(t, S.salute, .7) });
    for (const { who, window, path, end } of walks) {
      const at = path.progress(smooth(span(t, window))), turn = smooth(span(t, [window[1] - .5, window[1]]));
      const yaw = at.yaw + Math.atan2(Math.sin(end - at.yaw), Math.cos(end - at.yaw)) * turn;
      Object.assign(who.travel, { weight: 1, x: at.position[0], z: at.position[2], yaw, walk: hold(t, [window[0], window[1] - .3], .25) });
    }
    ducks.lead = ducks.north + half * smooth(span(t, S.ducks)); ducks.walking = hold(t, [S.ducks[0], S.ducks[1] - .4], .4);
    if (clock.passed(S.ducks[0] + .5) || clock.passed(S.ducks[0] + 3)) sound('quack');
    // The lost little girl waits and looks; then there is Mum.
    lost.expression = t < S.point[0] ? 'sad' : 'smile';
    Object.assign(lost.travel, { weight: 1, x: L.lost.x, z: L.lost.z, yaw: L.lost.yaw, wave: hold(t, [S.point[0] + .5, S.mum[1] - .9], .7), carry: .85 * hold(t, S.hug, .5) });
    mum.travel.carry = .75 * hold(t, S.hug, .5); mum.travel.lean = .8 * hold(t, S.hug, .6);
    if (clock.passed(S.point[0])) sound('hello');
    if (clock.passed(S.hug[0] + .2)) { sound('cheer'); hearts(-6.7, 1.9, 4.1); }
    girl.travel.cheer = boy.travel.cheer = hold(t, [S.hug[0] + .2, S.hug[1]], .7);
    if (step > 0 && clock.passed(S.boy[1])) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      const n = crossing.update(step);
      if (crossing.active) {
        Object.assign(hero.travel, { weight: 1, x: 0, z: 0, yaw: L.hero.yaw }); signal(n, CROSSING); hero.travel.wave = hold(n, CROSSING.wave, .6);
        traffic.hold = n > CROSSING.whistle[0] + .3 && n < CROSSING.stop[1] + .2;
        ducks.lead = from + half * smooth(span(n, CROSSING.ducks)); ducks.walking = hold(n, [CROSSING.ducks[0], CROSSING.ducks[1] - .4], .4);
        if (crossing.passed(CROSSING.whistle[0] + .3)) sound('whistle');
        if (crossing.passed(1.2)) sound('brakes');
        if (crossing.passed(CROSSING.ducks[0] + .4) || crossing.passed(CROSSING.ducks[0] + 2.8)) sound('quack');
        if (crossing.passed(CROSSING.wave[0])) { sound('cheer'); hearts(L.hero.x, 2.9, .2, 0xffe07a); }
      }
    }
    town.stop = traffic.hold ? 1 : 0;
    for (const thing of [hero, ...crowd, ducks, traffic, ...parked, town, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, crossing, story, hero, ...crowd, ducks, traffic, ...parked, town, sky]) thing.reset();
    hero.object.position.y = CROSSROADS.stand; sparkles.clear(); from = ducks.south;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.police, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, mum, lost, taxi, lorry, van, car, ...parked, ...town.targets].map(targetOf),
    { ...targetOf(ducks), onTap() { ducks.onTap(); } },
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
