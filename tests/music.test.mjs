// The music page (music/): the picture follows from the song's second alone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { runtimeAssets } from '../scripts/sw-assets.mjs';
import { createFilm } from '../music/kimci/film.js';
import { SHOTS, cameraAt, shotAt } from '../music/kimci/shots.js';
import { HOPS, poseAt, running } from '../music/kimci/dance.js';
import { strand } from '../music/mold.js';
import { BEAT, CHORUS, CHORUS_2, CLAPS, CLIP, LINES, SONG, beat, lineAt } from '../music/kimci/song.js';
import { createPlayer, createSmoothClock } from '../music/player.js';
import { groundAt } from '../music/kimci/world.js';

const film = createFilm(), SHAPES = [16 / 9, 9 / 19.5];
const show = (t, aspect = 16 / 9, options) => { film.show(t, aspect, options); film.scene.updateMatrixWorld(true); film.camera.updateMatrixWorld(true); };
const named = name => film.scene.getObjectByName(name);
const seconds = step => Array.from({ length: Math.floor((CLIP.to - CLIP.from) / step) }, (_, i) => CLIP.from + i * step);

test('the cues lie on the measured beat grid', () => {
  assert.equal(CHORUS_2 - CHORUS, 48);
  assert.ok(CLIP.from >= 0 && CLIP.to <= SONG.duration);
  assert.equal(lineAt(beat(18) - .01), '(Yuk, yuk!)');
  assert.equal(lineAt(beat(27)), 'Lompat kiri, lompat kanan.');
  assert.ok(CLIP.to - CLIP.from > 57, 'the whole song');
  assert.ok(SHOTS.length > 12 && new Set(SHOTS.map(shot => shot.spot)).size > 5, 'seen from many sides');
  SHOTS.forEach((shot, i) => assert.ok(shot.end - shot.at > 1.2 && (!i || shot.spot !== SHOTS[i - 1].spot), shot.name));
  LINES.forEach((line, i) => assert.ok(!i || line.at - LINES[i - 1].at > .7, line.text));
});

test('a second always looks the same, whatever was shown before', () => {
  const print = () => {
    const out = [];
    const walk = node => {
      out.push(node.visible);
      if (!node.visible) return;
      out.push(...node.matrixWorld.elements);
      if (node.isInstancedMesh) out.push(...node.instanceMatrix.array.subarray(0, node.count * 16));
      if (node.isPoints || /ear$|long hair/.test(node.name)) for (const { array } of Object.values(node.geometry.attributes)) out.push(...array);
      node.children.forEach(walk);
    };
    walk(film.scene);
    return [...out, ...film.camera.matrixWorld.elements];
  };
  for (const n of [3, 27.6, 36.7, 40.3, 47, 58, 84, 100]) {
    show(beat(n)); const first = print();
    for (const other of [39, 36.2, 44, 104]) show(beat(other));
    show(beat(n)); const again = print();
    assert.equal(first.length, again.length);
    assert.equal(first.findIndex((v, i) => v !== again[i]), -1, `beat ${n}`);
  }
});

test('she jumps to the viewer’s left, then right, at the speed of a real jump', () => {
  const screen = t => { show(t); return named('Kimci').getWorldPosition(new THREE.Vector3()).project(film.camera).x; };
  for (const later of [0, 48]) {
    const middle = screen(beat(later + 26));
    assert.ok(screen(beat(later + 28.2)) < middle - .1);
    assert.ok(screen(beat(later + 30.2)) > middle + .1);
  }
  for (const { a, b, high } of HOPS) assert.ok(b - a < .6 && high > .1, 'no floating');
});

test('feet stand on the ground between jumps and never slide', () => {
  const sole = new THREE.Box3(), here = new THREE.Vector3();
  let at = {}, shot = null;
  for (const t of seconds(1 / 30)) {
    show(t);
    const { air, hidden, yaw } = poseAt(t), turning = Math.abs(poseAt(t + .04).yaw - yaw) > 1e-4 || Math.abs(yaw - poseAt(t - .04).yaw) > 1e-4;
    if (shotAt(t) !== shot || hidden) { at = {}; shot = shotAt(t); }
    if (hidden) continue;
    const low = [];
    for (const name of ['left shoe', 'right shoe']) {
      sole.setFromObject(named(name), true);
      low.push(sole.min.y);
      assert.ok(sole.min.y > -.03, `${name} under the ground at ${t.toFixed(2)}: ${sole.min.y.toFixed(3)}`);
      if (air || turning || running(t)) { delete at[name]; continue; }
      assert.ok(Math.abs(sole.min.y) < .012, `${name} at ${t.toFixed(2)}: ${sole.min.y.toFixed(3)}`);
      named(name).getWorldPosition(here);
      if (at[name]) assert.ok(Math.hypot(here.x - at[name].x, here.z - at[name].z) < .004, `${name} slides at ${t.toFixed(2)}`);
      at[name] = here.clone();
    }
    if (!air) assert.ok(Math.min(...low) < .1, `floats at ${t.toFixed(2)}: ${Math.min(...low).toFixed(3)}`);
  }
});

