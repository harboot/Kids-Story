import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createPerson } from './characters.js';
import { metadata } from './metadata.js';
import { createBraid, createTowerClearing, TOWER, towerGround } from './tower.js';

// Scene 2: the tall tower in a foggy pine clearing, in the morning. The camera looks up
// the tower to Rapunzel singing at the window. Dame Gothel calls up, "Rapunzel,
// Rapunzel, let down your hair!", the golden braid tumbles from the window all the way
// to the ground (about 3 s), and the witch takes hold of it and starts to climb.
// A wide scene: light camera keys round the tower, and the normal orbit.
export const TOWER_STEPS = Object.freeze({ sing: [0, 2.6], call: [2.6, 4.4], fall: [4.3, 7.1], walk: [6.9, 7.9], climb: [8.1, 10.8], settle: 11.2 });
const S = TOWER_STEPS;
const T = TOWER;
const FLOOR = T.height + .43;
export const TOWER_LAYOUT = Object.freeze({
  rapunzel: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55 },
  gothel: { call: [1.25, 0, 2.1], braid: [.06, 0, 1.52] },
  braidFoot: [T.x, 0, T.z + T.roomRadius + .18],
});
const L = TOWER_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const CALL_YAW = yawTo(L.gothel.call, L.braidFoot);
const CLIMB_YAW = yawTo(L.gothel.braid, L.braidFoot);
const steps = createPathMover([L.gothel.call, [.9, 0, 1.85], L.gothel.braid]);
// How high the witch has climbed when the opening ends (she stays there).
export const CLIMBED = 1.05;

export const TOWER_POSE = {
  position: [0, 4.6, 12.5], target: [0, 3.6, 0],
  framing: { verticalFov: 54, maxDistanceScale: 1.2 },
};
export const TOWER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // From the foot of the tower, the camera looks up to Rapunzel singing at the window.
    { t: 0, look: [0, 2.4, 1.2], angle: .15, distance: 6.5, height: -.3 },
    { t: 2, look: [0, 8.7, .6], angle: .2, distance: 7, height: -3.6 },
    // Dame Gothel calls up: her face.
    { t: 3.4, look: [1.25, 1.75, 2.1], angle: -1.6, distance: 2.7, height: .25 },
    // The golden braid tumbles down the tower to the ground.
    { t: 4.9, look: [0, 5.4, 1.1], angle: .55, distance: 7.6, height: -2.6 },
    { t: 6.9, look: [0, 3.3, 1.2], angle: .42, distance: 6.6, height: -.5 },
    // She takes hold of the braid and starts to climb.
    { t: 8.7, look: [.3, 2.4, 1.4], angle: .95, distance: 3.4, height: .35 },
    { t: 10.1, look: [.3, 2.8, 1.4], angle: .8, distance: 3.8, height: .5 },
  ],
});
// Rapunzel's story tap: up at the window while she sings and the braid swings.
export const SING_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [0, 9, .5], angle: .3, distance: 4.6, height: -.5 },
    { t: 3.6, look: [0, 9, .5], angle: .25, distance: 4.6, height: -.5 },
  ],
});
export const towerSceneGround = towerGround;

