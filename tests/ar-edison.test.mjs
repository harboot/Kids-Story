import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/edison/index.js';
import words from '../stories/edison/lang/id.js';
import { AR_CYCLE, AR_SCALE, AR_TABLE, createInventionAR } from '../stories/edison/ar-adapter.js';

const STEP = 1 / 30;
function setup() {
  const played = [], content = createInventionAR({ THREE, audio: { playCue: notes => (played.push(notes), true) } }), { object } = content;
  const find = name => object.getObjectByName(name), run = seconds => { for (let i = 0; i < Math.round(seconds / STEP); i++) content.update(STEP); };
  const tap = name => {
    object.updateMatrixWorld(true);
    const eye = new THREE.Vector3(0, 1.1, 2), at = find(name).getWorldPosition(new THREE.Vector3());
    at.y += (name === 'Light bulb' ? AR_TABLE.top + .65 : name === 'Phonograph' ? AR_TABLE.top + .45 : 1.7) * AR_SCALE;
    return content.tap(new THREE.Raycaster(eye, at.sub(eye).normalize()));
  };
  return { content, object, find, run, tap, played };
}

test('Edison offers AR on the closing page only, worded in both languages', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createInventionAR);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  for (const wording of [story.arText, words.ar]) assert.ok(wording.character && wording.place);
});

test('the table holds the bulb and the phonograph and Thomas stands behind it, facing the viewer', () => {
  const { object, find } = setup();
  object.updateMatrixWorld(true);
  const box = node => new THREE.Box3().setFromObject(node, true), where = name => find(name).getWorldPosition(new THREE.Vector3());
  for (const name of ['Light bulb', 'Phonograph']) assert.ok(where(name).z > where('Thomas').z + .25, name);
  assert.ok(Math.abs(find('Thomas').rotation.y) < .01);
  const all = box(find('AR figure')), size = all.getSize(new THREE.Vector3());
  assert.ok(all.min.y > -.01 && size.y > .7 && size.y < 1.2 && size.x < 1.5, `${size.x} x ${size.y}`);
  object.traverse(node => { if (node.isMesh) assert.ok(!/hit area/i.test(node.name) && !node.matrixWorld.elements.some(Number.isNaN), node.name); });
});

test('taps switch the bulb, play the phonograph and reach Thomas; it also plays by itself', () => {
  const { find, run, tap, played } = setup(), hot = find('Glowing thread'), crank = find('Phonograph crank');
  assert.ok(hot.visible);
  assert.ok(tap('Light bulb')); run(1); assert.ok(!hot.visible && played.length);
  assert.ok(tap('Light bulb')); run(1); assert.ok(hot.visible);
  const turned = crank.rotation.x, cues = played.length;
  assert.ok(tap('Phonograph')); run(1.5); assert.ok(crank.rotation.x > turned + 1 && played.length > cues);
  assert.ok(tap('Thomas'));
  const before = crank.rotation.x; run(AR_CYCLE); assert.ok(crank.rotation.x > before + 5, 'by itself');
});
