import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createEagles, createGoat } from './animals.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { thorPose } from './camera.js';
import { createLoki } from './loki.js';
import { metadata } from './metadata.js';
import { addAsgardSky } from './sky.js';
import { createThor } from './thor.js';
import { createYard, yardGround } from './yard.js';

// Scene 3, "Searching with Loki": Thor looks into a barrel (only a hen!), digs in the hay (only
// a goat!), while Loki looks behind the shields. Nothing. So Loki opens his cloak of feathers
// and flies a round over Thor to look from the sky.
export const SEARCH_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), loki: Object.freeze({ x: 1.5, z: -.1, yaw: -.25 }),
  goats: Object.freeze([Object.freeze({ id: 'tanngnjostr', x: -3.9, z: 2.7, yaw: 1.9 }), Object.freeze({ id: 'tanngrisnir', x: 5.6, z: .2, yaw: -1.2 })]),
});
const L = SEARCH_LAYOUT;
export const SEARCH_STEPS = Object.freeze({
  toBarrel: [0, 1.7], peek: [1.9, 3.1], hen: [2.5, 3.6], toHay: [3.8, 5.5], dig: [5.6, 7], home: [7.4, 8.3],
  shields: [3.1, 4.8], lokiBack: [5.4, 7.2], spread: [7.6, 12.4], round: [8.2, 12.6], wave: [9.8, 11.6], settle: 13.8,
});
const S = SEARCH_STEPS;
const BARREL_SPOT = [1.05, -1.3], HAY_SPOT = [-1.15, 1.5], START = [-.5, -5], BOAT_SPOT = [-1.12, -1.1];
/** Loki's round in the air, at progress k: behind Thor, never between him and the camera. */
function roundAt(k) {
  const a = k * Math.PI * 2, near = 1 - smooth(k / .25) + smooth((k - .75) / .25); // `near`: on his way from or to his place
  return [2 * Math.cos(a) + (L.loki.x - 2) * near, 2.1 * smooth(k / .28) * (1 - smooth((k - .74) / .26)), -1.7 - .8 * Math.sin(a) + (L.loki.z + 1.7) * near];
}
export const searchGround = (x, z) => (L.goats.some(goat => Math.hypot(x - goat.x, z - goat.z) < 1) ? 1.9 : yardGround(x, z));
export const SEARCH_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: searchGround });
export const SEARCH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.4, 1.5, -4.6], angle: .1, distance: 5.2, height: 1.4 }, // from the stable
    { t: 1.8, look: [1, 1.4, -1.4], angle: -.35, distance: 3.9, height: 1 },
    { t: 3.2, look: [1.2, 1.4, -1.3], angle: -.25, distance: 3.3, height: .9 }, // a hen!
    { t: 4.7, look: [0, 1.4, .2], angle: .1, distance: 3.8, height: 1 },
    { t: 6.1, look: [-1.3, 1.2, 1.5], angle: .5, distance: 3.4, height: 1.1 }, // only hay
    { t: 7.6, look: [-.6, 1.5, 1.1], angle: .35, distance: 3.6, height: .9 },
    { t: 9, look: [.35, 1.7, .5], angle: .1, distance: 4.4, height: .5 }, // the feather cloak
    { t: 11, look: [0, 2, .6], angle: .05, distance: 4.9, height: .3 },
    { t: 13, look: [0, 1.5, .8], angle: .12, distance: 4.4, height: .9 },
  ],
});
// His story tap: he lifts the big boat with his bare hands. Only a hen with her chicks!
export const LIFT = Object.freeze({ go: [.1, 1.2], grip: [1.2, 1.9], up: [1.9, 2.8], stroll: [2.6, 4.9], down: [4.9, 5.7], back: [5.8, 6.9], end: 7.2 });
export const LIFT_CINEMATIC = Object.freeze({
  duration: LIFT.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [-1.4, 1.2, -1], angle: .35, distance: 3.9, height: 1.1 },
    { t: 3, look: [-1.5, 1.2, -1], angle: .25, distance: 3.9, height: .8 },
    { t: 4.8, look: [-1.5, 1.1, -.9], angle: .3, distance: 3.8, height: .9 },
    { t: 6.4, look: [-.4, 1.4, .3], angle: .2, distance: 4, height: 1 },
  ],
});

