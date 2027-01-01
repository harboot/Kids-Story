import { createCloseUps } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createDescentFilm, DESCENT_FILM as F } from './down-beanstalk-watch.js';
import { BEAN_PATCH, beanstalkPoint, createBeanstalk, createStalkCloudBank } from './beanstalk.js';
import { BEAN_FARM_LAYOUT, GROWTH_CLOSE_UPS, growthGround } from './beanstalk-scene.js';
import { createPerson } from './characters.js';
import { createBirdhouse, createWateringBed } from './farm-activities.js';
import { createFarmSet } from './farm.js';
import { createFarmProps } from './farm-props.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { createDescentGags, DESCENT_CLOSE_UPS } from './escape-gags.js';
import { createGrowthSky } from './growth-sky.js';
import { metadata } from './metadata.js';

const patch = BEAN_PATCH;
const jackHome = { x: .72, z: 1.21, yaw: -.8 };
const motherHome = { x: -.72, z: .78, yaw: 1.05 };
const landing = [2.14, 0, .18];
const wayHome = createPathMover([landing, [1.57, 0, .86], [jackHome.x, 0, jackHome.z]]);
const comesOut = createPathMover([[-2, 0, -1.05], [-1.5, 0, -.3], [motherHome.x, 0, motherHome.z]]);
// He climbs on the stalk's side, so that the camera sees his face: the angle round it.
const SIDE = 1.75, REACH = .43;
export const DESCENT_POSE = { position: [2.85, 3.54, 10.02], target: [.49, 1.47, .06] };
// What happens when, in the film's own seconds (down-beanstalk-watch.js). `pulls` are
// stretches of climbing: [from, to, from height, to height].
export const DESCENT_STEPS = Object.freeze({
  tuck: [F.bag + 1.2, F.bag + 3.4], shown: [F.look + .5, F.look + 2.1],
  pulls: [[F.climb + .2, F.shake + .4, 11.98, 9.9], [F.shake + 1.6, F.grab - .2, 9.9, 8.3], [F.slip + .6, F.lower, 8.3, 6.6], [F.lower, F.house - .6, 6.6, 3.9], [F.house + 1.6, F.jump + .6, 3.9, .83]],
  tremble: [F.shake + .2, F.slip + 3.4], grip: [F.grab + .4, F.slip + 3.2],
  hop: [F.jump + 1.3, F.jump + 2.3], walk: [F.mother + .3, F.mother + 3.4], mother: [F.mother + .1, F.mother + 3.8], settle: F.end,
});
const S = DESCENT_STEPS;
export const descentGround = growthGround;

