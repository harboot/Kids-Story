import { createCloseUps } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createSingingFilm, SINGING_FILM as F } from './singing-harp-watch.js';
import { createPerson } from './characters.js';
import { reactiveProp } from './farm-activities.js';
import { createKitchenSet, kitchenCaster, KITCHEN_LAYOUT } from './giant-kitchen-set.js';
import { KITCHEN_JACK_HOME, KITCHEN_POSE, kitchenGround } from './giant-kitchen-scene.js';
import { createKitchenTreasures } from './kitchen-treasures.js';
import { createSingingGags, SINGING_CLOSE_UPS } from './escape-gags.js';
import { metadata } from './metadata.js';
import { unnameClothes } from './wardrobe.js';

const L = KITCHEN_LAYOUT;
const catchSpot = [1.01, .66, .71], leapFrom = [1.01, 0, 1.9], landing = [1.95, 0, 1.6];
// At rest he is on his way out, with the hen in his arms.
const exitSpot = { x: 3.29, z: 1.74, yaw: .7 }, atDoor = [7.35, 0, -1.2];
const creeps = createPathMover([[KITCHEN_JACK_HOME.x, 0, KITCHEN_JACK_HOME.z], [-5.4, 0, 2.85], [-4.4, 0, 3.45], [-2.4, 0, 3.35], [-.4, 0, 2.6], leapFrom]);
const runs = createPathMover([landing, [3.4, 0, 1.15], [5.4, 0, .4], [6.6, 0, -.6], atDoor]);
export const SINGING_POSE = KITCHEN_POSE;
// What happens when, in the film's own seconds (singing-harp-watch.js).
export const SINGING_STEPS = Object.freeze({
  peep: [F.asleep + 2, F.creep - .4], creep: [F.creep + .2, F.slip - 1], stroll: [F.edge + .3, F.slip + .2],
  slip: [F.slip + .5, F.catch + .5], leap: [F.catch + .15, F.catch + 1.2], drop: [F.catch + .5, F.catch + 1.35],
  bump: [F.bump + 1.2, F.bump + 2.6], song: [F.sing - 2.9, F.still - 1], wake: [F.wake + .5, F.wake + 2],
  down: [F.run + .25, F.run + 1.05], run: [F.run + 1, F.door + 1], settle: F.end,
});
const S = SINGING_STEPS;

export const SINGING_LOOK = {
  duration: 6.3, absolute: true, fromPose: true,
  keys: [
    { t: 2.3, look: [1.48, 3, -.18], angle: .29, distance: 5.16, height: .26 },
    { t: 4.08, look: [.54, 3.26, -2.27], angle: .29, distance: 7.51, height: .45 },
  ],
};

export function singingGround(x, z) {
  if (Math.abs(x - catchSpot[0]) < .55 && Math.abs(z - catchSpot[2]) < .43) return catchSpot[1];
  return kitchenGround(x, z);
}

