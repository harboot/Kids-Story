import { FAREWELL_LEAP } from '../stories/danau-toba/lake-transformation.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FISHING_FILM_MAP } from '../stories/danau-toba/fishing-watch.js';
import { PROMISE_FILM_MAP } from '../stories/danau-toba/promise-watch.js';
import { HOME_FILM_MAP } from '../stories/danau-toba/home-watch.js';
import { LUNCH_FILM_MAP } from '../stories/danau-toba/lunch-watch.js';
import { NIBBLE_FILM_MAP } from '../stories/danau-toba/nibble-watch.js';
import { BROKEN_PROMISE_FILM_MAP } from '../stories/danau-toba/broken-promise-watch.js';
import { WARNING_FILM_MAP } from '../stories/danau-toba/warning-watch.js';
import { FLOOD_FILM_MAP } from '../stories/danau-toba/flood-watch.js';
import story from '../stories/danau-toba/index.js';
import { PROMISE_POSE, PROMISE_STEPS, CHANGE_REPLAY, promiseGround } from '../stories/danau-toba/promise-scene.js';
import { createStoryIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { ISLAND_VIEW, LAKE_INTRO, LAKE_POSE, LAKE_STEPS, LAKE_SCENE_TIMELINE, lakeGround } from '../stories/danau-toba/lake-scene.js';
import { floodHeight, lakeLevel } from '../stories/danau-toba/lake-weather.js';
import { hillHeight } from '../stories/danau-toba/valley.js';
import { SOUNDS } from '../stories/danau-toba/audio.js';
import { BROKEN_POSE, BROKEN_STEPS, GRAIN_CINEMATIC, brokenGround } from '../stories/danau-toba/broken-promise-scene.js';
import { LUNCH_POSE, LUNCH_REPLAY, LUNCH_STEPS, lunchGround } from '../stories/danau-toba/lunch-scene.js';
import { FISHING_POSE, CATCH_REPLAY, fishingGround } from '../stories/danau-toba/fishing-scene.js';
import { NIBBLE_POSE, NIBBLE_STEPS, BITE_CINEMATIC, nibbleGround } from '../stories/danau-toba/nibble-scene.js';
import { WARNING_POSE, WARNING_STEPS, POINT_CINEMATIC, warningGround } from '../stories/danau-toba/warning-scene.js';
import { FLOOD_POSE, FLOOD_STEPS, FLOOD_TIMELINE, LOOK_BACK, floodGround } from '../stories/danau-toba/flood-scene.js';
import { CHASE_REPLAY, HOME_POSE, HOME_STEPS, homeGround } from '../stories/danau-toba/home-scene.js';
import { FISH_LEAPS, ISLAND_INTRO, ISLAND_POSE, ISLAND_STEPS, islandGround } from '../stories/danau-toba/island-scene.js';
import { assertCameraClear, CAMERA_CLEARANCE, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE, visibleSize } from './helpers/story-checks.mjs';

// Plays a film on until its story reaches `time`.
const watchTo = (scene, clock, map, time) => {
  const i = Math.max(1, map.findIndex(([, story]) => story >= time)), [a, from] = map[i - 1], [b, to] = map[i];
  for (const end = a + (b - a) * (time - from) / (to - from) + .02; clock.t < end; clock.t += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); }
};
// Starts the film and returns a `play(seconds)` that goes on through its story.
const film = (scene, map) => {
  scene.watch.start();
  scene.update(1 / 60);
  const clock = { t: 0 };
  let story = 0;
  return seconds => watchTo(scene, clock, map, story = Math.min(map.at(-1)[1], story + seconds));
};
const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);

