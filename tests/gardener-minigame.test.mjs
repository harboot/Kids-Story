import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createGardenGame, FLOWERS, ROUND_SECONDS, STARS, tapsNeeded } from '../minigames/gardener/game.js';
import { buildGardenScene } from '../minigames/gardener/scene.js';
import { DEMO, demoAt, FILMS, handAt, poses, TAP_PUSH, TAPS } from '../minigames/gardener/films.js';
import { SOUNDS, SUNNY_GARDEN } from '../minigames/gardener/sounds.js';
import { applyPose, createCinema, createPush, FOV } from '../minigames/shared/cinema.js';
import { scoreNotes, scoreSeconds } from '../core/score.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';

const SCREENS = { landscape: 844 / 390, desktop: 16 / 9, tablet: 3 / 4, portrait: 390 / 844 };
const world = buildGardenScene(THREE), camera = new THREE.PerspectiveCamera(FOV, 1, .5, 260), none = Array(9).fill(0);
const look = (aspect, name) => { world.place(aspect); camera.aspect = aspect; camera.updateProjectionMatrix(); applyPose(camera, poses(aspect)[name]); };
const ndc = at => at.clone().project(camera);
const settle = (dry, seconds = 3) => { for (let t = 0; t < seconds; t += .05) world.update(dry, .05); world.scene.updateMatrixWorld(true); };
/** A small repeatable stand-in for Math.random. */
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** Plays a whole round with a child who waters one flower at a time, one tap every `pause` seconds. */
function child(pause, seed) {
  const game = createGardenGame(dice(seed)); game.start();
  for (let wait = 1, at = -1; game.state === 'playing';) {
    game.step(.05);
    if ((wait -= .05) > 0) continue;
    if (!game.dry[at]) at = game.dry.findIndex(Boolean); // one flower until it blooms, then the next
    if (at >= 0) { game.tap(at); wait = pause; }
  }
  return game;
}

test('a flower blooms again after the taps it asks for, and nothing else counts', () => {
  const game = createGardenGame(dice(3));
  assert.equal(game.tap(0), false, 'not before the start');
  game.start(); game.step(1.1);
  const first = game.dry.findIndex(Boolean);
  assert.equal(game.dry.filter(Boolean).length, 1); assert.equal(tapsNeeded(game.dry[first]), 2);
  assert.equal(game.tap(first), 'water'); assert.equal(game.tap(first), 'bloom');
  assert.equal(game.dry[first], 0); assert.equal(game.revived, 1);
  assert.equal(game.tap(first), 'happy'); assert.equal(game.tap(9), false);
  // A withered flower is never lost: three taps bring it back.
  const late = createGardenGame(dice(5)); late.start();
  for (let i = 0; i < 300 && !late.dry.includes(1); i++) late.step(.1);
  const dead = late.dry.indexOf(1);
  assert.deepEqual([late.tap(dead), late.tap(dead), late.tap(dead)], ['water', 'water', 'bloom']);
});

test('every round lasts until the time is up, and the first star decides', () => {
  const idle = createGardenGame(dice(7)); idle.start();
  for (let i = 0; i < 900; i++) idle.step(.05);
  assert.equal(idle.state, 'lost'); assert.equal(idle.time, ROUND_SECONDS);
  const seen = new Set(), orders = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    for (const pause of [.4, .8, 1.5, 3]) {
      const round = child(pause, seed * 97);
      assert.equal(round.time, ROUND_SECONDS); assert.equal(round.state, round.revived >= STARS[0] ? 'won' : 'lost');
      if (pause < 2) assert.equal(round.state, 'won', `a tap every ${pause} s, seed ${seed}: ${round.revived}`);
      if (pause > 2) assert.equal(round.state, 'lost');
    }
    const game = createGardenGame(dice(seed * 31)); game.start(); const order = [];
    for (let i = 0; i < 800 && game.state === 'playing'; i++) { game.step(.05); game.dry.forEach((v, k) => { if (v) { order.push(k); seen.add(k); while (game.dry[k] && game.tap(k));; } }); }
    orders.add(order.join());
    assert.ok(order.every((k, i) => k !== order[i - 1]), 'never the same flower twice in a row');
  }
  assert.equal(seen.size, FLOWERS); assert.ok(orders.size > 15);
});

