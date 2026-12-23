import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { TOY_HATS, childrenView, createChild, createWorker } from './cast.js';
import { metadata } from './metadata.js';
import { createJoinIn } from './people.js';
import { STATION, createStation, stationGround } from './space-station.js';
import { SKY } from './solar-system.js';
import { createSpace } from './space.js';

// Scene 10, "The Astronaut", the last one: high above the Earth the hatch opens, the astronaut
// floats out on a safety cord and mends the solar wing; it unfolds and the station lights up.
// On the big video screen the two children stand on their roof at home and try on the hats of
// all ten jobs: what will you be when you grow up? Every tap on the astronaut is the next thing:
// a slow somersault under shooting stars, the wing once more, a video call with all the hats.
export const ASTRONAUT_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-4.4, 1.9, -4.35]), look: Object.freeze([.75, 1.85, 1]) }), // what the children see from their roof, out of the box
  hero: Object.freeze([.75, 1.75, 1]), waist: 1.1, // where the astronaut's middle floats, and how high that is above the feet
  start: Object.freeze([.2, 1.85, -5]), clear: Object.freeze([.2, 1.85, -1.6]),
  girl: Object.freeze({ x: -4.95, z: -4.55, yaw: .4 }), boy: Object.freeze({ x: -3.95, z: -4.45, yaw: .3 }), crew: Object.freeze({ x: 3.85, z: -4.55, yaw: -.15 }),
});
const L = ASTRONAUT_LAYOUT, LAST = TOY_HATS.length - 1;
export const ASTRONAUT_STEPS = Object.freeze({ hatch: [.3, 1.5], out: [1, 2.6], over: [2.4, 3.8], mend: [4, 5.6], unfold: [5.9, 7.7], cheer: [6.9, 7.8], hats: [8.7, 12.1], wave: [11.6, 13], settle: 13.8 });
const S = ASTRONAUT_STEPS;
export const astronautGround = stationGround;
// The camera turns freely every way, over the top too, round the middle of the station. The
// station is wide, so the path is wider sideways (`freeOrbit`): always near, never inside.
export const ASTRONAUT_POSE = Object.freeze({ position: [.9, 3.9, 9.8], target: [0, 2, -2.4], freeOrbit: Object.freeze([17, 12, 12]) });
export const ASTRONAUT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.2, -4], angle: 1, distance: 17, height: -.6 }, // the station above the Earth, the sun far behind it
    { t: 1.8, look: [.2, 1.9, -3.2], angle: -.2, distance: 7.4, height: .7 }, // the hatch opens
    { t: 3.7, look: [.8, 1.9, .5], angle: -.3, distance: 6.4, height: .8 },
    { t: 5.2, look: [1.2, 1.9, 1], angle: .05, distance: 5.4, height: .5 }, // mending
    { t: 7, look: [2.4, 1.3, .4], angle: .15, distance: 9, height: 1.6 }, // the wing unfolds, lights on
    { t: 9, look: [-4.3, 1.75, -4.4], angle: .16, distance: 5.6, height: .5 }, // a roof at home
    { t: 11.7, look: [-4.35, 1.75, -4.4], angle: .1, distance: 5.2, height: .4 },
    { t: 13.2, look: [.1, 1.8, -.5], angle: .1, distance: 10.6, height: 1.6 },
  ],
});
export const WALKS = Object.freeze({ order: Object.freeze(['flip', 'mend', 'call']),
  flip: Object.freeze({ end: 7.2, away: [.2, 1.6], turn: [1.2, 5], home: [5, 6.7] }), mend: Object.freeze({ end: 7.8, fold: [.2, 1.7], mend: [1.9, 3.7], unfold: [4, 5.8] }), call: Object.freeze({ end: 7.6, hats: [1.8, 5.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WALK_CINEMATICS = Object.freeze({
  flip: view(7.2, { t: 1.6, look: [.1, 2.2, .6], angle: -.12, distance: 9.4, height: .9 }, { t: 5.2, look: [.1, 2.2, .4], angle: .12, distance: 9.4, height: .9 }),
  mend: view(7.8, { t: 1.6, look: [1.6, 1.7, .9], angle: .1, distance: 6.6, height: .8 }, { t: 3.7, look: [1.7, 1.7, .9], angle: .05, distance: 6.6, height: .8 }, { t: 5.6, look: [2.3, 1.4, .4], angle: .15, distance: 9, height: 1.5 }),
  call: view(7.6, { t: 1.7, look: [-4.3, 1.75, -4.4], angle: .16, distance: 5.6, height: .5 }, { t: 5.6, look: [-4.3, 1.75, -4.4], angle: .1, distance: 5.4, height: .5 }),
});
/** The whole Earth below the station, while its cities light up. */
export const EARTH_CINEMATIC = view(6.4, { t: 1.7, look: [3, -4, -9], angle: -.22, distance: 19, height: 13 }, { t: 4.6, look: [3, -4, -9], angle: -.1, distance: 19, height: 13 });
const lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((n, i) => lerp(n, b[i], k)), MEND_YAW = Math.PI / 2, REST_YAW = .1;

export function createAstronautScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'astronaut'), ...ASTRONAUT_POSE, framing: { far: SKY.view }, renderScene: scene, intro: ASTRONAUT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x0e1644, hemisphere: [0xe8f0ff, 0x5a78b8, 1.9], sun: { color: 0xfff4dc, intensity: 2.3, position: [-9, 8, 8] } });
  const sound = createStorySound(audio), space = createSpace(THREE, scene, kit, { sound }), station = createStation(THREE, scene, kit, { sound });
  const float = addGroup(THREE, scene, 'Floating astronaut'), hero = createWorker(THREE, float, kit, 'astronaut', { sound }), crew = createWorker(THREE, scene, kit, 'crew', { ...L.crew, sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'all', copies: 'cheer', sound }), boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'all', copies: 'clap', sound }), crowd = [girl, boy, crew];
  const sparkles = createSparkles(THREE, scene, { count: 44, fog: false }), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, spread = 1) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 12, spread, tint }); }, back = new THREE.Vector3();
  const [bx, by, bz] = STATION.box, W = STATION.wing;

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); settled(); } });
  const walk = createActionClock(Math.max(...WALKS.order.map(key => WALKS[key].end)), { onEnd() { resetTravel(hero.travel); joining.rest(); settled(); } }), joining = createJoinIn(crowd);
  const ready = () => clock.settled && !walk.active && !hero.busy;
  let next = 0, now = 'flip', heading = 0, time = 0, where = [...L.hero], pitch = 0, hat = LAST;
  const story = {
    cinematic: () => (ready() ? WALK_CINEMATICS[WALKS.order[next]] : null),
    onTap() { sound(ready() ? 'radio' : 'hello'); if (!ready()) return; now = WALKS.order[next]; next = (next + 1) % WALKS.order.length; walk.start(); },
  };
  function settled() { Object.assign(station, { hatch: 1, wing: 1, power: 1 }); Object.assign(space, { shower: 0, joy: 0 }); where = [...L.hero]; pitch = 0; heading = REST_YAW; wear(LAST); }
  function wear(index) { hat = index; girl.gear.wear(index); boy.gear.wear(index); }
  /** All ten hats, one after the other; the space helmet stays on. */
  function parade(t, window) { const index = Math.max(0, Math.min(LAST, Math.floor(span(t, window) * TOY_HATS.length))); if (t < window[0] || index === hat) return; wear(index); sound('hat'); }
  const mending = (t, window, passed) => { for (const at of [.3, .8, 1.3]) if (passed(window[0] + at)) { sound('spanner'); sparkle(bx - .3, by, bz + .1, 0xffe07a, .3); } };

  function opening(t, step) {
    const T = hero.travel, out = smooth(span(t, S.out)), over = smooth(span(t, S.over)); where = mix(mix(L.start, L.clear, out), L.hero, over); pitch = .45 * hold(t, [S.out[0], S.over[1] - .5], .6);
    heading = t < .05 ? 0 : turnToward(heading, t < S.over[0] + .4 ? 0 : t < S.unfold[0] ? MEND_YAW : t < S.cheer[1] ? .5 : t < S.wave[0] - 1 ? -.9 : REST_YAW, step, 3);
    Object.assign(T, { weight: 1, x: 0, z: 0, yaw: 0, reach: hold(t, S.mend, .6), cheer: hold(t, S.cheer, .7), wave: hold(t, S.wave, .7) });
    station.hatch = smooth(span(t, S.hatch)); station.wing = smooth(span(t, S.unfold)); station.power = smooth(span(t, [S.unfold[0] + .8, S.unfold[1]])); space.joy = hold(t, S.cheer, .7);
    crew.travel.wave = hold(t, [S.over[0], S.over[1]], .7); crew.travel.clap = hold(t, S.cheer, .7); girl.travel.wave = boy.travel.wave = hold(t, [S.hats[0] - .6, S.hats[0] + .8], .7); girl.travel.cheer = boy.travel.cheer = hold(t, [S.hats[1] - .2, S.settle - 1], .7);
    if (t < S.hats[0] && hat !== 0) wear(0); parade(t, S.hats); mending(t, S.mend, clock.passed);
    if (clock.passed(S.hatch[0])) sound('hatch');
    if (clock.passed(S.out[0] + .3) || clock.passed(S.over[0] + .2)) sound('jet');
    if (clock.passed(S.unfold[0])) sound('wing');
    if (clock.passed(S.unfold[1] - .3)) { sound('rainbow'); sparkle(W.x + 2.4, .6, W.z, 0x9ad8ff, 3); }
    if (clock.passed(S.hats[1])) sound('cheer');
    if (clock.passed(S.wave[0] + .8)) sound('hello');
  }

  function work(n) {
    if (n >= WALKS[now].end) { walk.stop(); return; }
    const T = hero.travel, I = WALKS[now], cheer = (from, to) => { girl.travel.cheer = hold(n, [from, to], .7); boy.travel.clap = crew.travel.clap = hold(n, [from + .1, to], .7); space.joy = hold(n, [from, to], .7); }; T.weight = 1;
    if (now === 'flip') { // away from the wing, over and over, and home again
      const k = smooth(span(n, I.away)) * (1 - smooth(span(n, I.home))); where = mix(L.hero, [-.1, 2.25, 1.5], k); pitch = -Math.PI * 2 * smooth(span(n, I.turn)); heading = lerp(REST_YAW, .45, k); T.stop = .8 * hold(n, [I.turn[0], I.turn[1] - .4], .8); T.wave = hold(n, [5.3, 6.4], .7); space.shower = hold(n, [1, 5.6], .8); cheer(3, 5);
      if (walk.passed(I.away[0]) || walk.passed(I.home[0])) sound('jet');
      if (walk.passed(I.turn[0])) sound('starfall');
      if (walk.passed(4.6)) sound('cheer');
    } else if (now === 'mend') {
      heading = lerp(REST_YAW, MEND_YAW, smooth(span(n, [.3, 1.6])) * (1 - smooth(span(n, [I.mend[1] + .3, I.mend[1] + 1.6])))); T.reach = hold(n, I.mend, .6); T.cheer = hold(n, [5.4, 6.5], .7); station.wing = 1 - smooth(span(n, I.fold)) + smooth(span(n, I.unfold)); station.power = 1 - smooth(span(n, [I.fold[0], 1.2])) + smooth(span(n, [I.unfold[0] + .8, I.unfold[1]])); cheer(5.2, 6.5); mending(n, I.mend, walk.passed);
      if (walk.passed(I.fold[0]) || walk.passed(I.unfold[0])) sound('wing');
      if (walk.passed(I.unfold[1] - .3)) { sound('rainbow'); sparkle(W.x + 2.4, .6, W.z, 0x9ad8ff, 3); }
    } else { // hello down there: what will you be?
      heading = lerp(REST_YAW, -1.1, smooth(span(n, [.2, 1.4])) * (1 - smooth(span(n, [6, 7.2])))); T.wave = hold(n, [.6, 6], .7); if (n < I.hats[0] && n > 1.2 && hat !== 0) wear(0); parade(n, I.hats); girl.travel.wave = boy.travel.wave = hold(n, [.6, 2], .7); cheer(I.hats[1] - .1, 6.7);
      if (walk.passed(I.hats[1])) sound('cheer');
    }
    joining.soften();
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step; hero.aim = [-1.35 + .1 * Math.sin(time * 5), -.05, -.3, 0];
    if (!clock.settled) opening(t, step); else { const n = walk.update(step); joining.update(step); if (walk.active) work(n); }
    // Nothing weighs anything: everything out here drifts a little, legs hanging loose.
    hero.travel.sit = .22 + .06 * Math.sin(time * .8); float.position.set(where[0] + .05 * Math.sin(time * .6), where[1] + .09 * Math.sin(time * .9), where[2]); float.rotation.set(pitch + .05 * Math.sin(time * .7), heading, .06 * Math.sin(time * .5), 'YXZ');
    for (const thing of [hero, ...crowd, space, station, sparkles]) thing.update(step);
    hero.object.position.y = -L.waist; float.updateMatrix(); back.set(0, .1, -.42).applyMatrix4(float.matrix); station.tie(back.x, back.y, back.z);
  }
  function reset() {
    for (const thing of [clock, walk, hero, ...crowd, space, station, joining]) thing.reset();
    girl.object.position.y = boy.object.position.y = STATION.roof; crew.object.position.y = STATION.deck; sparkles.clear(); settled(); next = time = 0; now = 'flip'; heading = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const [earth, ...things] = space.targets;
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.astronaut, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, crew, ...things, ...station.targets].map(targetOf), { ...targetOf(earth), cinematic: () => EARTH_CINEMATIC },
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
