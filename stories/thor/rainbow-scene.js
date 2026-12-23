import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createGoat } from './animals.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { thorPose } from './camera.js';
import { createFields, fieldGround } from './fields.js';
import { createFreya } from './freya.js';
import { HAMMER_TIP, createHammerFlight } from './hammer.js';
import { createLoki } from './loki.js';
import { metadata } from './metadata.js';
import { createFolk } from './people.js';
import { addAsgardSky, createThunder } from './sky.js';
import { createThor } from './thor.js';

// Scene 10, "Rain and Rainbow": Thor comes home to dry fields. He lifts Mjolnir, a soft bolt
// answers, warm rain falls and everything turns green; then the rainbow, and everyone cheers.
export const RAINBOW_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), thrud: Object.freeze({ x: 1.35, z: .15, yaw: -.35 }), magni: Object.freeze({ x: -1.4, z: .2, yaw: .4 }),
  loki: Object.freeze({ x: -2.75, z: -1.1, yaw: .5 }), freya: Object.freeze({ x: 2.6, z: -1.35, yaw: -.4 }),
  goats: Object.freeze([Object.freeze({ id: 'tanngrisnir', x: -4.4, z: 1.7, yaw: 1.2 }), Object.freeze({ id: 'tanngnjostr', x: 4.3, z: 1.5, yaw: -1.1 })]),
});
const L = RAINBOW_LAYOUT, FROM = [.1, -5.6];
export const RAINBOW_STEPS = Object.freeze({ walk: [0, 3], raise: [3.4, 6.4], cloud: [3.3, 8.6], bolt: [4.3, 5.2], rain: [5, 8.9], green: [5.5, 9], rainbow: [8.6, 11], cheer: [10.2, 12.2], settle: 13.4 });
const S = RAINBOW_STEPS;
export const rainbowGround = (x, z) => Math.max(fieldGround(x, z), L.goats.some(goat => Math.hypot(x - goat.x, z - goat.z) < 1.1) ? 1.9 : 0);
export const RAINBOW_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: rainbowGround });
/** The hammer's way over the land and back to his hand. */
export const RAINBOW_PATH = Object.freeze([[.55, 1.6, .3], [2.8, 2.7, -2.2], [5.4, 4, -5.6], [3.2, 5.2, -9.4], [-1.8, 5.6, -10], [-5, 4.6, -6.2], [-4.6, 3, -1.4], [-2.6, 2, 1.7], [-.75, 1.7, 1.2]].map(Object.freeze));
const FLIGHT = 4.6, way = createPathMover(RAINBOW_PATH.map(point => [...point]));
// The camera flies behind the hammer, as in scene 1.
const chase = release => [.2, .3, .4, .5, .6, .7, .8, .88, .97].map(u => { const { position: [x, y, z], yaw } = way.progress(u), inward = Math.hypot(x, z + 3); return { t: release + u * FLIGHT, look: [x, y, z], angle: Math.atan2(-Math.sin(yaw) * .9 - x / inward * .6, -Math.cos(yaw) * .9 - (z + 3) / inward * .6), distance: 3.1, height: u > .75 ? 1.8 : u > .6 ? 1.4 : .9 }; });
export const RAINBOW_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.1, 1.6, -5.4], angle: .35, distance: 5, height: .9 }, // home again
    { t: 1.8, look: [.05, 1.5, -1.2], angle: .3, distance: 4.4, height: .7 },
    { t: 3.2, look: [0, 1.5, .8], angle: .2, distance: 3.9, height: .6 },
    { t: 4.9, look: [0, 2.1, .8], angle: -.05, distance: 4.6, height: -.2 }, // thunder calls the rain
    { t: 7.2, look: [0, 1.7, .4], angle: -.15, distance: 5.4, height: 1.1 }, // the fields turn green
    { t: 9.8, look: [0, 2.9, -.2], angle: .02, distance: 5.6, height: -.2 }, // the rainbow
    { t: 11.8, look: [0, 1.7, .8], angle: .1, distance: 4.1, height: .5 },
  ],
});
// His story tap: he throws Mjolnir over the fields; flowers swell under it and a second bow appears.
export const OVER = Object.freeze({ release: 1.6, end: 1.6 + FLIGHT + 2.2 });
export const OVER_CINEMATIC = Object.freeze({
  duration: OVER.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [.2, 1.55, .7], angle: .5, distance: 3.5, height: .8 },
    ...chase(OVER.release),
    { t: 6.9, look: [0, 1.8, .7], angle: 0, distance: 4.4, height: .1 },
    { t: 7.8, look: [0, 1.6, .8], angle: .1, distance: 4, height: .6 },
  ],
});
// Another tap: the raised hammer brings a short warm shower.
export const SHOWER = Object.freeze({ cloud: [.1, 2.9], bolt: [.9, 1.7], rain: [1, 3.2], end: 4.2 });
const AIM = Math.atan2(RAINBOW_PATH[1][0], RAINBOW_PATH[1][2] - L.thor.z);

