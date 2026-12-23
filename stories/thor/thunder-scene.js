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
import { HAMMER_TIP } from './hammer.js';
import { createLoki } from './loki.js';
import { metadata } from './metadata.js';
import { createReaction } from './props.js';
import { addAsgardSky, createThunder } from './sky.js';
import { TERRACE, createGuests, createSledThrone, createTerrace, leapAt, terraceGround } from './terrace.js';
import { createThor } from './thor.js';
import { createThrym } from './thrym.js';

// Scene 9, "Thunder Returns": Thrym gives his bride a present: Mjolnir on a velvet cushion.
// The hammer flies into Thor's hand by itself. The veil flies off, lightning strikes, the
// dress is gone, and the giants roll and slide away and hide behind the snow.
export const THUNDER_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), loki: Object.freeze({ x: -1.8, z: .3, yaw: .5 }),
  thrym: Object.freeze({ from: Object.freeze([4.4, -6.6]), to: Object.freeze([3.5, -14.4]), yaw: -.24 }),
  guests: Object.freeze({ x: -3.7, z: -13.8, from: Object.freeze([Object.freeze([-6.4, -6.6]), Object.freeze([-3.9, -7.4])]) }),
});
const L = THUNDER_LAYOUT;
export const THUNDER_STEPS = Object.freeze({ present: [.3, 2], reach: [2.4, 5.6], call: [3, 5.2], raise: [5.7, 9.2], veil: [6, 8], bolt: [6.7, 7.9], dress: [6.8, 7.3], amazed: [6.5, 8.6], flee: [7.5, 10.4], laugh: [10, 12], settle: 13.2 });
const S = THUNDER_STEPS;
export const THUNDER_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: terraceGround });
export const THUNDER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [1.4, 2.2, -.8], angle: -.25, distance: 7.2, height: .6 }, // a present for the bride
    { t: 1.9, look: [.7, 1.2, 1], angle: .1, distance: 4, height: .9 }, // his hammer!
    { t: 3.6, look: [.5, 1.6, .9], angle: .25, distance: 4.2, height: .7 },
    { t: 5.6, look: [0, 1.75, .8], angle: .1, distance: 3.9, height: .3 }, // back in his hand
    { t: 7.2, look: [.1, 2.3, .6], angle: -.12, distance: 5.4, height: -.1 }, // thunder
    { t: 9.3, look: [.1, 2, .2], angle: -.1, distance: 5.4, height: .5 }, // away they go
    { t: 11.2, look: [0, 1.65, .8], angle: .1, distance: 3.8, height: .4 },
  ],
});
// His story tap: he strikes the ground. A ring of light, ice shoots up, and Thrym jumps.
export const SLAM = Object.freeze({ raise: [.1, 1.5], cloud: [.1, 3.4], bolt: [1, 1.8], down: [2, 3.7], hit: 2.55, laugh: [4.5, 5.8], end: 7 });
const B = SLAM;
export const SLAM_CINEMATIC = Object.freeze({
  duration: B.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [0, 2, .8], angle: .1, distance: 4.4, height: .1 },
    { t: 2.6, look: [.1, 1.3, .8], angle: -.05, distance: 4.5, height: 1 },
    { t: 4.3, look: [.2, 1.7, .4], angle: -.1, distance: 5.2, height: .9 },
    { t: 5.8, look: [0, 1.6, .8], angle: .12, distance: 3.9, height: .5 },
  ],
});
// Another tap: he lifts the hammer and one bolt answers.
export const STRIKE = Object.freeze({ cloud: [.1, 2], bolt: [.9, 1.7], end: 3.2 });

