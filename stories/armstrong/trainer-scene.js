import { createTrainerFilm } from './trainer-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createSky } from './airfield.js';
import { createStorySound } from './audio.js';
import { neilPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { HOU_PLACES, createHoustonFriends, houFriendsGround } from './houston-friends.js';
import { FIELD, createHouston, houstonGround } from './houston.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, createInstances } from './props.js';
import { TRAINER, createChute, createTrainer } from './trainer.js';
import { HOUSTON_FOLK } from './visitors.js';

// Scene 6, "The Flying Bedstead" (Houston, 6 May 1968): Neil practises Moon landings in a frame on
// four legs. It climbs, begins to tip, and Neil shoots out on his seat; a parachute opens and he
// floats down safely while the machine comes to rest in a cloud of dust and the fire truck arrives.
// Every tap on Neil is the next game: slow Moon hops, catching a blown-off cap, a hello to the Moon.
export const TRAINER_LAYOUT = Object.freeze({ neil: Object.freeze({ x: 0, z: 0, yaw: .1 }), land: Object.freeze([-2.6, -5]), rest: Object.freeze([6, -18]) });
const L = TRAINER_LAYOUT;
export const TRAINER_STEPS = Object.freeze({ lift: [.8, 3.6], tip: [3.4, 4.8], eject: 4.8, open: [5.2, 6], float: [5.2, 10.2], fall: [5, 8], truck: [7.4, 10], walk: [10.5, 12.3], cheer: [12.3, 13.4], settle: 13.9 });
const S = TRAINER_STEPS;
const HIGH = 8, PAD = [FIELD.pad[0], FIELD.pad[1]], OUT = 11.4;
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** Where the trainer is at second t of the opening: place, lean and fire. */
export function trainerAt(t) {
  const up = smooth(part(t, S.lift)), wobble = hold(t, [S.tip[0] - .6, S.tip[1] + .2], .5), tip = smooth(part(t, S.tip)), fall = smooth(part(t, S.fall));
  const x = PAD[0] + (L.rest[0] - PAD[0]) * fall, z = PAD[1] + (L.rest[1] - PAD[1]) * fall, y = HIGH * up * (1 - fall);
  return { x, y: y + .25 * Math.sin(t * 9) * wobble * up, z, roll: -.5 * tip + .1 * Math.sin(t * 11) * wobble - .28 * fall, fire: up > 0 ? (1 - smooth(part(t, [S.eject, S.fall[1] - .6]))) * smooth(part(t, [.2, .9])) : smooth(part(t, [.2, .9])) };
}
/** Where Neil is while he hangs from the parachute: the seat throws him up, then he floats to `land`. */
export function neilAt(t) {
  const start = trainerAt(S.eject), from = [start.x + TRAINER.seat[0], start.y + 1.6, start.z + TRAINER.seat[2]];
  const shot = smooth(part(t, [S.eject, S.eject + .7])), down = smooth(part(t, [S.open[0] + .2, S.float[1]]));
  const x = from[0] + (L.land[0] - from[0]) * down + .8 * Math.sin(t * 1.9) * hold(t, [S.open[1], S.float[1] - 1], .8), z = from[2] + (L.land[1] - from[2]) * down;
  return { x, y: (from[1] + 2.4 * shot) * (1 - down), z };
}
const folkGround = crowdGround(HOUSTON_FOLK);
export const openHouGround = (x, z) => Math.max(houstonGround(x, z), houFriendsGround(x, z), folkGround(x, z));
export const houGround = (x, z) => Math.max(openHouGround(x, z), Math.hypot(x - L.rest[0], z - L.rest[1]) < 3.4 ? TRAINER.height : 0);
export const TRAINER_POSE = neilPose([0, 0, 0], { orbitGround: houGround });
export const TRAINER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2.6, -10.8], angle: .2, distance: 8.6, height: .6 }, // Neil on the seat
    { t: 1.4, look: [0, 3.4, -11], angle: .25, distance: 9.4, height: .4 },
    { t: 3.6, look: [0, 8.6, -11.4], angle: .1, distance: 11, height: -2 }, // up it goes
    { t: 4.8, look: [0, 9, -11.4], angle: -.15, distance: 10.4, height: -2.4 }, // oh, it tips
    { t: 6, look: [-.4, 9, -10], angle: -.05, distance: 11.4, height: -2.2 }, // a parachute
    { t: 8, look: [-1.4, 6, -8], angle: .2, distance: 11, height: -1 },
    { t: 10.2, look: [-2.4, 2.4, -5.4], angle: .25, distance: 8.6, height: .6 }, // safely down
    { t: 11.4, look: [-1.2, 1.6, -3], angle: .16, distance: 7.4, height: .9 },
    { t: 12.8, look: [0, 1.4, 0], angle: .12, distance: 5.2, height: .9 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['hop', 'cap', 'moon']),
  hop: Object.freeze({ end: 9, out: [.3, 6], cheer: [7, 8] }),
  cap: Object.freeze({ end: 8.6, fly: [.5, 5.6], reach: [4, 5.8], cheer: [6.4, 7.4] }),
  moon: Object.freeze({ end: 8.2, turn: [0, 6], wave: [.8, 3.4], wink: [2.2, 5.8], cheer: [4.6, 6.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  hop: view(9.2, { t: 1.8, look: [0, 1.6, 0], angle: .3, distance: 6.8, height: 1.4 }, { t: 6.4, look: [0, 1.6, 0], angle: -.3, distance: 6.8, height: 1.2 }),
  cap: view(8.8, { t: 1.8, look: [-.8, 1.8, -.8], angle: .2, distance: 6.6, height: 1 }, { t: 5.8, look: [-.6, 1.8, -.6], angle: -.1, distance: 6, height: .9 }),
  moon: view(8.4, { t: 1.8, look: [-1, 2.8, -4], angle: .26, distance: 9.4, height: -.6 }, { t: 5.6, look: [-1.3, 3, -4.6], angle: .26, distance: 9.6, height: -.7 }),
});
const toMoon = Math.atan2(HOU_PLACES.moon[0], HOU_PLACES.moon[1]);

export function createTrainerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'moon-trainer'), ...TRAINER_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe2f8, fog: [70, 180], fogColor: 0xdceefa, hemisphere: [0xf8fcff, 0x8a9a62, 2.1], sun: { color: 0xffeec4, intensity: 2.1, position: [-6, 11, 8] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene);
  createHouston(THREE, scene, kit, { keep: [...Object.values(HOU_PLACES).map(([x, z]) => [x, z, 1.7]), [0, 0, 2.6], ...HOUSTON_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createHoustonFriends(THREE, scene, kit, { sound }), trainer = createTrainer(THREE, scene, kit), chute = createChute(THREE, scene, kit);
  const neil = createPerson(THREE, scene, kit, 'flyer68', { ...L.neil, sound });
  const crowd = createCrowd(THREE, scene, kit, HOUSTON_FOLK, { sound }), sparkles = createSparkles(THREE, scene, { count: 60 });
  // Puffs of dust where the machine comes to rest.
  const dust = createInstances(THREE, scene, 'Dust puffs', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xe8e0d0, transparent: true, opacity: .8 }), 22);
  const walk = createPathMover([[L.land[0], 0, L.land[1]], [-1.2, 0, -2.4], [0, 0, 0]]), truck = friends.targets.find(entry => entry.id === 'truck').object, truckHome = truck.position.clone(), truckYaw = truck.rotation.y;
  const near = [L.rest[0] + 4, L.rest[1] + 3.4];

  let storyTime = 0, elapsed = 0, passed = () => false;
  const film = createTrainerFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0, revs = 0, air = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.neil.yaw; trick.start(); },
  };
  const machine = { id: 'trainer', object: trainer.object, hit: trainer.hit, onTap() { sound('engine'); if (!film.playing) revs = 2.6; } };
  const silk = { id: 'chute', object: chute.object, hit: chute.hit, onTap() { sound('chute'); air = 2.6; } };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The dust: `u` 0..1 grows and fades. */
  function puff(u) { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = 1 + 3.4 * u * (.6 + (i % 3) * .2), s = u <= 0 || u >= 1 ? .001 : Math.sin(u * Math.PI) * (.5 + (i % 4) * .15); dust.put(i, [L.rest[0] + Math.sin(a) * r, .3 + u * (i % 3) * .9, L.rest[1] + Math.cos(a) * r], s); } }
  /** The parachute lying folded beside where Neil came down. */
  function fold(amount) { chute.object.position.set(L.land[0] - 1.6, 0, L.land[1] - .5); chute.object.rotation.set(0, 0, 0); chute.canopy.scale.set(1 + .2 * amount, 1 - .86 * amount, 1 + .2 * amount); chute.canopy.position.y = 3.2 * (1 - amount) + .1; chute.object.scale.set(.55 + .45 * (1 - amount), 1, .55 + .45 * (1 - amount)); }
  function placeTrainer(t) { const at = trainerAt(t); trainer.object.position.set(at.x, at.y, at.z); trainer.object.rotation.set(0, 0, at.roll); trainer.fire = at.fire; }
  function placeTruck(u) { truck.position.set(truckHome.x + (near[0] - truckHome.x) * u, 0, truckHome.z + (near[1] - truckHome.z) * u); truck.rotation.y = u > 0 && u < .98 ? Math.atan2(near[0] - truckHome.x, near[1] - truckHome.z) : truckYaw; }
  function calm() {
    placeTrainer(S.settle); trainer.fire = 0; trainer.aboard = false; placeTruck(1); puff(1); fold(1); chute.object.visible = true; friends.state.spray = 0; friends.state.moon = 0; friends.state.cap = null;
    neil.object.visible = true; neil.object.position.y = 0; resetTravel(neil.travel); neil.update(0);
  }

  function opening(t, dt) {
    placeTrainer(t); trainer.aboard = t < S.eject; puff(part(t, [S.fall[1] - .5, S.fall[1] + 2])); placeTruck(smooth(part(t, S.truck)));
    friends.state.spray = hold(t, [9.6, 12.2], .6); friends.state.moon = hold(t, [2, 3.2], .5);
    neil.object.visible = t >= S.eject; chute.object.visible = t >= S.open[0];
    if (t < S.walk[0]) {
      const at = neilAt(t), flying = t >= S.eject && t < S.float[1];
      heading = .1;
      Object.assign(neil.travel, { weight: 1, x: at.x, z: at.z, yaw: .1, walk: 0, lift: flying ? smooth(part(t, [S.eject, S.open[1]])) : 1 - smooth(part(t, [S.float[1], S.walk[0]])), sit: flying ? .35 : 0 });
      neil.object.position.y = at.y;
      const open = smooth(part(t, S.open));
      if (t >= S.float[1]) fold(smooth(part(t, [S.float[1], S.walk[0] + .6])));
      else { chute.object.position.set(at.x, at.y + 1.6, at.z); chute.object.rotation.set(0, 0, .12 * Math.sin(t * 1.9) * open); chute.object.scale.setScalar(1); chute.canopy.position.y = 3.2; chute.canopy.scale.set(.15 + .85 * open, .35 + .65 * open, .15 + .85 * open); }
    } else {
      const way = walk.progress(smooth(part(t, S.walk))); neil.object.position.y = 0; fold(1);
      heading = turnToward(heading, t < S.walk[1] - .3 ? way.yaw : L.neil.yaw, dt, 5);
      Object.assign(neil.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .2], .3), cheer: hold(t, S.cheer, .6), lift: 0, sit: 0 });
    }
    if (passed(.3)) sound('lift');
    if (passed(S.tip[0])) sound('alarm');
    if (passed(S.eject)) { sound('eject'); const at = neilAt(t); sparkle(at.x, at.y + 1, at.z, 0xfff0c0, 20); }
    if (passed(S.open[0])) sound('chute');
    if (passed(S.fall[1] - .4)) sound('puff');
    if (passed(S.truck[0])) sound('siren');
    if (passed(9.8)) sound('spray');
    if (passed(S.walk[0])) sound('steps');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = neil.travel, cheer = hold(n, I.cheer, .65);
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.neil.yaw, cheer });
    if (now === 'hop') { // the way one walks on the Moon: slow, long hops
      const u = smooth(part(n, I.out)), a = TAU * u, hop = Math.max(0, Math.sin(u * Math.PI * 7)) * (u > 0 && u < 1 ? 1 : 0), wide = smooth(part(u, [0, .14])) * (1 - smooth(part(u, [.86, 1])));
      const x = Math.sin(a) * 1.7 * wide, z = (Math.cos(a) - 1) * 1.7 * wide;
      heading = turnToward(heading, wide > .2 ? Math.atan2(Math.cos(a), -Math.sin(a)) : L.neil.yaw, dt, 4);
      Object.assign(travel, { x, z, yaw: heading, walk: .5 * hold(n, I.out, .5), fly: .25 * hold(n, I.out, .8) }); neil.object.position.y = 1.1 * hop;
      if (hop > .5 && Math.floor(u * 7) !== Math.floor((u - dt / (I.out[1] - I.out[0])) * 7)) sound('pop');
      if (trick.passed(I.out[0])) sound('whoosh');
    } else if (now === 'cap') { // the wind takes a cap, and Neil catches it
      neil.object.position.y = 0;
      const u = smooth(part(n, I.fly)), home = HOU_PLACES.cap, hands = [Math.sin(L.neil.yaw) * .5, 2.6, Math.cos(L.neil.yaw) * .5];
      const back = smooth(part(n, [6.4, 8]));
      const mid = [home[0] + (hands[0] - home[0]) * u + 1.4 * Math.sin(u * Math.PI * 2) * (1 - u), .45 + (hands[1] - .45) * u + 1.8 * Math.sin(u * Math.PI), home[1] + (hands[2] - home[1]) * u + 1.2 * Math.sin(u * Math.PI * 3) * (1 - u)];
      friends.state.cap = { x: mid[0] + (home[0] - mid[0]) * back, y: mid[1] + (.45 - mid[1]) * back, z: mid[2] + (home[1] - mid[2]) * back, turn: TAU * 2 * u };
      Object.assign(travel, { lift: hold(n, [I.reach[0], I.reach[1]], .7) });
      if (trick.passed(I.fly[0])) sound('wind');
      if (trick.passed(I.fly[1])) { sound('yes'); sparkle(0, 2.9, .5, 0xffd23a, 16); }
    } else {
      neil.object.position.y = 0; const back = smooth(part(n, [I.turn[0], I.turn[0] + 1])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + 1])));
      Object.assign(travel, { yaw: L.neil.yaw + (toMoon - L.neil.yaw) * back, wave: hold(n, I.wave, .7) });
      friends.state.moon = hold(n, I.wink, .7);
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.wink[0])) sound('moon');
    }
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.7, 0, 0xffd23a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime; elapsed += step;
    if (film.playing) opening(t, step);
    else {
      trainer.fire = 0;
      if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
      revs = Math.max(0, revs - step); trainer.fire = hold(2.6 - revs, [0, 2.4], .6) * .6;
      air = Math.max(0, air - step); if (air > 0 || !trick.active) { const up = hold(2.6 - air, [0, 2], .6); fold(1 - .5 * up); }
    }
    passed = () => false;
    trainer.update(step);
    for (const thing of [neil, crowd, friends, sky, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = 0; passed = () => false;
    for (const thing of [ trick, neil, trainer, crowd, friends, sky]) thing.reset();
    truck.position.copy(truckHome); truck.rotation.y = truckYaw; sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = revs = air = 0; calm(); placeTruck(0); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); mergeColoredParts(THREE, scene);
  reset();
  return Object.assign(template.complete({ update, reset, music: MUSIC['moon-trainer'], tapTargets: [
    { id: 'neil', object: neil.object, hit: neil.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[machine, silk, ...crowd.targets, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), { watch: film });
}
