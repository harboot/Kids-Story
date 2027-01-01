import { initLanguage } from '../core/i18n.js';
import { createAudio } from '../core/audio.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/abc-land/index.js';
import { around } from '../stories/abc-land/layout.js';
import { SPACE_INTRO, SPACE_LAYOUT, SPACE_POSE, SPACE_STEPS, rocketHeight, spaceGround } from '../stories/abc-land/space-scene.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { createSceneBadge } from '../core/scene-badge.js';
import * as THREE from '../vendor/three.module.min.js';
import { LETTER_LAYOUT, LETTER_NAMES, LETTER_NAMES_ID, markId } from '../stories/abc-land/letter-objects.js';
import { REVEAL } from '../stories/abc-land/letter-reveal.js';
import { CAST_LAYOUT } from '../stories/abc-land/characters.js';
import { FOREST_CAST, FOREST_INTRO, FOREST_POSE, FOREST_STEPS, forestGround } from '../stories/abc-land/forest-scene.js';
import { FOREST_LETTERS } from '../stories/abc-land/forest-letters.js';
import { POND } from '../stories/abc-land/forest-set.js';
import { FARM_CAST, FARM_INTRO, FARM_POSE, FARM_STEPS, farmGround } from '../stories/abc-land/farm-scene.js';
import { FARM_LETTERS } from '../stories/abc-land/farm-letters.js';
import { SNOW_CAST, SNOW_INTRO, SNOW_POSE, SNOW_STEPS, snowGround } from '../stories/abc-land/snow-scene.js';
import { SNOW_LETTERS } from '../stories/abc-land/snow-letters.js';
import { PLANET_CAST, PLANET_INTRO, PLANET_POSE, PLANET_STEPS, planetGround, saucerHeight } from '../stories/abc-land/planet-scene.js';
import { PLANET_LETTERS } from '../stories/abc-land/planet-letters.js';
import { PLANET_SPOTS } from '../stories/abc-land/planet-set.js';
import { CANDY_CAST, CANDY_INTRO, CANDY_POSE, CANDY_STEPS, candyGround } from '../stories/abc-land/candy-scene.js';
import { CANDY_LETTERS } from '../stories/abc-land/candy-letters.js';
import { PIRATE_CAST, PIRATE_INTRO, PIRATE_POSE, PIRATE_STEPS, SWING, pirateGround, swingSpot } from '../stories/abc-land/pirate-scene.js';
import { PIRATE_NUMBERS } from '../stories/abc-land/pirate-numbers.js';
import { HULL, MASTS } from '../stories/abc-land/pirate-set.js';
import { BAKERY_CAST, BAKERY_INTRO, BAKERY_POSE, BAKERY_STEPS, bakeryGround, slideSpot } from '../stories/abc-land/bakery-scene.js';
import { BAKERY_NUMBERS } from '../stories/abc-land/bakery-numbers.js';
import { SLIDE, TABLE_PROPS } from '../stories/abc-land/bakery-set.js';
import { createStoryIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

checkScaleAndTempo(story, { main: 'kid', mainLabel: 'the kid', scenery: /^(letter-|dome-|rover|greenhouse|earth|planet|flag|antenna|crates|rocket|fireflies|mushrooms|flowers|pond|barn|windmill|cart|sunflowers|pumpkin|snowman|cabin|pine|sled|house|geyser|bulbs|saucer|moons|cake|jello|lollipops|cupcakes|boat|cloud|number-|enemy-|ally-|dolphins|gulls|chest|glass|teapot|cocoa|flour|sprinkles|oven|clock|ants)/ });
checkMergeSafety(story);

for (const aspect of [16 / 9, 9 / 16]) test(`space opening clears the deck and the base at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...SPACE_POSE.framing }, aspect);
  assert.equal(distanceScale, 1, 'portrait never steps the camera back from its spot');
  assertCameraClear(SPACE_INTRO, spaceGround, 30, distanceScale, SPACE_POSE);
  assertRocketClear();
});

test('around: 0° is straight ahead, 90° to the right, and the front faces the camera', () => {
  const ahead = around(0, 10), right = around(90, 10);
  assert.ok(Math.abs(ahead.x) < 1e-9 && Math.abs(ahead.z + 10) < 1e-9);
  assert.ok(Math.abs(right.x - 10) < 1e-9 && Math.abs(right.z) < 1e-9);
  for (const spot of [ahead, right, around(215, 16)]) {
    const front = [Math.sin(spot.yaw), Math.cos(spot.yaw)]; // local +z in the world
    const toCamera = [-spot.x, -spot.z].map(n => n / Math.hypot(spot.x, spot.z));
    assert.ok(front[0] * toCamera[0] + front[1] * toCamera[1] > .999);
  }
});

test('the space scene keeps the camera on its spot: turning and tilting move only the view', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  assert.equal(scene.config.rotateInPlace, true);
  assert.deepEqual(scene.position, [0, 1.6, 0]);
  assert.equal(scene.config.lookUpLimit, 45);
  assert.equal(scene.config.lookDownLimit, 25);
  loader.unload();
});

test('every ABC Land scene stops looking up at 45° so the view never swings overhead', () => {
  const factories = story.load().sceneFactories.slice(0, -1); // the last one is the reading page
  assert.equal(factories.length, 8);
  factories.forEach((_, i) => {
    const { loader, scene } = buildScene(factories, i);
    assert.equal(scene.config.lookUpLimit, 45, `scene ${i + 1}`);
    loader.unload();
  });
});

for (const [index, order] of [[0, ['C', 'A', 'E', 'B', 'D', 'A']], [1, ['J', 'F', 'H', 'G', 'I', 'F']], [2, ['N', 'K', 'M', 'L', 'K']], [3, ['R', 'O', 'Q', 'P', 'Q']], [4, ['V', 'S', 'U', 'T', 'S']], [5, ['Y', 'W', 'Z', 'X', 'W']], [6, ['3', '1', '5', '2', '4', '1']], [7, ['8', '6', '10', '7', '9', '6']]]) test(`scene ${index + 1}: tapping a ${/\d/.test(order[1]) ? 'number' : 'letter'} shows "${order[1]} found!", chimes and says its name, every time; nothing is counted`, () => {
  const spoken = [], cues = [], badge = createSceneBadge(null);
  const audio = { playCue(cue) { cues.push(cue); return true; }, speak(text) { spoken.push(text); return true; } };
  const loader = createSceneLoader(THREE, { services: { audio, badge } });
  const scene = loader.load(story.load().sceneFactories[index], index);
  for (const letter of order) {
    const target = scene.tapTargets.find(t => t.id === markId(letter));
    target.onTap({});
    assert.deepEqual([badge.last.mark, badge.last.text], [letter, `${letter} found!`]);
    assert.equal(spoken.at(-1), LETTER_NAMES[letter]);
    for (let i = 0; i < 30; i++) scene.update(1 / 60);
    let outline = 0;
    target.object.traverse(node => { if (node.name === 'Letter outline' && node.visible) outline++; });
    assert.ok(outline > 0, `${letter}: the outline draws itself`);
    for (let i = 0; i < REVEAL.end * 60 + 5; i++) scene.update(1 / 60);
    outline = 0;
    target.object.traverse(node => { if (node.name === 'Letter outline' && node.visible) outline++; });
    assert.equal(outline, 0, `${letter}: the outline is gone again`);
  }
  assert.equal(spoken.length, order.length);
  assert.ok(cues.length >= order.length * 2, 'a chime and the thing\'s own sound each time');
  loader.unload();
});

test('the letters are spread round the camera, one per view, and C hangs in the sky', () => {
  const angles = Object.values(LETTER_LAYOUT).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 50, `letters ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
  const c = LETTER_LAYOUT.C, elevation = Math.atan2(c.y - 1.6, Math.hypot(c.x, c.z)) * 180 / Math.PI;
  assert.ok(elevation > 30 && elevation < 50, 'C is high enough to look up to, below the look-up limit');
  assert.ok(Math.hypot(c.x, c.y, c.z) < 100, 'C is inside the camera\'s far plane');
});

