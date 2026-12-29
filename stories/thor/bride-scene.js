import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBride } from './bride.js';
import { thorPose } from './camera.js';
import { createCat, createFreya } from './freya.js';
import { createLoki } from './loki.js';
import { metadata } from './metadata.js';
import { createBrideFilm } from './bride-watch.js';
import { addAsgardSky } from './sky.js';
import { createThor } from './thor.js';
import { WARDROBE, createDoves, createWardrobe, wardrobeGround } from './wardrobe.js';

// Scene 6, "The Funny Bride": Loki has a plan. Thor changes behind Freya's folding screen,
// clothes fly over it, and he comes out as a bride. Two doves lower the veil over his face,
// but it is far too short for his big red beard.
export const BRIDE_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), loki: Object.freeze({ x: -1.6, z: -.15, yaw: .6 }), freya: Object.freeze({ x: 1.65, z: -.4, yaw: -.45 }),
  cat: Object.freeze({ id: 'golden-cat', name: 'Golden cat', x: WARDROBE.basket[0], z: WARDROBE.basket[1], yaw: -.9, coat: 0xf2b45e, stripe: 0xd98a3c, awake: 0 }),
});
const L = BRIDE_LAYOUT, SCREEN = WARDROBE.screen, FROM = [.35, -.6], HIDDEN = [SCREEN.x, SCREEN.z - .85], CORNER = [[.62, 0, -1.7], [.45, 0, -2.8]], BASKET_TOP = .3;
export const BRIDE_STEPS = Object.freeze({ shrug: [.1, 1.1], enter: [1.3, 3.5], toss: 3.6, change: [3.5, 6], dress: [4.4, 5], leave: [6.1, 8.8], fly: [6.4, 8.5], veil: [8.3, 8.9], lower: [9.1, 10.5], puff: [11, 12], shrug2: [11.4, 12.4], settle: 13.6 });
const S = BRIDE_STEPS;
export const brideGround = (x, z) => Math.max(wardrobeGround(x, z), Math.hypot(x - L.cat.x, z - L.cat.z) < 1.2 ? 1.5 : 0);
export const BRIDE_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: brideGround });

// His story tap: a curtsy and two turns; the wind of it blows the veil up, and he hides his beard.
export const TWIRL = Object.freeze({ curtsy: [.1, 1.1], spin: [1.5, 5.7], open: [3, 6.6], hide: [6.7, 7.9], end: 8.8 });
const W = TWIRL;
export const TWIRL_CINEMATIC = Object.freeze({
  duration: W.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [0, 1.3, .8], angle: .15, distance: 4.4, height: .8 },
    { t: 3.6, look: [0, 1.25, .8], angle: -.1, distance: 4.6, height: 1 },
    { t: 6, look: [0, 1.5, .8], angle: .1, distance: 3.7, height: .4 },
    { t: 7.8, look: [0, 1.5, .8], angle: .15, distance: 3.8, height: .7 },
  ],
});

