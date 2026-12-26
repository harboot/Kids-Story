import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/armstrong/index.js';
import { AR_CYCLE, AR_HEIGHT, AR_RISE, AR_STEPS as S, createRocketAR, rocketLift } from '../stories/armstrong/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createRocketAR({ THREE, ...options }), { object } = content, find = name => object.getObjectByName(name);
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; visit(clock); } };
  return { content, object, find, to };
}
const bounds = node => { node.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(node, true); };

test('Armstrong offers AR on the closing page only, a rocket, silent and without taps', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.at(-1).id, 'full-story'); assert.equal(story.arText.place, 'Place Rocket');
  const { content, object, find } = setup(); assert.equal(content.onTap, undefined);
  assert.equal(find('AR Moon'), undefined, 'no Moon');
  let meshes = 0; object.traverse(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/i.test(node.name), node.name); assert.ok(!node.matrixWorld.elements.some(Number.isNaN)); } });
  assert.ok(meshes < 160, `${meshes} meshes`);
});

test('the rocket rises only a little, stays under the height limit and lands again, smoothly', () => {
  const { object, find, to } = setup(), rocket = find('Moon rocket'), body = find('Moon rocket body');
  assert.ok(AR_RISE / 17 < .3, 'a low flight');
  let last = rocket.position.y, top = 0, highest = 0;
  to(AR_CYCLE * 2, () => {
    assert.ok(Math.abs(rocket.position.y - last) < .12); last = rocket.position.y; highest = Math.max(highest, rocket.position.y);
    top = Math.max(top, bounds(body).max.y);
    const flames = find('Rocket flames'); if (flames.visible) assert.ok(bounds(flames).min.y > -.005, 'no flame through the floor');
  });
  assert.ok(top <= AR_HEIGHT + .01 && top > AR_HEIGHT * .9, `top ${top.toFixed(2)}`);
  assert.ok(highest > 1.7 + AR_RISE * .9 && rocketLift(0) === 0 && rocketLift(S.down[1]) === 0);
});

test('the lamps count before the engines light; with reduced motion the flight is lower', () => {
  const { find, to } = setup(), lamp = find('AR count lamp 3'), flames = find('Rocket flames');
  to(1); assert.ok(lamp.scale.x < .5 && !flames.visible);
  to(S.fire[0] - .1); assert.ok(lamp.scale.x > .8 && !flames.visible);
  to(S.up[1]); assert.ok(flames.visible);
  const calm = setup({ reducedMotion: () => true }), rocket = calm.find('Moon rocket');
  calm.to(AR_CYCLE, () => assert.ok(rocket.position.y < 1.7 + AR_RISE * .4));
});
