import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { thorPose } from './camera.js';
import { createCat, createFreya } from './freya.js';
import { createBouquet, createGarden, gardenGround } from './garden.js';
import { metadata } from './metadata.js';
import { addAsgardSky } from './sky.js';
import { createGust } from './snowland.js';
import { createThor } from './thor.js';

// Scene 5, "Asking Freya": Thor brings flowers and begs. Freya snorts "No!" so hard that her
// necklace swings and a storm of petals pushes him back; only the stems are left in his hand.
export const FREYA_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), freya: Object.freeze({ x: 1.75, z: -.55, yaw: -.35 }),
  cats: Object.freeze([
    Object.freeze({ id: 'silver-cat', name: 'Silver cat', x: -2.1, z: .15, yaw: Math.PI / 2, coat: 0xaab4c8, stripe: 0x8490aa, awake: 0 }),
    Object.freeze({ id: 'golden-cat', name: 'Golden cat', x: 3.5, z: -1.6, yaw: -.7, coat: 0xf2b45e, stripe: 0xd98a3c, awake: 1 }),
  ]),
});
const L = FREYA_LAYOUT, FROM = [-.5, 5.2], PLEA = [.3, .5], BLOWN = [-.5, 1.15];
export const FREYA_STEPS = Object.freeze({ walk: [0, 2.5], plea: [2.7, 6.1], listen: 4.4, refuse: [6, 8.4], storm: [6.2, 8.2], proud: [8.8, 11.6], turn: 9.2, back: [9.4, 10.2], shrug: [10.6, 12], stems: [12.1, 12.7], settle: 13.4 });
const S = FREYA_STEPS;
export const freyaGround = (x, z) => Math.max(gardenGround(x, z), L.cats.some(cat => Math.hypot(x - cat.x, z - cat.z) < 1.1) ? 1.3 : 0);
export const FREYA_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: freyaGround });
export const FREYA_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.4, 1.4, 4.9], angle: 2.3, distance: 4, height: .7 }, // with flowers in his hand
    { t: 1.7, look: [0, 1.5, 2.4], angle: 1.5, distance: 3.9, height: .8 },
    { t: 3.4, look: [.6, 1.4, .3], angle: .75, distance: 3.9, height: .5 }, // please, Freya!
    { t: 5.6, look: [.7, 1.4, .15], angle: .6, distance: 3.6, height: .4 },
    { t: 7, look: [.45, 1.4, .4], angle: .7, distance: 4.2, height: .7 }, // NO!
    { t: 9, look: [.3, 1.4, .8], angle: .4, distance: 4.1, height: .6 },
    { t: 10.8, look: [.12, 1.6, .75], angle: .1, distance: 3.6, height: .4 }, // only stems
    { t: 12.2, look: [0, 1.6, .8], angle: .1, distance: 3.8, height: .7 },
  ],
});
// His story tap: he tries to lift the silver cat, and she only gets longer (an old tale).
export const CAT_LIFT = Object.freeze({ go: [.1, 1.7], grip: [1.8, 2.5], up: [2.5, 3.9], down: [5, 5.9], back: [6.1, 7.6], end: 7.9 });
const B = CAT_LIFT, CAT = L.cats[0], BEHIND = [CAT.x, CAT.z - .72];
export const CAT_CINEMATIC = Object.freeze({
  duration: B.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.6, look: [-1.8, 1.2, -.2], angle: .15, distance: 4, height: .9 },
    { t: 3.4, look: [-2, 1.25, -.1], angle: -.05, distance: 3.7, height: .8 },
    { t: 5.4, look: [-1.95, 1.25, -.1], angle: .1, distance: 3.8, height: .8 },
    { t: 7, look: [-.5, 1.4, .4], angle: .15, distance: 4, height: 1 },
  ],
});