for (const scale of [1, PORTRAIT_SCALE]) {
  test(`Toba opening and replay cameras clear the valley at scale ${scale}`, () => {
    for (const plan of [CATCH_REPLAY]) assertCameraClear(plan, fishingGround, 35, scale, FISHING_POSE);
    for (const plan of [CHANGE_REPLAY]) assertCameraClear(plan, promiseGround, 35, scale, PROMISE_POSE);
    for (const plan of [CHASE_REPLAY]) assertCameraClear(plan, homeGround, 35, scale, HOME_POSE);
    for (const plan of [ISLAND_INTRO, FISH_LEAPS]) assertCameraClear(plan, islandGround, 35, scale, ISLAND_POSE);
    for (const plan of [BITE_CINEMATIC]) assertCameraClear(plan, nibbleGround, 35, scale, NIBBLE_POSE);
    for (const plan of [POINT_CINEMATIC]) assertCameraClear(plan, warningGround, 35, scale, WARNING_POSE);
    for (const plan of [LOOK_BACK]) assertCameraClear(plan, floodGround, 35, scale, FLOOD_POSE);
    for (const plan of [LUNCH_REPLAY]) assertCameraClear(plan, lunchGround, 35, scale, LUNCH_POSE);
    for (const plan of [GRAIN_CINEMATIC]) assertCameraClear(plan, brokenGround, 35, scale, BROKEN_POSE);
    assertCameraClear(LAKE_INTRO, lakeGround, 38, scale, LAKE_POSE);
    assertCameraClear(ISLAND_VIEW, (x, z) => Math.max(lakeLevel, lakeGround(x, z)), 38, scale, LAKE_POSE);
    const orbit = createSceneOrbit(LAKE_POSE);
    orbit.setDistanceScale(scale);
    const intro = createStoryIntro(LAKE_INTRO);
    intro.play();
    for (let frame = 0; frame <= LAKE_INTRO.duration * 60; frame++) {
      const [, y] = intro.apply(orbit.pose(), scale).position;
      assert.ok(y > floodHeight(frame / 60, LAKE_SCENE_TIMELINE) + CAMERA_CLEARANCE, `camera stays above rising water at frame ${frame}`);
      intro.update(1 / 60);
    }
  });
}
checkScaleAndTempo(story, { main: { fishing: 'toba', promise: 'toba', 'broken-promise': 'toba' }, scenery: /^(home-hen|frangipani|water-lilies|jetty-birds|storm-sky|bamboo-bridge|rain-frog|clothesline|hearth-pot|barn-hen|nibble-parcel|banyan-bird|fish-jar|oil-lamp|fireflies|golden-fish|float|frog-stone|lunch-parcel|yard-hen|samosir|field-parcel|dragonfly|summit-puddle|wet-leaves|butterfly-flowers|juggling-crab|kingfisher|rice-basket|water-jar|rice-mortar|paddy-scarecrow|paddy-ducks|umbrella-snail|rain-cloud|lake-flowers|songbird-branch|lake-fish-ripple)$/, retap: true });
checkMergeSafety(story);

test('Samosir gets up, takes the parcel, and can replay the sniff while the yard hen chases a grain', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lunch'));
  const run = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const parcel = scene.tapTargets.find(target => target.id === 'lunch-parcel');
  const hen = scene.tapTargets.find(target => target.id === 'yard-hen');
  const child = scene.scene.getObjectByName('Samosir');
  const grain = scene.scene.getObjectByName('Rolling rice grain');
  const advance = film(scene, LUNCH_FILM_MAP);
  const startingParcel = parcel.object.position.clone();
  const startingHen = hen.object.position.clone();
  const crouchedSize = visibleSize(child);
  advance(13);
  assert.ok(visibleSize(child) >= 1.4);
  assert.ok(visibleSize(child) > crouchedSize);
  assert.ok(parcel.object.position.distanceTo(startingParcel) > .6);
  assert.ok(parcel.object.position.distanceTo(child.position) < 1);
  scene.reset();
  assert.equal(parcel.cinematic(), LUNCH_REPLAY);
  parcel.onTap();
  run(1.5);
  assert.ok(scene.scene.getObjectByName('Rice steam').visible);
  run(3);
  assert.equal(parcel.cinematic(), null);
  hen.onTap();
  run(.85);
  assert.ok(hen.object.position.distanceTo(startingHen) > .7);
  assert.equal(grain.visible, true);
  run(1.5);
  assert.ok(hen.object.position.distanceTo(startingHen) < .001);
  assert.equal(grain.visible, false);
  scene.reset();
  film(scene, LUNCH_FILM_MAP);
  assert.ok(parcel.object.position.distanceTo(startingParcel) < .001);
  loader.unload();
});

test('Scene 6: Toba opens the parcel, sees one grain, and shouts for ±3 s while Samosir hangs his head', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('broken-promise'), { playCue(cue) { cues.push(cue); return true; } });
  const run = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  assert.equal(at('broken-promise'), 5);
  assert.ok(BROKEN_STEPS.shout[1] - BROKEN_STEPS.shout[0] >= 3, 'the outburst is held');
  const child = scene.scene.getObjectByName('Samosir');
  const toba = scene.scene.getObjectByName('Toba');
  const grain = scene.scene.getObjectByName('Last grain of rice');
  const parcel = scene.tapTargets.find(target => target.id === 'field-parcel');
  const advance = film(scene, BROKEN_PROMISE_FILM_MAP);
  assert.equal(grain.visible, true, 'only one grain is left from Scene 5');
  assert.equal(cues.filter(cue => cue === SOUNDS.bite).length, 0);
  advance(BROKEN_STEPS.shout[0] + 1);
  assert.ok(cues.includes(SOUNDS.outburst));
  assert.ok(parcel.object.position.distanceTo(toba.position) < 1, 'Toba holds the parcel');
  const [cx, , cz] = BROKEN_POSE.position;
  for (const figure of [child, toba]) {
    assert.ok(Math.abs(figure.rotation.y - Math.atan2(cx - figure.position.x, cz - figure.position.z)) < 1.2, `${figure.name} is turned toward the camera`);
  }
  const zBefore = child.position.z;
  advance(6);
  assert.ok(Math.abs(child.position.z - zBefore) < .3, 'Samosir does not run off in this scene');
  scene.reset();
  assert.equal(parcel.cinematic(), GRAIN_CINEMATIC);
  parcel.onTap();
  run(GRAIN_CINEMATIC.duration + .2);
  assert.equal(parcel.cinematic(), null);
  scene.reset();
  film(scene, BROKEN_PROMISE_FILM_MAP);
  assert.ok(parcel.object.position.distanceTo(toba.position) > 1);
  loader.unload();
});

