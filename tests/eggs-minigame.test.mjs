import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createEggGame, EDGE, GOAL, HENS, henX, LAND, REACH, ROUND_SECONDS, SPACING } from '../minigames/eggs/game.js';
import { CATCH, DEMO, demoAt, FILMS, GIFT, handAt, perchHeight, poses } from '../minigames/eggs/cinema.js';
import { buildEggScene, RIM } from '../minigames/eggs/scene.js';
import { FARM_DAY, SCALE, SOUNDS } from '../minigames/eggs/sounds.js';
import { applyPose, createCinema, FOV } from '../minigames/shared/cinema.js';
import { scoreNotes, scoreSeconds } from '../core/score.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';

const SCREENS = { landscape: 844 / 390, desktop: 16 / 9, tablet: 3 / 4, portrait: 390 / 844 };
const world = buildEggScene(THREE), camera = new THREE.PerspectiveCamera(FOV, 1, .5, 420), box = new THREE.Box3();
const look = (aspect, name) => { world.setHeight(perchHeight(aspect)); camera.aspect = aspect; camera.updateProjectionMatrix(); applyPose(camera, poses(aspect)[name]); world.scene.updateMatrixWorld(true); };
const ndc = (x, y, z) => new THREE.Vector3(x, y, z).project(camera);
const still = { basket: 0, caught: 0, laying: null, eggs: [] };
const seeded = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
/** Plays a whole game; `steer(game)` moves the basket. */
function playGame(seed, steer, dt = 1 / 60) {
  const log = [], game = createEggGame({ random: seeded(seed), on: (name, detail) => log.push({ name, ...detail }) });
  game.start();
  let seconds = 0;
  while (game.state === 'playing' && seconds < 300) { steer(game, seconds); game.step(dt); seconds += dt; }
  return { game, log, seconds };
}
const lowest = game => [...game.eggs].sort((a, b) => b.q - a.q)[0];

test('four hens lay in turns, and never the same hen twice in a row', () => {
  for (const seed of [1, 7, 42, 99]) {
    const laid = playGame(seed, game => { const egg = lowest(game); if (egg) game.move(egg.x); }).log.filter(e => e.name === 'lay').map(e => e.hen);
    assert.ok(laid.length >= GOAL);
    laid.forEach((hen, i) => assert.notEqual(hen, laid[i - 1]));
    for (let i = 0; i + HENS <= laid.length; i += HENS) assert.equal(new Set(laid.slice(i, i + HENS)).size, HENS, 'every hen has her turn');
  }
});

test('following the eggs wins, a slow finger wins too, and a basket that stands still loses', () => {
  for (const seed of [1, 7, 42, 99]) {
    const quick = playGame(seed, game => { const egg = lowest(game); if (egg) game.move(egg.x); });
    assert.deepEqual([quick.game.state, quick.game.broken], ['won', 0]);
    assert.ok(quick.game.caught >= GOAL + 4, `only ${quick.game.caught} eggs fall in a round`);
    // A small child: sees an egg .5 s late and moves at 7 units a second.
    let at = 0;
    const slow = playGame(seed, game => { const egg = lowest(game); if (egg && egg.q * egg.seconds > .5) at += Math.max(-7 / 60, Math.min(7 / 60, egg.x - at)); game.move(at); });
    assert.equal(slow.game.state, 'won', `seed ${seed}: ${slow.game.caught} caught, ${slow.game.broken} broken`);
    const idle = playGame(seed, () => {});
    assert.equal(idle.game.state, 'lost'); assert.ok(idle.game.broken > 3 && idle.game.caught < GOAL);
    for (const { seconds } of [quick, slow, idle]) assert.ok(Math.abs(seconds - ROUND_SECONDS) < .1, `a round ends at ${seconds} s, not when the time is up`);
    for (const { game } of [quick, slow, idle]) assert.equal(game.eggs.length, 0, 'no egg hangs in the air when a game ends');
  }
});

