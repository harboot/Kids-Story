import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createGoat } from './animals.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBride } from './bride.js';
import { thorPose } from './camera.js';
import { CHARIOT, createChariot } from './chariot.js';
import { createLoki } from './loki.js';
import { metadata } from './metadata.js';
import { addAsgardSky, createThunder } from './sky.js';
import { STORM, createStormSky } from './stormsky.js';
import { createThor } from './thor.js';

// Scene 7, "The Goat Chariot": Thor, still a bride, drives his goats through a thunderstorm
// with Loki behind him. The chariot, its riders and the goats are one group, `ride`, that
// stays at Thor's place while the sky flies past; a leap lifts the whole group.
const H = STORM.heading, AHEAD = [Math.sin(H), Math.cos(H)], RIGHT = [Math.cos(H), -Math.sin(H)], AT = [0, .8];
/** A place in the chariot (right, ahead) in the world. */
const place = (right, ahead) => [AT[0] + RIGHT[0] * right + AHEAD[0] * ahead, AT[1] + RIGHT[1] * right + AHEAD[1] * ahead];
const spot = (right, ahead, yaw = H) => { const [x, z] = place(right, ahead); return Object.freeze({ x, z, yaw }); };
export const CHARIOT_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: AT[0], z: AT[1], yaw: .72 }), loki: spot(-.12, -1.24, .5),
  goats: Object.freeze(['tanngrisnir', 'tanngnjostr'].map((id, i) => Object.freeze({ id, ...spot(...CHARIOT.goats[i]) }))),
});
const L = CHARIOT_LAYOUT;
export const CHARIOT_STEPS = Object.freeze({ arrive: [0, 3], call: 3.4, strike: [5.4, 6.5], leap: [7, 9.4], laugh: [9.9, 11.7], settle: 13.2 });
const S = CHARIOT_STEPS;
export const chariotGround = (x, z) => (L.goats.some(goat => Math.hypot(x - goat.x, z - goat.z) < 1.25) ? 1.7 : Math.hypot(x - AT[0], z - AT[1]) < 2 ? 1 : 0);
export const CHARIOT_POSE = thorPose(AT, { orbitGround: chariotGround });
const LEAP = 1.15;
export const CHARIOT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-3.4, 2.1, -1.4], angle: .1, distance: 7, height: 1 }, // out of the clouds
    { t: 1.6, look: [-.7, 1.5, .35], angle: .35, distance: 5.8, height: 1.1 },
    { t: 3.4, look: [.3, 1.4, 1], angle: .1, distance: 4.6, height: .7 }, // faster!
    { t: 5.2, look: [0, 1.6, .8], angle: -.05, distance: 3.9, height: .4 },
    { t: 6.6, look: [.2, 1.6, .7], angle: -.15, distance: 4.8, height: .3 }, // lightning
    { t: 8.2, look: [.2, 2.4, .9], angle: .15, distance: 5.4, height: .4 }, // over the cloud
    { t: 9.8, look: [0, 1.6, .8], angle: .2, distance: 4, height: .4 },
    { t: 11.6, look: [0, 1.55, .8], angle: .15, distance: 3.9, height: .7 },
  ],
});
// His story tap: "Faster!" The goats leap over a thundercloud.
export const GALLOP = Object.freeze({ call: .2, rush: [.6, 5.6], cloud: [.5, 4.9], leap: [1.9, 4.4], strike: [2.7, 3.6], end: 6.8 });
const G = GALLOP;
export const GALLOP_CINEMATIC = Object.freeze({
  duration: G.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [.2, 1.5, .9], angle: .05, distance: 4.6, height: .5 },
    { t: 3.1, look: [.2, 2.4, .9], angle: .1, distance: 5.4, height: .3 },
    { t: 5, look: [0, 1.6, .8], angle: .2, distance: 4, height: .5 },
  ],
});