test('Scene 9: on the summit the lake fills, Ibu waves and dives, and the summit becomes playable when it clears', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lake'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  assert.equal(at('lake'), 8);
  assert.ok(LAKE_INTRO.duration <= 12);
  assert.ok(LAKE_STEPS.wave[1] - LAKE_STEPS.wave[0] >= 2.5, 'the goodbye wave is not rushed');
  const samosir = scene.scene.getObjectByName('Samosir');
  const mother = scene.scene.getObjectByName('The woman from the golden fish');
  const lake = scene.scene.getObjectByName('Rising Lake Toba');
  const rain = scene.scene.getObjectByName('Valley rain');
  const puddle = scene.tapTargets.find(target => target.id === 'summit-puddle');
  const leaves = scene.tapTargets.find(target => target.id === 'wet-leaves');
  const ripple = scene.scene.getObjectByName('Puddle ripple');
  const bird = scene.scene.getObjectByName('Summit bird');
  assert.ok(mother.visible && mother.position.y > 8, 'Ibu starts on the summit');
  assert.ok(samosir.position.y > 8, 'Samosir starts on the summit');
  assert.equal(scene.scene.getObjectByName('Bamboo crossing'), undefined);
  assert.equal(puddle.object.visible, false);
  for (let frame = 0; frame < LAKE_STEPS.settle * 60 + 30; frame++) {
    scene.update(1 / 60);
    if (lake.visible) assert.ok(samosir.position.y > lake.position.y);
    if (frame === 60) assert.equal(rain.visible, true);
  }
  assert.equal(samosir.position.y, hillHeight(samosir.position.x, samosir.position.z));
  assert.equal(scene.scene.getObjectsByProperty('name', 'Lake caldera ridge').length, 4);
  assert.equal(lake.position.y, lakeLevel);
  assert.equal(rain.visible, false);
  assert.equal(puddle.object.visible, true);
  assert.equal(puddle.cinematic(), ISLAND_VIEW);
  puddle.onTap();
  advance(.35);
  assert.equal(ripple.visible, true);
  leaves.onTap();
  advance(.9);
  assert.equal(bird.visible, true);
  scene.reset();
  assert.equal(bird.visible, false);
  assert.ok(mother.visible && mother.position.y > 8);
  loader.unload();
});

test('the riverbank butterflies, crab, and kingfisher react and return to rest', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('fishing'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const tap = id => scene.tapTargets.find(target => target.id === id).onTap();
  const butterfly = scene.scene.getObjectByName('Flower butterfly');
  const pebble = scene.scene.getObjectByName('Juggling pebble');
  const catchLeaf = scene.scene.getObjectByName('Kingfisher’s mistaken catch');
  advance(14);
  const height = butterfly.position.y;
  tap('butterfly-flowers');
  tap('juggling-crab');
  tap('kingfisher');
  advance(1.2);
  assert.ok(butterfly.position.y > height + .2);
  assert.ok(pebble.position.y > .25);
  assert.equal(catchLeaf.visible, true);
  advance(1.5);
  assert.equal(pebble.position.y, .18);
  assert.equal(catchLeaf.visible, false);
  scene.reset();
  assert.equal(catchLeaf.visible, false);
  loader.unload();
});

test('the lunch yard props animate and reset', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lunch'));
  const tap = id => scene.tapTargets.find(target => target.id === id).onTap();
  const mouse = scene.scene.getObjectByName('Rice basket mouse');
  const drop = scene.scene.getObjectByName('Dipper droplet');
  const kernel = scene.scene.getObjectByName('Popping grain');
  assert.equal(mouse.visible, false);
  for (const id of ['rice-basket', 'water-jar', 'rice-mortar']) tap(id);
  for (let i = 0; i < 51; i++) scene.update(1 / 60);
  assert.equal(mouse.visible, true);
  assert.equal(drop.visible, true);
  assert.equal(kernel.visible, true);
  scene.reset();
  for (const object of [mouse, drop, kernel]) assert.equal(object.visible, false);
  loader.unload();
});