test('the rules are the same at every refresh rate and do not run before the start', () => {
  const steer = game => { const egg = lowest(game); if (egg) game.move(egg.x + .5); };
  assert.deepEqual(playGame(5, steer, 1 / 30).game.caught, playGame(5, steer, 1 / 120).game.caught);
  const game = createEggGame(); game.move(3); game.step(1); assert.equal(game.basket, 0); assert.equal(game.state, 'ready');
  game.start(); game.move(99); for (let i = 0; i < 60; i++) game.step(1 / 60); assert.ok(Math.abs(game.basket - EDGE) < .01);
  assert.ok(REACH * 2 < SPACING, 'one place never catches the eggs of two hens');
  assert.ok(Math.abs(henX(0)) < EDGE + REACH - .5);
});

test('hens, falling eggs and basket are in view on every screen, clear of the readouts', () => {
  world.reset();
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    look(aspect, 'play');
    for (const hen of world.hens) {
      box.setFromObject(hen, true);
      assert.ok(ndc(hen.position.x, box.max.y, hen.position.z).y < .74, `${screen}: ${hen.name} at ${ndc(hen.position.x, box.max.y, hen.position.z).y}`);
      assert.ok(Math.abs(ndc(hen.position.x + Math.sign(hen.position.x) * .7, box.max.y, 0).x) < 1);
    }
    for (const side of [-1, 1]) assert.ok(Math.abs(ndc(side * (EDGE + 1.15), 1, .5).x) < 1, `${screen}: the basket leaves the picture`);
    assert.ok(ndc(0, 0, .8).y > -.78, `${screen}: the basket stands too low ${ndc(0, 0, .8).y}`);
    // Nothing stands between the camera and an egg that has left its chute, or the basket.
    for (let hen = 0; hen < HENS; hen++) for (const q of [.25, .45, .7, .95]) {
      const at = new THREE.Vector3(henX(hen), world.eggHeight(q), 0), ray = new THREE.Raycaster(camera.position, at.clone().sub(camera.position).normalize());
      const hit = ray.intersectObjects(world.scene.children, true).find(h => h.object.visible && !h.object.material.transparent && h.object.name !== 'Sky dome');
      assert.ok(!hit || hit.distance > camera.position.distanceTo(at) - .05 || hit.object.parent === world.basket, `${screen}: ${hit?.object.name || hit?.object.parent.name} hides the egg of hen ${hen} at ${q}`);
    }
  }
});

test('the meadow and sky fill the picture, and no camera is inside something', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const name of Object.keys(poses(1))) {
    look(aspect, name);
    assert.ok(camera.position.y > 1.5 && camera.position.length() < 150, `${screen} ${name}`);
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
      const ray = new THREE.Raycaster(camera.position, new THREE.Vector3(x, y, .5).unproject(camera).sub(camera.position).normalize());
      const hit = ray.intersectObjects(world.scene.children, true).find(h => h.object.visible);
      assert.ok(hit, `${screen} ${name}: a hole at ${x}, ${y}`);
      assert.ok(hit.distance > 5, `${screen} ${name}: ${hit.object.name || hit.object.parent.name} is ${hit.distance} from the camera`);
    }
  }
});

test('faces point outward', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3();
  world.scene.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.material.side !== THREE.FrontSide) return;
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
  world.scene.traverse(m => { if (m.isMesh) { meshes++; triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } });
  assert.ok(meshes < 150, `${meshes} meshes`); assert.ok(triangles < 170000, `${Math.round(triangles)} triangles`);
});

test('an egg falls without a jump from the chute into the basket or onto the grass', () => {
  for (const height of [perchHeight(.4), perchHeight(2)]) {
    world.setHeight(height);
    let last = world.eggHeight(0);
    assert.ok(last < height && last > height - 1);
    for (let q = .01; q <= LAND; q += .01) { const y = world.eggHeight(q); assert.ok(y <= last && last - y < .4, `${q}`); last = y; }
    assert.ok(Math.abs(world.eggHeight(1) - RIM) < .2 && last < .5);
  }
});

