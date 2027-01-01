import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between as during } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { cloudGround } from './above-clouds-scene.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBouncyClouds } from './bouncy-clouds.js';
import { createPerson } from './characters.js';
import { createRunFilm, RUN_FILM as F } from './cloud-run-watch.js';
import { BRIDGE_HEIGHT, createCloudCastle, createSkyBird } from './cloud-castle.js';
import { reactiveProp } from './farm-activities.js';
import { createGoldenEggs } from './golden-eggs.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { metadata } from './metadata.js';
import { createEscapeDoor } from './singing-harp-scene.js';
import { createSkyVine } from './sky-vine.js';
import { unnameClothes } from './wardrobe.js';

// The same place as scene 4, seen from the other side of the bridge: Jack leaves by the
// kitchen door in the castle's side wall and runs round to the beanstalk over the clouds.
export const RUN_CLOUDS = Object.freeze([
  { x: 7.4, z: -7.6, top: 3.2, r: 2.1, h: .7 },
  { x: 8.3, z: -4.4, top: 3.3, r: 1.55, h: .66 },
  { x: 7.6, z: -1.4, top: 3.15, r: 1.55, h: .66 },
  { x: 5.6, z: 1.1, top: 3.35, r: 1.95, h: .98 }, // where the giant gets stuck
  { x: 3, z: 3.2, top: 3.2, r: 1.5, h: .66 },
  { x: -.3, z: 4.3, top: 3.25, r: 1.6, h: .66 }, // beside the beanstalk
]);
const PERCH = { x: 7.5, z: 4.5, top: 3.05, r: 1.05, h: .55 };
const STUCK = 3, LAST = RUN_CLOUDS.length - 1;
const jackStart = { x: 8, z: -6.9, top: 3.2 };
const giantStart = { x: 5.95, z: -7.85, top: 3.1 };
const jackHome = { x: RUN_CLOUDS[LAST].x, z: RUN_CLOUDS[LAST].z, yaw: 1.05 };
const giantHome = { x: RUN_CLOUDS[STUCK].x, z: RUN_CLOUDS[STUCK].z,
  yaw: Math.atan2(jackHome.x - RUN_CLOUDS[STUCK].x, jackHome.z - RUN_CLOUDS[STUCK].z) };
const GIANT_SCALE = 1.95, STUCK_DEPTH = .95;

export const RUN_POSE = { position: [4.6, 8.3, 14.9], target: [2.6, 4.5, -.6] };
// What happens when, in the film's own seconds (cloud-run-watch.js): Jack's five hops
// (take-off, landing), the giant's three strides, his calls and his sneeze.
export const RUN_STEPS = Object.freeze({
  dash: [F.door + .7, F.door + 3], hops: [[F.hop + 1.1, F.hop + 2.3], [F.on + .8, F.on + 2], [F.on + 3.3, F.on + 4.6], [F.wait + .5, F.wait + 1.7], [F.wait + 2.9, F.wait + 4.2]],
  strides: [[F.follow + 1, F.follow + 2.6], [F.follow + 3.8, F.follow + 5.4], [F.stuck + .6, F.stuck + 2.1]],
  call: [F.wait + .2, F.wait + 3], plea: [F.plea + .5, F.plea + 4.6], tugs: [F.pull + .8, F.pull + 2.5, F.pull + 4.2],
  tickle: [F.tickle + 1.6, F.sneeze + 1.8], sneeze: F.sneeze + 1.9, bounces: [F.bounce + .2, F.bounce + 3], settle: F.end,
});
const S = RUN_STEPS;
const HOP = [.24, .78]; // the part of a hop spent in the air, when he plays (the film's hops are all air)
const giantLands = k => S.strides[k - 1][1];

