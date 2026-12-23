import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { BRIDGE, bridgeDeck, buildBridge } from './bridge.js';
import { createValleyCharacter } from './characters.js';
import { createLakeWeather, floodHeight } from './lake-weather.js';
import { metadata } from './metadata.js';
import { createValley, hillHeight, riverLevel, valleyGround } from './valley.js';

// Scene 8: heavy rain. Ibu and Samosir hurry across the bamboo bridge (the camera ahead
// of them, so their faces show), Ibu glances over her shoulder and waves him on, and they
// climb the first slope of the hill, seen from the side with the flooding river behind them.
export const FLOOD_TIMELINE = Object.freeze({ storm: [-1, 0], calm: [99, 100], flood: [4.6, 9.9], clear: [99, 100], from: riverLevel, to: .78 });
export const FLOOD_STEPS = Object.freeze({ run: [.3, 7.6], lookBack: [3.2, 4.6], turn: [7.8, 8.8], settle: 10.6 });
const S = FLOOD_STEPS;
const { x: bx, z: bz } = BRIDGE;
const path = createPathMover([[bx - 3.9, 0, bz + .35], [bx - 1.88, .205, bz], [bx + 1.98, .205, bz], [6.3, 0, -5.3], [8.0, 0, -7.4], [9.3, 0, -8.7]]);
const GAP = .95; // Samosir runs this far behind Ibu.
const LOOK_YAW = -.75; // at the end both turn back to look at the flooded valley.
export const FLOOD_POSE = { position: [4.2, 4.6, 1.6], target: [6.6, 2.4, -6.8] };
export const FLOOD_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [bx - 2.6, 1.0, bz + .2], angle: 1.25, distance: 4.0, height: 1.2 },
    { t: 2.8, look: [bx + .6, 1.1, bz], angle: 1.3, distance: 3.8, height: 1.0 },
    { t: 4.6, look: [bx + 2.8, 1.1, bz - .6], angle: 1.4, distance: 4.2, height: 1.2 },
    // The climb from the side: both faces, and the river spilling over behind them.
    { t: 6.6, look: [7.2, 2.0, -6.6], angle: 1.6, distance: 5.0, height: 1.5 },
    { t: 8.8, look: [8.6, 2.6, -8.0], angle: .2, distance: 4.4, height: 1.3 },
  ],
});
// Ibu's story tap: the look back at the flooded valley, close on their faces.
export const LOOK_BACK = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [8.6, 2.7, -8.0], angle: -.65, distance: 3.6, height: 1.2 },
    { t: 3.1, look: [8.5, 2.7, -8.0], angle: -.85, distance: 3.8, height: 1.3 },
  ],
});
export const floodGround = (x, z) => Math.max(valleyGround(x, z), bridgeDeck(x, z), FLOOD_TIMELINE.to);

const onGround = (x, z) => Math.max(hillHeight(x, z), bridgeDeck(x, z));

