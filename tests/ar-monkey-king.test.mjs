import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/monkey-king/index.js';
import { AR_MONKEY_KING_CYCLE, AR_MONKEY_KING_HEIGHT, AR_MONKEY_KING_STEPS as S, createMonkeyKingAR } from '../stories/monkey-king/ar-adapter.js';

const STEP = 1 / 60;
function setup(options = {}) {
  const content = createMonkeyKingAR({ THREE, ...options }), { object } = content;
  const find = name => object.getObjectByName(name);
  const box = node => new THREE.Box3().setFromObject(node, true);
  const run = (seconds, visit = () => {}) => {
    for (let i = 0; i < Math.round(seconds / STEP); i++) { content.update(STEP); object.updateMatrixWorld(true); visit(i); }
  };
  object.updateMatrixWorld(true);
  return { content, object, find, box, run };
}

test('only the closing page of Monkey King offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.arText.character, 'the Monkey King');
});

test('Wukong is alone, dressed as the hero, one meter tall', () => {
  const { content, object, find, box } = setup();
  const staff = find('Golden staff');
  assert.ok(staff && find('Golden headband') && find('AR floor shadow'));
  assert.deepEqual(object.children.filter(node => node.isGroup).map(node => node.name), ['Sun Wukong']);
  staff.removeFromParent();
  const him = box(find('Sun Wukong'));
  assert.ok(Math.abs(him.max.y - him.min.y - AR_MONKEY_KING_HEIGHT) < .02, `${him.max.y - him.min.y} m`);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes < 150, `${meshes} meshes`);
});

test('both feet stay on the floor through the whole program, and the staff never goes through it', () => {
  const { object, find, box, run } = setup();
  const feet = [];
  object.traverse(node => { if (/ankle/i.test(node.name)) feet.push(node); });
  assert.equal(feet.length, 2);
  const staff = find('Golden staff');
  let clock = 0;
  run(AR_MONKEY_KING_CYCLE + 1, i => {
    clock += STEP;
    if (i % 6) return;
    for (const foot of feet) {
      const low = box(foot).min.y;
      assert.ok(Math.abs(low) < .012, `a foot at ${low.toFixed(3)} m at ${clock.toFixed(1)} s`);
    }
    const low = box(staff).min.y;
    assert.ok(low > -.012, `the staff at ${low.toFixed(3)} m at ${clock.toFixed(1)} s`);
  });
});

test('he moves smoothly, twirls the staff, and does not twirl it with reduced motion', () => {
  for (const calm of [false, true]) {
    const { object, find, run } = setup({ reducedMotion: () => calm });
    const nodes = [], twirl = find('Staff twirl');
    object.traverse(node => { if (!node.isMesh) nodes.push(node); });
    const last = nodes.map(node => node.quaternion.clone());
    let clock = 0, spun = false;
    run(AR_MONKEY_KING_CYCLE + 2, () => {
      clock += STEP;
      nodes.forEach((node, i) => {
        const turn = node.quaternion.angleTo(last[i]);
        assert.ok(turn < .13, `${node.name} turns ${turn.toFixed(3)} rad at ${clock.toFixed(2)} s`);
        last[i].copy(node.quaternion);
      });
      if (clock > S.spin[0] && clock < S.spin[1] && Math.abs(Math.sin(twirl.rotation.z)) > .9) spun = true;
    });
    assert.equal(spun, !calm);
  }
});
