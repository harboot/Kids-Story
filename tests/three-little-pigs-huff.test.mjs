import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/three-little-pigs/index.js';

// Scene 5 (user): only Wolfie's huff blows the straw house down; a tap on the standing
// house only makes it wobble; Pip is hidden inside until it falls, then seen panicking
// in the heap; a tap on the heap rebuilds the house and Pip is hidden again.
test('huff: only Wolfie blows the house down, and Pip shows only in the fallen heap', () => {
  const factories = story.load().sceneFactories;
  const index = factories.findIndex(entry => entry.id === 'huff');
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  const scene = loader.load(factories[index], index);
  const target = id => scene.tapTargets.find(t => t.id === id);
  const run = seconds => { for (let t = 0; t < seconds; t += 1 / 60) scene.update(1 / 60); };
  const house = target('straw-house'), pip = target('pip'), heap = () => house.object.getObjectByName('Straw heap');
  assert.equal(pip.object.visible, false, 'Pip is hidden inside the standing house');
  house.onTap();
  run(3);
  assert.equal(heap().visible, false, 'a tap only wobbles the standing house');
  assert.equal(pip.object.visible, false);
  target('wolfie').onTap(); // his big blow (the story tap)
  run(6.4);
  assert.equal(heap().visible, true, "Wolfie's huff blows the house down");
  assert.equal(pip.object.visible, true, 'Pip is seen in the heap');
  house.onTap();
  run(4);
  assert.equal(heap().visible, false, 'a tap on the heap rebuilds the house');
  assert.equal(pip.object.visible, false, 'Pip is hidden inside again');
  loader.unload();
});

// Scene 6 (user): the same with the stick house; every tap on Wolfie blows it down and
// two pigs (Pod, and Pip from the straw house) are seen panicking in the sticks.
test('puff: Wolfie blows the stick house down, and Pod and Pip show in the heap', () => {
  const factories = story.load().sceneFactories;
  const index = factories.findIndex(entry => entry.id === 'puff');
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  const scene = loader.load(factories[index], index);
  const target = id => scene.tapTargets.find(t => t.id === id);
  const run = seconds => { for (let t = 0; t < seconds; t += 1 / 60) scene.update(1 / 60); };
  const house = target('stick-house'), pigs = [target('pod'), target('pip')], heap = () => house.object.getObjectByName('Stick heap');
  run(13); // past the opening (it blows the house down itself, and stands it again for play)
  assert.ok(pigs.every(pig => !pig.object.visible), 'both pigs hide inside');
  house.onTap();
  run(3);
  assert.equal(heap().visible, false, 'a tap only wobbles the standing house');
  for (let round = 0; round < 2; round++) { // it can be blown down and rebuilt again and again
    target('wolfie').onTap(); // while the house stands: his big blow (scene 6's story tap)
    run(6.5);
    assert.equal(heap().visible, true, `blow ${round + 1} knocks the house down`);
    assert.ok(pigs.every(pig => pig.object.visible), 'Pod and Pip are seen in the sticks');
    house.onTap();
    run(4);
    assert.equal(heap().visible, false, 'a tap on the heap rebuilds the house');
    assert.ok(pigs.every(pig => !pig.object.visible), 'the pigs hide inside again');
  }
  loader.unload();
});

// Scene 8 (user): the pigs hide in the brick house and peek from its windows; one tap
// on Wolfie is three huffs that do not move the house, then he is out of breath.
test('strong: three huffs leave the brick house standing and Wolfie out of breath', () => {
  const factories = story.load().sceneFactories;
  const index = factories.findIndex(entry => entry.id === 'strong');
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  const scene = loader.load(factories[index], index);
  const target = id => scene.tapTargets.find(t => t.id === id);
  const run = seconds => { for (let t = 0; t < seconds; t += 1 / 60) scene.update(1 / 60); };
  const headY = id => { let head; target(id).object.traverse(n => { if (n.name === 'Pig head') head = n; }); return head.getWorldPosition(new THREE.Vector3()).y; };
  const sill = 1.11; // the windows' sills (7 courses up, createBrickHouse)
  run(15); // past the opening (it plays the three huffs itself)
  for (const id of ['pip', 'pod', 'penny']) assert.ok(headY(id) > sill + .3, `${id} peeks out of a window`);
  const house = target('brick-house').object, before = house.position.clone();
  target('wolfie').onTap();
  run(1.2);
  assert.ok(headY('pip') + .28 < sill, 'the pigs duck while Wolfie blows');
  run(4.5);
  assert.ok(target('wolfie').object.children.some(child => child.position.y < -.05), 'Wolfie is bent over, out of breath');
  assert.ok(house.position.equals(before) && house.visible, 'the brick house stands');
  assert.ok(headY('pip') > sill + .3, 'the pigs peek out again');
  loader.unload();
});

// Scene 9 (user): the brick house's front wall is taken away and only drawn as lines;
// Wolfie slides from the roof down the chimney into the soap tub, and climbs back up.
test('chimney: an open-front house, and Wolfie goes down the chimney into the tub and back', () => {
  const factories = story.load().sceneFactories;
  const index = factories.findIndex(entry => entry.id === 'chimney');
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  const scene = loader.load(factories[index], index);
  const target = id => scene.tapTargets.find(t => t.id === id);
  const run = seconds => { for (let t = 0; t < seconds; t += 1 / 60) scene.update(1 / 60); };
  assert.ok(scene.scene.getObjectByName('Front wall outline')?.isLineSegments, 'the front wall is drawn as lines');
  const wolf = target('wolfie').object, tub = target('soap-tub').object;
  const roofY = wolf.position.y;
  assert.ok(roofY > 4, 'Wolfie starts up on the roof');
  target('wolfie').onTap(); // Wheee, down the chimney he goes
  run(4);
  const inTub = () => Math.hypot(wolf.position.x - tub.position.x, wolf.position.z - tub.position.z) < .05 && wolf.position.y < 1;
  assert.ok(inTub(), 'he lands in the soap tub');
  target('wolfie').onTap();
  run(3.2);
  assert.ok(Math.abs(wolf.position.y - roofY) < .05, 'every other tap in the tub he climbs back onto the roof');
  run(4.5);
  assert.ok(inTub(), 'and slides down again');
  loader.unload();
});

// Scene 10 (user): everyone at dinner in the open-front brick house, Mother Pig too.
test('dinner: Mother Pig, the three pigs and Wolfie at the table in the open-front house', () => {
  const factories = story.load().sceneFactories;
  assert.equal(factories.length, 11, 'ten 3D scenes and a reading finale');
  const index = factories.findIndex(entry => entry.id === 'dinner');
  assert.equal(index, 9, 'dinner is the last scene');
  const loader = createSceneLoader(THREE, { services: { audio: { playCue() { return true; } } } });
  const scene = loader.load(factories[index], index);
  for (const id of ['wolfie', 'mother-pig', 'pip', 'pod', 'penny', 'soup-pot']) assert.ok(scene.tapTargets.some(t => t.id === id), id);
  assert.ok(scene.scene.getObjectByName('Front wall outline')?.isLineSegments, 'the front wall is drawn as lines');
  const wolf = scene.tapTargets.find(t => t.id === 'wolfie');
  wolf.onTap(); for (let k = 0; k < 180; k++) scene.update(1 / 60);
  wolf.onTap(); for (let k = 0; k < 180; k++) scene.update(1 / 60);
  loader.unload();
});