export function createSearchScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'search'), ...SEARCH_POSE, renderScene: scene, intro: SEARCH_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xc8e4f0, fog: [34, 105], fogColor: 0xf2ead8, hemisphere: [0xfff2dc, 0x86885c, 2.1], sun: { color: 0xffe2ac, intensity: 2.2, position: [-7, 10, 8] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x4f96d6, mid: 0xb4dcee, horizon: 0xffe4b4, sun: { direction: [-.6, .36, -.7], color: 0xfff0b8, size: 4.8 }, cloud: 0xfffaf0 });
  const yard = createYard(THREE, scene, kit, { sound });
  const thor = createThor(THREE, scene, kit, { ...L.thor, hammer: false, reactions: ['shrug', 'laugh'], sound }), loki = createLoki(THREE, scene, kit, { ...L.loki, sound });
  const goats = L.goats.map(({ id, ...spot }) => createGoat(THREE, scene, kit, id, { ...spot, sound })), eagles = createEagles(THREE, scene);
  const sparkles = createSparkles(THREE, scene, { count: 40, name: 'Feather sparkles' }), above = new THREE.Vector3();

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !loki.busy, onSettle() { calm(); } });
  const lifting = createActionClock(LIFT.end, { onEnd() { calm(); yard.boat.lift = 0; yard.boat.stroll = -1; } });
  function calm() { for (const one of [thor, loki]) { resetTravel(one.travel); one.gaze.yaw = one.gaze.pitch = 0; one.expression = 'smile'; } loki.travel.y = 0; }
  const storyTap = createStoryTap({ plan: LIFT_CINEMATIC,
    ready: () => clock.settled && !lifting.active && !thor.busy, playing: () => lifting.active,
    start() { lifting.start(); heading = L.thor.yaw; sound('steps'); },
    react() { if (lifting.active) loki.onTap(); else thor.onTap(); } });
  let heading = 0, lokiYaw = 0, trail = 0;
  const mix = (a, b, k) => a + (b - a) * k;
  /** Moves someone from a to b during `window`; returns the heading of the way. */
  function go(T, a, b, t, window) { const k = smooth(span(t, window)); T.x = mix(a[0], b[0], k); T.z = mix(a[1], b[1], k); return Math.atan2(b[0] - a[0], b[1] - a[1]); }
  const walking = (t, [a, b]) => hold(t, [a, b - .35], .4);

  function thorSearches(t, dt) {
    const T = thor.travel, home = [L.thor.x, L.thor.z]; T.weight = 1;
    let want;
    if (t < S.toBarrel[1]) { const way = go(T, START, BARREL_SPOT, t, S.toBarrel); want = t > S.toBarrel[1] - .5 ? Math.PI / 2 : way; }
    else if (t < S.toHay[0]) want = Math.PI / 2;
    else if (t < S.toHay[1]) { const way = go(T, BARREL_SPOT, HAY_SPOT, t, S.toHay); want = t > S.toHay[1] - .5 ? -Math.PI / 2 : way; }
    else if (t < S.home[0]) want = -Math.PI / 2;
    else { go(T, HAY_SPOT, home, t, S.home); want = L.thor.yaw; }
    heading = turnToward(heading, want, dt, 3.6); T.yaw = heading;
    T.walk = walking(t, S.toBarrel) + walking(t, S.toHay) + walking(t, S.home);
    T.kneel = .34 * hold(t, [S.peek[0] - .3, S.hen[0]], .5) + .42 * hold(t, [S.dig[0] - .2, S.dig[1] - .2], .5);
    T.pat = hold(t, S.dig, .5); T.shrug = hold(t, [S.dig[1] + .1, S.home[0] + .2], .6); T.lookUp = hold(t, [S.round[0] + .2, S.round[1]], .8);
    T.wave = hold(t, S.wave, .7);
    thor.expression = hold(t, S.hen, .1) > .5 || t > S.spread[0] ? 'surprised' : 'smile';
    thor.gaze.yaw = Math.max(-.7, Math.min(.7, Math.sin(Math.atan2(loki.travel.x - T.x, loki.travel.z - T.z) - heading))) * T.lookUp;
  }
  function lokiSearches(t, dt) {
    const T = loki.travel, start = [-2.1, -5.4], corner = [1.9, -3.4], behind = [3.55, -1.15], home = [L.loki.x, L.loki.z]; T.weight = 1;
    let want = 0;
    if (t < 1.7) want = go(T, start, corner, t, [.1, 1.7]);
    else if (t < S.shields[0]) { want = go(T, corner, behind, t, [1.7, S.shields[0]]); }
    else if (t < S.lokiBack[0]) want = Math.PI - .5;
    else if (t < S.round[0]) { const way = go(T, behind, home, t, S.lokiBack); want = t > S.lokiBack[1] - .5 ? L.loki.yaw : way; }
    if (t >= S.round[0]) {
      const k = smooth(span(t, S.round)), [x, y, z] = roundAt(k), [ax, , az] = roundAt(Math.min(1, k + .02)); T.x = x; T.y = y; T.z = z;
      want = k > .001 && k < .93 ? Math.atan2(ax - x, az - z) : L.loki.yaw;
    } else T.y = 0;
    lokiYaw = turnToward(lokiYaw, want, dt, 4.2); T.yaw = lokiYaw;
    T.walk = walking(t, [.1, 1.8]) + walking(t, [1.75, S.shields[0]]) + walking(t, S.lokiBack);
    T.walk = Math.min(1, T.walk); T.peek = hold(t, S.shields, .5); T.shrug = hold(t, [S.shields[1] + .1, S.lokiBack[0]], .5);
    T.spread = hold(t, S.spread, .8); T.fly = .75 * hold(t, [S.round[0] + .5, S.round[1] - 1], .8);
    yard.shields.swing = hold(t, S.shields, .4);
  }
  function opening(t, dt) {
    lokiSearches(t, dt); thorSearches(t, dt);
    yard.barrel.pop = hold(t, S.hen, .35); yard.hay.dig = hold(t, S.dig, .4);
    if (clock.passed(.1)) { sound('morning'); sound('steps'); }
    if (clock.passed(S.hen[0])) sound('hen');
    if (clock.passed(S.hen[0] + .3)) sound('gasp');
    if (clock.passed(S.shields[0] + .3)) sound('shield');
    if (clock.passed(S.toHay[0])) sound('steps');
    if (clock.passed(S.dig[0] + .1)) sound('rustle');
    if (clock.passed(S.dig[1] - .5)) goats[0].onTap();
    if (clock.passed(S.dig[1] + .3)) sound('huh');
    if (clock.passed(S.spread[0] + .1)) sound('wings');
    if (clock.passed(S.round[0] + .3)) sound('soar');
    if (loki.travel.fly > .4) { trail += dt; if (trail > .12) { trail = 0; sparkles.emit(above.set(loki.travel.x, loki.travel.y + .9, loki.travel.z), { amount: 1, spread: .5, speed: .2, size: .09, life: 1, tint: 0xffe6b0 }); } }
  }
  function lift(e, dt) {
    const T = thor.travel, home = [L.thor.x, L.thor.z], { boat } = yard; T.weight = 1;
    let want;
    if (e < LIFT.go[1]) { const way = go(T, home, BOAT_SPOT, e, LIFT.go); want = e > LIFT.go[1] - .4 ? -Math.PI / 2 : way; }
    else if (e < LIFT.back[0]) { want = -Math.PI / 2; T.x = BOAT_SPOT[0] - .28 * boat.lift; } // a step closer as it tips
    else { go(T, BOAT_SPOT, home, e, LIFT.back); want = L.thor.yaw; }
    heading = turnToward(heading, want, dt, 3.8); T.yaw = heading;
    T.walk = walking(e, LIFT.go) + walking(e, LIFT.back) + .4 * hold(e, [LIFT.up[0], LIFT.up[1] - .3], .3);
    boat.lift = smooth(span(e, LIFT.up)) * (1 - smooth(span(e, LIFT.down)));
    boat.stroll = e < LIFT.up[0] || e > LIFT.down[1] - .1 ? -1 : Math.max(0, Math.min(1, span(e, LIFT.stroll)));
    // His hands hold the end of the keel and rise with it.
    const grip = smooth(span(e, LIFT.grip)) * (1 - smooth(span(e, [LIFT.down[1] - .1, LIFT.back[0] + .6])));
    T.stretch = grip * mix(.24, .63, boat.lift); T.kneel = .12 * grip * (1 - boat.lift);
    thor.gaze.pitch = .55 * hold(e, [LIFT.up[1] - .3, LIFT.down[0]], .5); thor.gaze.yaw = -.4 * hold(e, [LIFT.up[1] - .3, LIFT.down[0]], .5);
    loki.travel.weight = 1; Object.assign(loki.travel, { x: L.loki.x, z: L.loki.z, yaw: L.loki.yaw, point: hold(e, [2, 4], .7) });
    if (lifting.passed(LIFT.up[0])) sound('creak');
    if (lifting.passed(LIFT.stroll[0] + .1)) sound('hen');
    if (lifting.passed(LIFT.stroll[0] + .8)) sound('chirp');
    if (lifting.passed(LIFT.down[1] - .1)) { sound('pat'); sparkles.emit(above.set(-1.7, .2, -1.1), { amount: 8, spread: .5, speed: .6, tint: 0xf0dcb0 }); }
    if (lifting.passed(LIFT.back[0])) sound('huh');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else {
      yard.barrel.pop = yard.hay.dig = yard.shields.swing = 0;
      const e = lifting.update(step);
      if (lifting.active) lift(e, step);
    }
    thor.update(step); loki.update(step);
    goats.forEach(goat => { const T = thor.object.position; goat.look = Math.max(-1, Math.min(1, Math.sin(Math.atan2(T.x - goat.object.position.x, T.z - goat.object.position.z) - goat.object.rotation.y))); });
    for (const thing of [yard, ...goats, eagles, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, lifting, storyTap, thor, loki, yard, ...goats, eagles, sky]) thing.reset();
    sparkles.clear(); heading = Math.atan2(BARREL_SPOT[0] - START[0], BARREL_SPOT[1] - START[1]); lokiYaw = Math.atan2(4, 2); trail = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.search, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[loki, ...goats, ...yard.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
