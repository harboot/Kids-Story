import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createValleyCharacter } from './characters.js';
import { createDragonfly } from './dragonfly.js';
import { createRiceParcel } from './lunch-props.js';
import { BANYAN, createBanyanBird, createMeadow, MEADOW_PATH, meadowGround, SEAT } from './meadow.js';
import { metadata } from './metadata.js';

// Scene 5: on the way to the field Samosir sits down in the banyan's shade. He sniffs
// the parcel, glances left and right to see that nobody is watching, opens it "just for
// one bite", eats three, and only one grain is left. He wraps it up with a guilty face.
export const NIBBLE_STEPS = Object.freeze({
  walk: [0, 2.4], sit: [2.2, 3.0], sniff: [3.0, 4.0], glance: [3.9, 5.1], open: [5.0, 5.6],
  bites: [5.9, 6.9, 7.9], grain: 8.4, guilty: [8.6, 10.6], close: [9.7, 10.4], settle: 11.1,
});
const S = NIBBLE_STEPS;
const path = createPathMover(MEADOW_PATH);
export const NIBBLE_POSE = {
  position: [.9, 1.45, 3.2], target: [.1, .75, -.9],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const NIBBLE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // One wide shot of the banyan and the path, Samosir walking in from the right.
    { t: 0, look: [2.9, 1.3, .2], angle: -.58, distance: 8, height: 1.0 },
    { t: 2.4, look: [SEAT.x, .8, SEAT.z], angle: .1, distance: 3.0, height: .5 },
    { t: 3.5, look: [SEAT.x, .85, SEAT.z + .1], angle: .05, distance: 2.2, height: .5 },
    { t: 5.2, look: [SEAT.x, .75, SEAT.z + .1], angle: .15, distance: 2.3, height: .6 },
    { t: 8.1, look: [SEAT.x + .05, .55, SEAT.z + .2], angle: .4, distance: 2.0, height: .85 },
    { t: 9.6, look: [SEAT.x, .8, SEAT.z], angle: .1, distance: 2.6, height: .55 },
  ],
});
// The parcel's story tap replays the three bites from the opening of the leaf.
const REPLAY_FROM = S.sit[1] + .1;
export const BITE_CINEMATIC = Object.freeze({
  duration: S.close[1] - REPLAY_FROM + .5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [SEAT.x, .85, SEAT.z + .1], angle: .05, distance: 2.2, height: .5 },
    { t: 2.4, look: [SEAT.x, .75, SEAT.z + .1], angle: .15, distance: 2.3, height: .6 },
    { t: 5.0, look: [SEAT.x + .05, .55, SEAT.z + .2], angle: .4, distance: 2.0, height: .85 },
    { t: 6.5, look: [SEAT.x, .8, SEAT.z], angle: .1, distance: 2.6, height: .55 },
  ],
});
export const nibbleGround = meadowGround;

