import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createFallFilm, FALL_FILM, fallStoryAt } from './falling-beanstalk-watch.js';
import { BEAN_PATCH, createBeanstalk, createBeanStump, createStalkCloudBank } from './beanstalk.js';
import { BEAN_FARM_LAYOUT } from './beanstalk-scene.js';
import { createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { farmGround } from './farm-scene.js';
import { reactiveProp } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { metadata } from './metadata.js';
import { createCastShadows } from './outdoor-cast.js';

const patch = BEAN_PATCH;
export const FIELD_LAYOUT = {
  ...BEAN_FARM_LAYOUT, tree: { x: 6.3, z: 2.7 }, windmill: { x: 7.3, z: -7.6 },
  garden: { x: 5, z: -5.55 }, birdhouse: { x: 3, z: -5.3 },
};
const layout = FIELD_LAYOUT;
const jackHome = { x: .14, z: 1.65, yaw: .56 };
const motherHome = { x: 1.41, z: .42, yaw: -.93 };
const motherPath = createPathMover([[motherHome.x, 0, motherHome.z], [1.72, 0, -.11], [1.86, 0, -.86]]);
const cutTimes = [4.56, 5.79, 7.02];
const fallStart = 7.44, impact = 10.24, settle = 13.6;

export const FALL_POSE = { position: [3.7, 4.5, 10.8], target: [1.7, 1.18, -.49] };
/** The camera of the chop a tap on Mother starts again. */
export const RECHOP_INTRO = {
  duration: settle, absolute: true, fromPose: true,
  keys: [
    { t: 1.55, look: [1.87, 1.22, -.65], angle: .22, distance: 5.45, height: 1.65 },
    { t: 4.3, look: [1.98, 1.72, -1.12], angle: .08, distance: 7.1, height: 2.31 },
    { t: 7.15, look: [2.65, 6.15, -1.58], angle: -.12, distance: 13.2, height: 1.35 },
    { t: 8.52, look: [4.84, 5.58, -1.9], angle: -.16, distance: 15.25, height: 2.36 },
    { t: 9.86, look: [7.72, 2.38, -2.32], angle: -.06, distance: 14.4, height: 3.62 },
    { t: 10.44, look: [8.18, 1.25, -2.44], angle: .01, distance: 14.05, height: 4.62 },
    { t: 11.33, look: [7.88, 1.22, -2.41], angle: .11, distance: 13.6, height: 4.68 },
    { t: 12.32, look: [2.14, 1.44, -.43], angle: .16, distance: 11.7, height: 3.64 },
  ],
};
export const fallGround = (x, z) => Math.hypot(x - patch.x, z - patch.z) < 1 ? 14 : farmGround(x, z, layout);

export function createFallingBeanstalkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(scene => scene.id === 'falling-beanstalk'), ...FALL_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xeacdbb, fog: [27, 66], fogColor: 0xe9dbc4,
    hemisphere: [0xffecd2, 0x929673, 1.65],
    sun: { color: 0xffc78d, intensity: 1.83, position: [-8, 9, 4] },
  });
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const farm = createFarmSet(context, layout);
  const props = [farm.cottage, farm.pail, farm.tree, ...createFarmProps(context, layout)];
  const jack = createPerson(context, 'jack', jackHome);
  const mother = createPerson(context, 'mother', motherHome);
  const { hen, henTap } = createGoldenHen(THREE, scene, kit, sound, { x: -.67, y: 0, z: 1.4 });
  hen.rotation.y = .48;
  const shadows = createCastShadows(THREE, scene, [[jack, .41, .34], [mother, .43, .36]]);
  const bean = createBeanstalk(THREE, scene, kit, patch.x, patch.z);
  const clouds = createStalkCloudBank(THREE, scene, kit);
  const hinge = addGroup(THREE, bean.object, 'Beanstalk fall pivot', 0, .49, .19, .15);
  hinge.add(bean.stalk);
  bean.stalk.position.set(0, 0, -.19);

  const { mesh, matte, box, facet, round } = kit;
  const { stump, top } = createBeanStump(THREE, bean.object, kit);
  const axe = addGroup(THREE, mother.palm, 'Mother’s woodcutting axe', 0, -.055, .01);
  mesh(box, matte(0x8b5d3d), 0, .25, 0, .06, .71, .062, axe);
  mesh(box, matte(0x6d7581), .102, .567, 0, .275, .176, .094, axe);
  mesh(box, matte(0xc2ccd0), .246, .566, 0, .045, .202, .087, axe);
  const grip = axe.position.clone();
  const bladeEdge = new THREE.Vector3(.25, .566, 0).normalize();
  const cutPoint = new THREE.Vector3(patch.x + .06, .56, patch.z + .49);
  const strikeDirection = new THREE.Vector3(), strikeRotation = new THREE.Quaternion();
  const axeEuler = new THREE.Euler(), axeTarget = new THREE.Quaternion();
  const leaves = addGroup(THREE, bean.object, 'Falling leaves');
  const greens = [matte(0x789942), matte(0xb4c763), matte(0x548544)];
  const leafBits = Array.from({ length: 18 }, (_, i) => {
    const bit = mesh(facet, greens[i % 3], 0, 0, 0, .15, .028, .087, leaves);
    bit.name = 'Loose bean leaf';
    return bit;
  });
  const dust = addGroup(THREE, bean.object, 'Impact dust');
  const dustColors = [matte(0xccab7e), matte(0xdfc397), matte(0xe6cea6)];
  const puffs = Array.from({ length: 22 }, (_, i) => {
    const puff = mesh(round, dustColors[i % 3], 0, 0, 0, 1, 1, 1, dust);
    puff.name = 'Drifting dust puff';
    return puff;
  });
  const clock = createStoryClock({ settle, reducedMotion });
  const riseSeconds = 2.15;
  const rise = createActionClock(riseSeconds);
  const rechop = createActionClock(settle);
  let standing = false;
  const canChop = () => !film.playing && clock.settled && standing && !rise.active && !rechop.active;
  // The story, played by the film (falling-beanstalk-watch.js); at rest the stalk is down.
  let time = 0, stumpRustle = 0, vineRustle = 0, filmAt = 0, storyAt = 0, was = 0;
  const stumpTap = reactiveProp('bean-stump', stump, createHitBox(THREE, stump, { radius: .65, y: .29 }),
    () => sound('leaves'), weight => { stumpRustle = weight; }, () => { stumpRustle = 0; });
  const vineTap = reactiveProp('fallen-vine', hinge, undefined, () => sound('leaves'),
    weight => { vineRustle = weight; }, () => { vineRustle = 0; });

  function update(dt) {
    time += dt;
    was = storyAt;
    if (film.playing) storyAt = fallStoryAt(filmAt);
    const opening = film.playing ? storyAt : clock.update(dt);
    const replay = rechop.update(dt);
    const rising = rise.update(dt);
    const t = replay < 0 ? opening : replay;
    const falling = standing ? 1 - smooth(rising < 0 ? 1 : rising / riseSeconds) : smooth(span(t, [fallStart, impact]));
    const bounce = falling < 1 ? 0 : .045 * hold(t, [impact, impact + .16], .16);
    hinge.rotation.z = -1.515 * falling + bounce;
    bean.pose(1, time, .55 * Math.max(stumpRustle, vineRustle) + .82 * hold(t, [fallStart, impact], .42));
    top.visible = falling > .015 || (!standing && t >= cutTimes[2]);
    clouds.position.x = patch.x + 1.3 * falling;
    const scattered = !standing && t >= fallStart + .18 && t < impact + 1.24;
    leaves.visible = scattered;
    if (scattered) leafBits.forEach((bit, i) => {
      const drift = smooth(span(t, [fallStart + .18 + i * .045, impact + 1.24]));
      const spread = .38 + i * .31, phase = i * 2.4;
      bit.position.set(spread * falling + Math.cos(phase) * drift * 1.5,
        .16 + (2.8 + i % 5 * .65) * Math.sin(Math.PI * drift), -.16 * spread + Math.sin(phase) * drift * 1.6);
      bit.rotation.set(drift * 7 + phase, phase + 3 * drift, drift * 5);
      bit.scale.set(.15 * drift, .028 * drift, .087 * drift);
    });
    const dustAge = t - impact;
    dust.visible = !standing && dustAge >= 0 && dustAge < 2.06;
    if (dust.visible) puffs.forEach((puff, i) => {
      const phase = i * 2.4, along = 1.5 + i * .51;
      const age = dustAge - .018 * (i % 8);
      const spread = smooth(age / 1.55);
      const size = (.39 + .125 * (i % 5)) * smooth(age / .18) * (1 - smooth(span(age, [.45, 1.85])));
      puff.position.set(along + Math.cos(phase) * spread * 1.48, .08 + .77 * spread + size * .24,
        -.15 * along + Math.sin(phase) * (.27 + spread * 1.27));
      puff.scale.set(size * 1.36, size * .58, size);
      puff.rotation.y = phase + spread;
    });
    const approach = smooth(span(t, [.79, 3.73]));
    const withdraw = smooth(span(t, [10.29, 11.74]));
    const spot = motherPath.progress(approach).position;
    const chopping = cutTimes.reduce((weight, beat) => weight + hold(t, [beat - .65, beat + .08], .44), 0);
    const swing = cutTimes.reduce((weight, beat) => weight + hold(t, [beat - .33, beat + .01], .33), 0);
    Object.assign(mother.travel, {
      weight: 1, x: spot[0] + (motherHome.x - spot[0]) * withdraw, z: spot[2] + (motherHome.z - spot[2]) * withdraw,
      yaw: motherHome.yaw + 3.75 * (approach - withdraw), chopping, swing,
      walk: hold(t, [.79, 3.4], .33) + hold(t, [10.29, 11.43], .31),
    });
    axe.visible = t < 10.3;
    axeTarget.setFromEuler(axeEuler.set(-.39 + .85 * swing, 0, 0));
    Object.assign(jack.travel, { weight: 1, x: jackHome.x, z: jackHome.z, yaw: jackHome.yaw, walk: 0, wave: 0,
      gaze: -.54 * hold(t, [7.62, 10], .68) });
    if (film.playing) runClear(filmAt);
    jack.update(dt);
    mother.update(dt);
    if (axe.visible && swing > 0) {
      mother.palm.worldToLocal(strikeDirection.copy(cutPoint)).sub(grip).normalize();
      strikeRotation.setFromUnitVectors(bladeEdge, strikeDirection);
      axeTarget.slerp(strikeRotation, swing);
    }
    axe.quaternion.rotateTowards(axeTarget, 6.6 * dt);
    shadows();
    const passed = replay >= 0 ? rechop.passed : film.playing ? step => was < step && storyAt >= step : clock.passed;
    if (clock.active || replay >= 0) {
      for (const beat of cutTimes) if (passed(beat)) sound('stalkChop');
      if (passed(fallStart)) sound('stalkCreak');
      if (passed(impact)) { sound('stalkFall'); henTap.onTap(); }
    }
    henTap.update(dt);
    stumpTap.update(dt);
    vineTap.update(dt);
    for (const prop of props) prop.update(dt);
  }

  // In the film Jack starts by the stalk, runs to safety and cheers at the end.
  const foot = { x: 1.5, z: -.75 };
  function runClear(at) {
    const u = smooth(span(at, [.5, 7])), heading = Math.atan2(jackHome.x - foot.x, jackHome.z - foot.z);
    const turn = Math.atan2(Math.sin(heading - jackHome.yaw), Math.cos(heading - jackHome.yaw));
    Object.assign(jack.travel, {
      x: foot.x + (jackHome.x - foot.x) * u, z: foot.z + (jackHome.z - foot.z) * u,
      yaw: jackHome.yaw + turn * (1 - smooth(span(at, [6, 8.5]))), walk: hold(at, [.5, 6.2], .8),
      wave: hold(at, [FALL_FILM.cheer, FALL_FILM.cheer + 6], .9),
    });
  }

  function rewind() {
    time = filmAt = storyAt = was = 0;
    clock.reset();
    rise.reset();
    rechop.reset();
    standing = false;
    axe.rotation.set(-.39, 0, 0);
    jack.reset();
    mother.reset();
    henTap.reset();
    stumpTap.reset();
    vineTap.reset();
    for (const prop of props) prop.reset();
  }

  const film = createFallFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(); update(0); },
  });

  function reset() {
    film.reset();
    rewind();
    clock.update(settle);
    update(0);
  }

  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    tapTargets: [jack, {
      ...mother, cinematic: () => canChop() ? RECHOP_INTRO : null,
      onTap() {
        if (canChop()) {
          standing = false;
          rechop.start();
        } else {
          mother.onTap();
        }
      },
    }, henTap, stumpTap, {
      ...vineTap, onTap() {
        if (clock.settled && !standing && !rechop.active) {
          standing = true;
          rise.start();
          sound('stalkRise');
        }
        vineTap.onTap();
      },
    }, ...props].map(toTapTarget),
    update, reset, music: MUSIC.fallingBeanstalk,
  }), { watch: film });
}