export function createBrideScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'bride'), ...BRIDE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf8dcd8, fog: [40, 110], fogColor: 0xfce8e0, hemisphere: [0xfff4ee, 0xb88878, 2.3], sun: { color: 0xffeccc, intensity: 1.7, position: [3, 6, 10] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x64b0ea, mid: 0xc0e4f6, horizon: 0xffe6dc, sun: { direction: [-.3, .3, -1], color: 0xfff6cc, size: 4.4 }, cloud: 0xfffafc });
  const room = createWardrobe(THREE, scene, kit, { sound }), sill = room.targets.find(({ id }) => id === 'window').object.position;
  const doves = createDoves(THREE, scene, kit, { home: [sill.x, 2.24, sill.z + .25], sound });
  const thor = createThor(THREE, scene, kit, { ...L.thor, hammer: false, reactions: ['curtsy', 'shrug'], sound }), bride = createBride(THREE, thor, kit);
  const loki = createLoki(THREE, scene, kit, { ...L.loki, sound }), freya = createFreya(THREE, scene, kit, { ...L.freya, necklace: false, sound }), cat = createCat(THREE, scene, kit, { ...L.cat, sound });
  cat.object.position.y = BASKET_TOP;
  const sparkles = createSparkles(THREE, scene, { count: 40, name: 'Bridal sparkles' }), crownAt = new THREE.Vector3(), at = new THREE.Vector3();
  const hidden = [HIDDEN[0], 0, HIDDEN[1]];
  const enter = createPathMover([[FROM[0], 0, FROM[1]], ...CORNER, hidden], { smoothing: .4 }), leave = createPathMover([hidden, CORNER[1], CORNER[0], [L.thor.x, 0, L.thor.z]], { smoothing: .4 });

  let storyTime = 0, passed = () => false;
  const film = createBrideFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const twirl = createActionClock(W.end, { onEnd: calm });
  /** Everyone in place; Thor is dressed and stays a bride. */
  function calm() {
    for (const one of [thor, loki, freya]) { resetTravel(one.travel); one.gaze.yaw = one.gaze.pitch = 0; }
    thor.expression = 'smile'; thor.wind = 0; Object.assign(bride, { worn: 1, veil: 1, drop: 0, lift: 0, swirl: 0 });
    room.toss(-1); room.screen.shake = room.mirror.shine = 0; doves.carry(0);
  }
  const storyTap = createStoryTap({ plan: TWIRL_CINEMATIC,
    ready: () => !film.playing && !twirl.active && !thor.busy, playing: () => twirl.active,
    start() { twirl.start(); sound('curtsy'); },
    react() { if (twirl.active) loki.onTap(); else thor.onTap(); } });
  let heading = .2;

  function opening(t, dt) {
    const T = thor.travel, inside = t >= S.leave[0], window = inside ? S.leave : S.enter, k = smooth(span(t, window)), { position, yaw } = (inside ? leave : enter).progress(k);
    T.weight = 1; T.x = position[0]; T.z = position[2];
    heading = turnToward(heading, k > .002 && k < (inside ? .9 : .93) ? yaw : inside ? L.thor.yaw : 0, dt, 4.4); T.yaw = heading;
    T.walk = hold(t, [S.enter[0], S.enter[1] - .4], .4) + hold(t, [S.leave[0], S.leave[1] - .4], .4);
    T.shrug = .8 * hold(t, S.shrug, .6) * (t < 2 ? 1 : 0) + .7 * hold(t, S.shrug2, .7);
    const changing = hold(t, S.change, .5);
    room.toss(t - S.toss); room.screen.shake = changing; thor.gaze.yaw = .3 * changing * Math.sin((t - S.change[0]) * 3);
    thor.expression = t < S.enter[0] || changing > .5 || t > S.puff[0] && t < S.puff[1] + .6 ? 'surprised' : 'smile';
    Object.assign(bride, { worn: smooth(span(t, S.dress)), veil: smooth(span(t, S.veil)), drop: 1.05 * (1 - smooth(span(t, S.lower))), lift: t > S.puff[0] && t < S.puff[1] ? 1 : 0, swirl: .35 * hold(t, [S.leave[1] - .4, S.leave[1] + .3], .5) });
    // The doves fly in from the window and hold the crown until it sits on his head.
    thor.joint('head').updateWorldMatrix(true, false); thor.joint('head').localToWorld(crownAt.set(0, .3 + bride.drop, 0));
    doves.carry(smooth(span(t, S.fly)) * (1 - smooth(span(t, [S.lower[1] + .1, S.settle - .4]))), crownAt);
    room.mirror.shine = .6 * hold(t, [S.lower[1], S.shrug2[0]], .6);
    loki.travel.weight = 1; Object.assign(loki.travel, { x: L.loki.x, z: L.loki.z, yaw: L.loki.yaw, point: hold(t, [-1, 1.2], .8) }); loki.gaze.yaw = -.5 * changing; loki.travel.shrug = .6 * hold(t, [S.puff[0] + .2, S.shrug2[1]], .6);
    freya.travel.weight = 1; Object.assign(freya.travel, { x: L.freya.x, z: L.freya.z, yaw: L.freya.yaw, giggle: hold(t, [S.leave[1] - .6, S.lower[0]], .8) + hold(t, [S.puff[0] + .2, S.shrug2[1]], .7) }); freya.gaze.yaw = -.3 * changing;
    if (passed(.1)) { sound('morning'); sound('hey'); }
    if (passed(S.shrug[0] + .4)) sound('huh');
    if (passed(S.enter[0])) sound('steps');
    if (passed(S.change[0])) sound('rustle');
    if (passed(S.change[0] + 1.2)) { sound('rustle'); sound('knock'); }
    if (passed(S.leave[0] + .2)) { sound('wedding'); sound('steps'); }
    if (passed(S.fly[0])) sound('coo');
    if (passed(S.lower[0])) { sound('dream'); sparkles.emit(crownAt, { amount: 14, spread: .8, tint: 0xfff0c8 }); }
    if (passed(S.puff[0])) sound('puff');
    if (passed(S.puff[0] + .4)) sound('giggle');
  }
  function turnRound(e) {
    const T = thor.travel, spin = smooth(span(e, W.spin)), whirl = hold(e, [W.spin[0] + .3, W.spin[1] - .9], .8);
    T.weight = 1; T.x = L.thor.x; T.z = L.thor.z; T.yaw = L.thor.yaw + 2 * Math.PI * 2 * spin;
    T.curtsy = Math.min(1, hold(e, W.curtsy, .7) + .8 * whirl); T.beard = hold(e, W.hide, .8);
    bride.swirl = whirl; bride.lift = e > W.open[0] && e < W.open[1] ? 1 : 0; thor.wind = .7 * whirl;
    thor.expression = e > W.spin[1] - .4 ? 'surprised' : 'smile'; room.mirror.shine = .7 * whirl;
    freya.travel.weight = 1; Object.assign(freya.travel, { x: L.freya.x, z: L.freya.z, yaw: L.freya.yaw, giggle: hold(e, [W.spin[1] - .6, W.hide[1] - .4], .8) });
    loki.travel.weight = 1; Object.assign(loki.travel, { x: L.loki.x, z: L.loki.z, yaw: L.loki.yaw, shrug: .7 * hold(e, [W.spin[1] - .2, W.hide[1] - .4], .7) });
    if (twirl.passed(W.spin[0])) { sound('dance'); sound('swing'); }
    for (const when of [2.4, 3.4, 4.4]) if (twirl.passed(when)) sparkles.emit(at.set(L.thor.x, .7, L.thor.z), { amount: 8, spread: 1.2, tint: 0xffd0e0 });
    if (twirl.passed(W.open[0])) sound('puff');
    if (twirl.passed(W.spin[1] - .2)) sound('giggle');
    if (twirl.passed(W.hide[0])) sound('gasp');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else { twirl.update(step); if (twirl.active) turnRound(twirl.t); }
    passed = () => false;
    for (const thing of [thor, bride, loki, freya, cat, doves, room, sky, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ twirl, storyTap, thor, bride, loki, freya, cat, doves, room, sky]) thing.reset();
    sparkles.clear(); calm(); heading = .2;
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.bride, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[loki, freya, cat, doves, ...room.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