// The camera never flies into the rocket while it comes down (the rocket is a moving prop).
function assertRocketClear() {
  const intro = createStoryIntro(SPACE_INTRO), orbit = createSceneOrbit(SPACE_POSE), r = SPACE_LAYOUT.rocket;
  intro.play();
  for (let frame = 0; frame <= SPACE_INTRO.duration * 60; frame++) {
    const t = frame / 60, [x, y, z] = intro.apply(orbit.pose()).position, base = rocketHeight(t);
    const inside = Math.hypot(x - r.x, z - r.z) < 1.6 && y > base - 1.2 && y < base + 5;
    assert.ok(!inside, `the camera clears the rocket at ${t.toFixed(2)} s`);
    intro.update(1 / 60);
  }
}

test('the opening lands the rocket, opens the hatch and brings the astronaut to its spot, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  const rocket = scene.scene.getObjectByName('Landing rocket'), astronaut = scene.scene.getObjectByName('Little astronaut');
  const home = [CAST_LAYOUT.kid.x, CAST_LAYOUT.kid.z];
  for (const round of [0, 1]) {
    assert.ok(rocket.position.y > 25, `round ${round}: the rocket starts high in the sky`);
    assert.equal(astronaut.visible, false, 'the astronaut is still inside');
    for (let i = 0; i < 60 * (SPACE_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.equal(rocket.position.y, 0);
    assert.equal(astronaut.visible, true);
    assert.ok(Math.hypot(astronaut.position.x - home[0], astronaut.position.z - home[1]) < 1e-6, 'the astronaut is back on its own spot');
    scene.reset();
  }
  loader.unload();
});

test('the cast keeps its body in every theme and only the costume changes', async () => {
  const { COSTUMES, costumeOf } = await import('../stories/abc-land/costumes.js');
  for (const [theme, cast] of Object.entries(COSTUMES)) for (const who of ['kid', 'robot', 'alien']) {
    assert.equal(typeof cast[who]?.dress, 'function', `${theme}: ${who} has a costume`);
    assert.ok(cast[who].name, `${theme}: ${who} costume names the figure`);
  }
  assert.throws(() => costumeOf('jungle-that-does-not-exist', 'kid'), RangeError);
});

for (const aspect of [16 / 9, 9 / 16]) test(`forest opening comes down into the clearing clear of the ground at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...FOREST_POSE.framing }, aspect);
  assert.equal(distanceScale, 1);
  assertCameraClear(FOREST_INTRO, forestGround, 13, distanceScale, FOREST_POSE);
});

test('the forest scene turns in place like the space scene', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1);
  assert.equal(scene.config.rotateInPlace, true);
  assert.deepEqual(scene.position, [0, 1.6, 0]);
  assert.equal(scene.config.lookDownLimit, 25);
  loader.unload();
});

test('the forest letters F to J are spread round the camera, and J hangs over the pond', () => {
  const angles = Object.values(FOREST_LETTERS).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  assert.deepEqual(Object.keys(FOREST_LETTERS), ['F', 'G', 'H', 'I', 'J']);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 50, `letters ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
  assert.ok(Math.hypot(FOREST_LETTERS.J.x - POND.x, FOREST_LETTERS.J.z - POND.z) < POND.radius, 'the hook hangs over the water');
});