test('the field props perform their reactions and reset', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('broken-promise'));
  const hats = scene.scene.getObjectByName('Bouncing straw hat');
  const duck = scene.scene.getObjectByName('Mother duck');
  const umbrella = scene.scene.getObjectByName('Snail flower umbrella');
  for (const id of ['paddy-scarecrow', 'paddy-ducks', 'umbrella-snail']) {
    scene.tapTargets.find(target => target.id === id).onTap();
  }
  for (let i = 0; i < 60; i++) scene.update(1 / 60);
  assert.ok(hats.position.y > .65);
  assert.ok(duck.position.x > .5);
  assert.ok(umbrella.rotation.y > 1);
  scene.reset();
  assert.equal(hats.position.y, .49);
  assert.equal(duck.position.x, 0);
  assert.equal(umbrella.rotation.y, 0);
  loader.unload();
});

test('the finale cloud darkens the lake with repeatable rain and wildlife returns when it clears', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lake'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const tap = id => scene.tapTargets.find(target => target.id === id).onTap();
  const rain = scene.scene.getObjectByName('Valley rain');
  const impacts = scene.scene.getObjectByName('Rain impacts');
  const lake = scene.scene.getObjectByName('Rising Lake Toba');
  const songbird = scene.scene.getObjectByName('Lakeside songbird');
  const butterfly = scene.scene.getObjectByName('Lake butterfly');
  const fish = scene.scene.getObjectByName('Leaping lake fish');
  advance(14);
  const clearSky = scene.scene.background.getHex();
  assert.ok(songbird.visible && butterfly.visible);
  tap('rain-cloud');
  advance(1);
  assert.notEqual(scene.scene.background.getHex(), clearSky);
  assert.ok(rain.visible && impacts.visible);
  assert.equal(lake.position.y, lakeLevel);
  assert.equal(songbird.visible, false);
  advance(5);
  assert.equal(scene.scene.background.getHex(), clearSky);
  assert.equal(rain.visible, false);
  assert.ok(songbird.visible && butterfly.visible);
  tap('lake-fish-ripple');
  advance(.45);
  assert.equal(fish.visible, true);
  tap('rain-cloud');
  advance(1);
  assert.equal(rain.visible, true);
  scene.reset();
  assert.equal(rain.visible, true, 'the opening starts in the last of the rain');
  assert.equal(songbird.visible, false);
  loader.unload();
});

test('Toba casts into the lowered river and the line stays attached until the fish lands', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('fishing'));
  const line = scene.scene.getObjectByName('Fishing line');
  const float = scene.scene.getObjectByName('Fishing float');
  const river = scene.scene.getObjectByName('Lower river surface');
  const points = line.geometry.attributes.position;
  const last = points.count - 1;
  const checkLine = () => {
    assert.ok(Math.abs(points.getX(last) - float.position.x) < .001);
    assert.ok(Math.abs(points.getY(last) - float.position.y - .085) < .001);
    assert.ok(Math.abs(points.getZ(last) - float.position.z) < .001);
  };
  const advance = film(scene, FISHING_FILM_MAP);
  const nearX = float.position.x;
  advance(3.4);
  assert.ok(river.geometry.attributes.position.getY(0) < -.5);
  assert.ok(float.position.x > nearX + .8);
  assert.ok(float.position.y < -.5);
  checkLine();
  advance(2);
  assert.equal(line.visible, true);
  checkLine();
  advance(2);
  assert.equal(line.visible, false);
  loader.unload();
});

test('the lunch scene has twelve residents who can greet the player', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lunch'));
  const residents = scene.tapTargets.filter(target => target.id.startsWith('resident-'));
  assert.equal(residents.length, 12);
  const carrier = residents[0];
  const origin = carrier.object.position.clone();
  const wavingArm = carrier.object.children.filter(child => child.name === 'Resident arm').at(-1);
  carrier.onTap();
  for (let frame = 0; frame < 65; frame++) scene.update(1 / 60);
  assert.ok(wavingArm.rotation.z > 1);
  assert.ok(carrier.object.position.distanceTo(origin) > .15);
  scene.reset();
  assert.equal(wavingArm.rotation.z, .17);
  assert.ok(carrier.object.position.distanceTo(origin) < .001);
  loader.unload();
});

test('the lunch scene keeps the lowered river and the field scene has no houses', () => {
  const factories = story.load().sceneFactories;
  const village = buildScene(factories, at('lunch'));
  assert.ok(village.scene.scene.getObjectByName('West river bank slope'));
  assert.ok(village.scene.scene.getObjectByName('Lower river surface'));
  assert.ok(village.scene.scene.getObjectByName('Ruma Bolon'));
  village.loader.unload();
  const field = buildScene(factories, at('broken-promise'));
  const terraces = field.scene.scene.getObjectByName('Wide rice terraces');
  assert.equal(terraces.children.length, 5);
  const geometry = terraces.children[0].children.find(mesh => mesh.material.vertexColors).geometry;
  geometry.computeBoundingBox();
  assert.ok(geometry.boundingBox.max.y > 5);
  assert.ok(brokenGround(-14.3, -7.1) > brokenGround(-13.9, -.8));
  assert.equal(brokenGround(-4.25, 4.86), 0, 'Toba’s working path stays on low ground');
  assert.ok(field.scene.scene.getObjectByName('Lower river surface'));
  assert.equal(field.scene.scene.getObjectByName('Ruma Bolon'), undefined);
  field.loader.unload();
});

