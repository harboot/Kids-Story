import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { pulse } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createGrowthFilm, GROWTH_FILM as F } from './beanstalk-watch.js';
import { BEAN_PATCH, createBeanstalk, createStalkCloudBank, STALK_HEIGHT } from './beanstalk.js';
import { createPerson } from './characters.js';
import { createBirdhouse, createWateringBed } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { FARM_CLOSE_UPS, FARM_LAYOUT, farmGround } from './farm-scene.js';
import { createFarmSet } from './farm.js';
import { createGrowthSky } from './growth-sky.js';
import { createMagicYard, MAGIC_CLOSE_UPS } from './magic-yard.js';
import { metadata } from './metadata.js';

const patch = BEAN_PATCH;
const part = (t, range) => Math.max(0, Math.min(1, span(t, range))); // an even 0 to 1
export const BEAN_FARM_LAYOUT = { ...FARM_LAYOUT, birdhouse: { x: 3.05, z: -4.76 } };
const layout = BEAN_FARM_LAYOUT;

export const GROWTH_POSE = { position: [1.35, 4.05, 11.4], target: [.15, 1.85, -.45] };

// What happens when, in the film's own seconds (beanstalk-watch.js). People change places at
// the dark cuts.
export const GROWTH_STEPS = Object.freeze({
  enter: [F.home + .3, F.home + 4.2],
  take: [F.take + .9, F.take + 2.5],
  windUp: [F.plop - 3.4, F.plop - 1.7],
  toss: F.plop - 1.3, // the first bean leaves Mother's hand; they land one by one in the next shot
  land: F.plop + .9,
  dusk: [F.toss, F.night + 3.4],
  lampOut: [F.glow - 1.8, F.glow - .8],
  glow: [F.glow + .8, F.glow + 3.6],
  crack: F.crack + .9,
  sprout: [F.crack + 1, F.crack + 4],
  grow: [F.grow + .4, F.morning - .6],
  sunrise: [F.tall + .5, F.morning + .8],
  outside: [F.morning + .2, F.morning + 3.6],
  settle: F.end,
});
const S = GROWTH_STEPS;

// Where everyone stands: at the cottage in the evening, and by the stalk in the morning.
const JACK_TELLS = { x: .28, z: .62, yaw: -1.2 }, MOTHER_HEARS = { x: -.92, z: .2, yaw: .95 };
const MOTHER_TOSSES = { x: -.38, z: -.42, yaw: 1.7 }, JACK_WATCHES = { x: -1.32, z: .22, yaw: 1.35 };
const jackHome = { x: .85, z: -.85, yaw: 1.25 }, motherHome = { x: -.5, z: -.3, yaw: 1.1 };
const jackComes = createPathMover([[2, 0, 3.5], [1.4, 0, 1.9], [JACK_TELLS.x, 0, JACK_TELLS.z]]);
const jackWakes = createPathMover([[-1.75, 0, -1.05], [-.75, 0, -.2], [jackHome.x, 0, jackHome.z]]);
const motherWakes = createPathMover([[-2, 0, -1.05], [-1.3, 0, -.45], [motherHome.x, 0, motherHome.z]]);

export const BEANSTALK_LOOK = {
  duration: 6.4, fromPose: true, absolute: true,
  keys: [
    { t: 2.5, look: [patch.x, 8.2, patch.z], angle: -.28, distance: 10.4, height: -1.65 },
    { t: 4.1, look: [patch.x, 8.9, patch.z], angle: -.18, distance: 11.2, height: -1.8 },
  ],
};

export const GROWTH_CLOSE_UPS = Object.freeze({
  ...MAGIC_CLOSE_UPS,
  ...Object.fromEntries(['watering-can', 'apple-basket', 'chicken-feeder', 'chickens', 'well', 'windmill', 'garden'].map(id => [id, FARM_CLOSE_UPS[id]])),
});

export function growthGround(x, z) {
  if (Math.hypot(x - patch.x, z - patch.z) < 1) return STALK_HEIGHT;
  if (Math.hypot(x - layout.birdhouse.x, z - layout.birdhouse.z) < .4) return 2.21;
  return farmGround(x, z);
}

