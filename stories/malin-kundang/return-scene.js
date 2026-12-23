import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createReturnGags } from './return-gags.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createVillager } from './characters.js';
import { coastGround, createCoast } from './coast.js';
import { arrival, createGangplank, mooring } from './jetty.js';
import { metadata } from './metadata.js';
import { createTradingShip, DECK } from './trading-ship.js';

// Scene 6: the great ship moors at the jetty, Malin and his wife come ashore, and a
// fisherman recognizes Malin and hurries off to tell Ibu (the camera stays at the jetty).
const settle = 11.8;
const message = createPathMover([[-1.89, 0, .35], [-2.7, 0, -2.08], [-3.42, 0, -5.02]]);

export const RETURN_POSE = {
  position: [3.19, 1.7, -3.21],
  target: [2.4, 1.45, 2.8],
  framing: { verticalFov: 55, maxDistanceScale: 1 },
  lookUpLimit: 75,
  rotateInPlace: true,
};
export const RETURN_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [7.68, 3.86, 8.32], angle: -.27, distance: 17.8, height: 4.8 },
    { t: 3.9, look: [5.24, 3.69, 5.72], angle: -.52, distance: 13.8, height: 3.72 },
    { t: 5.48, look: [3.61, 2.03, 4.34], angle: -.86, distance: 6.1, height: 1.61 },
    { t: 7.7, look: [.62, 1.24, 2.01], angle: -.87, distance: 4.9, height: 1.3 },
    { t: 9.1, look: [-1.89, 1.45, .35], angle: 2.2, distance: 3.1, height: .25 },
    { t: 10.65, look: [-1.14, 1.25, -.87], angle: -.45, distance: 8.13, height: 2.67 },
  ],
};

export function returnGround(x, z) {
  if (x > 3.5 && x < 10 && z > 4.4 && z < 8.25) return 8.65;
  return coastGround(x, z);
}

