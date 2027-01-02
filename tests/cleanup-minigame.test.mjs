import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createCleanupGame, EACH, GOAL, KINDS, kindOf, ROUND_SECONDS, SIZES, TOYS } from '../minigames/cleanup/game.js';
import { boxX, demoAt, DROP, FILMS, isTall, poses } from '../minigames/cleanup/films.js';
import { buildCleanupScene } from '../minigames/cleanup/scene.js';
import { SIGN_TOP } from '../minigames/cleanup/room.js';
import { SCALE, SOUNDS, TIDY_MARCH } from '../minigames/cleanup/sounds.js';
import { applyPose, createCinema, FOV } from '../minigames/shared/cinema.js';
import { scoreNotes, scoreSeconds } from '../core/score.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';

const SCREENS = { landscape: 844 / 390, desktop: 16 / 9, tablet: 4 / 3, upright: 3 / 4, portrait: 390 / 844 };
const world = buildCleanupScene(THREE), camera = new THREE.PerspectiveCamera(FOV, 1, .5, 420), box = new THREE.Box3();
const seeded = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647, all = Array.from({ length: TOYS }, (_, i) => i);
const newGame = (seed, on) => createCleanupGame({ random: seeded(seed), on });
function look(aspect, name, game) { world.place(isTall(aspect)); world.reset(game); camera.aspect = aspect; camera.updateProjectionMatrix(); applyPose(camera, poses(aspect)[name]); world.scene.updateMatrixWorld(true); }
const ndc = (x, y, z) => new THREE.Vector3(x, y, z).project(camera);
const run = (seconds, film) => { for (let t = 0; t < seconds; t += 1 / 60) world.update(1 / 60, film); world.scene.updateMatrixWorld(true); };

test('the right box keeps a toy; the wrong box and the floor send it back to its place', () => {
  const log = [], game = newGame(3, (name, detail) => log.push([name, detail.toy, detail.box]));
  assert.equal(game.take(0), false, 'not before the start'); game.start();
  const before = all.map(toy => game.spot(toy, false));
  assert.ok(game.take(9)); assert.equal(game.take(10), false, 'one toy at a time');
  assert.equal(game.drop(3), 'wrong'); assert.deepEqual(all.map(toy => game.spot(toy, false)), before);
  game.take(9); assert.equal(game.drop(null), 'back'); assert.equal(game.saved, 0);
  game.take(9); assert.equal(game.drop(1), 'store'); assert.equal(game.saved, 1); assert.equal(game.take(9), false); assert.equal(game.drop(1), null);
  assert.deepEqual(log.map(([name]) => name), ['take', 'wrong', 'take', 'back', 'take', 'store']);
  assert.deepEqual(KINDS.map((_, kind) => all.filter(toy => kindOf(toy) === kind).length), [8, 8, 8, 8]);
});

test('a round lasts 30 seconds whatever happens; 12 toys win, 11 do not, and a toy in the hand does not count', () => {
  for (const [count, state] of [[0, 'lost'], [GOAL - 1, 'lost'], [GOAL, 'won'], [TOYS, 'won']]) {
    const game = newGame(count + 1); game.start();
    for (const toy of all.slice(0, count)) { game.take(toy); game.drop(kindOf(toy)); }
    if (count < TOYS) game.take(TOYS - 1);
    let seconds = 0; while (game.state === 'playing' && seconds < 99) { game.step(1 / 60); seconds += 1 / 60; }
    assert.ok(Math.abs(seconds - ROUND_SECONDS) < .05); assert.deepEqual([game.state, game.saved, game.held], [state, count, null]);
  }
});

