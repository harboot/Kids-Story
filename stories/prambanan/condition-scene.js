import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { createPalacePerson } from './characters.js';
import { createGarden, GARDEN, gardenGround } from './garden.js';
import { addMountainFlanks } from './landscape.js';
import { metadata } from './metadata.js';

// Scene 2: the palace garden at golden dusk. Rara walks by the lotus pool thinking,
// gets an idea, turns to Bandung and opens her arms wide: "a thousand temples!".
// Bandung nods, sure of himself. The camera stands on one spot and turns in place.
export const CONDITION_STEPS = Object.freeze({ walk: [0, 3], idea: [3.2, 4.7], ask: [4.9, 7.7], nod: [7.9, 9.8], settle: 10.8 });
const S = CONDITION_STEPS;
export const CONDITION_LAYOUT = Object.freeze({
  rara: { from: [-3.4, 0, .55], to: [-1.2, 0, 1.0], toBandung: 1.25 },
  bandung: { x: 1.45, z: 1.35, yaw: -1.15 },
});
const L = CONDITION_LAYOUT;
const stroll = createPathMover([L.rara.from, [-2.3, 0, .9], L.rara.to]);
export const CONDITION_POSE = {
  position: [.1, 1.65, 5.3], target: [0, 1.15, .4],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const CONDITION_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Rara walks along the pool, thinking (her face as she comes).
    { t: 0, look: [-2.9, 1.35, .7], angle: 1.05, distance: 3.3, height: .2 },
    { t: 2.6, look: [-1.4, 1.45, .95], angle: .85, distance: 2.4, height: .05 },
    // The idea: a finger up and a smile.
    { t: 4.4, look: [-1.25, 1.48, 1.0], angle: .8, distance: 2.3, height: .05 },
    // "A thousand temples": both of them in one shot.
    { t: 5.6, look: [.1, 1.3, 1.15], angle: .1, distance: 4.1, height: .3 },
    // Bandung nods, sure of himself.
    { t: 8.2, look: [1.45, 1.55, 1.35], angle: -.78, distance: 2.4, height: .06 },
    { t: 9.8, look: [1.45, 1.55, 1.35], angle: -.7, distance: 2.5, height: .06 },
  ],
});
// Rara's story tap: she opens her arms again, both of them in the shot.
export const THOUSAND_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [.1, 1.3, 1.15], angle: .1, distance: 4.1, height: .3 },
    { t: 3.6, look: [.1, 1.3, 1.15], angle: .12, distance: 4.1, height: .3 },
  ],
});
export const conditionGround = gardenGround;

