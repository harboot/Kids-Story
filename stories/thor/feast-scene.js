import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBride } from './bride.js';
import { thorPose } from './camera.js';
import { FOOD, createFeast } from './feast.js';
import { createIceHall, icehallGround } from './icehall.js';
import { createLoki } from './loki.js';
import { metadata } from './metadata.js';
import { addAsgardSky } from './sky.js';
import { createThor } from './thor.js';
import { createThrym } from './thrym.js';

// Scene 8, "The Giant Feast": Thor forgets that he is a shy bride. He flips up his veil, eats
// everything on the table and empties a barrel of juice, while Thrym behind him cannot
// believe his eyes. Then the veil is down again: who, me?
export const FEAST_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), loki: Object.freeze({ x: -1.75, z: .1, yaw: .5 }), thrym: Object.freeze({ x: 1.7, z: -7.9, yaw: -.15 }),
});
const L = FEAST_LAYOUT;
export const FEAST_STEPS = Object.freeze({ welcome: [.2, 1.6], eat: 2.1, gap: .43, fetch: [6.8, 7.6], drink: [7, 9.1], gulp: [7.7, 8.9], putBack: [9.2, 10], amazed: [8.6, 11.6], down: 9.9, curtsy: [10.4, 11.8], settle: 13.2 });
const S = FEAST_STEPS, FLY = .62, ORDER = [2, 7, 1, 8, 3, 6, 0, 9, 4, 5];
export const FEAST_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: icehallGround });
export const FEAST_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.7, 2.5, -.6], angle: -.12, distance: 7.4, height: .4 }, // the bride and the giant
    { t: 1.8, look: [.1, 1.6, .7], angle: -.05, distance: 4.6, height: .6 },
    { t: 3.6, look: [0, 1.5, 1], angle: .2, distance: 3.6, height: .75 }, // munch, munch
    { t: 6, look: [.1, 1.5, 1], angle: -.15, distance: 3.7, height: .65 },
    { t: 8, look: [0, 1.75, .8], angle: -.1, distance: 4, height: .3 }, // glug, glug
    { t: 9.8, look: [.4, 2.3, .2], angle: -.16, distance: 5.4, height: .3 }, // what a hungry bride!
    { t: 11.4, look: [0, 1.6, .8], angle: .1, distance: 3.9, height: .5 }, // who, me?
  ],
});
// His story tap: a second helping, even faster, a tottering tower of plates, and a burp.
export const SECOND = Object.freeze({ eat: .5, gap: .37, totter: [2, 5.6], burp: [5.2, 6.1], end: 7.8 });
const B = SECOND;
export const SECOND_CINEMATIC = Object.freeze({
  duration: B.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [.1, 1.5, 1], angle: .15, distance: 3.7, height: .7 },
    { t: 3.6, look: [.25, 1.5, 1], angle: -.1, distance: 3.8, height: .7 },
    { t: 5.4, look: [.3, 2, .5], angle: -.15, distance: 4.9, height: .3 },
    { t: 6.8, look: [0, 1.6, .8], angle: .1, distance: 4, height: .6 },
  ],
});