test('Ibu waves while the lake is full and becomes a fish after jumping', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lake'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const mother = scene.scene.getObjectByName('The woman from the golden fish');
  const fish = scene.scene.getObjectByName('Mother as the golden fish');
  const lake = scene.scene.getObjectByName('Rising Lake Toba');
  advance(LAKE_STEPS.wave[0] + .5);
  assert.equal(lake.position.y, lakeLevel);
  assert.ok(mother.visible && !fish.visible);
  advance(LAKE_STEPS.approach[1] + 1.2 - LAKE_STEPS.wave[0] - .5);
  assert.ok(!mother.visible && fish.visible && fish.position.y > lakeLevel);
  advance(1.2);
  assert.equal(fish.visible, false);
  // The fish leaps once more to say goodbye, then is gone.
  advance(FAREWELL_LEAP[0] + .4 - 8.6);
  assert.ok(fish.visible && fish.position.y > lakeLevel);
  advance(FAREWELL_LEAP[1] - FAREWELL_LEAP[0]);
  assert.equal(fish.visible, false);
  scene.reset();
  assert.ok(mother.visible && !fish.visible);
  loader.unload();
});

test('Scene 1: alone at a misty forest river, Toba lands the golden fish in his basket and turns to it', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('fishing'), { playCue(cue) { cues.push(cue); return true; } });
  const run = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  assert.equal(at('fishing'), 0);
  assert.equal(scene.scene.getObjectByName('Ruma Bolon'), undefined, 'no village at the forest river');
  assert.equal(scene.scene.getObjectByName('The woman from the golden fish'), undefined);
  assert.ok(scene.scene.fog.far < 40, 'morning mist');
  const fish = scene.scene.getObjectByName('Golden fish');
  const basket = scene.scene.getObjectByName('Toba’s fish basket');
  const toba = scene.scene.getObjectByName('Toba');
  const rod = scene.scene.getObjectByName('Bamboo fishing rod');
  const advance = film(scene, FISHING_FILM_MAP);
  assert.equal(fish.visible, false);
  advance(4.2);
  assert.equal(fish.visible, false);
  assert.equal(rod.visible, true);
  advance(3);
  assert.equal(fish.visible, true);
  assert.ok(Math.hypot(fish.position.x - basket.position.x, fish.position.z - basket.position.z) < .05, 'the fish lies in the basket');
  assert.equal(rod.visible, false);
  assert.ok(cues.includes(SOUNDS.magic));
  advance(5);
  assert.ok(Math.abs(toba.rotation.y - .62) < .01, 'Toba turns to the basket and the camera');
  scene.reset();
  const float = scene.tapTargets.find(target => target.id === 'float');
  assert.equal(float.cinematic(), CATCH_REPLAY);
  float.onTap();
  run(.5);
  assert.equal(fish.visible, false, 'the replay starts before the bite');
  assert.equal(rod.visible, true);
  run(CATCH_REPLAY.duration);
  assert.equal(fish.visible, true);
  assert.equal(float.cinematic(), null);
  scene.reset();
  film(scene, FISHING_FILM_MAP);
  assert.equal(fish.visible, false);
  assert.equal(toba.rotation.y, 1.08);
  loader.unload();
});

