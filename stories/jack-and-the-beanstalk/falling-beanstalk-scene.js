import { createAxeSwing } from './axe.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createFallFilm, FALL_FILM as F } from './falling-beanstalk-watch.js';
import { BEAN_PATCH, createBeanstalk, createBeanStump, createStalkCloudBank } from './beanstalk.js';
import { BEAN_FARM_LAYOUT } from './beanstalk-scene.js';
import { createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { FARM_CLOSE_UPS, farmGround } from './farm-scene.js';
import { createWateringBed, reactiveProp } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { createGrowthSky } from './growth-sky.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { metadata } from './metadata.js';

const patch = BEAN_PATCH;
export const FIELD_LAYOUT = {
  ...BEAN_FARM_LAYOUT, tree: { x: 6.3, z: 2.7 }, windmill: { x: 7.3, z: -7.6 },
  garden: { x: 5, z: -5.55 }, birdhouse: { x: 3, z: -5.3 },
};
const layout = FIELD_LAYOUT;
const jackHome = { x: .14, z: 1.65, yaw: .5 }, motherHome = { x: 1.3, z: .75, yaw: -.1 };
const CHOP_YAW = 2.82; // she faces the stalk
const motherPath = createPathMover([[motherHome.x, 0, motherHome.z], [1.72, 0, -.05], [1.86, 0, -.86]]);
// In the film: they talk, she comes from the cottage with the axe, he runs clear, they hug.
const fetches = createPathMover([[-1.95, 0, -1.0], [-.5, 0, -.72], [.9, 0, -.72], [1.86, 0, -.86]]);
const runsClear = createPathMover([[1.45, 0, -.2], [.95, 0, .85], [jackHome.x, 0, jackHome.z]]);
const JACK_ASKS = { x: 1.05, z: .6, yaw: -1.25 }, MOTHER_LISTENS = { x: .12, z: .32, yaw: 1.2 };
const JACK_HUGS = { x: 1.1, z: 1.45, yaw: -1.5 }, MOTHER_HUGS = { x: .55, z: 1.27, yaw: 1 };

// The chop, once when a tap asks for it (its own 13.6 s) and once in the film's seconds.
const settle = 13.6;
const REPLAY = { approach: [.79, 3.73], cuts: [4.56, 5.79, 7.02], sway: [5.9, 7.44], fall: [7.44, 10.24], leaves: [7.62, 11.48], withdraw: [10.29, 11.74] };
export const FALL_STEPS = Object.freeze({
  cuts: [F.chop + 2.6, F.chips + 1.5, F.chips + 3.7], sway: [F.creak + .3, F.fall + .2], fall: [F.fall + .2, F.thud + .5], leaves: [F.fall + 1, F.sky + .4],
  approach: [F.axe + .2, F.axe + 5.4], axe: { from: F.axe, away: F.leaves }, clear: [F.clear + 1.3, F.clear + 4.4],
});
const close = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, arrive: 1.4, back: 1.5 });
export const FALL_CLOSE_UPS = Object.freeze({
  'bean-stump': close([2.25, .55, -1.5], .05, 3.4, 1.5), 'golden-hen': close([-.67, .6, 1.4], .15, 3.2, 1.6),
});
const NEAR_FARM = ['apple-basket', 'chicken-feeder', 'chickens', 'well', 'watering-can'];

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
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xffe6c6, fog: [26, 118], fogColor: 0xf4e2c6, hemisphere: [0xf4f0ea, 0xa59c70, 1.5],
    sun: { color: 0xffdca4, intensity: 2.1, position: [-6, 9, 7] },
  });
  createGrowthSky(THREE, scene, lights)(0, 0); // the warm evening sky of scene 3
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const farm = createFarmSet(context, layout);
  const props = [farm.cottage, farm.pail, farm.tree, ...createFarmProps(context, layout), createWateringBed(context, layout.watering)];
  const jack = createPerson(context, 'jack', jackHome);
  const mother = createPerson(context, 'mother', motherHome);
  const { hen, henTap, flap } = createGoldenHen(THREE, scene, kit, sound, { x: -.67, y: 0, z: 1.4 });
  hen.rotation.y = .48;
  const bean = createBeanstalk(THREE, scene, kit, patch.x, patch.z);
  const clouds = createStalkCloudBank(THREE, scene, kit);
  const hinge = addGroup(THREE, bean.object, 'Beanstalk fall pivot', 0, .49, .19, .15);
  hinge.add(bean.stalk);
  bean.stalk.position.set(0, 0, -.19);

  const { stump, top } = createBeanStump(THREE, bean.object);
  const cutPoint = new THREE.Vector3(patch.x + .06, .56, patch.z + .49);
  const axe = createAxeSwing(THREE, kit, mother, cutPoint,
    { position: motherPath.progress(1).position.slice(), yaw: CHOP_YAW });
  const chips = createSparkles(THREE, scene, { count: 40, name: 'Flying chips' });
  // Loose leaves and dust: one draw call each, placed every frame while they show.
  const cloudOf = (name, shape, tones, count) => {
    const group = addGroup(THREE, bean.object, name), many = new THREE.InstancedMesh(shape, new THREE.MeshLambertMaterial({ flatShading: true, side: THREE.DoubleSide }), count), tint = new THREE.Color();
    many.name = `${name} pieces`; many.frustumCulled = false;
    for (let i = 0; i < count; i++) many.setColorAt(i, tint.set(tones[i % tones.length]));
    group.add(many);
    return { group, many, count };
  };
  const leaves = cloudOf('Falling leaves', new THREE.SphereGeometry(1, 7, 3).scale(.17, .02, .09), [0x8fc455, 0xb9d668, 0x6fa84a, 0xd6df7a], 44);
  const dust = cloudOf('Impact dust', new THREE.IcosahedronGeometry(1, 1), [0xccab7e, 0xdfc397, 0xe6cea6], 26);
  const dummy = new THREE.Object3D();
  const put = ({ many }, i) => { dummy.updateMatrix(); many.setMatrixAt(i, dummy.matrix); many.instanceMatrix.needsUpdate = true; };
  const clock = createStoryClock({ settle: F.end, reducedMotion });
  const riseSeconds = 2.15;
  const rise = createActionClock(riseSeconds);
  const rechop = createActionClock(settle);
  let standing = false;
  const closeUps = createCloseUps();
  const canChop = () => !film.playing && clock.settled && standing && !rise.active && !rechop.active && !closeUps.active;
  // The story, played by the film (falling-beanstalk-watch.js); at rest the stalk is down.
  let time = 0, stumpRustle = 0, vineRustle = 0, filmAt = 0, was = 0, shot = 0, jackYaw = 0, motherYaw = 0;
  const stumpTap = reactiveProp('bean-stump', stump, createHitBox(THREE, stump, { radius: .65, y: .29 }),
    () => sound('leaves'), weight => { stumpRustle = weight; }, () => { stumpRustle = 0; });
  const vineTap = reactiveProp('fallen-vine', hinge, undefined, () => sound('leaves'),
    weight => { vineRustle = weight; }, () => { vineRustle = 0; });

  const part = (t, range) => Math.max(0, Math.min(1, span(t, range)));
  const even = (t, range) => .4 * smooth(span(t, range)) + .6 * part(t, range);

  /** What the chop does to the stalk, the leaves and the dust at `t` seconds of the steps `T`. */
  function poseFall(T, t, rising) {
    const [starts, impact] = T.fall, chopped = !standing && t >= T.cuts[2];
    const falling = standing ? 1 - smooth(rising < 0 ? 1 : rising / riseSeconds) : part(t, T.fall) ** 2.1; // it gathers speed
    const bounce = falling < 1 || standing ? 0 : .05 * Math.max(0, 1 - (t - impact) / .9) * Math.abs(Math.sin((t - impact) * 7));
    const sway = standing ? 0 : between(t, T.sway[0], T.sway[1] + .6, .8) * (1 - falling);
    hinge.rotation.z = -1.515 * falling + bounce + .022 * sway * Math.sin(t * 2.6);
    bean.pose(1, time, .55 * Math.max(stumpRustle, vineRustle) + .82 * hold(t, [starts, impact], .42) + .5 * sway);
    top.visible = falling > .015 || chopped;
    clouds.position.x = patch.x + 1.3 * falling;
    leaves.group.visible = !standing && t >= T.leaves[0] && t < T.leaves[1];
    if (leaves.group.visible) for (let i = 0; i < leaves.count; i++) {
      const long = T.leaves[1] - T.leaves[0], own = part(t, [T.leaves[0] + (i % 9) * .05 * long, T.leaves[1] - (i % 5) * .04 * long]), phase = i * 2.4, size = Math.min(1, own * 9) * Math.min(1, (1 - own) * 12);
      const up = Math.sin(Math.PI * Math.min(1, own * 1.9) / 2), along = .5 + (i % 15) * .62 * Math.min(1, falling + .25); // thrown up, then floating down
      dummy.position.set(along + Math.cos(phase) * own * 1.7 + .3 * Math.sin(t * 1.9 + phase), .14 + (2.5 + (i % 5) * .7) * up * (1 - own ** 1.6), -.15 * along + Math.sin(phase) * own * 2.1 + .25 * Math.cos(t * 1.6 + phase));
      dummy.rotation.set(Math.sin(t * 2.2 + phase) * .9, phase + own * 5, Math.cos(t * 1.8 + phase) * .9);
      dummy.scale.setScalar(Math.max(.001, size));
      put(leaves, i);
    }
    const dustAge = t - impact;
    dust.group.visible = !standing && dustAge >= 0 && dustAge < 2.06;
    if (dust.group.visible) for (let i = 0; i < dust.count; i++) {
      const phase = i * 2.4, along = 1.5 + i * .43, age = dustAge - .018 * (i % 8), spread = smooth(age / 1.55);
      const size = (.39 + .125 * (i % 5)) * smooth(age / .18) * (1 - smooth(span(age, [.45, 1.85])));
      dummy.position.set(along + Math.cos(phase) * spread * 1.48, .08 + .77 * spread + size * .24, -.15 * along + Math.sin(phase) * (.27 + spread * 1.27));
      dummy.scale.set(Math.max(.001, size * 1.36), Math.max(.001, size * .58), Math.max(.001, size));
      dummy.rotation.set(0, phase + spread, 0);
      put(dust, i);
    }
  }

  /** The people of the film at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseStory(t, dt, cut) {
    const S = FALL_STEPS, talking = t < F.axe, hugging = t >= F.hug, home = t >= F.sky;
    const way = fetches.progress(even(t, S.approach)), run = runsClear.progress(even(t, S.clear));
    const mum = talking ? MOTHER_LISTENS : hugging ? MOTHER_HUGS : home ? motherHome : { x: way.position[0], z: way.position[2], yaw: t < S.approach[1] - .4 ? way.yaw : t >= F.clear && t < F.chop ? -.55 : t >= F.leaves ? -.2 : CHOP_YAW };
    const boy = talking ? JACK_ASKS : hugging ? JACK_HUGS : { x: run.position[0], z: run.position[2], yaw: t < S.clear[0] - .2 ? 2.2 : t < S.clear[1] - .3 ? run.yaw : t < F.leaves ? 1.9 : jackHome.yaw };
    if (cut) { jackYaw = boy.yaw; motherYaw = mum.yaw; }
    jackYaw = turnToward(jackYaw, boy.yaw, dt, 3.2);
    motherYaw = turnToward(motherYaw, mum.yaw, dt, 2.6);
    const hug = smooth(span(t, [F.hug + .3, F.hug + 1.5])), chopping = S.cuts.reduce((sum, at) => sum + between(t, at - .1, at + .7, .25), 0);
    Object.assign(jack.travel, { weight: 1, x: boy.x, z: boy.z, yaw: jackYaw, walk: 1.3 * between(t, ...S.clear, .4),
      point: .9 * between(t, F.plan + 1, F.plan + 4, .6), talk: between(t, F.plan + .5, F.plan + 4, .4) + between(t, F.cheer + .5, F.cheer + 2.6, .4),
      gasp: .6 * between(t, 0, F.axe, .6) + .9 * between(t, F.creak, F.leaves - 1, .6), startled: .5 * between(t, FALL_STEPS.fall[1], FALL_STEPS.fall[1] + 1, .3), lookUp: between(t, F.creak, F.thud - .5, .9) + .8 * between(t, F.sky, F.cheer, .8),
      look: .45 * between(t, .5, F.axe, .8) + .5 * hug - .35 * between(t, F.clear + .1, S.clear[0], .5) - .3 * between(t, F.chop, F.creak, .8), joy: between(t, F.leaves, F.end + 1, .6), cheer: between(t, F.cheer + .3, F.hug - .1, .5), hug, crouch: .1 * chopping });
    Object.assign(mother.travel, { weight: 1, x: mum.x, z: mum.z, yaw: motherYaw, walk: 1.05 * between(t, ...S.approach, .5),
      nod: between(t, F.plan + 3.6, F.plan + 5.8, .5), gasp: .7 * between(t, F.plan + .8, F.plan + 3.2, .6), talk: between(t, F.clear + .3, F.clear + 2.4, .4), look: .3 * between(t, F.cheer, F.hug, .6),
      lookUp: .8 * between(t, F.creak + .5, F.thud - .5, .9) + .8 * between(t, F.sky, F.cheer, .8), joy: between(t, F.leaves, F.end + 1, .6), cheer: .8 * between(t, F.cheer + 1, F.hug - .1, .6), hug, crouch: .32 * hug, gaze: .5 * hug });
  }

  /** At rest, and while a tap plays the chop again. */
  function posePlay(t) {
    const approach = t < 0 ? 0 : smooth(span(t, REPLAY.approach)), withdraw = t < 0 ? 0 : smooth(span(t, REPLAY.withdraw)), spot = motherPath.progress(approach).position;
    resetTravel(jack.travel); resetTravel(mother.travel);
    Object.assign(mother.travel, { weight: 1, x: spot[0] + (motherHome.x - spot[0]) * withdraw, z: spot[2] + (motherHome.z - spot[2]) * withdraw,
      yaw: motherHome.yaw + (CHOP_YAW - motherHome.yaw) * (approach - withdraw), walk: t < 0 ? 0 : hold(t, [REPLAY.approach[0], 3.4], .33) + hold(t, [REPLAY.withdraw[0], 11.43], .31), joy: 1 });
    Object.assign(jack.travel, { weight: 1, ...jackHome, joy: 1, lookUp: t < 0 ? 0 : hold(t, [5.9, 10], .68), cheer: t < 0 ? 0 : hold(t, [11.2, 13.2], .5) });
  }

  // The story, played by the film (falling-beanstalk-watch.js); at rest the stalk is down.
  function update(dt) {
    time += dt;
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt), telling = film.playing || clock.active;
    const replay = rechop.update(dt), rising = rise.update(dt), again = replay >= 0;
    const T = again ? REPLAY : FALL_STEPS, now = again ? replay : telling ? t : Infinity;
    if (now === Infinity) poseFall(FALL_STEPS, F.end, rising); else poseFall(T, now, rising);
    if (telling) {
      const shots = film.shots.filter(({ at }) => at <= t).length;
      poseStory(t, dt, shots !== shot);
      shot = shots;
    } else posePlay(replay);
    closeUps.update(dt);
    jack.update(dt);
    mother.update(dt);
    if (now === Infinity) axe.pose(F.end, T.cuts, false, FALL_STEPS.axe); else axe.pose(now, T.cuts, again, again ? {} : FALL_STEPS.axe);
    const passed = again ? rechop.passed : film.playing ? step => before < step && t >= step : clock.passed;
    if (telling || again) {
      for (const beat of T.cuts) if (passed(beat)) { sound('stalkChop'); chips.emit(cutPoint, { amount: 11, spread: .3, speed: 1.5, size: .07, life: .8, tint: 0xf0d79a }); }
      if (passed(T.fall[0])) sound('stalkCreak');
      if (passed(T.fall[1])) { sound('stalkFall'); henTap.onTap(); }
    }
    henTap.update(dt);
    flap(time, telling ? between(t, FALL_STEPS.fall[1], FALL_STEPS.fall[1] + 2, .4) + .7 * between(t, F.cheer + .5, F.hug, .5) : 0);
    stumpTap.update(dt);
    vineTap.update(dt);
    for (const prop of props) prop.update(dt);
    chips.update(dt);
    shadows?.update(dt);
  }

  function rewind() {
    time = filmAt = was = shot = 0;
    closeUps.reset(); shadows?.reset(); chips.clear();
    clock.reset();
    rise.reset();
    rechop.reset();
    standing = false;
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
    clock.update(F.end);
    update(0);
  }

  let shadows = null;
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [4.6, -.8], half: 11.5, height: .6, intensity: .5 });
  const near = prop => {
    const plan = FALL_CLOSE_UPS[prop.id] ?? (NEAR_FARM.includes(prop.id) ? FARM_CLOSE_UPS[prop.id] : null);
    if (!plan) return prop;
    const { cinematic, onTap } = closeUps.target(plan, prop.onTap);
    return { ...prop, onTap, cinematic: () => (film.playing || rechop.active || rise.active ? null : cinematic()) };
  };
  return Object.assign(template.complete({
    tapTargets: [jack, {
      ...mother, cinematic: () => canChop() ? RECHOP_INTRO : null,
      onTap() {
        if (canChop()) {
          standing = false;
          rechop.start();
          closeUps.block(settle);
        } else {
          mother.onTap();
        }
      },
    }, near(henTap), near(stumpTap), {
      ...vineTap, onTap() {
        if (clock.settled && !standing && !rechop.active) {
          standing = true;
          rise.start();
          sound('stalkRise');
        }
        vineTap.onTap();
      },
    }, ...props.map(near)].map(toTapTarget),
    update, reset, music: MUSIC.fallingBeanstalk,
  }), { watch: film });
}
