import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { unnameClothes } from './wardrobe.js';
import { createKitchenFilm, KITCHEN_FILM as F } from './giant-kitchen-watch.js';
import { createPerson } from './characters.js';
import { reactiveProp } from './farm-activities.js';
import { createKitchenSet, GIANT_ARCH, kitchenCaster, KITCHEN_LAYOUT, KITCHEN_SIDE_WALL } from './giant-kitchen-set.js';
import { createKitchenGags, KITCHEN_CLOSE_UPS } from './kitchen-gags.js';
import { createKitchenTreasures } from './kitchen-treasures.js';
import { metadata } from './metadata.js';

const L = KITCHEN_LAYOUT;
export const KITCHEN_JACK_HOME = { x: -5.45, z: 1.82, yaw: 1.35 };
const home = KITCHEN_JACK_HOME, giantHome = { ...L.chair, yaw: 0 };
const jackEnters = createPathMover([[1.3, 0, 5], [-1.3, 0, 4.65], [-3.3, 0, 4.4], [-4.2, 0, 4.3]]);
const jackHides = createPathMover([[-4.2, 0, 4.3], [-4.85, 0, 3.85], [-5.36, 0, 3.35], [-5.5, 0, 2.5], [home.x, 0, home.z]]);
// The giant comes out of his corridor and along the back wall; his chair stands pulled back.
const STAND = { x: L.chair.x, z: -4.0 }, CHAIR_BACK = 1.35;
const giantComes = createPathMover([[12.4, 0, GIANT_ARCH.z], [9.2, 0, GIANT_ARCH.z], [6, 0, -4.5], [3.6, 0, -4.2]]);
const giantArrives = createPathMover([[3.6, 0, -4.2], [2, 0, -4.05], [STAND.x, 0, STAND.z]]);
export const KITCHEN_POSE = { position: [-1.05, 1.78, 8.25], target: [-1.05, 2.58, -.91], turnLimit: 1.06 };
// What happens when, in the film's own seconds (giant-kitchen-watch.js).
export const KITCHEN_STEPS = Object.freeze({
  enter: [F.tiptoe + .3, F.cups + 1.6], thumps: [F.hide + .4, F.hide + 1.5, F.hide + 2.6],
  hide: [F.hide + 1, F.hide + 4], come: [F.giant - .6, F.giant + 6.6], arrive: [F.table, F.table + 2.4],
  lower: [F.table + 3.2, F.table + 5.4], seat: [F.sit + .2, F.sit + 1.9],
  lay: [F.egg + .5, F.egg + 2.2], egg: F.egg + 1.7, harp: F.play + 3.6, sleep: [F.heavy + .6, F.snore + .6], snore: F.snore + 1, settle: F.end,
});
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
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xe4cbb5, fog: [26, 70], fogColor: 0xe9d4c4,
    hemisphere: [0xfff0dc, 0xa68f8c, 1.5],
    sun: { color: 0xffdeb0, intensity: 1.95, position: [-5, 10, 8] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { kettle, lid, chair, update: animateRoom } = createKitchenSet(THREE, scene, kit);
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
  const reprise = createActionClock(4.6), closeUps = createCloseUps();
  const nod = createActionClock(2.3);
  const harpTap = treasures.props.find(target => target.id === 'golden-harp');
  const storyHarp = createStoryTap({ plan: HARP_LOOK, ready: () => clock.settled && !reprise.active && !closeUps.active,
    playing: () => reprise.active, react: harpTap.onTap, start() { reprise.start(); closeUps.block(HARP_LOOK.duration); sound('goldHarp'); } });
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
  let time = 0, nextGlint = 0, filmAt = 0, was = 0, shot = 0, jackYaw = 0, giantYaw = 0, rattle = 0;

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

  const even = (t, range) => .4 * smooth(span(t, range)) + .6 * Math.max(0, Math.min(1, span(t, range)));
  /** The story at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseStory(t, dt, cut) {
    const hiding = t >= S.hide[0], jackPlace = hiding ? jackHides.progress(even(t, S.hide)) : jackEnters.progress(even(t, S.enter));
    const moving = hiding ? S.hide : S.enter, jackHeading = t > S.hide[1] - .3 ? home.yaw : hiding ? jackPlace.yaw : t < S.enter[1] - .2 ? jackPlace.yaw : t < F.hide - .1 ? -1.15 : .4;
    const giantPlace = t < F.table ? giantComes.progress(even(t, S.come)) : giantArrives.progress(even(t, S.arrive)), coming = t < F.table ? S.come : S.arrive;
    const placed = smooth(span(t, S.lower)), seated = smooth(span(t, S.seat)), giantHeading = t < S.arrive[1] - .6 ? giantPlace.yaw : 0;
    if (cut) { jackYaw = jackHeading; giantYaw = giantHeading; }
    jackYaw = turnToward(jackYaw, jackHeading, dt, 3.4);
    giantYaw = turnToward(giantYaw, giantHeading, dt, 1.9);
    const thump = S.thumps.reduce((sum, at) => sum + between(t, at - .05, at + .6, .25), 0), hidden = smooth(span(t, [S.hide[1] - .4, S.hide[1] + .5]));
    Object.assign(jack.travel, {
      weight: 1, x: jackPlace.position[0], z: jackPlace.position[2], yaw: jackYaw, walk: (hiding ? 1.25 : .7) * between(t, ...moving, .5),
      crouch: .24 * hidden * (1 - between(t, F.wow, F.play, .6) * .6) + .1 * between(t, 0, F.cups, 1), look: .55 * between(t, F.tiptoe + .6, F.tiptoe + 4.6, 1) - .3 * between(t, F.cups + 2, F.hide, .8) + .35 * hidden - .5 * between(t, F.wow + .3, F.play, .7),
      lookUp: .7 * between(t, F.tiptoe + 1.5, F.cups + .6, 1) + .6 * between(t, F.cups + 1.5, F.hide, .8) + .3 * hidden, reach: .7 * between(t, F.cups + 2.4, F.cups + 4.9, .7),
      gasp: .8 * between(t, F.cups + .4, F.cups + 2.4, .6) + between(t, F.hide + .3, F.hide + 2.4, .4) + .9 * between(t, F.wow + .2, F.wow + 3.6, .5), joy: between(t, F.cups + 2.4, F.hide, .6) + between(t, F.wow + 3.5, F.end, .8),
      startled: .5 * between(t, F.hide + .35, F.hide + 1.2, .3), cheer: 0,
    });
    const speaking = between(t, F.giant + 2.8, F.table - .6, .4) + between(t, F.sit + 2.4, F.sit + 5.2, .4) + between(t, F.play + .5, F.play + 2.6, .4), sleepy = smooth(span(t, S.sleep));
    Object.assign(giant.travel, {
      weight: 1, x: giantPlace.position[0], z: t < S.seat[0] ? giantPlace.position[2] : STAND.z + (L.chair.z - STAND.z) * seated, yaw: giantYaw,
      walk: between(t, ...coming, .6), carry: 1 - placed, seat: seated, reach: .6 * between(t, S.lower[0] - .4, S.lower[1] + .2, .9), drowse: sleepy, talk: speaking,
      joy: between(t, F.giant, F.heavy, 1), point: .8 * between(t, F.sit + 2.2, F.sit + 5, .7), gasp: .5 * between(t, S.egg, S.egg + 2, .5), nod: .5 * between(t, F.play + .6, F.play + 2.8, .6),
      look: .35 * between(t, F.giant + 2.2, F.table, 1) - .5 * between(t, F.sit + 1.6, F.play - .4, .9) + .5 * between(t, F.play, F.heavy, 1), lookUp: .35 * between(t, F.giant + 1.8, F.giant + 4.4, .8),
      gaze: .4 * between(t, F.sit + 1.8, F.heavy, 1),
    });
    giant.object.position.y = -.89 * seated;
    chair.position.z = L.chair.z - CHAIR_BACK * (1 - seated);
    rattle = thump;
    return placed;
  }

  function update(dt) {
    time += dt;
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt), telling = film.playing || clock.active;
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    const dozing = nod.update(dt);
    let placed = 1;
    if (telling) {
      const now = film.shots.filter(({ at }) => at <= t).length;
      placed = poseStory(t, dt, now !== shot);
      shot = now;
      for (const at of S.thumps) if (passed(at)) sound('cloudThump');
      if (passed(S.harp)) sound('goldHarp');
      if (passed(S.snore)) sound('giantSnore');
    } else {
      rattle = 0;
      chair.position.z = L.chair.z;
      resetTravel(jack.travel); resetTravel(giant.travel);
      Object.assign(jack.travel, { weight: 1, ...home, crouch: .2, look: .35, lookUp: .3, joy: .6 });
      Object.assign(giant.travel, { weight: 1, ...giantHome, seat: 1, drowse: 1 + (dozing < 0 ? 0 : .36 * pulse(dozing / 2.3) ** 2) });
      giant.object.position.y = -.89;
    }
    closeUps.update(dt);
    giant.update(dt);
    jack.update(dt);

    giant.palm.getWorldPosition(treasures.hen.position).lerp(henRest, placed);
    giant.hand.getWorldPosition(treasures.harp.position).lerp(harpRest, placed);
    treasures.hen.rotation.y = .36 + .4 * (1 - placed);
    treasures.harp.rotation.z = -.16 * (1 - placed);
    const laying = updateEgg(dt, t, passed);
    const replayTime = reprise.update(dt);
    const orchestra = Math.max(telling ? between(t, S.harp, F.end - 1, .8) : 0, replayTime < 0 ? 0 : hold(replayTime, [0, 3.88], .42));
    treasures.update(dt, time, orchestra, laying);
    kettleTap.update(dt);
    if (rattle > .001) lid.position.y = 1.81 + .05 * rattle * Math.abs(Math.sin(t * 13));
    gags.update(dt, !telling);
    animateRoom(time);
    sparkles.update(dt);
    shadows?.update(dt);
  }

  function rewind() {
    time = nextGlint = filmAt = was = shot = rattle = 0;
    closeUps.reset(); shadows?.reset();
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

  let shadows = null;
  reset();
  unnameClothes(giant);
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [-.4, -.4], half: 8.4, height: 1, intensity: .5, keep: kitchenCaster });
  const [hen, egg] = treasures.props;
  const canLay = () => clock.settled && !film.playing && !replayEgg.active;
  const calm = target => ({ ...target, cinematic: () => (film.playing ? null : target.cinematic()) });
  const near = prop => calm({ ...prop, ...closeUps.target(KITCHEN_CLOSE_UPS[prop.id], prop.onTap) });
  const layingHen = { ...hen, cinematic: () => canLay() && !closeUps.active ? EGG_LOOK : null, onTap() {
    if (canLay()) { replayEgg.start(); closeUps.block(EGG_LOOK.duration); hen.onTap(); }
  } };
  return Object.assign(template.complete({
    tapTargets: [jack, { ...giant, onTap() {
      if (!clock.settled || film.playing) { giant.onTap(); return; }
      nod.start();
      sound('giantSnore');
    } }, layingHen, egg, calm({ ...harpTap, onTap: storyHarp.onTap, cinematic: storyHarp.cinematic }), ...[kettleTap, ...gags.props].map(near)].map(toTapTarget),
    update, reset, music: MUSIC.giantKitchen,
  }), { watch: film });
}