test('the opening shows a hen that lays and the basket sliding under the egg, then starts the game', () => {
  const heard = [], said = [];
  let ended = null;
  const cinema = createCinema(camera, { films: FILMS, poses, onCue: c => heard.push(c), onCaption: k => said.push(k), onEnd: k => { ended = k; } });
  cinema.frame(SCREENS.portrait, 'wide'); cinema.play('intro');
  for (let t = 0; t < 12 && !ended; t += .05) cinema.update(.05);
  assert.equal(ended, 'intro');
  assert.deepEqual(heard, ['cluck', 'lay', 'catch1']);
  assert.equal(said.at(-1), null);
  const end = camera.position.clone(); applyPose(camera, poses(SCREENS.portrait).play);
  assert.ok(end.distanceTo(camera.position) < 1e-6, 'it ends on the playing pose');
  assert.ok(Math.abs(demoAt(CATCH - .05).basket - henX(DEMO)) < .01, 'the basket is there in time');
  assert.ok(Math.abs(demoAt(FILMS.intro.length).basket) < .01);
  assert.ok(Math.abs(demoAt(3).basket - henX(DEMO)) > REACH && handAt(3.8).press === 1);
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    look(aspect, 'show');
    for (const [x, y] of [[henX(DEMO), perchHeight(aspect) + 2.1], [henX(DEMO), .2], [demoAt(3).basket, .6]]) { const at = ndc(x, y, 0); assert.ok(Math.abs(at.x) < .95 && Math.abs(at.y) < .95, `${screen}: ${x}, ${y} at ${at.x}, ${at.y}`); }
  }
});

const play = (kind, basket, each) => {
  const view = { ...still, basket, caught: kind === 'won' ? GOAL : 6, broken: 0 };
  world.reset(); world.update(view, .1);
  for (let t = 0; t <= FILMS[kind].length + 1e-6; t += .05) { world.update(view, .05, { kind, time: t }); world.scene.updateMatrixWorld(true); each(t); }
};
test('a win: the basket comes to the middle and five chicks hatch, in view', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const from of [-EDGE, 0, EDGE]) {
    look(aspect, 'won'); const last = new Map();
    play('won', from, t => {
      for (const chick of world.chicks.filter(c => c.visible)) {
        const before = last.get(chick); last.set(chick, chick.position.clone());
        assert.ok(!before || before.distanceTo(chick.position) < .6, `${t}: a chick jumps ${before?.distanceTo(chick.position)}`);
        const at = box.setFromObject(chick, true).getCenter(new THREE.Vector3()).project(camera);
        assert.ok(Math.abs(at.x) < .95 && Math.abs(at.y) < .9, `${screen} ${t}: chick at ${at.x}, ${at.y}`);
        assert.ok(box.min.y > -.01, `${t}: a chick is in the ground`);
      }
    });
    assert.ok(world.chicks.every(c => c.visible) && world.heap.filter(e => e.visible).length === GOAL - world.chicks.length);
    assert.ok(Math.abs(world.basket.position.x) < .01);
    world.chicks.forEach((chick, i) => world.chicks.slice(i + 1).forEach(other => assert.ok(chick.position.distanceTo(other.position) > .9, 'chicks stand apart')));
  }
});
test('a loss: a hen flutters down, clear of the basket, with a new egg', () => {
  const hen = world.hens[1];
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const from of [-EDGE, -1.2, 0, 1.2, EDGE]) {
    look(aspect, 'lost'); let last = null;
    play('lost', from, t => {
      assert.ok(!last || last.distanceTo(hen.position) < .9, `${t}: the hen jumps ${last?.distanceTo(hen.position)}`); last = hen.position.clone();
      if (hen.position.y < 1.2) assert.ok(Math.hypot(hen.position.x - world.basket.position.x, hen.position.z) > 1.7, `${screen} from ${from} at ${t}: the hen is in the basket`);
      if (t > 3) { const at = box.setFromObject(hen, true).getCenter(new THREE.Vector3()).project(camera); assert.ok(Math.abs(at.x) < .9 && Math.abs(at.y) < .9, `${screen} ${t}: hen at ${at.x}, ${at.y}`); }
    });
    assert.ok(world.gift.visible && Math.abs(hen.position.x - world.gift.position.x) > .95, 'the egg is free to see');
    assert.ok(Math.abs(ndc(...world.gift.position).x) < .9); assert.ok(GIFT < FILMS.lost.length - 1.5);
  }
  world.reset();
  assert.ok(hen.position.y > 5 && !world.gift.visible && world.chicks.every(c => !c.visible) && world.heap.every(e => !e.visible) && world.splats.every(s => !s.visible));
});

