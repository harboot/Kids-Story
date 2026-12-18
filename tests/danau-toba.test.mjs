import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/danau-toba/index.js';
import { INTRO, POSE, REPLAY, promiseGround } from '../stories/danau-toba/promise-scene.js';
import { createStoryIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { ISLAND_VIEW, LAKE_INTRO, LAKE_POSE, lakeGround } from '../stories/danau-toba/lake-scene.js';
import { floodHeight, lakeLevel } from '../stories/danau-toba/lake-weather.js';
import { hillHeight } from '../stories/danau-toba/valley.js';
import { SOUNDS } from '../stories/danau-toba/audio.js';
import { BITE_REPLAY, BROKEN_INTRO, BROKEN_POSE, brokenGround } from '../stories/danau-toba/broken-promise-scene.js';
import { LUNCH_INTRO, LUNCH_POSE, LUNCH_REPLAY, lunchGround } from '../stories/danau-toba/lunch-scene.js';
import { FISHING_INTRO, FISHING_POSE, CATCH_REPLAY, fishingGround } from '../stories/danau-toba/fishing-scene.js';
import { assertCameraClear, CAMERA_CLEARANCE, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE, visibleSize } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);

for (const scale of [1, PORTRAIT_SCALE]) {
  test(`Toba opening and replay cameras clear the valley at scale ${scale}`, () => {
    for (const plan of [FISHING_INTRO, CATCH_REPLAY]) assertCameraClear(plan, fishingGround, 35, scale, FISHING_POSE);
    for (const plan of [INTRO, REPLAY]) assertCameraClear(plan, promiseGround, 35, scale, POSE);
    for (const plan of [LUNCH_INTRO, LUNCH_REPLAY]) assertCameraClear(plan, lunchGround, 35, scale, LUNCH_POSE);
    for (const plan of [BROKEN_INTRO, BITE_REPLAY]) assertCameraClear(plan, brokenGround, 35, scale, BROKEN_POSE);
    assertCameraClear(LAKE_INTRO, lakeGround, 38, scale, LAKE_POSE);
    assertCameraClear(ISLAND_VIEW, (x, z) => Math.max(lakeLevel, lakeGround(x, z)), 38, scale, LAKE_POSE);
    const orbit = createSceneOrbit(LAKE_POSE);
    orbit.setDistanceScale(scale);
    const intro = createStoryIntro(LAKE_INTRO);
    intro.play();
    for (let frame = 0; frame <= LAKE_INTRO.duration * 60; frame++) {
      const [, y] = intro.apply(orbit.pose(), scale).position;
      assert.ok(y > floodHeight(frame / 60) + CAMERA_CLEARANCE, `camera stays above rising water at frame ${frame}`);
      intro.update(1 / 60);
    }
  });
}
checkScaleAndTempo(story, { main: { fishing: 'toba', promise: 'toba', 'broken-promise': 'toba' }, scenery: /^(golden-fish|float|frog-stone|lunch-parcel|yard-hen|samosir|field-parcel|dragonfly|summit-puddle|wet-leaves|butterfly-flowers|juggling-crab|kingfisher|rice-basket|water-jar|rice-mortar|paddy-scarecrow|paddy-ducks|umbrella-snail|rain-cloud|lake-flowers|songbird-branch|lake-fish-ripple)$/, retap: true });
checkMergeSafety(story);

test('the fish transforms in the opening and the float alternates transformation and a splash', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('promise'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const fish = scene.scene.getObjectByName('Golden fish');
  const woman = scene.scene.getObjectByName('The woman from the golden fish');
  const float = scene.tapTargets.find(target => target.id === 'float');
  const frog = scene.scene.getObjectByName('Frog');
  const stone = scene.tapTargets.find(target => target.id === 'frog-stone');

  assert.equal(woman.visible, false);
  advance(5);
  assert.equal(fish.visible, true);
  advance(9);
  assert.equal(fish.visible, false);
  assert.equal(woman.visible, true);
  assert.equal(float.cinematic(), REPLAY);
  float.onTap();
  advance(1.5);
  assert.equal(fish.visible, true);
  assert.equal(woman.visible, false);
  advance(7);
  assert.equal(woman.visible, true);
  assert.equal(float.cinematic(), null);
  float.onTap();
  advance(.5);
  assert.equal(fish.visible, true);
  assert.equal(woman.visible, true);
  stone.onTap();
  advance(.9);
  assert.ok(frog.position.x > 1.9);
  scene.reset();
  assert.equal(frog.position.x, 1.03);
  assert.equal(woman.visible, false);
  loader.unload();
});

