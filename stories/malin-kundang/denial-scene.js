import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createDenialGags } from './denial-gags.js';
import { SOUNDS } from './audio.js';
import { createVillager } from './characters.js';
import { createCoast } from './coast.js';
import { arrival, createGangplank, mooring } from './jetty.js';
import { metadata } from './metadata.js';
import { returnGround } from './return-scene.js';
import { createTradingShip, DECK } from './trading-ship.js';

const settle = 13.85;
const board = 10.74;
const meet = createPathMover([[-3.3, 0, -5], [-2.64, 0, -2.49], [-1.65, 0, -.92], [-.38, 0, -.53]]);
const retreat = createPathMover([[1.08, 0, -.35], [1.34, 0, -.08], [.47, 0, .36]]);
export const DENIAL_POSE = {
  position: [3.98, 1.7, -6.57],
  target: [.25, 1.35, -.25],
  framing: { verticalFov: 55, maxDistanceScale: 1 },
  lookUpLimit: 75,
  rotateInPlace: true,
};
export const DENIAL_INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-2.96, 1.3, -4], angle: -.38, distance: 7.34, height: 2.64 },
    { t: 3.45, look: [.2, 1.14, -.37], angle: -.47, distance: 4.18, height: .91 },
    { t: 5.23, look: [.38, 1.33, -.22], angle: -.54, distance: 4.15, height: .88 },
    { t: 7.58, look: [.59, 1.18, .68], angle: -.61, distance: 6.8, height: 1.84 },
    { t: 10.7, look: [1.61, 1.45, 2.64], angle: -.86, distance: 9.34, height: 2.67 },
    { t: 11.56, look: [-.36, 1.22, -.27], angle: -2.35, distance: 3.1, height: 1.22 },
    { t: 12.8, look: [.1, 1.3, -.5], angle: 2.37, distance: 3.4, height: .75 },
  ],
};
export const denialGround = returnGround;

