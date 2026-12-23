import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/three-little-pigs/index.js';
import { createThreePigsAR, AR_PIGS_CYCLE, AR_PIGS_WIDTH, AR_PIG_PROGRAM } from '../stories/three-little-pigs/ar-adapter.js';
import { disposeObjectTree } from '../core/scene-loader.js';

const PIGS = [['Pip', 'AR straw', ['right']], ['Pod', 'AR sticks', ['left', 'right']], ['Penny', 'AR bricks', ['left', 'right']]];
const inside = (node, root) => { for (let n = node; n; n = n.parent) if (n === root) return true; return false; };
const boxOf = (root, skip = () => false) => {
  const box = new THREE.Box3();
  root.traverseVisible(node => { if (node.isMesh && !skip(node)) box.expandByObject(node, true); });
  return box;
};
function points(root, visit) {
  const v = new THREE.Vector3();
  root.traverseVisible(node => {
    if (!node.isMesh) return;
    const at = node.geometry.attributes.position;
    for (let i = 0; i < at.count; i += 2) visit(v.fromBufferAttribute(at, i).applyMatrix4(node.matrixWorld));
  });
}

test('only the last scene of The Three Little Pigs (scene 11, The Complete Story) opts in to AR', () => {
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createThreePigsAR);
  assert.equal(story.scenes.length, 11);
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.match(story.arText.character, /three little pigs/);
});

test('the AR pigs stand close together on the surface, one meter across, facing the viewer', () => {
  const { object, yaw } = createThreePigsAR({ THREE });
  assert.equal(yaw, 0);
  object.updateMatrixWorld(true);
  const all = new THREE.Box3(), pigs = PIGS.map(([name]) => boxOf(object.getObjectByName(name)));
  for (const box of pigs) { all.union(box); assert.ok(box.min.y < .01, 'feet on the surface'); }
  assert.ok(Math.abs(all.max.x - all.min.x - AR_PIGS_WIDTH) < .001);
  assert.ok(Math.abs(all.min.y) < .001);
  assert.ok(pigs[1].min.x - pigs[0].max.x < .12 && pigs[2].min.x - pigs[1].max.x < .12, 'close together');
  for (const name of ['pip hit area', 'pod hit area', 'penny hit area', 'Shovel']) assert.equal(object.getObjectByName(name), undefined);
  disposeObjectTree(object);
});

test('each pig keeps hold of its own material, clear of its head and of the others, through the whole program', () => {
  const content = createThreePigsAR({ THREE }), { object } = content;
  object.position.set(1, 2, -3); object.rotation.y = .7;
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  const pigs = PIGS.map(([name, prop, hands]) => {
    const root = object.getObjectByName(name), gloves = [];
    root.traverse(node => { if (node.name === 'Glove') gloves.push(node); });
    return { name, root, held: root.getObjectByName(prop), head: root.getObjectByName('Pig head'), gloves: hands.length === 1 ? [gloves.find(g => { let n = g; while (n && !/^(left|right)Wrist$/.test(n.name)) n = n.parent; return n ? n.name === 'rightWrist' : root.worldToLocal(g.getWorldPosition(v)).x < 0; })] : gloves };
  });
  for (let i = 0; i < AR_PIGS_CYCLE * 10; i++) {
    content.update(.1);
    object.updateMatrixWorld(true);
    const spots = pigs.map(({ root, held }) => { const box = new THREE.Box3(); points(held, p => box.expandByPoint(object.worldToLocal(w.copy(p)))); return { box, root }; });
    for (const { name, root, held, head, gloves } of pigs) {
      for (const glove of gloves) {
        const hand = root.worldToLocal(glove.getWorldPosition(v)).distanceTo(held.position);
        assert.ok(hand < .32, `${name} holds on at ${i / 10} s (${hand.toFixed(2)})`);
      }
      points(held, p => assert.ok(head.worldToLocal(w.copy(p)).length() > .3, `${name}: clear of the head at ${i / 10} s`));
    }
    assert.ok(!spots[0].box.intersectsBox(spots[1].box) && !spots[1].box.intersectsBox(spots[2].box), `materials apart at ${i / 10} s`);
  }
  disposeObjectTree(object);
});

