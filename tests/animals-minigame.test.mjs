import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { ANIMALS, createFeedingGame, FLY, FOODS, HINTS, KINDS, NO, ROUND_SECONDS, STARS } from '../minigames/animals/game.js';
import { ASK, BENCH, DEMO, demoAt, DONE, FILMS, handAt, poses, TAP, trayX } from '../minigames/animals/films.js';
import { buildAnimalScene } from '../minigames/animals/scene.js';
import { BARN_DINNER, SCALE, SOUNDS } from '../minigames/animals/sounds.js';
import { applyPose, createCinema, FOV } from '../minigames/shared/cinema.js';
import { scoreNotes, scoreSeconds } from '../core/score.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';

const SCREENS = { landscape: 844 / 390, desktop: 16 / 9, square: 4 / 3, tablet: 3 / 4, portrait: 390 / 844 };
const world = buildAnimalScene(THREE), camera = new THREE.PerspectiveCamera(FOV, 1, .5, 420), box = new THREE.Box3();
const look = (aspect, name) => { camera.aspect = aspect; camera.updateProjectionMatrix(); applyPose(camera, poses(aspect)[name]); world.scene.updateMatrixWorld(true); };
const ndc = (x, y, z) => new THREE.Vector3(x, y, z).project(camera);
const seeded = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const wrongFor = food => FOODS[(FOODS.indexOf(food) + 1) % FOODS.length];
const visitors = (...kinds) => kinds.map((kind, i) => ({ id: 'v' + i + kind, kind, food: ANIMALS[kind], hint: true }));
const view = (kinds, phase, clock, length, food = null, gone = null) => ({ line: visitors(...kinds), phase, clock, length, food, gone });
/** Plays a round; act(game) may feed. */
function round(seed, act, dt = 1 / 60) {
  const log = [], game = createFeedingGame({ random: seeded(seed), on: (name, { visitor }) => log.push({ name, kind: visitor.kind, at: game.time, hint: visitor.hint }) });
  game.start(); let seconds = 0; while (game.state === 'playing' && seconds < 60) { act(game); game.step(dt); seconds += dt; }
  return { game, log, seconds };
}
const right = game => { if (game.phase === 'ask') game.feed(game.line[0].food); };

test('the pairs of the user, four foods, and no animal twice in a row', () => {
  assert.deepEqual([ANIMALS.rabbit, ANIMALS.chicken, ANIMALS.cow, ANIMALS.cat], ['greens', 'grain', 'grass', 'fish']);
  for (const food of FOODS) assert.ok(KINDS.slice(0, 4).some(kind => ANIMALS[kind] === food));
  for (const seed of [1, 7, 42, 99]) {
    const { log, game, seconds } = round(seed, right), kinds = log.filter(e => e.name === 'right').map(e => e.kind);
    kinds.forEach((kind, i) => assert.notEqual(kind, kinds[i - 1]));
    assert.equal(new Set(kinds.slice(0, 4)).size, 4); assert.equal(new Set(kinds).size, 8, 'all eight come in a round');
    assert.equal(log.filter(e => e.name === 'right' && e.hint).length, HINTS);
    assert.ok(Math.abs(seconds - ROUND_SECONDS) < .1 && game.state === 'won' && game.fed >= STARS[2] + 5);
  }
  assert.equal(STARS[0], 12);
});

test('a wrong food counts nothing, the same animal stays, and the next try works', () => {
  const game = createFeedingGame({ random: seeded(3) });
  assert.equal(game.feed('fish'), false, 'nothing happens before the start');
  game.start(); while (game.phase !== 'ask') game.step(1 / 60);
  const first = game.line[0]; assert.equal(game.feed(wrongFor(first.food)), 'wrong'); assert.equal(game.feed(first.food), false);
  game.step(NO + .02); assert.ok(game.line[0] === first && game.phase === 'ask' && game.fed === 0);
  assert.equal(game.feed(first.food), 'right'); assert.equal(game.fed, 1); assert.equal(game.feed(first.food), false, 'a double tap is no second answer');
  while (game.phase !== 'come') game.step(1 / 60);
  assert.ok(game.gone.visitor === first && game.line[0] !== first);
  assert.equal(game.feed(game.line[0].food), 'early'); while (game.phase === 'come') game.step(1 / 60);
  assert.equal(game.fed, 2, 'a tap while the animal comes is kept');
  assert.equal(round(5, () => {}).game.state, 'lost');
  assert.equal(round(5, right, 1 / 30).game.fed, round(5, right, 1 / 120).game.fed);
});

