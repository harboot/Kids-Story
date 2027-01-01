// The music page (music/): the picture follows from the song's second alone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { runtimeAssets } from '../scripts/sw-assets.mjs';
import { createFilm } from '../music/kimci/film.js';
import { cameraAt } from '../music/kimci/camera.js';
import { HOPS, poseAt } from '../music/kimci/dance.js';
import { strand } from '../music/mold.js';
import { BEAT, CHORUS, CHORUS_END, CHORUS_REPEAT, CLIP, LINES, SONG, beat, lineAt } from '../music/kimci/song.js';
import { createPlayer, createSmoothClock } from '../music/player.js';
import { groundAt } from '../music/kimci/world.js';

const film = createFilm(), SHAPES = [16 / 9, 9 / 19.5];
const show = (t, aspect = 16 / 9, options) => { film.show(t, aspect, options); film.scene.updateMatrixWorld(true); film.camera.updateMatrixWorld(true); };
const named = name => film.scene.getObjectByName(name);
const seconds = step => Array.from({ length: Math.floor((CLIP.to - CLIP.from) / step) }, (_, i) => CLIP.from + i * step);

test('the cues lie on the measured beat grid', () => {
  assert.ok(Math.abs(CHORUS_END - CHORUS - 24 * BEAT) < 1e-9 && Math.abs(CHORUS_REPEAT - 48 * BEAT) < 1e-9);
  assert.ok(CLIP.from >= 0 && CLIP.to <= SONG.duration);
  assert.equal(lineAt(beat(18) - .01), '');
  assert.equal(lineAt(beat(27)), 'Lompat kiri, lompat kanan.');
  LINES.forEach((line, i) => assert.ok(!i || line.at - LINES[i - 1].at > 1, line.text));
});

test('a second always looks the same, whatever was shown before', () => {
  const print = () => {
    const out = [];
    film.scene.traverse(node => {
      out.push(node.visible, ...node.matrixWorld.elements);
      if (node.isInstancedMesh) out.push(...node.instanceMatrix.array);
      if (/ear$|long hair/.test(node.name)) out.push(...node.geometry.attributes.position.array);
    });
    return [...out, ...film.camera.matrixWorld.elements];
  };
  // Hidden petals keep their old places, so compare times at which they show, and once without.
  for (const t of [beat(27.6), beat(36.7), beat(40.3)]) {
    show(t); const first = print();
    for (const other of [beat(39), beat(36.2), beat(18.3)]) show(other);
    show(t); const again = print();
    petalsAside(t, first, again);
  }
});
function petalsAside(t, first, again) {
  const different = first.reduce((n, v, i) => n + (v !== again[i]), 0);
  const hidden = named('petals').visible ? 0 : named('petals').instanceMatrix.array.length;
  assert.ok(different <= hidden, `${t}: ${different} values differ`);
}

test('she jumps to the viewer’s left, then right, at the speed of a real jump', () => {
  const screen = t => { show(t); return named('Kimci').getWorldPosition(new THREE.Vector3()).project(film.camera).x; };
  const middle = screen(beat(26));
  assert.ok(screen(beat(28.2)) < middle - .1);
  assert.ok(screen(beat(30.2)) > middle + .1);
  for (const { a, b, high } of HOPS) assert.ok(b - a < .6 && high > .15, 'no floating');
});

test('feet stand on the ground between jumps and never slide', () => {
  const sole = new THREE.Box3(), at = {};
  for (const t of seconds(1 / 30)) {
    show(t);
    const { air } = poseAt(t);
    for (const name of ['left shoe', 'right shoe']) {
      sole.setFromObject(named(name), true);
      if (!air) {
        assert.ok(Math.abs(sole.min.y) < .012, `${name} at ${t.toFixed(2)}: ${sole.min.y.toFixed(3)}`);
        if (at[name] !== undefined) assert.ok(Math.abs(sole.min.x - at[name]) < .002, `${name} slides at ${t.toFixed(2)}`);
        at[name] = sole.min.x;
      } else { assert.ok(sole.min.y > -.02, `${name} under the ground at ${t.toFixed(2)}`); delete at[name]; }
    }
  }
});

