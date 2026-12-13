import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPathMover } from '../core/path-mover.js';

test('a path mover moves evenly along its points and faces the way it goes', () => {
  const path = createPathMover([[0, 0, 0], [0, 0, 4], [4, 0, 4]]);
  assert.equal(path.length, 8);
  assert.deepEqual(path.at(2).position, [0, 0, 2]);
  assert.deepEqual(path.progress(1).position, [4, 0, 4]);
  assert.ok(Math.abs(path.at(1).yaw) < 1e-9, 'heading +z on the first leg');
  assert.ok(Math.abs(path.at(7).yaw - Math.PI / 2) < 1e-9, 'heading +x on the second leg');
});

test('headings turn smoothly through corners, and a closed path loops', () => {
  const loop = createPathMover([[0, 0, 0], [0, 0, 4], [4, 0, 4], [4, 0, 0]], { closed: true, smoothing: .8 });
  assert.equal(loop.length, 16);
  let worst = 0, last = loop.at(0).yaw;
  for (let s = .05; s <= 16; s += .05) {
    const yaw = loop.at(s).yaw, step = Math.abs(Math.atan2(Math.sin(yaw - last), Math.cos(yaw - last)));
    worst = Math.max(worst, step); last = yaw;
  }
  assert.ok(worst < .13, `turns at most ${worst.toFixed(3)} rad per step`);
  assert.deepEqual(loop.at(17).position, loop.at(1).position);
  assert.throws(() => createPathMover([[0, 0, 0]]));
});
