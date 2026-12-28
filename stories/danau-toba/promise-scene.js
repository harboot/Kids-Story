import { createPromiseFilm, promiseStoryAt } from './promise-watch.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createPathMover } from '../../core/path-mover.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createValleyCharacter } from './characters.js';
import { createGoldenFish } from './golden-fish.js';
import { createHutYard, hutGround, JAR, LAMP } from './hut.js';
import { metadata } from './metadata.js';

// Scene 2: at dusk Toba comes home from the field with the fish in his basket and tips
// it into the clay jar, kneeling behind the jar so his face shows. The fish glows,
// rises, and turns into a woman while he stands back amazed, already turned to her.
// They look at each other, then raise their hands in a promise.
export const PROMISE_STEPS = Object.freeze({
  arrive: [0, 2.3], pour: [2.4, 3.4], peek: [3.4, 4.6], rise: [4.6, 6.2], change: [6.0, 8.0], look: [8.0, 8.7], promise: [8.7, 11.3], settle: 11.8,
});
const S = PROMISE_STEPS;
export const PROMISE_LAYOUT = Object.freeze({
  toba: { from: [-3.2, 0, -2.2], kneel: [-.35, 0, -1.15], stand: [-.8, 0, -1.0], peek: .49, yaw: 1.0 },
  woman: { x: .8, z: -.35, yaw: -1.1 },
});
const L = PROMISE_LAYOUT;
const arrive = createPathMover([L.toba.from, [-1.7, 0, -1.75], L.toba.kneel]);
export const PROMISE_POSE = {
  position: [0, 1.6, 3.6],
  target: [0, 1.05, -.6],
  framing: { verticalFov: 55, maxDistanceScale: 1 },
  rotateInPlace: true,
  lookUpLimit: 60,
};
// Shots: the hut and the lamp at dusk as Toba walks in; over the jar onto his face as he
// tips the fish in and watches it glow; both of them as the fish rises and changes; a
// two-shot as they look at each other; closer for the promise.
// The jar's story tap replays the glow, the rise and the change.
const REPLAY_FROM = 4.2;
export const CHANGE_REPLAY = Object.freeze({
  duration: S.settle - REPLAY_FROM, fromPose: true, absolute: true,
  keys: [
    { t: .6, look: [-.1, .8, -.7], angle: .05, distance: 2.7, height: .5 },
    { t: 2.2, look: [.15, 1.05, -.55], angle: -.15, distance: 3.6, height: .45 },
    { t: 4.2, look: [.05, 1.15, -.6], angle: -.1, distance: 3.0, height: .4 },
    { t: 6.0, look: [0, 1.2, -.62], angle: -.05, distance: 2.7, height: .35 },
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
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'promise'), ...PROMISE_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, facet, matte } = kit;
  const sound = createStorySound(audio);
  const yard = createHutYard(THREE, scene, kit);
  const toba = createValleyCharacter(THREE, scene, kit, { id: 'toba', x: L.toba.from[0], z: L.toba.from[2], yaw: arrive.progress(0).yaw, animateFace: true });
  const woman = createValleyCharacter(THREE, scene, kit, { id: 'woman', x: L.woman.x, z: L.woman.z, yaw: L.woman.yaw, animateFace: true });
  const fish = createGoldenFish(THREE, scene, kit);
  fish.scale.setScalar(.7);
  // Toba's fish basket from Scene 1, carried home and set down by the jar.
  const basket = addGroup(THREE, scene, 'Toba’s fish basket');
  const weave = matte(0xb58a52);
  mesh(new THREE.CylinderGeometry(.3, .22, .28, 10, 1, true), new THREE.MeshLambertMaterial({ color: 0xb58a52, side: THREE.DoubleSide }), 0, .14, 0, 1, 1, 1, basket);
  mesh(new THREE.CylinderGeometry(.22, .22, .03, 10), weave, 0, .015, 0, 1, 1, 1, basket);
  const basketRest = new THREE.Vector3(L.toba.kneel[0] - .45, 0, L.toba.kneel[2] + .3), hands = new THREE.Vector3();
  const jarPoint = new THREE.Vector3(JAR.x, JAR.water + .08, JAR.z);
  const gait = createWalkCycle({ rate: 7.5 });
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

  // The story, played by the film (promise-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = promiseStoryAt(filmAt);
    idle += dt;
    fireflies.update(dt);
    const openingTime = film.playing ? storyAt : clock.update(dt), replayTime = retell.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    const replaying = clock.settled && retell.active && replayTime >= 0;
    const playing = !clock.settled || replaying;
    const time = !clock.settled ? openingTime : replaying ? replayTime + REPLAY_FROM : S.settle;
    if (!reducedMotion() && playing) {
      for (const [step, cue] of [[S.pour[0] + .9, 'splash'], [S.rise[0], 'magic'], [S.change[0], 'magic'], [S.promise[0], 'promise']]) {
        if (passed(step) || retell.passed(step - REPLAY_FROM)) sound(cue);
      }
    }
    // Toba walks in carrying the basket, kneels behind the jar and tips the fish in.
    const posed = t => {
      const step = arrive.progress(smooth(span(t, S.arrive)));
      const back = smooth(span(t, [S.rise[0] + .3, S.rise[0] + 1.1]));
      return {
        x: step.position[0] + (L.toba.stand[0] - L.toba.kneel[0]) * back, z: step.position[2] + (L.toba.stand[2] - L.toba.kneel[2]) * back,
        yaw: t < S.arrive[1] - .4 ? step.yaw + (L.toba.peek - step.yaw) * smooth(span(t, [S.arrive[1] - 1, S.arrive[1] - .4])) : L.toba.peek + (L.toba.yaw - L.toba.peek) * smooth(span(t, [S.rise[0] + .2, S.rise[0] + 1.1])),
        crouch: .5 * smooth(span(t, [S.arrive[1] - .3, S.pour[0] + .3])) * (1 - back),
        carry: .85 * (1 - smooth(span(t, [S.pour[1] - .2, S.pour[1] + .3]))),
        surprise: hold(t, [S.rise[0] + .2, S.change[1]], .5) + .3 * hold(t, S.peek, .4),
        promise: hold(t, S.promise, .7),
      };
    };
    const now = posed(time);
    if (replaying && replayTime < .8) {
      const rest = posed(S.settle), w = smooth(replayTime / .8);
      for (const key of Object.keys(now)) now[key] = rest[key] + (now[key] - rest[key]) * w;
    }
    toba.object.position.set(now.x, 0, now.z);
    toba.object.rotation.y = now.yaw;
    const walking = hold(time, [S.arrive[0], S.arrive[1] - .3], .3) * (clock.settled ? 0 : 1);
    toba.pose(idle, { dt, walk: walking, stride: gait.update(dt, walking), crouch: now.crouch, carry: now.carry,
      surprise: .7 * now.surprise, promise: now.promise, wave: pulse(greet.update(dt), 2.2),
      expression: time >= S.change[1] - .5 ? 'smile' : time >= S.rise[0] ? 'surprised' : undefined });
    const bow = hold(time, S.look, .35);
    woman.pose(idle, { dt, promise: now.promise, pack: .3 * bow, wave: pulse(reply.update(dt), 2.2), expression: 'smile' });

    // The basket rides in his hands, tips over the jar, and is set down beside it.
    toba.object.updateMatrixWorld(true);
    toba.object.localToWorld(hands.set(0, .78 - .3 * now.crouch, .35));
    const setDown = smooth(span(time, [S.pour[1], S.pour[1] + .5]));
    basket.position.copy(hands).lerp(basketRest, clock.settled && !replaying ? 1 : setDown);
    basket.rotation.set(1.1 * hold(time, S.pour, .3) * (1 - setDown), toba.object.rotation.y, 0);

    // The fish drops from the basket into the jar, glows, rises in an arc to the woman's
    // spot, and fades as she appears.
    const drop = smooth(span(time, [S.pour[0] + .3, S.pour[1] - .1]));
    const rise = smooth(span(time, S.rise));
    const change = smooth(span(time, S.change));
    fish.visible = time >= S.pour[0] + .3 && time < S.change[0] + .7;
    const jarTop = [JAR.x, JAR.water + .08, JAR.z], spot = [L.woman.x, 1.1, L.woman.z];
    if (time < S.pour[1]) {
      fish.position.copy(hands).lerp(jarPoint, drop);
      fish.position.y += .35 * Math.sin(Math.PI * drop);
    } else {
      fish.position.set(jarTop[0] + (spot[0] - jarTop[0]) * rise, jarTop[1] + (spot[1] - jarTop[1]) * rise + .7 * Math.sin(Math.PI * rise) + .03 * Math.sin(idle * 3), jarTop[2] + (spot[2] - jarTop[2]) * rise);
    }
    spin += dt * (.8 + 1.4 * rise);
    fish.rotation.set(0, spin, .25 * Math.sin(idle * 2.4));
    fish.scale.setScalar(.7 * (1 - .8 * smooth(span(time, [S.change[0], S.change[0] + .7]))));
    woman.object.visible = time >= S.change[0] + .3;
    woman.object.scale.setScalar(woman.object.visible ? .45 + .55 * change : 1);
    const glowing = time >= S.pour[1] - .1 && time < S.rise[1] ? .5 + .5 * Math.sin(idle * 2.6) : 0;
    yard.water.material.color.copy(waterColor).lerp(glowColor, .6 * glowing * (1 - rise) + .5 * Math.max(0, Math.sin(Math.PI * Math.max(0, swirl.t) / 2)));
    sparks.forEach((glint, i) => {
      const step = Math.max(0, Math.min(1, span(time - i * .03, [S.change[0] - .2, S.change[1] + .3])));
      glint.visible = playing && step > 0 && step < 1;
      const angle = i * 2.4 + step * 5, radius = .2 + Math.sin(step * Math.PI) * .6;
      glint.position.set(L.woman.x + Math.cos(angle) * radius, .3 + (i % 7) * .22 + step * .5, L.woman.z + Math.sin(angle) * radius);
      glint.scale.setScalar(.09 * Math.sin(step * Math.PI));
    });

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

  function rewind() {
    filmAt = storyAt = was = 0;
    idle = 0;
    spin = 0;
    fireflies.reset();
    for (const action of [clock, retell, swirl, greet, reply, flicker, gait, storyTap]) action.reset();
    toba.resetFace();
    woman.resetFace();
  }
  const film = createPromiseFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    tapTargets: [
      { id: 'fish-jar', object: yard.jar, hit: createHitBox(THREE, yard.jar, { radius: .55, y: .4 }), ...storyTap },
      { id: 'oil-lamp', object: yard.lamp, hit: createHitBox(THREE, yard.lamp, { radius: .45, y: LAMP.height }), onTap() { flicker.start(); sound('magic'); } },
      fireflies,
      { ...toba, onTap() { if (!greet.active) greet.start(); sound('greet'); } },
      { ...woman, onTap() { if (!reply.active) reply.start(); sound('greet'); } },
    ].map(toTapTarget),
    music: MUSIC.promise, update, reset,
  }), { watch: film });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
