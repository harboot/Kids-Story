import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/aladdin/index.js';
import { reading } from '../stories/aladdin/reading.js';
import { AR_GENIE_CYCLE, AR_GENIE_HEIGHT, AR_GENIE_STEPS as S, createGenieAR } from '../stories/aladdin/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createGenieAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object);
  const find = name => object.getObjectByName(name);
  let clock = 0;
  const to = (time, visit = () => {}) => {
    while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); }
  };
  room.updateMatrixWorld(true);
  return { content, object, room, find, to };
}

test('Aladdin closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.scenes.at(-1).kind, 'reading');
  assert.equal(story.arText.character, 'the Genie');
  assert.ok(reading.sections.length >= 4 && reading.facts.length >= 3 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('the lamp stands on the real floor, and the genie over it is 1.1 meters tall', () => {
  const { content, object, room, find, to } = setup(), box = name => new THREE.Box3().setFromObject(find(name), true);
  assert.ok(find('Old lamp').visible && !find('Genie').visible, 'first only the lamp');
  assert.ok(Math.abs(box('Old lamp').min.y - room.position.y) < .01);
  to(S.shake[1], () => assert.ok(box('Old lamp').min.y - room.position.y > -.01, 'never through the floor'));
  to(S.cheer[1] + .8);
  assert.ok(Math.abs(box('Genie').max.y - room.position.y - AR_GENIE_HEIGHT) < .05, `${box('Genie').max.y - room.position.y} m`);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; assert.ok(!/hit area/i.test(node.name)); });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('he comes out of the spout, shows his smoke pictures beside him, and goes back; twice', () => {
  const { find, to, room, object } = setup(), genie = find('Genie'), smoke = find('Smoke pictures'), matrix = new THREE.Matrix4(), at = new THREE.Vector3();
  for (let play = 0; play < 2; play++) {
    const start = play * AR_GENIE_CYCLE;
    to(start + S.grow[0] - .1); assert.ok(!genie.visible);
    to(start + S.picture[0] - .1); assert.ok(genie.visible && !smoke.visible);
    to(start + S.heart[1] + .5); assert.ok(smoke.visible);
    for (let i = 0; i < smoke.count; i++) {
      smoke.getMatrixAt(i, matrix); at.setFromMatrixPosition(matrix);
      assert.ok(at.x > .55 && at.y > 1.5, `puff ${i} is beside his face: ${at.toArray()}`);
      object.localToWorld(at); assert.ok(room.worldToLocal(at).length() < 1.6, 'near him, whatever the size and place');
    }
    to(start + S.gone[1] + .1); assert.ok(!smoke.visible);
    to(start + S.back[1] + .1); assert.ok(!genie.visible, 'back in his lamp');
  }
});

test('nothing jumps, also when the program starts again', () => {
  const { find, room, to } = setup(), names = ['Genie', 'Genie head', 'Genie elbow', 'Old lamp'];
  const where = () => names.map(name => room.worldToLocal(find(name).getWorldPosition(new THREE.Vector3())));
  let last = where();
  to(AR_GENIE_CYCLE * 2, clock => {
    const now = where();
    now.forEach((point, i) => assert.ok(point.distanceTo(last[i]) < .1, `${names[i]} at ${clock.toFixed(2)}`));
    last = now;
  });
});

test('with reduced motion he is always out, and the lamp stands still', () => {
  const { find, to } = setup({ reducedMotion: () => true });
  to(AR_GENIE_CYCLE, () => assert.ok(find('Genie').visible && find('Old lamp').rotation.z === 0));
});
