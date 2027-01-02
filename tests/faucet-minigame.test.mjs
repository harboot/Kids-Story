import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createFaucetGame, ROUND_SECONDS, STARS } from '../minigames/faucet/game.js';
import { buildFaucetScene } from '../minigames/faucet/scene.js';
import { GROUND, WALL } from '../minigames/faucet/room.js';
import { applyPose, createCinema as createPlayer, createPush, FOV } from '../minigames/shared/cinema.js';
import { demoAt, DEMO, FILMS, handAt, poses, TAP_PUSH, TAPS } from '../minigames/faucet/cinema.js';
import { SOUND_RATE } from '../minigames/shared/synth.js';
import { BATH_TIME, renderRoom, SOUNDS } from '../minigames/faucet/sounds.js';
import { createFaucetAudio, waterMix } from '../minigames/faucet/audio.js';
import { scoreNotes, scoreSeconds } from '../core/score.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';

const SCREENS = { landscape: 844 / 390, desktop: 16 / 9, tablet: 3 / 4, portrait: 390 / 844 };
const createCinema = (camera, more) => createPlayer(camera, { films: FILMS, poses, ...more });
const world = buildFaucetScene(THREE);
const camera = new THREE.PerspectiveCamera(FOV, 1, .5, 220);
const look = (aspect, name) => { camera.aspect = aspect; camera.updateProjectionMatrix(); applyPose(camera, poses(aspect)[name]); };
const ndc = (x, y, z) => new THREE.Vector3(x, y, z).project(camera);
const view = { water: .5, levels: [3, 3, 3, 3] };

test('the whole sink is in view and every faucet can be reached on every screen', () => {
  world.reset(); world.update(view, .1, 0); world.scene.updateMatrixWorld(true);
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    look(aspect, 'play');
    for (const side of [-1, 1]) assert.ok(Math.abs(ndc(side * 5.1, 1.9, 2.5).x) < 1, `${screen}: rim`);
    assert.ok(ndc(0, 3.84, -1.2).y < .7, `${screen}: pipes stay under the readouts ${ndc(0, 3.84, -1.2).y}`);
    assert.ok(ndc(0, 1.9, 2.5).y > -.75, `${screen}: front rim stays above the tip`);
    for (const { knob, x } of world.faucets) {
      // Only its own spout may cover a knob: no friend stands in front of it.
      let seen = 0;
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2, at = new THREE.Vector3(x + .5 * Math.cos(a), 2.6, -1.48 + .5 * Math.sin(a));
        const ray = new THREE.Raycaster(camera.position, at.clone().sub(camera.position).normalize());
        const hit = ray.intersectObjects(world.scene.children, true).find(h => h.object.visible && !h.object.material.transparent);
        if (hit.object.parent === knob) seen++;
        else assert.ok(Math.hypot(hit.point.x - x, hit.point.z + .38) < .3 || hit.point.z < at.z - .1, `${screen}: ${hit.object.parent.name} covers the knob at ${x}`);
      }
      assert.ok(seen >= 7, `${screen}: knob at ${x} seen from ${seen} of 24 points`);
    }
  }
});

test('the room fills the picture and no camera leaves it', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const name of ['play', 'wide', 'close', 'won', 'lost']) {
    look(aspect, name);
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      const dir = new THREE.Vector3(x, y, .5).unproject(camera).sub(camera.position).normalize();
      const wall = (WALL - camera.position.z) / dir.z, floor = dir.y < 0 ? (GROUND - camera.position.y) / dir.y : Infinity;
      const at = camera.position.clone().addScaledVector(dir, Math.min(wall, floor));
      assert.ok(Math.abs(at.x) < 38 && at.y < 28.7 && at.z < 32, `${screen} ${name}: the edge of the room shows at ${at.toArray().map(Math.round)}`);
    }
  }
});

test('faces point outward', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3();
  world.scene.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.material.side === THREE.DoubleSide) return;
    const { position, normal } = mesh.geometry.attributes, index = mesh.geometry.index;
    let wrong = 0, total = 0;
    for (let i = 0; i < (index?.count ?? position.count); i += 3) {
      const [p, q, r] = [0, 1, 2].map(k => index ? index.getX(i + k) : i + k);
      a.fromBufferAttribute(position, p); b.fromBufferAttribute(position, q); c.fromBufferAttribute(position, r);
      n.crossVectors(b.sub(a), c.sub(a)); if (n.lengthSq() < 1e-14) continue;
      v.fromBufferAttribute(normal, p).add(c.fromBufferAttribute(normal, q)).add(c.fromBufferAttribute(normal, r));
      total++; if (n.dot(v) < 0) wrong++;
    }
    assert.ok(wrong <= total * .01, `${mesh.name || mesh.parent.name}: ${wrong} of ${total} faces are inside out`);
  });
});