function createGiantGrip(THREE, scene, kit, clouds) {
  const arm = addGroup(THREE, scene, 'Giant hand above the clouds');
  const { mesh, matte, round } = kit, SKIN = 0xd89d7a, WARM = 0xc98562, NAIL = 0xf3d3b8, SHIRT = 0xc9863f, TRIM = 0xa96a2f, HAIR = 0x8a5a3c;
  // A limb is a unit-high tube laid from one point to another, with a ball at each end.
  const up = new THREE.Vector3(0, 1, 0), axis = new THREE.Vector3(), turn = new THREE.Quaternion(), euler = new THREE.Euler();
  const tube = (from, to) => new THREE.CylinderGeometry(to, from, 1, 14);
  const lay = (part, a, b) => {
    axis.copy(b).sub(a);
    part.position.copy(a).addScaledVector(axis, .5);
    part.scale.set(1, Math.max(.01, axis.length()), 1);
    part.quaternion.setFromUnitVectors(up, axis.normalize());
  };
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  /** Paints a limb and the ball at its end. */
  const limb = (brush, from, to, a, b, color = SKIN) => {
    axis.copy(b).sub(a);
    const long = axis.length();
    euler.setFromQuaternion(turn.setFromUnitVectors(up, axis.normalize()));
    brush.add(tube(from, to), color, { at: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], turn: [euler.x, euler.y, euler.z], scale: [1, long, 1] }).add(round, color, { at: [b.x, b.y, b.z], scale: [to, to, to] });
  };
  const wrist = v(1.02, .2, -.04), elbow = new THREE.Vector3(), shoulderAt = new THREE.Vector3();
  const forearm = mesh(tube(.26, .36), matte(SKIN), 0, 0, 0, 1, 1, 1, arm);
  const elbowBall = mesh(round, matte(SHIRT), 0, 0, 0, .46, .46, .46, arm);
  forearm.name = 'Giant forearm';
  elbowBall.name = 'Giant elbow';
  const sleeve = mesh(tube(.44, .54), matte(SHIRT), 0, 0, 0, 1, 1, 1, arm);
  sleeve.name = 'Giant sleeve';
  const shoulder = mesh(round, matte(SHIRT), 0, 0, 0, .72, .72, .72, arm);
  shoulder.name = 'Giant shoulder';
  // The palm with its pads, the wrist with a leather band, and a few hairs.
  const palm = createPainter(THREE);
  limb(palm, .3, .25, v(.3, .1, -.02), wrist);
  palm.add(round, SKIN, { at: [.48, .06, .02], scale: [.42, .38, .25] }).add(round, WARM, { at: [.36, -.12, .16], scale: [.2, .16, .12] }).add(round, WARM, { at: [.34, .2, .17], scale: [.17, .2, .1] })
    .add(new THREE.TorusGeometry(.28, .075, 7, 16), 0x6b4630, { at: [wrist.x - .06, wrist.y - .005, wrist.z], turn: [0, Math.PI / 2, 0] }).add(round, 0xe9c068, { at: [wrist.x - .06, wrist.y + .02, wrist.z + .34], scale: [.07, .08, .04] });
  for (let k = 0; k < 7; k++) palm.add(kit.box, HAIR, { at: [.62 + k * .05, .36 - (k % 3) * .05, -.08 + (k % 2) * .12], turn: [.4 * (k % 3 - 1), 0, -.9], scale: [.014, .1, .014] });
  palm.mesh('Giant palm', arm, { flatShading: true });
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const finger = addGroup(THREE, arm, 'Giant gripping finger', .3, .3 - i * .17, .1), brush = createPainter(THREE), size = [.94, 1.06, 1, .84][i];
    const knuckle = v(0, 0, 0), middle = v(-.34 * size, -.01, .12), tip = v(-.58 * size, -.04, -.1);
    brush.add(round, WARM, { at: [.01, .01, .05], scale: [.105, .1, .1] });
    limb(brush, .1, .09, knuckle, middle);
    limb(brush, .09, .074, middle, tip);
    brush.add(round, WARM, { at: [middle.x - .01, middle.y, middle.z + .03], scale: [.085, .08, .075] }).add(round, NAIL, { at: [tip.x - .035, tip.y, tip.z + .035], turn: [0, -.7, 0], scale: [.05, .052, .035] }).mesh('Finger', finger, { flatShading: true });
    fingers.push(finger);
  }
  const thumb = addGroup(THREE, arm, 'Giant thumb', .34, -.18, -.14), brush = createPainter(THREE);
  brush.add(round, SKIN, { at: [0, 0, 0], scale: [.15, .15, .15] });
  limb(brush, .135, .115, v(0, 0, 0), v(-.3, -.16, -.2));
  limb(brush, .115, .09, v(-.3, -.16, -.2), v(-.56, -.12, -.16));
  brush.add(round, NAIL, { at: [-.6, -.11, -.13], scale: [.05, .06, .05] }).mesh('Thumb', thumb, { flatShading: true });
  return {
    pose(at, amount, time) {
      arm.visible = amount > .01;
      arm.position.copy(at);
      arm.position.x += 1.8 * (1 - amount);
      arm.position.y += .12 + 1.08 * (1 - amount);
      arm.position.z += .41;
      // The shoulder stays anchored inside the cloud while the hand follows the vine.
      shoulderAt.set(clouds.position.x + 2.67, clouds.position.y - .26, clouds.position.z - .26).sub(arm.position);
      shoulder.position.copy(shoulderAt);
      elbow.copy(wrist).lerp(shoulderAt, .48);
      elbow.x += .45;
      lay(forearm, wrist, elbow);
      elbowBall.position.copy(elbow);
      lay(sleeve, elbow, shoulderAt);
      fingers.forEach((finger, i) => { finger.rotation.y = -.9 * (1 - amount) + .07 * Math.sin(time * 3.4 + i); });
      thumb.rotation.y = .3 * (1 - amount);
    },
  };
}

