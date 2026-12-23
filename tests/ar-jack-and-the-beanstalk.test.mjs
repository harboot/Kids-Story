import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/jack-and-the-beanstalk/index.js';
import { createBeanstalkAR, AR_BEANSTALK_HEIGHT, AR_JACK_CYCLE, AR_JACK_STEPS as S } from '../stories/jack-and-the-beanstalk/ar-adapter.js';
import { disposeObjectTree } from '../core/scene-loader.js';

const under = (node, root) => { for (let n = node; n; n = n.parent) if (n === root) return true; return false; };
const boxOf = root => { const box = new THREE.Box3(); root.traverseVisible(node => { if (node.isMesh) box.expandByObject(node, true); }); return box; };
function points(root, skip = () => false) {
  const list = [];
  root.traverseVisible(node => {
    if (!node.isMesh || skip(node)) return;
    const at = node.geometry.attributes.position;
    for (let i = 0; i < at.count; i += 3) list.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(node.matrixWorld));
  });
  return list;
}

test('only the last scene of Jack and the Beanstalk (The Complete Story) opts in to AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createBeanstalkAR);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.match(story.arText.character, /beanstalk/);
});

test('a tall beanstalk on a round patch of soil, its top inside the cloud, Jack halfway up', () => {
  const { object } = createBeanstalkAR({ THREE });
  object.updateMatrixWorld(true);
  const all = boxOf(object), soil = boxOf(object.getObjectByName('AR soil')), jack = boxOf(object.getObjectByName('Jack'));
  assert.ok(Math.abs(all.max.y - AR_BEANSTALK_HEIGHT) < .01 && Math.abs(all.min.y) < .005);
  assert.ok(Math.abs((soil.max.x - soil.min.x) - (soil.max.z - soil.min.z)) < .01 && soil.max.y < .07, 'a flat round patch');
  const middle = (jack.min.y + jack.max.y) / 2;
  assert.ok(middle > AR_BEANSTALK_HEIGHT * .35 && middle < AR_BEANSTALK_HEIGHT * .6, `Jack at ${middle.toFixed(2)} m`);
  assert.ok(jack.min.y > soil.max.y + .3, 'his feet dangle in the air');
  // Every point near the tip of the stalk is inside one of the cloud's puffs.
  const cloud = object.getObjectByName('Cloud bank over the beanstalk'), stalk = object.getObjectByName('Growing beanstalk');
  const cloudBox = boxOf(cloud);
  const tip = points(stalk, node => under(node, object.getObjectByName('AR branch')) || !!node.parent.name.match(/leaf/)).filter(p => p.y > cloudBox.min.y + .12);
  assert.ok(tip.length > 0);
  for (const p of tip) assert.ok(cloudBox.containsPoint(p), 'the tip is covered');
  assert.ok(cloudBox.max.y > boxOf(stalk).max.y);
  disposeObjectTree(object);
});

test('Jack holds on to the hanging vines through his whole program, clear of the stalk, the leaves and the cloud', () => {
  const content = createBeanstalkAR({ THREE }), { object } = content;
  object.position.set(1, 2, -3); object.rotation.y = .8;
  const jack = object.getObjectByName('Jack'), swing = object.getObjectByName('AR swing');
  const left = object.getObjectByName('Lead grip'), right = object.getObjectByName('Open palm'), v = new THREE.Vector3();
  const vines = swing.children.filter(node => node.name === 'AR vine');
  let head = 0, low = 9;
  for (let t = .25; t < AR_JACK_CYCLE; t += .25) {
    for (let k = 0; k < 5; k++) content.update(.05);
    object.updateMatrixWorld(true);
    const l = swing.worldToLocal(left.getWorldPosition(v)).clone(), r = swing.worldToLocal(right.getWorldPosition(v)).clone();
    assert.ok(Math.abs(l.x - vines[1].position.x) < .02 && Math.abs(l.z) < .02, `left hand on its vine at ${t} s`);
    if (t < S.wave[0] || t > S.wave[1]) assert.ok(Math.abs(r.x - vines[0].position.x) < .06 && Math.abs(r.z) < .06, `right hand on its vine at ${t} s`);
    if (t % 1) continue;
    const body = points(jack).filter((_, i) => i % 3 === 0), others = points(object, node => under(node, swing) || /shadow/.test(node.name));
    let gap = 9;
    for (const p of others) for (const q of body) gap = Math.min(gap, p.distanceToSquared(q));
    assert.ok(Math.sqrt(gap) > .025, `${Math.sqrt(gap).toFixed(3)} m clear at ${t} s`);
    head = Math.max(head, boxOf(jack).max.y); low = Math.min(low, boxOf(jack).max.y);
  }
  assert.ok(head - low > .05, 'he pulls himself up');
  disposeObjectTree(object);
});

test('Jack swings, kicks, waves and pulls himself up, always smoothly', () => {
  const content = createBeanstalkAR({ THREE }), { object } = content;
  const nodes = ['Lead grip', 'Open palm', 'leftAnkle', 'rightAnkle', 'head'].map(name => object.getObjectByName(name));
  assert.ok(nodes.every(Boolean));
  const v = new THREE.Vector3(), last = nodes.map(n => n.getWorldPosition(new THREE.Vector3()));
  const swing = object.getObjectByName('AR swing');
  let wide = 0, calm = 0;
  for (let i = 1; i <= AR_JACK_CYCLE * 2 * 60; i++) {
    content.update(1 / 60);
    const t = i / 60 % AR_JACK_CYCLE;
    nodes.forEach((node, n) => {
      const moved = node.getWorldPosition(v).distanceTo(last[n]);
      assert.ok(moved < .03, `${node.name} smooth at ${(i / 60).toFixed(2)} s (${moved.toFixed(3)} m in a frame)`);
      last[n].copy(v);
    });
    if (t > S.swing[0] && t < S.swing[1]) wide = Math.max(wide, Math.abs(swing.rotation.x));
    if (t > S.wave[0] && t < S.wave[1]) calm = Math.max(calm, Math.abs(swing.rotation.x));
  }
  assert.ok(wide > .25 && calm < .1, 'big swings, then gentle swaying');
  assert.equal(content.onTap, undefined);
  disposeObjectTree(object);
});

test('the AR beanstalk stays within a phone budget', () => {
  const { object } = createBeanstalkAR({ THREE });
  let meshes = 0, triangles = 0;
  object.traverseVisible(node => {
    if (!node.isMesh) return;
    meshes++;
    triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
  });
  assert.ok(meshes <= 125, `${meshes} meshes`);
  assert.ok(triangles < 30000, `${triangles} triangles`);
  disposeObjectTree(object);
});