const closeUp = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, arrive: 1.6, back: 1.7 });
export const RUN_CLOSE_UPS = Object.freeze({
  'cloud-bird': closeUp([7.2, 3.9, 4.5], .15, 4.6, 1.2), 'golden-hen': closeUp([-.1, 4.3, 4.5], .55, 4, 1),
  'escape-door': closeUp([4.6, 4.6, -7.8], 1, 5.4, 1.2), 'wide-leaf': closeUp([-1.9, 3.4, 3], .2, 4.4, 1.4),
});

// The story tap on the giant (every other tap): he stumbles and a wisp tickles his nose.
export const SNEEZE_STEPS = Object.freeze({ stumble: [0, .75], tickle: [.75, 1.75], sneeze: 1.9, end: 3.3 });
export const SNEEZE_LOOK = {
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.5, look: [5.3, 5.1, 1.3], angle: .1, distance: 7.2, height: 1.2 },
    { t: 2.9, look: [4.8, 4.9, 1.6], angle: .05, distance: 8.4, height: 1.5 },
  ],
};

/** What the camera must clear at (x, z): the castle, bridge and beanstalk of scene 4, the clouds and the giant. */
export function runGround(x, z) {
  if (Math.hypot(x - giantHome.x, z - giantHome.z) < 1.2) return 6.2;
  if (Math.hypot(x - PERCH.x, z - PERCH.z) < 1.2) return 4.3;
  if (RUN_CLOUDS.some(cloud => Math.hypot(x - cloud.x, z - cloud.z) < cloud.r + .4)) return 3.5;
  return cloudGround(x, z);
}

/** Three hops on the spot, each lower than the last: the height at t (seconds). */
const BOUNCES = [[.05, .85, .8], [.85, 1.5, .5], [1.5, 1.95, .24]];
const arc = t => { const k = Math.max(0, Math.min(1, t)); return 4 * k * (1 - k); };
const bounceHeight = t => BOUNCES.reduce((y, [a, b, h]) => y + h * arc(span(t, [a, b])), 0);
const TRIP = { out: [.1, 1.05], back: [1.45, 2.4], end: 2.7 }; // Jack hops one cloud back and returns

