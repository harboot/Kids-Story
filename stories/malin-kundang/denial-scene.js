import { createDenialFilm, denialStoryAt } from './denial-watch.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createDenialGags } from './denial-gags.js';
import { heroPose } from './camera.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createVillager } from './characters.js';
import { createCoast } from './coast.js';
import { arrival, createGangplank, mooring } from './jetty.js';
import { metadata } from './metadata.js';
import { createParcel } from './parcel.js';
import { returnGround } from './return-scene.js';
import { createTradingShip, DECK } from './trading-ship.js';

// Scene 8: in the evening light at the jetty Ibu reaches out to Malin; he shakes his
// head for a long moment, turns away and walks back up to his ship. The ship sails
// in scene 9.
const settle = 12.4;
const board = 11.4;
const meet = createPathMover([[-3.3, 0, -5], [-2.64, 0, -2.49], [-1.65, 0, -.92], [-.38, 0, -.53]]);
const retreat = createPathMover([[1.08, 0, -.35], [1.34, 0, -.08], [.47, 0, .36]]);
const quay = arrival.length - Math.hypot(1.08 - .47, -.35 - .36);
export const DENIAL_POSE = heroPose({ hero: [4.55, DECK, 4.42], angle: 1.9 });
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
  // The food she made in scene 7 is still in her hand.
  const gift = createParcel(THREE, mother.object.getObjectByName('leftWrist'), kit);
  gift.position.set(0, -.13, .05);
  const malin = createVillager(THREE, scene, kit, 'adult', 1.08, -.35, -1.66, sound);
  const wife = createVillager(THREE, scene, kit, 'wife', 1.72, -.03, -.96, sound);
  const crew = createVillager(THREE, ship, kit, 'sailor', 1.05, -.96, -2.6, sound);
  crew.object.position.y = DECK;
  const fisher = createVillager(THREE, scene, kit, 'fisher', -2.37, -1.25, 1.1, sound);

  const lamp = addGroup(THREE, scene, 'Jetty lantern', -2.6, 0, 1.75);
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
    const boarding = smooth(span(t, [7.8 + delay, board + delay]));
    const back = smooth(span(t, [6.2 + delay, 7.8 + delay]));
    // Back along the gangplank path from where the retreat ends (its last corner).
    const path = boarding > 0 ? arrival.at(quay * (1 - boarding)) : retreat.progress(back);
    passenger.set(path.position[0] + offsetX * (1 - boarding + .77 * smooth(span(boarding, [.82, 1]))),
      path.position[1], path.position[2] + offsetZ);
    if (boarding >= 1) {
      passenger.x -= mooring[0];
      passenger.z -= mooring[2];
      ship.localToWorld(passenger);
    }
    actor.object.position.copy(passenger);
    const turn = smooth(span(t, [6.6 + delay, 7.9 + delay]));
    const rampTurn = smooth(span(t, [10.2 + delay, board + delay]));
    actor.object.rotation.y = -1.45 + 1.62 * turn + 1.48 * rampTurn;
    actor.pose(dt, {
      walk: hold(t, [6.6 + delay, board + delay - .37], .31),
      refuse: actor === malin ? hold(t, [3.9, 6.9], .53) : 0,
      lowered: actor === wife ? .81 * hold(t, [4.4, 7.4], .53) : 0,
    });
  }

  // The story, played by the film (denial-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = denialStoryAt(filmAt);
    time += dt;
    const t = film.playing ? storyAt : clock.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    const daylight = .55 + .45 * smooth(span(t, [6, settle]));
    ship.position.set(mooring[0], 0, mooring[2]);
    for (const sail of sails) sail.rotation.y = .036 * Math.sin(time * 2.04);
    returnToShip(malin, 0, 0, 0, dt, t);
    returnToShip(wife, .32, .68, .29, dt, t);

    const approach = meet.progress(smooth(span(t, [.65, 3.4])));
    mother.object.position.set(...approach.position);
    mother.object.rotation.y = .48 + .93 * smooth(span(t, [2.25, 3.78])) - .37 * smooth(span(t, [7.2, 12]));
    const waving = wave.update(dt);
    const replay = waving < 0 ? 0 : hold(waving, [0, 1.22], .69);
    mother.pose(dt, { walk: hold(t, [.65, 3.21], .38), reach: hold(t, [3.3, 7.2], .56),
      wave: replay, lowered: .61 * hold(t, [7, 30], .63) });
    crew.pose(dt);
    fisher.pose(dt, { lowered: .46 * hold(t, [4.5, 8.5], .6) });
    scene.background.copy(sky).lerp(evening, daylight);
    scene.fog.color.copy(fog).lerp(darkFog, daylight);
    glass.emissiveIntensity = lit ? 1.35 : 0;
    amber.opacity = lit ? .26 + .036 * Math.sin(time * 8.4) : 0;
    waves(reducedMotion() ? 1.12 : time);
    gags.update(dt);
    if (!reducedMotion() && passed(4.4)) sound('parting');
    if (!reducedMotion() && passed(10.2)) sound('parting');
  }
  function rewind() {
    filmAt = storyAt = was = 0;
    time = 0;
    lit = false;
    clock.reset();
    gags.reset();
    wave.reset();
    for (const actor of [mother, malin, wife, crew, fisher]) actor.reset();
  }
  const film = createDenialFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'denial'), ...DENIAL_POSE, renderScene: scene });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.denial,
    tapTargets: [
      { ...mother, onTap() { wave.start(); sound('parting'); } }, malin, wife, crew, fisher, ...gags.targets,
      { id: 'jetty-lantern', object: lamp, hit: createHitBox(THREE, lamp, { y: 1.53, radius: .56 }), onTap() { lit = !lit; sound('lantern'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