test('Scene 2: at dusk by Toba’s hut the fish rises from the jar, becomes a woman, and they promise', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('promise'), { playCue(cue) { cues.push(cue); return true; } });
  const run = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  assert.equal(at('promise'), 1);
  assert.ok(scene.scene.getObjectByName('Toba’s hut'));
  assert.equal(scene.scene.getObjectByName('Ruma Bolon'), undefined);
  assert.equal(scene.scene.getObjectByName('Lower river surface'), undefined, 'no river at the hut');
  assert.ok(PROMISE_STEPS.change[1] - PROMISE_STEPS.change[0] >= 2, 'the change is not rushed');
  assert.ok(PROMISE_STEPS.promise[1] - PROMISE_STEPS.promise[0] >= 2.5, 'the promise is held');
  const fish = scene.scene.getObjectByName('Golden fish');
  const woman = scene.scene.getObjectByName('The woman from the golden fish');
  const toba = scene.scene.getObjectByName('Toba');
  const jar = scene.tapTargets.find(target => target.id === 'fish-jar');
  // Toba first walks home carrying the fish; it is in his basket.
  const advance = film(scene, PROMISE_FILM_MAP);
  assert.equal(fish.visible, false);
  assert.equal(woman.visible, false);
  advance(3.6);
  assert.equal(fish.visible, true, 'the fish is tipped into the jar');
  assert.ok(cues.includes(SOUNDS.splash));
  advance(3.6);
  assert.equal(woman.visible, true);
  assert.ok(cues.includes(SOUNDS.magic));
  advance(4.6);
  assert.equal(fish.visible, false);
  assert.equal(woman.scale.x, 1);
  assert.ok(cues.includes(SOUNDS.promise));
  // They face each other for the promise, turned a little toward the camera.
  const toward = Math.atan2(woman.position.x - toba.position.x, woman.position.z - toba.position.z);
  assert.ok(Math.abs(toba.rotation.y - toward) < .7);
  scene.reset();
  assert.equal(jar.cinematic(), CHANGE_REPLAY);
  jar.onTap();
  run(.5);
  assert.equal(fish.visible, true);
  assert.equal(woman.visible, false);
  run(CHANGE_REPLAY.duration);
  assert.equal(woman.visible, true);
  assert.equal(jar.cinematic(), null);
  scene.reset();
  film(scene, PROMISE_FILM_MAP);
  assert.equal(woman.visible, false);
  assert.equal(fish.visible, false);
  loader.unload();
});

test('Scene 4: Samosir sniffs the rice facing the camera with a smile, and the opening has one beat', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lunch'));
  assert.equal(at('lunch'), 3);
  assert.ok(LUNCH_STEPS.sniff[1] - LUNCH_STEPS.sniff[0] >= 2.5, 'the sniff is not rushed');
  const child = scene.scene.getObjectByName('Samosir');
  film(scene, LUNCH_FILM_MAP)(LUNCH_STEPS.sniff[0] + 1);
  const [cx, , cz] = LUNCH_POSE.position;
  const toCamera = Math.atan2(cx - child.position.x, cz - child.position.z);
  assert.ok(Math.abs(child.rotation.y - toCamera) < 1, 'Samosir’s face is toward the camera while he sniffs');
  loader.unload();
});

test('Scene 5: under the banyan Samosir eats three bites, one grain is left, and he looks guilty', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('nibble'), { playCue(cue) { cues.push(cue); return true; } });
  const run = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  assert.equal(at('nibble'), 4);
  assert.ok(scene.scene.getObjectByName('Banyan tree'));
  assert.equal(scene.scene.getObjectByName('Ruma Bolon'), undefined);
  assert.equal(scene.scene.getObjectByName('Toba'), undefined, 'Toba is not in this scene');
  const grain = scene.scene.getObjectByName('Last grain of rice');
  const food = scene.scene.getObjectByName('Rice and side dish');
  const child = scene.scene.getObjectByName('Samosir');
  const advance = film(scene, NIBBLE_FILM_MAP);
  assert.equal(food.visible, true);
  advance(NIBBLE_STEPS.grain + .3);
  assert.equal(cues.filter(cue => cue === SOUNDS.bite).length, 3);
  assert.equal(grain.visible, true);
  assert.equal(food.visible, false);
  advance(4);
  const [cx, , cz] = NIBBLE_POSE.position;
  assert.ok(Math.abs(child.rotation.y - Math.atan2(cx - child.position.x, cz - child.position.z)) < .6, 'Samosir faces the camera');
  const parcel = scene.tapTargets.find(target => target.id === 'nibble-parcel');
  scene.reset();
  assert.equal(parcel.cinematic(), BITE_CINEMATIC);
  parcel.onTap();
  run(.6);
  assert.equal(food.visible, true);
  run(BITE_CINEMATIC.duration);
  assert.equal(grain.visible, true);
  scene.reset();
  film(scene, NIBBLE_FILM_MAP);
  assert.equal(food.visible, true);
  loader.unload();
});

test('Scene 7: on a cloudy afternoon behind the house Ibu hugs Samosir, then points to the hill', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('warning'), { playCue(cue) { cues.push(cue); return true; } });
  assert.equal(at('warning'), 6);
  assert.ok(scene.scene.getObjectByName('Sopo rice barn'));
  assert.ok(scene.scene.getObjectByName('Clothesline'));
  assert.equal(scene.scene.getObjectByName('Toba'), undefined, 'Toba does not appear after Scene 6');
  const mother = scene.scene.getObjectByName('The woman from the golden fish');
  const child = scene.scene.getObjectByName('Samosir');
  const advance = film(scene, WARNING_FILM_MAP);
  const skyAtStart = scene.scene.background.getHex();
  advance(WARNING_STEPS.hug[0] + 1);
  assert.ok(mother.position.distanceTo(child.position) < 1.2, 'Samosir reaches Ibu');
  advance(WARNING_STEPS.point[0] + 1.5 - WARNING_STEPS.hug[0] - 1);
  assert.ok(cues.includes(SOUNDS.warning));
  assert.ok(Math.abs(mother.rotation.y - 1.75) < .2, 'Ibu turns toward the hill');
  advance(5);
  assert.notEqual(scene.scene.background.getHex(), skyAtStart, 'the sky darkens');
  scene.reset();
  const ibu = scene.tapTargets.find(target => target.id === 'woman');
  assert.equal(ibu.cinematic(), POINT_CINEMATIC);
  scene.reset();
  film(scene, WARNING_FILM_MAP);
  assert.equal(scene.scene.background.getHex(), skyAtStart);
  loader.unload();
});