export function createRainbowScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rainbow'), ...RAINBOW_POSE, renderScene: scene, intro: RAINBOW_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, { sky: 0xc4e6f8, fog: [40, 125], fogColor: 0xeaf2f4, hemisphere: [0xfff8ea, 0x86a068, 2.1], sun: { color: 0xfff0c8, intensity: 2.2, position: [6, 10, 9] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x4a9ce4, mid: 0xaadcf6, horizon: 0xfff0d4, sun: { direction: [.72, .42, -.55], color: 0xfff4c4, size: 4.6 } });
  const fields = createFields(THREE, scene, kit, { sound }), thunder = createThunder(THREE, scene, lights, { x: L.thor.x, z: L.thor.z - .6 });
  const thor = createThor(THREE, scene, kit, { ...L.thor, reactions: ['raise', 'laugh'], sound }), children = ['thrud', 'magni'].map(id => createFolk(THREE, scene, kit, id, { ...L[id], sound }));
  const loki = createLoki(THREE, scene, kit, { ...L.loki, sound }), freya = createFreya(THREE, scene, kit, { ...L.freya, sound }), goats = L.goats.map(({ id, ...at }) => createGoat(THREE, scene, kit, id, { ...at, sound }));
  const sparkles = createSparkles(THREE, scene, { count: 80, name: 'Rainbow stars' }), tip = new THREE.Vector3(), spot = new THREE.Vector3(), COLORS = [0xe8505a, 0xf8a03c, 0xf8d44a, 0x6cc85a, 0x4ab4e8, 0xa068d0];
  const flight = createHammerFlight(THREE, thor.hammer, RAINBOW_PATH, { duration: FLIGHT, onCatch() { sound('clang'); sound('rainbow'); thor.hammer.held.getWorldPosition(spot); sparkles.emit(spot, { amount: 14, spread: .5, speed: 1, tint: 0xffe08a }); } });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !loki.busy && !freya.busy && !flight.active, onSettle: calm });
  const over = createActionClock(OVER.end, { onEnd: calm }), shower = createActionClock(SHOWER.end);
  let heading = 0, stride = 0, spark = 0, hue = 0, twin = 0;
  /** Everyone at home; the land stays green and the rainbow stays. */
  function calm() {
    for (const one of [thor, loki, freya, ...children]) resetTravel(one.travel); for (const one of [thor, loki, freya]) one.gaze.yaw = one.gaze.pitch = 0;
    thor.expression = 'smile'; fields.green = fields.rainbow = 1; fields.rain = 0; twin = 0; fields.bloom.set(0, -50, 0); thunder.cloud = thunder.bolt = 0;
  }
  const storyTap = createStoryTap({ plan: OVER_CINEMATIC,
    ready: () => clock.settled && !over.active && !shower.active && !thor.busy, playing: () => over.active,
    start() { over.start(); heading = L.thor.yaw; stride = 0; sound('swing'); },
    react() { if (over.active || flight.active) { sound('cheer'); children.forEach(child => child.onTap()); } else if (thor.onTap() === 'raise') shower.start(); } });
  const strike = () => { sound('thunder'); sound('spark'); sparkles.emit(tip, { amount: 14, sphere: 1.3, size: .1, life: .9, tint: 0xbfe8ff }); };
  const cheer = amount => { for (const child of children) child.travel.cheer = amount; freya.travel.wave = amount; loki.travel.spread = amount; };

  function opening(t) {
    const T = thor.travel, k = smooth(span(t, S.walk)); T.weight = 1; T.x = FROM[0] + (L.thor.x - FROM[0]) * k; T.z = FROM[1] + (L.thor.z - FROM[1]) * k; T.yaw = L.thor.yaw * k; T.walk = hold(t, [0, S.walk[1] - .4], .4);
    T.raise = hold(t, S.raise, .9); T.laugh = hold(t, S.cheer, .8); T.lookUp = .6 * hold(t, [S.rainbow[0], S.cheer[0]], .6); thor.expression = t > S.green[0] && t < S.rainbow[0] ? 'surprised' : 'smile';
    thunder.cloud = hold(t, S.cloud, .9); thunder.bolt = hold(t, S.bolt, .28); fields.rain = hold(t, S.rain, .8); fields.green = smooth(span(t, S.green)); fields.rainbow = smooth(span(t, S.rainbow));
    for (const child of children) child.travel.wave = hold(t, [.6, 2.6], .8); cheer(hold(t, S.cheer, .9));
    if (clock.passed(.1)) { sound('morning'); sound('steps'); }
    if (clock.passed(.8)) sound('hello');
    if (clock.passed(S.raise[0] + .2)) sound('hum');
    if (clock.passed(S.bolt[0])) strike();
    if (clock.passed(S.rain[0])) sound('rainfall');
    if (clock.passed(S.rain[0] + 2)) sound('rainfall');
    if (clock.passed(S.green[0] + .5)) sound('sprout');
    if (clock.passed(S.rainbow[0] + .1)) sound('rainbow');
    if (clock.passed(S.cheer[0])) { sound('cheer'); goats[0].onTap(); }
  }
  function throwing(e, dt) {
    const T = thor.travel, r = e - OVER.release, p = flight.position; T.weight = 1; T.x = L.thor.x; T.z = L.thor.z;
    T.windup = smooth(span(r, [-1.35, -.55])) * (1 - smooth(span(r, [-.35, .15]))); T.cast = smooth(span(r, [-.35, .15])) * (1 - smooth(span(r, [.4, 1.2]))); T.reach = smooth(span(r, [FLIGHT - 1, FLIGHT - .2])) * (1 - smooth(span(r, [FLIGHT + .1, FLIGHT + .9]))); T.laugh = hold(r, [FLIGHT + .5, FLIGHT + 1.3], .7);
    // He follows it with his eyes and turns on the spot, with small steps.
    const want = r < .35 ? AIM : r < FLIGHT ? Math.atan2(p.x - L.thor.x, p.z - L.thor.z) : L.thor.yaw, next = r < -1.45 ? heading : turnToward(heading, want, dt, 2.5), turned = dt > 0 ? Math.abs(next - heading) / dt : 0; heading = next; T.yaw = heading; stride += Math.max(-1.6 * dt, Math.min(1.6 * dt, Math.min(.4, turned * .22) - stride)); T.walk = stride;
    twin = smooth(span(r, [1, FLIGHT])) * (1 - smooth(span(r, [FLIGHT + 1.2, FLIGHT + 2.1]))); if (flight.active) fields.bloom.copy(p); else fields.bloom.y = -50;
    cheer(hold(r, [FLIGHT, FLIGHT + 1.1], .8));
    if (over.passed(OVER.release)) { flight.start(); sound('throw'); sound('sprout'); }
    if (over.passed(OVER.release + FLIGHT + .4)) sound('cheer');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t);
    else {
      over.update(step); if (over.active) throwing(over.t, step);
      const s = shower.update(step); thunder.cloud = s < 0 ? 0 : .8 * hold(s, SHOWER.cloud, .7); thunder.bolt = s < 0 ? 0 : hold(s, SHOWER.bolt, .25); fields.rain = s < 0 ? 0 : .7 * hold(s, SHOWER.rain, .8);
      if (shower.passed(SHOWER.bolt[0])) strike(); if (shower.passed(SHOWER.rain[0])) sound('rainfall');
    }
    fields.twin = twin; thor.update(step); flight.update(step);
    if (flight.active) { spark += step; if (spark > .045) { spark = 0; hue = (hue + 1) % 6; sparkles.emit(flight.position, { amount: 1, spread: .15, speed: .15, size: .14, life: 1.3, tint: COLORS[hue] }); } }
    tip.set(0, HAMMER_TIP, 0); thor.hammer.held.updateWorldMatrix(true, false); thor.hammer.held.localToWorld(tip); thunder.aim(tip); thunder.update(step); thor.hammer.glow(Math.max(thunder.strike, flight.active ? .35 : 0));
    goats.forEach(goat => { const p = flight.position; goat.look = flight.active ? Math.max(-1, Math.min(1, Math.sin(Math.atan2(p.x - goat.object.position.x, p.z - goat.object.position.z) - goat.object.rotation.y))) : 0; });
    for (const thing of [...children, loki, freya, ...goats, fields, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, over, shower, storyTap, flight, thunder, thor, ...children, loki, freya, ...goats, sky]) thing.reset();
    sparkles.clear(); calm(); heading = L.thor.yaw; stride = spark = hue = 0; fields.green = fields.rainbow = 0; fields.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.rainbow, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[...children, loki, freya, ...goats, ...fields.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
