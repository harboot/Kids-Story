import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createFoundFilm, FOUND_FILM as F } from './found-watch.js';
import { addPrinceHat, addShortHair, createPerson } from './characters.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { createHorse, createRiders } from './horse.js';
import { metadata } from './metadata.js';
import { createPainter } from './painted.js';
import { addSongNotes } from './song-notes.js';
import { addSkyDome } from './sky.js';
import { createValley, VALLEY, valleyGround } from './valley.js';

// Scene 9: a faraway valley at golden sunrise. The prince walks slowly with a stick, his
// eyes shut, and stops: he hears the song. Rapunzel (her hair now short) sings by her
// little house, sees him, runs to him and hugs him. Two happy tears fall from her eyes on
// to his; he blinks and sees her smile. His horse trots up, and they ride off together.
/** The film's script, in its own seconds. */
export const FOUND_STEPS = Object.freeze({
  walk: [-1, 7.8], sing: [-2, 24.6], hear: [14, 24], toward: [24.4, 28.6], spots: [26, 31], run: [31.7, 35.6],
  hug: [35.8, 55.4], tears: [45, 48.2], see: 51.4, gaze: [56, 63], horse: [62.9, 67.2], ride: [69, 79], settle: 78,
});
const S = FOUND_STEPS;
export const FOUND_LAYOUT = Object.freeze({
  prince: { start: [7.6, 0, 2.75], heard: [1.9, 0, .85], met: [.27, 0, .2] },
  rapunzel: { door: [-3.6, 0, -1.8], met: [-.27, 0, .2] },
  horse: { start: [8.8, 0, -1.6], met: [2.3, 0, -.7], home: [-.45, 0, .55], away: [4.7, 0, 4.7] },
});
const L = FOUND_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const walkPath = createPathMover([L.prince.start, [4.6, 0, 1.75], L.prince.heard]);
const towardPath = createPathMover([L.prince.heard, [1.1, 0, .5], L.prince.met]);
const runPath = createPathMover([L.rapunzel.door, [-2, 0, -.6], L.rapunzel.met]);
const horsePath = createPathMover([L.horse.start, [5, 0, -1.25], L.horse.met]);
const awayPath = createPathMover([[-.5, 0, .45], [1.2, 0, 1.7], [3, 0, 3.25], L.horse.away]);
const WALK_YAW = walkPath.progress(0).yaw;
/** She sings looking out over the meadow. */
const SING_YAW = .8;
/** They face each other where they meet. */
export const MEET_YAW = Object.freeze({ prince: -Math.PI / 2, rapunzel: Math.PI / 2 });
/** The horse's heading as they ride off together. */
export const RIDE_YAW = yawTo(L.horse.met, L.horse.home);

export const FOUND_POSE = {
  position: [-1.5, 1.9, 4.2], target: [.1, 1.55, 0],
  framing: { verticalFov: 58, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
// Rapunzel's story tap: close by the two of them in the saddle while her tears sparkle.
export const TEARS_REPLAY = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [-.45, 2.3, .55], angle: -.7, distance: 2, height: .05 },
    { t: 3.3, look: [-.45, 2.3, .55], angle: -.4, distance: 2, height: .05 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: FOUND_POSE, ...plan });
export const FOUND_CLOSEUPS = Object.freeze({
  'rapunzel-cottage': near({ look: [-3.9, 1.5, -2.5], angle: .62, distance: 4, height: .3, arrive: 1.4, back: 1.4 }),
  sheep: near({ look: [2.45, .7, 4.65], angle: 1.5, distance: 2.3, height: .75, arrive: 1.4, back: 1.4 }),
  ducks: near({ look: [5, .15, -4.2], angle: -.35, distance: 3.2, height: 1.7, arrive: 1.6, back: 1.6 }),
  'wild-flowers': near({ look: [-1.4, .28, 2.4], angle: .1, distance: 1.9, height: 1.25 }),
});
/** How far through [a, b] the time `t` is, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
/** An even pace that eases to a stop at the end. */
const pace = u => (u < .9 ? u / .95 : 1 - (1 - u) ** 2 / .19);
export const foundGround = valleyGround;