test('the forest opening walks the explorer and the robot in to their spots, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1);
  const kid = scene.scene.getObjectByName('Little explorer'), robot = scene.scene.getObjectByName('Robot');
  const near = (object, spot) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z);
  for (const round of [0, 1]) {
    assert.ok(near(kid, FOREST_CAST.kid) > 8, `round ${round}: the explorer starts out on the path`);
    assert.ok(near(robot, FOREST_CAST.robot) > 8, 'the robot starts behind it');
    for (let i = 0; i < 60 * (FOREST_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.ok(near(kid, FOREST_CAST.kid) < 1e-6, 'the explorer is on its own spot');
    assert.ok(near(robot, FOREST_CAST.robot) < 1e-6, 'the robot is on its own spot');
    scene.reset();
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`farm opening comes down from the rooster to the yard clear of the ground at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...FARM_POSE.framing }, aspect);
  assert.equal(distanceScale, 1);
  assertCameraClear(FARM_INTRO, farmGround, 12, distanceScale, FARM_POSE);
});

test('the farm letters K to N are spread round the camera, and M stands far off on the horizon', () => {
  assert.deepEqual(Object.keys(FARM_LETTERS), ['K', 'L', 'M', 'N']);
  const angles = Object.values(FARM_LETTERS).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 70, `letters ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
  const m = FARM_LETTERS.M;
  assert.ok(Math.hypot(m.x, m.z) > 40 && Math.hypot(m.x, m.z) < 60, 'M is on the horizon, inside the far plane');
});

test('the farm opening brings the farmer out of the barn and the robot to their spots, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2);
  const kid = scene.scene.getObjectByName('Little farmer'), robot = scene.scene.getObjectByName('Robot');
  const near = (object, spot) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z);
  for (const round of [0, 1]) {
    assert.equal(kid.visible, false, `round ${round}: the farmer is still in the barn`);
    assert.ok(near(robot, FARM_CAST.robot) > 7, 'the robot starts by the barn');
    for (let i = 0; i < 60 * (FARM_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.equal(kid.visible, true);
    assert.ok(near(kid, FARM_CAST.kid) < 1e-6, 'the farmer is on its own spot');
    assert.ok(near(robot, FARM_CAST.robot) < 1e-6, 'the robot is on its own spot');
    scene.reset();
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`snow opening comes down from the mountains to the square clear of the snow at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...SNOW_POSE.framing }, aspect);
  assert.equal(distanceScale, 1);
  assertCameraClear(SNOW_INTRO, snowGround, 13, distanceScale, SNOW_POSE);
});

test('the snow letters O to R are spread round the camera', () => {
  assert.deepEqual(Object.keys(SNOW_LETTERS).sort(), ['O', 'P', 'Q', 'R']);
  const angles = Object.values(SNOW_LETTERS).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 70, `letters ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
});

test('the snow scene has lots of penguins, three groups of them tappable', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3);
  let penguins = 0;
  scene.scene.traverse(node => { if (/penguin \d|^Pond penguin$|^Sliding penguin$|^Parent penguin$/.test(node.name)) penguins++; });
  assert.ok(penguins >= 8, `${penguins} penguins`);
  for (const id of ['penguins', 'penguin-slide', 'penguin-chicks']) assert.ok(scene.tapTargets.some(t => t.id === id), id);
  loader.unload();
});