export function createChariotScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'chariot'), ...CHARIOT_POSE, renderScene: scene, intro: CHARIOT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0x8c9cc8, fog: [30, 95], fogColor: 0xb4b4d4, hemisphere: [0xe8ecff, 0x8078a0, 2.9], sun: { color: 0xffe0b8, intensity: 2.5, position: [5, 9, 9] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x3a4a86, mid: 0x8090c8, horizon: 0xf6c8a8, cloud: 0xd4d2ea, shade: 0x565672, sea: -9 });
  const storm = createStormSky(THREE, scene, kit, { sound }), thunder = createThunder(THREE, scene, lights, { x: 1.4, y: 8.4, z: -9.5 });
  const ride = addGroup(THREE, scene, 'Ride'), chariot = createChariot(THREE, ride, kit, { x: AT[0], z: AT[1], yaw: H, sound });
  const thor = createThor(THREE, ride, kit, { ...L.thor, hammer: false, reactions: ['laugh', 'raise'], sound }), bride = createBride(THREE, thor, kit), loki = createLoki(THREE, ride, kit, { ...L.loki, sound });
  const goats = L.goats.map(({ id, ...at }) => { const goat = createGoat(THREE, ride, kit, id, { ...at, sound }); goat.object.position.y = CHARIOT.goatY; return goat; });
  // The cloud they leap over comes from ahead and passes under them.
  const hurdle = addGroup(THREE, scene, 'Hurdle cloud'), puffs = kit.matte(0x8c90b4); for (const [x, y, z, s] of [[0, 0, 0, 1.1], [-1.1, -.2, .2, .9], [1.1, -.2, -.1, .9], [-.5, .3, -.4, .8], [.6, .25, .4, .8]]) kit.mesh(kit.round, puffs, x, y, z, s, s * .7, s, hurdle);
  const sparks = createSparkles(THREE, scene, { count: 70, name: 'Chariot sparks' });
  const hands = [new THREE.Vector3(), new THREE.Vector3()], collars = [new THREE.Vector3(), new THREE.Vector3()], point = new THREE.Vector3(), aim = new THREE.Vector3(1.4, -3.4, -9.5), side = new THREE.Vector3(RIGHT[0], 0, RIGHT[1]);
  thunder.aim(aim);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !loki.busy, onSettle: calm });
  const rush = createActionClock(G.end, { onEnd: calm });
  let time = 0, spark = 0, high = 0, tilt = 0, back = 0;
  /** The ride goes on and on: Thor holds the reins, the goats gallop, the veil streams. */
  function calm() {
    for (const one of [thor, loki]) { resetTravel(one.travel); one.gaze.yaw = one.gaze.pitch = 0; }
    thor.travel.drive = 1; thor.gaze.yaw = -.25; thor.wind = .35; thor.expression = 'smile';
    Object.assign(bride, { worn: 1, veil: 1, drop: 0, lift: 0, swirl: 0, wind: .75 });
    storm.speed = 8; storm.rain = .5; chariot.spin = 3.6; thunder.cloud = .9; thunder.bolt = 0; high = tilt = back = 0; hurdle.visible = false;
    for (const goat of goats) goat.run = 1;
  }
  const storyTap = createStoryTap({ plan: GALLOP_CINEMATIC,
    ready: () => clock.settled && !rush.active && !thor.busy, playing: () => rush.active,
    start() { rush.start(); sound('hyah'); },
    react() { if (rush.active) loki.onTap(); else thor.onTap(); } });

  /** One leap in the window `at`: up and over the cloud, nose up and then down. */
  function leap(t, at) {
    const k = Math.max(0, Math.min(1, span(t, at))), up = Math.sin(Math.PI * k) ** 2;
    high = LEAP * up; tilt = .26 * Math.sin(2 * Math.PI * k) * Math.sin(Math.PI * k);
    const u = span(t, [at[0] - 1.6, at[1] + 1.6]), from = 24 * (.5 - u); // ahead of them at first, then behind
    hurdle.visible = u > 0 && u < 1; hurdle.position.set(AT[0] + AHEAD[0] * from, -1.35, AT[1] + AHEAD[1] * from); hurdle.scale.setScalar(Math.max(.02, smooth(u * 5) * smooth((1 - u) * 5)));
    bride.lift = k > .12 && k < .8 ? 1 : 0; loki.travel.peek = .75 * hold(t, [at[0] - .1, at[1] - .3], .8);
    return up;
  }
  const flash = () => { sound('thunder'); sparks.emit(point.set(1.4, -2.6, -9), { amount: 12, spread: 2, tint: 0xfff0b0 }); };
  function opening(t) {
    back = 5.4 * (1 - smooth(span(t, S.arrive))) ** 1.4;
    storm.speed = 8 + 7 * hold(t, [S.call, S.leap[1]], 1); storm.rain = .35 + .6 * hold(t, [S.call + .6, S.leap[1]], 1); chariot.spin = 3.6 + 1.6 * hold(t, [S.call, S.leap[1]], 1);
    thunder.bolt = hold(t, S.strike, .3); leap(t, S.leap);
    const T = thor.travel; T.laugh = hold(t, S.laugh, .8); T.raise = .9 * hold(t, [S.call - .3, S.call + 1], .8);
    thor.expression = t > S.strike[0] && t < S.strike[1] + .4 ? 'surprised' : 'smile'; thor.gaze.yaw = -.25 * smooth(span(t, [1, 3]));
    loki.travel.wave = 0; loki.travel.shrug = .6 * hold(t, [S.laugh[0], S.laugh[1]], .7);
    if (clock.passed(.1)) { sound('goatBell'); sound('gallop'); }
    if (clock.passed(1.5)) sound('wind');
    if (clock.passed(S.call)) sound('hyah');
    if (clock.passed(S.call + .7)) { sound('gallop'); goats[1].onTap(); }
    if (clock.passed(S.strike[0])) flash();
    if (clock.passed(S.leap[0])) sound('soar');
    if (clock.passed(S.leap[1] - .2)) land();
    if (clock.passed(S.laugh[0] + .2)) sound('laugh');
  }
  function faster(e) {
    storm.speed = 8 + 9 * hold(e, G.rush, .9); storm.rain = .5 + .45 * hold(e, G.cloud, .8); chariot.spin = 3.6 + 1.8 * hold(e, G.rush, .9);
    thunder.bolt = hold(e, G.strike, .3); leap(e, G.leap);
    thor.travel.raise = hold(e, [G.call, G.call + 1.1], .7); thor.travel.laugh = hold(e, [G.leap[1] + .1, G.end - .9], .7); thor.expression = e > G.leap[0] && e < G.leap[1] ? 'surprised' : 'smile';
    if (rush.passed(G.rush[0])) sound('gallop');
    if (rush.passed(G.leap[0])) sound('soar');
    if (rush.passed(G.strike[0])) flash();
    if (rush.passed(G.leap[1] - .2)) land();
    if (rush.passed(G.leap[1] + .2)) sound('laugh');
  }
  function land() { sound('knock'); for (const goat of L.goats) sparks.emit(point.set(goat.x, -.2, goat.z), { amount: 9, spread: 1, tint: 0xbfe8ff }); }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t);
    else { rush.update(step); if (rush.active) faster(rush.t); }
    time += step;
    ride.position.set(-AHEAD[0] * back, high + .05 * Math.sin(time * 1.9) + .22 * back, -AHEAD[1] * back);
    ride.quaternion.setFromAxisAngle(side, -tilt - .018 * Math.sin(time * 2.3));
    for (const thing of [thor, bride, loki, ...goats, chariot, storm, sky, thunder]) thing.update(step);
    // The reins run from his hands to the collars.
    ride.updateWorldMatrix(true, true);
    ['rightWrist', 'leftWrist'].forEach((name, i) => { ride.worldToLocal(thor.joint(name).localToWorld(hands[i].set(0, -.09, .02))); ride.worldToLocal(goats[i].object.localToWorld(collars[i].set(0, 1.2, .42))); });
    chariot.ropes(hands, collars);
    // Small lightning sparks jump from the wheels.
    spark += step;
    if (spark > .16) { spark = 0; for (const wheel of chariot.wheels) { wheel.getWorldPosition(point); point.y -= CHARIOT.wheel; sparks.emit(point, { amount: 1, spread: .3, speed: .5, size: .1, life: .7, tint: 0xbfe8ff }); } }
    sparks.update(step);
  }
  function reset() {
    for (const thing of [clock, rush, storyTap, thor, bride, loki, ...goats, chariot, storm, sky, thunder]) thing.reset();
    sparks.clear(); time = spark = 0; calm();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.chariot, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[loki, ...goats, chariot, ...storm.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
