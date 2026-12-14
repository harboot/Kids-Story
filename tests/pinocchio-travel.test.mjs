import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createPathMover } from '../core/path-mover.js';
import { createPinocchio, createGeppetto } from '../stories/pinocchio/characters.js';

// Story cinematics stage 0: the helpers the openings use to make the characters act.
function world() {
  const scene = new THREE.Scene();
  return { THREE, scene, kit: createSceneKit(THREE, scene, { flatShading: true }), sound: () => true, reducedMotion: () => false };
}
// The largest change of any joint angle from one frame to the next.
function maxJointStep(figure, frames, each) {
  const all = [...figure.character.joints.values()];
  let last = all.map(j => [j.rotation.x, j.rotation.y, j.rotation.z]), biggest = 0;
  for (let i = 0; i < frames; i++) {
    each(i);
    figure.update(1 / 60);
    const now = all.map(j => [j.rotation.x, j.rotation.y, j.rotation.z]);
    now.forEach((r, k) => r.forEach((v, a) => { biggest = Math.max(biggest, Math.abs(v - last[k][a])); }));
    last = now;
  }
  return biggest;
}
const ramp = (i, a, b) => Math.max(0, Math.min(1, (i - a) / (b - a)));
const factories = { pinocchio: ctx => createPinocchio(ctx, { x: 0, z: 0, yaw: 0 }), geppetto: ctx => createGeppetto(ctx, { x: 0, z: 0, yaw: 0 }) };

for (const [name, make] of Object.entries(factories)) test(`${name} walks a path with travel: reaches the end, faces the way, stays calm, and a reset puts him back`, () => {
  const figure = make(world());
  figure.update(1 / 60);
  const path = createPathMover([[0, 0, 0], [0, 0, 3], [3, 0, 3]]);
  const frames = 240;
  const step = maxJointStep(figure, frames, i => {
    const u = Math.min(1, i / 180), { position, yaw } = path.progress(u);
    const extra = name === 'pinocchio' ? { skip: ramp(i, 60, 80) * (1 - ramp(i, 160, 180)), wave: ramp(i, 190, 220) } : { wish: ramp(i, 190, 225) };
    Object.assign(figure.travel, { weight: 1, x: position[0], z: position[2], yaw, walk: ramp(i, 0, 24) * (1 - ramp(i, 150, 180)), ...extra });
  });
  assert.ok(step < .13, `joints move less than 0.13 rad a frame (${step.toFixed(3)})`);
  assert.ok(Math.hypot(figure.root.position.x - 3, figure.root.position.z - 3) < .05, 'ends at the end of the path');
  assert.ok(Math.cos(figure.root.rotation.y - Math.PI / 2) > .95, 'faces along the last leg');
  const hit = new THREE.Vector3();
  figure.hit.getWorldPosition(hit);
  assert.ok(Math.hypot(hit.x - 3, hit.z - 3) < .3, 'the hit area goes with him');
  figure.reset();
  figure.update(1 / 60);
  assert.ok(Math.hypot(figure.root.position.x, figure.root.position.z) < 1e-6, 'a reset puts him back on his own spot');
  assert.equal(figure.root.rotation.y, 0);
});

test('without travel a scene can still place them itself (the travel weight only acts when set)', () => {
  const pinocchio = factories.pinocchio(world());
  pinocchio.root.position.set(2, 0, 1);
  for (let i = 0; i < 10; i++) pinocchio.update(1 / 60);
  assert.deepEqual(pinocchio.root.position.toArray(), [2, 0, 1]);
});

test('Geppetto puts his carving down calmly when the story takes him, and carries or waves without jumps', () => {
  const geppetto = factories.geppetto(world());
  geppetto.update(1 / 60);
  const step = maxJointStep(geppetto, 300, i => {
    Object.assign(geppetto.travel, { weight: i > 10 ? 1 : 0, carry: ramp(i, 40, 70) * (1 - ramp(i, 120, 150)), wipe: ramp(i, 150, 180) * (1 - ramp(i, 210, 240)), wave: ramp(i, 240, 270) });
  });
  assert.ok(step < .13, `joints move less than 0.13 rad a frame (${step.toFixed(3)})`);
});

test('the puppet can be set down in a heap or up on his feet by the story', () => {
  const pinocchio = createPinocchio(world(), { alive: false });
  pinocchio.setSlumped(true, true);
  pinocchio.update(1 / 60);
  assert.equal(pinocchio.slumped, true);
  const step = maxJointStep(pinocchio, 90, i => { if (i === 5) pinocchio.setSlumped(false); });
  assert.equal(pinocchio.slumped, false);
  assert.ok(step < .13, `standing up is calm (${step.toFixed(3)})`);
  assert.ok(Math.abs(pinocchio.character.root.rotation.z) < .01, 'upright again');
});