export function createConditionScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'condition'),
    renderScene: scene, ...CONDITION_POSE, intro: CONDITION_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xf2c48e, fog: [20, 64], fogColor: 0xe8b98c,
    hemisphere: [0xffe1bb, 0xa58f72, 1.62],
    sun: { color: 0xffc27e, intensity: 1.8, position: [9, 6, -4] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const garden = createGarden(THREE, scene, kit);
  addMountainFlanks(THREE, scene, kit);
  const start = stroll.progress(0);
  const rara = createPalacePerson(THREE, scene, kit, 'rara', start.position[0], start.position[2], start.yaw, sound, { animateFace: true });
  const bandung = createPalacePerson(THREE, scene, kit, 'bandung', L.bandung.x, L.bandung.z, L.bandung.yaw, sound, { animateFace: true });

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const askAgain = createActionClock(THOUSAND_REPLAY.duration);
  const leap = createActionClock(2.2), flutter = createActionClock(2.4), fan = createActionClock(2.6);
  const storyTap = createStoryTap({
    plan: THOUSAND_REPLAY,
    ready: () => clock.settled && !askAgain.active,
    playing: () => askAgain.active,
    start() { askAgain.start(); sound('condition'); },
    react() { rara.onTap(); },
  });
  let heading = start.yaw, idle = 0, wings = 0, circle = 0;

  function update(dt) {
    idle += dt;
    wings += dt * 10;
    const t = clock.update(dt), again = askAgain.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(S.idea[0])) sound('greet');
      if (clock.passed(S.ask[0])) sound('condition');
      if (clock.passed(S.nod[0])) sound('gong');
    }
    // Rara strolls along the pool, stops, and turns to Bandung.
    const going = smooth(span(t, S.walk));
    const place = stroll.progress(going);
    rara.object.position.set(...place.position);
    const facing = clock.settled ? L.rara.toBandung : t < S.idea[1] ? place.yaw : L.rara.toBandung;
    heading = clock.settled ? facing : turnToward(heading, facing, dt, 2.4);
    rara.object.rotation.y = heading;
    const idea = hold(t, S.idea, .45);
    const thousand = Math.max(hold(t, [S.ask[0] + .4, S.ask[1]], .6), again < 0 ? 0 : hold(again, [.8, 3.9], .6));
    rara.pose(dt, {
      walk: hold(t, [S.walk[0], S.walk[1] - .2], .3), bow: .25 * hold(t, [.3, S.walk[1]], .5),
      think: idea, lookUp: .5 * idea, open: thousand,
      talking: thousand > .5, expression: t < S.idea[0] && !clock.settled ? undefined : 'smile',
    });
    // Bandung listens, then nods twice, sure of himself.
    const nodding = hold(t, S.nod, .4);
    bandung.pose(dt, { bow: .35 * nodding * Math.max(0, Math.sin((t - S.nod[0]) * 6)), gesture: .5 * nodding,
      talking: nodding > .5 && t < S.nod[1] - .6, expression: 'smile', look: 0 });

    // The koi leaps from the pool and lands with a ripple.
    const jump = leap.update(dt);
    garden.koi.visible = jump >= 0 && jump < 1.2;
    if (garden.koi.visible) {
      const k = jump / 1.2;
      garden.koi.position.set(GARDEN.pool.x + .8 - .6 * k, .05 + .9 * Math.sin(Math.PI * k), GARDEN.pool.z + .2);
      garden.koi.rotation.x = -1.2 + 2.4 * k;
    }
    const wave = jump < 0 ? -1 : (jump - 1.1) / 1.1;
    garden.ripple.visible = wave > 0 && wave < 1;
    if (garden.ripple.visible) {
      garden.ripple.scale.setScalar(.5 + 2 * wave);
      garden.ripple.material.opacity = .8 * (1 - wave);
    }
    garden.lotus.forEach((flower, i) => { flower.rotation.y = .1 * Math.sin(idle * .6 + i); });
    // Butterflies circle the bush, and fly wide on a tap.
    const burst = flutter.update(dt);
    const wide = burst < 0 ? 0 : hold(burst, [0, 1.8], .5);
    circle += dt * (.8 + .5 * wide);
    garden.butterflies.forEach(({ fly, wings: pair, phase }) => {
      const a = circle + phase;
      fly.position.set(Math.cos(a) * (.6 + .9 * wide), 1 + .2 * Math.sin(a * 2) + .6 * wide, Math.sin(a) * (.5 + .9 * wide));
      fly.rotation.y = -a;
      pair.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * .7 * Math.sin(wings + phase); });
    });
    // The peacock fans its tail into a wheel.
    const show = fan.update(dt);
    const open = show < 0 ? 0 : hold(show, [.1, 2], .5);
    garden.peacock.tail.rotation.x = -1.35 * open;
    garden.peacock.feathers.forEach(feather => { feather.rotation.y = feather.userData.spread * (.25 + .75 * open); });
    garden.peacock.body.rotation.y = .25 * open * Math.sin(Math.max(0, show) * 3);
  }

  function reset() {
    idle = 0;
    wings = 0;
    circle = 0;
    heading = start.yaw;
    for (const action of [clock, askAgain, leap, flutter, fan, storyTap]) action.reset();
    rara.reset();
    bandung.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset,
    tapTargets: [
      { ...rara, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      bandung,
      { id: 'lotus-pool', object: garden.pool, hit: createHitBox(THREE, garden.pool, { radius: 1.3, y: .2 }),
        onTap() { if (!leap.active) leap.start(); sound('doves'); } },
      { id: 'garden-butterflies', object: garden.bush, hit: createHitBox(THREE, garden.bush, { radius: .9, y: .7 }),
        onTap() { if (!flutter.active) flutter.start(); sound('bambooTune'); } },
      { id: 'garden-peacock', object: garden.peacock.root, hit: createHitBox(THREE, garden.peacock.root, { radius: .7, y: .8 }),
        onTap() { if (!fan.active) fan.start(); sound('roosterStrut'); } },
    ].map(toTapTarget),
  });
}