test('the scene stays light enough for a phone', () => {
  let meshes = 0, triangles = 0;
  world.scene.traverse(m => { if (m.isMesh && m.visible) { meshes++; triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } });
  assert.ok(meshes < 130, `${meshes} meshes`);
  assert.ok(triangles < 120000, `${Math.round(triangles)} triangles`);
});

test('the opening shows three taps that turn the faucet off and then starts the game', () => {
  const heard = [], said = [];
  let ended = null;
  const cinema = createCinema(camera, { onCue: c => heard.push(c), onCaption: k => said.push(k), onEnd: k => { ended = k; } });
  cinema.frame(SCREENS.portrait, 'wide'); cinema.play('intro');
  for (let t = 0; t < 12 && !ended; t += .05) cinema.update(.05);
  assert.equal(ended, 'intro');
  assert.deepEqual(heard, ['open', 'turn1', 'turn2', 'closed', 'drain']);
  assert.equal(said.at(-1), null);
  assert.deepEqual([0, 2, ...TAPS].map(t => demoAt(t + .01).level), [0, 3, 2, 1, 0]);
  assert.ok(demoAt(5.5).water > .3 && demoAt(9).water < .1);
  for (const at of TAPS) assert.ok(handAt(at).visible && handAt(at).press === 1);
  // The camera ends on the exact pose the game is played from, and the demo is in view.
  const end = camera.position.clone(); look(SCREENS.portrait, 'play');
  assert.ok(end.distanceTo(camera.position) < 1e-6);
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    look(aspect, 'close');
    const at = ndc(...world.faucets[DEMO].knob.position);
    assert.ok(Math.abs(at.x) < .5 && Math.abs(at.y) < .5, `${screen}: demo faucet`);
  }
});

