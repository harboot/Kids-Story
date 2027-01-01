import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { addBats, addDuskLife, addFlowerBush, addMoon, addOwlTree } from './climb-dusk.js';
import { CLIMB_FILM as F, createClimbFilm } from './climb-watch.js';
import { addClearingHorizon } from './clearing-nature.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { createPerson } from './characters.js';
import { addFoodBasket } from './garden-props.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { addSkyDome, addStars } from './sky.js';
import { createTowerClearing, TOWER, towerGround } from './tower.js';
import { addBraidCoil, createBraid, handOverHand } from './tower-braid.js';

// Scene 4: the same tower at purple dusk with the moon rising behind it. Dame Gothel walks
// off into the trees with her empty basket while Rapunzel pulls her braid back up. The
// prince has watched from behind the flowering bush; when all is quiet he tiptoes out and
// calls the witch's words. Rapunzel leans out, puzzled, and lets the braid tumble down; he
// climbs it hand over hand until their faces meet at the window. The film (climb-watch.js)
// plays all of it; at rest he hangs on the braid below the lit window.
/** The film's script, in its own seconds. */
export const CLIMB_STEPS = Object.freeze({
  leave: [.1, 9], pullUp: [7.4, 11.8], follow: [0, 9], peek: [0, 25.2], step: [25.2, 29.4], call: [31.6, 35.4], hear: [37.2, 42.4], fall: [42.6, 47.4],
  toBraid: [46.8, 49], grab: [50, 51.2], climb: [52, 63.4], arrive: [63.4, 66], meet: [65.6, 73], glad: 69.4, settle: 73,
});
const S = CLIMB_STEPS;
const T = TOWER;
const FLOOR = T.height + .43;
export const CLIMB_LAYOUT = Object.freeze({
  rapunzel: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55 },
  bush: { x: -3.2, z: 2.3 },
  prince: { hide: [-3.85, 0, 2.85], call: [-1.1, 0, 2.05], braid: [.06, 0, 1.52] },
  gothel: { path: [[2.4, 0, 2.9], [4.6, 0, 2.4], [7.6, 0, 1], [10.4, 0, -.6]] },
  thicket: { x: 11.4, z: -1.1 },
  braidFoot: [T.x, 0, T.z + T.roomRadius + .18],
  horse: { x: -6.8, z: .2, yaw: 1.2 },
  perch: { x: 4.6, z: -4.4 },
  moon: [-10, 15, -46],
  // The little stream from scene 3, winding round the west and back of the clearing.
  stream: [[-22, 5], [-12, 1.5], [-7.5, -2.5], [-4.5, -7.5], [1, -10.5], [8, -12], [22, -13]],
});
const L = CLIMB_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const HIDE_YAW = yawTo(L.prince.hide, L.braidFoot);
const CALL_YAW = yawTo(L.prince.call, L.braidFoot);
const CLIMB_YAW = yawTo(L.prince.braid, L.braidFoot);
const toCall = createPathMover([L.prince.hide, [-2.6, 0, 2.9], L.prince.call]);
const toBraid = createPathMover([L.prince.call, [-.5, 0, 1.9], L.prince.braid]);
const away = createPathMover(L.gothel.path);
/** How far through the window [a, b] the time `t` is, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** How high the prince hangs at rest, how high the film shows him climb, and where he meets her. */
export const PRINCE_CLIMBED = 2.4;
const FILM_CLIMB = 4.6, PULLS = 10, AT_WINDOW = [6.35, 6.85];

export const CLIMB_POSE = {
  position: [5, 5, 7], target: [-1.6, 6.4, .6],
  framing: { verticalFov: 54, maxDistanceScale: 1.2 }, tiltUp: 60,
};
// The prince's story tap: close beside him on the braid while he climbs a little more.
export const CLIMB_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [.06, PRINCE_CLIMBED + 1.6, 1.5], angle: 1.5, distance: 3.2, height: .4 },
    { t: 3.6, look: [.06, PRINCE_CLIMBED + 1.8, 1.5], angle: 1.3, distance: 3.2, height: .5 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: CLIMB_POSE, ...plan });