export function createDownBeanstalkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(scene => scene.id === 'down-beanstalk'), ...DESCENT_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xffe6c6, fog: [26, 118], fogColor: 0xf4e2c6, hemisphere: [0xf4f0ea, 0xa59c70, 1.5],
    sun: { color: 0xffdca4, intensity: 2.1, position: [-6, 9, 7] },
  });
  createGrowthSky(THREE, scene, lights)(1, 1); // the same morning as at the end of scene 3
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const { cottage, pail, tree } = createFarmSet(context, BEAN_FARM_LAYOUT);
  const props = [cottage, pail, tree, ...createFarmProps(context, BEAN_FARM_LAYOUT),
    createWateringBed(context, BEAN_FARM_LAYOUT.watering), createBirdhouse(context, BEAN_FARM_LAYOUT.birdhouse)];
  const bean = createBeanstalk(THREE, scene, kit, patch.x, patch.z);
  const clouds = createStalkCloudBank(THREE, scene, kit);
  const cloudHeight = clouds.position.y;
  const hand = createGiantGrip(THREE, scene, kit, clouds);
  const jack = createPerson(context, 'jack', jackHome);
  const mother = createPerson(context, 'mother', motherHome);
  const { hen, henTap, flap } = createGoldenHen(THREE, scene, kit, sound, { x: 0, y: 0, z: 0 });
  jack.pocket.add(hen);
  hen.scale.setScalar(.46);
  hen.position.set(-.036, -.39, -.17);
  hen.rotation.y = Math.PI;
  const gags = createDescentGags({ THREE, scene, kit, sound });
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const leafTap = createActionClock(2.45), closeUps = createCloseUps();
  const foot = new THREE.Vector3();
  let time = 0, filmAt = 0, was = 0, shot = 0, jackYaw = 0, motherYaw = 0;
  const part = (t, range) => Math.max(0, Math.min(1, span(t, range)));
  const even = (t, range) => .4 * smooth(span(t, range)) + .6 * part(t, range);
  /** His feet on the stalk at `height`, on its `SIDE`. */
  const perch = height => {
    foot.copy(beanstalkPoint(THREE, height));
    foot.x += REACH * Math.sin(SIDE);
    foot.z += REACH * Math.cos(SIDE);
    return bean.stalk.localToWorld(foot);
  };

  // She rides in the bag on his back; before and after he holds her in front of him.
  const inBag = new THREE.Vector3(-.036, -.39, -.17), beside = new THREE.Vector3(-.3, .05, .12), arms = new THREE.Vector3(), other = new THREE.Vector3();
  function holdHen(tucked, shown) {
    hen.position.copy(beside).lerp(inBag, tucked);
    if (shown > 0) {
      jack.object.updateWorldMatrix(true, true);
      jack.palm.getWorldPosition(arms).lerp(jack.hand.getWorldPosition(other), .5);
      arms.x += .1 * Math.sin(jackYaw); arms.y -= .3; arms.z += .1 * Math.cos(jackYaw);
      hen.position.lerp(jack.pocket.worldToLocal(arms), shown);
      hen.position.x -= .3 * Math.sin(Math.PI * shown); // round his side, not through him
    }
    hen.rotation.y = Math.PI * (1 - shown);
  }

  /** The story at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseStory(t, dt, cut) {
    let height = S.pulls[0][2];
    for (const [from, to, high, low] of S.pulls) height += (low - high) * even(t, [from, to]);
    const on = perch(height), jumping = smooth(span(t, S.hop)), done = t >= S.hop[1];
    const walk = wayHome.progress(even(t, S.walk)), coming = comesOut.progress(even(t, S.mother));
    const jackHeading = t < S.hop[0] - .2 ? SIDE + Math.PI - 2 * Math.PI : t < S.walk[0] ? .1 : t < S.walk[1] - .3 ? walk.yaw : jackHome.yaw;
    const motherHeading = t < S.mother[1] - .3 ? coming.yaw : motherHome.yaw;
    if (cut) { jackYaw = jackHeading; motherYaw = motherHeading; }
    jackYaw = turnToward(jackYaw, jackHeading, dt, 3);
    motherYaw = turnToward(motherYaw, motherHeading, dt, 2.6);
    const scared = between(t, F.shake + .3, F.hold, .5), pulling = S.pulls.reduce((sum, [a, b]) => sum + between(t, a, b, .4), 0);
    Object.assign(jack.travel, {
      weight: 1, x: done ? walk.position[0] : on.x + (landing[0] - on.x) * jumping, z: done ? walk.position[2] : on.z + (landing[2] - on.z) * jumping, yaw: jackYaw,
      climb: 1 - smooth(span(t, [S.hop[0] - .35, S.hop[0] + .15])), walk: 1.1 * between(t, ...S.walk, .4),
      pat: .7 * between(t, S.tuck[0] - .3, S.tuck[1] + .5, .6), look: .5 * between(t, F.bag + .4, F.climb + 5, .8) + .5 * between(t, F.slip + 1, F.lower, .8) + .5 * between(t, F.shake + .4, F.grab, .6) + .55 * between(t, F.hold + .2, F.slip, .7) + .35 * between(t, F.lower + 1, F.house - .5, 1) + .35 * between(t, F.look + .4, F.end + 1, .8),
      lookUp: between(t, F.shake + .8, F.hold - .1, .6) + .8 * between(t, F.slip + .1, F.slip + 2.6, .6), gaze: .9 * between(t, F.house + .2, F.house + 2.4, .6) + .5 * between(t, F.hen, F.end + 1, .8),
      gasp: .9 * scared + .6 * between(t, F.slip, F.slip + 2.2, .5), joy: between(t, 0, F.shake, .6) + between(t, F.slip + 3, F.end + 1, .8), talk: between(t, F.hold + .5, F.hold + 3, .4) + between(t, F.look + .5, F.look + 3.4, .4),
      crouch: .45 * between(t, S.hop[1] - .06, S.hop[1] + .55, .28), cheer: between(t, S.hop[1] + .7, F.mother - .4, .5), carry: smooth(span(t, S.shown)), startled: .4 * between(t, F.shake + .2, F.shake + 1.2, .4),
    });
    jack.object.position.y = done ? 0 : on.y * (1 - jumping) + .3 * Math.sin(Math.PI * jumping);
    mother.object.visible = t >= F.mother;
    Object.assign(mother.travel, { weight: 1, x: coming.position[0], z: coming.position[2], yaw: motherYaw, walk: 1.15 * between(t, ...S.mother, .5),
      wave: between(t, F.mother + .6, F.mother + 3, .6), joy: between(t, F.mother, F.end + 1, .4), gasp: .9 * between(t, F.look + 1.8, F.hen + 1.4, .6), gaze: .5 * between(t, F.look + 1.4, F.end + 1, .8), talk: 0, cheer: .7 * between(t, F.hen + 2.2, F.end + 1, .7) });
    return pulling;
  }

  // The story, played by the film (down-beanstalk-watch.js); at rest he is home.
  function update(dt) {
    time += dt;
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt), telling = film.playing || clock.active;
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    const gripping = telling ? between(t, ...S.grip, 1.6) : 0, trembling = telling ? between(t, ...S.tremble, .8) : 0;
    const tapping = leafTap.update(dt);
    const wave = Math.max(trembling, tapping < 0 ? 0 : pulse(tapping / 2.45) ** 2);
    bean.pose(1, time, wave);
    bean.stalk.rotation.z = .03 * wave * Math.sin(time * 4.6);
    bean.stalk.rotation.x = .012 * wave * Math.sin(time * 3.8);
    bean.stalk.updateWorldMatrix(true, false);
    clouds.position.x = patch.x + .22 * Math.sin(time * .19);
    clouds.position.y = cloudHeight + (telling ? 2 : 0); // the film looks under the bank at him
    hand.pose(bean.stalk.localToWorld(beanstalkPoint(THREE, 10.94)), gripping, time);
    const tucked = telling ? smooth(span(t, S.tuck)) : 1, shown = telling ? smooth(span(t, S.shown)) : 1;
    if (telling) {
      const now = film.shots.filter(({ at }) => at <= t).length;
      poseStory(t, dt, now !== shot);
      shot = now;
      if (passed(F.shake + .3)) sound('stalkCreak');
      if (passed(F.hold + .4)) sound('goldHen');
      if (passed(S.hop[1])) sound('yardLanding');
      if (passed(F.hen + .5)) henTap.onTap();
    } else {
      mother.object.visible = true;
      resetTravel(jack.travel); resetTravel(mother.travel);
      Object.assign(jack.travel, { weight: 1, ...jackHome, joy: 1, carry: 1, look: .3 });
      Object.assign(mother.travel, { weight: 1, ...motherHome, joy: 1, gaze: .4, look: -.2 });
      jack.object.position.y = 0;
      jackYaw = jackHome.yaw;
    }
    closeUps.update(dt);
    jack.update(dt);
    mother.update(dt);
    holdHen(tucked, shown);
    for (const prop of props) prop.update(dt);
    henTap.update(dt);
    flap(time, telling ? .8 * Math.max(1 - tucked, trembling * .6, between(t, F.hen + .5, F.end - 1, .6)) : 0);
    gags.update(dt, !telling);
    shadows?.update(dt);
  }

  function rewind() {
    time = filmAt = was = shot = 0;
    closeUps.reset(); shadows?.reset();
    clock.reset();
    gags.reset();
    leafTap.reset();
    jack.reset();
    mother.reset();
    henTap.reset();
    for (const prop of props) prop.reset();
  }

  const film = createDescentFilm({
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
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [.9, -.3], half: 8.6, height: .6, intensity: .55 });
  const near = prop => {
    const plan = DESCENT_CLOSE_UPS[prop.id] ?? GROWTH_CLOSE_UPS[prop.id];
    if (!plan) return prop;
    const { cinematic, onTap } = closeUps.target(plan, prop.onTap);
    return { ...prop, onTap, cinematic: () => (film.playing ? null : cinematic()) };
  };
  return Object.assign(template.complete({
    tapTargets: [jack, mother, near(henTap), { ...bean, onTap() { leafTap.start(); sound('stalkCreak'); } }, ...[...props, ...gags.props].map(near)].map(toTapTarget),
    update, reset, music: MUSIC.downBeanstalk,
  }), { watch: film });
}