test('all nine flowers are in view and can be told apart on every screen', () => {
  const ray = new THREE.Raycaster();
  for (const dry of [none, Array(9).fill(1)]) for (const [screen, aspect] of Object.entries(SCREENS)) {
    world.reset(); look(aspect, 'play'); settle(dry);
    world.flowers.forEach((f, i) => {
      const middle = f.head.getWorldPosition(new THREE.Vector3()), at = ndc(middle);
      assert.ok(Math.abs(at.x) < .93 && at.y < .8 && at.y > -.72, `${screen}: flower ${i + 1} at ${at.x}, ${at.y}`);
      ray.set(camera.position, middle.sub(camera.position).normalize());
      const hit = ray.intersectObjects(world.scene.children, true).find(h => h.object.visible && !['Butterfly', 'Sky dome'].includes(h.object.name) && h.object.parent.name !== 'Butterfly' && h.object.parent.name !== 'Wing');
      let node = hit.object; while (node && node !== f.root) node = node.parent;
      assert.ok(node, `${screen}: ${hit.object.parent.name} covers flower ${i + 1}`);
    });
    const at = world.anchors.map(ndc), size = [844, 390].sort((a, b) => (aspect > 1 ? b - a : a - b));
    assert.ok((at[1].x - at[0].x) / 2 * size[0] > 60 && (at[0].y - at[6].y) / 4 * size[1] > 55, `${screen}: tap areas are large`);
  }
});

test('a flower shows its thirst: it bends, fades, frowns and asks for its taps', () => {
  world.reset(); const dry = [...none]; dry[4] = 1; dry[0] = .4; settle(dry);
  const [some, , , , all, fine] = world.flowers;
  assert.ok(all.head.position.y < some.head.position.y && some.head.position.y < fine.head.position.y - .1);
  assert.ok(all.petal.morphTargetInfluences[0] === 1 && !all.petalLook.color.equals(all.color));
  assert.deepEqual([some, all, fine].map(f => f.drops.visible ? f.drops.children.filter(d => d.visible).length : 0), [2, 3, 0]);
  assert.ok(all.mouths[1].visible && !all.mouths[0].visible && fine.mouths[0].visible && !fine.mouths[1].visible);
  world.flowers.forEach(f => assert.ok(new THREE.Box3().setFromObject(f.head, true).min.y > .3, 'no flower hangs into the soil'));
  // Watered: a can comes and the flower blooms.
  world.react(4, 'bloom'); dry[4] = 0; world.update(dry, .2);
  assert.ok(world.cans.some(c => c.root.visible && c.flower === 4));
  settle(dry); assert.ok(all.droop === 0 && world.cans.every(c => !c.root.visible));
});

test('the opening waters one flower and ends where the game is played from', () => {
  const heard = []; let ended = null;
  const cinema = createCinema(camera, { films: FILMS, poses, onCue: c => heard.push(c), onEnd: k => { ended = k; } });
  cinema.frame(SCREENS.portrait, 'wide'); cinema.play('intro');
  for (let t = 0; t < 14 && !ended; t += .05) cinema.update(.05);
  assert.equal(ended, 'intro'); assert.deepEqual(heard, ['thirsty', 'pour1', 'pour2', 'bloom']);
  assert.deepEqual([1, 4, ...TAPS].map(t => tapsNeeded(demoAt(t + .01))), [0, 3, 2, 1, 0]);
  for (const at of TAPS) assert.ok(handAt(at).visible && handAt(at).press === 1);
  const end = camera.position.clone(); look(SCREENS.portrait, 'play');
  assert.ok(end.distanceTo(camera.position) < 1e-6);
  for (const [screen, aspect] of Object.entries(SCREENS)) { look(aspect, 'close'); const at = ndc(world.anchors[DEMO]); assert.ok(Math.abs(at.x) < .5 && Math.abs(at.y) < .5, screen); }
});