export function createFloodScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'flood'), ...FLOOD_POSE, renderScene: scene, intro: FLOOD_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round, matte } = kit;
  const sound = createStorySound(audio);
  const lights = createValley(THREE, scene, kit, {});
  const bridge = buildBridge(THREE, scene, kit);
  const weather = createLakeWeather(THREE, scene, kit, lights, FLOOD_TIMELINE);
  const startAt = path.at(GAP);
  const mother = createValleyCharacter(THREE, scene, kit, { id: 'woman', x: startAt.position[0], z: startAt.position[2], yaw: startAt.yaw, animateFace: true });
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: path.at(0).position[0], z: path.at(0).position[2], yaw: path.at(0).yaw, animateFace: true });
  const sky = new THREE.Color(), flashColor = new THREE.Color(0xf2f4f6);
  // A frog on a bank stone, and a lightning flash for the sky.
  const stone = addGroup(THREE, scene, 'Frog’s bank stone', bx - 2.6, 0, bz + 1.6);
  mesh(round, matte(0x868a7c), 0, .12, 0, .34, .18, .28, stone);
  const frog = addGroup(THREE, scene, 'Rain frog', 0, .25, 0);
  stone.add(frog);
  mesh(round, matte(0x6f9c4a), 0, .08, 0, .14, .11, .17, frog);
  for (const x of [-.09, .09]) mesh(round, matte(0x263d38), x, .17, .12, .03, .03, .02, frog);
  const skyHit = addGroup(THREE, scene, 'Storm sky', 2, 12.5, -20);

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const look = createActionClock(LOOK_BACK.duration), flash = createActionClock(1.6), sway = createActionClock(2.2);
  const hop = createActionClock(2), childWave = createActionClock(2.2), motherWave = createActionClock(2.2);
  const gait = createWalkCycle({ rate: 9 }), motherGait = createWalkCycle({ rate: 8.6 });
  const storyTap = createStoryTap({
    plan: LOOK_BACK,
    ready: () => clock.settled && !look.active,
    playing: () => look.active,
    start() { look.start(); sound('flood'); },
    react() { if (!motherWave.active) { motherWave.start(); sound('greet'); } },
  });
  let childHeading = path.at(0).yaw, motherHeading = startAt.yaw, idle = 0;

  function update(dt) {
    idle += dt;
    const time = clock.update(dt), lookTime = look.update(dt), flashTime = flash.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(.2)) sound('storm');
      if (clock.passed(S.lookBack[0])) sound('warning');
      if (clock.passed(FLOOD_TIMELINE.flood[0] + 1)) sound('flood');
    }
    weather.update(Math.min(time, S.settle), idle, reducedMotion());
    // Lightning brightens the sky for a moment (once in the opening, and on a tap).
    const flicker = Math.max(hold(time, [5.0, 5.25], .08) * (clock.settled ? 0 : 1), flashTime < 0 ? 0 : hold(flashTime, [.05, .35], .08));
    sky.copy(scene.background);
    scene.background.copy(sky).lerp(flashColor, .6 * flicker);

    const going = smooth(span(time, S.run));
    const travelled = going * (path.length - GAP);
    const lead = path.at(travelled + GAP), follow = path.at(travelled);
    const turnBack = smooth(span(time, S.turn));
    const glance = hold(time, S.lookBack, .4);
    // She glances back over her right shoulder, so her face stays toward the camera.
    const motherDesired = turnBack > 0 ? LOOK_YAW : lead.yaw - .9 * glance;
    motherHeading = clock.settled ? LOOK_YAW : turnToward(motherHeading, motherDesired, dt, 4.4);
    childHeading = clock.settled ? LOOK_YAW + .2 : turnToward(childHeading, turnBack > 0 ? LOOK_YAW + .2 : follow.yaw, dt, 4.4);
    mother.object.position.set(lead.position[0], onGround(lead.position[0], lead.position[2]), lead.position[2]);
    samosir.object.position.set(follow.position[0] - .25 * turnBack, onGround(follow.position[0], follow.position[2]), follow.position[2] + .35 * turnBack);
    samosir.object.position.y = onGround(samosir.object.position.x, samosir.object.position.z);
    mother.object.rotation.y = motherHeading;
    samosir.object.rotation.y = childHeading;
    const running = hold(time, [S.run[0], S.run[1] - .25], .4) * (1 - .8 * glance);
    const lookTap = lookTime < 0 ? 0 : hold(lookTime, [.3, 4], .6);
    mother.pose(idle, {
      dt, walk: running, stride: motherGait.update(dt, running, 4.6), wave: Math.max(.8 * glance, pulse(motherWave.update(dt), 2.2)),
      sad: .4 * turnBack, surprise: .3 * lookTap, expression: 'sad', talking: glance > .5,
    });
    samosir.pose(idle, {
      dt, walk: running, stride: gait.update(dt, running, 5.2), surprise: .5 * turnBack + .3 * lookTap, sad: .3,
      wave: .4 * pulse(childWave.update(dt), 2.2), expression: turnBack > .5 ? 'surprised' : 'sad',
    });
    const swayTime = sway.update(dt);
    bridge.rotation.x = .025 * Math.sin(Math.max(0, swayTime) * 6) * Math.sin(Math.PI * Math.max(0, swayTime) / 2.2);
    const hopTime = hop.update(dt);
    frog.position.y = .25 + .45 * Math.sin(Math.PI * Math.max(0, Math.min(1, hopTime / .9)));
    frog.rotation.y = Math.PI * 2 * smooth(hopTime / 2);
  }

  function reset() {
    idle = 0;
    childHeading = path.at(0).yaw;
    motherHeading = startAt.yaw;
    for (const action of [clock, look, flash, sway, hop, childWave, motherWave, gait, motherGait, storyTap]) action.reset();
    samosir.resetFace();
    mother.resetFace();
    scene.background.setHex(0x7b9da9);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    music: MUSIC.flood, update, reset,
    tapTargets: [
      { ...mother, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...samosir, onTap() { if (!childWave.active) { childWave.start(); sound('greet'); } } },
      { id: 'storm-sky', object: skyHit, hit: createHitBox(THREE, skyHit, { radius: 4 }), onTap() { flash.start(); sound('storm'); } },
      { id: 'bamboo-bridge', object: bridge, hit: createHitBox(THREE, bridge, { radius: 1.4, y: .3 }), onTap() { sway.start(); sound('dipper'); } },
      { id: 'rain-frog', object: stone, hit: createHitBox(THREE, stone, { radius: .45, y: .2 }), onTap() { hop.start(); sound('frog'); } },
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
export { floodHeight };
