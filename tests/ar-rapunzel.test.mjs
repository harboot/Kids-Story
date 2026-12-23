import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/rapunzel/index.js';
import { AR_RAPUNZEL_CYCLE, AR_RAPUNZEL_HEIGHT, AR_RAPUNZEL_STEPS as S, createRapunzelAR } from '../stories/rapunzel/ar-adapter.js';

const STEP = .05;
const matrix = new THREE.Matrix4();
function setup(options = {}) {
  const content = createRapunzelAR({ THREE, ...options }), { object } = content;
  const find = name => object.getObjectByName(name);
  const gold = find('Braid gold');
  const plaits = () => Array.from({ length: gold.count }, (_, i) => {
    gold.getMatrixAt(i, matrix);
    return new THREE.Vector3().setFromMatrixPosition(matrix);
  });
  const run = (seconds, visit = () => {}) => {
    for (let t = 0; t < seconds; t += STEP) { content.update(STEP); object.updateMatrixWorld(true); visit(); }
  };
  object.updateMatrixWorld(true);
  return { content, object, find, plaits, run };
}

test('only the closing page of Rapunzel offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.arText.character, 'Rapunzel');
});

test('Rapunzel is one meter tall, standing alone on the real surface', () => {
  const { content, object, find } = setup();
  const her = new THREE.Box3().setFromObject(find('Rapunzel'), true);
  const top = her.max.y - find('Rapunzel').getWorldPosition(new THREE.Vector3()).y;
  assert.ok(Math.abs(top - AR_RAPUNZEL_HEIGHT) < .03, `${top} m`);
  assert.ok(Math.abs(her.min.y) < .02, `her feet at ${her.min.y} m`);
  assert.equal(find('AR grass'), undefined);
  assert.ok(find('AR floor shadow') && !find('Rapunzel’s shadow'), 'one soft shadow, on the floor');
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes < 110, `${meshes} meshes`);
});

test('the long braid lies round her, flies out in the spin and moves smoothly', () => {
  const { find, plaits, run } = setup();
  const lowest = list => Math.min(...list.map(p => p.y)), widest = list => Math.max(...list.map(p => Math.hypot(p.x, p.z)));
  let before = plaits(), clock = 0, flying = 0;
  assert.ok(lowest(before) < .2 && widest(before) < 1.1);
  const quarters = new Set(before.slice(30).map(p => Math.floor((Math.atan2(p.x, p.z) + Math.PI) / (Math.PI / 2))));
  assert.ok(quarters.size >= 4, 'it lies on every side of her');
  run(AR_RAPUNZEL_CYCLE + 2, () => {
    clock += STEP;
    const now = plaits();
    assert.ok(lowest(now) > .03, 'above the floor');
    assert.ok(now.every((p, i) => p.distanceTo(before[i]) < .3), `smooth at ${clock.toFixed(2)}`);
    assert.ok(now.every((p, i) => !i || p.distanceTo(now[i - 1]) < .13), 'no gaps between the plaits');
    if (clock > S.turn[0] + 1 && clock < S.turn[1] - 1) flying = Math.max(flying, lowest(now));
    before = now;
  });
  assert.ok(flying > .7, `lifted to ${flying}`);
  assert.ok(find('AR braid tip'));
});

test('a songbird lands on her hand, and notes rise only while she sings', () => {
  const { content, object, find, run } = setup();
  const notes = [];
  object.traverse(node => { if (node.name === 'AR song note') notes.push(node); });
  run((S.sing[0] + S.sing[1]) / 2);
  assert.ok(notes.some(note => note.visible));
  const gap = () => find('AR bird').getWorldPosition(new THREE.Vector3()).distanceTo(find('Rapunzel’s hand').getWorldPosition(new THREE.Vector3()));
  assert.ok(gap() > .3);
  run((S.bird[0] + S.bird[1]) / 2 - (S.sing[0] + S.sing[1]) / 2);
  assert.ok(gap() < .08, `${gap()} m`);
  assert.ok(notes.every(note => !note.visible));
  assert.ok(Number.isFinite(content.yaw));
});

test('with reduced motion she does not spin', () => {
  const { find, run } = setup({ reducedMotion: () => true });
  run(AR_RAPUNZEL_CYCLE, () => assert.equal(find('Rapunzel').rotation.y, 0));
});

test('her detailed AR model keeps the joints, faces outward and fits a phone', () => {
  const { object, find } = setup();
  let triangles = 0;
  object.traverse(node => {
    if (!node.isMesh) return;
    const { index, attributes } = node.geometry;
    triangles += (index?.count ?? attributes.position.count) / 3 * (node.count ?? 1);
    for (const name of ['position', 'normal']) assert.ok(attributes[name].array.every(Number.isFinite), `${node.name} ${name}`);
  });
  assert.ok(triangles > 100000 && triangles < 200000, `${triangles} triangles`);
  for (const joint of ['head', 'neck', 'chest', 'spine', 'hips', 'leftWrist', 'rightWrist', 'leftAnkle']) assert.ok(find(`AR ${joint} surface`), joint);
  // Seen from the front, the first thing a ray meets faces the viewer.
  const ray = new THREE.Raycaster(), head = find('AR head surface'), normal = new THREE.Vector3();
  const middle = head.getWorldPosition(new THREE.Vector3());
  ray.set(new THREE.Vector3(middle.x, middle.y + .06, 2), new THREE.Vector3(0, 0, -1));
  const [hit] = ray.intersectObject(head);
  assert.ok(normal.fromBufferAttribute(head.geometry.attributes.normal, hit.face.a).z > .3);
});

test('she blinks, and opens her mouth only while she sings or talks', () => {
  const { find, run } = setup();
  const eye = find('AR eye'), mouth = find('AR open mouth');
  assert.equal(mouth.visible, false);
  let lowest = 1, widest = 0;
  run(S.sing[1] - 1, () => { lowest = Math.min(lowest, eye.scale.y); if (mouth.visible) widest = Math.max(widest, mouth.scale.y); });
  assert.ok(lowest < .4 && widest > .8, `${lowest} ${widest}`);
  run(3);
  assert.equal(mouth.visible, false);
});