test('every animal, its bubble and the foods are in view on every screen, clear of the readouts', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const kind of KINDS) {
    world.reset(); const v = view([kind, 'cow', 'cat', 'duck'], 'ask', 1, Infinity); world.update(v, .4); look(aspect, 'play');
    const actor = world.actorOf(v.line[0]); box.setFromObject(actor.root, true);
    assert.ok(Math.abs(ndc(box.min.x, 1.5, .8).x) < 1 && Math.abs(ndc(box.max.x, 1.5, .8).x) < 1, `${screen}: ${kind}`);
    assert.ok(box.min.y > -.1 && box.max.y - box.min.y > 2, `${kind}: ${box.min.y} to ${box.max.y}`);
    assert.ok(ndc(0, box.max.y, 0).y < .72, `${screen}: ${kind} at ${ndc(0, box.max.y, 0).y}`);
    box.setFromObject(world.bubble, true);
    assert.ok(ndc(box.max.x, box.max.y, 0).x < 1 && ndc(box.max.x, box.max.y, 0).y < .8, `${screen}: bubble at ${ndc(box.max.x, box.max.y, 0).x}, ${ndc(box.max.x, box.max.y, 0).y}`);
    for (const i of [0, 3]) { const side = ndc(trayX(i) + Math.sign(trayX(i)) * .8, BENCH.y, BENCH.z + .5); assert.ok(Math.abs(side.x) < 1, `${screen}: bench at ${side.x}`); }
    const low = ndc(0, 0, BENCH.z + .75).y; assert.ok(low > (aspect < 1.6 ? -.74 : -.95), `${screen}: bench at ${low}`);
    // No food hides the mouth of the animal.
    const mouth = world.mouthOf(actor).clone(), ray = new THREE.Raycaster(camera.position, mouth.clone().sub(camera.position).normalize());
    const hit = ray.intersectObjects(Object.values(world.foods).map(f => f.tray), true)[0]; assert.ok(!hit, `${screen}: a food hides the mouth of the ${kind}`);
  }
});

test('the farm and sky fill the picture, and no camera is inside something', () => {
  world.reset(); world.update(view(['rabbit', 'cow', 'cat', 'duck'], 'ask', 1, Infinity), .1);
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const name of Object.keys(poses(1))) {
    look(aspect, name); assert.ok(camera.position.y > 1.5 && camera.position.length() < 150);
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
      const hit = new THREE.Raycaster(camera.position, new THREE.Vector3(x, y, .5).unproject(camera).sub(camera.position).normalize()).intersectObjects(world.scene.children, true).find(h => h.object.visible);
      assert.ok(hit, `${screen} ${name}: a hole at ${x}, ${y}`); assert.ok(hit.distance > 5, `${screen} ${name}: ${hit.object.name || hit.object.parent.name} at ${hit.distance}`);
    }
  }
});

test('the scene stays light enough for a phone', () => {
  world.reset(); world.update(view(['cow', 'sheep', 'cow', 'heron'], 'ask', 1, Infinity), .1); let meshes = 0, triangles = 0;
  world.scene.traverseVisible(m => { if (m.isMesh) { meshes++; triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } });
  assert.ok(meshes < 150, `${meshes} meshes`); assert.ok(triangles < 220000, `${Math.round(triangles)} triangles`);
});

test('food flies from its bowl to the mouth, and a wrong one flies back', () => {
  for (const kind of KINDS) {
    const food = ANIMALS[kind], line = [kind, 'cow', 'cat', 'duck'], { air, tray, x } = world.foods[food];
    world.reset(); world.update(view(line, 'eat', 0, .9, food), .01); assert.ok(air.visible && !tray.visible && Math.abs(air.position.x - x) < .01);
    const v = view(line, 'eat', FLY + .02, .9, food); world.update(v, .01);
    const mouth = world.mouthOf(world.actorOf(v.line[0])); assert.ok(air.position.distanceTo(mouth) < .6, `${kind}: food ${air.position.distanceTo(mouth)} from the mouth`);
    world.update(view(line, 'eat', .89, .9, food), .01); assert.ok(!air.visible && tray.visible);
    const wrong = wrongFor(food), back = world.foods[wrong]; world.reset(); world.update(view(line, 'no', NO - .05, NO, wrong), .01); assert.ok(!back.air.visible && back.tray.visible);
  }
});

test('a whole round moves without a jump, and every visitor keeps its own body', () => {
  for (const seed of [2, 11]) {
    world.reset(); const last = new Map(), random = seeded(seed + 1);
    round(seed, game => {
      if (random() < .2) game.feed(random() < .75 ? game.line[0].food : wrongFor(game.line[0].food));
      world.update(game, 1 / 60); const used = new Set();
      for (const visitor of [...game.line, ...(game.gone ? [game.gone.visitor] : [])]) {
        const actor = world.actorOf(visitor); assert.ok(!used.has(actor), 'two visitors share a body'); used.add(actor);
        if (!actor.root.visible) continue;
        const was = last.get(visitor.id), now = actor.root.position; assert.ok(!was || was.distanceTo(now) < .6, `${visitor.kind} jumps ${was?.distanceTo(now)}`); last.set(visitor.id, now.clone());
      }
    });
  }
});

