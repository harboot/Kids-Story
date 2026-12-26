import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/edison/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { EGGS_INTRO, EGGS_LAYOUT as L, EGGS_POSE, EGGS_STEPS as S, PEEK, PEEK_CINEMATIC, eggsGround } from '../stories/edison/eggs-scene.js';
import { BREW, BREW_CINEMATIC, CELLAR_INTRO, CELLAR_LAYOUT as CL, CELLAR_POSE, CELLAR_STEPS as CS, cellarSceneGround } from '../stories/edison/cellar-scene.js';
import { MUSIC } from '../stories/edison/music.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "Thomas Edison and the Bright Idea" (stories/edison/SCENES.md). Al is a child among
// grown-ups, so no main character is named for the size check.
checkScaleAndTempo(story, { retap: true, scenery: /^(glim|goslings|cow|hay|rooster|hen|brown-hen|cat|boat|bottles|window|books|jars)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 3 }));
test('a true life, in its own category', () => assert.equal(storyMetadata.edison.category, 'people'));

for (const scale of [1, PORTRAIT_SCALE]) test(`eggs: the cameras clear the walls, the family and the animals (scale ${scale})`, () => {
  for (const plan of [EGGS_INTRO, PEEK_CINEMATIC]) assertCameraClear(plan, eggsGround, 14, scale, EGGS_POSE);
});

test('eggs: Al walks to his nest and sits, the goslings hatch; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const al = find('Al'), body = find('Al body'), goslings = find('Goslings'), target = scene.tapTargets.find(entry => entry.id === 'al');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const seated = () => Math.hypot(al.position.x - L.al.x, al.position.z - L.al.z) < .05 && body.position.y < -.3;
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { run(time - t); t = time; };
    to(1); assert.ok(body.position.y > -.05 && !goslings.visible);
    to(S.sit[1] + .2); assert.ok(seated(), 'he sits on his eggs');
    to(S.hatch + 2); assert.ok(goslings.visible);
    to(S.settle + .5); assert.ok(seated());
    scene.reset();
  }
  run(S.settle + 1);
  assert.equal(target.cinematic(), PEEK_CINEMATIC); target.onTap({}); run(1.8); assert.ok(body.position.y > -.1, 'he stands to peek');
  run(PEEK.end); assert.ok(seated());
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`cellar: the cameras clear the walls, the family and the furniture (scale ${scale})`, () => {
  for (const plan of [CELLAR_INTRO, BREW_CINEMATIC]) assertCameraClear(plan, cellarSceneGround, 14, scale, CELLAR_POSE);
});

test('cellar: Al listens, goes to his bottles and they bubble; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name);
  const al = find('Al'), body = find('Al body'), book = find('Story book'), target = scene.tapTargets.find(entry => entry.id === 'student');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const at = spot => Math.hypot(al.position.x - spot.x, al.position.z - spot.z) < .05;
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { run(time - t); t = time; };
    to(2); assert.ok(at(CL.seat) && body.position.y < -.3 && book.visible, 'he sits and listens');
    to(CS.walk[1] + .3); assert.ok(at(CL.al) && body.position.y > -.05);
    to(CS.settle + .5); assert.ok(at(CL.al) && book.visible);
    scene.reset();
  }
  run(CS.settle + 1);
  assert.equal(target.cinematic(), BREW_CINEMATIC); target.onTap({}); run(BREW.end + .3); assert.ok(at(CL.al));
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});