export function createNibbleScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'nibble'), ...NIBBLE_POSE, renderScene: scene, intro: NIBBLE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  createMeadow(THREE, scene, kit);
  const [sx, , sz] = MEADOW_PATH[0];
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: sx, z: sz, yaw: path.progress(0).yaw, animateFace: true });
  const parcel = createRiceParcel(THREE, scene, kit);
  const dragonfly = createDragonfly(THREE, scene, kit, [SEAT.x + 1.3, .95, SEAT.z + .5]);
  const bird = createBanyanBird(THREE, scene, kit);
  const headbandPoint = new THREE.Vector3(), carryPoint = new THREE.Vector3();

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const retell = createActionClock(BITE_CINEMATIC.duration);
  const peek = createActionClock(2.2), flight = createActionClock(2.6), hop = createActionClock(2.2), wave = createActionClock(2.2);
  const gait = createWalkCycle({ rate: 8 });
  const storyTap = createStoryTap({
    plan: BITE_CINEMATIC,
    ready: () => clock.settled && !retell.active && !peek.active,
    playing: () => retell.active,
    start() { retell.start(); },
    react() { if (clock.settled && !retell.active && !peek.active) { peek.start(); sound('bite'); } },
  });
  let heading = path.progress(0).yaw, idle = 0;

  function update(dt) {
    idle += dt;
    const openingTime = clock.update(dt), replayTime = retell.update(dt);
    const replaying = clock.settled && retell.active && replayTime >= 0;
    const playing = !clock.settled || replaying;
    const time = !clock.settled ? openingTime : replaying ? replayTime + REPLAY_FROM : S.settle;
    if (!reducedMotion() && playing) {
      for (const bite of S.bites) if (clock.passed(bite) || retell.passed(bite - REPLAY_FROM)) sound('bite');
      if (clock.passed(S.open[0]) || retell.passed(S.open[0] - REPLAY_FROM) || clock.passed(S.close[0])) sound('wrap');
      if (clock.passed(S.sniff[0]) || retell.passed(S.sniff[0] - REPLAY_FROM)) sound('sniff');
    }
    const going = smooth(span(time, S.walk));
    const place = path.progress(going);
    samosir.object.position.set(...place.position);
    heading = clock.settled ? SEAT.yaw : turnToward(heading, going < .85 ? place.yaw : SEAT.yaw, dt, 4.2);
    // Seated, he glances left and right before opening the leaf.
    const glance = Math.sin(Math.PI * 2 * span(time, S.glance)) * hold(time, [S.glance[0] + .1, S.glance[1] - .3], .3);
    samosir.object.rotation.y = heading + .42 * glance;
    const walk = hold(time, [S.walk[0], S.walk[1] - .3], .3);
    const peekTime = peek.t;
    const posed = t => {
      const eat = Math.max(...S.bites.map(bite => hold(t, [bite - .35, bite + .05], .26)));
      const seated = smooth(span(t, S.sit));
      return {
        sniff: .9 * hold(t, [S.sniff[0] + .1, S.sniff[1] - .3], .35),
        eat, carry: .88 * (1 - seated) + .5 * (1 - eat) * seated, crouch: .56 * seated,
        sad: .5 * hold(t, [S.guilty[0], 99], .6), surprise: .5 * hold(t, [S.grain - .2, S.grain + .5], .25),
      };
    };
    const now = posed(time);
    if (replaying && replayTime < .8) {
      const rest = posed(S.settle), w = smooth(replayTime / .8);
      for (const key of Object.keys(now)) now[key] = rest[key] + (now[key] - rest[key]) * w;
    }
    const { eat } = now;
    const bitesTaken = S.bites.reduce((total, bite) => total + smooth(span(time, [bite, bite + .27])), 0);
    samosir.pose(idle, {
      dt, walk, stride: gait.update(dt, walk), eat, sniff: now.sniff, carry: now.carry, crouch: now.crouch, sad: now.sad,
      surprise: now.surprise + .3 * pulse(peekTime, 2.2), wave: .5 * pulse(wave.update(dt), 2.2),
      expression: time >= S.guilty[0] ? 'sad' : time >= S.sniff[0] ? 'smile' : undefined,
    });

    samosir.object.updateMatrixWorld(true);
    samosir.object.localToWorld(carryPoint.set(.015, .72 - .19 * smooth(span(time, S.sit)), .32));
    parcel.object.position.copy(carryPoint);
    parcel.object.rotation.y = samosir.object.rotation.y;
    const open = (replaying ? smooth(replayTime / .7) : smooth(span(time, S.open))) * (1 - smooth(span(time, S.close)));
    parcel.fold(1 - Math.max(open * (1 - .28 * eat), .6 * pulse(peekTime, 2.2)));
    parcel.portion(1 - bitesTaken / S.bites.length);
    peek.update(dt);

    samosir.headwear.getWorldPosition(headbandPoint);
    headbandPoint.y += .075;
    const flightTime = flight.update(dt);
    const approach = hold(flightTime, [0, 1.55], .74), flutter = Math.sin(Math.PI * approach);
    dragonfly.object.position.copy(dragonfly.perch).lerp(headbandPoint, approach);
    dragonfly.object.position.y += flutter * .6;
    dragonfly.pose(idle, flutter);
    const hopTime = hop.update(dt);
    bird.bird.position.x = .3 * Math.sin(Math.PI * Math.max(0, hopTime) / 2.2) - .15;
    bird.bird.position.y = .12 * Math.abs(Math.sin(Math.max(0, hopTime) * 4.3));
    bird.tail.rotation.x = .3 * Math.sin(idle * 2) * .3 + .4 * pulse(hopTime, 2.2);
  }

  function reset() {
    idle = 0;
    heading = path.progress(0).yaw;
    for (const action of [clock, retell, peek, flight, hop, wave, gait, storyTap]) action.reset();
    samosir.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    music: MUSIC.nibble, update, reset,
    tapTargets: [
      { id: 'nibble-parcel', object: parcel.object, hit: createHitBox(THREE, parcel.object, { radius: .36, y: .13 }), ...storyTap },
      { id: 'dragonfly', object: dragonfly.object, hit: createHitBox(THREE, dragonfly.object, { radius: .37 }), onTap() { if (!flight.active) { flight.start(); sound('dragonfly'); } } },
      { id: 'banyan-bird', object: bird.perch, hit: createHitBox(THREE, bird.perch, { radius: .45, y: .1 }), onTap() { hop.start(); sound('bird'); } },
      { ...samosir, onTap() { if (!wave.active) { wave.start(); sound('greet'); } } },
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
export { BANYAN };
