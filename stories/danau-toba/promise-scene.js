import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createValleyCharacter } from './characters.js';
import { createGoldenFish } from './golden-fish.js';
import { createHutYard, hutGround, JAR, LAMP } from './hut.js';
import { metadata } from './metadata.js';

// Scene 2: at dusk in Toba's yard the golden fish glows in the clay jar, rises, and
// turns into a woman. Toba turns to her and they raise their hands in a promise.
export const PROMISE_STEPS = Object.freeze({
  peek: [0, 2.5], rise: [2.5, 4.4], change: [4.2, 6.2], turn: [6, 7.1], promise: [7.2, 10.3], settle: 11,
});
const S = PROMISE_STEPS;
export const PROMISE_LAYOUT = Object.freeze({
  toba: { x: -.8, z: .15, peek: 2.15, yaw: 1.0 },
  woman: { x: .8, z: .15, yaw: -1.0 },
});
const L = PROMISE_LAYOUT;
export const PROMISE_POSE = {
  position: [0, 1.6, 3.7],
  target: [0, 1.05, -.2],
  framing: { verticalFov: 55, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: 60,
};
export const PROMISE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.4, .75, -.3], angle: 2.05, distance: 2.9, height: .55 },
    { t: 2.3, look: [-.3, .85, -.3], angle: 1.85, distance: 3.1, height: .6 },
    { t: 4.4, look: [.6, 1.05, 0], angle: -.35, distance: 3.4, height: .45 },
    { t: 6.6, look: [0, 1.1, 0], angle: .05, distance: 3.7, height: .5 },
    { t: 8.8, look: [0, 1.15, .05], angle: .15, distance: 3.3, height: .45 },
  ],
});
// The jar's story tap replays the fish rising and the change.
const REPLAY_FROM = 2.3;
export const CHANGE_REPLAY = Object.freeze({
  duration: 8.7, fromPose: true, absolute: true,
  keys: [
    { t: 1.6, look: [.3, 1, -.2], angle: -.2, distance: 3.6, height: .5 },
    { t: 4.3, look: [0, 1.1, 0], angle: .05, distance: 3.7, height: .5 },
    { t: 6.5, look: [0, 1.15, .05], angle: .15, distance: 3.3, height: .45 },
  ],
});
export const promiseGround = hutGround;

function createFireflies(THREE, scene, kit, sound) {
  const { mesh, round } = kit;
  const swarm = addGroup(THREE, scene, 'Fireflies', -2.4, .9, 1.6);
  const light = new THREE.MeshBasicMaterial({ color: 0xfff08a });
  const flies = Array.from({ length: 12 }, (_, i) => {
    const fly = mesh(round, light, 0, 0, 0, .045, .045, .045, swarm);
    fly.name = 'Firefly';
    fly.userData.phase = i * 1.9;
    return fly;
  });
  const action = createActionClock(2.4);
  let time = 0;
  return {
    id: 'fireflies', object: swarm, hit: createHitBox(THREE, swarm, { radius: 1, y: 0 }),
    onTap() { action.start(); sound('flutter'); },
    update(dt) {
      time += dt;
      const t = action.update(dt), lift = t < 0 ? 0 : Math.sin(Math.PI * t / 2.4);
      flies.forEach((fly, i) => {
        const a = fly.userData.phase + time * (.5 + i % 3 * .12);
        const radius = .55 + .25 * Math.sin(a * .7) + .6 * lift;
        fly.position.set(Math.cos(a) * radius, .25 * Math.sin(a * 1.3) + 1.1 * lift * (i % 4) / 3, Math.sin(a) * radius * .8);
        fly.scale.setScalar(.7 + .3 * Math.sin(time * 3 + i));
      });
    },
    reset() { action.reset(); time = 0; this.update(0); },
  };
}