test('the opening shows a rabbit, a tap and a meal, then starts the game', () => {
  const heard = [], said = []; let ended = null;
  const cinema = createCinema(camera, { films: FILMS, poses, onCue: c => heard.push(c), onCaption: k => said.push(k), onEnd: k => { ended = k; } });
  cinema.frame(SCREENS.portrait, 'wide'); cinema.play('intro'); for (let t = 0; t < 13 && !ended; t += .05) cinema.update(.05);
  assert.equal(ended, 'intro'); assert.deepEqual(heard, ['rabbit', 'toss', 'yum1', 'hop']); assert.equal(said.at(-1), null);
  assert.equal(DEMO, 'greens'); assert.equal(handAt(TAP).press, 1); assert.equal(demoAt(ASK + .1).phase, 'ask'); assert.equal(demoAt(TAP + .1).food, DEMO); assert.equal(demoAt(DONE + .1).gone.visitor.kind, 'rabbit');
  for (const [screen, aspect] of Object.entries(SCREENS)) { look(aspect, 'show'); for (const at of [ndc(trayX(0) - .7, BENCH.y, BENCH.z + .5), ndc(0, 4, 0), ndc(trayX(3) + .7, BENCH.y, BENCH.z + .5)]) assert.ok(Math.abs(at.x) < 1 && Math.abs(at.y) < .95, `${screen}: ${at.x}, ${at.y}`); }
});

test('both endings: everybody comes without a jump, stands apart and in view', () => {
  for (const [kind, count] of [['won', 8], ['lost', 5]]) for (const kinds of [['cow', 'cat', 'cow', 'duck'], ['heron', 'rabbit', 'tortoise', 'rabbit']]) {
    world.reset(); const v = view(kinds, 'eat', .5, .9, ANIMALS[kinds[0]], { visitor: { id: 'g', kind: 'chicken' }, time: .4 }); world.update(v, .1);
    const last = new Map(world.actors.filter(a => a.root.visible).map(a => [a, a.root.position.clone()]));
    for (let t = 0; t <= FILMS[kind].length; t += .05) {
      world.update(v, .05, { kind, time: t });
      for (const actor of world.actors.filter(a => a.root.visible)) { const was = last.get(actor); assert.ok(!was || was.distanceTo(actor.root.position) < 1.4, `${kind} ${t}: ${actor.kind} jumps ${was?.distanceTo(actor.root.position)}`); last.set(actor, actor.root.position.clone()); }
    }
    const cast = world.actors.filter(a => a.root.visible); assert.equal(cast.length, count); assert.equal(new Set(cast.map(a => a.kind)).size, count); assert.equal(world.basket.visible, kind === 'lost');
    cast.forEach((a, i) => cast.slice(i + 1).forEach(b => assert.ok(a.root.position.distanceTo(b.root.position) > 1.8, `${a.kind} and ${b.kind}`)));
    for (const [screen, aspect] of Object.entries(SCREENS)) { look(aspect, kind); for (const actor of cast) { box.setFromObject(actor.root, true); for (const x of [box.min.x, box.max.x]) { const at = ndc(x, box.max.y, actor.root.position.z); assert.ok(Math.abs(at.x) < 1.02 && Math.abs(at.y) < .95, `${screen} ${kind}: ${actor.kind} at ${at.x}, ${at.y}`); } } }
  }
  world.reset(); assert.ok(!world.basket.visible && world.actors.every(a => !a.root.visible));
});

test('a film is skipped only by its button, and every word exists', () => {
  const read = name => readFileSync(new URL('../minigames/animals/' + name, import.meta.url), 'utf8'), page = read('page.js'), html = read('index.html');
  assert.equal(page.match(/cinema\.skip\(/g).length, 1);
  for (const [, name] of page.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${name}"`), name);
  for (const source of [page, html]) for (const [, key] of source.matchAll(/["']((?:animals|minigame|sound|picker|display)\.[\w.]+)["']/g)) assert.ok(en[key] && id[key], key);
  for (const film of Object.values(FILMS)) for (const [, key] of film.captions) assert.ok(en[key] && id[key], key);
});

test('every sound is clean, every animal has a voice, and the tune stays in range', () => {
  for (const [name, render] of Object.entries(SOUNDS)) for (const channel of render()) {
    let peak = 0, energy = 0; channel.forEach(v => { peak = Math.max(peak, Math.abs(v)); energy += v * v; });
    assert.ok(Number.isFinite(energy) && peak <= .61 && energy / channel.length > 1e-5, `${name}: peak ${peak}, energy ${energy / channel.length}`);
    assert.ok(Math.abs(channel[0]) < .02 && Math.abs(channel.at(-1)) < .002, `${name}: starts or ends with a click`);
  }
  for (const name of [...KINDS, 'nope', 'toss', ...SCALE.map((_, i) => 'yum' + (i + 1)), ...Object.values(FILMS).flatMap(film => film.cues.map(([, cue]) => cue))]) assert.ok(SOUNDS[name], name);
  const seconds = scoreSeconds(BARN_DINNER); for (const { at, pitch } of scoreNotes(BARN_DINNER)) assert.ok(at < seconds && pitch >= 36 && pitch <= 108);
  for (const { chords, tunes } of BARN_DINNER.sections) for (const tune of Object.values(tunes)) { assert.equal(tune.length, chords.length); for (const bar of tune) for (const [at, , beats] of bar) assert.ok(at + beats <= 4); }
});
