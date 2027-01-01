import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { cloudGround } from './above-clouds-scene.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBouncyClouds } from './bouncy-clouds.js';
import { createPerson } from './characters.js';
import { createRunFilm, runStoryAt } from './cloud-run-watch.js';
import { BRIDGE_HEIGHT, createCloudCastle, createSkyBird } from './cloud-castle.js';
import { reactiveProp } from './farm-activities.js';
import { createGoldenEggs } from './golden-eggs.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { metadata } from './metadata.js';
import { createEscapeDoor } from './singing-harp-scene.js';
import { createSkyVine } from './sky-vine.js';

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
export const RUN_STEPS = Object.freeze({
  jack: .9, jackLeg: 1.55, giant: 1.9, giantLeg: 2.55, call: [2.1, 3.6], look: 9.2, plea: [10, 12.4], settle: 13.4,
});
const S = RUN_STEPS;
const HOP = [.24, .78]; // the part of a leg spent in the air
export const FILM_HOP = [.2, .42]; // shorter in the film, so that a hop is quick there too
const jackLands = k => S.jack + S.jackLeg * (k - 1 + HOP[1]);
const giantLands = k => S.giant + S.giantLeg * (k - 1) + 1.75;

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
  setupSceneLighting(THREE, scene, {
    sky: 0xa8d6ef, fog: [24, 72], fogColor: 0xc6e0ef,
    hemisphere: [0xfff4e2, 0xacbcc7, 1.78],
    sun: { color: 0xffe8bf, intensity: 2.2, position: [7, 13, 9] },
  });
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
  const giantTap = createStoryTap({ plan: SNEEZE_LOOK, ready: () => clock.settled && !sneeze.active && !giant.busy,
    playing: () => sneeze.active, start() { sneeze.start(); sound('giantCall'); }, react: giant.onTap });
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
  let time = 0, jackYaw = 0, giantYaw = 0, reach = 0, filmAt = 0, storyAt = 0, was = 0;
  const passed = step => (film.playing ? was < step && storyAt >= step : clock.passed(step));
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
      const legs = Math.max(0, Math.min(LAST, (t - S.jack) / S.jackLeg));
      const i = Math.min(LAST - 1, Math.floor(legs));
      const f = legs - i;
      // In the film he stands on his cloud, then hops: he only moves while in the air.
      spot = film.playing ? hopTo(stops[i], stops[i + 1], i, i + 1, f, FILM_HOP, smooth(span(f, FILM_HOP)))
        : hopTo(stops[i], stops[i + 1], i, i + 1, f);
      walk = film.playing ? 1.35 * hold(f, [FILM_HOP[0] - .1, FILM_HOP[1] - .05], .1)
        : 1.35 * hold(t, [S.jack - .2, S.jack + S.jackLeg * LAST - .25], .3);
      if (t < S.look) yaw = heading(stops[i], stops[i + 1]);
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
    Object.assign(jack.travel, { weight: 1, x: spot.x, z: spot.z, yaw: jackYaw, walk, carry: 1 });
    jack.update(dt);
    jack.palm.getWorldPosition(point).lerp(jack.hand.getWorldPosition(grip), .5);
    hen.position.copy(point);
    hen.position.y -= .3;
    hen.rotation.y = jackYaw;
  }

  function moveGiant(dt, t) {
    const T = SNEEZE_STEPS, gag = sneeze.update(dt);
    const act = window => (gag < 0 ? 0 : hold(gag, window, .3));
    const leg = clock.active ? Math.max(0, Math.min(2, Math.floor((t - S.giant) / S.giantLeg))) : 2;
    const since = clock.active ? t - S.giant - leg * S.giantLeg : S.giantLeg;
    const step = smooth(span(since, [.2, 1.75])), from = strides[leg], to = strides[leg + 1];
    // Every landing sinks him deeper; the third cloud keeps hold of his boots.
    let sink = 0;
    for (const [k, depth] of [[1, .4], [2, .62], [3, STUCK_DEPTH]]) {
      const lands = giantLands(k);
      sink += depth * smooth(span(t, [lands - .08, lands + .4])) * (k < 3 ? 1 - smooth(span(t, [lands + .75, lands + 1.35])) : 1);
    }
    const stumble = act(T.stumble), pull = clock.settled ? .1 * smooth(.5 + .5 * Math.sin(time * 1.6)) : 0;
    const stuck = smooth(span(t, [giantLands(3), giantLands(3) + .4]));
    puffs.load(STUCK, .24 * stuck + .14 * stumble);
    const bob = puffs.offset(leg + 1) * smooth(span(step, [.6, 1]));
    giant.object.position.y = between(from.top, to.top, step) + .5 * arc(step) - sink + pull * .7 - .12 * stumble + bob;
    giantYaw = turnToward(giantYaw, clock.active ? heading(from, to) + (giantHome.yaw - heading(from, to)) * smooth(span(t, [giantLands(3), giantLands(3) + .9])) : giantHome.yaw, dt, 3);
    const nod = act([T.sneeze - .12, T.sneeze + .45]), tickle = act(T.tickle);
    giant.object.rotation.x = .1 * hold(t, [S.giant, giantLands(3)], .4) + .2 * stumble - .07 * tickle + .17 * nod;
    const wanted = giant.busy || gag >= 0 ? 0 : clock.active ? Math.max(hold(t, S.call, .5), hold(t, S.plea, .5)) : .32;
    reach += (wanted - reach) * (1 - Math.exp(-4 * dt));
    const walking = clock.active ? hold(since, [.15, 1.55], .3) * (t > S.giant && t < giantLands(3) ? 1 : 0) : 0;
    Object.assign(giant.travel, { weight: 1, x: between(from.x, to.x, step), z: between(from.z, to.z, step), yaw: giantYaw,
      walk: walking, offer: reach, toss: .62 * reach, startled: tickle, drowse: nod });
    giant.update(dt);
    if (sneeze.passed(1.4)) sound('cloudSneeze');
    if (sneeze.passed(T.sneeze)) {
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
    was = storyAt;
    if (film.playing) storyAt = runStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt);
    cue(S.call[0], () => sound('giantCall'));
    for (let k = 1; k <= LAST; k++) cue(jackLands(k) - (film.playing ? S.jackLeg * (HOP[1] - FILM_HOP[1]) : 0), () => { landOn(k, 2.4, 6); sound(k % 2 ? 'cloudBounce' : 'cloudBounceHigh'); });
    for (let k = 1; k <= STUCK; k++) cue(giantLands(k), () => { landOn(k, 4.6, 14); sound('cloudThump'); });
    cue(S.plea[0], () => sound('giantCall'));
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
  }

  function rewind(still) {
    time = reach = filmAt = storyAt = was = 0;
    again = false;
    for (const action of [clock, trip, sneeze, laying, flapping]) action.reset();
    bounce.reset();
    for (const thing of [jackTap, giantTap, jack, giant, henTap, eggs, birdTap, rainbowTap, door, vine.leafTap]) thing.reset();
    sparkles.clear();
    puffs.reset();
    giant.object.rotation.x = 0;
    jackYaw = still ? jackHome.yaw : heading(stops[0], stops[1]);
    giantYaw = still ? giantHome.yaw : heading(strides[0], strides[1]);
    if (still) { puffs.load(STUCK, .24); puffs.settle(); }
  }

  const film = createRunFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(false); update(0); },
    sneeze() { sneeze.start(); sound('giantCall'); },
    bounce() { bounce.start(); sound('cloudBounceHigh'); },
  });

  function reset() {
    film.reset();
    rewind(true);
    clock.update(S.settle);
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    tapTargets: [{ ...jack, onTap: jackTap.onTap }, { ...giant, onTap: giantTap.onTap, cinematic: () => (film.playing ? null : giantTap.cinematic()) },
      henTarget, birdTap, rainbowTap, ...cloudTaps, vine.leafTap, door].map(toTapTarget),
    update, reset, music: MUSIC.cloudRun,
  }), { watch: film });
}