test('Samosir gets up, takes the parcel, and can replay the sniff while the yard hen chases a grain', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lunch'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const parcel = scene.tapTargets.find(target => target.id === 'lunch-parcel');
  const hen = scene.tapTargets.find(target => target.id === 'yard-hen');
  const child = scene.scene.getObjectByName('Samosir');
  const grain = scene.scene.getObjectByName('Rolling rice grain');
  const startingParcel = parcel.object.position.clone();
  const startingHen = hen.object.position.clone();
  const crouchedSize = visibleSize(child);
  advance(13);
  assert.ok(visibleSize(child) >= 1.4);
  assert.ok(visibleSize(child) > crouchedSize);
  assert.ok(parcel.object.position.distanceTo(startingParcel) > 1);
  assert.ok(parcel.object.position.distanceTo(child.position) < 1);
  assert.equal(parcel.cinematic(), LUNCH_REPLAY);
  parcel.onTap();
  advance(1.5);
  assert.ok(scene.scene.getObjectByName('Rice steam').visible);
  advance(3);
  assert.equal(parcel.cinematic(), null);
  hen.onTap();
  advance(.85);
  assert.ok(hen.object.position.distanceTo(startingHen) > .7);
  assert.equal(grain.visible, true);
  advance(1.5);
  assert.ok(hen.object.position.distanceTo(startingHen) < .001);
  assert.equal(grain.visible, false);
  scene.reset();
  assert.ok(parcel.object.position.distanceTo(startingParcel) < .001);
  loader.unload();
});

test('three bites leave one grain, Toba breaks his promise, and the field interactions reset', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('broken-promise'), { playCue(cue) { cues.push(cue); return true; } });
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const child = scene.scene.getObjectByName('Samosir');
  const parcel = scene.tapTargets.find(target => target.id === 'field-parcel');
  const dragonfly = scene.tapTargets.find(target => target.id === 'dragonfly');
  const grain = scene.scene.getObjectByName('Last grain of rice');
  const food = scene.scene.getObjectByName('Rice and side dish');
  assert.equal(grain.visible, false);
  assert.equal(food.visible, true);
  advance(5);
  assert.equal(cues.filter(cue => cue === SOUNDS.bite).length, 3);
  assert.equal(grain.visible, true);
  assert.equal(food.visible, false);
  advance(5);
  assert.ok(cues.includes(SOUNDS.outburst));
  const fieldZ = child.position.z;
  advance(4);
  assert.ok(child.position.z < fieldZ - 2);
  assert.equal(parcel.cinematic(), BITE_REPLAY);
  parcel.onTap();
  advance(1.1);
  assert.equal(food.visible, true);
  advance(4.7);
  assert.equal(grain.visible, true);
  assert.equal(parcel.cinematic(), null);
  const perch = dragonfly.object.position.clone();
  dragonfly.onTap();
  advance(1.1);
  assert.ok(dragonfly.object.position.y > perch.y + .35);
  advance(2);
  assert.ok(dragonfly.object.position.distanceTo(perch) < .001);
  scene.reset();
  assert.equal(food.visible, true);
  assert.equal(grain.visible, false);
  loader.unload();
});

test('Samosir climbs out of the flood and the finale changes from rain to a playable dry summit', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lake'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const samosir = scene.scene.getObjectByName('Samosir');
  const mother = scene.scene.getObjectByName('The woman from the golden fish');
  const lake = scene.scene.getObjectByName('Rising Lake Toba');
  const rain = scene.scene.getObjectByName('Valley rain');
  const bird = scene.scene.getObjectByName('Summit bird');
  const ripple = scene.scene.getObjectByName('Puddle ripple');
  const puddle = scene.tapTargets.find(target => target.id === 'summit-puddle');
  const leaves = scene.tapTargets.find(target => target.id === 'wet-leaves');
  assert.equal(lake.visible, false);
  assert.equal(mother.visible, true);
  assert.equal(puddle.object.visible, false);
  for (let frame = 0; frame < 14 * 60; frame++) {
    scene.update(1 / 60);
    if (lake.visible) assert.ok(samosir.position.y > lake.position.y, 'Samosir stays above the rising lake');
    if (frame === 390) assert.equal(rain.visible, true);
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
  assert.equal(lake.visible, false);
  assert.equal(bird.visible, false);
  assert.equal(samosir.position.y, 0);
  loader.unload();
});

