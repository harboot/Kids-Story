import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import { reading } from '../stories/nezha/reading.js';
import { AR_NEZHA_CYCLE, AR_NEZHA_HEIGHT, AR_NEZHA_STEPS as S, createNezhaAR } from '../stories/nezha/ar-adapter.js';

const STEP = 1 / 30;
function setup(options = {}) {
  const content = createNezhaAR({ THREE, ...options }), { object } = content;
  const find = name => object.getObjectByName(name), at = name => find(name).getWorldPosition(new THREE.Vector3());
  let clock = 0;
  const to = (time, visit = () => {}) => {
    while (clock < time - 1e-6) { content.update(STEP); clock += STEP; object.updateMatrixWorld(true); visit(clock); }
  };
  object.updateMatrixWorld(true);
  return { content, object, find, at, to };
}
const middle = ([a, b]) => (a + b) / 2;
/** World points along the shaft of the spear, from its foot to its burning tip. */
const shaft = spear => Array.from({ length: 21 }, (_, i) => spear.localToWorld(new THREE.Vector3(0, -.57 + i * .1, 0)));

test('Nezha closes with a reading page, the only one that offers AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.load().sceneFactories.at(-1).id, 'full-story');
  assert.equal(story.scenes.at(-1).kind, 'reading');
  assert.equal(story.arText.character, 'Nezha');
  assert.ok(reading.sections.length >= 4 && reading.facts.length >= 3 && reading.sources.every(({ url }) => url.startsWith('https://')));
});

test('he is one meter tall on his wheels, just above the real surface', () => {
  const { content, object, find } = setup();
  const spear = find('Fire-Tipped Spear');
  spear.visible = false;
  const him = new THREE.Box3();
  find('Nezha').traverseVisible(node => { if (node.isMesh) him.expandByObject(node, true); });
  spear.visible = true;
  assert.ok(Math.abs(him.max.y - him.min.y - AR_NEZHA_HEIGHT) < .05, `${him.max.y - him.min.y} m`);
  assert.ok(him.min.y > 0 && him.min.y < .06, `wheels at ${him.min.y} m`);
  assert.equal(content.onTap, undefined);
  assert.equal(object.getObjectByProperty('name', 'Interaction hit area'), undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes < 260, `${meshes} meshes`);
});

test('Ao Bing keeps clear of Nezha, his spear and the floor, and everything moves smoothly', () => {
  const { object, find, at, to } = setup();
  const spear = find('Spinning spear'), body = find('Dragon body'), skin = body.geometry.attributes.position, p = new THREE.Vector3();
  let head = at('Dragon head'), hero = at('Nezha'), gap = 9, low = 9, wide = 0;
  to(AR_NEZHA_CYCLE + 1, clock => {
    const points = shaft(spear), axis = at('Nezha');
    for (let i = 0; i < skin.count; i += 24) {
      p.fromBufferAttribute(skin, i).applyMatrix4(body.matrixWorld);
      low = Math.min(low, p.y);
      wide = Math.max(wide, Math.hypot(p.x, p.z));
      gap = Math.min(gap, Math.hypot(p.x - axis.x, p.z - axis.z), ...points.map(q => q.distanceTo(p)));
    }
    const nextHead = at('Dragon head'), nextHero = at('Nezha');
    assert.ok(nextHead.distanceTo(head) < .04 && nextHero.distanceTo(hero) < .03, `smooth at ${clock.toFixed(2)}`);
    head = nextHead;
    hero = nextHero;
  });
  assert.ok(gap > .25, `${gap} m from Nezha and his spear`);
  assert.ok(low > .05, `${low} m above the floor`);
  assert.ok(wide < .95, `${wide} m from the middle`);
  assert.ok(object.scale.x > 0);
});

test('he flies up and lands again, and the ring leaves his wrist and returns', () => {
  const { find, at, to } = setup();
  const ring = find('AR flying ring'), worn = find('Universe Ring'), floor = at('Nezha').y;
  assert.ok(worn.visible && !ring.visible);
  let before = null;
  to(S.ring[1] + .5, () => {
    assert.notEqual(worn.visible, ring.visible, 'always exactly one ring');
    const now = at(worn.visible ? 'Universe Ring' : 'AR flying ring');
    if (before) assert.ok(now.distanceTo(before) < .06, 'the ring never jumps');
    before = now;
  });
  assert.ok(worn.visible);
  to(middle(S.fly));
  assert.ok(at('Nezha').y > floor + .25);
  to(S.fly[1] + .1);
  assert.ok(at('Nezha').y < floor + .05);
});

test('with reduced motion he neither spins nor twirls the spear', () => {
  const { find, to } = setup({ reducedMotion: () => true });
  to(AR_NEZHA_CYCLE, () => {
    assert.ok(Math.abs(find('Nezha').rotation.y) < 1e-6);
    assert.equal(find('Spinning spear').rotation.z, 0);
  });
});