test('no part of her jumps from one frame to the next, and nothing is NaN', () => {
  const names = ['left palm', 'right palm', 'left sleeve', 'right sleeve', 'left cuff', 'right cuff', 'face', 'left shin', 'right shin', 'skirt'];
  for (const calm of [false, true]) {
    let before = null, shot = null;
    for (const t of seconds(1 / 60)) {
      show(t, 16 / 9, { calm });
      if (shotAt(t) !== shot) { before = null; shot = shotAt(t); } // a cut
      const now = names.map(name => named(name).matrixWorld.clone());
      if (before) now.forEach((m, i) => {
        const moved = Math.max(...m.elements.map((v, k) => Math.abs(v - before[i].elements[k])));
        assert.ok(moved < (/palm|cuff|sleeve/.test(names[i]) ? .55 : shot.name === 'spin' ? .3 : .2), // arms swing as fast as in a real jump
          `${names[i]} at ${t.toFixed(2)}: ${moved.toFixed(3)}`); // also fails for NaN
      });
      before = now;
    }
  }
});

test('all of her stays on screen through the dance, upright phones too, and the camera is slow', () => {
  const point = new THREE.Vector3();
  for (const aspect of SHAPES) {
    let last = null, shot = null;
    for (const t of seconds(.1)) {
      show(t, aspect);
      if (shotAt(t) !== shot) { last = null; shot = shotAt(t); }
      const eye = film.camera.position.clone();
      assert.ok(eye.y > groundAt(eye.x, eye.z) + .5);
      if (last) assert.ok(eye.distanceTo(last) < .1, `camera ${(eye.distanceTo(last) * 10).toFixed(2)} a second at ${t.toFixed(2)}`);
      last = eye;
      if (poseAt(t).hidden) continue;
      for (const name of ['left ear', 'right ear', 'left palm', 'right palm', ...(/chorus|jumps|run|spin/.test(shot.name) ? ['left shoe', 'right shoe'] : [])]) {
        const { position } = named(name).geometry.attributes;
        for (let i = 0; i < position.count; i += 5) {
          point.fromBufferAttribute(position, i).applyMatrix4(named(name).matrixWorld).project(film.camera);
          assert.ok(Math.abs(point.x) < 1 && Math.abs(point.y) < 1, `${name} at ${t.toFixed(2)}, aspect ${aspect.toFixed(2)}: ${point.x.toFixed(2)}, ${point.y.toFixed(2)}`);
        }
      }
    }
    assert.deepEqual(cameraAt(beat(18), aspect, { calm: true }), cameraAt(beat(25), aspect, { calm: true }));
  }
});

test('her face, ears, counting fingers and heart are in plain sight', () => {
  const ray = new THREE.Raycaster(), target = new THREE.Vector3(), all = [];
  film.scene.traverse(node => { if (node.isMesh && !/sunbeam|petals|small hearts|butterfl/.test(node.name)) all.push(node); });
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
    for (const t of [5.8, 9.5, 15.5, 18.5, 22.5, 28.3, 31, 35.2, 38.6, 51.5, 52.8, 56.6, 61, 62, 68, 76.2, 83, 87.5, 92, 97, 101].map(beat)) {
      assert.ok(seen('left eye', t, aspect) > .25 && seen('right eye', t, aspect) > .25, `eyes at ${t.toFixed(2)}`);
      assert.ok(seen('left ear', t, aspect) > .3 && seen('right ear', t, aspect) > .3, `ears at ${t.toFixed(2)}`);
    }
    for (const t of [38.5, 41, 86.5, 89].map(beat)) assert.ok(seen('heart', t, aspect) > .3, `heart at ${t.toFixed(2)}`);
  }
  for (const aspect of SHAPES) assert.ok(seen('left ear', beat(2.2), aspect) > .1 && seen('right ear', beat(2.2), aspect) > .1, 'her ears come up first');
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

test('her hands meet on every clap of the song', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), apart = t => { show(t); return named('left palm').getWorldPosition(a).distanceTo(named('right palm').getWorldPosition(b)); };
  for (const n of CLAPS) assert.ok(apart(beat(n)) < .16 && apart(beat(n + .25)) > apart(beat(n)) + .08, `clap ${n}: ${apart(beat(n)).toFixed(2)}, ${apart(beat(n + .25)).toFixed(2)}`);
});

test('animals, fairies and butterflies live in the clearing and stand on its ground', () => {
  const box = new THREE.Box3(), at = new THREE.Vector3();
  show(beat(20));
  for (const kind of ['squirrel', 'hedgehog', 'mouse', 'frog', 'snail', 'robin', 'fawn']) {
    const node = film.scene.children.find(child => child.name.startsWith(`${kind} `));
    box.setFromObject(node, true);
    assert.ok(Math.abs(box.min.y - groundAt(node.position.x, node.position.z)) < .12, `${node.name}: ${box.min.y.toFixed(2)}`);
  }
  for (const shot of SHOTS) {
    show((shot.at + shot.end) / 2, 9 / 19.5);
    const near = [1, 2, 3].filter(i => { named(`fairy ${i}`).getWorldPosition(at).project(film.camera); return Math.abs(at.x) < 1 && Math.abs(at.y) < 1 && at.z < 1; });
    assert.ok(near.length, `no fairy in "${shot.name}"`);
  }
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
  assert.ok(meshes < 120 && triangles < 320000, `${meshes} meshes, ${Math.round(triangles)} triangles`);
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
