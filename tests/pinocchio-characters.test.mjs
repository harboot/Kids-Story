import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createPinocchio, createGeppetto, createChirp, createStella, createBruno, createBigBlue } from '../stories/pinocchio/characters.js';

const ctx = extra => ({ THREE, scene: new THREE.Scene(), ...extra });
function size(object) {
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  object.traverse(node => {
    for (let n = node; n && n !== object; n = n.parent) if (!n.visible) return;
    if (!node.isMesh || node.material.visible === false) return;
    node.geometry.computeBoundingBox();
    box.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  const s = box.getSize(new THREE.Vector3());
  return Math.max(s.x, s.y, s.z);
}
const run = (c, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) c.update(1 / 60); };
function worstStep(c, taps) {
  const nodes = [];
  c.root.traverse(n => { if (!n.isMesh) nodes.push(n); });
  const last = nodes.map(n => n.quaternion.clone());
  let worst = 0;
  for (const gap of taps) {
    c.onTap();
    for (let f = 0; f < gap * 60; f++) { c.update(1 / 60); nodes.forEach((n, i) => { worst = Math.max(worst, n.quaternion.angleTo(last[i])); last[i].copy(n.quaternion); }); }
  }
  return worst;
}
const makers = {
  pinocchio: () => createPinocchio(ctx(), {}),
  geppetto: () => createGeppetto(ctx(), {}),
  chirp: () => createChirp(ctx(), {}),
  stella: () => createStella(ctx(), {}),
  bruno: () => createBruno(ctx(), {}),
  'big-blue': () => createBigBlue(ctx(), {}),
};

for (const [id, make] of Object.entries(makers)) {
  test(`${id}: big enough to tap, and every reaction is calm and smooth (even when tapped again mid-way)`, () => {
    const c = make();
    run(c, 1);
    assert.equal(c.id, id);
    assert.ok(size(c.root) >= 1.4, `${id} is ${size(c.root).toFixed(2)}`);
    const worst = worstStep(c, [2.8, 2.8, 2.8, .6, .9, 2.8]);
    assert.ok(worst < .13, `a joint turns ${worst.toFixed(3)} rad in one frame`);
    c.reset();
  });
}

test('Geppetto is taller than Pinocchio, and Bruno is the biggest of the humanoids', () => {
  const p = size(makers.pinocchio().root), g = size(makers.geppetto().root), b = size(makers.bruno().root);
  assert.ok(g > p * 1.1 && b > g, `${p.toFixed(2)} < ${g.toFixed(2)} < ${b.toFixed(2)}`);
});

test("Pinocchio's nose grows a step a tap: leaves and a sparrow on the third, then pop, short again", () => {
  const p = makers.pinocchio(), nose = p.noseTarget();
  const sparrow = p.head.getObjectByName('Sparrow'), leaves = p.head.getObjectByName('Nose leaves');
  const lengths = [];
  for (let k = 0; k < 3; k++) { nose.onTap(); run(p, 1.2); lengths.push(p.nose.length); }
  assert.ok(lengths[0] > 0 && lengths[1] > lengths[0] && lengths[2] > lengths[1], `grows: ${lengths.map(l => l.toFixed(2))}`);
  assert.ok(leaves.visible && sparrow.visible, 'leaves sprout and a sparrow lands');
  nose.onTap(); run(p, 2);
  assert.equal(p.nose.steps, 0);
  assert.ok(p.nose.length < .02, 'short again after the pop');
  assert.equal(sparrow.visible, false);
});

test('Pinocchio becomes a real boy on the same rig: only materials and details change', () => {
  const p = makers.pinocchio();
  const joints = p.character.joints.size, puppetParts = ['Ball joint', 'Glove', 'Carved hair', 'Nose'];
  const shown = name => { let any = false; p.root.traverse(n => { if (n.name === name && n.visible) any = true; }); return any; };
  for (const name of puppetParts) assert.ok(shown(name), `${name} on the puppet`);
  assert.equal(shown('Curls'), false);
  const face = p.head.getObjectByName('Face'), wood = face.material.color.getHex();
  p.becomeBoy();
  run(p, .5);
  assert.equal(p.human, true);
  assert.equal(p.character.joints.size, joints, 'the same rig');
  for (const name of puppetParts) assert.equal(shown(name), false, `${name} is gone`);
  assert.ok(shown('Curls') && shown('Button nose') && shown('Straw hat'), 'curls, a small nose, the same hat');
  assert.notEqual(face.material.color.getHex(), wood, 'soft skin instead of pine');
  const before = p.nose.steps;
  p.noseTarget().onTap();
  assert.equal(p.nose.steps, before, 'a real boy\'s nose does not grow');
});

test('the puppet (not alive yet) flops down on a tap and stands up again on the next; alive he jumps and dances', () => {
  const still = createPinocchio(ctx(), { alive: false });
  run(still, .5);
  const feet = still.character.root.position.y;
  still.onTap(); run(still, 2);
  assert.ok(still.slumped && still.character.root.position.y < feet - .2, 'collapsed in a heap');
  still.onTap(); run(still, 2);
  assert.ok(!still.slumped && Math.abs(still.character.root.position.y - feet) < 1e-6, 'standing again');
  const alive = makers.pinocchio();
  run(alive, .5);
  alive.onTap(); run(alive, .4);
  assert.ok(alive.character.root.position.y > .05, 'jumps');
  const lively = createPinocchio(ctx(), { lively: true });
  run(lively, .5);
  const hip = () => Math.min(lively.character.joints.get('leftHip').rotation.x, lively.character.joints.get('rightHip').rotation.x);
  const rest = hip();
  let lowest = rest;
  lively.onTap(); for (let i = 0; i < 60; i++) { run(lively, 1 / 60); lowest = Math.min(lowest, hip()); }
  assert.ok(lowest < rest - .8, 'knees lifted high in the lively dance');
});

test('effects are handed to the scene: stardust, a sneeze, a spout and a splash', () => {
  const calls = { sparkle: 0, sneeze: 0, spout: 0, splash: 0 };
  const stella = createStella(ctx({ onSparkle: () => calls.sparkle++ }), {});
  stella.onTap(); run(stella, 2.6);
  const bruno = createBruno(ctx({ onSneeze: () => calls.sneeze++ }), {});
  bruno.onTap(); run(bruno, 2.8);
  const blue = createBigBlue(ctx({ onSpout: () => calls.spout++, onSplash: () => calls.splash++ }), {});
  blue.onTap(); run(blue, 2.8); blue.onTap(); run(blue, 2.8); blue.onTap(); run(blue, 2.8);
  assert.ok(calls.sparkle > 3, 'stardust while she twirls');
  assert.equal(calls.sneeze, 1, 'one big sneeze');
  assert.equal(calls.spout, 1);
  assert.equal(calls.splash, 1);
});
