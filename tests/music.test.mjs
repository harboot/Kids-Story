// The music page (music/): the picture follows from the song's second alone.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { runtimeAssets } from '../scripts/sw-assets.mjs';
import { createFilm } from '../music/kimci/film.js';
import { SHOTS, cameraAt, shotAt } from '../music/kimci/shots.js';
import { AIR, HOPS, floatAt, poseAt, running } from '../music/kimci/dance.js';
import { strand } from '../music/mold.js';
import { BEAT, CHORUS, CHORUS_2, CLAPS, CLIP, FILM, LINES, SONG, beat, beatAt, lineAt } from '../music/kimci/song.js';
import { createSounds } from '../music/kimci/sounds.js';
import { createPlayer, createSmoothClock } from '../music/player.js';
import { createScreen } from '../music/screen.js';
import { groundAt } from '../music/kimci/world.js';

const film = createFilm(), SHAPES = [16 / 9, 9 / 19.5];
const show = (t, aspect = 16 / 9, options) => { film.show(t, aspect, options); film.scene.updateMatrixWorld(true); film.camera.updateMatrixWorld(true); };
const named = name => film.scene.getObjectByName(name);
const seconds = step => Array.from({ length: Math.floor((FILM.to - FILM.from) / step) }, (_, i) => FILM.from + i * step);

