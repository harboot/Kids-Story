import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/thor/index.js';
import { reading } from '../stories/thor/reading.js';
import { AR_THOR_CYCLE, AR_THOR_HEIGHT, AR_THOR_STEPS as S, createThorAR } from '../stories/thor/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createThorAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object);
  const find = name => object.getObjectByName(name), at = name => room.worldToLocal(find(name).getWorldPosition(new THREE.Vector3()));
  let clock = 0;
  const to = (time, visit = () => {}) => {
    while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); }
  };
  room.updateMatrixWorld(true);
  return { content, object, room, find, at, to };
}
const middle = ([a, b]) => (a + b) / 2;

test('Thor closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.scenes.at(-1).kind, 'reading');
  assert.equal(story.arText.character, 'Thor');
  assert.ok(reading.sections.length >= 4 && reading.facts.length >= 3 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('he is one meter tall and stands on the real floor', () => {
  const { content, object, room, find } = setup(), him = new THREE.Box3();
  find('Thor').traverseVisible(node => { if (node.isMesh) him.expandByObject(node, true); });
  assert.ok(Math.abs(him.max.y - him.min.y - AR_THOR_HEIGHT) < .02, `${him.max.y - him.min.y} m`);
  assert.ok(Math.abs(him.min.y - room.position.y) < .01, `boots at ${him.min.y - room.position.y} m`);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; assert.ok(!/hit area/i.test(node.name)); });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('twice he lifts the hammer to a small cloud, and a small flash of lightning meets its tip', () => {
  const { find, at, to } = setup(), shows = [];
  let on = false;
  to(AR_THOR_CYCLE, clock => {
    const bolt = find('Lightning bolt');
    if (bolt.visible !== on) { on = bolt.visible; if (on) shows.push(clock); }
    if (on) {
      assert.ok(find('Thundercloud').visible && find('Mjolnir').visible);
      assert.ok(at('Lightning bolt').distanceTo(at('Mjolnir')) < .27, 'at the tip of the hammer');
      const top = new THREE.Box3().setFromObject(bolt, true), low = at('Lightning bolt').y;
      assert.ok(top.max.y + .8 - low > .1 && top.max.y + .8 < 2.4 && at('Thundercloud').y > low, 'small, between the hammer and the cloud');
    }
  });
  assert.equal(shows.length, 2);
  shows.forEach((time, i) => assert.ok(Math.abs(time - S.flashes[i][0]) < .2));
  assert.ok(!find('Thundercloud').visible);
});

test('the hammer flies once round him, clear of his body, and nothing jumps', () => {
  const { find, at, to } = setup();
  const held = () => find('Mjolnir').visible, names = ['Thor', 'head', 'rightWrist', 'leftWrist'].filter(find);
  assert.ok(names.includes('head'));
  let hammer = at('Mjolnir'), last = names.map(at), near = 9, behind = 0;
  to(AR_THOR_CYCLE * 2, clock => {
    assert.notEqual(held(), find('Flying Mjolnir').visible, 'always exactly one hammer');
    const now = at(held() ? 'Mjolnir' : 'Flying Mjolnir'), joints = names.map(at);
    assert.ok(now.distanceTo(hammer) < .13, `hammer jumps ${now.distanceTo(hammer).toFixed(3)} at ${clock.toFixed(2)}`);
    joints.forEach((point, i) => assert.ok(point.distanceTo(last[i]) < .1, `${names[i]} at ${clock.toFixed(2)}`));
    const t = clock % AR_THOR_CYCLE;
    if (t > S.throw + .7 && t < S.catch - .9) { near = Math.min(near, Math.hypot(now.x, now.z)); behind = Math.min(behind, now.z); }
    hammer = now; last = joints;
  });
  assert.ok(near > .45, `${near} m from him`);
  assert.ok(behind < -.5, 'all the way round');
});

test('with reduced motion the hammer stays in his hand', () => {
  const { find, to } = setup({ reducedMotion: () => true });
  to(AR_THOR_CYCLE, () => assert.ok(find('Mjolnir').visible));
});
