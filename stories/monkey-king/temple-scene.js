import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createCrane } from './critters.js';
import { createMagicCloud, createMagicPuff, createShapeShift, leapArc } from './magic.js';
import { metadata } from './metadata.js';
import { createStudents, createSubodhi } from './people.js';
import { addMonkeySky } from './sky.js';
import { createMountainTemple, templeGround, templeTerrain } from './temple.js';

// Scene 3, "Learning Magic": Master Subodhi's temple high in the misty mountains. Sun
// Wukong (now in his yellow tunic and golden headband, user 2026-12-20) bounds up the
// stone stairs through the red gate and bows to the master; then he shows what he has
// learned: a kung fu stance and kick, a change into a little bird, a leap far into the
// air, and his first flight on a golden magic cloud. The master strokes his beard and
// smiles. Taps: Wukong changes shape (bird, rabbit, little pine in turn); the cloud
// takes him on a flight round the temple (the story tap).
const TAU = Math.PI * 2;
export const TEMPLE_SCENE_LAYOUT = Object.freeze({
  master: [-1.3, -3.4, .3], wukong: [1.2, .6, -.5], cloud: [-.6, .9, 1.9],
  climb: [[0, 19.2], [0, 15.4], [.5, 6], [1.2, .6]],
  crane: [8.7, -6.9, -2.3],
  students: [
    { id: 'students-left', x: -5.2, z: 1.8, yaw: .6, members: [{ dx: -.75, dz: 0 }, { dx: .75, dz: 0, color: '#d8763a' }, { dx: 0, dz: -1.2, color: '#c8a03a' }] },
    { id: 'students-right', x: 4.4, z: 5.2, yaw: -.7, members: [{ dx: -.7, dz: 0, color: '#c8a03a' }, { dx: .7, dz: .1 }] },
  ],
});
const L = TEMPLE_SCENE_LAYOUT;
export const templeSceneGround = templeGround;
export const TEMPLE_STEPS = Object.freeze({ climb: [.2, 4.8], bow: [4.9, 6.4], kungfu: [6.5, 8.3], kick: [7.2, 8], bird: [8.5, 9.9],
  leap: [10.1, 11], cloud: 10.8, on: [11.2, 11.7], fly: [11.7, 12.8], off: [12.8, 13.4], settle: 13.6 });
const S = TEMPLE_STEPS;
export const TEMPLE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // From the courtyard down the stairs: Wukong bounds up through the gate.
    { t: 0, look: [0, -1.2, 19], angle: Math.PI, distance: 6, height: 3.4 },
    { t: 2.6, look: [0, .4, 11], angle: Math.PI + .5, distance: 5, height: 1.8 },
    // He bows to the master (seen from the side).
    { t: 4.9, look: [0, 1.2, -1.4], angle: 1.45, distance: 5.2, height: .5 },
    // Kung fu, the bird, the leap (looking up), the cloud.
    { t: 6.6, look: [1.2, 1, .6], angle: .2, distance: 4, height: .5 },
    { t: 8.6, look: [1.2, 1.8, .6], angle: -.4, distance: 4.6, height: .5 },
    { t: 10.3, look: [1.2, 3, .6], angle: .05, distance: 6, height: -.4 },
    { t: 12.1, look: [.2, 2.4, 1.2], angle: .6, distance: 6.2, height: .3 },
    // Up and back over the courtyard, to the usual view.
    { t: 13.1, look: [0, 1.6, 0], angle: .15, distance: 9, height: 4 },
  ],
});
// Wukong's tap: he changes into the next shape (bird, rabbit, little pine) and back.
export const SHIFT = Object.freeze({ on: .1, off: 2.1, end: 2.4 });
export const SHAPE_ORDER = Object.freeze(['bird', 'rabbit', 'pine']);
// The cloud's story tap: he leaps on, flies once round the temple and hops off.
export const RIDE = Object.freeze({ on: [0, .9], fly: [.9, 6.3], cheer: [2.6, 4.6], off: [6.3, 7.3], end: 7.4, radius: 4.8, height: 3 });
export const RIDE_CINEMATIC = Object.freeze({
  duration: 7.8, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [0, 2.6, 0], angle: .2, distance: 8.6, height: 1.2 },
    { t: 3.6, look: [0, 3, 0], angle: .9, distance: 8.6, height: 1.2 },
    { t: 6.6, look: [0, 1.6, 1], angle: .3, distance: 6.4, height: 1 },
  ],
});

/** Wukong's spot along the climb at progress u (0..1): even speed along the path. */
function climbAt(u) {
  const pts = L.climb, lengths = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lengths.push(d); total += d; }
  let left = u * total;
  for (let i = 1; i < pts.length; i++) {
    if (left <= lengths[i - 1] || i === pts.length - 1) {
      const k = Math.min(1, left / lengths[i - 1]);
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
      return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, yaw: Math.atan2(bx - ax, bz - az) };
    }
    left -= lengths[i - 1];
  }
  return { x: pts.at(-1)[0], z: pts.at(-1)[1], yaw: 0 };
}