test('the snow opening runs the skier and the robot in to their spots, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3);
  const kid = scene.scene.getObjectByName('Little skier'), robot = scene.scene.getObjectByName('Robot');
  const near = (object, spot) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z);
  for (const round of [0, 1]) {
    assert.ok(near(kid, SNOW_CAST.kid) > 8, `round ${round}: the skier starts at the hill`);
    for (let i = 0; i < 60 * (SNOW_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.ok(near(kid, SNOW_CAST.kid) < 1e-6, 'the skier is on its own spot');
    assert.ok(near(robot, SNOW_CAST.robot) < 1e-6, 'the robot is on its own spot');
    assert.equal(robot.rotation.z, 0, 'the robot stands upright again');
    scene.reset();
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`planet opening follows the saucer down clear of the ground and the saucer at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...PLANET_POSE.framing }, aspect);
  assert.equal(distanceScale, 1);
  assertCameraClear(PLANET_INTRO, planetGround, 13, distanceScale, PLANET_POSE);
  const intro = createStoryIntro(PLANET_INTRO), orbit = createSceneOrbit(PLANET_POSE), s = PLANET_SPOTS.saucer;
  intro.play();
  for (let frame = 0; frame <= PLANET_INTRO.duration * 60; frame++) {
    const t = frame / 60, [x, y, z] = intro.apply(orbit.pose()).position, base = saucerHeight(t);
    assert.ok(!(Math.hypot(x - s.x, z - s.z) < 2.2 && y > base - .5 && y < base + 2.2), `the camera clears the saucer at ${t.toFixed(2)} s`);
    intro.update(1 / 60);
  }
});

test('the planet letters S to V are spread round the camera', () => {
  assert.deepEqual(Object.keys(PLANET_LETTERS), ['S', 'T', 'U', 'V']);
  const angles = Object.values(PLANET_LETTERS).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 70, `letters ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
});

test('the planet opening lands the saucer and brings the visitor and the robot to their spots, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 4);
  const saucer = scene.scene.getObjectByName('Flying saucer'), kid = scene.scene.getObjectByName('Little visitor'), robot = scene.scene.getObjectByName('Robot');
  const near = (object, spot) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z);
  for (const round of [0, 1]) {
    assert.ok(saucer.position.y > 20, `round ${round}: the saucer starts high in the sky`);
    assert.equal(kid.visible, false, 'the visitor is still inside');
    for (let i = 0; i < 60 * (PLANET_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.equal(saucer.position.y, 0);
    assert.equal(kid.visible, true);
    assert.ok(near(kid, PLANET_CAST.kid) < 1e-6 && near(robot, PLANET_CAST.robot) < 1e-6, 'both are on their own spots');
    scene.reset();
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`candy opening follows the boat down the chocolate river clear of the ground at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...CANDY_POSE.framing }, aspect);
  assert.equal(distanceScale, 1);
  assertCameraClear(CANDY_INTRO, candyGround, 42, distanceScale, CANDY_POSE);
});

test('the candy letters W to Z are spread round the camera', () => {
  assert.deepEqual(Object.keys(CANDY_LETTERS).sort(), ['W', 'X', 'Y', 'Z']);
  const angles = Object.values(CANDY_LETTERS).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 70, `letters ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
});

test('the candy opening floats the boat in, brings the baker and the robot to their spots, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 5);
  const boat = scene.scene.getObjectByName('Biscuit boat'), kid = scene.scene.getObjectByName('Little baker'), robot = scene.scene.getObjectByName('Robot');
  const near = (object, spot) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z);
  for (const round of [0, 1]) {
    assert.ok(boat.position.x < -25, `round ${round}: the boat starts far up the river`);
    for (let i = 0; i < 60 * (CANDY_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.equal(boat.position.x, 0, 'the boat is at the dock');
    assert.ok(near(kid, CANDY_CAST.kid) < 1e-6 && near(robot, CANDY_CAST.robot) < 1e-6, 'both are on their own spots');
    scene.reset();
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`pirate opening comes down from over the battle to the deck clear of the sea and the deck at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...PIRATE_POSE.framing }, aspect);
  assert.equal(distanceScale, 1);
  assertCameraClear(PIRATE_INTRO, pirateGround, 40, distanceScale, PIRATE_POSE);
  // It never flies through a mast or a sail: below the lowest sail whenever it is over the ship.
  const intro = createStoryIntro(PIRATE_INTRO), orbit = createSceneOrbit(PIRATE_POSE);
  intro.play();
  for (let frame = 0; frame <= PIRATE_INTRO.duration * 60; frame++) {
    const [x, y, z] = intro.apply(orbit.pose()).position;
    if (Math.abs(x) < HULL.half + 1 && y > 2.9) for (const { z: mz } of Object.values(MASTS)) assert.ok(Math.abs(z - mz) > 1, `clear of the mast and sails at ${z.toFixed(1)}, frame ${frame}`);
    intro.update(1 / 60);
  }
});

test('the pirate numbers 1 to 5 are spread round the camera on the deck, below 30°', () => {
  assert.deepEqual(Object.keys(PIRATE_NUMBERS), ['1', '2', '3', '4', '5']);
  const angles = Object.values(PIRATE_NUMBERS).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 55, `numbers ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
  const { loader, scene } = buildScene(story.load().sceneFactories, 6);
  for (const n of Object.keys(PIRATE_NUMBERS)) {
    const target = scene.tapTargets.find(t => t.id === `number-${n}`);
    const box = new THREE.Box3().setFromObject(target.object), d = Math.hypot(target.object.position.x, target.object.position.z);
    assert.ok(Math.atan2(box.max.y - 1.6, d) * 180 / Math.PI < 30, `${n} is below 30° up`);
  }
  loader.unload();
});

test('the pirate scene: a friendly battle, crew to tap, and nothing on our deck rocks', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6);
  for (const id of ['gunner', 'duel', 'swinger', 'lookout', 'helmsman', 'enemy-1', 'enemy-2', 'ally-1', 'ally-2', 'dolphins', 'gulls', 'chest']) assert.ok(scene.tapTargets.some(t => t.id === id), id);
  const deck = scene.scene.getObjectByName('Pirate ship');
  let flying = 0;
  for (let i = 0; i < 60 * 20; i++) {
    scene.update(1 / 60);
    scene.scene.traverse(node => { if (/^Foam ball/.test(node.name) && node.visible) flying++; });
    assert.equal(deck.position.y, 0);
    assert.equal(deck.rotation.x + deck.rotation.z, 0);
  }
  assert.ok(flying > 0, 'foam balls fly between the ships');
  loader.unload();
});

test('the pirate opening swings the kid in on a rope, rolls the robot to its spot, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6);
  const kid = scene.scene.getObjectByName('Little captain'), robot = scene.scene.getObjectByName('Robot'), rope = scene.scene.getObjectByName('Kid rope');
  const near = (object, spot) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z);
  const top = swingSpot((PIRATE_STEPS.swing[0] + PIRATE_STEPS.swing[1]) / 2);
  assert.ok(top.y > .8, 'the kid flies over the deck at the middle of the swing');
  for (const round of [0, 1]) {
    assert.ok(Math.hypot(kid.position.x - SWING.from.x, kid.position.z - SWING.from.z) < 1e-6, `round ${round}: the kid starts on the port rail`);
    assert.equal(rope.visible, true);
    for (let i = 0; i < 60 * (PIRATE_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.equal(rope.visible, false);
    assert.equal(kid.position.y, 0, 'the kid has landed');
    assert.ok(near(kid, PIRATE_CAST.kid) < 1e-6 && near(robot, PIRATE_CAST.robot) < 1e-6, 'both are on their own spots');
    scene.reset();
  }
  loader.unload();
});

for (const aspect of [16 / 9, 9 / 16]) test(`bakery opening comes down from the kitchen to the cake table clear of the table and the cakes at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...BAKERY_POSE.framing }, aspect);
  assert.equal(distanceScale, 1);
  assertCameraClear(BAKERY_INTRO, bakeryGround, 31, distanceScale, BAKERY_POSE);
  const intro = createStoryIntro(BAKERY_INTRO), orbit = createSceneOrbit(BAKERY_POSE);
  intro.play();
  for (let frame = 0; frame <= BAKERY_INTRO.duration * 60; frame++) {
    const [x, y, z] = intro.apply(orbit.pose()).position;
    for (const [px, pz, r, top] of TABLE_PROPS) assert.ok(Math.hypot(x - px, z - pz) > r + .5 || y > top + 1, `clear of a prop at ${px.toFixed(1)}, ${pz.toFixed(1)}, frame ${frame}`);
    intro.update(1 / 60);
  }
});

test('the bakery numbers 6 to 10 are spread round the camera on the table, below 30°', () => {
  assert.deepEqual(Object.keys(BAKERY_NUMBERS), ['6', '7', '8', '9', '10']);
  const angles = Object.values(BAKERY_NUMBERS).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 55, `numbers ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
  const { loader, scene } = buildScene(story.load().sceneFactories, 7);
  for (const n of Object.keys(BAKERY_NUMBERS)) {
    const target = scene.tapTargets.find(t => t.id === `number-${n}`);
    const box = new THREE.Box3().setFromObject(target.object), d = Math.hypot(target.object.position.x, target.object.position.z);
    assert.ok(Math.atan2(box.max.y - 1.6, d) * 180 / Math.PI < 30, `${n} is below 30° up`);
  }
  loader.unload();
});