test('Scene 8: in heavy rain Ibu and Samosir cross the bamboo bridge and stay above the rising flood', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('flood'), { playCue(cue) { cues.push(cue); return true; } });
  assert.equal(at('flood'), 7);
  assert.ok(scene.scene.getObjectByName('Bamboo crossing'));
  assert.equal(scene.scene.getObjectByName('Toba'), undefined);
  const rain = scene.scene.getObjectByName('Valley rain');
  const water = scene.scene.getObjectByName('Rising Lake Toba');
  const mother = scene.scene.getObjectByName('The woman from the golden fish');
  const child = scene.scene.getObjectByName('Samosir');
  const play = film(scene, FLOOD_FILM_MAP);
  const startX = mother.position.x;
  for (let frame = 0; frame < FLOOD_STEPS.settle * 20; frame++) {
    play(1 / 20);
    if (frame === 20) assert.equal(rain.visible, true, 'it rains from the start');
    if (water.visible) for (const figure of [mother, child]) assert.ok(figure.position.y > water.position.y, `${figure.name} stays above the water`);
  }
  assert.ok(Math.abs(water.position.y - FLOOD_TIMELINE.to) < .01, 'the fields are flooded, the lake is not full yet');
  assert.ok(mother.position.x > startX + 8, 'they crossed the bridge');
  assert.ok(cues.includes(SOUNDS.flood));
  scene.reset();
  const ibu = scene.tapTargets.find(target => target.id === 'woman');
  assert.equal(ibu.cinematic(), LOOK_BACK);
  scene.reset();
  film(scene, FLOOD_FILM_MAP);
  assert.ok(Math.abs(mother.position.x - startX) < .01);
  loader.unload();
});

test('Scene 4 ends with Ibu turning to point the way; Scene 5 has a sniff and a glance before the bites', () => {
  assert.ok(LUNCH_STEPS.point[0] >= LUNCH_STEPS.hand[1], 'Ibu points after the hand-over');
  const lunch = buildScene(story.load().sceneFactories, at('lunch'));
  const ibu = lunch.scene.scene.getObjectByName('The woman from the golden fish');
  const play = film(lunch.scene, LUNCH_FILM_MAP);
  const startYaw = ibu.rotation.y;
  play(LUNCH_STEPS.point[1]);
  assert.ok(ibu.rotation.y - startYaw > .4, 'Ibu turns toward Samosir');
  lunch.loader.unload();

  assert.ok(NIBBLE_STEPS.sniff[1] <= NIBBLE_STEPS.open[0] && NIBBLE_STEPS.glance[1] <= NIBBLE_STEPS.open[0] + .2);
  const nibble = buildScene(story.load().sceneFactories, at('nibble'));
  const samosir = nibble.scene.scene.getObjectByName('Samosir');
  let low = Infinity, high = -Infinity;
  const go = film(nibble.scene, NIBBLE_FILM_MAP);
  for (let i = 0; i < NIBBLE_STEPS.open[0] * 30; i++) {
    go(1 / 30);
    if (i / 30 > NIBBLE_STEPS.glance[0]) { low = Math.min(low, samosir.rotation.y); high = Math.max(high, samosir.rotation.y); }
  }
  assert.ok(high - low > .5, 'he looks left and right');
  nibble.loader.unload();
});

test('the story has ten scenes and a reading page, in order', () => {
  assert.deepEqual(story.load().sceneFactories.map(entry => entry.id),
    ['fishing', 'promise', 'home', 'lunch', 'nibble', 'broken-promise', 'warning', 'flood', 'lake', 'island', 'full-story']);
  assert.deepEqual(story.scenes.map(entry => entry.id), story.load().sceneFactories.map(entry => entry.id));
});