test('no part of her jumps from one frame to the next, and nothing is NaN', () => {
  const names = ['left palm', 'right palm', 'left sleeve', 'right sleeve', 'left cuff', 'right cuff', 'face', 'left shin', 'right shin', 'skirt'];
  for (const calm of [false, true]) {
    let before = null;
    for (const t of seconds(1 / 60)) {
      show(t, 16 / 9, { calm });
      const now = names.map(name => named(name).matrixWorld.clone());
      if (before) now.forEach((m, i) => {
        const moved = Math.max(...m.elements.map((v, k) => Math.abs(v - before[i].elements[k])));
        assert.ok(moved < (/palm|cuff|sleeve/.test(names[i]) ? .5 : .2), // arms swing as fast as in a real jump
          `${names[i]} at ${t.toFixed(2)}: ${moved.toFixed(3)}`); // also fails for NaN
      });
      before = now;
    }
  }
});

test('all of her stays on screen through the dance, upright phones too, and the camera is slow', () => {
  const point = new THREE.Vector3();
  for (const aspect of SHAPES) {
    let last = null;
    for (const t of seconds(.1)) {
      show(t, aspect);
      const eye = film.camera.position.clone();
      assert.ok(eye.y > groundAt(eye.x, eye.z) + .5);
      if (last) assert.ok(eye.distanceTo(last) < .1, `camera ${(eye.distanceTo(last) * 10).toFixed(2)} a second at ${t.toFixed(2)}`);
      last = eye;
      for (const name of ['left ear', 'right ear', 'left palm', 'right palm', 'skirt', ...(t < beat(37) ? ['left shoe', 'right shoe'] : [])]) {
        const { position } = named(name).geometry.attributes;
        for (let i = 0; i < position.count; i += 5) {
          point.fromBufferAttribute(position, i).applyMatrix4(named(name).matrixWorld).project(film.camera);
          assert.ok(Math.abs(point.x) < 1 && Math.abs(point.y) < 1, `${name} at ${t.toFixed(2)}, aspect ${aspect.toFixed(2)}: ${point.x.toFixed(2)}, ${point.y.toFixed(2)}`);
        }
      }
    }
    const still = cameraAt(beat(18), aspect, { calm: true });
    assert.deepEqual(still, cameraAt(beat(40), aspect, { calm: true }));
  }
});

test('her face, ears, counting fingers and heart are in plain sight', () => {
  const ray = new THREE.Raycaster(), target = new THREE.Vector3(), all = [];
  film.scene.traverse(node => { if (node.isMesh && !/sunbeam|pollen|petals/.test(node.name)) all.push(node); });
  const seen = (name, t, aspect) => {
    show(t, aspect);
    for (const node of all) { node.geometry.computeBoundingSphere(); if (node.isInstancedMesh) node.computeBoundingSphere(); }
    const node = named(name), { position } = node.geometry.attributes, step = Math.max(1, Math.floor(position.count / 60));
    let hits = 0, tried = 0;
    for (let i = 0; i < position.count; i += step) {
      target.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld);
      ray.set(film.camera.position, target.sub(film.camera.position).normalize());
      tried++;
      if (ray.intersectObjects(all.filter(n => n.visible && (!n.parent || n.parent.visible)), false)[0]?.object === node) hits++;
    }
    return hits / tried;
  };
  for (const aspect of SHAPES) {
    for (const t of [beat(18.5), beat(22.5), beat(27.5), beat(31.9), beat(35.2), beat(38.6)]) {
      assert.ok(seen('left eye', t, aspect) > .25 && seen('right eye', t, aspect) > .25, `eyes at ${t.toFixed(2)}`);
      assert.ok(seen('left ear', t, aspect) > .3 && seen('right ear', t, aspect) > .3, `ears at ${t.toFixed(2)}`);
    }
    for (const t of [beat(38.5), beat(41)]) assert.ok(seen('heart', t, aspect) > .3, `heart at ${t.toFixed(2)}`);
  }
  // One, two, three: as many fingertips above the palm as she counts.
  const fingers = t => {
    show(t);
    const palm = new THREE.Box3().setFromObject(named('right palm'), true);
    let up = 0;
    film.scene.traverse(node => { if (node.name === 'right finger' && new THREE.Box3().setFromObject(node, true).max.y > palm.max.y + .05) up++; });
    return up;
  };
  assert.deepEqual([beat(33.3), beat(34.3), beat(35.05)].map(fingers), [1, 2, 3]);
});

