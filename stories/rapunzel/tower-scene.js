import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPerson } from './characters.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { createBraid, createTowerClearing, TOWER, towerGround } from './tower.js';

// Scene 2: the tall tower in a pine clearing on a misty morning. The opening starts
// close on Rapunzel singing at the window (her first moment in the story), then Dame
// Gothel walks into the clearing with a basket and calls up, "Rapunzel, Rapunzel,
// let down your hair!" The golden braid tumbles from the window all the way to the
// ground, its ribboned tip leading the camera down (about 3 s), and the witch sets
// her basket down, takes hold and climbs. A wide scene: light camera keys round the
// tower, and the normal orbit, which ends close enough to see both faces' poses.
export const TOWER_STEPS = Object.freeze({
  sing: [0, 3.2], arrive: [1.2, 4.4], call: [4.2, 5.6], fall: [5.6, 8.4], walk: [8, 9.3], climb: [9.4, 11.6], settle: 12,
});
const S = TOWER_STEPS;
const T = TOWER;
const FLOOR = T.height + .43;
export const TOWER_LAYOUT = Object.freeze({
  rapunzel: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55 },
  gothel: { enter: [-4.4, 0, -.4], call: [2.2, 0, 3.8], braid: [.06, 0, 1.52] },
  basket: [.62, 0, 1.78],
  braidFoot: [T.x, 0, T.z + T.roomRadius + .18],
});
const L = TOWER_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const CALL_YAW = yawTo(L.gothel.call, L.braidFoot);
const CLIMB_YAW = yawTo(L.gothel.braid, L.braidFoot);
const arrival = createPathMover([L.gothel.enter, [-3, 0, 2.9], [-.4, 0, 4.4], L.gothel.call]);
const steps = createPathMover([L.gothel.call, [1, 0, 2.5], L.gothel.braid]);
// How high the witch has climbed when the opening ends (she stays there).
export const CLIMBED = 1.6;

export const TOWER_POSE = {
  position: [3.2, 2.6, 7.8], target: [0, 5.2, .8],
  framing: { verticalFov: 54, maxDistanceScale: 1.2 },
};
export const TOWER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Close on Rapunzel singing at the window, her braid coiled in her hands.
    { t: 0, look: [0, 9.35, .45], angle: .3, distance: 2.2, height: .1 },
    { t: 1.5, look: [0, 9.3, .45], angle: .05, distance: 2.5, height: .05 },
    // Down the tower to Dame Gothel walking into the clearing with her basket.
    { t: 3.1, look: [-1.6, 1.5, 3.8], angle: .45, distance: 3.6, height: .3 },
    // She stops and calls up: her face, from near the tower's foot.
    { t: 4.8, look: [2.2, 1.75, 3.8], angle: -1.95, distance: 2.3, height: -.1 },
    // Rapunzel lets the braid fall; the camera follows its tip down the tower...
    { t: 5.9, look: [0, 8.7, .9], angle: .6, distance: 3.2, height: .5 },
    { t: 7.1, look: [0, 4.6, 1.1], angle: .55, distance: 5.4, height: .4 },
    // ...and sees the whole tower with the braid reaching the ground.
    { t: 8.3, look: [0, 4.6, 1], angle: .45, distance: 8.6, height: -.6 },
    // She takes hold and climbs, looking up: her face from the side.
    { t: 9.9, look: [.1, 2.3, 1.6], angle: 1.85, distance: 2.6, height: .4 },
    { t: 11, look: [.1, 2.8, 1.6], angle: 1.7, distance: 3.2, height: .5 },
  ],
});
// Rapunzel's story tap: up at the window while she sings and the braid swings.
export const SING_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [0, 9.3, .45], angle: .3, distance: 2.8, height: .1 },
    { t: 3.6, look: [0, 9.3, .45], angle: .2, distance: 2.8, height: .1 },
  ],
});
export const towerSceneGround = towerGround;