export function createCloudRunScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(({ id }) => id === 'cloud-run'), ...RUN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xcfe6f4, fog: [30, 122], fogColor: 0xe9eff5,
    hemisphere: [0xf6f4ff, 0xc3cad8, 1.5],
    sun: { color: 0xffe6bd, intensity: 2.1, position: [7, 13, 9] },
  });
  addSkyDome(THREE, scene, { top: 0x5ea9e6, horizon: 0xf3f0ee, below: 0xe9eff5, radius: 104 });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound, sparkles: createSparkles(THREE, scene, { count: 70, name: 'Cloud wisps' }) };
  const { sparkles } = context;
  const { rainbow, update: animateCastle } = createCloudCastle(THREE, scene, kit, sound);
  const vine = createSkyVine(THREE, scene, kit, sound);
  const door = createEscapeDoor(THREE, scene, kit, sound, { x: 4.53, y: BRIDGE_HEIGHT, z: -7.81, yaw: Math.PI / 2, beyond: 'hall' });
  door.object.scale.set(.64, .84, 1);
  const puffs = createBouncyClouds(THREE, scene, kit, [...RUN_CLOUDS, PERCH]);
  const jack = createPerson(context, 'jack', jackHome);
  const giant = createPerson(context, 'giant', giantHome);
  giant.object.scale.setScalar(GIANT_SCALE);
  giant.object.rotation.order = 'YXZ'; // he leans the way he faces
  const { hen, henTap } = createGoldenHen(THREE, scene, kit, sound, { x: 0, y: 0, z: 0 });
  hen.scale.setScalar(.6); // hugged against his chest, below his face
  const nest = RUN_CLOUDS[LAST];
  const eggs = createGoldenEggs(context, [[nest.x + .62, nest.top + .1, nest.z + .7]]);

  // The wisp that tickles the giant's nose in the film.
  const wisp = addGroup(THREE, scene, 'Nose wisp'), curl = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 2);
  for (const [x, y, size] of [[0, 0, .2], [.2, .05, .15], [-.19, .03, .14], [.35, .12, .09], [.42, .22, .06]]) curl.add(ball, y > .1 ? 0xffffff : 0xe6edf8, { at: [x, y, 0], scale: [size, size * .8, size * .8] });
  curl.mesh('Wisp', wisp);
  const nose = new THREE.Vector3();

  const point = new THREE.Vector3(), grip = new THREE.Vector3();
  const wisps = (at, amount, more) => sparkles.emit(at, { amount, spread: .9, speed: .9, size: .13, life: 1, tint: 0xfffaf0, ...more });
  const landOn = (i, speed, amount) => {
    puffs.kick(i, speed);
    wisps(point.set(RUN_CLOUDS[i].x, RUN_CLOUDS[i].top + .1, RUN_CLOUDS[i].z), amount);
  };

  // The rainbow ripples, colour by colour.
  const bands = [...rainbow.children];
  const rainbowTap = reactiveProp('rainbow', rainbow, undefined, () => {
    sound('skyReveal');
    for (const x of [-7, 0, 7]) sparkles.emit(point.set(x, 4.8 + Math.sqrt(100 - x * x), -12.9), { amount: 8, spread: 2.4, speed: .9, size: .24, life: 1.6, tint: 0xffe9a8 });
  }, (_lift, t) => bands.forEach((band, i) => { band.scale.setScalar(1 + .07 * hold(t, [.05 + i * .07, .3 + i * .07], .18)); }),
  () => bands.forEach(band => { band.scale.setScalar(1); }));

  // A white bird rests on a little cloud; a tap sends it on a loop over the clouds.
  const { bird, wings } = createSkyBird(THREE, scene, kit, 'Resting cloud bird');
  bird.scale.setScalar(2.2);
  const seat = new THREE.Vector3(PERCH.x, PERCH.top + .2, PERCH.z), goal = new THREE.Vector3();
  const birdHit = createHitBox(THREE, bird, { radius: .36 });
  const flight = createActionClock(2.6);
  let flap = 0, birdYaw = -.7, laps = 0, lift = 0;
  const birdTap = {
    id: 'cloud-bird', object: bird, hit: birdHit,
    onTap() { if (flight.active) laps = 1; else flight.start(); sound('sparrow'); },
    update(dt) {
      let t = flight.update(dt);
      if (t >= 2.6 && laps) { laps = 0; flight.start(); t = 0; }
      const a = 2 * Math.PI * smooth(span(t, [.1, 2.5])), up = t < 0 ? 0 : 1;
      flap += dt * (3 + 9 * up);
      goal.copy(seat);
      goal.y += puffs.offset(LAST + 1);
      if (up) goal.set(seat.x + 1.5 * (Math.cos(a) - 1), seat.y + 1.5 * Math.sin(a / 2), seat.z + 1.2 * Math.sin(a));
      bird.position.lerp(goal, 1 - Math.exp(-9 * dt));
      birdYaw = turnToward(birdYaw, up && t > .1 && t < 2.4 ? Math.atan2(-Math.sin(a) * 1.5, Math.cos(a) * 1.2) : -.7, dt, 5);
      bird.rotation.y = birdYaw;
      lift += (up - lift) * (1 - Math.exp(-6 * dt));
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (.75 * (1 - lift) + .08 * Math.sin(flap) * (1 - lift) - .5 * lift * Math.sin(flap)); });
    },
    reset() { flight.reset(); flap = laps = lift = 0; birdYaw = -.7; bird.position.copy(seat); },
  };
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const closeUps = createCloseUps();
  const trip = createActionClock(TRIP.end), sneeze = createActionClock(SNEEZE_STEPS.end);
  let again = false;
  const bounce = createActionClock(2, { onEnd: () => { if (again) { again = false; bounce.start(); } } });
  const jackTap = createStoryTap({ ready: () => clock.settled && !trip.active && !bounce.active,
    start: () => trip.start(),
    react() {
      sound('cloudBounceHigh');
      if (trip.active || !clock.settled) flapHen(); // his arms are full: the hen flaps for him
      else if (bounce.active) again = true;
      else bounce.start();
    } });
  const giantTap = createStoryTap({ plan: SNEEZE_LOOK, ready: () => clock.settled && !sneeze.active && !giant.busy && !closeUps.active,
    playing: () => sneeze.active, start() { sneeze.start(); closeUps.block(SNEEZE_LOOK.duration); sound('giantCall'); }, react: giant.onTap });
  const laying = createActionClock(.6), flapping = createActionClock(2.2);
  const flapHen = () => { // never cuts off a flap she has begun, but always answers
    if (flapping.active) sound('goldHen');
    else { flapping.start(); henTap.onTap(); }
  };
  const henTarget = { ...henTap, onTap() { flapHen(); if (clock.settled && !trip.active && !bounce.active) laying.start(); } };
  const cloudTaps = [[1, 'cloudBounceLow'], [2, 'cloudBounce'], [4, 'cloudBounceHigh']].map(([i, cue]) => ({
    id: `bouncy-cloud-${i}`, object: puffs.clouds[i].object, onTap() { landOn(i, 3.4, 9); sound(cue); },
  }));

  // The story, played by the film (cloud-run-watch.js); at rest the giant is stuck.
  let time = 0, jackYaw = 0, giantYaw = 0, reach = 0, filmAt = 0, was = 0, now = 0;
  const passed = step => (film.playing ? was < step && now >= step : clock.passed(step));
  const cue = (step, act) => { if (clock.active && passed(step)) act(); };
  const stops = [jackStart, ...RUN_CLOUDS.slice(1)];
  const strides = [giantStart, RUN_CLOUDS[1], RUN_CLOUDS[2], RUN_CLOUDS[STUCK]];
  const between = (a, b, k) => a + (b - a) * k;
  const heading = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

  /** Jack `f` of the way from one cloud to the next, in the air over the gap. */
  function hopTo(from, to, i, j, f, air = HOP, across = f) {
    const height = arc(span(f, air)) * .85;
    jack.object.position.y = between(from.top + puffs.offset(i), to.top + puffs.offset(j), smooth(span(f, air))) + height;
    return { x: between(from.x, to.x, across), z: between(from.z, to.z, across) };
  }

  function moveJack(dt, t) {
    let spot, walk = 0, yaw = jackHome.yaw;
    const hop = trip.update(dt), jump = bounce.update(dt);
    if (clock.active) {
      // He waits on his cloud, then hops: on the way to hop `next`, or in it.
      const next = S.hops.findIndex(([, lands]) => t < lands), i = next < 0 ? LAST : next, inAir = i < LAST && t > S.hops[i][0];
      const k = smooth(span(t, S.dash)), from = i ? stops[i] : { x: 5.7 + (jackStart.x - 5.7) * k, z: -7.8 + (jackStart.z + 7.8) * k, top: jackStart.top };
      spot = i === LAST ? { x: stops[LAST].x, z: stops[LAST].z } : hopTo(from, stops[i + 1], i, i + 1, span(t, S.hops[i]), [0, 1], Math.max(0, Math.min(1, span(t, S.hops[i]))));
      if (i === LAST) jack.object.position.y = stops[LAST].top + puffs.offset(LAST);
      walk = 1.3 * during(t, ...S.dash, .3) + S.hops.reduce((sum, [a, b]) => sum + 1.1 * during(t, a - .15, b, .2), 0);
      if (i < LAST) yaw = t < S.dash[1] - .3 ? heading({ x: 5.7, z: -7.8 }, jackStart) : inAir || t > S.hops[i][0] - .5 ? heading(stops[i], stops[i + 1]) : t < F.on ? .9 : 1.25;
      if (jump >= 0) { // the film's happy bounces
        jack.object.position.y += bounceHeight(jump);
        for (const [, down, height] of BOUNCES) if (bounce.passed(down)) landOn(LAST, 3.4 * height, 5);
      }
    } else if (hop >= 0) {
      const f = smooth(span(hop, TRIP.out)) - smooth(span(hop, TRIP.back));
      spot = hopTo(RUN_CLOUDS[LAST], RUN_CLOUDS[LAST - 1], LAST, LAST - 1, f);
      walk = hold(hop, [TRIP.out[0], TRIP.out[1] - .2], .2) + hold(hop, [TRIP.back[0], TRIP.back[1] - .2], .2);
      if (hop < 1.2) yaw = heading(RUN_CLOUDS[LAST], RUN_CLOUDS[LAST - 1]);
      else if (hop < TRIP.back[1]) yaw = heading(RUN_CLOUDS[LAST - 1], RUN_CLOUDS[LAST]);
      if (trip.passed(TRIP.out[1] - .1)) { landOn(LAST - 1, 2.6, 7); sound('cloudBounce'); }
      if (trip.passed(TRIP.back[1] - .1)) { landOn(LAST, 2.6, 7); sound('cloudBounceHigh'); }
    } else {
      spot = jackHome;
      jack.object.position.y = nest.top + puffs.offset(LAST) + (jump < 0 ? 0 : bounceHeight(jump));
      for (const [, down, height] of BOUNCES) if (bounce.passed(down)) landOn(LAST, 3.4 * height, 5);
    }
    jackYaw = turnToward(jackYaw, yaw, dt, 5);
    resetTravel(jack.travel);
    Object.assign(jack.travel, { weight: 1, x: spot.x, z: spot.z, yaw: jackYaw, walk, carry: 1, joy: .7 });
    if (clock.active) {
      const air = S.hops.reduce((sum, [a, b]) => sum + during(t, a + .1, b, .25), 0), crouch = S.hops.reduce((sum, [a, b]) => sum + during(t, a - .45, a + .05, .22) + .8 * during(t, b - .05, b + .5, .25), 0);
      Object.assign(jack.travel, { crouch: .28 * crouch, joy: during(t, F.hop + 2, F.follow, .6) + during(t, F.bounce - 2, F.end + 1, .5), gasp: .8 * during(t, F.door + .5, F.hop + .6, .5) + .9 * during(t, F.follow - .2, F.wait + 3, .5) + .5 * air,
        look: -.4 * during(t, F.door + 1, F.hop, .7) - .45 * during(t, F.bounce + .4, F.end + 1, .8), lookUp: .5 * during(t, F.plea, F.bounce, .8) - .3 * during(t, F.home + 2, F.end + 1, .8) });
    }
    jack.update(dt);
    jack.palm.getWorldPosition(point).lerp(jack.hand.getWorldPosition(grip), .5);
    hen.position.copy(point);
    hen.position.y -= .3;
    hen.rotation.y = jackYaw;
  }

  function moveGiant(dt, t) {
    const T = SNEEZE_STEPS, gag = sneeze.update(dt);
    const act = window => (gag < 0 ? 0 : hold(gag, window, .3));
    const telling = clock.active, coming = S.strides.findIndex(([, lands]) => t < lands + .7), leg = telling && coming >= 0 ? coming : 2;
    const step = telling ? smooth(span(t, S.strides[leg])) : 1, from = strides[leg], to = strides[leg + 1];
    // Every landing sinks him deeper; the third cloud keeps hold of his boots.
    let sink = 0;
    for (const [k, depth] of [[1, .4], [2, .62], [3, STUCK_DEPTH]]) {
      const lands = giantLands(k);
      sink += depth * smooth(span(t, [lands - .08, lands + .4])) * (k < 3 ? 1 - smooth(span(t, [S.strides[k][0] - .2, S.strides[k][0] + .5])) : 1);
    }
    const tug = telling ? S.tugs.reduce((sum, at) => sum + during(t, at, at + 1.3, .55), 0) : 0;
    const stumble = act(T.stumble), pull = clock.settled ? .1 * smooth(.5 + .5 * Math.sin(time * 1.6)) : .32 * tug;
    const stuck = smooth(span(t, [giantLands(3), giantLands(3) + .4]));
    puffs.load(STUCK, .24 * stuck + .14 * stumble);
    const bob = between(telling ? puffs.offset(leg) : 0, puffs.offset(leg + 1), smooth(span(step, [.6, 1])));
    giant.object.position.y = between(from.top, to.top, step) + .5 * arc(step) - sink + pull * .7 - .12 * stumble + bob;
    giantYaw = turnToward(giantYaw, telling ? heading(from, to) + (giantHome.yaw - heading(from, to)) * smooth(span(t, [F.plea - 1, F.plea])) : giantHome.yaw, dt, 3);
    const nod = Math.max(act([T.sneeze - .12, T.sneeze + .45]), telling ? during(t, S.sneeze - .12, S.sneeze + .8, .25) : 0), tickle = Math.max(act(T.tickle), telling ? during(t, ...S.tickle, .8) * (.6 + .4 * smooth(span(t, [F.sneeze, S.sneeze]))) : 0);
    giant.object.rotation.x = .1 * (telling ? during(t, S.strides[0][0], giantLands(3), .4) : 0) + .13 * tug + .2 * stumble - .07 * tickle + .17 * nod;
    const wanted = giant.busy || gag >= 0 ? 0 : clock.active ? Math.max(hold(t, S.call, .5), hold(t, S.plea, .5)) : .32;
    reach += (wanted - reach) * (1 - Math.exp(-4 * dt));
    const walking = telling ? S.strides.reduce((sum, range) => sum + during(t, ...range, .35), 0) : 0;
    resetTravel(giant.travel);
    Object.assign(giant.travel, { weight: 1, x: between(from.x, to.x, step), z: between(from.z, to.z, step), yaw: giantYaw,
      walk: walking, offer: reach, toss: .62 * reach, startled: tickle, drowse: nod });
    if (telling) Object.assign(giant.travel, { angry: during(t, F.follow, F.stuck + 1.6, .6), sad: during(t, F.pull + 1, F.tickle + .8, .8), gasp: .9 * during(t, giantLands(3), F.pull + .6, .4) + .8 * during(t, F.tickle + 1, S.sneeze, .5), talk: during(t, ...S.call, .3) + during(t, ...S.plea, .4), crouch: .2 * tug, lookUp: .5 * during(t, S.tickle[0], S.sneeze - .2, .9), look: .55 * during(t, F.stuck + 2.3, F.plea - .6, .8) });
    if (telling && t < F.follow) giant.travel.x = 1.2; // still inside the castle
    giant.object.visible = !telling || t >= F.follow;
    wisp.visible = telling && t > F.tickle && t < S.sneeze;
    giant.update(dt);
    if (wisp.visible) {
      giant.rig.joints.get('head').getWorldPosition(nose);
      nose.x += Math.sin(giantYaw) * .46; nose.z += Math.cos(giantYaw) * .46; nose.y += .18;
      const near = smooth(span(t, [F.tickle, F.tickle + 2]));
      wisp.position.set(nose.x - 1.7 * (1 - near) + .09 * Math.sin(t * 3.1), nose.y + .9 * (1 - near) + .06 * Math.sin(t * 4.3), nose.z + 1.5 * (1 - near));
      wisp.rotation.set(0, giantYaw + .4 * Math.sin(t * 2), .2 * Math.sin(t * 3.4));
    }
    if (sneeze.passed(1.4) || (telling && passed(S.sneeze - .5))) sound('cloudSneeze');
    if (sneeze.passed(T.sneeze) || (telling && passed(S.sneeze))) {
      giant.rig.joints.get('head').getWorldPosition(point);
      point.x += Math.sin(giantYaw) * .5;
      point.z += Math.cos(giantYaw) * .5;
      wisps(point, 24, { speed: 2.2, size: .19, life: 1.4 });
      puffs.kick(STUCK, 1.6);
      puffs.kick(LAST - 1, -2.4); // the sneeze lifts the clouds in front of him
      puffs.kick(LAST, -1.6);
      flapHen();
    }
  }

  function update(dt) {
    time += dt;
    was = now;
    const t = film.playing ? (now = filmAt) : clock.update(dt);
    cue(S.call[0], () => sound('giantCall'));
    S.hops.forEach(([, lands], i) => cue(lands - .05, () => { landOn(i + 1, 2.4, 6); sound(i % 2 ? 'cloudBounceHigh' : 'cloudBounce'); }));
    for (let k = 1; k <= STUCK; k++) cue(giantLands(k), () => { landOn(k, 4.6, 14); sound('cloudThump'); });
    cue(S.plea[0], () => sound('giantCall'));
    for (const at of S.bounces) cue(at, () => { bounce.start(); sound('cloudBounceHigh'); });
    closeUps.update(dt);
    puffs.update(dt);
    moveJack(dt, t);
    moveGiant(dt, t);
    flapping.update(dt);
    const lay = laying.update(dt);
    if (lay >= 0 && laying.passed(.55)) eggs.lay(point.copy(hen.position).setY(hen.position.y + .16));
    eggs.update(dt);
    for (const thing of [henTap, birdTap, rainbowTap, door, vine.leafTap]) thing.update(dt);
    vine.update(time);
    animateCastle(time);
    sparkles.update(dt);
    shadows?.update(dt);
  }

  function rewind(still) {
    time = reach = filmAt = was = now = 0;
    closeUps.reset(); shadows?.reset(); wisp.visible = false;
    again = false;
    for (const action of [clock, trip, sneeze, laying, flapping]) action.reset();
    bounce.reset();
    for (const thing of [jackTap, giantTap, jack, giant, henTap, eggs, birdTap, rainbowTap, door, vine.leafTap]) thing.reset();
    sparkles.clear();
    puffs.reset();
    giant.object.rotation.x = 0;
    jackYaw = still ? jackHome.yaw : heading({ x: 5.7, z: -7.8 }, jackStart);
    giantYaw = still ? giantHome.yaw : heading(strides[0], strides[1]);
    if (still) { puffs.load(STUCK, .24); puffs.settle(); }
  }

  const film = createRunFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(false); update(0); },
  });

  function reset() {
    film.reset();
    rewind(true);
    clock.update(S.settle);
    update(0);
  }

  let shadows = null;
  reset();
  unnameClothes(giant);
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [3, -1.5], half: 10.5, height: 3, intensity: .36, keep: node => !/sky|sea|island|rainbow|wisp|fleck/i.test(`${node.name} ${node.parent?.name}`) });
  const near = prop => {
    const { cinematic, onTap } = closeUps.target(RUN_CLOSE_UPS[prop.id], prop.onTap);
    return { ...prop, onTap, cinematic: () => (film.playing || trip.active || bounce.active || sneeze.active ? null : cinematic()) };
  };
  return Object.assign(template.complete({
    tapTargets: [{ ...jack, onTap: jackTap.onTap }, { ...giant, onTap: giantTap.onTap, cinematic: () => (film.playing ? null : giantTap.cinematic()) },
      near(henTarget), near(birdTap), rainbowTap, ...cloudTaps, near(vine.leafTap), near(door)].map(toTapTarget),
    update, reset, music: MUSIC.cloudRun,
  }), { watch: film });
}
