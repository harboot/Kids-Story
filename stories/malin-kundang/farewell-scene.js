import { createFarewellFilm, farewellStoryAt } from './farewell-watch.js';
import { createBeachGags } from './beach-gags.js';
import { heroPose } from './camera.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createVillager } from './characters.js';
import { metadata } from './metadata.js';
import { coastGround, createCoast } from './coast.js';
import { createBoat } from './village.js';

// Scene 2: on the beach (no jetty), Malin wades to the little boat, climbs in and
// sails out from the beach while Ibu follows him to the water's edge and waves; the boat
// stays near enough to see them both. The goodbye at
// the house is scene 1.
export const FAREWELL_STEPS = Object.freeze({
  walk: [.6, 3.6], hop: [3.6, 4.3], sail: [4.4, 5.8], depart: [5.8, 11], motherWalk: [3.8, 6.2],
  wave: [5.8, 10.6], settle: 11.2,
});
const S = FAREWELL_STEPS;
const BOAT = [2.4, -.1, 2.75];
const path = createPathMover([[-.05, 0, .48], [.6, 0, 1.15], [1.55, 0, 1.75], [1.75, -.05, 2.05]]);
const motherPath = createPathMover([[-.78, 0, .52], [-.2, 0, 1.05], [.35, 0, 1.4]]);
// Where Malin ends up in the boat, just off the beach: the play camera turns round him there.
export const FAREWELL_POSE = heroPose({ hero: [6.3, .1, 6.2], angle: -2.4, ground: coastGround });
// Story tap on Ibu: she waves again and Malin waves back from the far boat.
export const WAVE_AGAIN = Object.freeze({ end: 3.8 });
export const WAVE_CINEMATIC = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [{ t: 1, look: [.35, 1.3, 1.4], angle: .3, distance: 3.4, height: .3 }, { t: 3.2, look: [4.5, 1.3, 4.6], angle: -2.2, distance: 6.6, height: .8 }],
});
export const farewellGround = coastGround;