test('Scene 3: little Samosir runs to Ibu, grows into a boy who chases the hen, and the camera circles him', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('home'), { playCue(cue) { cues.push(cue); return true; } });
  let now = 0, playing = null;
  const clock = { t: 0 };
  // Story time while the film plays, scene time for the taps after it.
  const to = time => { if (playing) watchTo(scene, clock, HOME_FILM_MAP, time), now = time; else while (now < time - 1e-6) { scene.update(1 / 60); now += 1 / 60; } };
  assert.equal(at('home'), 2);
  scene.watch.start();
  scene.update(1 / 60);
  playing = true;
  const named = name => scene.scene.getObjectByName(name);
  const child = named('Samosir'), hen = named('Yard hen'), start = child.position.clone();
  assert.equal(named('Bamboo cradle'), undefined);
  assert.ok(child.visible && child.scale.x < .7, 'the scene starts with little Samosir');
  to(1.2);
  assert.ok(child.position.distanceTo(start) > .8, 'already running');
  assert.ok(cues.includes(SOUNDS.giggle));
  to(HOME_STEPS.cuddle[0] + .5);
  assert.ok(child.position.distanceTo(named('The woman from the golden fish').position) < 1, 'in his mother’s arms');
  let nearest = Infinity;
  while (now < HOME_STEPS.chase[1]) { to(now + .1); nearest = Math.min(nearest, child.position.distanceTo(hen.position)); }
  assert.ok(nearest > .5, `the hen keeps ahead (${nearest.toFixed(2)})`);
  to(HOME_STEPS.settle);
  playing = false;
  scene.reset();
  assert.equal(child.scale.x, 1);
  const orbit = createSceneOrbit(HOME_POSE), reach = [];
  for (let i = 0; i < 24; i++) {
    const { position, target } = orbit.pose();
    assert.ok(Math.hypot(target[0] - child.position.x, target[2] - child.position.z) < .01, 'the camera circles Samosir');
    reach.push(Math.hypot(position[0] - target[0], position[2] - target[2]));
    orbit.nudge(Math.PI / 12);
  }
  assert.ok(Math.max(...reach) - Math.min(...reach) < .01, 'a full, even circle');
  assert.ok(cues.includes(SOUNDS.bite), 'always hungry');
  const rest = child.position.clone(), henRest = hen.position.clone();
  const target = scene.tapTargets.find(entry => entry.id === 'home-hen');
  assert.equal(target.cinematic(), CHASE_REPLAY);
  target.onTap();
  to(now + 2);
  assert.ok(child.position.distanceTo(rest) > .5 && hen.position.distanceTo(henRest) > .5);
  to(now + 3.5);
  assert.ok(child.position.distanceTo(rest) < .001 && hen.position.distanceTo(henRest) < .001);
  assert.equal(target.cinematic(), null);
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(child.position.distanceTo(start) < .01 && child.scale.x < .7);
  loader.unload();
});

test('Scene 10: the golden fish leaps to greet Samosir, the neighbours arrive, and he waves', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('island'), { playCue(cue) { cues.push(cue); return true; } });
  const advance = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  assert.equal(at('island'), 9);
  assert.ok(ISLAND_INTRO.duration <= 14);
  assert.equal(scene.scene.getObjectByName('Toba'), undefined);
  const child = scene.scene.getObjectByName('Samosir'), fish = scene.scene.getObjectByName('Golden fish of the lake');
  const near = scene.scene.getObjectByName('Neighbours’ boat'), far = scene.scene.getObjectByName('Second boat');
  const started = near.position.clone();
  assert.ok(islandGround(child.position.x, child.position.z) < child.position.y, 'Samosir stands on dry land');
  let highest = 0;
  for (let i = 0; i < ISLAND_STEPS.settle * 60 + 30; i++) {
    scene.update(1 / 60);
    highest = Math.max(highest, fish.position.y);
    assert.ok(islandGround(fish.position.x, fish.position.z) < .06, 'the fish stays in the water of the bay');
    for (const boat of [near, far]) assert.ok(islandGround(boat.position.x, boat.position.z) < .01, 'the boats stay on the lake');
  }
  assert.ok(highest > 1.2);
  assert.ok(near.position.distanceTo(started) > 10 && near.position.distanceTo(child.position) < 4);
  assert.equal(cues.filter(cue => cue === SOUNDS.splash).length, 4, 'two leaps, in and out');
  const target = scene.tapTargets.find(entry => entry.id === 'golden-fish');
  assert.equal(target.cinematic(), FISH_LEAPS);
  target.onTap();
  advance(1.65);
  assert.ok(fish.position.y > 1);
  advance(4);
  assert.ok(fish.position.y < .1);
  for (const id of ['near-boat', 'far-boat', 'water-lilies', 'jetty-birds', 'buffalo', 'samosir']) scene.tapTargets.find(entry => entry.id === id).onTap();
  const bird = scene.scene.getObjectByName('Jetty bird'), perch = bird.position.clone();
  advance(1.5);
  assert.ok(bird.position.distanceTo(perch) > 1, 'the birds fly round');
  advance(3);
  assert.ok(bird.position.distanceTo(perch) < .01, 'and land again');
  scene.reset();
  assert.ok(near.position.distanceTo(started) < .1);
  loader.unload();
});