export const CLIMB_CLOSEUPS = Object.freeze({
  rapunzel: near({ look: [0, 9.25, .5], angle: .3, distance: 2.8, height: .05, arrive: 1.2 }),
  horse: near({ look: [-6.5, 1.35, .35], angle: .75, distance: 3.3, height: .7, arrive: 1.8, back: 1.8 }),
  'flowering-bush': near({ look: [-3.2, .7, 2.3], angle: .6, distance: 2.3, height: 1, arrive: 1.5, back: 1.5 }),
  owl: near({ look: [5.05, 2.85, -4.35], angle: .15, distance: 1.9, height: .1, arrive: 1.5, back: 1.5 }),
  fireflies: near({ look: [-2.8, 1, 2.5], angle: .5, distance: 3.2, height: .8, arrive: 1.5, back: 1.5 }),
});
// Scene 4's own dusk life (the shared clearing's props are in tower.js), [x, z, radius,
// height]: reeds and cattails at the stream's bends, a heron in the water, a fox at the
// forest edge, the hay and bucket by the horse. All of it lies off the characters' paths and away
// from the low opening shots (which stay south-west of the tower, z > 1.5).
export const CLIMB_PROPS = Object.freeze([
  [-10.9, -.9, .45, 1.1], [-7.05, -5.3, .45, 1.1], [-3.1, -9.5, .45, 1.1], [2.9, -12, .45, 1.1], [9.3, -13.15, .45, 1.1], // cattails
  [6.2, -11.8, .5, 1.25], // heron
  [-12.6, -5.2, .5, .8], // fox
  [-5.95, .2, .55, .45], [-4.85, .3, .3, .4], // hay and bucket
]);
export function climbGround(x, z) {
  let ground = towerGround(x, z);
  for (const [px, pz, r, h] of CLIMB_PROPS) if (Math.hypot(x - px, z - pz) < r) ground = Math.max(ground, h);
  return ground;
}