test('a film is skipped only by its button at the bottom left', () => {
  const ends = [], cinema = createCinema(camera, { onEnd: k => ends.push(k) });
  for (const kind of ['intro', 'won', 'lost']) { cinema.play(kind); cinema.update(.1); cinema.skip(); assert.equal(cinema.kind, null); }
  assert.deepEqual(ends, ['intro', 'won', 'lost']);
  const page = readFileSync(new URL('../minigames/faucet/page.js', import.meta.url), 'utf8'), css = readFileSync(new URL('../minigames/shared/game.css', import.meta.url), 'utf8');
  assert.equal(page.match(/cinema\.skip\(/g).length, 1);
  assert.doesNotMatch(css.match(/#skip \{[^}]*\}/)[0], /[ {;]inset:|width: 100%/, 'the button does not cover the picture');
});

test('both endings keep the duck in view, and a new game puts everything back', () => {
  const { duck } = world.friends, box = new THREE.Box3();
  for (const kind of ['won', 'lost']) for (const [screen, aspect] of Object.entries(SCREENS)) {
    world.reset(); world.update({ water: kind === 'won' ? .2 : 1, levels: [0, 0, 0, 0] }, .1, 0);
    look(aspect, kind);
    let last = duck.position.clone();
    for (let t = 0; t <= FILMS[kind].length; t += .05) {
      world.update(view, .05, t * 1000, { kind, time: t });
      assert.ok(last.distanceTo(duck.position) < .75, `${kind} ${t}: the duck jumps ${last.distanceTo(duck.position)}`);
      last = duck.position.clone();
      if (t > 2.3) {
        duck.updateMatrixWorld(true); box.setFromObject(duck, true);
        const at = box.getCenter(new THREE.Vector3()).project(camera);
        assert.ok(Math.abs(at.x) < .9 && Math.abs(at.y) < .8, `${kind} ${screen} ${t}: duck at ${at.x}, ${at.y}`);
        assert.ok(box.min.y > GROUND - .1, 'the duck stays above the floor');
      }
    }
    if (kind === 'lost') {
      assert.ok(world.spill.puddle.visible && !world.spill.sheet.visible);
      assert.ok(duck.position.z > 3 && duck.position.y < GROUND + .3, 'the duck floats on the floor');
      assert.ok(Math.abs(ndc(0, GROUND, 5).y) < .9, `${screen}: the floor is in view`);
    }
  }
  world.reset();
  assert.ok(!world.spill.puddle.visible);
  for (const g of world.friends.all.slice(1)) assert.deepEqual(g.position.toArray(), Object.values(g.userData.home));
});

test('the duck swims inside the sink at every water level', () => {
  const { duck } = world.friends, box = new THREE.Box3();
  for (const water of [.015, .3, .6, 1]) for (let i = 0; i < 200; i++) {
    world.update({ water, levels: [3, 0, 0, 3] }, .1, i * 100);
    duck.updateMatrixWorld(true); box.setFromObject(duck, true);
    const wall = 1.6 + .6 * Math.max(0, Math.min(1, (duck.position.y - .45) / 1.4));
    assert.ok(box.max.z < wall + .05 && box.min.z > -.1 && Math.abs(box.min.x) < 4, `water ${water}: z ${box.min.z} to ${box.max.z}`);
    assert.ok(box.min.y > .4, `below the basin: ${box.min.y}`);
  }
});

test('a round always lasts until its time is up, and the faucets turned off decide it', () => {
  const play = limit => {
    const game = createFaucetGame(() => .5); game.start();
    let spilled = false;
    while (game.state === 'playing') {
      game.step(.1); spilled ||= game.spilling;
      game.levels.forEach((l, j) => l && game.stopped < limit && game.tap(j));
    }
    assert.equal(game.time, ROUND_SECONDS);
    return { game, spilled };
  };
  const idle = play(0), short = play(STARS[0] - 1), enough = play(STARS[0]), quick = play(Infinity);
  assert.ok(idle.spilled && idle.game.water === 1 && !quick.spilled);
  assert.deepEqual([idle, short, enough, quick].map(r => r.game.state), ['lost', 'lost', 'won', 'won']);
  assert.ok(quick.game.stopped >= STARS[2] + 3, 'three stars leave room for slower hands');
  quick.game.reset(); assert.equal(quick.game.state, 'ready'); assert.equal(quick.game.stopped, 0);
});

test('a full sink spills over during play, and the floor dries once the faucets are off', () => {
  const { sheet, puddle } = world.spill, run = (levels, water, seconds) => { for (let i = 0; i < seconds * 20; i++) world.update({ water, levels }, .05, i * 50); };
  world.reset(); run([3, 0, 0, 0], .9, 3); assert.ok(!sheet.visible && !puddle.visible);
  run([3, 0, 0, 0], 1, 8); assert.ok(sheet.visible && puddle.visible, 'it runs on for as long as the sink is full');
  run([0, 0, 0, 0], .8, 2); assert.ok(!sheet.visible && puddle.visible);
  run([0, 0, 0, 0], .1, 9); assert.ok(!puddle.visible);
  world.reset();
});

test('a tap brings the camera closer, with every faucet still in reach, and lets go again', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const { anchor } of world.faucets) {
    const push = createPush({ amount: TAP_PUSH });
    look(aspect, 'play');
    const home = camera.position.clone(), before = anchor.clone().project(camera), far = home.distanceTo(anchor);
    assert.equal(push.update(.016), false);
    // Three taps in a row: it settles close, without going back in between.
    let last = 0;
    for (let i = 0; i < 60; i++) {
      if (i % 20 === 0) push.to(anchor, home);
      push.update(1 / 60);
      const gone = Math.hypot(push.offset.x, push.offset.y, push.offset.z);
      assert.ok(gone >= last - 1e-9); last = gone;
    }
    camera.position.copy(home).add(push.offset); camera.updateMatrixWorld();
    assert.ok(Math.abs(camera.position.distanceTo(anchor) / far - (1 - TAP_PUSH)) < .01);
    const at = anchor.clone().project(camera);
    assert.ok(Math.hypot(at.x - before.x, at.y - before.y) < .01, `${screen}: the tapped faucet stays under the finger`);
    for (const other of world.faucets) { const p = other.anchor.clone().project(camera); assert.ok(Math.abs(p.x) < .95 && Math.abs(p.y) < .95, `${screen}: ${p.x}, ${p.y}`); }
    let frames = 0; while (push.update(1 / 60)) frames++;
    assert.ok(frames < 150 && push.offset.x === 0 && push.offset.z === 0);
  }
  const still = createPush({ calm: () => true });
  still.to(world.faucets[0].anchor, camera.position); assert.equal(still.update(.1), false);
});

test('every caption has words in both languages', () => {
  for (const film of Object.values(FILMS)) for (const [, key] of film.captions) assert.ok(en[key] && id[key], key);
});

test('every sound is clean: no clipping, silence at the end, loops without a click', () => {
  for (const [name, render] of Object.entries(SOUNDS)) {
    const [left, right] = render();
    for (const channel of [left, right]) {
      let peak = 0, energy = 0, step = 0;
      channel.forEach((v, i) => { peak = Math.max(peak, Math.abs(v)); energy += v * v; if (i) step = Math.max(step, Math.abs(v - channel[i - 1])); });
      assert.ok(Number.isFinite(energy) && peak <= .61 && energy / channel.length > 1e-5, `${name}: peak ${peak}`);
      if (['stream', 'trickle', 'pour'].includes(name)) {
        assert.equal(channel.length, 5 * SOUND_RATE);
        assert.ok(Math.abs(channel[0] - channel.at(-1)) <= step, `${name}: the loop clicks`);
      } else assert.ok(Math.abs(channel[0]) < .02 && Math.abs(channel.at(-1)) < .002, `${name}: starts or ends with a click`);
    }
  }
  assert.ok(renderRoom()[0].every(Number.isFinite));
});

test('the water follows the faucets, and every cue has its sound', () => {
  const shut = waterMix([0, 0, 0, 0], .5), one = waterMix([0, 3, 0, 0], .2), two = waterMix([3, 0, 0, 3], .9), thin = waterMix([0, 1, 0, 0], .2);
  assert.deepEqual([shut.stream, shut.trickle, shut.pour], [0, 0, 0]);
  assert.ok(two.stream > one.stream && one.stream > thin.stream && thin.trickle > one.trickle && two.pitch > one.pitch && one.pan < 0);
  for (const film of Object.values(FILMS)) for (const [, cue] of film.cues) assert.ok(cue === 'shut' || SOUNDS[cue], cue);
  const seconds = scoreSeconds(BATH_TIME);
  for (const { at, pitch } of scoreNotes(BATH_TIME)) assert.ok(at < seconds && pitch >= 36 && pitch <= 108);
  for (const { chords, tunes } of BATH_TIME.sections) for (const tune of Object.values(tunes)) {
    assert.equal(tune.length, chords.length);
    for (const bar of tune) for (const [at, , beats] of bar) assert.ok(at + beats <= 4);
  }
});

test('audio unlocks at common device sample rates and still plays if reverb is unavailable', async t => {
  const previous = Object.getOwnPropertyDescriptors(globalThis);
  const warnings = t.mock.method(console, 'warn', () => {});
  t.after(() => {
    for (const key of ['AudioContext', 'Worker', 'localStorage']) {
      if (previous[key]) Object.defineProperty(globalThis, key, previous[key]);
      else delete globalThis[key];
    }
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null, setItem() {} } });
  globalThis.Worker = class {
    postMessage() { this.onmessage({ data: { left: new Float32Array([.1, .2]), right: new Float32Array([.1, .2]) } }); }
    terminate() {}
  };
  const parameter = () => ({ value: 0, setTargetAtTime(value) { this.value = value; } });
  const node = () => ({ connect(target) { return target; }, disconnect() {} });
  for (const [rate, brokenEcho] of [[32000, false], [44100, false], [48000, false], [48000, true]]) {
    let roomBuffer, drySourceCount = 0;
    globalThis.AudioContext = class {
      sampleRate = rate; currentTime = 0; state = 'suspended'; destination = node();
      createGain() { return { ...node(), gain: parameter() }; }
      createDynamicsCompressor() { return { ...node(), ...Object.fromEntries(['threshold', 'knee', 'ratio', 'attack', 'release'].map(key => [key, parameter()])) }; }
      createConvolver() {
        return { ...node(), set buffer(value) {
          if (value.sampleRate !== rate || brokenEcho) throw new DOMException('Unsupported impulse response', 'NotSupportedError');
          roomBuffer = value;
        } };
      }
      createBiquadFilter() { return { ...node(), Q: parameter(), frequency: parameter() }; }
      createStereoPanner() { return { ...node(), pan: parameter() }; }
      createBuffer(channels, length, sampleRate) {
        const data = Array.from({ length: channels }, () => new Float32Array(length));
        return { sampleRate, length, getChannelData: i => data[i] };
      }
      createBufferSource() { return { ...node(), playbackRate: parameter(), start() { drySourceCount++; } }; }
      resume() { this.state = 'running'; return Promise.resolve(); }
      suspend() { this.state = 'suspended'; return Promise.resolve(); }
      close() { this.state = 'closed'; return Promise.resolve(); }
    };
    const audio = createFaucetAudio(); audio.unlock();
    assert.ok(audio.play('turn1'), `audio did not unlock at ${rate} Hz`);
    audio.water([3, 0, 0, 0], .4); audio.quiet();
    if (!brokenEcho) {
      assert.equal(roomBuffer.sampleRate, rate);
      assert.ok(Math.abs(roomBuffer.length / rate - .9) < 1 / rate);
      assert.ok(roomBuffer.getChannelData(0).some(v => v !== 0));
      assert.ok(roomBuffer.getChannelData(1).every(Number.isFinite));
    }
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(drySourceCount, 5, 'three water loops, one tap and the music loop');
  }
  assert.equal(warnings.mock.callCount(), 1, 'only the simulated unavailable echo emits a warning');
});