test('every game has a new mess, and toys sink when those under them are taken away', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    const game = newGame(seed * 77); game.start(); orders.add(all.map(toy => game.spot(toy, false).x.toFixed(2)).join());
    const y = () => all.map(toy => game.spot(toy, false).y), tops = all.filter(toy => game.spot(toy, false).level === 3);
    assert.ok(tops.every(toy => y()[toy] > .35), 'the last toy of a heap lies on others'); assert.ok(Math.max(...y()) < 2.2);
    for (const toy of all) { const before = y(); game.take(toy); game.drop(kindOf(toy)); y().forEach((h, i) => assert.ok(game.stored[i] !== null || h <= before[i] + 1e-9)); }
    assert.deepEqual(KINDS.map((_, kind) => all.filter(toy => kindOf(toy) === kind).map(toy => game.stored[toy]).sort((a, b) => a - b).join('')), Array(4).fill('01234567'));
  }
  assert.equal(orders.size, 20);
});

/** The toys a child can see, by the picture itself: which toy is met first on a fine grid. */
function seen(game) {
  const toys = all.filter(toy => game.stored[toy] === null), bounds = toys.map(toy => box.setFromObject(world.toys[toy]).clone()), counts = new Map(), ray = new THREE.Raycaster(), at = new THREE.Vector2();
  for (let y = -.95; y < .8; y += .03) for (let x = -1; x <= 1; x += .03 / Math.max(.6, camera.aspect)) {
    ray.setFromCamera(at.set(x, y), camera); const near = toys.filter((_, i) => ray.ray.intersectsBox(bounds[i])); if (!near.length) continue;
    const hit = ray.intersectObjects(near.map(toy => world.toys[toy]), true)[0]; if (!hit) continue;
    const toy = near.find(one => world.toys[one] === hit.object.parent || world.toys[one] === hit.object.parent.parent); counts.set(toy, (counts.get(toy) ?? 0) + 1);
  }
  return counts;
}
test('toys cover each other, and a covered toy appears when those on it are gone', () => {
  for (const aspect of [SCREENS.landscape, SCREENS.portrait]) {
    const game = newGame(41); game.start(); look(aspect, 'play', game);
    const first = seen(game), typical = [...first.values()].sort((a, b) => a - b)[first.size >> 1], hidden = all.filter(toy => (first.get(toy) ?? 0) < typical * .4);
    assert.ok(hidden.length >= 4 && hidden.length <= 12, `${hidden.length} toys are mostly covered`);
    for (const toy of all) if (game.spot(toy, false).level) { game.take(toy); game.drop(kindOf(toy)); }
    world.reset(game); world.scene.updateMatrixWorld(true); const later = seen(game);
    for (const toy of hidden) if (game.stored[toy] === null) assert.ok((later.get(toy) ?? 0) > (first.get(toy) ?? 0) && later.get(toy) > typical * .6, `toy ${toy}: ${first.get(toy)} then ${later.get(toy)}`);
  }
});

test('toys, boxes and signs are in view and clear of the readouts; no toy lies under a box column', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const seed of [1, 41, 99]) {
    const game = newGame(seed), tall = isTall(aspect); game.start(); look(aspect, 'play', game);
    for (const toy of all) {
      box.setFromObject(world.toys[toy], true); const c = box.getCenter(new THREE.Vector3()).project(camera);
      assert.ok(Math.abs(c.x) < .94 && c.y > -.84 && c.y < .7, `${screen}: ${world.toys[toy].name} at ${c.x}, ${c.y}`);
      assert.equal(world.boxUnder(c.x, c.y, camera), null, `${screen}: ${world.toys[toy].name}`);
      const { r, h } = SIZES[kindOf(toy)]; assert.ok(box.max.y - box.min.y < h + r && box.max.x - box.min.x < 3.2 * r, `${world.toys[toy].name} is larger than its size`);
    }
    for (let kind = 0; kind < 4; kind++) {
      const top = ndc(boxX(kind, tall), SIGN_TOP, -3.7); assert.ok(top.y < (screen === 'upright' ? .85 : .74) && Math.abs(ndc(boxX(kind, tall) + Math.sign(kind - 1.5) * .95, 1, -1.8).x) < 1, `${screen}: box ${kind} ${top.y}`);
      const middle = ndc(boxX(kind, tall), 1.1, -2.5), sign = ndc(boxX(kind, tall), 2.3, -3.3);
      assert.equal(world.boxUnder(middle.x, middle.y, camera), kind); assert.equal(world.boxUnder(sign.x, sign.y, camera), kind);
    }
  }
});