export function createClimbScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'climb'),
    renderScene: scene, ...CLIMB_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0x9a86b4, fog: [18, 62], fogColor: 0xa48eb8,
    hemisphere: [0xe4d4f0, 0x5e5c6a, 1.95],
    sun: { color: 0xffbe94, intensity: 1.5, position: [10, 8, 8] },
  });
  // Cool moonlight from behind the tower, so faces and the braid read in the dusk.
  const moonlight = new THREE.DirectionalLight(0xbcc8ff, .55);
  moonlight.name = 'Moonlight';
  moonlight.position.set(-10, 15, -30);
  scene.add(moonlight);
  // A dusk sky: deep violet overhead, pink and orange where the sun has just set, and
  // the first stars.
  addSkyDome(THREE, scene, { top: 0x3e3a7c, horizon: 0xf2a68c, below: 0xa48eb8,
    sun: { direction: [1, .02, .35], color: 0xffd0a0, glow: 0xff9a7a, size: 5 } });
  addStars(THREE, scene, { count: 80 }).material.opacity = .85;
  addClearingHorizon(THREE, scene, kit, { mountain: 0x8a78ac, snow: 0xb9a6c8, cloud: 0xe8a8b8, glow: 0x5a3c62 });
  const sound = createStorySound(audio);
  const set = createTowerClearing(THREE, scene, kit, { grass: 0x627a5e, moss: 0x56704e, windowLight: 0xffe09a, roomGlow: 0xffd28c, stream: L.stream });

  // The thicket at the clearing's edge where Dame Gothel disappears.
  for (const [dx, dz, size] of [[0, 0, 1.5], [.8, 1.3, 1.2], [-.3, -1.5, 1.3], [1.4, -.5, 1.6]]) addFlowerBush(THREE, scene, 'Thicket', L.thicket.x + dx, L.thicket.z + dz, { size, count: 5, petals: [0xd9c8f0] });

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.x, L.rapunzel.z, 0, sound, { tapSound: 'sing' });
  rapunzel.object.position.y = L.rapunzel.y;
  const sillLocal = [0, T.sill + .03 - L.rapunzel.y, T.z + T.roomRadius + .2 - L.rapunzel.z];
  const braid = createBraid(THREE, kit, rapunzel.object, { from: [.1, 1.45, .08], sill: sillLocal, ground: -L.rapunzel.y, glow: 1.9 });
  const coil = addBraidCoil(THREE, rapunzel.grip, 1.9);
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.hide[0], L.prince.hide[2], HIDE_YAW, sound);
  const start = away.progress(0);
  const gothel = createPerson(THREE, scene, kit, 'gothel', start.position[0], start.position[2], start.yaw, sound, { tapSound: 'wag' });
  // Her basket, empty now, on her arm as she goes home.
  addFoodBasket(THREE, kit, gothel.grip, 'Basket in hand', 0, -.24, 0, { empty: true });
  // The prince's horse grazes, tied by its reins to a post.
  const horse = createHorse(THREE, scene, kit, L.horse.x, L.horse.z, L.horse.yaw, sound);
  const post = [L.horse.x + Math.sin(L.horse.yaw) * 1.5, L.horse.z + Math.cos(L.horse.yaw) * 1.5];
  const tie = mesh(box, matte(0x5a3e2e), (post[0] + L.horse.x + Math.sin(L.horse.yaw) * .9) / 2, .9, (post[1] + L.horse.z + Math.cos(L.horse.yaw) * .9) / 2, .02, .02, .75);
  tie.rotation.set(-.35, L.horse.yaw, 0);

  // The flowering bush the prince hides behind, an owl, the rising moon with bats, fireflies.
  const { bush, blooms } = addFlowerBush(THREE, scene, 'Flowering bush', L.bush.x, L.bush.z);
  const { perch, owl, owlHead, wings: owlWings } = addOwlTree(THREE, scene, L.perch.x, L.perch.z);
  const { moon, halo } = addMoon(THREE, scene, 'Rising moon', L.moon, 3.2);
  moon.lookAt(0, 4, 0);
  const bats = addBats(THREE, scene, L.moon.map(v => v * .8), 1.6);
  const glow = new THREE.MeshBasicMaterial({ color: 0xfaf690 });
  const fireflies = addGroup(THREE, scene, 'Fireflies', L.bush.x + .4, 0, L.bush.z + .2);
  const flies = Array.from({ length: 14 }, (_, i) => {
    const fly = mesh(round, glow, 0, 0, 0, .055, .055, .055, fireflies);
    fly.name = 'Firefly';
    return { fly, phase: i * .63 };
  });

  const { flow } = addDuskLife(THREE, scene, kit, { stream: L.stream, props: CLIMB_PROPS, post });
  // Fireflies over the whole meadow (they drift up and down together).
  const meadowFlies = addGroup(THREE, scene, 'Meadow fireflies');
  for (let i = 0; i < 30; i++) {
    const a = i * 2.39996, r = 7 + (i % 7) * 1.1;
    const x = Math.sin(a) * r, z = Math.cos(a) * r - 1;
    if (z > 1.5 && x > -8 && x < 6) continue;
    mesh(round, glow, x, .5 + (i % 5) * .3, z, .045, .045, .045, meadowFlies);
  }

  // One soft shadow map over the clearing in front of the tower.
  sun.target.position.set(-2, 1.5, .5);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  for (const root of [prince.object, rapunzel.object, gothel.object, horse.object, bush, perch, set.tower, set.nestTree, set.stump]) root.traverse(node => {
    if (node.isMesh && node.material.visible !== false && !node.material.transparent && node.name !== 'Tower room glow') node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 12, bottom: -8, near: .5, far: 44 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0005;
  sun.shadow.normalBias = .04;
  sun.shadow.intensity = .5;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !prince.busy });
  const closeUps = createCloseUps();
  const climbAgain = createActionClock(CLIMB_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: CLIMB_REPLAY,
    ready: () => clock.settled && !climbAgain.active && !closeUps.active,
    playing: () => climbAgain.active,
    start() { climbAgain.start(); closeUps.block(CLIMB_REPLAY.duration); sound('climb'); },
    react() { prince.onTap(); },
  });
  const bloom = createActionClock(2.2), hoot = createActionClock(2.3), shine = createActionClock(2.4), swarm = createActionClock(2.4);
  let heading = HIDE_YAW, gHeading = start.yaw, idle = 0, swing = 0;

  // The story, played by the film (climb-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;

  function update(dt) {
    idle += dt;
    swing += dt * 1.2;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = climbAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = showing && passed(F.hold) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(.6) || passed(F.owl + 1)) sound('owl');
      if (passed(S.pullUp[0])) sound('braid');
      if (passed(S.call[0])) sound('call');
      if (passed(S.hear[0] + .8)) sound('gasp');
      if (passed(S.fall[0])) sound('braid');
      if (passed(S.climb[0]) || passed(F.climb + 1) || passed(F.climb + 4.5)) sound('climb');
      if (passed(S.meet[0])) sound('gasp');
      if (passed(S.glad)) sound('joy');
    }
    // The braid goes up after the witch, and comes down again for the prince.
    const length = settled ? 1 : t < S.fall[0] ? 1 - smooth(span(t, S.pullUp)) : part(t, S.fall) ** 1.6;
    braid.setLength(braid.length * length);
    coil.visible = length < .04;
    const meeting = act(S.meet, .7), climbing = settled ? 1 : act([S.grab[0], S.settle + 5], .7);
    const swayK = (.5 + (again < 0 ? 0 : .5 * hold(again, [.6, 4.2], .6))) * (1 - .6 * (settled ? 0 : climbing));
    braid.sway(.04 * swayK * Math.sin(swing), .03 * swayK * Math.cos(swing * .8));
    // She pulls it in, hears a voice that is not the witch's, leans out, and lets it down.
    const pulling = act([S.pullUp[0], S.pullUp[1]], .5), hearing = act(S.hear, .7), leaning = act([S.fall[0] - .4, S.fall[1] + 1], .8), glad = showing && t > S.glad;
    rapunzel.object.position.z = L.rapunzel.z + .1 * Math.max(hearing, leaning, meeting);
    rapunzel.pose(dt, {
      hold: (.9 - .3 * hearing) * (1 - smooth(length / .12)) * (1 - pulling) + pulling * (.55 + .4 * Math.sin(t * 5)),
      bow: Math.max(.35 * hearing, .65 * leaning, .55 * meeting, .25 * pulling),
      look: .35 * hearing * Math.sin(idle * 1.4) + .1 * meeting, lookUp: -.35 - .15 * hearing,
      cheek: .8 * act([S.meet[0] + .3, S.glad], .6), wave: .7 * act([S.glad + .3, S.settle - .6], .8),
      open: .35 * act([S.fall[0], S.fall[0] + 1.6], .5),
      expression: glad || (showing && t < S.hear[0]) ? 'smile' : 'surprised',
      talking: act([S.hear[0] + 1.4, S.hear[1] - 1], .3) > .5 || act([S.glad + .5, S.settle - 1], .3) > .5,
    });

    // Dame Gothel walks off into the trees and is gone.
    const g = away.progress(settled ? 1 : smooth(span(t, S.leave)));
    gothel.object.position.set(...g.position);
    gHeading = turnToward(gHeading, g.yaw, dt, 3);
    gothel.object.rotation.y = gHeading;
    gothel.object.visible = showing && t < S.leave[1] - .05;
    gothel.pose(dt, { walk: act([S.leave[0], S.leave[1] - .1], .3), hold: .32 });

    // The prince watches, steps out to call, walks to the braid and climbs it.
    const rise = handOverHand(part(t, S.climb), PULLS);
    let spot, facing, up = 0;
    if (settled) { spot = L.prince.braid; facing = CLIMB_YAW; up = PRINCE_CLIMBED; }
    else if (t >= F.top) { spot = L.prince.braid; facing = CLIMB_YAW; up = AT_WINDOW[0] + (AT_WINDOW[1] - AT_WINDOW[0]) * smooth(span(t, S.arrive)); }
    else if (t >= S.toBraid[1]) { spot = L.prince.braid; facing = CLIMB_YAW; up = FILM_CLIMB * rise.up; }
    else if (t >= S.toBraid[0]) { const p = toBraid.progress(smooth(span(t, S.toBraid))); spot = p.position; facing = t > S.toBraid[1] - .5 ? CLIMB_YAW : p.yaw; }
    else if (t >= S.step[1]) { spot = L.prince.call; facing = CALL_YAW; }
    else if (t >= S.step[0]) { const p = toCall.progress(smooth(span(t, S.step))); spot = p.position; facing = t > S.step[1] - .5 ? CALL_YAW : p.yaw; }
    else { spot = L.prince.hide; facing = HIDE_YAW; }
    heading = settled ? CLIMB_YAW : turnToward(heading, facing, quick, 3.2);
    const hauling = again < 0 ? 0 : hold(again, [.4, 4], .7);
    const extra = again < 0 ? 0 : .35 * Math.sin(Math.PI * Math.min(1, again / 4));
    prince.object.position.set(spot[0], up + extra, spot[2]);
    prince.object.rotation.y = heading;
    const peeking = act(S.peek, .5), calling = act(S.call, .5), sneaking = act([S.step[0], S.step[1] - .2], .4);
    // While she walks away he follows her with his eyes (to his right), then looks up and grins.
    const watching = act(S.follow, .6), plotting = act([F.peek + 2.4, F.owl], .6);
    prince.pose(dt, {
      walk: .75 * sneaking + act([S.toBraid[0], S.toBraid[1] - .1], .25),
      crouch: .34 * peeking + .1 * sneaking, look: -.6 * watching * (1 - .5 * smooth(span(t, S.follow))) + .35 * act([F.peek + .4, F.peek + 2.4], .6) * Math.sin(t * 2.2) + .4 * sneaking * Math.sin(t * 1.9),
      lookUp: Math.max(calling, .5 * climbing, .35 * act([F.pull, F.peek], .6), .8 * act([S.hear[0], S.toBraid[0]], .7), .75 * meeting), open: .42 * calling,
      think: .85 * plotting, climb: climbing * (settled ? .9 + .1 * Math.sin(idle * 1.8) : 1) * (1 - .15 * meeting),
      haul: settled ? .25 * Math.sin(idle * .8) * (1 - hauling) + hauling * Math.sin(again * 4) : t >= F.top ? Math.cos(t * 2.4) * (1 - smooth(span(t, S.arrive))) : rise.haul,
      talking: calling > .5 || act([S.glad - 1.6, S.glad], .25) > .5,
      expression: watching > .3 || (meeting > .2 && !glad) ? 'surprised' : 'smile',
    });
    horse.pose(dt, { graze: .6 + .15 * Math.sin(idle * .5), alert: act(S.call, .6) });
    meadowFlies.position.y = .25 * Math.sin(idle * .7);
    bats.fly(idle);
    flow(idle);

    // Props.
    const b = bloom.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.7], .4);
    blooms.forEach((flower, i) => { flower.scale.setScalar(1 + .9 * bK * Math.max(0, Math.sin(b * 4 + i))); });
    const h = hoot.update(dt), hK = Math.max(h < 0 ? 0 : hold(h, [0, 1.8], .45), act([F.owl + 1, F.owl + 3.8], .9));
    owlHead.rotation.y = .3 * Math.sin(idle * .4) * (1 - hK) + 1.5 * hK * Math.sin(idle * .9);
    owl.rotation.z = .05 * hK * Math.sin(idle * 3);
    owlWings.forEach(({ wing, side }) => { wing.rotation.z = side * (.1 + .9 * (h < 0 ? 0 : hold(h, [.3, 1.6], .5))); });
    const s = shine.update(dt), sK = s < 0 ? 0 : hold(s, [0, 1.9], .45);
    halo.scale.setScalar(3.2 * 1.7 * (1 + .45 * sK));
    const f = swarm.update(dt), fK = f < 0 ? 0 : hold(f, [0, 1.9], .45);
    flies.forEach(({ fly, phase }) => {
      const a = idle * .6 + phase * 3;
      const r = 1.1 + .6 * Math.sin(phase * 5) - .7 * fK;
      fly.position.set(Math.cos(a) * r, .8 + .5 * Math.sin(a * 1.3 + phase) + 1.2 * fK, Math.sin(a) * r);
      fly.scale.setScalar(.055 * (.55 + .45 * Math.sin(idle * 2.6 + phase * 4)));
    });
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = 0;
    swing = 0;
    heading = HIDE_YAW;
    gHeading = start.yaw;
    shadows.reset();
    for (const action of [clock, climbAgain, storyTap, closeUps, bloom, hoot, shine, swarm]) action.reset();
    for (const actor of [rapunzel, prince, gothel, horse]) actor.reset();
  }
  const film = createClimbFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  // A tap during a reaction only sounds again: starting over would make the thing jump.
  const play = (action, cue) => () => { if (!action.active) action.start(); sound(cue); };
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    ...(CLIMB_CLOSEUPS[id] ? closeUps.target(CLIMB_CLOSEUPS[id], play(action, cue)) : { onTap: play(action, cue) }) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.climb,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...rapunzel, ...closeUps.target(CLIMB_CLOSEUPS.rapunzel, rapunzel.onTap) },
      { ...horse, ...closeUps.target(CLIMB_CLOSEUPS.horse, horse.onTap) },
      prop('flowering-bush', bush, .9, .7, bloom, 'leaves'),
      prop('owl', perch, .6, 2.6, hoot, 'owl'),
      prop('moon', moon, 3.5, 0, shine, 'bell'),
      prop('fireflies', fireflies, 1.2, 1, swarm, 'chirp'),
    ].map(toTapTarget),
  }), { watch: film });
}
