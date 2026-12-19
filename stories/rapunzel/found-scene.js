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
import { createValley, valleyGround } from './valley.js';

// Scene 8: a faraway valley at golden sunrise. The prince walks slowly with a stick,
// his eyes shut, and stops: he hears the song. Rapunzel (her hair now short) runs out
// of her little cottage and hugs him. Her happy tears fall on his eyes; they sparkle,
// and he opens his eyes and sees her. They smile, and his horse comes trotting up. A
// close scene: the camera turns in place from one fixed point.
export const FOUND_STEPS = Object.freeze({
  walk: [.2, 3.6], hear: [3.7, 5], run: [4.6, 6.4], hug: [6.4, 11.6], tears: [7.4, 9], see: 9, horse: [9.2, 11.2], settle: 11.6,
});
const S = FOUND_STEPS;
export const FOUND_LAYOUT = Object.freeze({
  prince: { start: [4.2, 0, 1.7], met: [.36, 0, .2] },
  rapunzel: { door: [-3.7, 0, -1.9], met: [-.36, 0, .2] },
  horse: { start: [7.2, 0, -3.2], met: [2.3, 0, -.7] },
});
const L = FOUND_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const WALK_YAW = yawTo(L.prince.start, L.prince.met);
const RUN_YAW = yawTo(L.rapunzel.door, L.rapunzel.met);
/** They face each other where they meet. */
export const MEET_YAW = Object.freeze({ prince: -Math.PI / 2, rapunzel: Math.PI / 2 });
const walkPath = createPathMover([L.prince.start, [2.2, 0, .9], L.prince.met]);
const runPath = createPathMover([L.rapunzel.door, [-2, 0, -.6], L.rapunzel.met]);
const horsePath = createPathMover([L.horse.start, [4.6, 0, -1.8], L.horse.met]);

export const FOUND_POSE = {
  position: [0, 1.6, 4.4], target: [0, 1.3, 0],
  framing: { verticalFov: 58, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
export const FOUND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The prince walks slowly with his stick, his eyes shut.
    { t: 0, look: [4.2, 1.4, 1.7], angle: .5, distance: 2.8, height: .2 },
    { t: 2.6, look: [2, 1.45, .85], angle: -.6, distance: 2.4, height: .1 },
    // He stops and listens: the song!
    { t: 4.1, look: [.6, 1.6, .3], angle: -1.3, distance: 2, height: .05 },
    // Rapunzel runs out of her cottage.
    { t: 5.4, look: [-2, 1.35, -.6], angle: .4, distance: 3.4, height: .15 },
    // She hugs him: both of them.
    { t: 6.8, look: [0, 1.45, .2], angle: .05, distance: 2.3, height: .1 },
    // Her happy tears fall on his eyes; they sparkle and he opens them: both faces.
    { t: 8, look: [0, 1.6, .2], angle: .2, distance: 1.6, height: .05 },
    { t: 9.4, look: [.1, 1.6, .2], angle: -.3, distance: 1.6, height: .05 },
    // They smile, and his horse comes up.
    { t: 10.8, look: [.9, 1.3, .6], angle: .45, distance: 4, height: .35 },
  ],
});
// Rapunzel's story tap: close by the two of them while her tears sparkle again.
export const TEARS_REPLAY = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [0, 1.6, .2], angle: .15, distance: 1.7, height: .05 },
    { t: 3.3, look: [0, 1.6, .2], angle: -.2, distance: 1.7, height: .05 },
  ],
});
export const foundGround = valleyGround;

