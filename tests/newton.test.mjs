import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/newton/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/newton/music.js';
import { BABY_TIME } from '../stories/newton/tiny-baby-watch.js';
import { WINDMILL_TIME } from '../stories/newton/windmill-watch.js';
import { BABY_POSE, BABY_STEPS as S, MUG_CINEMATIC, MUG_STORY, babyGround } from '../stories/newton/tiny-baby-scene.js';
import { WINDMILL_LAYOUT as W, WINDMILL_POSE, WINDMILL_STEPS as WS, WIND_CINEMATIC, WIND_STORY, windmillGround } from '../stories/newton/windmill-scene.js';
import { LANTERN_TIME } from '../stories/newton/lantern-watch.js';
import { SHEEP_TIME } from '../stories/newton/sheep-watch.js';
import { LANTERN_LAYOUT as LL, LANTERN_POSE, LANTERN_STEPS as LS, LOOP_CINEMATIC, LOOP_STORY, lanternGround } from '../stories/newton/lantern-scene.js';
import { HERD_CINEMATIC, HERD_STORY, SHEEP_LAYOUT as SL, SHEEP_POSE, SHEEP_STEPS as SS, sheepGround } from '../stories/newton/sheep-scene.js';
import { CAMBRIDGE_TIME } from '../stories/newton/cambridge-watch.js';
import { APPLE_TIME } from '../stories/newton/apple-watch.js';
import { CAMBRIDGE_LAYOUT as CL, CAMBRIDGE_POSE, CAMBRIDGE_STEPS as CS, DINNER_CINEMATIC, DINNER_STORY, cambridgeGround } from '../stories/newton/cambridge-scene.js';
import { APPLE_LAYOUT as AL, APPLE_POSE, APPLE_STEPS as AS, PLOP_CINEMATIC, PLOP_STORY, appleGround } from '../stories/newton/apple-scene.js';
import { RAINBOW_TIME } from '../stories/newton/rainbow-watch.js';
import { TELESCOPE_TIME } from '../stories/newton/telescope-watch.js';
import { LENS_CINEMATIC, LENS_STORY, RAINBOW_LAYOUT as RL, RAINBOW_POSE, RAINBOW_STEPS as RS, rainbowGround } from '../stories/newton/rainbow-scene.js';
import { PEEK, TELESCOPE_LAYOUT as TL, TELESCOPE_POSE, TELESCOPE_STEPS as TS, VENUS_CINEMATIC, VENUS_STORY, telescopeGround } from '../stories/newton/telescope-scene.js';
import { QUESTION_TIME } from '../stories/newton/question-watch.js';
import { MEMORIES_TIME } from '../stories/newton/memories-watch.js';
import { ORBIT_CINEMATIC, ORBIT_STORY, QUESTION_LAYOUT as QL, QUESTION_POSE, QUESTION_STEPS as QS, questionGround } from '../stories/newton/question-scene.js';
import { MEMORY_SIZE, MEMORIES_LAYOUT as ML, MEMORIES_POSE, MEMORIES_STEPS as MS, REMEMBER_CINEMATIC, REMEMBER_STORY, memoriesGround } from '../stories/newton/memories-scene.js';
import * as THREE from '../vendor/three.module.min.js';
import { AR_APPLE, AR_EARTH, AR_WORLD_HEIGHT, createNewtonAR } from '../stories/newton/ar-adapter.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Isaac Newton and the Falling Apple" (stories/newton/SCENES.md). The baby is smaller than
// the grown-ups, so no main character is named for the size check.
checkScaleAndTempo(story, { retap: true, main: { windmill: 'isaac' }, scenery: /^(window|hearth|mug|candle|spinner|windmill|chimney|sundial|weathercock|bench|kite|well|hay|stall|moon|star|oak|corn|pond|cart|fountain|bell|lamp|books|tray|oak-1|oak-2|statue|horse|pump|swing|pumpkins|rabbits|hive|picnic|clock|fire|apple|second-apple|tree|basket|hedgehog|prism|lens|curtain|candle|globe|telescope|jupiter|venus|saturn|armillary|owl|lantern|cat|sundial|orrery|press|book|quill|mill|rainbow|planets)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`tiny-baby: the cameras clear the walls and furniture (scale ${scale})`, () => {
  assertCameraClear(MUG_CINEMATIC, babyGround, 14, scale, BABY_POSE);
});

test('no part of any scene is left without a size (it would be invisible)', () => {
  const factories = story.load().sceneFactories;
  factories.forEach((entry, i) => {
    const { loader, scene } = buildScene(factories, i);
    scene.scene.traverse(part => {
      if (!part.isMesh) return;
      assert.ok(part.scale.toArray().every(Number.isFinite) && part.geometry.attributes.position.array.every(Number.isFinite), `${entry.id}: ${part.name || part.parent.name || 'a mesh'}`);
    });
    loader.unload();
  });
});
test('a true life, in its own category', () => assert.equal(storyMetadata.newton.category, 'people'));

test('tiny-baby: the mug is carried in and Isaac appears in it during Watch', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const to = time => { const end = Math.ceil(BABY_TIME(time) * 60); while (frame < end) { scene.watch.update(1 / 60); scene.update(1 / 60); frame++; } };
  let frame = 0; scene.watch.start(); scene.update(0);
  to(6); assert.ok(find('Carried mug').visible && !find('Quart mug').visible);
  to(S.place + .2); assert.ok(find('Quart mug').visible);
  to(11); assert.ok(find('Peeping baby').visible);
  scene.reset(); const isaac = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(isaac.cinematic(), MUG_CINEMATIC);
  isaac.onTap({}); run(2); assert.ok(find('Peeping baby').visible);
  run(MUG_STORY.end); assert.ok(!find('Peeping baby').visible);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`windmill: the tap camera clears the roof (scale ${scale})`, () => {
  assertCameraClear(WIND_CINEMATIC, windmillGround, 14, scale, WINDMILL_POSE);
});

test('windmill: Miller enters the wheel during Watch and the story tap stays available', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name);
  let frame = 0; const to = time => { const end = Math.ceil(WINDMILL_TIME(time) * 60); while (frame < end) { scene.watch.update(1 / 60); scene.update(1 / 60); frame++; } };
  scene.watch.start(); scene.update(0); to(WS.run[0] + .9);
  const miller = find('Miller'); assert.ok(Math.hypot(miller.position.x - W.wheel[0], miller.position.z - W.wheel[1]) < .1);
  scene.reset(); const isaac = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(isaac.cinematic(), WIND_CINEMATIC);
  isaac.onTap({}); scene.update(1 / 60); assert.equal(scene.watch.playing, false);
  loader.unload();
});