test('closed strands face outwards', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const wide of [[1, 0, 0], [0, 0, 1], [-.6, 0, .8]]) {
    const { index, attributes: { position } } = strand([[0, 0, 0], [.1, .5, .1], [0, 1, 0]], () => .1, () => .05, wide);
    let volume = 0;
    for (let i = 0; i < index.count; i += 3) {
      [a, b, c].forEach((v, k) => v.fromBufferAttribute(position, index.getX(i + k)));
      volume += a.dot(b.cross(c));
    }
    assert.ok(volume > 0);
  }
});

test('the film is light enough for a phone', () => {
  let meshes = 0, triangles = 0;
  film.scene.traverse(node => { if (node.isMesh) { meshes++; triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3 * (node.isInstancedMesh ? node.count : 1); } });
  assert.ok(meshes < 120 && triangles < 200000, `${meshes} meshes, ${Math.round(triangles)} triangles`);
});

test('the page’s clock runs evenly between the steps of the sound and follows a leap', () => {
  const clock = createSmoothClock();
  let last = clock.set(10);
  for (let i = 1; i < 300; i++) {
    const real = 10 + i / 60, now = clock.follow(10 + Math.floor((real - 10) / .0213) * .0213, 1 / 60);
    assert.ok(now >= last && Math.abs(now - real) < .03, `${now} for ${real}`);
    assert.ok(now - last < .03, 'even steps');
    last = now;
  }
  assert.equal(clock.follow(30, 1 / 60), 30);
});

test('play, pause, seek and replay keep the picture at the second that is heard', async () => {
  const played = [];
  const param = { setValueAtTime() {}, linearRampToValueAtTime() {} };
  const context = { state: 'suspended', currentTime: 5, outputLatency: .1, destination: {},
    resume: async () => { context.state = 'running'; }, decodeAudioData: async () => ({}),
    createGain: () => ({ gain: param, connect: node => node }),
    createBufferSource: () => ({ connect: node => node, disconnect() {}, start: (when, from) => played.push({ when, from }), stop() { played.at(-1).stopped = true; } }) };
  const player = createPlayer({ clip: { from: 9, to: 22 }, createContext: () => context });
  const run = s => { let time; for (let i = 0; i < s * 60; i++) { context.currentTime += 1 / 60; time = player.time(1 / 60); } return time; };
  await player.play();
  assert.equal(player.state, 'loading', 'nothing plays before the song is there');
  player.ready(new ArrayBuffer(8));
  assert.equal(played.length, 0, 'nothing plays by itself');
  await player.play();
  assert.equal(played[0].from, 9);
  const two = run(2);
  assert.ok(Math.abs(two - (9 + 2 - .14)) < .03, `the delay of the speaker counts: ${two}`);
  player.pause();
  const held = player.time(1);
  run(1);
  assert.equal(player.time(1), held);
  await player.play();
  assert.ok(Math.abs(played.at(-1).from - held) < 1e-9, 'goes on where it stopped');
  await player.seek(15);
  assert.equal(player.state, 'playing');
  assert.equal(played.at(-1).from, 15);
  assert.ok(played.slice(0, -1).every(p => p.stopped), 'only one song sounds');
  context.state = 'interrupted';
  const call = player.time(1 / 60);
  assert.equal(player.time(5), call, 'a phone call holds the picture');
  context.state = 'running';
  run(9);
  assert.equal(player.state, 'ended');
  assert.equal(player.time(0), 22);
  await player.play();
  assert.equal(played.at(-1).from, 9, 'play after the end starts again');
  player.pause();
  await player.seek(99);
  assert.equal(player.state, 'paused');
  assert.equal(player.time(0), 22);
});

test('no song is published or kept offline', () => {
  assert.ok(!runtimeAssets().some(path => /\.(mp3|m4a|ogg|wav)$|music\/songs\//.test(path)));
});