test('the pigs play varied gestures: hardly a quiet moment, and one cheer all together', () => {
  const programs = Object.values(AR_PIG_PROGRAM);
  for (const program of programs) {
    assert.equal(new Set(program.map(([, , gesture]) => gesture)).size, 4, 'four different gestures each');
    program.forEach(([start, seconds], i) => assert.ok(start + seconds <= (program[i + 1]?.[0] ?? AR_PIGS_CYCLE), 'one at a time'));
    assert.deepEqual(program.at(-1), programs[0].at(-1));
  }
  const content = createThreePigsAR({ THREE }), { object } = content;
  const joints = [];
  object.traverse(node => { if (/Pig head|Straw hat|AR top brick|AR straw|AR sticks/.test(node.name)) joints.push(node); });
  const v = new THREE.Vector3(), last = joints.map(node => node.getWorldPosition(new THREE.Vector3()));
  const hat = object.getObjectByName('Straw hat'), brick = object.getObjectByName('AR top brick'), rest = [hat.position.y, brick.position.y];
  let hatUp = 0, brickUp = 0;
  for (let i = 0; i < AR_PIGS_CYCLE * 2 * 60; i++) { // twice round, so the restart is covered
    content.update(1 / 60);
    joints.forEach((node, n) => {
      const moved = node.getWorldPosition(v).distanceTo(last[n]);
      assert.ok(moved < .025, `${node.name} moves smoothly (${moved.toFixed(3)} m in a frame at ${(i / 60).toFixed(2)} s)`);
      last[n].copy(v);
    });
    hatUp = Math.max(hatUp, hat.position.y - rest[0]); brickUp = Math.max(brickUp, brick.position.y - rest[1]);
  }
  assert.ok(hatUp > .3 && brickUp > .2, 'the hat hops and the brick is tossed');
  assert.equal(content.onTap, undefined);
  disposeObjectTree(object);
});

test('each pig has a soft shadow on the surface that shrinks and fades in a jump, then comes back', () => {
  const content = createThreePigsAR({ THREE }), { object } = content;
  for (const [name] of PIGS) {
    const shadow = object.getObjectByName(`AR ${name.toLowerCase()} shadow`), pig = object.getObjectByName(name);
    const at = shadow.geometry.attributes.position, color = shadow.geometry.attributes.color;
    for (let i = 0; i < at.count; i++) { // a gradient: full in the middle, nothing at the edge, black all over
      const r = Math.hypot(at.getX(i), at.getZ(i)), alpha = color.getW(i);
      if (r < .01) assert.ok(alpha > .99); else if (r > .99) assert.ok(alpha < .01); else assert.ok(alpha > 0 && alpha < 1);
      assert.equal(color.getX(i) + color.getY(i) + color.getZ(i), 0);
    }
    assert.deepEqual([shadow.position.x, shadow.position.z], [pig.position.x, pig.position.z]);
  }
  const pip = object.getObjectByName('AR pip shadow'), rest = { size: pip.scale.x, opacity: pip.material.opacity };
  let small = 9, faint = 9;
  for (let i = 0; i < AR_PIGS_CYCLE * 20; i++) {
    content.update(.05);
    small = Math.min(small, pip.scale.x); faint = Math.min(faint, pip.material.opacity);
    assert.ok(new THREE.Box3().setFromObject(pip).min.y > -.001, 'it stays on the surface');
  }
  assert.ok(small < rest.size * .65 && faint < rest.opacity * .65, 'small and faint at the top of the jump');
  assert.ok(Math.abs(pip.scale.x - rest.size) < .02, 'back to full size on the ground');
  disposeObjectTree(object);
});

test('the AR pigs stay within a phone budget and move no merged part on its own', () => {
  const { object } = createThreePigsAR({ THREE });
  let meshes = 0, triangles = 0;
  object.traverseVisible(node => {
    if (!node.isMesh) return;
    meshes++;
    triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3 * (node.count ?? 1);
  });
  assert.ok(meshes <= 180, `${meshes} meshes`);
  assert.ok(triangles < 20000, `${triangles} triangles`);
  assert.ok(inside(object.getObjectByName('AR top brick'), object.getObjectByName('AR bricks')));
  disposeObjectTree(object);
});