export function createFarewellScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'farewell'), renderScene: scene, ...FAREWELL_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  const shoreWaves = createCoast(THREE, scene, kit, { jetty: false });
  const sound = createCueSound(audio, SOUNDS);
  const gags = createBeachGags(THREE, scene, kit, sound);
  const wood = [0x97674a, 0xb18358, 0x895943].map(matte);
  const rack = addGroup(THREE, scene, 'Fish drying rack', -1.8, 0, -.38);
  for (const x of [-.62, .62]) for (const z of [-.32, .32]) mesh(box, wood[0], x, .35, z, .09, .7, .09, rack);
  for (let i = -4; i <= 4; i++) mesh(box, wood[1], i * .146, .71, 0, .10, .05, .75, rack);
  const fishMat = matte(0x94a8a3), fin = matte(0x6b8c87);
  for (let i = 0; i < 8; i++) {
    const fish = addGroup(THREE, rack, 'Drying fish', -.48 + (i % 4) * .31, .763, i < 4 ? -.15 : .17, i % 2 ? .2 : -.2);
    mesh(facet, fishMat, 0, 0, 0, .114, .031, .052, fish);
    mesh(facet, fin, -.12, 0, 0, .049, .018, .055, fish);
  }
  const basket = addGroup(THREE, scene, 'Woven fish basket', -1.24, 0, .52);
  const weave = matte(0xaa7945);
  mesh(new THREE.CylinderGeometry(.27, .202, .28, 10), weave, 0, .14, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.256, .026, 5, 12), matte(0xe0ac69), 0, .283, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  const fish = addGroup(THREE, basket, 'Jumping fish', 0, .27, 0);
  mesh(facet, fishMat, 0, 0, 0, .167, .081, .075, fish);
  mesh(facet, fin, -.179, 0, 0, .063, .085, .032, fish);
  mesh(round, matte(0x3f4542), .088, .021, .054, .018, .018, .013, fish);
  const cat = addGroup(THREE, scene, 'Jetty cat', -.81, 0, .97, -1.3);
  const fur = matte(0xbf875b);
  mesh(round, fur, 0, .19, 0, .125, .135, .211, cat);
  mesh(round, fur, 0, .31, .145, .115, .112, .105, cat);
  for (const side of [-1, 1]) {
    mesh(facet, fur, side * .066, .419, .145, .052, .068, .042, cat);
    for (const z of [-.095, .098]) mesh(box, fur, side * .077, .085, z, .07, .17, .069, cat);
  }
  const tail = mesh(round, fur, 0, .26, -.193, .042, .041, .16, cat);
  tail.name = 'Cat tail';
  tail.rotation.x = .5;
  // Fishing canoes pulled up on the sand, where the jetty stands in later scenes.
  for (const [x, z, turn] of [[-5.9, 1.3, .25], [5.6, 1.2, -.18]]) {
    const canoe = addGroup(THREE, scene, 'Beached canoe', x, 0, z, turn);
    const hull = matte(0x7d4a32), rim = matte(0xd3a861);
    mesh(round, hull, 0, .1, 0, 1.45, .2, .32, canoe);
    mesh(box, rim, 0, .26, 0, 2.3, .04, .5, canoe);
    for (const side of [-1, 1]) mesh(box, matte(0x5d4a3a), .2, .16, side * .78, 1.6, .05, .05, canoe);
    mesh(new THREE.CylinderGeometry(.04, .04, .9, 6), matte(0x8d6a49), -.6, .3, 0, 1, 1, 1, canoe).rotation.z = 1.35;
  }
  const fishTap = createActionClock(1.85), sailTap = createActionClock(2.05);

  const { boat, sail } = createBoat(THREE, scene, kit);
  const malin = createVillager(THREE, scene, kit, 'malin', -.05, .48, -1.55, sound);
  const mother = createVillager(THREE, scene, kit, 'mother', -.78, .52, 1.48, sound);
  const fisher = createVillager(THREE, scene, kit, 'fisher', 2.78, -.1, -.37, sound);
  const vendor = createVillager(THREE, scene, kit, 'vendor', -2.57, -.22, .73, sound);
  const crew = createVillager(THREE, boat, kit, 'sailor', 1.05, .035, -1.5, sound);
  crew.object.position.y = .31;
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const seat = new THREE.Vector3(), side = new THREE.Vector3();
  const waveAgain = createActionClock(WAVE_AGAIN.end);
  const story = createStoryTap({
    plan: WAVE_CINEMATIC, ready: () => clock.settled && !waveAgain.active,
    playing: () => waveAgain.active, start: () => { waveAgain.start(); sound('parting'); }, react: () => mother.onTap(),
  });
  let time = 0, motherYaw = 1.2;

  // The story, played by the film (farewell-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = farewellStoryAt(filmAt);
    time += dt;
    const t = film.playing ? storyAt : clock.update(dt), aboard = t >= S.hop[1];
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    const departure = smooth(span(t, S.depart));
    const again = waveAgain.update(dt), replay = again < 0 ? 0 : hold(again, [.2, 3.4], .76);
    const waving = Math.max(hold(t, S.wave, .76), replay);
    const sailTime = sailTap.update(dt), fishTime = fishTap.update(dt);
    const sailPulse = sailTime < 0 ? 0 : Math.sin(Math.PI * sailTime / 2.05) ** 2;
    const leap = fishTime < 0 ? 0 : Math.sin(Math.PI * fishTime / 1.85) ** 2;
    fish.position.y = .27 + .78 * leap;
    cat.position.y = .23 * leap;
    cat.rotation.x = -.26 * leap;
    tail.rotation.y = .37 * Math.sin(time * 2.4);
    fish.rotation.z = .62 * leap * Math.sin(fishTime * 6);
    shoreWaves(reducedMotion() ? 1.12 : time);
    gags.update(dt);
    boat.position.set(BOAT[0] + 5.2 * departure, BOAT[1] + .028 * Math.sin(time * 1.9) + .034 * sailPulse, BOAT[2] + 4.2 * departure);
    boat.rotation.x = (.026 + .047 * sailPulse) * Math.sin(time * 2.7);
    boat.rotation.y = -.54 * departure;
    sail.scale.y = .23 + .77 * Math.max(smooth(span(t, S.sail)), sailPulse);
    sail.rotation.y = .11 * Math.sin(time * 1.9);
    if (aboard) {
      if (malin.object.parent !== boat) boat.add(malin.object);
      malin.object.position.set(-1.53, .31, 0);
      malin.object.rotation.y = -2.64;
    } else {
      if (malin.object.parent !== scene) scene.add(malin.object);
      const step = path.progress(smooth(span(t, S.walk)));
      const hop = smooth(span(t, S.hop));
      boat.updateMatrixWorld();
      seat.set(-1.53, .31, 0);
      boat.localToWorld(seat);
      side.fromArray(step.position).lerp(seat, hop);
      side.y += .45 * Math.sin(Math.PI * hop);
      malin.object.position.copy(side);
      malin.object.rotation.y = t < S.walk[1] ? step.yaw : step.yaw + (-2.64 - step.yaw) * hop;
    }
    malin.pose(dt, { walk: hold(t, [S.walk[0], S.walk[1] - .3], .34), wave: .85 * Math.max(hold(t, [S.wave[0] + .4, S.wave[1] - .2], .76), again < 0 ? 0 : hold(again, [.7, 3.6], .76)) });
    const going = motherPath.progress(smooth(span(t, S.motherWalk)));
    mother.object.position.set(...going.position);
    const heading = t < S.motherWalk[0] ? 1.2 : t < S.motherWalk[1] ? going.yaw : going.yaw + .3;
    motherYaw = dt > 0 ? turnToward(motherYaw, heading, dt, 2.6) : heading;
    mother.object.rotation.y = motherYaw;
    mother.pose(dt, { walk: hold(t, [S.motherWalk[0], S.motherWalk[1] - .3], .34), wave: waving });
    crew.pose(dt, { wave: .42 * waving });
    fisher.pose(dt, { wave: .54 * hold(t, [5, 7.5], .84) });
    vendor.pose(dt);
    if (!reducedMotion() && passed(S.sail[0] + .3)) sound('sail');
  }

  function rewind() {
    filmAt = storyAt = was = 0;
    motherYaw = 1.2;
    gags.reset();
    time = 0;
    clock.reset();
    fishTap.reset();
    waveAgain.reset();
    story.reset();
    sailTap.reset();
    for (const actor of [malin, mother, crew, fisher, vendor]) actor.reset();
  }
  const film = createFarewellFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    tapTargets: [malin, { ...mother, cinematic: story.cinematic, onTap: story.onTap }, fisher, vendor, crew, ...gags.targets,
      { id: 'fish-basket', object: basket, hit: createHitBox(THREE, basket, { radius: .42, y: .23 }), onTap() { fishTap.start(); sound('fish'); } },
      { id: 'sailboat', object: boat, onTap() { sailTap.start(); sound('sail'); } },
    ].map(toTapTarget),
    update, reset, music: MUSIC.farewell,
  }), { watch: film });
}
