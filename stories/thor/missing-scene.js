import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createGoat, createRavens } from './animals.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { thorPose } from './camera.js';
import { CHAMBER, chamberGround, createBeardFinds, createChamber } from './chamber.js';
import { metadata } from './metadata.js';
import { addAsgardSky } from './sky.js';
import { createThor } from './thor.js';

// Scene 2, "The Missing Hammer": Thor snores in his big bed. He sits up, stretches, and pats
// the stand beside him: no hammer! He looks under the bed, where only two eyes blink back,
// walks to the middle of the room and calls so loudly that the shields swing.
const { bed: BED } = CHAMBER;
export const MISSING_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .7, yaw: .15 }), hips: Object.freeze([-3.05, BED.z]), edge: Object.freeze([-2.95, -.98]), look: Object.freeze([0, -1.3]),
  goat: Object.freeze({ x: 2.2, z: -2.3, yaw: -.5 }), ravens: Object.freeze({ x: -5.9, z: -4.3, yaw: .7 }),
});
const L = MISSING_LAYOUT;
export const MISSING_STEPS = Object.freeze({ snore: [0, 2.2], rise: [2.2, 3.3], turn: [3.2, 4.1], stretch: [3.6, 4.7], pat: [5, 6.5], gasp: 6.5, stand: [7.1, 7.8], walk: [7.7, 9.3], kneel: [9.3, 10.7], back: [11.1, 12.3], call: [12.2, 13.1], settle: 13.8 });
const S = MISSING_STEPS;
export const missingGround = (x, z) => (Math.hypot(x - L.goat.x, z - L.goat.z) < 1.1 ? 1.9 : Math.hypot(x - L.ravens.x, z - L.ravens.z) < 1.4 ? 3 : chamberGround(x, z));
// An interior: the camera turns only round its open front.
export const MISSING_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: missingGround, turnLimit: .85 });
export const MISSING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.5, 1.1, -1.5], angle: .5, distance: 3.6, height: 1.7 }, // snoring
    { t: 2.4, look: [-3.3, 1.2, -1.4], angle: .3, distance: 3.1, height: 1.1 },
    { t: 4.4, look: [-2.95, 1.55, -.9], angle: .15, distance: 3.2, height: .5 }, // good morning
    { t: 6.3, look: [-3.1, 1.4, -.7], angle: .1, distance: 2.9, height: .7 }, // where is it?
    { t: 7.4, look: [-2.8, 1.5, -.6], angle: .25, distance: 3.2, height: .5 },
    { t: 8.6, look: [-1, 1.3, -.4], angle: .25, distance: 3.6, height: .6 },
    { t: 9.8, look: [-.8, .75, -1.2], angle: .15, distance: 3.6, height: .5 }, // under the bed
    { t: 10.8, look: [-.8, .75, -1.2], angle: 0, distance: 3.4, height: .5 },
    { t: 12.2, look: [0, 1.5, .4], angle: .05, distance: 3.5, height: .45 }, // MY HAMMER!
    { t: 13, look: [0, 1.5, .7], angle: .1, distance: 3.6, height: .6 },
  ],
});
// His story tap: he shakes his beard, and out come an apple, a spoon and a little bird.
export const BEARD = Object.freeze({ shake: [.3, 3.2], end: 5.6 });
export const BEARD_CINEMATIC = Object.freeze({
  duration: BEARD.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [0, 1.6, .8], angle: .2, distance: 2.7, height: .3 },
    { t: 3.1, look: [0, 1.6, .8], angle: -.05, distance: 3, height: .3 },
    { t: 4.4, look: [0, 1.8, .8], angle: -.1, distance: 3.5, height: .5 },
  ],
});