export function createReturnScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, box, round, matte } = kit;
  const waves = createCoast(THREE, scene, kit, { jettyPlanks: 16 });
  const sound = createCueSound(audio, SOUNDS);
  const gags = createReturnGags(THREE, scene, kit, sound);
  const { ship, sails } = createTradingShip(THREE, scene, kit);
  const malin = createVillager(THREE, scene, kit, 'adult', 0, 0, 0, sound);
  const wife = createVillager(THREE, scene, kit, 'wife', 0, 0, 0, sound);
  const fisher = createVillager(THREE, scene, kit, 'fisher', -1.89, .35, 1.49, sound);
  const vendor = createVillager(THREE, scene, kit, 'vendor', -2.58, .12, 1.1, sound);
  const crew = createVillager(THREE, ship, kit, 'sailor', 1.05, -.96, -2.6, sound);
  crew.object.position.y = DECK;
  const wood = matte(0x885f44), dark = matte(0x543e32), light = matte(0xbd9561), iron = matte(0x594741);
  const plank = createGangplank(THREE, scene, kit);
  const hoist = addGroup(THREE, ship, 'Cargo pulley', 1.36, DECK, -1.62);
  mesh(box, dark, 0, 1.01, 0, .11, 2.03, .13, hoist);
  mesh(box, wood, 0, 1.98, -.32, .12, .13, .74, hoist);
  const wheel = addGroup(THREE, hoist, 'Pulley wheel', 0, 1.92, -.65);
  mesh(new THREE.TorusGeometry(.135, .038, 6, 11), iron, 0, 0, 0, 1, 1, 1, wheel).rotation.y = Math.PI / 2;
  mesh(box, light, 0, 0, 0, .054, .244, .055, wheel);
  const line = mesh(box, dark, 0, 1.18, -.65, .023, 1.28, .023, hoist);
  line.name = 'Cargo rope';
  const cargo = addGroup(THREE, hoist, 'Suspended cargo crate', 0, .48, -.65);
  mesh(box, light, 0, 0, 0, .52, .44, .45, cargo);
  for (const x of [-.18, .18]) mesh(box, wood, x, 0, -.234, .062, .45, .034, cargo);

  const basket = addGroup(THREE, scene, 'Dockside basket', -.65, 0, .89);
  mesh(new THREE.CylinderGeometry(.25, .19, .24, 10), light, 0, .12, 0, 1, 1, 1, basket);
  const crab = addGroup(THREE, basket, 'Rope thief crab', .1, .25, .11);
  const shell = matte(0xbb5740);
  mesh(round, shell, 0, 0, 0, .14, .066, .106, crab);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) mesh(box, shell, .127 * side, -.035, -.067 + .052 * i, .126, .023, .029, crab).rotation.z = .2 * side;
    mesh(round, shell, .15 * side, .028, .092, .06, .052, .065, crab);
    mesh(round, iron, .05 * side, .062, .072, .023, .026, .02, crab);
  }
  mesh(new THREE.TorusGeometry(.078, .017, 5, 11), wood, .13, .025, .129, 1, .85, 1, crab);

  const clock = createStoryClock({ settle, reducedMotion });
  const lift = createActionClock(2.5), scuttle = createActionClock(2.2), sailsCue = createActionClock(2.5);
  let time = 0;
  const posePassenger = (actor, dt, t, delay, zOffset) => {
    const progress = smooth(span(t, [5 + delay, 9.6 + delay]));
    const step = arrival.progress(progress);
    actor.object.position.set(step.position[0] + (progress === 0 ? ship.position.x - mooring[0] : 0),
      step.position[1], step.position[2] + zOffset + (progress === 0 ? ship.position.z - mooring[2] : 0));
    actor.object.rotation.y = -1.57 + 4.49 * smooth(span(t, [6.66 + delay, 7.84 + delay]))
      - .42 * smooth(span(t, [9.34 + delay, 10.1 + delay]));
    actor.pose(dt, { walk: hold(t, [5 + delay, 9.24 + delay], .36) });
  };

  function update(dt) {
    time += dt;
    const t = clock.update(dt), docked = smooth(span(t, [0, 4.44]));
    const hoisting = lift.update(dt), stealing = scuttle.update(dt), gust = sailsCue.update(dt);
    const load = hoisting < 0 ? 0 : Math.sin(Math.PI * hoisting / 2.5) ** 2;
    const sneak = stealing < 0 ? 0 : Math.sin(Math.PI * stealing / 2.2) ** 2;
    const wind = gust < 0 ? 0 : Math.sin(Math.PI * gust / 2.5) ** 2;
    ship.position.set(mooring[0] + 4.2 * (1 - docked), 0, mooring[2] + 4.12 * (1 - docked));
    ship.rotation.y = -.09 * (1 - docked);
    plank.visible = t >= 4.2;
    plank.scale.x = Math.max(.01, smooth(span(t, [4.2, 5])));
    for (const sail of sails) sail.rotation.y = (.035 + .12 * wind) * Math.sin(time * 2.1);
    wheel.rotation.x = 3.7 * load;
    cargo.position.y = .48 - .96 * load;
    line.scale.y = 1 + .75 * load;
    line.position.y = 1.18 - .48 * load;
    crab.visible = sneak > .09;
    crab.position.set(.1 + .72 * sneak, .25 - .2 * sneak, .11 + .34 * sneak);
    crab.rotation.y = 1.57;
    waves(reducedMotion() ? 1.12 : time);
    gags.update(dt);
    posePassenger(malin, dt, t, 0, 0);
    posePassenger(wife, dt, t, 1.08, .32);
    wife.object.position.x += .79 * (1 - smooth(span(t, [5.53, 6.43]))) + .72 * smooth(span(t, [9.7, 10.8]));
    const runner = message.progress(smooth(span(t, [9.8, 12.8])));
    fisher.object.position.set(...runner.position);
    fisher.object.rotation.y = 1.49 + 2.08 * smooth(span(t, [9.6, 10.3]));
    fisher.pose(dt, { walk: hold(t, [9.8, 12.4], .41), wave: hold(t, [8.2, 9.6], .5), reach: .6 * hold(t, [8.4, 9.5], .4) });
    vendor.pose(dt);
    crew.pose(dt, { wave: .45 * hold(t, [3.3, 4.62], .76) });
    if (clock.active && clock.passed(4.33)) sound('sail');
    if (clock.active && clock.passed(8.3)) sound('greet');
  }
  function reset() {
    time = 0;
    clock.reset();
    gags.reset();
    for (const action of [lift, scuttle, sailsCue]) action.reset();
    for (const actor of [malin, wife, fisher, vendor, crew]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'return'), ...RETURN_POSE, renderScene: scene, intro: RETURN_INTRO }).complete({
    update, reset, music: MUSIC.return,
    tapTargets: [malin, wife, fisher, vendor, crew, ...gags.targets,
      { id: 'cargo-pulley', object: hoist, hit: createHitBox(THREE, hoist, { y: 1, radius: .71 }), onTap() { lift.start(); sound('sail'); } },
      { id: 'rope-basket', object: basket, hit: createHitBox(THREE, basket, { y: .25, radius: .44 }), onTap() { scuttle.start(); sound('fish'); } },
      { id: 'trading-ship', object: ship, onTap() { sailsCue.start(); sound('sail'); } },
    ].map(toTapTarget),
  });
}