test('Newton baby and windmill Watch films start on request and restore Play', () => {
  for (const index of [0, 1]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    assert.equal(scene.config.intro, undefined);
    assert.equal(scene.watch.playing, false);
    assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.captionTimes.length, 7);
    scene.watch.start(); assert.equal(scene.watch.playing, true);
    scene.reset(); assert.equal(scene.watch.playing, false);
    for (const target of scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    loader.unload();
  }
});

for (const scale of [1, PORTRAIT_SCALE]) test(`lanterns: the cameras clear the meadow and the neighbours (scale ${scale})`, () => {
  assertCameraClear(LOOP_CINEMATIC, lanternGround, 16, scale, LANTERN_POSE);
});

test('Newton lantern and sheep Watch films start on request and restore Play', () => {
  for (const index of [2, 3]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    assert.equal(scene.config.intro, undefined);
    assert.equal(scene.watch.playing, false);
    assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.captionTimes.length, 7);
    scene.watch.start(); assert.equal(scene.watch.playing, true);
    scene.reset(); assert.equal(scene.watch.playing, false);
    for (const target of scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    loader.unload();
  }
});

test('lanterns: the lantern kite goes up, the string stays in his hand, and it loops on every other tap', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const kite = find('Kite'), string = find('Kite string'), farmer = find('Farmer');
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(LANTERN_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    to(1); assert.ok(kite.position.y < .6 && farmer.position.x < -6, 'on the grass, nobody there yet');
    to(LS.fly[1] + .2); assert.ok(kite.position.y > 3.9, 'high in the sky');
    to(LS.settle + .5); assert.ok(Math.hypot(farmer.position.x - LL.farmer.x, farmer.position.z - LL.farmer.z) < .05);
    assert.ok(string.visible && Math.abs(string.position.y - string.scale.y / 2) < 2.6, 'the string runs from his hand');
    scene.reset();
  }
  run(LS.settle + .5);
  const isaac = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(isaac.cinematic(), LOOP_CINEMATIC);
  isaac.onTap({}); let highest = 0; for (let i = 0; i < 40; i++) { run(.1); highest = Math.max(highest, kite.position.y); }
  assert.ok(highest > 5.6, `it loops the loop: ${highest}`);
  run(LOOP_STORY.end); assert.equal(isaac.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`sheep: the cameras clear the oak, the corn and the fence (scale ${scale})`, () => {
  assertCameraClear(HERD_CINEMATIC, sheepGround, 16, scale, SHEEP_POSE);
});

test('sheep: they slip out while he reads; a tap calls them home and off they go again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const sheep = find('Sheep 1'), book = find('Book'), mother = find('Hannah'), cow = find('Cow');
  const at = (node, [x, z]) => Math.hypot(node.position.x - x, node.position.z - z) < .1;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(SHEEP_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    to(1); assert.ok(at(sheep, SL.flock[0].home) && book.visible && mother.position.x < -7);
    to(SS.settle + .5);
    assert.ok(at(sheep, SL.flock[0].away) && at(cow, SL.cow.corn) && at(mother, [SL.mother.x, SL.mother.z]));
    scene.reset(); assert.ok(book.visible);
  }
  run(SS.settle + .5);
  const isaac = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(isaac.cinematic(), HERD_CINEMATIC);
  isaac.onTap({}); run(HERD_STORY.back[1] + .3); assert.ok(at(sheep, SL.flock[0].home) && !book.visible, 'home again');
  run(HERD_STORY.end); assert.ok(at(sheep, SL.flock[0].away) && book.visible);
  assert.equal(isaac.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`cambridge: the cameras clear the court (scale ${scale})`, () => {
  assertCameraClear(DINNER_CINEMATIC, cambridgeGround, 16, scale, CAMBRIDGE_POSE);
});

test('Newton Cambridge and apple Watch films start on request and restore Play', () => {
  for (const index of [4, 5]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    assert.equal(scene.config.intro, undefined);
    assert.equal(scene.watch.playing, false);
    assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.captionTimes.length, 7);
    scene.watch.start(); assert.equal(scene.watch.playing, true);
    scene.reset(); assert.equal(scene.watch.playing, false);
    for (const target of scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    loader.unload();
  }
});

test('cambridge: books down, dinner served, then he reads; a tap sends him round once more', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 4), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const isaac = find('Isaac'), books = find('Books'), tray = find('Food tray'), book = find('Book'), food = find('Food');
  const at = (node, [x, , z]) => Math.hypot(node.position.x - x, node.position.z - z) < .1;
  const seated = () => Math.hypot(isaac.position.x - CL.seat[0], isaac.position.z - CL.seat[1]) < .1 && book.visible;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(CAMBRIDGE_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    assert.ok(isaac.position.z < -8 && at(tray, CL.trayOut) && !book.visible);
    to(2); assert.ok(Math.hypot(books.position.x - isaac.position.x, books.position.z - isaac.position.z) < 1, 'carried');
    to(CS.settle - .05);
    assert.ok(seated() && at(books, CL.books) && at(tray, CL.trayIn) && food.visible);
    scene.reset();
  }
  run(CS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(target.cinematic(), DINNER_CINEMATIC);
  target.onTap({}); run(DINNER_STORY.fetch[1]); assert.ok(!food.visible && !book.visible, 'the empty tray goes back');
  run(DINNER_STORY.end); assert.ok(seated() && at(tray, CL.trayIn) && food.visible);
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`apple: the cameras clear the orchard trees (scale ${scale})`, () => {
  assertCameraClear(PLOP_CINEMATIC, appleGround, 16, scale, APPLE_POSE);
});

test('apple: it falls beside him, he picks it up; a tap drops one more and a new one grows', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 5), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const isaac = find('Isaac'), apple = find('Fallen apple'), second = find('Second apple');
  const at = (node, [x, y, z]) => Math.hypot(node.position.x - x, node.position.y - y, node.position.z - z) < .1;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(APPLE_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    assert.ok(at(apple, AL.branch) && at(second, AL.branch2) && find('Book').visible, JSON.stringify([play, apple.position, second.position, find('Book').visible]));
    to(AS.fall[1] + .5); assert.ok(at(apple, AL.ground));
    assert.ok(Math.hypot(apple.position.x - isaac.position.x, apple.position.z - isaac.position.z) > 1, 'beside him, not on his head');
    to(AS.settle - .05); assert.ok(at(apple, AL.onBench) && Math.hypot(isaac.position.x - AL.seat[0], isaac.position.z - AL.seat[1]) < .1);
    scene.reset();
  }
  run(AS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(target.cinematic(), PLOP_CINEMATIC);
  target.onTap({}); run(PLOP_STORY.fall[1] + .5); assert.ok(at(second, AL.ground2) && at(apple, AL.onBench));
  run(PLOP_STORY.end); assert.ok(at(second, AL.branch2) && second.scale.x === 1);
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`rainbow: the cameras stay inside the study (scale ${scale})`, () => {
  assertCameraClear(LENS_CINEMATIC, rainbowGround, 16, scale, RAINBOW_POSE);
});

test('Newton rainbow and telescope Watch films start on request and restore Play', () => {
  for (const index of [6, 7]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    assert.equal(scene.config.intro, undefined);
    assert.equal(scene.watch.playing, false);
    assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.captionTimes.length, 7);
    scene.watch.start(); assert.equal(scene.watch.playing, true);
    scene.reset(); assert.equal(scene.watch.playing, false);
    for (const target of scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    loader.unload();
  }
});

test('rainbow: the curtain is drawn, the colours appear; a tap gathers them into white and lets them go', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const prism = find('Prism'), beam = find('Sunbeam'), fan = find('Rainbow'), white = find('Gathered light'), lens = find('Lens');
  const at = (node, [x, y, z]) => Math.hypot(node.position.x - x, node.position.y - y, node.position.z - z) < .1;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(RAINBOW_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    assert.ok(!beam.visible && !fan.visible && !white.visible && !at(prism, RL.prism));
    to(RS.put + 1); assert.ok(at(prism, RL.prism));
    to(RS.lens[1] + .3); assert.ok(white.visible && !fan.visible && at(lens, RL.lensIn));
    to(RS.settle - .05); assert.ok(fan.visible && !white.visible && at(lens, RL.lensAway));
    scene.reset();
  }
  run(RS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(target.cinematic(), LENS_CINEMATIC);
  target.onTap({}); run(LENS_STORY.lens[1] + .5); assert.ok(white.visible && !fan.visible);
  run(LENS_STORY.end); assert.ok(fan.visible && !white.visible);
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`telescope: the cameras clear the garden (scale ${scale})`, () => {
  assertCameraClear(VENUS_CINEMATIC, telescopeGround, 16, scale, TELESCOPE_POSE);
});

test('telescope: a tap on the telescope shows a round view of Jupiter, Venus and Saturn in turn', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const view = find('Eyepiece view'), scope = scene.tapTargets.find(entry => entry.id === 'telescope');
  run(TS.settle + .5);
  assert.ok(!view.visible);
  const camera = new THREE.PerspectiveCamera(68, .46, .07, 115);
  camera.position.set(0, 3, 8); camera.updateMatrixWorld();
  for (const name of ['Jupiter', 'Venus', 'Saturn', 'Jupiter']) {
    scope.onTap({}); run((PEEK.zoom[1] + PEEK.close[0]) / 2);
    assert.ok(view.visible && find(`Eyepiece ${name}`).visible, name);
    scene.scene.onBeforeRender(null, scene.scene, camera);
    assert.ok(view.position.distanceTo(camera.position) < .5 && view.scale.x > .05 && view.scale.x < .3, 'a circle just before the lens, inside the screen');
    run(PEEK.end); assert.ok(!view.visible);
  }
  loader.unload();
});
test('telescope: Jupiter swells into view; a tap swings the tube to Venus and back', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const jupiter = find('Jupiter view'), venus = find('Venus view'), mirror = find('Little mirror'), telescope = find('Telescope'), isaac = find('Isaac');
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(TELESCOPE_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    assert.ok(mirror.visible && jupiter.scale.x < .2 && venus.scale.x < .2);
    to(TS.settle - .05);
    assert.ok(!mirror.visible && jupiter.scale.x > .99 && venus.scale.x < .2 && Math.hypot(isaac.position.x - TL.stand[0], isaac.position.z - TL.stand[1]) < .1);
    scene.reset();
  }
  run(TS.settle + .5);
  const aimed = telescope.rotation.y, target = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(target.cinematic(), VENUS_CINEMATIC);
  target.onTap({}); run(VENUS_STORY.grow[1] + .5); assert.ok(venus.scale.x > .99 && telescope.rotation.y < aimed - .5);
  run(VENUS_STORY.end); assert.ok(venus.scale.x < .2 && Math.abs(telescope.rotation.y - aimed) < 1e-6);
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`question: the cameras stay inside the study (scale ${scale})`, () => {
  assertCameraClear(ORBIT_CINEMATIC, questionGround, 16, scale, QUESTION_POSE);
});

test('Newton question and memories Watch films start on request and restore Play', () => {
  for (const index of [8, 9]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    assert.equal(scene.config.intro, undefined);
    assert.equal(scene.watch.playing, false);
    assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.captionTimes.length, 7);
    scene.watch.start(); assert.equal(scene.watch.playing, true);
    scene.reset(); assert.equal(scene.watch.playing, false);
    for (const target of scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    loader.unload();
  }
});

test('question: Halley calls, the planets circle, the book comes off the press; a tap whirls them again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 8), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const halley = find('Halley'), book = find('Great book'), planets = find('Planet paths'), page = find('Flying page');
  const at = (node, [x, y, z]) => Math.hypot(node.position.x - x, node.position.y - y, node.position.z - z) < .1;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(QUESTION_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    assert.ok(!book.visible && !planets.visible && Math.hypot(halley.position.x - QL.door[0], halley.position.z - QL.door[1]) < .1);
    to(QS.settle - .05);
    assert.ok(book.visible && at(book, QL.book) && planets.visible && Math.hypot(halley.position.x - QL.halley[0], halley.position.z - QL.halley[1]) < .1);
    scene.reset();
  }
  run(QS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(target.cinematic(), ORBIT_CINEMATIC);
  target.onTap({}); run((ORBIT_STORY.page[0] + ORBIT_STORY.page[1]) / 2); assert.ok(page.visible && planets.scale.x > 1.08);
  run(ORBIT_STORY.end); assert.ok(!page.visible && planets.scale.x === 1 && at(book, QL.book));
  assert.equal(target.cinematic(), null);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`memories: the cameras clear the orchard trees (scale ${scale})`, () => {
  assertCameraClear(REMEMBER_CINEMATIC, memoriesGround, 16, scale, MEMORIES_POSE);
});

test('memories: the apple falls and the memories fill the sky; a tap brings them round again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), find = name => scene.scene.getObjectByName(name);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const views = ['Windmill', 'Kite', 'Rainbow', 'Planet'].map(kind => find(`${kind} memory view`)), apple = find('Fallen apple');
  const all = () => views.every(view => view.visible && view.scale.x > .99 * MEMORY_SIZE);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(MEMORIES_TIME(time) * 60));
      for (; frame < end; frame++) { scene.watch.update(1 / 60); scene.update(1 / 60); }
    };
    assert.ok(views.every(view => !view.visible) && apple.position.y > 3 && !find('Moon'));
    to(MS.settle - .05);
    assert.ok(find('Question bubbles').count >= 20 && find('Question hooks'));
    assert.ok(all() && Math.hypot(apple.position.x - ML.ground[0], apple.position.z - ML.ground[2]) < .1);
    scene.reset();
  }
  run(MS.settle + .5);
  const target = scene.tapTargets.find(entry => entry.id === 'isaac');
  assert.equal(target.cinematic(), REMEMBER_CINEMATIC);
  target.onTap({}); run(REMEMBER_STORY.back[0] - .1); assert.ok(views.every(view => !view.visible));
  run(REMEMBER_STORY.end); assert.ok(all());
  assert.equal(target.cinematic(), null);
  loader.unload();
});

test('AR: a little Earth floats with Isaac and the tree on it, the Moon goes round and an apple falls', () => {
  const { object, update } = createNewtonAR({ THREE }), find = name => object.getObjectByName(name);
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createNewtonAR);
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(find('AR world'), true);
  assert.ok(Math.abs(box.max.y - AR_WORLD_HEIGHT) < .03 && box.min.y > .05, 'the Earth floats over the floor');
  const size = name => new THREE.Box3().setFromObject(find(name), true).getSize(new THREE.Vector3());
  assert.ok(size('AR apple tree').y > size('AR Earth').x * .35 && size('Isaac').y > size('AR Moon').y * 2.5, 'Isaac and the tree are big');
  const moon = find('AR Moon'), apple = find('AR falling apple'), from = moon.position.clone(), high = apple.position.y;
  for (let t = 0; t < AR_APPLE.fall[1] + .2; t += 1 / 30) update(1 / 30);
  assert.ok(apple.position.y < high - 1.5, 'the apple has fallen');
  assert.ok(moon.position.distanceTo(from) > 1 && Math.abs(moon.position.length() - AR_EARTH.orbit) < 1e-6, 'round the Earth');
});