export function createFeastScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'feast'), ...FEAST_POSE, renderScene: scene, intro: FEAST_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x7c8cc0, fog: [40, 110], fogColor: 0xc4c8e4, hemisphere: [0xf4f0ff, 0x9c7c74, 2.3], sun: { color: 0xffdcb0, intensity: 1.9, position: [3, 7, 11] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x2e4088, mid: 0x7088d0, horizon: 0xc8d4f8, cloud: 0xe4e8fc, shade: 0x686c98 });
  const hall = createIceHall(THREE, scene, kit, { sound }), feast = createFeast(THREE, scene, kit);
  const thor = createThor(THREE, scene, kit, { ...L.thor, hammer: false, reactions: ['curtsy', 'laugh'], sound }), bride = createBride(THREE, thor, kit), loki = createLoki(THREE, scene, kit, { ...L.loki, sound }), thrym = createThrym(THREE, scene, kit, { ...L.thrym, sound });
  const crumbs = createSparkles(THREE, scene, { count: 50, name: 'Crumbs' }), hand = new THREE.Vector3();

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !loki.busy, onSettle: calm });
  const second = createActionClock(B.end, { onEnd: calm });
  /** The table is laid again, his veil is down, and the tower of plates shows what he ate. */
  function calm() {
    for (const one of [thor, loki]) { resetTravel(one.travel); one.gaze.yaw = one.gaze.pitch = 0; one.expression = 'smile'; }
    for (const name of Object.keys(thrym.travel)) thrym.travel[name] = 0; thrym.gaze.yaw = thrym.gaze.pitch = 0; thrym.talking = false;
    thor.munch = hall.gust = 0; Object.assign(bride, { worn: 1, veil: 1, drop: 0, lift: 0, swirl: 0, wind: 0 });
    feast.progress.fill(-1); feast.held = feast.tip = feast.totter = 0; feast.plates = FOOD.length;
  }
  const storyTap = createStoryTap({ plan: SECOND_CINEMATIC,
    ready: () => clock.settled && !second.active && !thor.busy, playing: () => second.active,
    start() { second.start(); sound('hmm'); },
    react() { if (second.active) thrym.onTap(); else thor.onTap(); } });

  /** He eats everything from `from` on, one thing every `gap` seconds, hand after hand. */
  function gobble(t, { eat, gap }, timer, before) {
    const end = eat + ORDER.length * gap + FLY - gap, last = ORDER.filter((_, i) => t > eat + i * gap + FLY).length;
    thor.munch = Math.PI * (t - eat - FLY) / gap; thor.travel.eat = hold(t, [eat - .4, end - .1], .8);
    ORDER.forEach((food, i) => { const at = eat + i * gap; feast.progress[food] = t < at ? -1 : (t - at) / FLY; if (timer.passed(at + FLY)) { if (i % 2 === 0) sound('munch'); crumbs.emit(feast.mouth, { amount: 3, spread: .3, speed: .5, size: .06, life: .6, tint: 0xffe0a8 }); } });
    feast.plates = before + last;
    return end;
  }
  function opening(t) {
    bride.lift = t > S.eat - .8 && t < S.down ? 1 : 0;
    gobble(t, S, clock, 0);
    thor.travel.drink = hold(t, [S.drink[0], S.drink[1] - .1], .8); feast.held = smooth(span(t, S.fetch)) * (1 - smooth(span(t, S.putBack))); feast.tip = hold(t, S.gulp, .6);
    thor.travel.curtsy = hold(t, S.curtsy, .8); thor.gaze.yaw = -.2 * hold(t, S.curtsy, .8);
    // Food comes back while nobody looks at the table.
    if (t > S.curtsy[0]) feast.progress.fill(-1);
    thrym.travel.laugh = hold(t, S.welcome, .8); thrym.travel.amazed = hold(t, [S.eat + 2, S.eat + 4], .9) + hold(t, S.amazed, .9); thrym.gaze.pitch = .2 * smooth(span(t, [1.8, 2.8])) * (1 - smooth(span(t, [S.settle - 1, S.settle]))); thrym.talking = t > S.amazed[0] + .3 && t < S.amazed[1] - .6;
    loki.travel.shrug = .8 * hold(t, [S.amazed[0] + 1.2, S.amazed[1] + .2], .8); loki.expression = t > S.eat + 1.5 && t < S.down ? 'surprised' : 'smile'; loki.gaze.yaw = -.35 * hold(t, [S.amazed[0] + 1, S.amazed[1]], .6);
    if (clock.passed(.3)) sound('giantLaugh');
    if (clock.passed(S.eat - .6)) sound('hmm');
    if (clock.passed(S.gulp[0])) sound('gulp');
    if (clock.passed(S.putBack[1])) sound('knock');
    if (clock.passed(S.amazed[0])) sound('gasp');
    if (clock.passed(S.curtsy[0])) sound('curtsy');
  }
  function helping(e) {
    const end = gobble(e, B, second, FOOD.length); if (e > B.burp[1]) { feast.progress.fill(-1); feast.plates = FOOD.length; }
    feast.totter = hold(e, B.totter, 1); hall.gust = hold(e, B.burp, .35); bride.lift = e < B.burp[1] + .3 ? 1 : 0; bride.wind = .3 * hall.gust;
    thor.travel.curtsy = .9 * hold(e, [B.burp[1] + .3, B.end - .8], .7); thor.expression = e > end + .1 && e < B.burp[1] + .2 ? 'surprised' : 'smile';
    thrym.travel.amazed = hold(e, [2.2, B.end - 1], .9); loki.travel.shrug = .7 * hold(e, [B.burp[0] + .3, B.end - .9], .7); loki.expression = e > 2 && e < B.burp[1] ? 'surprised' : 'smile';
    if (second.passed(B.totter[0])) sound('plates');
    if (second.passed(B.totter[0] + 1.6)) sound('plates');
    if (second.passed(B.burp[0])) { sound('burp'); crumbs.emit(feast.mouth, { amount: 14, spread: .6, speed: 1.3, size: .1, tint: 0xd8ecff }); }
    if (second.passed(B.burp[1] + .3)) sound('curtsy');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t);
    else { second.update(step); if (second.active) helping(second.t); }
    for (const thing of [thor, bride, loki, thrym]) thing.update(step);
    // The food goes to his mouth, and the barrel rests in both hands.
    thor.joint('head').updateWorldMatrix(true, false); thor.joint('head').localToWorld(feast.mouth.set(0, -.02, .2));
    feast.grip.set(0, 0, 0); for (const name of ['leftWrist', 'rightWrist']) { thor.joint(name).updateWorldMatrix(true, false); feast.grip.add(thor.joint(name).localToWorld(hand.set(0, -.1, 0))); } feast.grip.multiplyScalar(.5);
    for (const thing of [feast, hall, sky, crumbs]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, second, storyTap, thor, bride, loki, thrym, feast, hall, sky]) thing.reset();
    crumbs.clear(); calm(); feast.plates = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.feast, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[loki, thrym, ...hall.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
