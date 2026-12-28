import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createKitchenFilm, kitchenStoryAt } from './giant-kitchen-watch.js';
import { createPerson } from './characters.js';
import { reactiveProp } from './farm-activities.js';
import { createKitchenSet, KITCHEN_LAYOUT, KITCHEN_SIDE_WALL } from './giant-kitchen-set.js';
import { createKitchenGags } from './kitchen-gags.js';
import { createKitchenTreasures } from './kitchen-treasures.js';
import { metadata } from './metadata.js';

const L = KITCHEN_LAYOUT;
export const KITCHEN_JACK_HOME = { x: -5.45, z: 1.82, yaw: 2.84 };
const jackPeekPath = createPathMover([[-2.77, 0, 3.65], [-5.45, 0, 3.65], [KITCHEN_JACK_HOME.x, 0, KITCHEN_JACK_HOME.z]], { smoothing: .34 });
const giantHome = { ...L.chair, yaw: 0 };
const giantPath = createPathMover([[3.32, 0, -4.31], [1.86, 0, -4.15], [L.chair.x, 0, L.chair.z]]);
export const KITCHEN_POSE = { position: [-1.05, 1.78, 8.25], target: [-1.05, 2.58, -.91], turnLimit: 1.06 };
export const KITCHEN_STEPS = {
  arrive: [.65, 3.09], lower: [3.28, 4.95], seat: [4.43, 5.53],
  lay: [5.5, 6.44], egg: 6.02, harp: 7.04, sleep: [8.49, 11.1], settle: 13.45,
};
const S = KITCHEN_STEPS;
export const HARP_LOOK = {
  duration: 6.7, fromPose: true, absolute: true,
  keys: [
    { t: 2.62, look: [1.37, 3.12, -.67], angle: .22, distance: 5.66, height: .22 },
    { t: 4.42, look: [.91, 3.27, -1.48], angle: .22, distance: 6.62, height: .11 },
  ],
};

const EGG_REPLAY = { lay: .8, roll: [.8, 1.48], fall: [1.48, 2.25], end: 4.45 };
export const EGG_LOOK = {
  duration: EGG_REPLAY.end, fromPose: true, absolute: true,
  keys: [
    { t: .8, look: [-1.62, 2.83, -.45], angle: -.13, distance: 3.84, height: .85 },
    { t: 1.57, look: [-1.94, 1.99, .11], angle: -.08, distance: 4.18, height: 1.12 },
    { t: 2.4, look: [-2.02, .98, .74], angle: .01, distance: 4.21, height: 1.34 },
    { t: 3.29, look: [-1.79, 2.64, -.31], angle: -.13, distance: 4.35, height: 1.02 },
  ],
};

export function kitchenGround(x, z) {
  if (z < -7.05 && Math.abs(x) < 9.69) return 7.8;
  if (Math.abs(x) > 9.18 && Math.abs(x) < 9.57 && z < KITCHEN_SIDE_WALL.frontZ && z > -7.44) return 7.8;
  if (Math.abs(x) < 3.31 && Math.abs(z - L.table.z) < 1.53) return 2.32;
  if (Math.hypot(x - L.kettle.x, z - L.kettle.z) < 1.42) return 2.08;
  if (Math.hypot(x - L.chair.x, z - L.chair.z) < 1.38) return 3.43;
  for (const [cx, cz] of [[-5.88, 4.1], [4.76, 2.31], [5.85, 4.84]]) {
    if (Math.hypot(x - cx, z - cz) < 1.15) return 1.33;
  }
  return 0;
}