test('the endings: the bunny dances in view, the cloud revives the flowers, a new game starts clean', () => {
  const at = new THREE.Vector3();
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    world.reset(); look(aspect, 'won');
    for (let t = 0; t <= FILMS.won.length; t += .05) {
      world.update(none, .05, { kind: 'won', time: t });
      world.bunny.root.updateWorldMatrix(true, true); const head = ndc(world.bunny.head.getWorldPosition(at));
      assert.ok(Math.abs(head.x) < .9 && Math.abs(head.y) < .85, `${screen} ${t}: bunny at ${head.x}, ${head.y}`);
    }
    const dry = [1, 0, 1, 0, .5, 0, 1, 0, .4];
    world.reset(); look(aspect, 'lost');
    for (let t = 0; t <= FILMS.lost.length; t += .05) {
      world.update(dry, .05, { kind: 'lost', time: t });
      if (t > 3 && t < 6.5) { const sky = ndc(world.cloud.position); assert.ok(Math.abs(sky.x) < .5 && Math.abs(sky.y) < .85, `${screen}: cloud at ${sky.x}, ${sky.y}`); }
    }
    assert.ok(world.flowers.every(f => f.droop < .45 && f.petal.visible));
  }
  world.reset(); assert.ok(!world.cloud.visible && world.flowers.every(f => f.droop === 0));
});

test('the garden stays light enough for a phone', () => {
  let meshes = 0, triangles = 0;
  world.scene.traverse(m => { if (m.isMesh && m.visible) { meshes++; triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } });
  assert.ok(meshes < 170, `${meshes} meshes`); assert.ok(triangles < 170000, `${Math.round(triangles)} triangles`);
});

test('words in both languages, clean sounds and a tidy tune', () => {
  for (const film of Object.values(FILMS)) {
    for (const [, key] of film.captions) assert.ok(en[key] && id[key], key);
    for (const [, cue] of film.cues) assert.ok(SOUNDS[cue], cue);
  }
  for (const [name, render] of Object.entries(SOUNDS)) for (const channel of render()) {
    let peak = 0, energy = 0; for (const v of channel) { peak = Math.max(peak, Math.abs(v)); energy += v * v; }
    assert.ok(Number.isFinite(energy) && peak <= .61 && energy / channel.length > 1e-5, `${name}: peak ${peak}`);
    assert.ok(Math.abs(channel[0]) < .02 && Math.abs(channel.at(-1)) < .002, `${name}: starts or ends with a click`);
  }
  const seconds = scoreSeconds(SUNNY_GARDEN);
  for (const { at, pitch } of scoreNotes(SUNNY_GARDEN)) assert.ok(at < seconds && pitch >= 36 && pitch <= 108);
  for (const { chords, tunes } of SUNNY_GARDEN.sections) for (const tune of Object.values(tunes)) {
    assert.equal(tune.length, chords.length);
    for (const bar of tune) for (const [at, , beats] of bar) assert.ok(at + beats <= 4);
  }
});

test('a tap brings the camera a little closer, with every flower still in reach', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const tapped of world.anchors) {
    const push = createPush({ amount: TAP_PUSH });
    look(aspect, 'play');
    const home = camera.position.clone(), before = tapped.clone().project(camera);
    push.to(tapped, home); push.update(.4);
    camera.position.add(push.offset); camera.updateMatrixWorld();
    const after = tapped.clone().project(camera);
    assert.ok(Math.hypot(after.x - before.x, after.y - before.y) < .01, `${screen}: it stays under the finger`);
    assert.ok(camera.position.distanceTo(tapped) < home.distanceTo(tapped) * (1 - TAP_PUSH * .95));
    for (const other of world.anchors) { const at = other.clone().project(camera); assert.ok(Math.abs(at.x) < .97 && Math.abs(at.y) < .97, `${screen}: ${at.x}, ${at.y}`); }
  }
});