export function createThunderScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'thunder'), ...THUNDER_POSE, renderScene: scene, intro: THUNDER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0x9ca8dc, fog: [34, 110], fogColor: 0xd0c8e4, hemisphere: [0xf0f0ff, 0x8884b0, 2.4], sun: { color: 0xffe2c0, intensity: 2.1, position: [6, 9, 9] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x4058a8, mid: 0x98a4e0, horizon: 0xffd0a8, sun: { direction: [-.62, .2, -.76], color: 0xfff0c8, size: 4.6 }, cloud: 0xf0e8fa, shade: 0x787498, sea: -9 });
  const terrace = createTerrace(THREE, scene, kit, { sound }), thunder = createThunder(THREE, scene, lights, { x: L.thor.x, z: L.thor.z });
  const thor = createThor(THREE, scene, kit, { ...L.thor, reactions: ['raise', 'laugh'], sound }), bride = createBride(THREE, thor, kit), loki = createLoki(THREE, scene, kit, { ...L.loki, sound });
  const thrym = createThrym(THREE, scene, kit, { x: L.thrym.to[0], z: L.thrym.to[1], yaw: L.thrym.yaw, sound }), throne = createSledThrone(THREE, scene, kit); throne.rotation.y = L.thrym.yaw;
  const guests = createGuests(THREE, scene, kit, { ...L.guests, react: createReaction(() => sound('gasp')), sound });
  const sparks = createSparkles(THREE, scene, { count: 80, name: 'Thunder sparks' });

  // Mjolnir's way: it rises from the cushion, sweeps once round him and lands in his hand.
  const [cx, cz] = TERRACE.cushion, REST = new THREE.Vector3(cx - .12, .9, cz), { held, flying } = thor.hammer;
  const way = new THREE.CatmullRomCurve3([REST.toArray(), [1.4, 1.9, 1.5], [1.7, 2.5, -.2], [.2, 2.7, -1.2], [-1.5, 2.5, .3], [-1.2, 2, 1.9], [-.5, 1.7, 1.9]].map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const lying = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, -1.25, 'YXZ')), want = new THREE.Quaternion(), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), hand = new THREE.Vector3(), tip = new THREE.Vector3();
  let time = 0, spark = 0, called = 1, fled = 1, shiver = 0, jump = 0;
  /** Mjolnir on its way: k 0 on the cushion, 1 in his hand. */
  function hammerAt(k, dt) {
    const home = k >= 1; held.visible = home; flying.visible = !home; if (home) return;
    held.getWorldPosition(hand); way.getPointAt(smooth(k), at); at.lerp(hand, smooth((k - .72) / .28)); if (k <= 0) at.y += .02 * Math.sin(time * 9) * shiver; flying.position.copy(at);
    if (k <= 0) want.copy(lying); else if (k < .7) want.setFromAxisAngle(UP, k * 9).multiply(turn.setFromAxisAngle(at.set(1, 0, 0), 1.2)); else held.getWorldQuaternion(want);
    if (dt > 0) flying.quaternion.rotateTowards(want, 6 * dt); else flying.quaternion.copy(lying);
  }
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !loki.busy, onSettle: calm });
  const slamming = createActionClock(B.end, { onEnd: calm }), storm = createActionClock(STRIKE.end);
  /** Thor is himself again, hammer in hand; the giants hide behind the snow. */
  function calm() {
    for (const one of [thor, loki]) { resetTravel(one.travel); one.gaze.yaw = one.gaze.pitch = 0; one.expression = 'smile'; }
    for (const name of Object.keys(thrym.travel)) thrym.travel[name] = 0; thrym.travel.amazed = .7; thrym.talking = false; thrym.gaze.pitch = 0;
    Object.assign(bride, { worn: 0, veil: 0, drop: 0, lift: 0, swirl: 0, wind: 0 }); thor.wind = 0;
    called = fled = 1; jump = 0; thunder.cloud = thunder.bolt = 0; terrace.shock = -1; shiver = 0;
  }
  const storyTap = createStoryTap({ plan: SLAM_CINEMATIC,
    ready: () => clock.settled && !slamming.active && !storm.active && !thor.busy, playing: () => slamming.active,
    start() { slamming.start(); sound('roar'); },
    react() { if (slamming.active) loki.onTap(); else if (thor.onTap() === 'raise') storm.start(); } });
  const strike = () => { sound('thunder'); sound('spark'); sparks.emit(tip, { amount: 18, sphere: 1.5, size: .1, life: .9, tint: 0xbfe8ff }); };

  function opening(t) {
    const T = thor.travel;
    called = Math.max(0, Math.min(1, span(t, S.call))); shiver = hold(t, [S.reach[0], S.call[0]], .3);
    T.curtsy = hold(t, S.present, .8) * .8; T.reach = hold(t, [S.reach[0], S.reach[1] - .2], .8); T.raise = hold(t, S.raise, .9); T.laugh = hold(t, S.laugh, .8);
    thor.gaze.yaw = .5 * hold(t, [1.6, S.call[0] + .5], .6); thor.gaze.pitch = .2 * hold(t, [1.6, S.call[0]], .6); thor.expression = t > 1.8 && t < S.raise[0] ? 'surprised' : 'smile'; thor.wind = .7 * hold(t, [S.veil[0], S.bolt[1]], .6);
    const gone = smooth(span(t, S.veil));
    Object.assign(bride, { worn: 1 - smooth(span(t, S.dress)), veil: 1 - smooth(span(t, [S.veil[1] - .6, S.veil[1]])), drop: 4.6 * gone, lift: t > S.reach[0] ? 1 : 0, swirl: .6 * hold(t, [S.veil[0], S.dress[1]], .5), wind: hold(t, [S.raise[0], S.veil[1]], .6) });
    thunder.cloud = hold(t, [S.raise[0] - .6, S.bolt[1] + .4], .8); thunder.bolt = hold(t, S.bolt, .28);
    fled = Math.max(0, Math.min(1, span(t, S.flee)));
    thrym.travel.point = hold(t, S.present, .9); thrym.travel.amazed = .7 + .3 * hold(t, S.amazed, .9); thrym.travel.amazed *= smooth(span(t, [S.call[0], S.call[0] + 1])); thrym.talking = t > .4 && t < 2; thrym.gaze.pitch = .1;
    loki.expression = t > S.call[0] && t < S.raise[0] ? 'surprised' : 'smile'; loki.travel.point = hold(t, S.call, .8); loki.travel.wave = hold(t, S.laugh, .8);
    if (clock.passed(.2)) sound('giantLaugh');
    if (clock.passed(1.8)) sound('gasp');
    if (clock.passed(S.call[0])) sound('hum');
    if (clock.passed(S.call[1])) { sound('clang'); sparks.emit(hand, { amount: 14, spread: .5, speed: 1, tint: 0xffe08a }); }
    if (clock.passed(S.raise[0] + .3)) sound('roar');
    if (clock.passed(S.bolt[0])) strike();
    if (clock.passed(S.dress[0] + .1)) sparks.emit(at.set(0, .9, .9), { amount: 22, spread: 1.4, tint: 0xffffff });
    if (clock.passed(S.flee[0] + .2)) sound('tumble');
    if (clock.passed(S.flee[0] + 1.5)) sound('tumble');
    if (clock.passed(S.laugh[0])) sound('laugh');
  }
  function slam(e) {
    const T = thor.travel, up = smooth(span(e, [B.raise[0], B.raise[0] + .9])), falling = smooth(span(e, [B.down[0], B.hit])); T.raise = up * (1 - falling); T.slam = falling * (1 - smooth(span(e, [B.down[1], B.down[1] + .9]))); T.laugh = hold(e, B.laugh, .8);
    thunder.cloud = hold(e, B.cloud, .8); thunder.bolt = hold(e, B.bolt, .25); terrace.shock = e - B.hit; thor.wind = .5 * hold(e, [B.hit, B.hit + 1], .3);
    jump = .9 * Math.sin(Math.PI * Math.max(0, Math.min(1, (e - B.hit - .5) / 1.1))) ** 2; thrym.travel.amazed = .7 + .3 * hold(e, [B.hit, B.hit + 2], .8);
    loki.travel.shrug = .7 * hold(e, [B.hit + .2, B.laugh[1]], .8); loki.expression = e > B.hit && e < B.hit + 1.6 ? 'surprised' : 'smile';
    if (slamming.passed(B.bolt[0])) strike();
    if (slamming.passed(B.hit)) { sound('slam'); sparks.emit(at.set(-.2, .2, 1.6), { amount: 16, spread: .8, speed: 1.4, tint: 0xbfe8ff }); }
    if (slamming.passed(B.hit + .6)) { guests.onTap(); sound('tumble'); }
    if (slamming.passed(B.laugh[0])) sound('laugh');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t);
    else {
      slamming.update(step); if (slamming.active) slam(slamming.t);
      const s = storm.update(step);
      if (!slamming.active) { thunder.cloud = s < 0 ? 0 : hold(s, STRIKE.cloud, .7); thunder.bolt = s < 0 ? 0 : hold(s, STRIKE.bolt, .25); }
      if (storm.passed(STRIKE.bolt[0])) strike();
    }
    // Thrym slides away on his throne and peeps over the bank.
    const k = smooth(fled), px = L.thrym.from[0] + (L.thrym.to[0] - L.thrym.from[0]) * k, pz = L.thrym.from[1] + (L.thrym.to[1] - L.thrym.from[1]) * k, py = leapAt(pz, L.thrym.to[1]) - .6 * smooth((fled - .7) / .3) + jump;
    thrym.object.position.set(px, py, pz); throne.position.set(px, py, pz); guests.flee(fled);
    for (const thing of [thor, bride, loki, thrym, guests]) thing.update(step);
    held.updateWorldMatrix(true, false); hammerAt(called, step);
    // The bolt meets the tip of the hammer.
    if (called >= 1) held.localToWorld(tip.set(0, HAMMER_TIP, 0)); else tip.copy(flying.position);
    thunder.aim(tip); thunder.update(step); thor.hammer.glow(Math.max(thunder.strike, called > 0 && called < 1 ? .45 : 0, .3 * shiver));
    if (called > 0 && called < 1) { spark += step; if (spark > .06) { spark = 0; sparks.emit(flying.position, { amount: 1, spread: .2, speed: .2, size: .09, life: .8, tint: 0xbfe8ff }); } }
    for (const thing of [terrace, sky, sparks]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, slamming, storm, storyTap, thor, bride, loki, thrym, guests, terrace, sky, thunder]) thing.reset();
    sparks.clear(); calm(); time = spark = 0; called = fled = 0;
    flying.quaternion.copy(lying); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.thunder, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[loki, thrym, guests, ...terrace.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