export function createEscapeDoor(THREE, scene, kit, sound, { x = 9.21, y = 0, z = -1.75, yaw = -Math.PI / 2, beyond = 'sky' } = {}) {
  const root = addGroup(THREE, scene, 'Kitchen escape door', x, y, z, yaw), { box, round } = kit, IRON = 0x54555f;
  const outline = (w, h) => new THREE.Shape().moveTo(-w, 0).lineTo(w, 0).lineTo(w, h * .72).quadraticCurveTo(w, h * .985, 0, h).quadraticCurveTo(-w, h * .985, -w, h * .72).closePath();
  // A frame of stones round the opening, and what shows behind it.
  const frame = createPainter(THREE);
  frame.add(new THREE.ShapeGeometry(outline(.97, 3.43), 10), beyond === 'sky' ? (_x, h) => new THREE.Color(0xfdf3dc).lerp(new THREE.Color(0x86c5ee), Math.max(0, Math.min(1, h / 2.6))).getHex() : 0x4a3a3c, { at: [0, 0, .012] });
  if (beyond === 'sky') for (const [cx, cy, r] of [[-.4, .5, .36], [.1, .35, .45], [.55, .55, .34], [.3, 2.1, .2], [.05, 2.05, .16]]) frame.add(round, 0xffffff, { at: [cx, cy, .016], scale: [r, r * .6, .006] });
  const stone = (sx, sy, turn, k) => frame.add(box, pickTone([0x9a8f97, 0xaaa0a2, 0xb7aca6], hash2(k, 8)), { at: [sx, sy, .06], turn: [0, 0, turn], scale: [.26, .4, .2 + .04 * hash2(k, 3)] });
  for (let k = 0; k < 6; k++) for (const side of [-1, 1]) stone(side * 1.09, .21 + k * .42, 0, k * side);
  for (let k = 0; k < 7; k++) { const a = Math.PI * (k + .5) / 7; stone(Math.cos(a) * 1.07, 2.52 + Math.sin(a) * 1.02, a, k + 20); }
  frame.add(box, 0xb7aca6, { at: [0, .03, .16], scale: [2.3, .07, .34] }).mesh('Door frame', root, { flatShading: true });
  // The leaf turns on its hinge.
  const leaf = addGroup(THREE, root, 'Kitchen door leaf', -.94, 0, .09), wood = createPainter(THREE);
  for (let k = -3; k <= 3; k++) { const px = k * .267, top = 3.38 - .9 * (px / .97) ** 2 * .9; wood.add(box, pickTone([0x8a6148, 0x9a6f50, 0x7c553f], hash2(k, 5)), { at: [.94 + px, top / 2, 0], scale: [.255, top, .07] }); }
  for (const h of [.49, 2.03]) { wood.add(box, IRON, { at: [.9, h, .045], scale: [1.72, .1, .03] }); for (let k = 0; k < 6; k++) wood.add(round, 0x8b8c96, { at: [.14 + k * .3, h, .065], scale: [.035, .035, .02] }); wood.add(round, IRON, { at: [1.76, h, .045], scale: [.09, .1, .02] }); }
  wood.mesh('Door planks', leaf, { flatShading: true });
  const latch = addGroup(THREE, leaf, 'Kitchen door latch', 1.56, 1.36, .07);
  createPainter(THREE).add(box, IRON, { at: [-.14, 0, 0], scale: [.35, .07, .05] }).add(new THREE.TorusGeometry(.09, .02, 6, 14), 0xe0aa6c, { at: [.02, -.08, .03] }).mesh('Latch', latch, { flatShading: true });
  const tap = reactiveProp('escape-door', root, createHitBox(THREE, root, { radius: .88, y: 1.46 }),
    () => sound('kitchenLatch'), (weight, t) => { latch.rotation.z = .3 * weight * Math.sin(t * 11); leaf.rotation.y = -.55 * weight; },
    () => { latch.rotation.z = leaf.rotation.y = 0; });
  /** Holds the door open by `amount` 0..1 (in a film). */
  return { ...tap, open(amount) { leaf.rotation.y = -1.45 * amount; } };
}