export function createMissingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'missing'), ...MISSING_POSE, renderScene: scene, intro: MISSING_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf6dcb8, fog: [40, 110], fogColor: 0xf8e8cc, hemisphere: [0xfff2dc, 0xa07850, 2.3], sun: { color: 0xffe2ae, intensity: 1.7, position: [3, 6, 10] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x6fa8e0, mid: 0xf6cfa0, horizon: 0xffe6b8, sun: { direction: [.12, .16, -1], color: 0xfff4cc, size: 5 }, cloud: 0xfff0e2, shade: 0xa08878 });
  const chamber = createChamber(THREE, scene, kit, { sound });
  const thor = createThor(THREE, scene, kit, { ...L.thor, hammer: false, reactions: ['scratch', 'shrug'], sound });
  thor.seat = BED.top + .19;
  const goat = createGoat(THREE, scene, kit, 'tanngrisnir', { ...L.goat, sound }), ravens = createRavens(THREE, scene, kit, { ...L.ravens, sound });
  const finds = createBeardFinds(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 30, name: 'Stand sparkles' });
  const spot = { x: CHAMBER.stand[0], y: 1.2, z: CHAMBER.stand[1] }, chin = new THREE.Vector3();
  const toBed = createPathMover([[L.edge[0], 0, L.edge[1] + .75], [-1.6, 0, .1], [-.2, 0, -.25], [L.look[0], 0, L.look[1]]]), home = createPathMover([[L.look[0], 0, L.look[1]], [L.thor.x, 0, L.thor.z]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy, onSettle() { resetTravel(thor.travel); thor.gaze.yaw = thor.gaze.pitch = 0; thor.expression = 'smile'; } });
  const search = createActionClock(BEARD.end, { onEnd() { resetTravel(thor.travel); thor.gaze.pitch = 0; } });
  const storyTap = createStoryTap({ plan: BEARD_CINEMATIC,
    ready: () => clock.settled && !search.active && !thor.busy, playing: () => search.active,
    start() { search.start(); sound('hmm'); },
    react() { if (search.active) { sound('rustle'); goat.onTap(); } else thor.onTap(); } });
  let heading = Math.PI / 2, time = 0;
  const lerp = (a, b, k) => a + (b - a) * k;

  function opening(t, dt) {
    const T = thor.travel, up = smooth(span(t, S.rise)), round = smooth(span(t, S.turn)), stood = smooth(span(t, S.stand));
    T.weight = 1; T.lie = 1 - up; T.sit = up * (1 - stood); T.knees = smooth(span(t, [S.turn[0] + .35, S.turn[1] + .1])) * (1 - stood);
    T.stretch = hold(t, S.stretch, .7); T.pat = hold(t, S.pat, .5); T.kneel = hold(t, [S.kneel[0], S.kneel[1]], .6);
    T.shrug = hold(t, S.call, .6); T.walk = hold(t, S.walk, .45) + hold(t, [S.back[0] + .15, S.back[1] - .1], .4);
    if (t < S.walk[0]) { // on the bed, then on its edge, then on his feet in front of it
      T.x = lerp(L.hips[0], L.edge[0], round); T.z = lerp(L.hips[1], L.edge[1], round) + .75 * stood; heading = Math.PI / 2 * (1 - round);
    } else if (t < S.back[0]) {
      const k = smooth(span(t, S.walk)), { position, yaw } = toBed.progress(k);
      T.x = position[0]; T.z = position[2]; heading = turnToward(heading, k > .72 ? -Math.PI / 2 : yaw, dt, 3.4);
    } else {
      const { position } = home.progress(smooth(span(t, S.back)));
      T.x = position[0]; T.z = position[2]; heading = turnToward(heading, L.thor.yaw, dt, 3.2);
    }
    T.yaw = heading;
    thor.gaze.yaw = -.55 * hold(t, [S.gasp - .3, S.stand[0]], .4) + .5 * hold(t, [S.call[0] - .6, S.call[1] - .4], .4); thor.gaze.pitch = .28 * hold(t, [S.gasp - .3, S.stand[0]], .4);
    thor.expression = t < S.rise[0] + .7 || (t > S.pat[0] - .2 && t < S.gasp - .35) ? 'sleepy' : t < S.gasp ? 'smile' : 'surprised';
    chamber.bed.sleep = 1 - smooth(span(t, [S.rise[0], S.turn[1]]));
    chamber.bed.snore = (1 - up) * Math.sin(time * 2.9) * hold(t, [-1, S.snore[1]], .5);
    chamber.bed.peep = hold(t, [S.kneel[0] + .5, S.kneel[1] + .2], .4);
    chamber.stand.glow = hold(t, [S.gasp, S.stand[1]], .4);
    chamber.rattle.amount = hold(t, [S.call[0] + .2, S.call[1] + .4], .4);
    goat.look = Math.max(-1, Math.min(1, Math.sin(Math.atan2(T.x - L.goat.x, T.z - L.goat.z) - L.goat.yaw)));
    if (clock.passed(.05)) sound('snore');
    if (clock.passed(S.stretch[0] + .1)) sound('yawn');
    if (clock.passed(S.pat[0] + .4)) sound('pat');
    if (clock.passed(S.gasp)) { sound('gasp'); sparkles.emit(spot, { amount: 9, spread: .5, tint: 0xbfe8ff }); }
    if (clock.passed(S.walk[0])) sound('steps');
    if (clock.passed(S.kneel[0] + .7)) sound('huh');
    if (clock.passed(S.call[0] + .1)) sound('shout');
  }
  function shaking(e) {
    const T = thor.travel;
    T.beard = hold(e, BEARD.shake, .7); T.shrug = hold(e, [4.1, 4.7], .6);
    thor.gaze.pitch = .16 * hold(e, BEARD.shake, .6);
    if (search.passed(.6)) sound('rustle');
    if (search.passed(1.3)) sound('plop');
    if (search.passed(2)) sound('clink');
    if (search.passed(2.8)) sound('chirp');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    let e = -1;
    if (!clock.settled) opening(t, step);
    else {
      Object.assign(chamber.bed, { sleep: 0, snore: 0, peep: 0 }); chamber.stand.glow = chamber.rattle.amount = 0; goat.look = 0;
      e = search.update(step);
      if (search.active) shaking(e); else e = -1;
    }
    thor.update(step);
    thor.joint('head').updateWorldMatrix(true, false); thor.joint('head').localToWorld(chin.set(0, -.12, .16));
    finds.play(e, chin);
    for (const thing of [chamber, goat, ravens, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, search, storyTap, thor, chamber, goat, ravens, sky]) thing.reset();
    sparkles.clear(); heading = Math.PI / 2; time = 0;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.missing, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[goat, ravens, ...chamber.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