export function createFoundScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'found'),
    renderScene: scene, ...FOUND_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xf6d6a8, fog: [24, 80], fogColor: 0xf6d0a4,
    hemisphere: [0xffeacc, 0x7a7050, 1.9],
    sun: { color: 0xffc882, intensity: 1.8, position: [VALLEY.sun[0] * .3, 6, VALLEY.sun[2] * .3] },
  });
  // A sunrise sky: pale blue overhead to gold and peach at the horizon, the low sun glowing.
  const sunDir = VALLEY.sun.map(v => v / Math.hypot(...VALLEY.sun));
  addSkyDome(THREE, scene, { top: 0x8ec4ec, horizon: 0xffc888, below: 0xf6d0a4,
    sun: { direction: sunDir, color: 0xfff0c0, glow: 0xffb070, size: 6 } });
  const sound = createStorySound(audio);
  const set = createValley(THREE, scene, kit);

  // Rapunzel, her hair short now (no long braid), and the prince with a walking stick.
  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.door[0], L.rapunzel.door[2], SING_YAW, sound, { tapSound: 'sing' });
  addShortHair(THREE, kit, rapunzel);
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.start[0], L.prince.start[2], WALK_YAW, sound, { hat: false });
  addPrinceHat(THREE, kit, prince.head);
  const stick = addGroup(THREE, prince.grip, 'Walking stick');
  // A walking stick of bent hazel, in his hand and then dropped in the grass.
  const hazel = createPainter(THREE), bend = new THREE.CatmullRomCurve3([[0, .1, 0], [.02, -.15, .01], [-.02, -.45, -.01], [.015, -.72, .01], [0, -.95, 0]].map(p => new THREE.Vector3(...p)));
  hazel.add(new THREE.TubeGeometry(bend, 12, .021, 6), (x, y) => (Math.round(y * 14) % 4 ? 0x7a5a3a : 0x93704a)).add(new THREE.SphereGeometry(.033, 8, 6), 0x93704a, { at: [0, .11, 0] }).add(new THREE.ConeGeometry(.014, .07, 5), 0x6a4c30, { at: [.03, -.3, 0], turn: [0, 0, -1] });
  const hazelStick = hazel.mesh('Hazel stick', stick);
  const horse = createHorse(THREE, scene, kit, L.horse.start[0], L.horse.start[2], yawTo(L.horse.start, L.horse.met), sound);
  // The dropped stick in the grass, two happy tears, and the sparkle when he sees.
  const dropped = addGroup(THREE, scene, 'Dropped stick', L.prince.met[0] + .3, .03, L.prince.met[2] + .45, .6);
  const lying = new THREE.Mesh(hazelStick.geometry, hazelStick.material);
  lying.rotation.z = Math.PI / 2;
  lying.position.x = -.42;
  dropped.add(lying);
  const tearGlow = new THREE.MeshBasicMaterial({ color: 0xc8ecff });
  const drops = [0, 1].map(i => {
    const drop = addGroup(THREE, scene, 'Happy tear');
    mesh(new THREE.SphereGeometry(.028, 8, 6), tearGlow, 0, 0, 0, 1, 1.4, 1, drop);
    mesh(new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false }), 0, 0, 0, 1, 1, 1, drop);
    return drop;
  });
  const tears = createSparkles(THREE, scene, { count: 24, name: 'Happy tears' });
  const herEyes = new THREE.Vector3();
  const place = createRiders(THREE, scene, horse, [prince, rapunzel]);
  const eyes = new THREE.Vector3(), sideAxis = new THREE.Vector3();
  const gripTurn = new THREE.Quaternion(), tipTurn = new THREE.Quaternion();

  const notes = addSongNotes(THREE, scene, kit, 5);
  // One soft shadow map over the meadow where they meet.
  sun.target.position.set(0, .5, 0);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  for (const root of [rapunzel.object, prince.object, horse.object, dropped, set.cottage, set.well, set.flowers, ...set.sheep.map(({ one }) => one)]) root.traverse(node => {
    if (node.isMesh && node.material.visible !== false && !node.material.transparent && !node.material.isMeshBasicMaterial) node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: .5, far: 34 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0006;
  sun.shadow.normalBias = .04;
  sun.shadow.intensity = .5;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !rapunzel.busy && !prince.busy });
  const closeUps = createCloseUps();
  const tearsAgain = createActionClock(TEARS_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: TEARS_REPLAY,
    ready: () => clock.settled && !tearsAgain.active && !closeUps.active,
    playing: () => tearsAgain.active,
    start() { tearsAgain.start(); closeUps.block(TEARS_REPLAY.duration); sound('tears'); },
    react() { rapunzel.onTap(); },
  });
  const door = createActionClock(2.4), baa = createActionClock(2.2), quack = createActionClock(2.2), sway = createActionClock(2.2);
  let princeYaw = MEET_YAW.prince, rapunzelYaw = MEET_YAW.rapunzel, horseYaw = RIDE_YAW, trot = L.horse.start;
  let idle = 0, drip = 0, paddle = 0, bob = 0, nod = 0;

  // The story, played by the film (found-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = tearsAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = passed(F.ride) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(F.song + .2) || passed(F.knows + .4)) sound('sing');
      if (passed(S.spots[0])) sound('gasp');
      if (passed(S.tears[0])) sound('tears');
      if (passed(S.see) || passed(F.ride + .8)) sound('joy');
      if (passed(S.horse[0]) || passed(F.ride + .2)) sound('hooves');
    }
    // The horse trots up, waits, and carries them off together.
    let h = L.horse.home, hFacing = RIDE_YAW;
    if (showing && t >= F.ride) { const m = awayPath.progress(part(t, S.ride)); h = m.position; hFacing = m.yaw; }
    else if (showing) { const m = horsePath.progress(pace(part(t, S.horse))); h = m.position; hFacing = m.yaw; }
    horseYaw = settled ? RIDE_YAW : turnToward(horseYaw, hFacing, quick, 2.4);
    const travel = settled || passed(F.ride) ? 0 : Math.hypot(h[0] - trot[0], h[2] - trot[2]);
    trot = h;
    horse.object.position.set(h[0], 0, h[2]);
    horse.object.rotation.y = horseYaw;
    horse.object.visible = settled || t >= S.horse[0];
    horse.pose(dt, { walk: Math.max(act([S.horse[0], S.horse[1] - .2], .4), act([F.ride - 1, S.ride[1]], .4) * .8), travel, alert: act([S.horse[1] - .6, F.ride], .5) });
    horse.object.updateMatrixWorld(true);

    // No climbing in mid-air: on the riding shot they are already in the saddle.
    const riding = settled || t >= F.ride ? 1 : 0;

    // The prince walks slowly in, eyes shut, feeling ahead with his stick, stops to listen,
    // and goes toward the voice.
    let p = L.prince.met, facing = MEET_YAW.prince;
    if (showing && t < S.toward[0]) { const m = walkPath.progress(pace(part(t, S.walk))); p = m.position; facing = t > S.hear[0] + 1 ? yawTo(p, L.rapunzel.door) : m.yaw; }
    else if (showing && t < S.toward[1]) { const m = towardPath.progress(smooth(part(t, S.toward))); p = m.position; facing = m.yaw; }
    if (showing && t >= S.horse[0] + 1) facing = .9;
    princeYaw = settled ? MEET_YAW.prince : turnToward(princeYaw, facing, quick, 2.2);
    place(prince, p, princeYaw, riding, horseYaw);
    const seeing = settled || t >= S.see && !(t > S.see + .5 && t < S.see + .68) && !(t > S.see + 1.3 && t < S.see + 1.46); // he blinks
    const listening = act(S.hear, .7), hugging = act(S.hug, .7), gazing = act(S.gaze, .7), sunny = act([F.sun + .8, F.song - .6], .7), sees = act([S.see, S.see + 3], .4);
    prince.pose(dt, {
      walk: .62 * Math.max(act([S.walk[0] - 1, S.walk[1] - .5], .5), act([S.toward[0], S.toward[1] - .3], .4)),
      hold: .7 * (settled || t >= S.hug[0] + 1 ? 0 : 1 - hugging), open: .5 * hugging + .22 * gazing, bow: .3 * hugging * (1 - sees) + .12 * act([0, F.sun], .8),
      lookUp: .2 * listening + .4 * sunny, look: .35 * listening * Math.sin(t * .9) * (1 - act([F.knows, S.hear[1]], .8)) + .3 * act([S.horse[0] + .6, F.ride], .6),
      wave: .7 * act([S.horse[1] - 1.6, S.horse[1] + .6], .5), ride: riding, closed: !seeing,
      expression: settled || t >= S.see + 1.8 ? 'smile' : t >= S.see ? 'surprised' : t >= S.hug[0] || sunny > .4 || t > F.knows + 1.6 ? 'smile' : listening > .3 ? 'surprised' : 'sad',
      talking: act([F.knows + 2, F.knows + 3.4], .2) > .5,
    });
    stick.visible = showing && t < S.hug[0];
    dropped.visible = !stick.visible;
    // The stick hangs straight down from his hand, tipped a little ahead of him and feeling the way.
    prince.object.updateMatrixWorld(true);
    prince.grip.getWorldQuaternion(gripTurn);
    stick.quaternion.copy(gripTurn.invert()).multiply(tipTurn.setFromAxisAngle(sideAxis.set(Math.cos(princeYaw), 0, -Math.sin(princeYaw)), .25 + .1 * Math.sin(idle * 2.4) * act([S.walk[0] - 1, S.walk[1]], .5)));

    // Rapunzel sings by her door, looks up, runs to him and hugs him.
    let r = L.rapunzel.met;
    facing = MEET_YAW.rapunzel;
    if (showing && t < S.run[0]) { r = L.rapunzel.door; facing = t > S.spots[0] - .3 ? yawTo(r, L.prince.met) : SING_YAW; }
    else if (showing && t < S.run[1]) { const m = runPath.progress(pace(part(t, S.run))); r = m.position; facing = m.yaw; }
    if (showing && t >= S.horse[0] + 1.3) facing = .75;
    rapunzelYaw = settled ? MEET_YAW.rapunzel : turnToward(rapunzelYaw, facing, quick, 3);
    place(rapunzel, r, rapunzelYaw, riding, horseYaw);
    const singing = act(S.sing, .6), spotting = act(S.spots, .5);
    const crying = Math.max(act([S.tears[0] - .8, S.see + 1], .6), again < 0 ? 0 : hold(again, [.6, 3.6], .5));
    rapunzel.pose(dt, {
      walk: 1.3 * act([S.run[0], S.run[1] - .2], .3), open: .5 * hugging + .22 * singing + .22 * gazing, cheek: .4 * crying * (1 - hugging) + .85 * spotting * (1 - act([S.spots[0] + 2.4, S.spots[1] + 1], .6)),
      lookUp: .15 * hugging + .22 * singing, look: .2 * singing * Math.sin(t * .8), reach: .8 * act([S.spots[0] + 2.6, S.spots[1] + .6], .5), ride: riding,
      wave: .7 * act([F.ride + 2, F.ride + 6], .6),
      expression: spotting > .3 && t < S.spots[0] + 2.4 ? 'surprised' : 'smile', talking: singing > .5 || act([S.spots[0] + 2.2, S.spots[0] + 3.6], .2) > .5,
    });
    // Her song floats across the meadow to him.
    notes.forEach((note, i) => {
      const k = (idle * .16 + i / notes.length) % 1, soft = act([F.song - 1, S.hear[1] + .4], .8);
      note.visible = soft > .05;
      note.position.set(-3.1 + 4.9 * k, 1.9 + .55 * Math.sin(k * 3) + .12 * Math.sin(k * 11 + i), -1.5 + 2 * k + .25 * Math.sin(k * 7 + i * 2));
      note.scale.setScalar(.75 * soft * Math.sin(Math.PI * k) + .01);
    });

    // Two happy tears fall from her eyes on to his; when they land he can see.
    const fall = settled ? -1 : part(t, S.tears);
    drops.forEach((drop, i) => {
      const k = Math.max(0, Math.min(1, fall * 1.25 - i * .25));
      drop.visible = fall > 0 && fall < 1 && k > 0 && k < 1;
      if (!drop.visible) return;
      rapunzel.head.getWorldPosition(herEyes);
      prince.head.getWorldPosition(eyes);
      herEyes.y += .02; eyes.y += .03;
      drop.position.lerpVectors(herEyes, eyes, k);
      drop.position.y += .12 * Math.sin(Math.PI * k);
    });
    drip += dt;
    if (again >= 0 && crying > .5 && drip > .3) {
      drip = 0;
      prince.head.getWorldPosition(eyes);
      tears.emit({ x: eyes.x, y: eyes.y + .05, z: eyes.z }, { amount: 2, spread: .15, speed: .2, size: .04, life: .8, tint: 0xd8f0ff });
    }
    if (passed(S.see)) {
      prince.head.getWorldPosition(eyes);
      tears.emit({ x: eyes.x, y: eyes.y + .03, z: eyes.z }, { amount: 10, sphere: .3, size: .04, life: 1, tint: 0xfff2b0 });
    }
    tears.update(dt);
    set.clothes.forEach((cloth, i) => { cloth.rotation.z = .25 + .2 * Math.sin(idle * 2.4 + i * 1.3); });
    set.bees.rotation.y = idle * 1.8;
    set.bees.children.forEach((bee, i) => { bee.position.y = (i % 3) * .15 + .06 * Math.sin(idle * 9 + i); });
    set.butterflies.forEach(({ fly, flap, x, z, phase }) => {
      const turn = idle * .55 + phase;
      fly.position.set(x + .7 * Math.cos(turn), .75 + .2 * Math.sin(idle * 1.7 + phase), z + .6 * Math.sin(turn));
      fly.rotation.y = -turn;
      flap(idle * .8 + phase);
    });
    set.mist.position.x = .8 * Math.sin(idle * .15);
    set.sails.rotation.z = idle * .6;
    set.clouds.position.x = idle * .12;
    set.flyBirds(idle);
    set.ripple(idle);

    // The cottage door swings open on a tap; smoke curls from the chimney.
    const d = door.update(dt);
    set.door.rotation.y = -1.2 * (d < 0 ? 0 : hold(d, [0, 1.9], .45));
    set.smoke.forEach(({ puff, phase }) => {
      const k = (idle * .25 + phase) % 1;
      puff.position.set(set.chimneyTop.x + .3 * k, set.chimneyTop.y + 1.6 * k, set.chimneyTop.z);
      puff.scale.setScalar(.15 + .3 * k);
    });
    // Sheep graze and look up to baa; the ducks paddle round; the flowers sway.
    const b = baa.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.7], .4);
    set.sheep.forEach(({ head, phase }) => { head.rotation.x = .75 * (1 - bK) * (.6 + .4 * Math.sin(idle * .6 + phase)) - .3 * bK; });
    const q = quack.update(dt), qK = q < 0 ? 0 : hold(q, [0, 1.7], .4);
    paddle += dt * (.2 + .5 * qK);
    set.ducks.rotation.y = paddle;
    bob += dt * 3;
    set.ducks.position.y = .03 + .03 * qK * Math.sin(bob);
    const f = sway.update(dt), fK = f < 0 ? 0 : hold(f, [0, 1.7], .4);
    nod += dt * 2;
    set.blooms.forEach((bloom, i) => bloom.scale.setScalar(1 + .8 * fK * Math.max(0, Math.sin(nod * 2 + i))));
    set.flowers.rotation.z = .02 * Math.sin(nod * .5);
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = 0;
    drip = 0;
    paddle = 0;
    bob = 0;
    nod = 0;
    princeYaw = MEET_YAW.prince;
    rapunzelYaw = MEET_YAW.rapunzel;
    horseYaw = RIDE_YAW;
    shadows.reset();
    for (const action of [clock, tearsAgain, storyTap, closeUps, door, baa, quack, sway]) action.reset();
    for (const actor of [prince, rapunzel, horse]) actor.reset();
    for (const person of [prince, rapunzel]) scene.add(person.object);
    tears.clear();
  }
  const film = createFoundFilm({ at: value => { filmAt = value; }, start() {
    rewind();
    princeYaw = WALK_YAW;
    rapunzelYaw = SING_YAW;
    horseYaw = horsePath.progress(0).yaw;
    trot = L.horse.start;
    update(0);
  } });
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
    ...closeUps.target(FOUND_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.found,
    tapTargets: [
      { ...rapunzel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prince, horse,
      prop('rapunzel-cottage', set.cottage, 1.8, 1.4, door, 'gate'),
      prop('sheep', set.sheep[0].one, .6, .6, baa, 'baa'),
      prop('ducks', set.ducks, .6, .1, quack, 'quack'),
      prop('wild-flowers', set.flowers, .7, .3, sway, 'leaves'),
    ].map(toTapTarget),
  }), { watch: film });
}