export function createFreyaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'freya'), ...FREYA_POSE, renderScene: scene, intro: FREYA_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xd0ecf8, fog: [36, 110], fogColor: 0xfcecec, hemisphere: [0xfff6ee, 0x90a878, 2.1], sun: { color: 0xfff0cc, intensity: 2.1, position: [6, 10, 9] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x5fb0ec, mid: 0xb8e2f6, horizon: 0xffe0e0, sun: { direction: [.5, .4, -.76], color: 0xfff6cc, size: 4.4 }, cloud: 0xfffafc });
  const garden = createGarden(THREE, scene, kit, { sound });
  const thor = createThor(THREE, scene, kit, { ...L.thor, hammer: false, reactions: ['scratch', 'shrug'], sound }), freya = createFreya(THREE, scene, kit, { ...L.freya, sound });
  const cats = L.cats.map(cat => createCat(THREE, scene, kit, { ...cat, sound })), [silver, golden] = cats;
  const bouquet = createBouquet(THREE, thor.joint('rightWrist'), kit), gust = createGust(THREE, scene, { color: 0xf9a8c0 }), petals = createSparkles(THREE, scene, { count: 40, name: 'Petal sparkles' });
  const left = new THREE.Vector3(), right = new THREE.Vector3(), mouth = new THREE.Vector3();
  const there = createPathMover([[L.thor.x, 0, L.thor.z], [-.45, 0, -.35], [BEHIND[0] + .3, 0, BEHIND[1] - .05], [BEHIND[0], 0, BEHIND[1]]], { smoothing: .4 }), home = createPathMover([[BEHIND[0], 0, BEHIND[1]], [-.6, 0, -.3], [L.thor.x, 0, L.thor.z]], { smoothing: .4 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !freya.busy, onSettle: calm });
  const lifting = createActionClock(B.end, { onEnd: calm });
  function calm() { for (const one of [thor, freya]) { resetTravel(one.travel); one.gaze.yaw = one.gaze.pitch = 0; } thor.expression = 'smile'; thor.wind = garden.storm = 0; bouquet.show(0, 0); gust.play(0); for (const cat of cats) cat.held = cat.purr = cat.look = 0; }
  const storyTap = createStoryTap({ plan: CAT_CINEMATIC,
    ready: () => clock.settled && !lifting.active && !thor.busy, playing: () => lifting.active,
    start() { lifting.start(); heading = L.thor.yaw; sound('steps'); },
    react() { if (lifting.active) freya.onTap(); else thor.onTap(); } });
  const mix = (a, b, k) => a + (b - a) * k, toFreya = Math.atan2(L.freya.x - PLEA[0], L.freya.z - PLEA[1]);
  let heading = Math.PI;

  function opening(t, dt) {
    const T = thor.travel, F = freya.travel, k = smooth(span(t, S.walk)), pushed = smooth(span(t, [S.storm[0] + .2, S.storm[1] - .5])), back = smooth(span(t, S.back)), refusing = hold(t, S.refuse, .5);
    heading = turnToward(heading, t < S.walk[1] - .6 ? Math.atan2(PLEA[0] - FROM[0], PLEA[1] - FROM[1]) : t < S.turn ? toFreya : L.thor.yaw, dt, 3.2);
    T.weight = 1; T.yaw = heading;
    [T.x, T.z] = [0, 1].map(c => mix(mix(mix(FROM[c], PLEA[c], k), BLOWN[c], pushed), [L.thor.x, L.thor.z][c], back));
    T.walk = hold(t, [0, S.walk[1] - .4], .4) + hold(t, [S.back[0], S.back[1] - .3], .3);
    T.reach = .85 * hold(t, [.2, S.storm[1] - .5], .8) + .75 * hold(t, [S.turn + .5, S.stems[1] - .1], .8); T.kneel = .3 * hold(t, [S.plea[0], S.plea[1] - .5], .7); T.shrug = .55 * hold(t, S.shrug, .6);
    thor.wind = hold(t, S.storm, .45); garden.storm = hold(t, S.storm, .5);
    thor.expression = t > S.storm[0] ? 'surprised' : 'smile'; thor.gaze.pitch = .2 * hold(t, [S.turn + .6, S.shrug[0]], .5); thor.gaze.yaw = -.35 * hold(t, [S.turn + .6, S.shrug[0]], .5);
    F.weight = 1; F.x = L.freya.x; F.z = L.freya.z; F.yaw = turnToward(F.yaw, t > 2 && t < S.proud[0] ? toFreya + Math.PI - Math.PI * 2 : L.freya.yaw, dt, 2.4);
    F.sniff = hold(t, [-1, 1.9], .7); F.refuse = refusing; F.shake = hold(t, [S.refuse[0] + .5, S.refuse[1] - .1], .5); F.proud = hold(t, S.proud, .8); freya.gaze.pitch = .16 * hold(t, [S.plea[0], S.listen + 1], .5);
    bouquet.show(1 - smooth(span(t, [S.storm[0] + .3, S.storm[0] + .9])), 1 - smooth(span(t, S.stems)));
    freya.joint('head').updateWorldMatrix(true, false); freya.joint('head').localToWorld(mouth.set(0, 0, .2));
    gust.play(span(t, [S.storm[0], S.storm[0] + 1.7]), mouth.toArray(), [T.x - 1.3, 1.1, T.z + 1.2]);
    for (const cat of cats) cat.look = .4 * hold(t, [S.storm[0], S.storm[1] + .6], .5) * (cat === golden ? 1 : -.6);
    if (clock.passed(.1)) { sound('morning'); sound('steps'); }
    if (clock.passed(S.plea[0] + .3)) sound('hello');
    if (clock.passed(S.listen)) sound('gasp');
    if (clock.passed(S.storm[0])) { sound('hmph'); sound('petalStorm'); }
    if (clock.passed(S.storm[0] + .5)) sound('clink');
    if (clock.passed(S.proud[0] + .1)) golden.onTap();
    if (clock.passed(S.shrug[0])) sound('huh');
  }
  function lift(e, dt) {
    const T = thor.travel; T.weight = 1;
    let want = 0;
    if (e < B.back[0]) { const k = smooth(span(e, B.go)), { position, yaw } = there.progress(k); T.x = position[0]; T.z = position[2]; want = k > .001 && k < .86 ? yaw : k >= .86 ? 0 : heading; }
    else { const k = smooth(span(e, B.back)), { position, yaw } = home.progress(k); T.x = position[0]; T.z = position[2]; want = k > .8 ? L.thor.yaw : yaw; }
    heading = turnToward(heading, want, dt, 3.8); T.yaw = heading;
    T.walk = hold(e, [B.go[0], B.go[1] - .35], .4) + hold(e, [B.back[0], B.back[1] - .35], .4);
    const grip = smooth(span(e, B.grip)) * (1 - smooth(span(e, [B.down[1] - .1, B.back[0] + .4]))), up = smooth(span(e, B.up)) * (1 - smooth(span(e, B.down)));
    T.stretch = grip * mix(.12, .36, up); T.kneel = .5 * grip * (1 - up);
    thor.expression = up > .5 ? 'surprised' : 'smile'; thor.gaze.pitch = .1 * grip;
    // The cat's middle follows his hands; her paws never leave the ground.
    for (const [name, at] of [['leftWrist', left], ['rightWrist', right]]) { thor.joint(name).updateWorldMatrix(true, false); thor.joint(name).localToWorld(at.set(0, -.1, 0)); }
    silver.held = up > 0 ? mix(.38, (left.y + right.y) / 2 + .06, up) : 0; silver.purr = hold(e, [B.up[1], B.back[0] + .4], .6);
    freya.travel.weight = 1; Object.assign(freya.travel, { x: L.freya.x, z: L.freya.z, yaw: L.freya.yaw, giggle: hold(e, [B.up[1] - .3, B.down[0] + .8], .8) });
    if (lifting.passed(B.up[0])) sound('meow');
    if (lifting.passed(B.up[1] - .2)) { sound('giggle'); petals.emit(mouth.set(CAT.x, 1.7, CAT.z), { amount: 8, spread: 1, tint: 0xffc8d8 }); }
    if (lifting.passed(B.up[1] + .3)) sound('purr');
    if (lifting.passed(B.back[0])) sound('huh');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step); else lifting.update(step);
    thor.update(step); // before the cat, who follows his hands
    if (lifting.active) lift(lifting.t, step);
    for (const thing of [freya, ...cats, garden, sky, petals]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, lifting, storyTap, thor, freya, ...cats, garden, sky]) thing.reset();
    petals.clear(); calm(); heading = Math.PI - .1; freya.travel.yaw = L.freya.yaw;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.freya, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[freya, ...cats, ...garden.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
