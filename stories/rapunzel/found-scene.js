import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { addPrinceHat, createPerson } from './characters.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { createValley, VALLEY, valleyGround } from './valley.js';

// Scene 8: a faraway valley at golden sunrise. The prince walks slowly with a stick,
// his eyes shut, and stops: he hears the song. Rapunzel (her hair now short) runs out
// of her little cottage and hugs him (both faces). Two happy tears fall from her eyes
// on to his; they sparkle, he opens his eyes and sees her, and his stick drops. His
// horse trots up, they climb into the saddle together and ride off toward home. The
// camera turns in place from one fixed point.
export const FOUND_STEPS = Object.freeze({
  walk: [.2, 3.6], hear: [3.7, 5], run: [4.6, 6.2], hug: [6.2, 10.4], tears: [7.1, 8.3], see: 8.5, horse: [8.8, 10.4],
  mount: [10.4, 11.3], ride: [11.4, 12.8], settle: 13,
});
const S = FOUND_STEPS;
export const FOUND_LAYOUT = Object.freeze({
  prince: { start: [4.2, 0, 1.7], met: [.27, 0, .2] },
  rapunzel: { door: [-3.7, 0, -1.9], met: [-.27, 0, .2] },
  horse: { start: [7.2, 0, -3.2], met: [2.3, 0, -.7], home: [-.45, 0, .55] },
});
const L = FOUND_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const WALK_YAW = yawTo(L.prince.start, L.prince.met);
const RUN_YAW = yawTo(L.rapunzel.door, L.rapunzel.met);
/** They face each other where they meet. */
export const MEET_YAW = Object.freeze({ prince: -Math.PI / 2, rapunzel: Math.PI / 2 });
/** The horse's heading as they ride off together. */
export const RIDE_YAW = yawTo(L.horse.met, L.horse.home);
const walkPath = createPathMover([L.prince.start, [2.2, 0, .9], L.prince.met]);
const runPath = createPathMover([L.rapunzel.door, [-2, 0, -.6], L.rapunzel.met]);
const horsePath = createPathMover([L.horse.start, [4.6, 0, -1.8], L.horse.met]);
const ridePath = createPathMover([L.horse.met, L.horse.home]);
// Where each rider sits in the saddle (hips on the seat): the prince in front,
// Rapunzel behind him.
const SEATS = Object.freeze({ prince: [0, .06, .02], rapunzel: [0, .08, -.4] });

export const FOUND_POSE = {
  position: [-1.5, 1.9, 4.2], target: [.1, 1.55, 0],
  framing: { verticalFov: 58, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
export const FOUND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The prince walks slowly toward us with his stick, his eyes shut.
    { t: 0, look: [4.2, 1.45, 1.7], angle: -1.35, distance: 2.6, height: .15 },
    { t: 2.6, look: [2, 1.45, .85], angle: -1.2, distance: 2.4, height: .1 },
    // He stops and listens: the song!
    { t: 4.1, look: [.5, 1.6, .25], angle: -1.1, distance: 2, height: .05 },
    // Rapunzel runs out of her cottage.
    { t: 5.4, look: [-2, 1.35, -.6], angle: .4, distance: 3.4, height: .15 },
    // She hugs him: her face over his shoulder.
    { t: 6.8, look: [0, 1.5, .2], angle: .6, distance: 2, height: .1 },
    // Two tears fall from her eyes to his: both faces, close.
    { t: 7.8, look: [0, 1.6, .2], angle: .3, distance: 1.35, height: .05 },
    // He opens his eyes and sees her.
    { t: 9, look: [.15, 1.65, .2], angle: -.55, distance: 1.45, height: .05 },
    // His horse trots up; they climb into the saddle.
    { t: 10.5, look: [1.1, 1.4, -.1], angle: .35, distance: 3.6, height: .3 },
    // They ride off together.
    { t: 12, look: [.4, 1.9, 0], angle: -.25, distance: 3.6, height: .15 },
  ],
});
// Rapunzel's story tap: close by the two of them in the saddle while her tears sparkle.
export const TEARS_REPLAY = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [-.45, 2.3, .55], angle: -.7, distance: 2, height: .05 },
    { t: 3.3, look: [-.45, 2.3, .55], angle: -.4, distance: 2, height: .05 },
  ],
});
export const foundGround = valleyGround;

