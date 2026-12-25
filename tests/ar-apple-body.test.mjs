import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/apple-journey/index.js';
import { reading } from '../stories/apple-journey/reading.js';
import id from '../stories/apple-journey/lang/id.js';
import { AR_BODY_CYCLE, AR_BODY_HEIGHT, AR_BODY_STEPS as S, createBodyAR } from '../stories/apple-journey/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createBodyAR({ THREE, ...options }), { object } = content;
  const find = name => object.getObjectByName(name), at = name => { object.updateMatrixWorld(true); return find(name).getWorldPosition(new THREE.Vector3()); };
  let clock = 0;
  const to = (time, visit = () => {}) => { while (clock < time - 1e-6) { content.update(STEP); clock += STEP; visit(clock); } };
  return { content, object, find, at, to };
}

test('the apple story closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.scenes.length, 11); assert.equal(story.scenes.at(-1).kind, 'reading'); assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.ok(reading.sources.every(({ url }) => url.startsWith('https://')));
  assert.equal(id.reading.facts.length, reading.facts.length); assert.equal(id.reading.sections.length, reading.sections.length); assert.ok(id.ar.place);
});

test('a see-through child 80 cm high stands on the floor', () => {
  const { content, object, find } = setup(); object.updateMatrixWorld(true);
  const child = new THREE.Box3().setFromObject(find('AR child'), true);
  assert.ok(Math.abs(child.max.y - AR_BODY_HEIGHT) < .02, `${child.max.y} m`); assert.ok(Math.abs(child.min.y) < .015, `feet at ${child.min.y}`);
  let meshes = 0; object.traverse(node => { if (node.isMesh) { meshes++; if (node.name === 'AR shell') assert.ok(node.material.transparent && node.material.opacity < .4); } assert.ok(!/hit area/i.test(node.name), node.name); });
  assert.ok(meshes < 150, `${meshes} meshes`); assert.equal(content.onTap, undefined);
});

test('Pipo goes from the mouth to the brain, part by part, round after round without jumping', () => {
  const { find, at, to } = setup(), home = at('Pipo'); let last = home;
  const watch = clock => { const now = at('Pipo'); assert.ok(now.distanceTo(last) < .025, `Pipo jumps ${now.distanceTo(last).toFixed(3)} at ${clock.toFixed(2)}`); last = now; };
  const near = (organ, limit = .12) => { const a = at('Pipo'), b = at(organ); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < limit, `${organ} ${a.distanceTo(b).toFixed(3)}`); };
  for (let round = 0; round < 2; round++) {
    const from = round * AR_BODY_CYCLE;
    to(from + 9, watch); near('AR stomach'); to(from + 14, watch); near('AR small intestine'); assert.ok(!find('AR peel').visible);
    to(from + 20, watch); near('AR heart'); assert.ok(find('AR peel').visible, 'the peel goes on'); to(from + 25, watch); near('AR brain');
    to(from + AR_BODY_CYCLE, watch); assert.ok(!find('AR peel').visible); assert.ok(at('Pipo').distanceTo(home) < .02, 'home again');
  }
  assert.ok(S.energy[0] > S.brain[1]);
});