test('the riverbank butterflies, crab, and kingfisher react and return to rest', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('promise'));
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
  assert.equal(rain.visible, false);
  assert.equal(songbird.visible, false);
  loader.unload();
});

test('Toba casts into the lowered river and the line stays attached as he lands the fish', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('promise'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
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
  const nearX = float.position.x;
  advance(2.5);
  assert.ok(river.geometry.attributes.position.getY(0) < -.5);
  assert.ok(float.position.x > nearX + .8);
  assert.ok(float.position.y < -.5);
  checkLine();
  advance(2);
  assert.ok(float.position.y > .4);
  checkLine();
  advance(2.5);
  assert.equal(line.visible, false);
  assert.ok(float.position.y < -.5);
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

test('Scene 2 carries over the lowered river and Scene 3 opens on fields without houses', () => {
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

test('Mother reaches the summit before the flood finishes and becomes a fish after jumping', () => {
  const { scene, loader } = buildScene(story.load().sceneFactories, at('lake'));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const mother = scene.scene.getObjectByName('The woman from the golden fish');
  const fish = scene.scene.getObjectByName('Mother as the golden fish');
  const lake = scene.scene.getObjectByName('Rising Lake Toba');
  advance(9);
  assert.ok(mother.visible && mother.position.y > 8);
  assert.ok(lake.position.y < lakeLevel && !fish.visible);
  advance(2);
  assert.equal(lake.position.y, lakeLevel);
  assert.ok(mother.visible && !fish.visible);
  advance(1.5);
  assert.ok(!mother.visible && fish.visible && fish.position.y > lakeLevel);
  advance(1.5);
  assert.equal(fish.visible, false);
  scene.reset();
  assert.ok(mother.visible && !fish.visible && mother.position.y === 0);
  loader.unload();
});

test('the fishing and lunch scenes share houses and villagers on both banks', () => {
  const factories = story.load().sceneFactories;
  const houses = [];
  const villagers = [];
  for (const index of [at('promise'), at('lunch')]) {
    const { scene, loader } = buildScene(factories, index);
    const homes = scene.scene.children.filter(object => object.name === 'Ruma Bolon');
    houses.push(homes.map(home => [...home.position.toArray(), home.rotation.y]));
    villagers.push(scene.tapTargets.filter(target => target.id.startsWith('resident-')).map(target => target.object.name));
    loader.unload();
  }
  assert.deepEqual(houses[0], houses[1]);
  assert.equal(houses[0].length, 13);
  assert.ok(houses[0].filter(([x]) => x > 5).length >= 5);
  assert.deepEqual(villagers[0], villagers[1]);
  assert.equal(villagers[0].length, 12);
});

test('Scene 1: alone at a misty forest river, Toba lands the golden fish in his basket and turns to it', () => {
  const cues = [];
  const { scene, loader } = buildScene(story.load().sceneFactories, at('fishing'), { playCue(cue) { cues.push(cue); return true; } });
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  assert.equal(at('fishing'), 0);
  assert.equal(scene.scene.getObjectByName('Ruma Bolon'), undefined, 'no village at the forest river');
  assert.equal(scene.scene.getObjectByName('The woman from the golden fish'), undefined);
  assert.ok(scene.scene.fog.far < 40, 'morning mist');
  assert.ok(FISHING_INTRO.duration <= 12);
  const fish = scene.scene.getObjectByName('Golden fish');
  const basket = scene.scene.getObjectByName('Toba’s fish basket');
  const toba = scene.scene.getObjectByName('Toba');
  const rod = scene.scene.getObjectByName('Bamboo fishing rod');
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
  const float = scene.tapTargets.find(target => target.id === 'float');
  assert.equal(float.cinematic(), CATCH_REPLAY);
  float.onTap();
  advance(.5);
  assert.equal(fish.visible, false, 'the replay starts before the bite');
  assert.equal(rod.visible, true);
  advance(CATCH_REPLAY.duration);
  assert.equal(fish.visible, true);
  assert.equal(float.cinematic(), null);
  scene.reset();
  assert.equal(fish.visible, false);
  assert.equal(toba.rotation.y, 1.08);
  loader.unload();
});