/** One magic bean, a plump kidney with a pale eye. Its material may glow. */
function beanShape(THREE) {
  const paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 2), green = (x, y) => (y > .3 ? 0xc2ea72 : 0xa4d655);
  return paint.add(ball, green, { at: [0, .03, 0], turn: [0, 0, .5], scale: [.05, .068, .046] }).add(ball, green, { at: [.028, -.03, 0], turn: [0, 0, -.3], scale: [.046, .06, .043] })
    .add(ball, 0xfff0b8, { at: [-.03, .006, .028], turn: [0, 0, .2], scale: [.014, .032, .014] }).geometry();
}

export function createBeanstalkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[2], ...GROWTH_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xffe6c6, fog: [26, 118], fogColor: 0xf4e2c6, hemisphere: [0xf4f0ea, 0xa59c70, 1.5],
    sun: { color: 0xffdca4, intensity: 2.1, position: [-6, 9, 7] },
  });
  const paintSky = createGrowthSky(THREE, scene, lights);
  const sound = createStorySound(audio);
  const context = { THREE, scene, kit, sound };
  const farm = createFarmSet(context, layout, { interactiveWindow: true });
  const magic = createMagicYard(THREE, scene, kit, sound);
  const props = [farm.cottage, farm.window, farm.pail, farm.tree, ...createFarmProps(context, layout),
    createWateringBed(context, layout.watering), createBirdhouse(context, layout.birdhouse)];
  const jack = createPerson(context, 'jack', jackHome), mother = createPerson(context, 'mother', motherHome), actors = [jack, mother];
  const beanstalk = createBeanstalk(THREE, scene, kit, patch.x, patch.z);
  const clouds = createStalkCloudBank(THREE, scene);
  const shape = beanShape(THREE), shine = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x6f9a1c, emissiveIntensity: .3 });
  const seeds = [0, 1, 2].map(i => {
    const seed = addGroup(THREE, scene, `Thrown bean ${i + 1}`), bean = new THREE.Mesh(shape, shine);
    bean.name = 'Magic bean';
    seed.add(bean);
    return seed;
  });
  const sparkles = createSparkles(THREE, scene, { count: 40, name: 'Sprout glints' });
  const base = new THREE.Vector3(patch.x, .22, patch.z), tip = new THREE.Vector3(), palm = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3();
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const accent = createActionClock(2.3), closeUps = createCloseUps();
  const glint = (at = base, amount = 11, tint = 0xe6ed9f) => sparkles.emit(at, { amount, spread: .48, speed: .65, size: .06, tint });
  const react = () => { accent.start(); glint(); sound('stalkRise'); };
  const look = createStoryTap({ plan: BEANSTALK_LOOK, ready: () => clock.settled && !accent.active && !closeUps.active,
    playing: () => accent.active, react, start() { closeUps.block(BEANSTALK_LOOK.duration); react(); } });
  let time = 0, filmAt = 0, was = 0, shot = 0, jackYaw = 0, motherYaw = 0;

  /** The story at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseStory(t, dt, cut) {
    const evening = t < F.night, tossing = t >= F.toss && evening, morning = t >= F.morning;
    const coming = jackComes.progress(.6 * smooth(span(t, S.enter)) + .4 * part(t, S.enter)), out = part(t, S.outside), waking = jackWakes.progress(.6 * smooth(out) + .4 * out);
    const following = part(t, [S.outside[0] + 1.6, S.outside[1] + 1.9]), motherOut = motherWakes.progress(.6 * smooth(following) + .4 * following);
    const jackPlace = morning ? { x: waking.position[0], z: waking.position[2] } : tossing ? JACK_WATCHES : { x: coming.position[0], z: coming.position[2] };
    const motherPlace = morning ? { x: motherOut.position[0], z: motherOut.position[2] } : tossing ? MOTHER_TOSSES : MOTHER_HEARS;
    const jackHeading = morning ? (t < S.outside[1] - .2 ? waking.yaw : t < F.end - 2.6 ? 1.75 : jackHome.yaw) : tossing ? JACK_WATCHES.yaw : t < S.enter[1] - .5 ? coming.yaw : t > F.take + 2.8 ? -.45 : JACK_TELLS.yaw;
    const motherHeading = morning ? (following < .95 ? motherOut.yaw : motherHome.yaw) : tossing ? MOTHER_TOSSES.yaw : t < S.enter[0] + 1.5 ? .6 : MOTHER_HEARS.yaw;
    if (cut) { jackYaw = jackHeading; motherYaw = motherHeading; }
    jackYaw = turnToward(jackYaw, jackHeading, dt, 2.9);
    motherYaw = turnToward(motherYaw, motherHeading, dt, 2.4);

    const cross = between(t, F.upset + .8, F.take + .4, .6), taking = between(t, S.take[0] - .7, S.take[1] + .4, .7), wow = between(t, S.outside[1] - .6, F.end - 2.4, .6), cheering = between(t, F.end - 2.8, F.end + 2, .6);
    jack.object.visible = mother.object.visible = evening || morning;
    Object.assign(jack.travel, {
      weight: 1, ...jackPlace, yaw: jackYaw, walk: 1.2 * between(t, S.enter[0], S.enter[1], .6) + 1.2 * between(t, S.outside[0], S.outside[1], .5),
      wave: between(t, F.home + 1.2, F.home + 3.6, .5), show: between(t, F.home + 4.2, S.take[1], .9), offer: .8 * taking, gaze: .6 * between(t, F.beans, F.upset, .8),
      joy: between(t, 0, F.upset + .8, .6) + cheering, sad: Math.max(between(t, F.upset + 2.4, F.toss + .4, 1), .5 * between(t, F.plop - .6, F.night, .6)),
      gasp: .9 * between(t, S.toss - .5, F.night, .4) + .9 * wow, look: .35 * between(t, F.beans + 1, F.upset, .8) - .35 * wow - .6 * cheering, lookUp: between(t, S.outside[1] - .8, F.end + 2, .8), cheer: cheering,
      talk: between(t, F.home + .6, F.home + 4.8, .4) + between(t, F.end - 2.6, F.end - .8, .4),
    });
    const wind = between(t, ...S.windUp, .8), fling = smooth(span(t, [S.toss - .45, S.toss + .05])) * (1 - smooth(span(t, [S.toss + .9, S.toss + 2])));
    Object.assign(mother.travel, {
      weight: 1, ...motherPlace, yaw: motherYaw, walk: between(t, S.outside[0] + 1.6, S.outside[1] + 1.9, .6),
      joy: between(t, 0, F.beans + .6, .8) + cheering, think: 0, gasp: .7 * between(t, F.beans + 2, F.upset + 1.2, .8) + wow * smooth(span(t, [S.outside[1] + .2, S.outside[1] + 1])), gaze: .6 * between(t, F.beans, F.upset + 1, .8),
      angry: cross + between(t, F.toss, F.plop + .5, .6), akimbo: .9 * between(t, F.upset + 1, F.take, .8), talk: between(t, F.upset + .4, F.take - .8, .4), sad: .8 * between(t, F.take + .2, F.toss, .8),
      offer: taking, lead: .5 * between(t, S.take[1] - .4, F.toss, .6) + .4 * between(t, F.toss, S.windUp[0] + .3, .7), toss: 1.25 * fling - .6 * wind * (1 - fling), reach: .3 * fling, lookUp: .7 * between(t, S.outside[1] + 1.4, F.end + 2, .9),
    });
  }

  /** The three beans: on Jack's hand, in Mother's, through the air, and glowing in the soil. */
  function showBeans(t) {
    const taken = smooth(span(t, S.take)), glow = smooth(span(t, S.glow)), gone = smooth(span(t, [S.crack, S.crack + 1.4]));
    jack.palm.getWorldPosition(palm);
    mother.palm.getWorldPosition(from);
    palm.lerp(from, taken);
    shine.emissiveIntensity = .3 + glow * (1.5 + .5 * Math.sin(t * 3.2));
    seeds.forEach((seed, i) => {
      const spread = i - 1, land = S.land + i * .75, leave = S.toss + i * .07, air = part(t, [leave, land]), size = (t < F.plop - 1.3 ? smooth(span(t, [F.home + 3.8, F.home + 5])) : 1) * (1 - gone);
      seed.visible = size > .01;
      to.set(base.x + spread * .24, .19, base.z + .3 + (i % 2) * .12);
      seed.position.set(palm.x + spread * .075, palm.y + .07 + .012 * Math.sin(t * 2.5 + i * 2), palm.z + (i % 2) * .05);
      if (air > 0) {
        if (t <= leave + dtNow) tossed[i].copy(seed.position);
        seed.position.copy(tossed[i]).lerp(to, air);
        seed.position.y = tossed[i].y * (1 - air) + to.y * air + (1.5 + .3 * i) * 4 * air * (1 - air);
        const hop = part(t, [land, land + .5]);
        seed.position.y += .12 * Math.sin(Math.PI * hop) - .05 * smooth(span(t, [land + .5, land + 1.1]));
      }
      seed.rotation.set(0, i * 1.1, air * (5 + i) + i * .8);
      seed.scale.setScalar(Math.max(.001, size * (air >= 1 ? 1.35 : 1)));
    });
  }
  const tossed = seeds.map(() => new THREE.Vector3());
  let dtNow = 0;

  // The story, played by the film (beanstalk-watch.js); at rest the stalk has grown.
  function update(dt) {
    time += dt;
    dtNow = Math.max(dt, 1 / 60);
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt), telling = film.playing || clock.active;
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    const growth = telling ? .05 * smooth(span(t, S.sprout)) + .95 * (.45 * smooth(span(t, S.grow)) + .55 * part(t, S.grow)) : 1;
    if (telling) {
      const now = film.shots.filter(({ at }) => at <= t).length;
      paintSky(.45 * smooth(span(t, [S.dusk[0], F.night])) + .55 * smooth(span(t, [F.night, S.dusk[1]])), smooth(span(t, S.sunrise)));
      farm.lamp(.95 * between(t, F.toss, S.lampOut[1], 1));
      poseStory(t, dt, now !== shot);
      shot = now;
    } else {
      paintSky(1, 1);
      for (const actor of actors) { actor.object.visible = true; resetTravel(actor.travel); }
      Object.assign(jack.travel, { weight: 1, ...jackHome, joy: 1, lookUp: .75, look: .3 });
      Object.assign(mother.travel, { weight: 1, ...motherHome, joy: .7, lookUp: .55, look: .2 });
    }
    const inspecting = accent.update(dt);
    beanstalk.pose(growth, time, inspecting < 0 ? 0 : pulse(inspecting / 2.3) ** 2);
    clouds.position.x = patch.x + .26 * Math.sin(time * .18);
    clouds.visible = growth > .5;
    clouds.scale.setScalar(Math.max(.001, smooth(span(growth, [.5, .85]))));
    closeUps.update(dt);
    for (const actor of actors) actor.update(dt);
    if (telling) {
      showBeans(t);
      if (passed(F.beans + 1)) glint(palm, 7, 0xffec97);
      if (passed(S.toss)) sound('beanToss');
      for (const i of [0, 1, 2]) if (passed(S.land + i * .75)) { sound('wormPop'); glint(to.set(base.x + (i - 1) * .24, .25, base.z + .3), 4, 0xb98a62); }
      for (const at of [1.5, 3.4, 5]) if (passed(F.glow + at)) glint(base, 9, 0xd8f58a);
      if (passed(S.crack)) { glint(); sound('soilCrack'); }
      if (passed(S.grow[0])) { glint(base, 14); sound('stalkRise'); }
      for (const at of [2, 4, 7, 9]) if (passed(F.grow + at)) glint(tip.set(patch.x, growth * STALK_HEIGHT, patch.z + .4), 9);
    } else for (const seed of seeds) seed.visible = false;
    for (const prop of props) prop.update(dt);
    magic.update(dt, !telling);
    sparkles.update(dt);
    shadows?.update(dt);
  }

  function rewind() {
    time = filmAt = was = shot = 0;
    clock.reset(); accent.reset(); look.reset(); closeUps.reset(); shadows?.reset();
    for (const actor of actors) actor.reset();
    for (const prop of props) prop.reset();
    farm.lamp(0);
    sparkles.clear();
    magic.reset();
  }

  const film = createGrowthFilm({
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
  const calm = target => ({ ...target, cinematic: () => (film.playing ? null : target.cinematic()) });
  const targets = [jack, mother, calm({ ...beanstalk, onTap: look.onTap, cinematic: look.cinematic }),
    ...[...props, ...magic.props].map(prop => (GROWTH_CLOSE_UPS[prop.id] ? calm({ ...prop, ...closeUps.target(GROWTH_CLOSE_UPS[prop.id], prop.onTap) }) : prop))];
  return Object.assign(template.complete({ tapTargets: targets.map(toTapTarget), update, reset, music: MUSIC.beanstalk }), { watch: film });
}