export function createSingingHarpScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[5], ...SINGING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xe4cbb5, fog: [26, 70], fogColor: 0xe9d4c4,
    hemisphere: [0xffe9cb, 0xa794a0, 1.73],
    sun: { color: 0xffdeb7, intensity: 1.95, position: [-6, 10, 7] },
  });
  const sound = createStorySound(audio);
  const room = createKitchenSet(THREE, scene, kit);
  const treasures = createKitchenTreasures(THREE, scene, kit, sound, L);
  const jack = createPerson({ THREE, scene, kit, sound }, 'jack', exitSpot);
  const giant = createPerson({ THREE, scene, kit, sound }, 'giant', { ...L.chair, yaw: 0 });
  giant.object.scale.setScalar(2.65);
  const [, eggTap, harpTap] = treasures.props;
  const door = createEscapeDoor(THREE, scene, kit, sound);
  const stool = addGroup(THREE, scene, 'Jack’s kitchen step', catchSpot[0], 0, catchSpot[2]);
  const step = createPainter(THREE);
  for (let k = -1; k <= 1; k++) step.add(kit.box, pickTone([0x9e7355, 0xb0845f], hash2(k, 2)), { at: [0, .604, k * .24], scale: [.92, .112, .23] });
  for (const x of [-.35, .35]) for (const z of [-.27, .27]) step.add(kit.box, 0x785746, { at: [x, .28, z], turn: [z * .25, 0, -x * .25], scale: [.11, .56, .11] });
  step.add(kit.box, 0x785746, { at: [0, .25, 0], scale: [.72, .07, .07] }).mesh('Kitchen step', stool, { flatShading: true });
  const gags = createSingingGags({ THREE, scene, kit, sound });
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const reprise = createActionClock(4.15), closeUps = createCloseUps();
  const stir = createActionClock(2.5);
  const storyHarp = createStoryTap({ plan: SINGING_LOOK, ready: () => clock.settled && !reprise.active && !closeUps.active,
    playing: () => reprise.active, react: harpTap.onTap, start() { reprise.start(); closeUps.block(SINGING_LOOK.duration); sound('harpAlarm'); } });
  const palm = new THREE.Vector3(), grip = new THREE.Vector3();
  const henStart = new THREE.Vector3(L.hen.x, L.hen.y, L.hen.z);
  const edge = new THREE.Vector3(.5, L.hen.y, .1), harpRest = new THREE.Vector3(1.52, L.harp.y, -.25);
  const walkYaw = Math.atan2(edge.x - henStart.x, edge.z - henStart.z);
  let time = 0, filmAt = 0, was = 0, shot = 0, yaw = 0;
  const even = (t, range) => .4 * smooth(span(t, range)) + .6 * Math.max(0, Math.min(1, span(t, range)));
  const LOOK_TABLE = 2.84; // on the stool: towards the table, a little to the harp

  /** Jack's part of the story at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseJack(t, dt, cut) {
    let place, height = 0, heading;
    if (t < S.leap[0]) { const way = creeps.progress(even(t, S.creep)); place = way.position; heading = t < S.creep[0] ? KITCHEN_JACK_HOME.yaw : t > S.creep[1] - .3 ? LOOK_TABLE : way.yaw; }
    else if (t < S.down[0]) { const k = smooth(span(t, S.leap)); place = leapFrom.map((v, i) => v + (catchSpot[i] - v) * k); height = place[1] + .5 * Math.sin(Math.PI * k); heading = t < S.drop[1] + .3 ? LOOK_TABLE : t < F.bump + .6 ? -.25 : t < F.sing ? .55 : t < F.still ? 2 : -.3; }
    else if (t < S.run[0]) { const k = smooth(span(t, S.down)); place = catchSpot.map((v, i) => v + (landing[i] - v) * k); height = place[1] + .25 * Math.sin(Math.PI * k); heading = 1.7; }
    else { const way = runs.progress(even(t, S.run)); place = way.position; heading = t > S.run[1] - .3 ? -.25 : way.yaw; }
    if (cut) yaw = heading;
    yaw = turnToward(yaw, heading, dt, 3.6);
    const nudge = between(t, ...S.bump, .5), airborne = between(t, ...S.leap, .3) + between(t, ...S.down, .25), held = smooth(span(t, S.drop)), speaking = between(t, F.hug + .6, F.hug + 3, .4) + between(t, F.door + 1.4, F.door + 4, .4);
    Object.assign(jack.travel, {
      weight: 1, x: place[0] + .18 * nudge, z: place[2] - .1 * nudge, yaw, carry: held, nudgeHarp: nudge,
      walk: .7 * between(t, ...S.creep, .5) + 1.35 * between(t, ...S.run, .35), crouch: .22 * between(t, -1, S.creep[0] + .5, .8) + .1 * between(t, ...S.creep, .6) + .16 * between(t, S.leap[0] - .5, S.leap[0] + .3, .3),
      reach: .9 * between(t, S.leap[0], S.drop[1], .3), cheer: .5 * airborne * (1 - held),
      look: -.5 * between(t, S.run[0] + .6, S.run[1] - .6, .8) + .5 * between(t, S.peep[0], S.creep[0] + .3, .8) + .3 * between(t, F.door + 1.2, F.end + 1, .6) - .55 * between(t, F.still + .4, F.run - .2, .8), lookUp: .35 * between(t, -1, S.creep[0], .7) + .6 * between(t, F.edge, F.hug, .8) - .45 * between(t, F.hug + .4, F.bump, .7) + .6 * between(t, F.wake, F.run, .8),
      gasp: between(t, F.slip + .6, F.catch + .2, .3) + 1.1 * between(t, F.bump + 1.7, F.sing + 3, .4) + .9 * between(t, F.wake, F.run + .6, .5), joy: between(t, S.drop[1], F.bump + 1, .6) + between(t, F.door + .8, F.end + 1, .5), startled: .45 * between(t, F.bump + 1.9, F.bump + 2.9, .35), talk: speaking,
    });
    return { height, held };
  }

  function update(dt) {
    time += dt;
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt), telling = film.playing || clock.active;
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    let height = 0, held = 1;
    if (telling) {
      const now = film.shots.filter(({ at }) => at <= t).length;
      ({ height, held } = poseJack(t, dt, now !== shot));
      shot = now;
      if (passed(S.slip[0])) sound('goldHen');
      if (passed(S.drop[1])) sound('henCatch');
      if (passed(S.bump[0] + .5)) sound('harpAlarm');
      if (passed(S.wake[0])) sound('giantStir');
      if (passed(F.door + .9)) sound('kitchenLatch');
    } else {
      resetTravel(jack.travel);
      Object.assign(jack.travel, { weight: 1, ...exitSpot, carry: 1, look: -.45, joy: 1 });
    }
    closeUps.update(dt);
    jack.object.position.y = height;
    jack.update(dt);
    const alarm = reprise.update(dt), tapped = stir.update(dt), roused = alarm < 0 ? 0 : hold(alarm, [.4, 3.5], .47);
    const awake = Math.max(telling ? smooth(span(t, S.wake)) : 1, roused);
    const startled = Math.max(telling ? between(t, S.wake[0], S.wake[0] + 1, .35) : 0, hold(alarm, [.4, .89], .29), hold(tapped, [0, .52], .29));
    const searching = Math.max(telling ? between(t, S.wake[0] + .8, F.run + 2, .9) * (.9 + .1 * Math.sin(t * .9)) : 0, hold(alarm, [.78, 3.15], .45), hold(tapped, [.36, 1.87], .43));
    resetTravel(giant.travel);
    Object.assign(giant.travel, { weight: 1, ...L.chair, yaw: 0, seat: 1, talk: telling ? between(t, F.wake + 2.6, F.wake + 4.6, .4) : 0,
      drowse: 1 - .1 * awake - .45 * startled, oneEye: Math.max(awake, startled, searching), startled, searching });
    giant.object.position.y = -.89 + .09 * startled;
    giant.update(dt);

    jack.palm.getWorldPosition(palm).lerp(jack.hand.getWorldPosition(grip), .5);
    const facing = jack.travel.yaw;
    // She walks to the edge, slips off, and is hugged against his chest, not on his head.
    const along = telling ? even(t, S.stroll) : 1, walking = telling ? between(t, ...S.stroll, .4) : 0, teeter = telling ? between(t, ...S.slip, .5) : 0;
    const stride = along * 26;
    palm.y -= .41;
    palm.x += .16 * Math.sin(facing); palm.z += .16 * Math.cos(facing);
    treasures.hen.position.copy(henStart).lerp(edge, along);
    treasures.hen.position.y -= .1 * teeter; treasures.hen.position.z += .17 * teeter;
    treasures.hen.position.lerp(palm, held);
    treasures.hen.position.y += .12 * Math.sin(Math.PI * held) + .04 * Math.abs(Math.sin(stride)) * walking;
    const headed = .36 + (walkYaw - .36) * smooth(span(t, [S.stroll[0] - .4, S.stroll[0] + .3])) * (telling ? 1 : 0);
    treasures.hen.rotation.set(.3 * teeter * (1 - held), headed + Math.atan2(Math.sin(facing - headed), Math.cos(facing - headed)) * held, .16 * teeter * (1 - held) * Math.sin(t * 7));
    treasures.hen.scale.setScalar(1 - .45 * held);
    treasures.step(stride, walking);
    treasures.harp.position.copy(harpRest);
    treasures.harp.rotation.z = -.16 * (telling ? between(t, S.bump[0] + .35, S.bump[1] + .6, .35) * Math.cos((t - S.bump[0]) * 5) : 0);
    treasures.egg.visible = true;
    const music = Math.max(telling ? between(t, ...S.song, .6) : 0, alarm < 0 ? 0 : hold(alarm, [0, 3.63], .36));
    treasures.update(dt, time, music, -1);
    treasures.flap(time, telling ? Math.max(teeter, between(t, S.drop[0] - .2, S.drop[1] + .5, .3)) : 0);
    door.update(dt);
    if (telling) door.open(t >= F.run ? 1 : 0);
    gags.update(dt, !telling);
    room.update(time);
    shadows?.update(dt);
  }

  function rewind() {
    time = filmAt = was = shot = 0;
    closeUps.reset(); shadows?.reset(); door.open(0);
    clock.reset();
    gags.reset();
    reprise.reset();
    stir.reset();
    storyHarp.reset();
    jack.reset();
    giant.reset();
    door.reset();
    treasures.props.forEach(target => target.reset());
  }

  const film = createSingingFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(); update(0); },
  });

  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  let shadows = null;
  reset();
  unnameClothes(giant);
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [.3, -.4], half: 8.4, height: 1, intensity: .5, keep: kitchenCaster });
  const near = prop => ({ ...prop, ...Object.fromEntries(Object.entries(closeUps.target(SINGING_CLOSE_UPS[prop.id], prop.onTap)).map(([key, run]) => [key, key === 'cinematic' ? () => (film.playing ? null : run()) : run])) });
  return Object.assign(template.complete({
    tapTargets: [jack, { ...giant, onTap() { stir.start(); sound('giantStir'); } }, treasures.props[0], eggTap,
      { ...harpTap, onTap: storyHarp.onTap, cinematic: () => (film.playing ? null : storyHarp.cinematic()) }, near(door), ...gags.props.map(near)].map(toTapTarget),
    update, reset, music: MUSIC.singingHarp,
  }), { watch: film });
}