// The camera orbits freely through 360° around the main character.
export const TEMPLE_POSE = wukongPose([L.wukong[0], 1, L.wukong[1]], { orbitGround: templeSceneGround });

export function createTempleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'temple'), ...TEMPLE_POSE, renderScene: scene, intro: TEMPLE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xd6e8ee, fog: [26, 90], fogColor: 0xe2eef0,
    hemisphere: [0xfff6e2, 0x6f8a6a, 2.05],
    sun: { color: 0xfff0d0, intensity: 1.9, position: [-6, 12, 8] },
  });
  addMonkeySky(THREE, scene, { top: 0x7ab6e2, horizon: 0xf0ece0, clouds: 0xffffff, sun: { direction: [-.5, .4, .55], color: 0xfff2c8, size: 4 } });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 30 });
  const sparkles = createSparkles(THREE, scene, { count: 40, name: 'Magic sparkles' });
  const set = createMountainTemple(THREE, scene, kit, { puff });
  const master = createSubodhi(THREE, scene, kit, { x: L.master[0], z: L.master[1], yaw: L.master[2], sound });
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], staff: false, sound });
  const shapes = createShapeShift(THREE, kit, wukong, puff, { sound });
  const cloud = createMagicCloud(THREE, scene, kit, { x: L.cloud[0], y: L.cloud[1], z: L.cloud[2] });
  const students = L.students.map(g => createStudents(THREE, scene, kit, { ...g, sound }));
  const crane = createCrane(THREE, scene, kit, { x: L.crane[0], z: L.crane[1], yaw: L.crane[2], sound });

  const bowYaw = Math.atan2(L.master[0] - L.wukong[0], L.master[1] - L.wukong[1]);
  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !wukong.busy,
    onSettle() { resetTravel(wukong.travel); wukong.object.position.y = 0; shapes.shift(null); } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  // Wukong's shape changes.
  let shapeIndex = 0;
  const shift = createActionClock(SHIFT.end, { onEnd() { shapes.shift(null); } });
  const changeShape = () => {
    shapes.shift(SHAPE_ORDER[shapeIndex % SHAPE_ORDER.length]);
    shapeIndex++;
    shift.start();
  };
  // The cloud ride (story tap).
  const ride = createActionClock(RIDE.end, { onEnd() { resetTravel(wukong.travel); wukong.object.position.y = 0; } });
  const storyTap = createStoryTap({ plan: RIDE_CINEMATIC,
    ready: () => clock.settled && !ride.active && !shift.active && !wukong.busy,
    playing: () => ride.active,
    start() { rideYaw = L.wukong[2] + cloudYaw; ride.start(); sound('flip'); },
    react() { cloud.spin(); sound('sparkle'); } });
  let heading = 0, yaw = L.wukong[2], rideYaw = L.wukong[2], cloudYaw = 0;

  // Places the cloud and Wukong for a flight from his spot: `r` on the ride's clock.
  function flight(r, dt, { on, fly, off, radius, height, turns = 1 }) {
    const [hx, hy, hz] = L.cloud, start = Math.atan2(hx, hz), r0 = Math.hypot(hx, hz);
    const p = smooth(span(r, fly)), out = hold(r, fly, Math.min(1, (fly[1] - fly[0]) * .3));
    const angle = start + p * TAU * turns, rad = r0 + (radius - r0) * out;
    const cx = Math.sin(angle) * rad, cz = Math.cos(angle) * rad, cy = hy + (height - hy) * out;
    cloud.object.position.set(cx, cy, cz);
    cloud.pose({ fly: out });
    // The cloud and its rider turn to face along the flight while it is under way, and
    // back to his own facing as it lands (turned at a limited rate: never a snap).
    heading = angle + Math.PI / 2;
    rideYaw = turnToward(rideYaw, out > .5 ? heading : L.wukong[2], dt > 0 ? dt : 0, 2.6);
    cloudYaw = rideYaw - L.wukong[2];
    cloud.object.rotation.y = cloudYaw;
    // Leap on (from his spot to the cloud), ride, leap off (back to his spot).
    const onK = smooth(span(r, on)), offK = smooth(span(r, off));
    const riding = r < off[0] ? onK : 1 - offK;
    Object.assign(wukong.travel, { weight: riding, x: cx, z: cz, yaw: rideYaw,
      surf: hold(r, [on[1] - .2, off[0] + .2], .3) });
    wukong.object.position.y = (cy + .26) * riding + (r < on[1] ? leapArc(span(r, on), .9) : r > off[0] ? leapArc(span(r, off), .9) : 0);
  }

  function update(dt) {
    const t = clock.update(dt), settled = clock.settled;
    // The opening.
    if (!settled) {
      if (clock.passed(.2)) sound('bell');
      const c = climbAt(smooth(span(t, S.climb)));
      const walking = hold(t, [S.climb[0], S.climb[1] - .2], .3);
      // His heading: up the path, toward the master for the bow, then to his spot's facing.
      const want = t < S.climb[1] - .4 ? c.yaw : t < S.bow[1] ? bowYaw : L.wukong[2];
      yaw = turnToward(yaw, want, dt > 0 ? dt : 0, 3.2);
      if (t < S.climb[0]) yaw = c.yaw;
      Object.assign(wukong.travel, {
        weight: 1, x: c.x, z: c.z, yaw,
        walk: walking, bow: hold(t, S.bow, .5),
        kungfu: hold(t, S.kungfu, .5), kick: hold(t, S.kick, .3),
        cheer: hold(t, [S.leap[0] - .1, S.leap[1] + .1], .3), lookUp: .5 * hold(t, [S.on[0], S.off[1]], .5), surf: 0,
      });
      wukong.object.position.y = templeTerrain(c.x, c.z) * (t < S.climb[1] ? 1 : 0) + (t > S.leap[0] && t < S.leap[1] ? leapArc(span(t, S.leap), 2.6) : 0);
      if (clock.passed(S.bow[0])) sound('bow');
      if (clock.passed(S.kick[0])) sound('hiya');
      if (clock.passed(S.bird[0])) shapes.shift('bird');
      if (clock.passed(S.bird[1])) shapes.shift(null);
      if (clock.passed(S.leap[0])) sound('leap');
      if (clock.passed(S.cloud)) {
        sound('puff');
        burst(L.cloud[0], L.cloud[1] + .3, L.cloud[2], { amount: 16, spread: 1.2, tint: 0xffd64a });
      }
      cloud.object.visible = t >= S.cloud;
      if (t >= S.on[0]) flight(t, dt, { on: S.on, fly: S.fly, off: S.off, radius: 2.4, height: 2.4, turns: .5 });
      if (clock.passed(S.fly[0])) sound('whoosh');
      // The master greets him with a bow, nods at his kung fu, looks up at the flight and strokes his beard.
      Object.assign(master.act, { palms: hold(t, S.bow, .5), nod: hold(t, S.kungfu, .5),
        lookUp: .6 * hold(t, [S.leap[0], S.off[0]], .5), stroke: hold(t, [S.fly[0], S.settle - .2], .4) });
    } else {
      cloud.object.visible = true;
      for (const key of Object.keys(master.act)) master.act[key] = 0;
    }
    // Shape changes (his tap).
    const s = shift.update(dt);
    if (s >= 0 && shift.passed(SHIFT.off)) shapes.shift(null);
    // The cloud ride.
    const r = ride.update(dt);
    if (r >= 0) {
      flight(r, dt, RIDE);
      wukong.travel.cheer = hold(r, RIDE.cheer, .9);
      if (ride.passed(RIDE.fly[0])) sound('whoosh');
      if (ride.passed(RIDE.cheer[0])) burst(cloud.object.position.x, cloud.object.position.y + 1.2, cloud.object.position.z, { amount: 14, spread: 1.4, tint: 0xffd64a });
    } else if (settled && !ride.active) {
      cloud.object.position.set(...L.cloud);
      cloudYaw = turnToward(Math.atan2(Math.sin(cloudYaw), Math.cos(cloudYaw)), 0, dt > 0 ? dt : 0, 2.6);
      cloud.object.rotation.y = cloudYaw;
      cloud.pose({ fly: 0 });
    }
    wukong.update(dt);
    master.update(dt);
    shapes.update(dt);
    cloud.update(dt);
    for (const group of students) group.update(dt);
    crane.update(dt);
    set.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, shift, ride, storyTap]) action.reset();
    shapeIndex = 0; heading = 0; yaw = L.wukong[2]; rideYaw = L.wukong[2]; cloudYaw = 0;
    wukong.reset();
    wukong.object.position.y = 0;
    shapes.reset();
    for (const thing of [master, cloud, crane, set, ...students]) thing.reset();
    cloud.object.position.set(...L.cloud); cloud.object.rotation.y = 0; cloud.pose({ fly: 0 });
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  const D = set.dummies;
  return template.complete({
    update, reset, music: MUSIC.temple,
    tapTargets: [
      { ...wukong, onTap() {
        if (!clock.settled || ride.active) { wukong.onTap(); return; }
        changeShape();
        burst(L.wukong[0], 1.2, L.wukong[1], { amount: 10, spread: 1, tint: 0xffd64a });
      } },
      master,
      { id: 'magic-cloud', object: cloud.object, hit: cloud.hit, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'bell', object: set.bell.object, hit: set.bell.hit, onTap() { set.bell.tap.trigger(); sound('bell'); } },
      { id: 'incense-burner', object: set.incense.object, hit: set.incense.hit, onTap() { set.incense.tap.trigger(); set.incense.burst(); sound('chime'); } },
      ...D.map(dummy => ({ id: `training-dummy-${dummy.i + 1}`, object: dummy.object, hit: dummy.hit, onTap() { dummy.tap.trigger(); sound('wood'); } })),
      ...students, crane,
    ].map(toTapTarget),
  });
}