export function createFoundScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'found'),
    renderScene: scene, ...FOUND_POSE, intro: FOUND_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box } = kit;
  setupSceneLighting(THREE, scene, {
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
  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.door[0], L.rapunzel.door[2], RUN_YAW, sound, { tapSound: 'sing' });
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.start[0], L.prince.start[2], WALK_YAW, sound, { hat: false });
  addPrinceHat(THREE, kit, prince.head);
  const stick = addGroup(THREE, prince.grip, 'Walking stick');
  mesh(box, matte(0x7a5a3a), 0, -.45, 0, .045, 1, .045, stick);
  const horse = createHorse(THREE, scene, kit, L.horse.start[0], L.horse.start[2], yawTo(L.horse.start, L.horse.met), sound);
  // The dropped stick in the grass, two happy tears, and the sparkle when he sees.
  const dropped = addGroup(THREE, scene, 'Dropped stick', L.prince.met[0] + .3, .03, L.prince.met[2] + .45, .6);
  mesh(box, matte(0x7a5a3a), 0, 0, 0, 1, .045, .045, dropped);
  const tearGlow = new THREE.MeshBasicMaterial({ color: 0xc8ecff });
  const drops = [0, 1].map(i => {
    const drop = addGroup(THREE, scene, 'Happy tear');
    mesh(new THREE.SphereGeometry(.028, 8, 6), tearGlow, 0, 0, 0, 1, 1.4, 1, drop);
    mesh(new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false }), 0, 0, 0, 1, 1, 1, drop);
    return drop;
  });
  const tears = createSparkles(THREE, scene, { count: 24, name: 'Happy tears' });
  const herEyes = new THREE.Vector3(), seat = new THREE.Vector3();
  // Seat each rider by the hips (as scene 3 does), measured standing on the grass.
  scene.updateMatrixWorld(true);
  const hipsOf = person => person.rig.joints.get('hips').getWorldPosition(new THREE.Vector3()).y - person.object.position.y;
  const seats = {
    prince: [SEATS.prince[0], SEATS.prince[1] - hipsOf(prince), SEATS.prince[2]],
    rapunzel: [SEATS.rapunzel[0], SEATS.rapunzel[1] - hipsOf(rapunzel), SEATS.rapunzel[2]],
  };
  const eyes = new THREE.Vector3(), sideAxis = new THREE.Vector3();
  const gripTurn = new THREE.Quaternion(), tipTurn = new THREE.Quaternion();

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !rapunzel.busy && !prince.busy });
  const tearsAgain = createActionClock(TEARS_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: TEARS_REPLAY,
    ready: () => clock.settled && !tearsAgain.active,
    playing: () => tearsAgain.active,
    start() { tearsAgain.start(); sound('tears'); },
    react() { rapunzel.onTap(); },
  });
  const door = createActionClock(2.4), baa = createActionClock(2.2), quack = createActionClock(2.2), sway = createActionClock(2.2);
  let princeYaw = WALK_YAW, rapunzelYaw = RUN_YAW, horseYaw = yawTo(L.horse.start, L.horse.met);
  let idle = 0, drip = 0, paddle = 0, bob = 0, nod = 0;

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = tearsAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(S.hear[0])) sound('sing');
      if (clock.passed(S.run[0])) sound('gasp');
      if (clock.passed(S.tears[0])) sound('tears');
      if (clock.passed(S.see)) sound('joy');
      if (clock.passed(S.horse[0])) sound('hooves');
    }
    // The horse trots up, waits, and carries them off together.
    let h, hFacing;
    if (settled || t >= S.ride[1]) { h = L.horse.home; hFacing = RIDE_YAW; }
    else if (t >= S.ride[0]) { const m = ridePath.progress(smooth(span(t, S.ride))); h = m.position; hFacing = RIDE_YAW; }
    else if (t >= S.horse[1]) { h = L.horse.met; hFacing = RIDE_YAW; }
    else if (t >= S.horse[0]) { const m = horsePath.progress(smooth(span(t, S.horse))); h = m.position; hFacing = m.yaw; }
    else { h = L.horse.start; hFacing = yawTo(L.horse.start, L.horse.met); }
    horseYaw = settled && reducedMotion() ? RIDE_YAW : turnToward(horseYaw, hFacing, dt, 2.4);
    horse.object.position.set(h[0], 0, h[2]);
    horse.object.rotation.y = horseYaw;
    horse.object.visible = settled || t >= S.horse[0] - .2;
    horse.pose(dt, { walk: settled ? 0 : Math.max(hold(t, [S.horse[0], S.horse[1] - .1], .3), .7 * hold(t, [S.ride[0], S.ride[1] - .1], .3)), graze: 0 });
    horse.object.updateMatrixWorld(true);

    // Climbing into the saddle: each rider rises from the grass to a seat, then rides.
    const mounting = settled ? 1 : smooth(span(t, S.mount));
    const seated = mounting >= 1;
    const place = (person, ground, seatAt, groundYaw) => {
      if (seated) {
        if (person.object.parent !== horse.saddle) horse.saddle.add(person.object);
        person.object.position.set(...seatAt);
        person.object.rotation.set(0, 0, 0);
        return;
      }
      if (person.object.parent !== scene) scene.add(person.object);
      if (mounting <= 0) { person.object.position.set(ground[0], 0, ground[2]); person.object.rotation.set(0, groundYaw, 0); return; }
      seat.set(...seatAt);
      horse.saddle.localToWorld(seat);
      const k = mounting;
      person.object.position.set(ground[0] + (seat.x - ground[0]) * k, seat.y * k + .35 * Math.sin(Math.PI * k), ground[2] + (seat.z - ground[2]) * k);
      person.object.rotation.set(0, groundYaw + Math.atan2(Math.sin(horseYaw - groundYaw), Math.cos(horseYaw - groundYaw)) * k, 0);
    };

    // The prince walks slowly in, eyes shut, feeling ahead with his stick, and stops.
    let p, facing;
    if (t >= S.walk[1] || settled) { p = L.prince.met; facing = MEET_YAW.prince; }
    else { const m = walkPath.progress(smooth(span(t, S.walk))); p = m.position; facing = m.yaw; }
    princeYaw = settled ? MEET_YAW.prince : turnToward(princeYaw, facing, dt, 2.4);
    place(prince, p, seats.prince, princeYaw);
    const seeing = settled || t >= S.see;
    const listening = settled ? 0 : hold(t, [S.hear[0], S.run[1]], .4);
    const hugging = settled ? 0 : hold(t, S.hug, .5);
    const riding = settled ? 1 : smooth(span(t, [S.mount[0] + .3, S.mount[1]]));
    prince.pose(dt, {
      walk: settled ? 0 : .5 * hold(t, [S.walk[0], S.walk[1] - .1], .3),
      hold: (seeing ? 0 : .7) * (1 - hugging), open: .5 * hugging, bow: .3 * hugging, lookUp: .25 * listening, look: settled ? 0 : .3 * listening * Math.sin(idle * 1.2),
      ride: riding, closed: !seeing, expression: seeing ? 'smile' : listening > .3 ? 'surprised' : 'sad',
    });
    stick.visible = !settled && t < S.hug[0] + .3;
    dropped.visible = settled || t >= S.hug[0] + .3;
    // The stick hangs straight down from his hand, tipped a little ahead of him.
    prince.object.updateMatrixWorld(true);
    prince.grip.getWorldQuaternion(gripTurn);
    stick.quaternion.copy(gripTurn.invert()).multiply(tipTurn.setFromAxisAngle(sideAxis.set(Math.cos(princeYaw), 0, -Math.sin(princeYaw)), .25));

    // Rapunzel runs from her cottage door and hugs him.
    let r;
    if (settled || t >= S.run[1]) { r = L.rapunzel.met; facing = MEET_YAW.rapunzel; }
    else if (t >= S.run[0]) { const m = runPath.progress(smooth(span(t, S.run))); r = m.position; facing = m.yaw; }
    else { r = L.rapunzel.door; facing = RUN_YAW; }
    rapunzelYaw = settled ? MEET_YAW.rapunzel : turnToward(rapunzelYaw, facing, dt, 3.2);
    place(rapunzel, r, seats.rapunzel, rapunzelYaw);
    rapunzel.object.visible = settled || t >= S.run[0] - .3;
    const crying = Math.max(settled ? 0 : hold(t, [S.tears[0] - .3, S.see], .4), again < 0 ? 0 : hold(again, [.6, 3.6], .5));
    rapunzel.pose(dt, {
      walk: settled ? 0 : 1.3 * hold(t, [S.run[0], S.run[1] - .15], .25),
      open: .5 * hugging, cheek: .4 * crying * (1 - hugging), lookUp: .15 * hugging, ride: riding,
      expression: 'smile', talking: !settled && hold(t, S.hear, .3) > .5,
    });

    // Two happy tears fall from her eyes on to his; when they land he can see.
    const fall = settled ? -1 : span(t, S.tears);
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
    if (clock.passed(S.see)) {
      prince.head.getWorldPosition(eyes);
      tears.emit({ x: eyes.x, y: eyes.y + .03, z: eyes.z }, { amount: 10, sphere: .3, size: .04, life: 1, tint: 0xfff2b0 });
    }
    tears.update(dt);
    set.clothes.forEach((cloth, i) => { cloth.rotation.z = .25 + .2 * Math.sin(idle * 2.4 + i * 1.3); });
    set.bees.rotation.y = idle * 1.8;
    set.bees.children.forEach((bee, i) => { bee.position.y = (i % 3) * .15 + .06 * Math.sin(idle * 9 + i); });
    set.flutter.rotation.y = -idle * .5;
    set.flutter.position.y = .12 * Math.sin(idle * 2.6);
    set.mist.position.x = .8 * Math.sin(idle * .15);
    set.sails.rotation.z = idle * .6;
    set.birds.position.x = -14 + ((idle * 1.2) % 28);
    set.birds.children.forEach((bird, i) => { bird.rotation.z = .25 * Math.sin(idle * 6 + i); });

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
    set.sheep.forEach(({ head, phase }) => { head.rotation.x = .5 * (1 - bK) * (.6 + .4 * Math.sin(idle * .6 + phase)) - .3 * bK; });
    const q = quack.update(dt), qK = q < 0 ? 0 : hold(q, [0, 1.7], .4);
    paddle += dt * (.2 + .5 * qK);
    set.ducks.rotation.y = paddle;
    bob += dt * 3;
    set.ducks.position.y = .03 + .03 * qK * Math.sin(bob);
    const f = sway.update(dt), fK = f < 0 ? 0 : hold(f, [0, 1.7], .4);
    nod += dt * 2;
    set.blooms.forEach((bloom, i) => bloom.scale.setScalar(1 + .8 * fK * Math.max(0, Math.sin(nod * 2 + i))));
    set.flowers.rotation.z = .02 * Math.sin(nod * .5);
  }

  function reset() {
    idle = 0;
    drip = 0;
    paddle = 0;
    bob = 0;
    nod = 0;
    princeYaw = WALK_YAW;
    rapunzelYaw = RUN_YAW;
    horseYaw = yawTo(L.horse.start, L.horse.met);
    for (const action of [clock, tearsAgain, storyTap, door, baa, quack, sway]) action.reset();
    for (const actor of [prince, rapunzel, horse]) actor.reset();
    for (const person of [prince, rapunzel]) scene.add(person.object);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...rapunzel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prince, horse,
      prop('rapunzel-cottage', set.cottage, 1.8, 1.4, door, 'gate'),
      prop('sheep', set.sheep[0].one, .6, .6, baa, 'baa'),
      prop('ducks', set.ducks, .6, .1, quack, 'quack'),
      prop('wild-flowers', set.flowers, .7, .3, sway, 'leaves'),
    ].map(toTapTarget),
  });
}