export function createTowerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'tower'),
    renderScene: scene, ...TOWER_POSE, intro: TOWER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xd9e4e0, fog: [16, 56], fogColor: 0xdce6e2,
    hemisphere: [0xf4f6ee, 0x7f8f74, 2],
    sun: { color: 0xfff1d4, intensity: 1.7, position: [6, 12, 9] },
  });
  const sound = createStorySound(audio);
  const set = createTowerClearing(THREE, scene, kit);

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.x, L.rapunzel.z, 0, sound, { tapSound: 'sing' });
  rapunzel.object.position.y = L.rapunzel.y;
  const sillLocal = [0, T.sill + .03 - L.rapunzel.y, T.z + T.roomRadius + .2 - L.rapunzel.z];
  const braid = createBraid(THREE, kit, rapunzel.object, { from: [.1, 1.45, .08], sill: sillLocal, ground: -L.rapunzel.y });
  // The coil of hair she holds before she lets it down.
  const coil = addGroup(THREE, rapunzel.grip, 'Braid coil', 0, -.05, .05);
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(.1 + i * .03, .035, 5, 10), matte(i % 2 ? 0xf3cf6e : 0xe8b84f), 0, i * .03, 0, 1, 1, 1, coil).rotation.x = Math.PI / 2;
  const gothel = createPerson(THREE, scene, kit, 'gothel', L.gothel.call[0], L.gothel.call[2], CALL_YAW, sound, { tapSound: 'wag' });
  // Notes float up from the window while she sings.
  const notes = [0, 1, 2].map(i => {
    const note = addGroup(THREE, scene, 'Song note', 0, 0, 0);
    mesh(round, matte(0x5a4a8a), 0, 0, 0, .07, .06, .05, note);
    mesh(kit.box, matte(0x5a4a8a), .06, .13, 0, .015, .26, .015, note);
    return note;
  });
  const birds = [0, 1].map(i => {
    const bird = addGroup(THREE, scene, 'Window sparrow');
    mesh(round, matte(0x9a6a44), 0, 0, 0, .09, .08, .14, bird);
    mesh(round, matte(0xe8d6b4), 0, -.02, .05, .06, .05, .07, bird);
    const wing = addGroup(THREE, bird, 'Sparrow wing');
    mesh(kit.box, matte(0x7a5434), 0, 0, 0, .3, .02, .1, wing);
    return { bird, wing, phase: i * Math.PI };
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !gothel.busy });
  const singAgain = createActionClock(SING_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: SING_REPLAY,
    ready: () => clock.settled && !singAgain.active,
    playing: () => singAgain.active,
    start() { singAgain.start(); sound('sing'); },
    react() { rapunzel.onTap(); },
  });
  const chirp = createActionClock(2.2), nibble = createActionClock(2.3), bounce = createActionClock(2.2), wave = createActionClock(2.4);
  let heading = CALL_YAW, idle = 0, flap = 0, swing = 0;

  function update(dt) {
    idle += dt;
    flap += dt * 14;
    swing += dt * 1.3;
    const t = clock.update(dt), again = singAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(.4)) sound('sing');
      if (clock.passed(S.call[0])) sound('call');
      if (clock.passed(S.fall[0])) sound('braid');
      if (clock.passed(S.climb[0])) sound('climb');
    }
    // Rapunzel sings at the window with her coil of hair, then lets the braid down.
    const falling = settled ? 1 : smooth(span(t, S.fall));
    braid.setLength(braid.length * falling);
    coil.visible = falling < .05;
    const singing = Math.max(settled ? 0 : hold(t, S.sing, .5), again < 0 ? 0 : hold(again, [.8, 4.2], .6));
    const swayK = (settled ? .5 : hold(t, [S.fall[1] - .4, S.settle + 2], .8) * .5) + (again < 0 ? 0 : hold(again, [.6, 4.4], .7));
    braid.sway(.05 * swayK * Math.sin(swing), .03 * swayK * Math.cos(swing * .7));
    rapunzel.pose(dt, {
      hold: coil.visible ? .9 : 0, bow: .35 * hold(t, [S.fall[0] - .3, S.fall[1] - .5], .5) * (settled ? 0 : 1),
      look: .25 * singing * Math.sin(idle * .9), lookUp: .2 * singing - .35 * (settled || t > S.call[0] ? 1 : 0) * (1 - singing),
      wave: settled ? .5 * (again < 0 ? 0 : hold(again, [.9, 4], .8)) : 0,
      talking: singing > .4 || (t > S.call[1] - .4 && t < S.call[1] + .5 && !settled), expression: 'smile',
    });
    notes.forEach((note, i) => {
      const k = ((idle * .45 + i / 3) % 1);
      note.visible = singing > .2;
      note.position.set(.4 + .5 * Math.sin(k * 5 + i), T.sill + 1.4 + 1.6 * k, T.z + T.roomRadius + .5);
      note.scale.setScalar(.6 + .8 * singing * Math.sin(Math.PI * k));
    });
    birds.forEach(({ bird, wing, phase }) => {
      const a = idle * .7 + phase;
      bird.position.set(Math.cos(a) * 1.4, T.sill + 1.2 + .3 * Math.sin(a * 2), T.z + T.roomRadius + .9 + Math.sin(a) * .7);
      bird.rotation.y = -a;
      wing.rotation.z = .5 * Math.sin(flap + phase);
    });

    // Dame Gothel calls up, walks to the braid, takes hold and climbs.
    let spot, facing;
    if (settled || t >= S.walk[1]) { spot = L.gothel.braid; facing = CLIMB_YAW; }
    else if (t >= S.walk[0]) { const p = steps.progress(smooth(span(t, S.walk))); spot = p.position; facing = p.yaw; }
    else { spot = L.gothel.call; facing = CALL_YAW; }
    heading = settled ? CLIMB_YAW : turnToward(heading, facing, dt, 3);
    const up = settled ? CLIMBED : CLIMBED * smooth(span(t, S.climb));
    gothel.object.position.set(spot[0], up, spot[2]);
    gothel.object.rotation.y = heading;
    const calling = settled ? 0 : hold(t, S.call, .5);
    const climbing = settled ? 1 : hold(t, [S.climb[0] - .3, S.settle + 5], .4);
    gothel.pose(dt, {
      walk: settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25),
      lookUp: Math.max(calling, .6 * climbing, settled ? 0 : hold(t, [S.call[1], S.walk[0]], .5)), open: .45 * calling,
      climb: climbing * (.9 + .1 * Math.sin(idle * 1.6)),
      talking: calling > .5, expression: calling > .3 ? undefined : 'smile',
    });

    // Props: chicks, the squirrel, the mushrooms and the tower's flag.
    const c = chirp.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.7], .4);
    set.chicks.forEach((chick, i) => { chick.position.y = .05 + .12 * cK * Math.max(0, Math.sin(c * 7 + i)); });
    const n = nibble.update(dt), nK = n < 0 ? 0 : hold(n, [0, 1.8], .45);
    set.squirrelBody.position.y = .1 * nK;
    set.squirrelBody.rotation.x = -.25 * nK;
    set.squirrelTail.rotation.x = -.4 * nK + .08 * Math.sin(idle * 2);
    const b = bounce.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.7], .4);
    set.caps.forEach((cap, i) => { cap.position.y = .15 * bK * Math.max(0, Math.sin(b * 6 - i)); cap.scale.setScalar(1 + .2 * bK); });
    const w = wave.update(dt), wK = w < 0 ? 0 : hold(w, [0, 1.9], .45);
    set.flag.rotation.y = .3 * Math.sin(idle * 1.5) + .6 * wK * Math.sin(w * 5);
  }

  function reset() {
    idle = 0;
    flap = 0;
    swing = 0;
    heading = CALL_YAW;
    for (const action of [clock, singAgain, storyTap, chirp, nibble, bounce, wave]) action.reset();
    rapunzel.reset();
    gothel.reset();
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
      gothel,
      prop('bird-nest', set.nestTree, .8, 3.5, chirp, 'chirp'),
      prop('squirrel', set.stump, .7, .7, nibble, 'nibble'),
      prop('mushroom-ring', set.ring, 1.1, .2, bounce, 'boing'),
      prop('stone-tower', set.tower, 2.2, 5, wave, 'bell'),
    ].map(toTapTarget),
  });
}