export function createFoundScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'found'),
    renderScene: scene, ...FOUND_POSE, intro: FOUND_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xf6d6a8, fog: [24, 80], fogColor: 0xf2d4ac,
    hemisphere: [0xffe8c4, 0x7a7050, 2],
    sun: { color: 0xffd49a, intensity: 1.7, position: [-8, 5, -10] },
  });
  const sound = createStorySound(audio);
  const set = createValley(THREE, scene, kit);

  // Rapunzel, her hair short now (no long braid), and the prince with a walking stick.
  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.door[0], L.rapunzel.door[2], RUN_YAW, sound, { tapSound: 'sing' });
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.start[0], L.prince.start[2], WALK_YAW, sound, { hat: false });
  addPrinceHat(THREE, kit, prince.head);
  const stick = addGroup(THREE, prince.grip, 'Walking stick');
  mesh(box, matte(0x7a5a3a), 0, -.45, 0, .045, 1, .045, stick);
  const horse = createHorse(THREE, scene, kit, L.horse.start[0], L.horse.start[2], yawTo(L.horse.start, L.horse.met), sound);
  const tears = createSparkles(THREE, scene, { count: 40, name: 'Happy tears' });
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
    // The prince walks slowly in, eyes shut, feeling ahead with his stick, and stops.
    let p, facing;
    if (settled || t >= S.walk[1]) { p = L.prince.met; facing = MEET_YAW.prince; }
    else { const m = walkPath.progress(smooth(span(t, S.walk))); p = m.position; facing = m.yaw; }
    princeYaw = settled ? MEET_YAW.prince : turnToward(princeYaw, facing, dt, 2.4);
    prince.object.position.set(p[0], 0, p[2]);
    prince.object.rotation.y = princeYaw;
    const seeing = settled || t >= S.see;
    const listening = settled ? 0 : hold(t, [S.hear[0], S.run[1]], .4);
    const hugging = settled ? 0 : hold(t, S.hug, .5);
    prince.pose(dt, {
      walk: settled ? 0 : .5 * hold(t, [S.walk[0], S.walk[1] - .1], .3),
      hold: (seeing ? .3 : .7) * (1 - hugging), open: .6 * hugging, lookUp: .25 * listening, look: settled ? 0 : .3 * listening * Math.sin(idle * 1.2),
      closed: !seeing, expression: seeing ? 'smile' : listening > .3 ? 'surprised' : 'sad',
    });
    stick.visible = hugging < .5;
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
    rapunzel.object.position.set(r[0], 0, r[2]);
    rapunzel.object.rotation.y = rapunzelYaw;
    rapunzel.object.visible = settled || t >= S.run[0] - .3;
    const crying = Math.max(settled ? 0 : hold(t, [S.tears[0] - .3, S.see], .4), again < 0 ? 0 : hold(again, [.6, 3.6], .5));
    rapunzel.pose(dt, {
      walk: settled ? 0 : 1.3 * hold(t, [S.run[0], S.run[1] - .15], .25),
      open: .6 * hugging, cheek: .5 * crying * (1 - hugging), lookUp: .12 * hugging,
      expression: 'smile', talking: !settled && hold(t, S.hear, .3) > .5,
    });

    // Her happy tears: sparkles that fall on to his eyes, then glint up.
    drip += dt;
    if (crying > .5 && drip > .18) {
      drip = 0;
      prince.head.getWorldPosition(eyes);
      tears.emit({ x: eyes.x, y: eyes.y + .05, z: eyes.z }, { amount: 3, spread: .2, speed: .25, size: .05, life: .9, tint: 0xd8f0ff });
    }
    if (clock.passed(S.see)) {
      prince.head.getWorldPosition(eyes);
      tears.emit({ x: eyes.x, y: eyes.y, z: eyes.z }, { amount: 18, sphere: .7, size: .06, life: 1.2, tint: 0xfff2b0 });
    }
    tears.update(dt);

    // His horse trots up to him.
    let h;
    if (settled || t >= S.horse[1]) { h = L.horse.met; facing = yawTo(L.horse.met, L.prince.met); }
    else if (t >= S.horse[0]) { const m = horsePath.progress(smooth(span(t, S.horse))); h = m.position; facing = m.yaw; }
    else { h = L.horse.start; facing = yawTo(L.horse.start, L.horse.met); }
    horseYaw = settled ? yawTo(L.horse.met, L.prince.met) : turnToward(horseYaw, facing, dt, 2);
    horse.object.position.set(h[0], 0, h[2]);
    horse.object.rotation.y = horseYaw;
    horse.object.visible = settled || t >= S.horse[0] - .2;
    horse.pose(dt, { walk: settled ? 0 : hold(t, [S.horse[0], S.horse[1] - .1], .3), graze: settled ? .2 + .1 * Math.sin(idle * .4) : 0 });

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