test('the bakery scene: the friends are as tall as a glass, the world is giant, and the ants keep marching', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7);
  for (const id of ['glass', 'cake', 'teapot', 'cocoa', 'flour', 'mouse', 'sprinkles', 'cupcakes', 'jello', 'oven', 'clock', 'ants']) assert.ok(scene.tapTargets.some(t => t.id === id), id);
  const height = id => new THREE.Box3().setFromObject(scene.tapTargets.find(t => t.id === id).object).getSize(new THREE.Vector3()).y;
  assert.ok(Math.abs(height('glass') - height('kid')) < .2, `the glass (${height('glass').toFixed(2)}) is as tall as the kid (${height('kid').toFixed(2)})`);
  for (const id of ['cake', 'teapot', 'flour']) assert.ok(height(id) > height('kid') * 1.3, `${id} is giant next to the kid`);
  const ant = scene.scene.getObjectByName('Ant 1'), start = ant.position.clone();
  for (let i = 0; i < 60 * 3; i++) scene.update(1 / 60);
  assert.ok(ant.position.distanceTo(start) > .5, 'the ants march along');
  loader.unload();
});

test('the bakery opening slides the kid down the spoon, rolls the robot out of the cup, and plays again after reset', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7);
  const kid = scene.scene.getObjectByName('Little chef'), robot = scene.scene.getObjectByName('Robot');
  const near = (object, spot) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z);
  const middle = slideSpot((BAKERY_STEPS.slide[0] + BAKERY_STEPS.slide[1]) / 2);
  assert.ok(middle.y > .3 && middle.y < SLIDE.top.y, 'half way down the spoon');
  for (const round of [0, 1]) {
    assert.ok(near(kid, SLIDE.top) < 1e-6 && Math.abs(kid.position.y - SLIDE.top.y) < 1e-6, `round ${round}: the kid starts on the spoon at the bowl's rim`);
    for (let i = 0; i < 60 * (BAKERY_STEPS.settle + 1); i++) scene.update(1 / 60);
    assert.equal(kid.position.y, 0, 'the kid is down on the cloth');
    assert.ok(near(kid, BAKERY_CAST.kid) < 1e-6 && near(robot, BAKERY_CAST.robot) < 1e-6, 'both are on their own spots');
    scene.reset();
  }
  loader.unload();
});