test('a finger takes the toy it touches, carries it, and the toy ends in its box or at home', () => {
  for (const aspect of [SCREENS.landscape, SCREENS.portrait]) {
    const game = createCleanupGame({ random: seeded(7), on: (name, detail) => world.event(name, detail) }); game.start(); look(aspect, 'play', game);
    for (const toy of all.filter(one => game.spot(one, false).level === 3)) {
      const c = box.setFromObject(world.toys[toy], true).getCenter(new THREE.Vector3()).project(camera); assert.equal(world.pick(c.x, c.y, camera), toy);
      const start = world.toys[toy].position.clone(), over = ndc(boxX(kindOf(toy), isTall(aspect)), 1.1, -2.5), wrong = ndc(boxX((kindOf(toy) + 1) % 4, isTall(aspect)), 1.1, -2.5);
      game.take(toy); world.carry(wrong.x, wrong.y, camera); run(.5); const held = world.toys[toy].position.clone().project(camera); assert.ok(Math.hypot(held.x - wrong.x, held.y - wrong.y) < .12, 'it follows the finger');
      assert.equal(game.drop(world.boxUnder(wrong.x, wrong.y, camera)), 'wrong'); run(1.2); assert.ok(world.toys[toy].position.distanceTo(start) < .01, 'back in its place');
      game.take(toy); world.carry(over.x, over.y, camera); run(.4); assert.equal(game.drop(world.boxUnder(over.x, over.y, camera)), 'store'); run(.8);
      assert.ok(box.setFromObject(world.toys[toy], true).getCenter(new THREE.Vector3()).distanceTo(new THREE.Vector3(boxX(kindOf(toy), isTall(aspect)), .9, -2.5)) < 1.2);
    }
    assert.equal(world.pick(.99, -.99, camera), null);
  }
});

const playFilm = (kind, game, each) => { let last = null; for (let t = 0; t <= FILMS[kind].length + 1e-6; t += .05) { world.update(.05, { kind, time: t }); world.scene.updateMatrixWorld(true); each(t, last); last = { puppy: world.puppy.root.position.clone(), toys: world.toys.map(toy => toy.position.clone()) }; } };
test('films: nothing jumps, a win tidies the whole room, a loss one more toy, the opening puts its toy back', () => {
  for (const aspect of [SCREENS.landscape, SCREENS.portrait]) for (const [kind, count] of [['intro', 0], ['won', GOAL], ['won', TOYS], ['lost', 5]]) {
    const game = newGame(5); game.start(); for (const toy of all.slice(TOYS - count)) { game.take(toy); game.drop(kindOf(toy)); }
    look(aspect, kind === 'intro' ? 'play' : kind, game); const start = world.toys.map(toy => toy.position.clone());
    playFilm(kind, game, (t, last) => {
      if (last) { world.toys.forEach((toy, i) => assert.ok(toy.position.distanceTo(last.toys[i]) < 1.5, `${kind} ${t}: ${toy.name} jumps ${toy.position.distanceTo(last.toys[i])}`)); assert.ok(world.puppy.root.position.distanceTo(last.puppy) < .75, `${kind} ${t}: the puppy jumps ${world.puppy.root.position.distanceTo(last.puppy)}`); }
      if (kind !== 'intro' && t > 4.6) { const at = box.setFromObject(world.puppy.root, true).getCenter(new THREE.Vector3()).project(camera); assert.ok(Math.abs(at.x) < .93 && Math.abs(at.y) < .9, `${kind} ${t}: puppy at ${at.x}, ${at.y}`); }
    });
    const moved = world.toys.filter((toy, i) => toy.position.distanceTo(start[i]) > .01).length;
    assert.equal(moved, kind === 'won' ? TOYS - count : kind === 'lost' ? 1 : 0, kind);
    if (kind === 'won') assert.ok(world.toys.every(toy => toy.position.z < -1.8));
  }
  assert.ok(demoAt(DROP).carry === 1 && demoAt(DROP).fall === 0);
});