export function createDenialScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const waves = createCoast(THREE, scene, kit, { jettyPlanks: 16 });
  const sound = createCueSound(audio, SOUNDS);
  const gags = createDenialGags(THREE, scene, kit, sound);
  const { ship, sails } = createTradingShip(THREE, scene, kit);
  const plank = createGangplank(THREE, scene, kit);
  const mother = createVillager(THREE, scene, kit, 'mother', -3.3, -5, .7, sound);
  const malin = createVillager(THREE, scene, kit, 'adult', 1.08, -.35, -1.66, sound);
  const wife = createVillager(THREE, scene, kit, 'wife', 1.72, -.03, -.96, sound);
  const crew = createVillager(THREE, ship, kit, 'sailor', 1.05, -.96, -2.6, sound);
  crew.object.position.y = DECK;
  const fisher = createVillager(THREE, scene, kit, 'fisher', -2.37, -1.25, 1.1, sound);

  const lamp = addGroup(THREE, scene, 'Jetty lantern', -1.05, 0, 1.27);
  const timber = matte(0x745441), iron = matte(0x514542);
  mesh(box, timber, 0, 1.04, 0, .095, 2.08, .095, lamp);
  mesh(box, timber, .24, 1.96, 0, .56, .071, .092, lamp);
  const casework = addGroup(THREE, lamp, 'Hanging lantern', .43, 1.69, 0);
  const glass = new THREE.MeshLambertMaterial({ color: 0xad9067, emissive: 0xffa94d, emissiveIntensity: 0 });
  mesh(box, glass, 0, 0, 0, .206, .251, .21, casework).name = 'Lantern glass';
  for (const y of [-.142, .145]) mesh(box, iron, 0, y, 0, .247, .048, .249, casework);
  for (const x of [-.108, .108]) for (const z of [-.11, .11]) {
    mesh(box, iron, x, 0, z, .027, .268, .027, casework);
  }
  const amber = new THREE.MeshBasicMaterial({ color: 0xffc269, transparent: true, opacity: 0, depthWrite: false });
  mesh(round, amber, 0, 0, 0, .166, .182, .166, casework);

  const sky = new THREE.Color(0xb8dfed), evening = new THREE.Color(0xc4adc2);
  const fog = scene.fog.color.clone(), darkFog = new THREE.Color(0xc7b6c6);
  const clock = createStoryClock({ settle, reducedMotion });
  const wave = createActionClock(2.55);
  const passenger = new THREE.Vector3();
  let time = 0, lit = false;

  function returnToShip(actor, delay, offsetX, offsetZ, dt, t) {
    const boarding = smooth(span(t, [6.9 + delay, board + delay]));
    const back = smooth(span(t, [4.78 + delay, 6.9 + delay]));
    const path = boarding > 0 ? arrival.progress(1 - boarding) : retreat.progress(back);
    passenger.set(path.position[0] + offsetX * (1 - boarding + .77 * smooth(span(boarding, [.82, 1]))),
      path.position[1], path.position[2] + offsetZ);
    if (boarding >= 1) {
      passenger.x -= mooring[0];
      passenger.z -= mooring[2];
      ship.localToWorld(passenger);
    }
    actor.object.position.copy(passenger);
    const turn = smooth(span(t, [5.76 + delay, 7.34 + delay]));
    const rampTurn = smooth(span(t, [9.53 + delay, board + delay]));
    actor.object.rotation.y = -1.45 + 1.62 * turn + 1.48 * rampTurn;
    actor.pose(dt, {
      walk: hold(t, [6.28 + delay, board + delay - .37], .31),
      refuse: actor === malin ? hold(t, [4.22, 5.86], .53) : 0,
      lowered: actor === wife ? .81 * hold(t, [4.6, 6.35], .53) : 0,
    });
  }

  function update(dt) {
    time += dt;
    const t = clock.update(dt);
    const daylight = smooth(span(t, [7.21, 13.6]));
    const departing = smooth(span(t, [11.48, 13.61]));
    ship.position.set(mooring[0] + 3.48 * departing, 0, mooring[2] + 3.57 * departing);
    ship.rotation.y = -.21 * departing;
    plank.scale.x = Math.max(.01, 1 - smooth(span(t, [11.07, 11.49])));
    plank.visible = plank.scale.x > .012;
    for (const sail of sails) sail.rotation.y = (.036 + .074 * departing) * Math.sin(time * 2.04);
    returnToShip(malin, 0, 0, 0, dt, t);
    returnToShip(wife, .32, .68, .29, dt, t);

    const approach = meet.progress(smooth(span(t, [.65, 3.62])));
    mother.object.position.set(...approach.position);
    mother.object.rotation.y = .48 + .93 * smooth(span(t, [2.25, 3.78])) - .37 * daylight;
    const waving = wave.update(dt);
    const replay = waving < 0 ? 0 : hold(waving, [0, 1.22], .69);
    mother.pose(dt, { walk: hold(t, [.65, 3.21], .38), reach: hold(t, [3.5, 5.93], .56),
      wave: Math.max(replay, .65 * hold(t, [11.03, 12.78], .73)), lowered: .61 * hold(t, [6.14, settle], .63) });
    crew.pose(dt);
    fisher.pose(dt, { lowered: .46 * hold(t, [5, 8], .6) });
    scene.background.copy(sky).lerp(evening, daylight);
    scene.fog.color.copy(fog).lerp(darkFog, daylight);
    glass.emissiveIntensity = lit ? 1.35 : 0;
    amber.opacity = lit ? .26 + .036 * Math.sin(time * 8.4) : 0;
    waves(reducedMotion() ? 1.12 : time);
    gags.update(dt);
    if (clock.active && clock.passed(5.1)) sound('parting');
    if (clock.active && clock.passed(11.52)) sound('sail');
  }
  function reset() {
    time = 0;
    lit = false;
    clock.reset();
    gags.reset();
    wave.reset();
    for (const actor of [mother, malin, wife, crew, fisher]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'denial'), ...DENIAL_POSE, renderScene: scene, intro: DENIAL_INTRO }).complete({
    update, reset,
    tapTargets: [
      { ...mother, onTap() { wave.start(); sound('parting'); } }, malin, wife, crew, fisher, ...gags.targets,
      { id: 'jetty-lantern', object: lamp, hit: createHitBox(THREE, lamp, { y: 1.53, radius: .56 }), onTap() { lit = !lit; sound('lantern'); } },
    ].map(toTapTarget),
  });
}