test('in Indonesian the badge and the voice speak Indonesian, with English words as the voice fallback', () => {
  initLanguage({ search: '?lang=id' });
  try {
    assert.deepEqual(Object.keys(LETTER_NAMES_ID), Object.keys(LETTER_NAMES));
    const said = [], badge = createSceneBadge(null);
    const loader = createSceneLoader(THREE, { services: { badge, audio: { playCue: () => true, speak: (...args) => said.push(args) } } });
    loader.load(story.load().sceneFactories[0], 0).tapTargets.find(t => t.id === markId('B')).onTap({});
    assert.equal(badge.last.text, 'B ketemu!');
    assert.deepEqual(said[0], ['bé', { lang: 'id', fallback: 'bee', delay: REVEAL.speakAt }]);
    loader.unload();
  } finally {
    initLanguage({ search: '' });
  }
});

test('the voice for a language falls back to the English voice and words', () => {
  const spoken = [], voices = [{ lang: 'en-US' }];
  const before = [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance];
  globalThis.speechSynthesis = { getVoices: () => voices, cancel() {}, speak: words => spoken.push([words.text, words.lang]) };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  try {
    const audio = createAudio();
    audio.setPlaying(true);
    audio.speak('bé', { lang: 'id', fallback: 'bee' });
    voices.push({ lang: 'id_ID' });
    audio.speak('bé', { lang: 'id', fallback: 'bee' });
    voices[1] = { lang: 'in_ID' };
    audio.speak('bé', { lang: 'id', fallback: 'bee' });
    assert.deepEqual(spoken, [['bee', 'en-US'], ['bé', 'id_ID'], ['bé', 'in_ID']]);
  } finally {
    [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance] = before;
  }
});