export function createTowerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'tower'),
    renderScene: scene, ...TOWER_POSE, intro: TOWER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xeef0e2, fog: [20, 66], fogColor: 0xe9ecdf,
    hemisphere: [0xfaf6e8, 0x7a8f6c, 1.85],
    sun: { color: 0xffe2a8, intensity: 2.2, position: [10, 7, 8] },
  });
  // A clear morning sky over the mist, and the low sun in the east.
  addSkyDome(THREE, scene, { top: 0x8fbfe6, horizon: 0xf8ecd0, below: 0xe9ecdf,
    sun: { direction: [1, .3, .55], color: 0xfffbe6, glow: 0xffe6a0, size: 4 } });
  // Soft beams of morning light slanting through the mist.
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: .13, depthWrite: false, fog: false });
  for (const [x, z, yaw] of [[7.5, 4.5, .9], [9, -1.5, 1.1], [5.5, 8.5, .7], [-2, 9.5, .5]]) {
    const beam = new THREE.Mesh(kit.box, beamMat);
    beam.name = 'Sunbeam';
    beam.scale.set(1.1, 14, .05);
    beam.position.set(x, 6, z);
    beam.rotation.set(0, yaw, .55);
    scene.add(beam);
  }
  const sound = createStorySound(audio);
  const set = createTowerClearing(THREE, scene, kit);

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.x, L.rapunzel.z, 0, sound, { tapSound: 'sing' });
  rapunzel.object.position.y = L.rapunzel.y;
  const sillLocal = [0, T.sill + .03 - L.rapunzel.y, T.z + T.roomRadius + .2 - L.rapunzel.z];
  const braid = createBraid(THREE, kit, rapunzel.object, { from: [.1, 1.45, .08], sill: sillLocal, ground: -L.rapunzel.y });
  // The coil of hair she holds before she lets it down.
  const coil = addGroup(THREE, rapunzel.grip, 'Braid coil', 0, -.05, .05);
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(.1 + i * .03, .035, 5, 10), matte(i % 2 ? 0xf3cf6e : 0xe8b84f), 0, i * .03, 0, 1, 1, 1, coil).rotation.x = Math.PI / 2;
  const startArrive = arrival.progress(0);
  const gothel = createPerson(THREE, scene, kit, 'gothel', L.gothel.enter[0], L.gothel.enter[2], startArrive.yaw, sound, { tapSound: 'wag' });
  // Her basket of bread and apples for Rapunzel: carried in, then set down by the braid.
  const buildBasket = (parent, name, x, y, z) => {
    const group = addGroup(THREE, parent, name, x, y, z);
    mesh(new THREE.CylinderGeometry(.16, .12, .14, 8, 1, true), matte(0xb08850), 0, 0, 0, 1, 1, 1, group);
    mesh(new THREE.TorusGeometry(.13, .015, 4, 10, Math.PI), matte(0x8a6a40), 0, .06, 0, 1, 1, 1, group);
    for (let i = 0; i < 3; i++) mesh(round, matte(i ? 0xd84a3c : 0xd8a860), Math.cos(i * 2.1) * .06, .07, Math.sin(i * 2.1) * .06, .05, .05, .05, group);
    return group;
  };
  const basket = buildBasket(gothel.grip, 'Basket in hand', 0, -.1, 0);
  const basketDown = buildBasket(scene, 'Basket by the braid', L.basket[0], .07, L.basket[2]);
  // Notes float up from the window while she sings.
  const notes = [0, 1, 2].map(i => {
    const note = addGroup(THREE, scene, 'Song note', 0, 0, 0);
    const ink = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe0559a : 0x7a5ae0 });
    mesh(round, ink, 0, 0, 0, .11, .09, .07, note);
    mesh(kit.box, ink, .09, .2, 0, .025, .4, .025, note);
    mesh(kit.box, ink, .15, .37, 0, .12, .04, .025, note).rotation.z = -.5;
    return note;
  });
  const birds = [0, 1].map(i => {
    const bird = addGroup(THREE, scene, 'Window sparrow');
    mesh(round, matte(0x9a6a44), 0, 0, 0, .09, .08, .14, bird);
    mesh(round, matte(0xe8d6b4), 0, -.02, .05, .06, .05, .07, bird);
    mesh(round, matte(0x8a5a3a), 0, .07, .12, .06, .06, .06, bird);
    mesh(kit.facet, matte(0xe0a43c), 0, .07, .19, .02, .02, .04, bird);
    mesh(kit.box, matte(0x6a4a30), 0, .02, -.17, .08, .02, .12, bird);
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
  let heading = startArrive.yaw, idle = 0, flap = 0, swing = 0;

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
    const singing = Math.max(settled ? 0 : hold(t, [S.sing[0], S.call[0]], .5), again < 0 ? 0 : hold(again, [.8, 4.2], .6));
    const swayK = (settled ? .5 : hold(t, [S.fall[1] - .4, S.settle + 2], .8) * .5) + (again < 0 ? 0 : hold(again, [.6, 4.4], .7));
    braid.sway(.05 * swayK * Math.sin(swing), .03 * swayK * Math.cos(swing * .7));
    rapunzel.pose(dt, {
      hold: coil.visible ? .9 : 0, bow: .45 * hold(t, [S.fall[0] - .3, S.fall[1] - .5], .5) * (settled ? 0 : 1),
      look: .25 * singing * Math.sin(idle * .9), lookUp: .2 * singing - .35 * (settled || t > S.call[0] ? 1 : 0) * (1 - singing),
      wave: settled ? .5 * (again < 0 ? 0 : hold(again, [.9, 4], .8)) : 0,
      talking: singing > .4 || (t > S.call[1] - .4 && t < S.call[1] + .5 && !settled), expression: 'smile',
    });
    notes.forEach((note, i) => {
      const k = ((idle * .45 + i / 3) % 1);
      note.visible = singing > .2;
      note.position.set((i % 2 ? -1 : 1) * (.85 + .35 * Math.sin(k * 5 + i)), T.sill + 1 + 1.5 * k, T.z + T.roomRadius + .6);
      note.scale.setScalar(.35 + .45 * singing * Math.sin(Math.PI * k));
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
    else if (t < S.arrive[1]) { const p = arrival.progress(smooth(span(t, S.arrive))); spot = p.position; facing = t > S.arrive[1] - .4 ? CALL_YAW : p.yaw; }
    else { spot = L.gothel.call; facing = CALL_YAW; }
    const carrying = !settled && t < S.walk[1] - .2;
    basket.visible = carrying;
    basketDown.visible = !carrying;
    heading = settled ? CLIMB_YAW : turnToward(heading, facing, dt, 3);
    const up = settled ? CLIMBED : CLIMBED * smooth(span(t, S.climb));
    gothel.object.position.set(spot[0], up, spot[2]);
    gothel.object.rotation.y = heading;
    const calling = settled ? 0 : hold(t, S.call, .5);
    const climbing = settled ? 1 : hold(t, [S.climb[0] - .3, S.settle + 5], .4);
    gothel.pose(dt, {
      walk: settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25) + hold(t, [S.arrive[0], S.arrive[1] - .1], .3),
      hold: carrying ? .45 * (1 - calling) : 0,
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
    heading = startArrive.yaw;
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
    update, reset, music: MUSIC.tower,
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
