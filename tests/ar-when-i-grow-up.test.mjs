import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/when-i-grow-up/index.js';
import { AR_TRUCK_CYCLE, AR_TRUCK_LENGTH, AR_TRUCK_STEPS as S, createFireTruckAR } from '../stories/when-i-grow-up/ar-fire-truck.js';

const STEP = 1 / 30, middle = ([a, b]) => (a + b) / 2;
const CREW = ['Fire truck driver', 'AR firefighter with the hose', 'AR firefighter on the roof', 'AR firefighter in the basket'];
function setup(options = {}) {
  const content = createFireTruckAR({ THREE, ...options }), { object } = content;
  const find = name => object.getObjectByName(name), at = name => find(name).getWorldPosition(new THREE.Vector3());
  const box = (node, skip = () => false) => {
    const bounds = new THREE.Box3();
    (function visit(n) { if (!n.visible || skip(n)) return; if (n.isMesh && !n.isInstancedMesh) { n.geometry.computeBoundingBox(); bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld)); } n.children.forEach(visit); })(node);
    return bounds;
  };
  let clock = 0;
  const to = (time, visit = () => {}) => {
    while (clock < time - 1e-6) { content.update(STEP); clock += STEP; object.updateMatrixWorld(true); visit(clock); }
  };
  object.updateMatrixWorld(true);
  return { content, object, find, at, box, to };
}

test('every AR model belongs to a scene and has its own wording', () => {
  const ids = story.scenes.map(scene => scene.id);
  assert.ok(story.arModels.firefighter);
  for (const id of Object.keys(story.arModels)) {
    assert.ok(ids.includes(id), id);
    assert.ok(story.arText[id].character && story.arText[id].place, `${id}: wording`);
  }
});

test('the truck is one meter long on the real floor, with a driver and three firefighters', () => {
  const { content, object, find, at, box } = setup();
  const size = box(find('Fire truck'), node => CREW.includes(node.name));
  assert.ok(Math.abs(size.max.z - size.min.z - AR_TRUCK_LENGTH) < .03, `${size.max.z - size.min.z} m`);
  assert.ok(Math.abs(size.min.y) < .01 && Math.abs(size.max.z + size.min.z) < .03, 'on the floor, in the middle');
  for (const name of CREW) assert.ok(find(name), name);
  const roof = 1.66 / 6.3;
  for (const name of CREW.slice(1)) assert.ok(at(name).y > roof, `${name} stands on the truck`);
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes < 400, `${meshes} meshes`);
});

test('water and ladder take turns, and everything moves smoothly', () => {
  const { find, at, to } = setup();
  const jet = find('Water jet'), low = at('Rescue basket').y;
  let last = CREW.map(at), highest = 0, sprayed = 0;
  to(AR_TRUCK_CYCLE + 1, clock => {
    const y = at('Rescue basket').y;
    highest = Math.max(highest, y);
    if (jet.visible) { sprayed += STEP; assert.ok(y < low + .02, `ladder down while spraying at ${clock.toFixed(1)}`); }
    CREW.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .03, `${name} at ${clock.toFixed(2)}`); last[i] = now; });
  });
  assert.ok(sprayed > 7 && sprayed < 13, `${sprayed} s of water`);
  assert.ok(highest > .95, `basket at ${highest} m`);
  assert.ok(Math.abs(at('Rescue basket').y - low) < .01, 'down again');
});

test('the water leaves the nozzle and lands on the floor beside the truck', () => {
  const { object, find, to } = setup();
  to(middle(S.spray));
  const jet = find('Water jet'), figure = find('AR fire crew');
  const nozzle = find(CREW[1]).getObjectByName('Nozzle tip'), tip = nozzle.getWorldPosition(new THREE.Vector3());
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), drops = [];
  for (let i = 0; i < jet.count; i++) { jet.getMatrixAt(i, m); drops.push(p.setFromMatrixPosition(m).applyMatrix4(figure.matrixWorld).clone()); }
  assert.ok(Math.min(...drops.map(d => d.distanceTo(tip))) < .03, 'from the nozzle');
  const lowest = drops.reduce((a, b) => (b.y < a.y ? b : a));
  assert.ok(lowest.y > -.04 && lowest.y < .08 && lowest.x < -.4, `lands at ${lowest.toArray().map(v => v.toFixed(2))}`);
  // The nozzle points where the water goes.
  const ahead = nozzle.localToWorld(new THREE.Vector3(0, 0, 1)).sub(tip).setY(0).normalize();
  assert.ok(ahead.dot(lowest.clone().sub(tip).setY(0).normalize()) > .9);
  assert.ok(object.visible);
});

test('ladder and basket never pass through the crew on the roof', () => {
  const { find, box, to } = setup();
  const riderless = node => node.name === CREW[3], roof = CREW.slice(1, 3);
  let frame = 0;
  to(AR_TRUCK_CYCLE, clock => {
    if (frame++ % 6 || clock < S.up[0] || clock > S.down[1]) return;
    // Helmet and body as a slim box; the rungs as points along the ladder.
    const basket = box(find('Rescue basket'), riderless), ladder = find('Ladder'), upper = find('Upper ladder');
    for (const name of roof) {
      const feet = find(name).getWorldPosition(new THREE.Vector3());
      const body = new THREE.Box3(feet.clone().add(new THREE.Vector3(-.04, 0, -.04)), feet.clone().add(new THREE.Vector3(.04, .33, .04)));
      assert.ok(!basket.intersectsBox(body), `${name}: basket at ${clock.toFixed(1)}`);
      for (const [part, half] of [[ladder, .365], [upper, .275]]) for (const x of [-half, half]) for (let z = 0; z <= 3.2; z += .1)
        assert.ok(!body.containsPoint(part.localToWorld(new THREE.Vector3(x, 0, z))), `${name}: ladder at ${clock.toFixed(1)}`);
    }
  });
});

test('the hose runs past the firefighter, not through her, and the driver keeps his arms under the roof', () => {
  const { find, at, to } = setup();
  const hose = find('AR hose'), figure = find('AR fire crew'), m = new THREE.Matrix4(), p = new THREE.Vector3();
  const hand = find(CREW[0]).getObjectByName('rightWrist'), roof = 2.46 / 6.3;
  to(AR_TRUCK_CYCLE, clock => {
    const her = at(CREW[1]);
    for (let i = 0; i < hose.count; i++) {
      hose.getMatrixAt(i, m);
      p.setFromMatrixPosition(m).applyMatrix4(figure.matrixWorld);
      assert.ok(Math.hypot(p.x - her.x, p.z - her.z) > .036, `piece ${i} at ${clock.toFixed(1)}`);
      assert.ok(p.y > 1.7 / 6.3, 'above the roof');
    }
    assert.ok(hand.getWorldPosition(p).y < roof, `hand at ${p.y} m, ${clock.toFixed(1)}`);
  });
});

test('with reduced motion the beacons rest and the ladder does not turn', () => {
  const { find, to } = setup({ reducedMotion: () => true });
  const yaw = find('Ladder turntable').rotation.y;
  to(AR_TRUCK_CYCLE, () => {
    assert.equal(find('Ladder turntable').rotation.y, yaw);
    assert.equal(find('Beacon mirror').rotation.y, 0);
  });
});
