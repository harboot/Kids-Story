import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSceneBadge } from '../core/scene-badge.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { shotPose } from '../core/story-watch.js';
import story from '../stories/abc-land/index.js';
import { spaceGround } from '../stories/abc-land/space-scene.js';
import { SPACE_FILM as F } from '../stories/abc-land/space-watch.js';
import * as THREE from '../vendor/three.module.min.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, { space: { ground: spaceGround } }, { hero: 'Little astronaut', characters: ['Little astronaut', 'Robot'] });

test('space film: each letter stays dark while the child guesses, then lights up until the cut, without device speech', () => {
  const badge = createSceneBadge(null), spoken = [];
  const loader = createSceneLoader(THREE, { services: { badge, audio: { playCue: () => true, speak: text => spoken.push(text) } } });
  const scene = loader.load(story.load().sceneFactories[0], 0);
  const lit = letter => {
    let n = 0;
    scene.scene.getObjectByName(`Letter ${letter}`).traverse(node => { if (node.name === 'Letter outline' && node.visible) n++; });
    return n > 0;
  };
  scene.watch.start();
  let time = 0;
  const to = at => { for (; time < at; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  'ABCDE'.split('').forEach((letter, i) => {
    to(F.tell[i] - .1);
    assert.ok(!lit(letter), `${letter} is still a riddle`);
    to(F.tell[i] + 1.5);
    assert.ok(lit(letter), `${letter} lights up`);
    assert.equal(badge.last.mark, letter);
    to(F.tell[i] + 3.9);
    assert.ok(lit(letter), `${letter} stays lit`);
  });
  to(F.turn);
  const row = scene.scene.getObjectByName('Found letters');
  assert.ok(row.visible && row.children.every(letter => letter.scale.x > .7), 'all five letters hang over the friends');
  assert.deepEqual(spoken, []);
  scene.reset();
  assert.ok(!row.visible && !lit('E'));
  loader.unload();
});

test('space film: the camera never goes through the rocket, the house, the tanks or the friends', () => {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue: () => true } } });
  const scene = loader.load(story.load().sceneFactories[0], 0), { shots, duration } = scene.watch;
  const solid = ['Landing rocket', 'Letter A', 'Letter B', 'Letter D', 'Letter E', 'Moon rover', 'Greenhouse', 'Crates', 'Flag', 'Little astronaut', 'Robot', 'Alien'];
  const names = solid.map(name => scene.scene.getObjectByName(name)).filter(Boolean);
  scene.watch.start();
  const box = new THREE.Box3(), eye = new THREE.Vector3();
  for (let frame = 1; frame < duration * 60; frame++) {
    scene.watch.update(1 / 60);
    scene.update(1 / 60);
    if (frame % 15) continue;
    scene.scene.updateMatrixWorld(true);
    eye.set(...shotPose(shots, frame / 60, duration).position);
    for (const object of names) if (object.visible) assert.ok(box.setFromObject(object).distanceToPoint(eye) > .6, `${object.name} at ${(frame / 60).toFixed(1)} s`);
  }
  loader.unload();
});
