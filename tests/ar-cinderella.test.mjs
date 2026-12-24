import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/cinderella/index.js';
import { reading } from '../stories/cinderella/reading.js';
import { AR_CHANGE_SWAP, AR_CINDERELLA_CYCLE as CYCLE, AR_CINDERELLA_HEIGHT, AR_CINDERELLA_STEPS as S, createCinderellaAR } from '../stories/cinderella/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createCinderellaAR({ THREE, ...options }), { object } = content;
  // Placed somewhere in the room and turned, as the AR engine does.
  const room = new THREE.Group(); room.position.set(1.2, -.8, -2); room.rotation.y = .9; room.add(object);
  const dress = object.getObjectByName('Cinderella'), gown = object.getObjectByName('Cinderella at the ball');
  const find = name => object.getObjectByName(name), at = (name, root = object) => room.worldToLocal(root.getObjectByName(name).getWorldPosition(new THREE.Vector3()));
  let clock = 0;
  const to = (time, visit = () => {}) => {
    while (clock < time - 1e-6) { content.update(STEP); clock += STEP; room.updateMatrixWorld(true); visit(clock); }
  };
  room.updateMatrixWorld(true);
  return { content, object, room, dress, gown, find, at, to };
}
const box = root => { const b = new THREE.Box3(); root.traverseVisible(node => { if (node.isMesh) b.expandByObject(node, true); }); return b; };

test('Cinderella closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.scenes.at(-1).kind, 'reading');
  assert.equal(story.arText.character, 'Cinderella');
  assert.ok(reading.sections.length >= 4 && reading.facts.length >= 3 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('she is one meter tall and stands on the real floor in both dresses', () => {
  const { content, object, room, dress, gown, to } = setup();
  assert.equal(content.onTap, undefined);
  // The same body in both; the hair she wears with the gown is higher.
  for (const [time, her, less] of [[.2, dress, .1], [S.curtsy[0] - .3, gown, .02]]) {
    to(time); const b = box(her);
    assert.ok(her.visible && Math.abs(b.max.y - b.min.y - AR_CINDERELLA_HEIGHT) < less, `${b.max.y - b.min.y} m`);
    assert.ok(Math.abs(b.min.y - room.position.y) < .02, `feet at ${b.min.y - room.position.y} m`);
  }
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; assert.ok(!/hit area/i.test(node.name)); });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('the dresses change over only inside the light, which hides her completely', () => {
  const { dress, gown, find, to } = setup(), changes = []; let was = dress.visible, last = null;
  to(CYCLE, clock => {
    assert.notEqual(dress.visible, gown.visible, 'always exactly one Cinderella');
    if (dress.visible !== was) {
      was = dress.visible; changes.push(clock);
      const light = find('AR magic light'); assert.ok(light.visible && light.material.opacity > .97, `opacity ${light.material.opacity}`);
      const middle = light.getWorldPosition(new THREE.Vector3()), size = light.getWorldScale(new THREE.Vector3());
      for (const her of [dress, gown]) { let worst = 0; const point = new THREE.Vector3(); her.traverse(node => { if (!node.isMesh || !node.visible) return; const p = node.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { point.fromBufferAttribute(p, i).applyMatrix4(node.matrixWorld).sub(middle); if (point.y > -.45) worst = Math.max(worst, Math.hypot(point.x / size.x, point.y / size.y, point.z / size.z)); } }); assert.ok(worst < 1.02, `${her.name} sticks out of the light: ${worst.toFixed(2)}`); }
    }
    last = clock;
  });
  assert.equal(changes.length, 2, `until ${last}`);
  [S.toGown, S.toDress].forEach(([from], i) => assert.ok(Math.abs(changes[i] - from - AR_CHANGE_SWAP) < .1));
});

test('the slippers fly to her feet, and one stays in her hands at the end', () => {
  const { dress, gown, find, at, to } = setup();
  to(S.wear[1] - .05); assert.ok(find('AR flying slipper').visible && at('AR flying slipper').distanceTo(at('leftAnkle', gown)) < .1);
  to(S.waltz[0]); assert.ok(!find('AR flying slipper').visible && !find('AR kept slipper').visible);
  to(S.keep[0] + 2); assert.ok(dress.visible && find('AR kept slipper').visible);
  assert.ok(at('AR kept slipper').distanceTo(at('rightWrist', dress).lerp(at('leftWrist', dress), .5)) < .1);
});

test('nothing jumps, also when the program starts again', () => {
  const { dress, gown, at, to } = setup(), names = ['head', 'leftWrist', 'rightWrist', 'leftAnkle']; let last = null, was = null;
  to(CYCLE * 2, clock => {
    const her = dress.visible ? dress : gown, now = names.map(name => at(name, her));
    if (her === was) now.forEach((point, i) => assert.ok(point.distanceTo(last[i]) < .1, `${names[i]} moves ${point.distanceTo(last[i]).toFixed(3)} at ${clock.toFixed(2)}`));
    last = now; was = her;
  });
});

test('with reduced motion she does not turn or travel, but the change still happens', () => {
  const { dress, gown, to } = setup({ reducedMotion: () => true }), seen = new Set();
  to(CYCLE, () => { for (const her of [dress, gown]) { if (her.visible) seen.add(her.name); assert.ok(Math.abs(her.rotation.y) < 1e-6 && Math.hypot(her.position.x, her.position.z) < 1e-6); } });
  assert.equal(seen.size, 2);
});