export function createGiantKitchenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[4], ...KITCHEN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xe4cbb5, fog: [24, 62], fogColor: 0xe9d4c4,
    hemisphere: [0xffe9cb, 0xa794a0, 1.73],
    sun: { color: 0xffdeb7, intensity: 1.95, position: [-6, 10, 7] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { kettle, lid } = createKitchenSet(THREE, scene, kit);
  const treasures = createKitchenTreasures(THREE, scene, kit, sound, L);
  const giant = createPerson(context, 'giant', giantHome);
  giant.object.scale.setScalar(2.65);
  const jack = createPerson(context, 'jack', KITCHEN_JACK_HOME);
  const sparkles = createSparkles(THREE, scene, { count: 56, name: 'Kitchen steam and glints' });
  const steamAt = new THREE.Vector3();
  const kettleTap = reactiveProp('giant-teapot', kettle, createHitBox(THREE, kettle, { radius: .92, y: 1.19 }), () => {
    kettle.getWorldPosition(steamAt);
    steamAt.x += 1.28;
    steamAt.y += 1.62;
    sparkles.emit(steamAt, { amount: 10, size: .12, tint: 0xffedcf });
    sound('teaSteam');
  }, (weight, t) => { lid.position.y = 1.81 + weight * .15 * Math.sin(t * 13) ** 2; },
    () => { lid.position.y = 1.81; });
  const gags = createKitchenGags(THREE, scene, kit, sound);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const reprise = createActionClock(4.6);
  const nod = createActionClock(2.3);
  const harpTap = treasures.props.find(target => target.id === 'golden-harp');
  const storyHarp = createStoryTap({ plan: HARP_LOOK, ready: () => clock.settled && !reprise.active,
    playing: () => reprise.active, react: harpTap.onTap, start() { reprise.start(); sound('goldHarp'); } });
  const henRest = new THREE.Vector3(L.hen.x, L.hen.y, L.hen.z);
  const harpRest = new THREE.Vector3(L.harp.x, L.harp.y, L.harp.z);
  const eggRest = treasures.egg.position.clone();
  const replayEgg = createActionClock(EGG_REPLAY.end);
  const oldEgg = treasures.egg.getObjectByName('Golden egg wobble').clone();
  oldEgg.name = 'Previous golden egg';
  scene.add(oldEgg);
  const shell = addGroup(THREE, scene, 'Broken golden eggshell');
  const colors = [kit.matte(0xffdc75), kit.matte(0xffedaa)];
  const pieces = Array.from({ length: 6 }, (_, i) => {
    const piece = kit.mesh(kit.facet, colors[i % 2], 0, 0, 0, .11, .082, .062, shell);
    piece.name = 'Golden eggshell piece';
    return piece;
  });
  const impact = new THREE.Vector3(eggRest.x - .3, .075, .82);
  shell.position.copy(impact);
  const glintAt = new THREE.Vector3();
  // The story, played by the film (giant-kitchen-watch.js); at rest the giant is asleep.
  let time = 0, nextGlint = 0, filmAt = 0, storyAt = 0, was = 0;

  function updateEgg(dt, t, passed) {
    const repeat = replayEgg.update(dt);
    const playing = repeat >= 0;
    const age = playing ? repeat - EGG_REPLAY.lay : t - S.egg;
    const drop = smooth(age / .48);
    treasures.egg.visible = age >= 0;
    treasures.egg.position.copy(eggRest);
    treasures.egg.position.x += .34 * (1 - drop);
    treasures.egg.position.y += .26 * Math.sin(Math.PI * drop);
    if ((clock.active && passed(S.egg)) || replayEgg.passed(EGG_REPLAY.lay)) {
      sparkles.emit(treasures.egg.position, { amount: 15, size: .091, tint: 0xffe199 });
      sound('goldEgg');
      nextGlint = time + 1.2;
    }
    if (treasures.egg.visible && time >= nextGlint) {
      glintAt.copy(treasures.egg.position);
      glintAt.y += .16;
      sparkles.emit(glintAt, { amount: 4, spread: .42, size: .066, life: .73, speed: .16, tint: 0xffedab });
      nextGlint = time + 1.05;
    }

    const roll = smooth(span(repeat, EGG_REPLAY.roll));
    const fall = Math.max(0, Math.min(1, span(repeat, EGG_REPLAY.fall)));
    const cracked = playing && fall >= 1;
    oldEgg.visible = playing && !cracked;
    oldEgg.position.set(eggRest.x - .3 * (.4 * roll + .6 * fall), eggRest.y - (eggRest.y - impact.y) * fall ** 2,
      eggRest.z + (.42 - eggRest.z) * roll + (impact.z - .42) * fall);
    oldEgg.rotation.x = roll * 3.4 + fall * 3.8;
    shell.visible = cracked;
    if (replayEgg.passed(EGG_REPLAY.fall[1])) {
      sparkles.emit(impact, { amount: 11, size: .077, life: .55, ring: .69, tint: 0xffd369 });
      sound('eggCrack');
    }
    if (cracked) {
      const scatter = smooth(span(repeat, [EGG_REPLAY.fall[1], 2.82]));
      const shrink = 1 - smooth(span(repeat, [3.84, EGG_REPLAY.end]));
      shell.scale.setScalar(shrink);
      pieces.forEach((piece, i) => {
        const angle = i * Math.PI / 3, distance = (.23 + .08 * (i % 3)) * scatter;
        piece.position.set(Math.cos(angle) * distance, .21 * Math.sin(Math.PI * scatter), Math.sin(angle) * distance);
        piece.rotation.set(scatter * (1 + i), angle, .6 * scatter);
      });
    }
    return playing ? span(repeat, [.18, 1.16]) : span(t, S.lay);
  }

  function update(dt) {
    time += dt;
    was = storyAt;
    if (film.playing) storyAt = kitchenStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt);
    const before = was, passed = film.playing ? step => before < step && t >= step : clock.passed;
    const settled = !film.playing && clock.settled;
    const arrived = smooth(span(t, S.arrive)), placed = smooth(span(t, S.lower));
    const seated = smooth(span(t, S.seat)), sleepy = smooth(span(t, S.sleep));
    const dozing = nod.update(dt);
    const nodding = dozing < 0 ? 0 : .36 * pulse(dozing / 2.3) ** 2;
    const fromPath = giantPath.progress(arrived);
    const turn = smooth(span(t, [2.41, 3.4]));
    Object.assign(giant.travel, {
      weight: 1, x: fromPath.position[0], z: fromPath.position[2], yaw: fromPath.yaw * (1 - turn),
      walk: hold(t, [S.arrive[0], 2.72], .37), carry: 1 - placed, seat: seated, drowse: sleepy + nodding,
    });
    giant.object.position.y = -.89 * seated;
    giant.update(dt);
    const peek = smooth(span(t, [1.0, 3.37]));
    const jackSpot = jackPeekPath.progress(peek).position;
    Object.assign(jack.travel, { weight: 1, x: jackSpot[0], z: jackSpot[2],
      yaw: KITCHEN_JACK_HOME.yaw - .48 * (1 - peek), gaze: -.91 * peek, walk: .55 * hold(t, [1, 2.98], .39) });
    jack.update(dt);

    giant.palm.getWorldPosition(treasures.hen.position).lerp(henRest, placed);
    giant.hand.getWorldPosition(treasures.harp.position).lerp(harpRest, placed);
    treasures.hen.rotation.y = .36 + .4 * (1 - placed);
    treasures.harp.rotation.z = -.16 * (1 - placed);
    const laying = updateEgg(dt, t, passed);
    if (clock.active && passed(S.harp)) sound('goldHarp');
    if (clock.active && passed(11.15)) sound('giantSnore');
    const replayTime = reprise.update(dt);
    const orchestra = Math.max(hold(t, [S.harp, 11.05], .61), replayTime < 0 ? 0 : hold(replayTime, [0, 3.88], .42));
    treasures.update(dt, time, orchestra, laying);
    kettleTap.update(dt);
    gags.update(dt, settled);
    sparkles.update(dt);
  }

  function rewind() {
    time = nextGlint = filmAt = storyAt = was = 0;
    clock.reset();
    replayEgg.reset();
    reprise.reset();
    nod.reset();
    storyHarp.reset();
    giant.reset();
    jack.reset();
    kettleTap.reset();
    gags.reset();
    treasures.props.forEach(target => target.reset());
    sparkles.clear();
  }

  const film = createKitchenFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(); update(0); },
  });

  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  const [hen, egg] = treasures.props;
  const canLay = () => clock.settled && !replayEgg.active;
  const layingHen = { ...hen, cinematic: () => canLay() ? EGG_LOOK : null, onTap() {
    if (canLay()) { replayEgg.start(); hen.onTap(); }
  } };
  return Object.assign(template.complete({
    tapTargets: [jack, { ...giant, onTap() {
      if (!clock.settled) { giant.onTap(); return; }
      nod.start();
      sound('giantSnore');
    } }, layingHen, egg, { ...harpTap, onTap: storyHarp.onTap, cinematic: storyHarp.cinematic }, kettleTap, ...gags.props].map(toTapTarget),
    update, reset, music: MUSIC.giantKitchen,
  }), { watch: film });
}