test('an ending skipped at once shows its last picture', () => {
  for (const kind of ['won', 'lost']) { const game = createCleanupGame({ random: seeded(5), on: (name, detail) => world.event(name, detail) }); game.start(); look(1.8, kind, game); game.take(3); run(.3); game.drop(2); world.update(0, { kind, time: FILMS[kind].length }); assert.equal(world.toys.filter(toy => toy.position.z > -1.8).length, kind === 'won' ? 0 : TOYS - 1); assert.ok(world.toys[3].position.y < 2.2); }
});

test('the room fills the picture, and the scene stays light enough for a phone', () => {
  const game = newGame(2);
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const name of Object.keys(poses(1))) {
    look(aspect, name, game);
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) { const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(x, y), camera); const hit = ray.intersectObjects(world.scene.children, true)[0]; assert.ok(hit && hit.distance > 3, `${screen} ${name}: a hole or something near at ${x}, ${y}`); }
  }
  let meshes = 0, triangles = 0; world.scene.traverse(m => { if (m.isMesh) { meshes++; triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } });
  assert.ok(meshes < 100 && triangles < 150000, `${meshes} meshes, ${triangles} triangles`);
});

test('a film is skipped only by its button; words, page and sounds fit together', () => {
  const read = name => readFileSync(new URL('../minigames/cleanup/' + name, import.meta.url), 'utf8'), page = read('page.js'), html = read('index.html');
  assert.equal(page.match(/cinema\.skip\(/g).length, 1);
  for (const [, name] of page.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${name}"`), name);
  for (const source of [page, html]) for (const [, key] of source.matchAll(/["']((?:cleanup|minigame|sound|picker|display)\.[\w.]+)["']/g)) assert.ok(en[key] && id[key], key);
  for (const film of Object.values(FILMS)) { for (const [, key] of film.captions) assert.ok(en[key] && id[key], key); for (const [, cue] of film.cues) assert.ok(SOUNDS[cue], cue); }
  for (const name of ['take', 'wrong', 'back']) assert.ok(SOUNDS[name]);
  assert.ok(html.includes(`aria-valuemax="${GOAL}"`) && html.includes(`id="timer">${ROUND_SECONDS}<`) && en['cleanup.instructions'].includes(GOAL) && id['cleanup.instructions'].includes(GOAL));
  let ended = null; const cinema = createCinema(camera, { films: FILMS, poses, onEnd: kind => { ended = kind; } }); cinema.frame(.46, 'wide'); cinema.play('intro'); for (let t = 0; t < 12 && !ended; t += .05) cinema.update(.05);
  const end = camera.position.clone(); applyPose(camera, poses(.46).play); assert.ok(ended === 'intro' && end.distanceTo(camera.position) < 1e-6);
});

test('every sound is clean, and the tune stays in range', () => {
  for (const [name, render] of Object.entries(SOUNDS)) for (const channel of render()) {
    let peak = 0, energy = 0; channel.forEach(v => { peak = Math.max(peak, Math.abs(v)); energy += v * v; });
    assert.ok(Number.isFinite(energy) && peak <= .61 && energy / channel.length > 1e-5, `${name}: peak ${peak}, energy ${energy / channel.length}`);
    assert.ok(Math.abs(channel[0]) < .02 && Math.abs(channel.at(-1)) < .002, `${name}: starts or ends with a click`);
  }
  assert.equal(SCALE.length, 5); assert.equal(EACH, 8);
  const seconds = scoreSeconds(TIDY_MARCH); for (const { at, pitch } of scoreNotes(TIDY_MARCH)) assert.ok(at < seconds && pitch >= 36 && pitch <= 108);
  for (const { chords, tunes } of TIDY_MARCH.sections) for (const tune of Object.values(tunes)) { assert.equal(tune.length, chords.length); for (const bar of tune) for (const [at, , beats] of bar) assert.ok(at + beats <= 4); }
});
