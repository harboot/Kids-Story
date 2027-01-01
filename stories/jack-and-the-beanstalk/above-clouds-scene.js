import { createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { CLOUD_FILM as F, createCloudFilm } from './above-clouds-watch.js';
import { createPerson } from './characters.js';
import { BRIDGE_HEIGHT, CLOUD_GATE_Z, createCloudCastle, SKY_VINE } from './cloud-castle.js';
import { CLOUD_CLOSE_UPS, createCloudGags } from './cloud-gags.js';
import { reactiveProp } from './farm-activities.js';
import { metadata } from './metadata.js';
import { createSkyVine } from './sky-vine.js';

const home = { x: -.25, z: .46, yaw: 2.05 };
const ON_VINE = { x: -1.92, z: 2.76, yaw: -1.79 }, AT_DOOR = { x: .62, z: -3.66 };
const bridgePath = createPathMover([[ON_VINE.x, 0, ON_VINE.z], [-1.15, 0, 2.3], [-.45, 0, 1.5], [home.x, 0, home.z]]);
const onward = createPathMover([[home.x, 0, home.z], [-.1, 0, -.7], [0, 0, -1.5]]);
const toDoor = createPathMover([[0, 0, -1.5], [.3, 0, -2.6], [AT_DOOR.x, 0, AT_DOOR.z]]);
const inside = createPathMover([[AT_DOOR.x, 0, AT_DOOR.z], [.78, 0, -4.7], [.72, 0, -6.6]]);
export const CLOUD_POSE = { position: [5.6, 9.5, 14.25], target: [0, 6.23, -3.0] };

// What happens when, in the film's own seconds (above-clouds-watch.js).
export const CLOUD_STEPS = Object.freeze({
  // [from, to, height before, height after]: he rests between the pulls.
  pulls: [[F.climb, F.brave - .3, .1, 1.72], [F.brave + 4.2, F.puff + .8, 1.72, 2.16], [F.push + 3.2, F.castle - .8, 2.16, BRIDGE_HEIGHT]],
  cloudComes: [F.puff + .2, F.puff + 2.4],
  brush: [F.push + .8, F.push + 2.6],
  path: [F.path + .4, F.path + 5.6],
  onward: [F.wonder - .2, F.wonder + 2.6],
  toDoor: [F.door + .2, F.door + 5],
  thumps: [F.thump + .8, F.thump + 2.1, F.thump + 3.4],
  open: [F.inside + .3, F.inside + 2.2],
  enter: [F.inside + 2.2, F.end - .9],
  settle: F.end,
});
const S = CLOUD_STEPS;
export const CASTLE_LOOK = {
  duration: 7.1, fromPose: true, absolute: true,
  keys: [
    { t: 2.7, look: [0, 5.24, CLOUD_GATE_Z], angle: .27, distance: 8.57, height: 2.39 },
    { t: 4.52, look: [.05, 6.1, -6.01], angle: .36, distance: 9.62, height: 2.25 },
  ],
};

export function cloudGround(x, z) {
  if (Math.abs(x) < 5.68 && Math.abs(z + 7.85) < 2.45) return 12.85;
  if (Math.abs(x) < 2.5 && Math.abs(z + 5) < .9) return 4.3; // the court and its curiosities
  if (Math.abs(x + .18) < 1.37 && Math.abs(z + 1.61) < 4.23) return 3.82;
  if (Math.hypot(x - SKY_VINE.x, z - SKY_VINE.z) < 1) return 5.4;
  return .15;
}

const part = (t, range) => Math.max(0, Math.min(1, span(t, range))); // an even 0 to 1
const stroll = (t, range) => .5 * smooth(span(t, range)) + .5 * part(t, range);

/** The climb: the stalk, the cloud that drifts into his face, and the last cloud he steps on. */
function createCloudClimb(THREE, scene, kit, sound) {
  const vine = createSkyVine(THREE, scene, kit, sound), ball = new THREE.IcosahedronGeometry(1, 2);
  const cloud = addGroup(THREE, scene, 'Jack’s face cloud', -.68, 4.45, 2.14), puff = createPainter(THREE), step = createPainter(THREE);
  const soft = (x, y) => (y < -.4 ? 0xdbe2ee : y < .1 ? 0xf3f2f3 : 0xffffff);
  for (const [x, y, z, r] of [[-.5, -.08, 0, .46], [-.08, .09, 0, .6], [.44, -.04, 0, .46], [.15, .24, -.1, .4], [-.3, .22, -.05, .38], [.8, -.12, 0, .26], [-.86, -.14, 0, .25]]) puff.add(ball, soft, { at: [x, y, z], scale: [r, .68 * r, .7 * r] });
  puff.mesh('Soft puffs', cloud);
  for (const [x, y, z, r] of [[-1.2, 2.86, 2.3, .6], [-.85, 2.7, 2.75, .5], [-1.35, 2.62, 1.85, .5], [-1.05, 2.45, 2.35, .85]]) step.add(ball, soft, { at: [x, y, z], scale: [r, .36, r * .9] });
  step.mesh('Cloud beside the bridge', addGroup(THREE, scene, 'Cloud step'));
  const puffs = createSparkles(THREE, scene, { count: 32, name: 'Cloud flecks' }), puffPoint = new THREE.Vector3();
  const flecks = (amount = 9) => puffs.emit(cloud.getWorldPosition(puffPoint), { amount, spread: .66, size: .083, life: .9, speed: .47, tint: 0xfffdf8 });
  const cloudTap = reactiveProp('cloud-puff', cloud, createHitBox(THREE, cloud, { radius: .7, y: .01 }),
    () => { flecks(); sound('skyPuff'); },
    weight => { cloud.scale.set(1 + .24 * weight, 1 - .26 * weight, 1 + .12 * weight); },
    () => { cloud.scale.setScalar(1); });
  return {
    cloud, cloudTap, flecks, leafTap: vine.leafTap,
    update(dt, time) { puffs.update(dt); vine.update(time); },
    reset() { puffs.clear(); },
  };
}

export function createAboveCloudsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes[3], ...CLOUD_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xcfe6f4, fog: [30, 122], fogColor: 0xe9eff5,
    hemisphere: [0xf3f6ff, 0xc9cbd8, 1.5],
    sun: { color: 0xffe6bd, intensity: 2.05, position: [-7, 13, 9] },
  });
  addSkyDome(THREE, scene, { top: 0x5ea9e6, horizon: 0xf3f0ee, below: 0xe9eff5, radius: 104 });
  const sound = createStorySound(audio);
  const castle = createCloudCastle(THREE, scene, kit, sound);
  const climb = createCloudClimb(THREE, scene, kit, sound);
  const jack = createPerson({ THREE, scene, kit, sound }, 'jack', home);
  const props = [climb.leafTap, climb.cloudTap, castle.doorTap];
  const gags = createCloudGags(THREE, scene, kit, sound);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const look = createActionClock(3.1), closeUps = createCloseUps();
  const sceneTap = createStoryTap({ plan: CASTLE_LOOK, ready: () => clock.settled && !look.active && !jack.busy && !closeUps.active,
    playing: () => look.active, react: jack.onTap, start() { look.start(); closeUps.block(CASTLE_LOOK.duration); sound('skyReveal'); } });
  let time = 0, filmAt = 0, was = 0, shot = 0, jackYaw = 0;

  /** The story at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseStory(t, dt, cut) {
    const onVine = t < F.castle;
    let height = S.pulls[0][2];
    for (const [from, to, low, high] of S.pulls) height += (high - low) * (.35 * smooth(span(t, [from, to])) + .65 * part(t, [from, to]));
    const place = onVine ? null : t < S.onward[0] ? bridgePath.progress(stroll(t, S.path)) : t < F.door ? onward.progress(stroll(t, S.onward)) : t < F.inside ? toDoor.progress(stroll(t, S.toDoor)) : inside.progress(stroll(t, S.enter));
    const moving = [S.path, S.onward, S.toDoor, S.enter].find(([from, to]) => t > from && t < to);
    const heading = onVine ? ON_VINE.yaw : t < S.path[0] ? 2.6 : moving ? place.yaw : t < F.door ? 2.75 : t < F.thump ? Math.PI : 2.75;
    if (cut) jackYaw = heading;
    jackYaw = turnToward(jackYaw, heading, dt, 2.6);
    const rest = S.pulls.slice(0, 2).reduce((sum, [, to], i) => sum + between(t, to, S.pulls[i + 1][0], .8), 0), fright = S.thumps.reduce((sum, at) => sum + between(t, at - .05, at + 1, .3), 0);
    const tiptoe = between(t, ...S.enter, .5), brush = between(t, S.brush[0] - .5, S.brush[1], .5), awe = between(t, F.castle + .8, F.path, .9);
    Object.assign(jack.travel, {
      weight: 1, x: onVine ? ON_VINE.x : place.position[0], z: onVine ? ON_VINE.z : place.position[2], yaw: jackYaw,
      climb: onVine ? 1 : 0, walk: moving ? between(t, ...moving, .5) * (t > F.inside ? .75 : 1) : 0, toss: .9 * brush,
      look: (onVine ? .45 * between(t, 0, F.brave, 1) + .5 * rest + .4 * between(t, F.push, F.castle - 1, .8) : 0) - .55 * between(t, F.thump - .1, F.inside + .4, .7) - .35 * between(t, F.inside + .2, S.enter[0], .6),
      lookUp: .5 * between(t, F.climb + .6, F.hands + 2, 1) + .5 * between(t, F.push + 3, F.castle - .5, .8) + .9 * awe + .7 * between(t, F.wonder + 1.4, F.door, .8) + between(t, F.door + 2.8, F.thump, .9),
      gaze: 1.5 * between(t, F.brave + .6, F.brave + 2.4, .5), gasp: .7 * between(t, F.brave + .9, F.brave + 3, .6) + .8 * between(t, S.cloudComes[1] - .5, F.push + .4, .5) + .9 * awe + fright,
      joy: between(t, F.climb, F.brave, 1) + between(t, F.push + 1, F.castle, .8) + between(t, F.path, F.wonder, .8), think: between(t, F.wonder + 2.4, F.door - .2, .8),
      talk: between(t, F.brave + 3, F.brave + 5, .4) + between(t, F.wonder + 2.6, F.door - 1, .4), crouch: .22 * tiptoe + .2 * fright, sad: .3 * tiptoe,
    });
    jack.object.position.y = onVine ? height : BRIDGE_HEIGHT;
    return height;
  }

  // The story, played by the film (above-clouds-watch.js); at rest he is on the bridge.
  const face = new THREE.Vector3(), aside = new THREE.Vector3(1.85, 4.74, 1.85);
  function update(dt) {
    time += dt;
    const before = was, t = film.playing ? (was = filmAt) : clock.update(dt), telling = film.playing || clock.active;
    const passed = film.playing ? step => before < step && t >= step : clock.passed;
    const examining = look.update(dt);
    if (telling) {
      const now = film.shots.filter(({ at }) => at <= t).length, height = poseStory(t, dt, now !== shot);
      shot = now;
      const near = smooth(span(t, S.cloudComes)), sweep = smooth(span(t, S.brush));
      face.set(ON_VINE.x + .15, Math.min(height, 2.16) + 1.33, ON_VINE.z + .3);
      climb.cloud.position.set(.6, 3.7, 3.6).lerp(face, near).lerp(aside, sweep);
      climb.cloud.scale.setScalar(.62 + .38 * (1 - near * (1 - sweep)));
      const shaking = S.thumps.reduce((sum, at) => sum + between(t, at - .05, at + .55, .25), 0);
      castle.gate(smooth(span(t, S.open)), shaking, t);
      if (passed(F.hands + 1)) sound('skyLeaf');
      if (passed(S.cloudComes[1] - .3)) { climb.flecks(); sound('skyPuff'); }
      if (passed(S.brush[0] + .4)) climb.flecks(14);
      if (passed(F.castle + .3)) sound('skyReveal');
      if (passed(S.path[0])) sound('steps');
      for (const at of S.thumps) if (passed(at)) sound('cloudThump');
      if (passed(S.open[0])) sound('door');
    } else {
      resetTravel(jack.travel);
      Object.assign(jack.travel, { weight: 1, ...home, joy: .7, look: .3, lookUp: .45 + .5 * (examining < 0 ? 0 : hold(examining, [0, 2.15], .65)) });
      jack.object.position.y = BRIDGE_HEIGHT;
      climb.cloud.position.set(aside.x, aside.y + .07 * Math.sin(time * 1.1), aside.z);
    }
    closeUps.update(dt);
    jack.update(dt);
    if (!telling) for (const prop of props) prop.update(dt);
    climb.update(dt, time);
    castle.update(time);
    gags.update(dt, !telling);
    shadows?.update(dt);
  }

  function rewind() {
    time = filmAt = was = shot = 0;
    clock.reset(); look.reset(); sceneTap.reset(); closeUps.reset(); shadows?.reset();
    climb.reset(); gags.reset(); jack.reset();
    for (const prop of props) prop.reset();
    climb.cloud.scale.setScalar(1);
    castle.gate(0, 0, 0);
  }

  const film = createCloudFilm({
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
  shadows = createSunShadows({ THREE, scene }, sun, { center: [-.3, -1.6], half: 8.8, height: 3.2, intensity: .5, keep: node => !/cloud|puff/i.test(`${node.name} ${node.parent?.name}`) });
  const calm = target => ({ ...target, cinematic: () => (film.playing ? null : target.cinematic()) });
  const near = prop => (CLOUD_CLOSE_UPS[prop.id] ? calm({ ...prop, ...closeUps.target(CLOUD_CLOSE_UPS[prop.id], prop.onTap) }) : prop);
  return Object.assign(template.complete({
    tapTargets: [calm({ ...jack, onTap: sceneTap.onTap, cinematic: sceneTap.cinematic }), ...[...props, ...gags.props].map(near)].map(toTapTarget),
    update, reset, music: MUSIC.aboveClouds,
  }), { watch: film });
}