test('the eggs in the basket lie inside it and show above its rim', () => {
  world.reset(); world.update({ ...still, caught: world.heap.length }, 0); world.scene.updateMatrixWorld(true);
  for (const egg of world.heap) { box.setFromObject(egg, true); assert.ok(Math.hypot((box.max.x + box.min.x) / 2 / 1.05, (box.max.z + box.min.z) / 2 / .84) < .8 && box.max.y > RIM && box.max.y < RIM + 1.5); }
  world.heap.forEach((egg, i) => world.heap.slice(i + 1).forEach(other => assert.ok(egg.position.distanceTo(other.position) > .3, 'two eggs are one')));
});

test('a film is skipped only by its button, and the page uses the shared parts', () => {
  const page = readFileSync(new URL('../minigames/eggs/page.js', import.meta.url), 'utf8'), html = readFileSync(new URL('../minigames/eggs/index.html', import.meta.url), 'utf8');
  assert.equal(page.match(/cinema\.skip\(/g).length, 1);
  for (const [, name] of page.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${name}"`), name);
  for (const source of [page, html]) for (const [, key] of source.matchAll(/["']((?:eggs|minigame|sound|picker|display)\.[\w.]+)["']/g)) assert.ok(en[key] && id[key], key);
  for (const film of Object.values(FILMS)) for (const [, key] of film.captions) assert.ok(en[key] && id[key], key);
  assert.ok(html.includes(`aria-valuemax="${GOAL}"`) && html.includes(`id="timer">${ROUND_SECONDS}<`) && en['eggs.instructions'].includes(GOAL) && id['eggs.instructions'].includes(GOAL));
});

test('every sound is clean and every cue has one; the tune stays in range', () => {
  for (const [name, render] of Object.entries(SOUNDS)) for (const channel of render()) {
    let peak = 0, energy = 0;
    channel.forEach(v => { peak = Math.max(peak, Math.abs(v)); energy += v * v; });
    assert.ok(Number.isFinite(energy) && peak <= .61 && energy / channel.length > 1e-5, `${name}: peak ${peak}, energy ${energy / channel.length}`);
    assert.ok(Math.abs(channel[0]) < .02 && Math.abs(channel.at(-1)) < .002, `${name}: starts or ends with a click`);
  }
  for (const film of Object.values(FILMS)) for (const [, cue] of film.cues) assert.ok(SOUNDS[cue], cue);
  assert.equal(SCALE.length, 5);
  const seconds = scoreSeconds(FARM_DAY);
  for (const { at, pitch } of scoreNotes(FARM_DAY)) assert.ok(at < seconds && pitch >= 36 && pitch <= 108);
  for (const { chords, tunes } of FARM_DAY.sections) for (const tune of Object.values(tunes)) {
    assert.equal(tune.length, chords.length);
    for (const bar of tune) for (const [at, , beats] of bar) assert.ok(at + beats <= 4);
  }
});
