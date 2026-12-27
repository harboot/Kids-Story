import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';
import { FAREWELL, FAREWELL_CINEMATIC, FARM_LAYOUT as L } from '../stories/three-little-pigs/farm-scene.js';
import { FARM_FILM, FARM_STEPS as S } from '../stories/three-little-pigs/farm-watch.js';

// Scene 1 tells its story (cinematic plan v2): in the opening Mother Pig waves her
// handkerchief and hugs her little ones, they walk off down the dirt path and turn
// back to wave; a story tap on her plays a goodbye with a camera moment.
const FACTORIES = story.load().sceneFactories;
const build = () => {
  let cues = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
  const index = FACTORIES.findIndex(entry => entry.id === 'farm');
  return { loader, scene: loader.load(FACTORIES[index], index), cues: () => cues, clear: () => { cues = []; } };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const NAMES = { pip: 'Pip', pod: 'Pod', penny: 'Penny' };
const pigObject = (scene, kind) => scene.tapTargets.find(t => t.id === kind).object;
const near = (object, spot, limit) => Math.hypot(object.position.x - spot.x, object.position.z - spot.z) < limit;

test('scene 1 film: the pigs start by their mother, walk off down the path, wave, and end on their own spots', () => {
  const { loader, scene, cues } = build();
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  L.pigs.forEach((home, i) => assert.ok(near(pigObject(scene, home.kind), L.front[i], .05), `${NAMES[home.kind]} starts in front of Mother Pig`));
  until((S.walk[0] + S.walk[1]) / 2 + .5);
  L.pigs.forEach((home, i) => {
    const pig = pigObject(scene, home.kind);
    assert.ok(!near(pig, L.front[i], .5) && !near(pig, home, .5), `${NAMES[home.kind]} is walking down the path`);
  });
  until(FARM_FILM.end - .1);
  for (const home of L.pigs) {
    const pig = pigObject(scene, home.kind);
    assert.ok(near(pig, home, .02), `${NAMES[home.kind]} ends on the path`);
    assert.ok(Math.cos(pig.rotation.y - home.yaw) > .999, `${NAMES[home.kind]} faces back to Mother Pig`);
  }
  assert.ok(new Set(cues()).size >= 3, 'the handkerchief, the hug and the goodbyes are heard');
  loader.unload();
});

test('scene 1 story tap: a goodbye with a camera moment, every other tap on Mother Pig', () => {
  const { loader, scene, cues, clear } = build();
  const mother = scene.tapTargets.find(t => t.id === 'mother-pig');
  run(scene, .3);
  assert.equal(mother.cinematic(), FAREWELL_CINEMATIC);
  assert.ok(FAREWELL_CINEMATIC.fromPose && FAREWELL_CINEMATIC.keys.every(k => k.t > 0 && k.t < FAREWELL_CINEMATIC.duration));
  clear();
  mother.onTap({});
  assert.equal(mother.cinematic(), null, 'no new goodbye while one plays');
  const arm = scene.scene.getObjectByName('Pip').getObjectByName('rightShoulder') ?? null;
  run(scene, (FAREWELL.pigs[0] + FAREWELL.pigs[1]) / 2);
  assert.ok(arm, 'Pip has a right shoulder joint');
  assert.ok(Math.abs(arm.rotation.x) > 1.5, 'Pip waves back');
  assert.ok(cues().length >= 2, 'the goodbye is heard');
  run(scene, FAREWELL.end);
  for (const home of L.pigs) assert.ok(near(pigObject(scene, home.kind), home, .02), 'the pigs stay on the path');
  assert.equal(mother.cinematic(), null, 'the next tap is her usual reaction');
  mother.onTap({});
  run(scene, 3);
  assert.equal(mother.cinematic(), FAREWELL_CINEMATIC, 'then a goodbye again');
  loader.unload();
});