test('the cues lie on the measured beat grid', () => {
  assert.equal(CHORUS_2 - CHORUS, 48);
  assert.ok(CLIP.from >= 0 && CLIP.to <= SONG.duration);
  assert.equal(lineAt(beat(18) - .01), '(Yuk, yuk!)');
  assert.equal(lineAt(beat(27)), 'Lompat kiri, lompat kanan.');
  assert.ok(CLIP.to - CLIP.from > 57, 'the whole song');
  assert.ok(SHOTS.length > 12 && new Set(SHOTS.map(shot => shot.spot)).size > 5, 'seen from many sides');
  SHOTS.forEach((shot, i) => assert.ok(shot.end - shot.at > 1.2 && (!i || shot.flows === (shot.spot === SHOTS[i - 1].spot)), shot.name));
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
  for (const n of [-16, -6, 112, 124, 3, 27.6, 36.7, 40.3, 47, 58, 84, 100]) {
    show(beat(n)); const first = print();
    for (const other of [39, 36.2, 44, -12, 104, 120]) show(beat(other));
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
    const up = floatAt(t) > 0 || poseAt(t - .04).hidden || poseAt(t + .04).hidden;
    if (shotAt(t) !== shot || hidden || up) { at = {}; shot = shotAt(t); }
    if (hidden || up) continue;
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
      if (shotAt(t) !== shot) { if (!shotAt(t).flows) before = null; shot = shotAt(t); } // a cut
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
      if (shotAt(t) !== shot) { if (!shotAt(t).flows) last = null; shot = shotAt(t); }
      const eye = film.camera.position.clone();
      assert.ok(eye.y > groundAt(eye.x, eye.z) + .5);
      if (last) assert.ok(eye.distanceTo(last) < (t < 0 || t > CLIP.to ? .13 : .1), `camera ${(eye.distanceTo(last) * 10).toFixed(2)} a second at ${t.toFixed(2)}`);
      last = eye;
      if (poseAt(t).hidden || (t > AIR.cut - .01 && t < AIR.cut + 1.2)) continue; // she comes into that picture from above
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

test('her face, ears and heart are in plain sight', () => {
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
    for (const t of [5.8, 9.5, 15.5, 18.5, 22.5, 28.3, 31, 34, 38.6, 51.5, 52.8, 56.6, 61, 62, 68, 76.2, 83, 87.5, 92, 97, 101, beatAt(-8.3), beatAt(-3.4), beatAt(-1.5), beatAt(59.4), beatAt(63.3)].map(beat)) {
      assert.ok(seen('left eye', t, aspect) > .25 && seen('right eye', t, aspect) > .25, `eyes at ${t.toFixed(2)}`);
      const ears = floatAt(t) ? .08 : .3; // the flower hangs over their tips
      assert.ok(seen('left ear', t, aspect) > ears && seen('right ear', t, aspect) > ears, `ears at ${t.toFixed(2)}`);
    }
    for (const t of [38.5, 41, 86.5, 89].map(beat)) assert.ok(seen('heart', t, aspect) > .3, `heart at ${t.toFixed(2)}`);
  }
  for (const aspect of SHAPES) assert.ok(seen('left ear', beat(2.2), aspect) > .1 && seen('right ear', beat(2.2), aspect) > .1, 'her ears come up first');
});

test('before the song she floats down under a flower and hides in the leaves; after it she floats away', () => {
  const y = t => { show(t); return named('Kimci').position.y; };
  for (const [a, b, way] of [[FILM.from, AIR.cut - .05, -1], [AIR.cut, AIR.land, -1], [AIR.off + .1, AIR.sky - .05, 1], [AIR.sky, FILM.to, 1]])
    for (let t = a + .2; t < b; t += .2) assert.ok((y(t) - y(t - .2)) * way >= 0, `height at ${t.toFixed(2)}`);
  assert.ok(poseAt(-.1).hidden && poseAt(.1).hidden && !poseAt(AIR.land).hidden);
  show(-4); assert.ok(named('parasol').visible);
  show(beat(30)); assert.ok(!named('parasol').visible);
  // The stem is in her hand and the flower above her ears.
  for (const t of [-8, -3, 61, 65]) {
    show(t);
    const hand = named('left palm').getWorldPosition(new THREE.Vector3()), flower = new THREE.Box3().setFromObject(named('parasol'), true), ear = new THREE.Box3().setFromObject(named('left ear'), true);
    assert.ok(named('parasol').getWorldPosition(new THREE.Vector3()).distanceTo(hand) < .02);
    assert.ok(flower.max.y > ear.max.y && flower.max.x - flower.min.x > 1.8, `flower at ${t}`);
  }
  assert.equal(lineAt(-5) + lineAt(CLIP.to + 1), '', 'no words without the song');
  for (const n of [33, 34, 35]) assert.ok(poseAt(beat(n + .06)).mouth < .05 && !('fingers' in poseAt(beat(n))), 'the count is the backing singer’s');
});

test('every cut has a transition and the film opens and closes softly', () => {
  for (const shot of SHOTS.slice(1)) {
    const { cut } = film.passage(shot.at + .01, 1);
    assert.equal(!!cut, !shot.flows, shot.name);
    if (cut) assert.ok(cut.part < .01 && cut.from.end === shot.at, 'the old shot is still whole at the cut');
    assert.equal(film.passage(shot.end - .05, 1).cut, null, 'over before the next one');
  }
  assert.equal(film.passage(FILM.from, 1).veil, 1);
  assert.ok(film.passage(-5, 1).veil === 0 && film.passage(30, 1).heart > 8 && film.passage(FILM.to, .46).heart < .25);
  const drawn = [], renderer = { autoClear: true, getDrawingBufferSize: v => v.set(90, 160), copyFramebufferToTexture: to => drawn.push(`copy ${to.image.width}`), render: scene => drawn.push(scene === film.scene ? 'film' : 'cover') };
  const screen = createScreen(renderer), at = SHOTS[4].at;
  for (const t of [at - .02, at + .01, at + 1]) screen.draw(film, t, .5);
  assert.deepEqual(drawn, ['film', 'film', 'copy 90', 'film', 'cover', 'film']);
  assert.equal(renderer.autoClear, true);
});

test('a shot that fades out goes on without a jump or a stop', () => {
  const names = ['left palm', 'right palm', 'face', 'skirt', 'left shin'];
  for (const [i, shot] of SHOTS.entries()) {
    if (i === SHOTS.length - 1 || SHOTS[i + 1].flows) continue;
    let before = null, eye = null;
    for (let t = shot.end - .1; t < shot.end + .5; t += 1 / 60) {
      show(t, .46, { shot });
      const now = names.map(name => named(name).getWorldPosition(new THREE.Vector3())), view = film.camera.position.clone();
      if (before) {
        now.forEach((p, k) => assert.ok(p.distanceTo(before[k]) < .17, `${shot.name}: ${names[k]} at ${t.toFixed(2)}: ${p.distanceTo(before[k]).toFixed(2)}`));
        assert.ok(view.distanceTo(eye) > 1e-5 && view.distanceTo(eye) < .03, `${shot.name}: camera ${view.distanceTo(eye).toFixed(4)}`);
      }
      before = now; eye = view;
    }
  }
});

test('code makes the sounds of the opening and the ending, and none under the song', () => {
  const sounds = createSounds();
  assert.deepEqual(sounds.map(({ from, rate, samples }) => [from, Math.round((from + samples.length / rate) * 100) / 100]), [[FILM.from, 0], [CLIP.to, FILM.to]]);
  for (const { from, rate, samples } of sounds) {
    const loud = (a, b) => { const part = samples.subarray((a - from) * rate, (b - from) * rate); return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length); };
    assert.ok(samples.every(v => Math.abs(v) <= .73) && Math.abs(samples[0]) < .01 && Math.abs(samples.at(-1)) < .01, 'no click and no NaN');
    for (const [a, b] of from < 0 ? [[-9, -7], [-5, -2], [AIR.land, AIR.land + .15], [AIR.hide, AIR.hide + .6]] : [[AIR.bloom, 59], [AIR.off, 60.5], [61, 65], [66.7, 67.5]]) assert.ok(loud(a, b) > .012, `silent at ${a}: ${loud(a, b).toFixed(4)}`);
  }
  assert.deepEqual(createSounds()[0].samples.slice(5000, 5100), sounds[0].samples.slice(5000, 5100));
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

test('the sounds and the song follow each other on the film’s time', async () => {
  const played = [], param = { setValueAtTime() {}, linearRampToValueAtTime() {} };
  const context = { state: 'running', currentTime: 2, destination: {}, decodeAudioData: async () => ({}), createGain: () => ({ gain: param, connect: node => node }),
    createBuffer: (_, count) => ({ getChannelData: () => new Float32Array(count) }),
    createBufferSource: () => ({ connect: node => node, disconnect() {}, stop() {}, start: (when, from, long) => played.push({ when, from, long }) }) };
  const player = createPlayer({ clip: FILM, song: CLIP, effects: createSounds, createContext: () => context });
  player.ready(new ArrayBuffer(8));
  await player.play();
  assert.ok(Math.abs(played[0].when - (2.04 - FILM.from)) < 1e-9 && played[0].from === 0 && played[0].long === CLIP.to);
  assert.deepEqual(played.slice(1).map(({ when, from }) => [(when - 2.04 + FILM.from).toFixed(3), from]), [[FILM.from.toFixed(3), 0], [CLIP.to.toFixed(3), 0]]);
  for (let i = 0; i < 300; i++) { context.currentTime += 1 / 60; player.time(1 / 60); }
  assert.ok(Math.abs(player.time(0) - (FILM.from + 5 - .04)) < .03);
  await player.seek(60);
  assert.equal(played.length, 4, 'after the song only the ending sounds');
  assert.ok(Math.abs(played[3].from - (60 - CLIP.to)) < 1e-9);
  for (let i = 0; i < 600; i++) { context.currentTime += 1 / 60; player.time(1 / 60); }
  assert.deepEqual([player.state, player.time(0)], ['ended', FILM.to]);
});

test('only the song the user approved is in the repository, and songs are not kept offline', () => {
  assert.deepEqual(readdirSync(new URL('../music/songs/', import.meta.url)), ['kimci-ceria.mp3']);
  assert.ok(!runtimeAssets().some(path => /\.(mp3|m4a|ogg|wav)$|music\/songs\//.test(path)));
});