export function createPromiseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'promise'), ...PROMISE_POSE, renderScene: scene, intro: PROMISE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, facet, matte } = kit;
  const sound = createStorySound(audio);
  const yard = createHutYard(THREE, scene, kit);
  const toba = createValleyCharacter(THREE, scene, kit, { id: 'toba', x: L.toba.x, z: L.toba.z, yaw: L.toba.peek, animateFace: true });
  const woman = createValleyCharacter(THREE, scene, kit, { id: 'woman', x: L.woman.x, z: L.woman.z, yaw: L.woman.yaw, animateFace: true });
  const fish = createGoldenFish(THREE, scene, kit);
  fish.scale.setScalar(.7);
  const fireflies = createFireflies(THREE, scene, kit, sound);
  const gold = matte(0xffbd45), pale = matte(0xffedab);
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const glint = mesh(facet, i % 2 ? gold : pale, 0, 0, 0, .06, .06, .06);
    glint.name = 'Magic glint';
    return glint;
  });
  const ripple = mesh(new THREE.TorusGeometry(1, .02, 5, 20), matte(0xa9d8c6), JAR.x, JAR.water + .02, JAR.z, .1, .1, .1);
  ripple.name = 'Jar ripple';
  ripple.rotation.x = Math.PI / 2;
  const waterColor = new THREE.Color(0x4f8f97), glowColor = new THREE.Color(0xffd36b);

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const retell = createActionClock(CHANGE_REPLAY.duration);
  const swirl = createActionClock(2), greet = createActionClock(2.2), reply = createActionClock(2.2), flicker = createActionClock(2);
  const storyTap = createStoryTap({
    plan: CHANGE_REPLAY,
    ready: () => clock.settled && !retell.active,
    playing: () => retell.active,
    start() { swirl.reset(); retell.start(); },
    react() { if (clock.settled && !retell.active) { swirl.start(); sound('splash'); } },
  });
  let idle = 0, spin = 0;

  function update(dt) {
    idle += dt;
    fireflies.update(dt);
    const openingTime = clock.update(dt), replayTime = retell.update(dt);
    const replaying = clock.settled && retell.active && replayTime >= 0;
    const playing = !clock.settled || replaying;
    const time = !clock.settled ? openingTime : replaying ? replayTime + REPLAY_FROM : S.settle;
    if (!reducedMotion() && playing) {
      for (const [step, cue] of [[S.rise[0], 'splash'], [S.change[0], 'magic'], [S.promise[0], 'promise']]) {
        if (clock.passed(step) || retell.passed(step - REPLAY_FROM)) sound(cue);
      }
    }
    // The fish glows in the jar, rises in an arc to the woman's spot, and fades as she appears.
    const rise = smooth(span(time, S.rise));
    const change = smooth(span(time, S.change));
    fish.visible = time < S.change[0] + .7;
    const jarTop = [JAR.x, JAR.water + .08, JAR.z], spot = [L.woman.x, 1.1, L.woman.z];
    fish.position.set(jarTop[0] + (spot[0] - jarTop[0]) * rise, jarTop[1] + (spot[1] - jarTop[1]) * rise + .7 * Math.sin(Math.PI * rise) + .03 * Math.sin(idle * 3), jarTop[2] + (spot[2] - jarTop[2]) * rise);
    spin += dt * (.8 + 1.4 * rise);
    fish.rotation.set(0, spin, .25 * Math.sin(idle * 2.4));
    fish.scale.setScalar(.7 * (1 - .8 * smooth(span(time, [S.change[0], S.change[0] + .7]))));
    woman.object.visible = time >= S.change[0] + .3;
    woman.object.scale.setScalar(woman.object.visible ? .45 + .55 * change : 1);
    const glowing = time < S.rise[1] ? .5 + .5 * Math.sin(idle * 2.6) : 0;
    yard.water.material.color.copy(waterColor).lerp(glowColor, .6 * glowing * (1 - rise) + .5 * Math.max(0, Math.sin(Math.PI * Math.max(0, swirl.t) / 2)));
    sparks.forEach((glint, i) => {
      const step = Math.max(0, Math.min(1, span(time - i * .03, [S.change[0] - .2, S.change[1] + .3])));
      glint.visible = playing && step > 0 && step < 1;
      const angle = i * 2.4 + step * 5, radius = .2 + Math.sin(step * Math.PI) * .6;
      glint.position.set(L.woman.x + Math.cos(angle) * radius, .3 + (i % 7) * .22 + step * .5, L.woman.z + Math.sin(angle) * radius);
      glint.scale.setScalar(.09 * Math.sin(step * Math.PI));
    });

    // Toba crouches at the jar, stands back amazed, then turns to her for the promise.
    const posed = t => ({
      yaw: L.toba.peek + (L.toba.yaw - L.toba.peek) * smooth(span(t, S.turn)),
      crouch: .5 * (1 - smooth(span(t, [S.rise[0], S.rise[0] + .9]))),
      surprise: hold(t, [S.rise[0] + .4, S.turn[0] + .2], .5),
      promise: hold(t, S.promise, .7),
    });
    const now = posed(time);
    if (replaying && replayTime < .8) {
      const rest = posed(S.settle), w = smooth(replayTime / .8);
      for (const key of Object.keys(now)) now[key] = rest[key] + (now[key] - rest[key]) * w;
    }
    toba.object.rotation.y = now.yaw;
    toba.pose(idle, { dt, crouch: now.crouch, surprise: .7 * now.surprise, promise: now.promise, wave: pulse(greet.update(dt), 2.2),
      expression: time >= S.change[1] ? 'smile' : undefined });
    woman.pose(idle, { dt, promise: now.promise, wave: pulse(reply.update(dt), 2.2), expression: 'smile' });

    const splash = swirl.t;
    const phase = splash >= 0 && splash < 1.3 ? splash / 1.3 : 0;
    ripple.visible = phase > 0;
    ripple.scale.setScalar(.06 + .17 * phase);
    const flick = flicker.t < 0 ? 0 : Math.sin(Math.PI * flicker.t / 2);
    swirl.update(dt);
    flicker.update(dt);
    yard.flame.scale.set(.07 * (1 + .6 * flick), .16 * (1 + .12 * Math.sin(idle * 9) + .9 * flick), .07 * (1 + .6 * flick));
    yard.glow.scale.setScalar(.38 * (1 + .08 * Math.sin(idle * 5) + .7 * flick));
  }

  function reset() {
    idle = 0;
    spin = 0;
    fireflies.reset();
    for (const action of [clock, retell, swirl, greet, reply, flicker, storyTap]) action.reset();
    toba.resetFace();
    woman.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    tapTargets: [
      { id: 'fish-jar', object: yard.jar, hit: createHitBox(THREE, yard.jar, { radius: .55, y: .4 }), ...storyTap },
      { id: 'oil-lamp', object: yard.lamp, hit: createHitBox(THREE, yard.lamp, { radius: .45, y: LAMP.height }), onTap() { flicker.start(); sound('magic'); } },
      fireflies,
      { ...toba, onTap() { if (!greet.active) greet.start(); sound('greet'); } },
      { ...woman, onTap() { if (!reply.active) reply.start(); sound('greet'); } },
    ].map(toTapTarget),
    music, update, reset,
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
