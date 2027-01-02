import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { CAR_WIDTH, carPlace, createTrafficGame, HEADING, LANE, MAX_CARS, ROUND_SECONDS, STARS, STOP, trafficPlan } from '../minigames/traffic/game.js';
import { buildTrafficScene } from '../minigames/traffic/scene.js';
import { DEMO, DEMO_PLAN, FILMS, handAt, poses, TAP, TAP_PUSH } from '../minigames/traffic/cinema.js';
import { LOOPS, SOUNDS, TOWN_DRIVE } from '../minigames/traffic/sounds.js';
import { engineMix } from '../minigames/traffic/audio.js';
import { applyPose, createPush, FOV } from '../minigames/shared/cinema.js';
import { scoreNotes, scoreSeconds } from '../core/score.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';

const SCREENS = { landscape: 844 / 390, desktop: 16 / 9, tablet: 3 / 4, portrait: 390 / 844 };
const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const players = {
  idle: () => {},
  careful: game => { if (game.calling && !game.changing && !(game.green !== null && game.busy(game.green))) game.tap(game.calling.lane); },
  inTurn: (game, memory) => { if (game.time > memory.next) { memory.next += 2.5; memory.lane = ((memory.lane ?? 0) + 1) % 4; game.tap(memory.lane); } },
  hasty: (game, memory) => { memory.lane = ((memory.lane ?? 0) + 1) % 4; game.tap(memory.lane); },
};
const crash = cars => {
  const boxes = cars.filter(car => !car.gone).map(car => { const { x, z } = carPlace(car), along = car.lane % 2 === 0; return [x, z, (along ? CAR_WIDTH : car.length) / 2, (along ? car.length : CAR_WIDTH) / 2]; });
  return boxes.some((a, i) => boxes.slice(0, i).some(b => Math.abs(a[0] - b[0]) < a[2] + b[2] && Math.abs(a[1] - b[1]) < a[3] + b[3]));
};
function round(player, seed, each = () => {}) {
  const game = createTrafficGame(seeded(seed)), memory = { next: 3 };
  game.start();
  while (game.state === 'playing') { game.step(.05); players[player](game, memory); each(game); }
  return game;
}

test('26 cars come closer and closer together, from every side', () => {
  for (let seed = 1; seed < 60; seed++) {
    const plan = trafficPlan(seeded(seed * 991)), gaps = plan.slice(1).map((car, i) => car.at - plan[i].at);
    assert.ok(plan.length === MAX_CARS && new Set(plan.map(car => car.id)).size === plan.length);
    assert.ok(gaps.every((gap, i) => gap > .5 && (!i || gap < gaps[i - 1] + 1e-9)) && plan.at(-1).at < ROUND_SECONDS - 5);
    assert.deepEqual([...new Set(plan.slice(0, 4).map(car => car.lane))].sort(), [0, 1, 2, 3]);
  }
});

test('cars never touch, whatever is tapped, and a round always lasts the full time', () => {
  for (const player of Object.keys(players)) for (let seed = 1; seed <= 25; seed++) {
    const game = round(player, seed * 77, g => {
      assert.ok(!crash(g.cars), `${player} ${seed}: a crash at ${g.time}`);
      assert.ok([0, 1, 2, 3].filter(lane => ['green', 'yellow'].includes(g.light(lane))).length <= 1, 'one side at a time');
    });
    assert.equal(game.time, ROUND_SECONDS);
    assert.equal(game.state, game.passed >= STARS[0] ? 'won' : 'lost');
    if (player === 'idle') assert.equal(game.passed, 0); else if (player !== 'hasty') assert.equal(game.state, 'won', `${player} ${seed}: ${game.passed} cars`);
    // In the closing film everybody gets home, still without a crash, and the score stays.
    const { passed } = game;
    for (let t = 0; t < 45; t += .05) { game.coast(.05); assert.ok(!crash(game.cars)); }
    assert.ok(game.cars.every(car => car.passed)); assert.equal(game.passed, passed);
  }
});

test('the tapped light answers at once and turns green when the crossing is empty', () => {
  const game = createTrafficGame(seeded(5), { green: 0, plan: [{ at: 0, lane: 0, id: 0, s: -5 }] });
  game.start(); game.step(.02); assert.ok(!game.tap(0), 'a green light stays green'); assert.ok(game.tap(1));
  assert.deepEqual([0, 1, 2, 3].map(game.light), ['yellow', 'ready', 'red', 'red']); assert.equal(game.target, 1);
  world.reset(); world.update(game, .02);
  const colorHex = mesh => mesh.material.color.getHex();
  const amber = 0xffc021, green = 0x2fd35f;
  assert.equal(colorHex(world.lights[1].lamps[1]), amber, 'requested lane shows yellow, not green');
  assert.equal(colorHex(world.arrow.children[1]), amber, 'arrow also waits in yellow');
  assert.ok(!game.tap(1)); assert.ok(game.tap(3), 'the child may still change their mind');
  while (game.changing) {
    world.update(game, 1 / 60);
    assert.equal(game.light(3), 'ready');
    assert.equal(colorHex(world.lights[3].lamps[1]), amber);
    assert.notEqual(colorHex(world.lights[3].lamps[2]), green);
    assert.equal(colorHex(world.lights[3].line), amber);
    assert.equal(colorHex(world.arrow.children[1]), amber);
    assert.ok(!game.cars[0].passed || !game.inCrossing());
    game.step(1 / 60);
  }
  assert.ok(game.cars[0].passed); assert.deepEqual([0, 1, 2, 3].map(game.light), ['red', 'red', 'red', 'green']);
  world.update(game, 1 / 60);
  assert.equal(colorHex(world.lights[3].lamps[2]), green);
  assert.equal(colorHex(world.arrow.children[1]), green);
});

test('every light starts red, and only the car that waits longest calls', () => {
  const game = createTrafficGame(seeded(5), { plan: [{ at: 0, lane: 2, id: 0, s: -8 }, { at: 1, lane: 1, id: 1, s: -8 }] }), honks = [];
  game.start(); assert.deepEqual([0, 1, 2, 3].map(game.light), Array(4).fill('red')); assert.equal(game.target, null);
  for (let t = 0; t < 6; t += .05) { game.step(.05); honks.push(...game.take().filter(event => event.type === 'honk').map(event => event.car.lane)); }
  assert.equal(game.calling.lane, 2); assert.ok(honks.length && honks.every(lane => lane === 2));
  world.reset(); world.update(game, .5); world.update(game, .5);
  assert.ok(world.call.visible && !world.arrow.visible && Math.abs(world.call.position.x - carPlace(game.calling).x) < .01);
  game.tap(2); world.update(game, .1); assert.ok(world.arrow.visible); game.step(.1);
  assert.equal(game.light(2), 'green', 'an empty crossing turns green at once'); assert.equal(game.calling.lane, 1);
});

const world = buildTrafficScene(THREE), camera = new THREE.PerspectiveCamera(FOV, 1, .5, 260);
const look = (aspect, name) => { camera.aspect = aspect; camera.updateProjectionMatrix(); applyPose(camera, poses(aspect)[name]); };
const seen = node => !node || node.visible && seen(node.parent);
const ray = at => { const r = new THREE.Raycaster(camera.position, at.clone().sub(camera.position).normalize()); return r.intersectObjects(world.scene.children, true).find(hit => seen(hit.object) && !hit.object.isInstancedMesh && !hit.object.material.transparent); };

test('on every screen the lights are in view and apart, and nothing hides the lanes', () => {
  world.reset(); world.update(createTrafficGame(), .02); world.scene.updateMatrixWorld(true);
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    look(aspect, 'play');
    const at = world.lights.map(({ anchor }) => anchor.clone().project(camera));
    for (const [i, a] of at.entries()) {
      assert.ok(Math.abs(a.x) < .85 && a.y < .68 && a.y > -.62, `${screen}: light ${i} at ${a.x}, ${a.y}`);
      for (const b of at.slice(0, i)) assert.ok(Math.abs(a.x - b.x) * aspect > .24 || Math.abs(a.y - b.y) > .24, `${screen}: two lights too close`);
    }
    for (const { head, lamps } of world.lights) for (const lamp of lamps) assert.equal(ray(lamp.getWorldPosition(new THREE.Vector3())).object.parent, head, `${screen}: ${head.name} is covered`);
    HEADING.forEach(([x, z], lane) => {
      for (let s = STOP + .6; s < 12; s += .8) {
        const spot = new THREE.Vector3(-x * s + z * LANE, .5, -z * s - x * LANE), n = spot.clone().project(camera);
        if (Math.abs(n.x) > 1 || Math.abs(n.y) > 1) continue;
        assert.ok(ray(spot).point.distanceTo(spot) < 1.2, `${screen}: lane ${lane} is hidden ${s} from the middle`);
      }
    });
  }
});

test('the scene stays light enough for a phone', () => {
  let meshes = 0, triangles = 0;
  world.scene.traverse(m => { if (m.isMesh) { meshes++; triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); assert.ok(m.scale.toArray().every(Number.isFinite), m.name); } });
  assert.equal(world.cars.length, MAX_CARS);
  assert.ok(meshes < 130, `${meshes} meshes`); assert.ok(triangles < 120000, `${Math.round(triangles)} triangles`);
});

test('the opening: a tap on the light, the crossing empties, then the waiting car goes', () => {
  const demo = createTrafficGame(Math.random, { plan: DEMO_PLAN, green: 3 });
  let time = 0, green = 0;
  const until = end => { for (; time < end - 1e-9; time += .05) { demo.coast(.05, false); if (!green && demo.light(DEMO) === 'green') green = time; } };
  until(TAP);
  assert.equal(demo.waitingOn(0), 2); assert.ok(demo.inCrossing() || demo.cars.some(car => car.lane === 3 && !car.passed));
  assert.ok(handAt(TAP).visible && handAt(TAP).press === 1 && handAt(TAP).count === 1);
  demo.change(DEMO); assert.ok(demo.inCrossing(), 'a car is still on the crossing'); until(FILMS.intro.length);
  assert.ok(green > TAP + .9 && green < TAP + 2.2, `green at ${green}`);
  assert.ok(demo.cars.filter(car => car.lane === 0).every(car => car.passed));
  for (const [screen, aspect] of Object.entries(SCREENS)) {
    look(aspect, 'close');
    const { x, y } = world.lights[DEMO].anchor.clone().project(camera);
    assert.ok(Math.abs(x) < .75 && Math.abs(y) < .55, `${screen}: the demo light at ${x}, ${y}`);
  }
});

test('every film has its words, and every cue has its sound', () => {
  for (const film of Object.values(FILMS)) {
    for (const [, key] of film.captions) assert.ok(en[key] && id[key], key);
    for (const [, cue] of film.cues) assert.ok(['honk', 'switch', 'helper'].includes(cue) || SOUNDS[cue], cue);
  }
});

test('every sound is clean, and the engines follow the cars', () => {
  for (const [name, render] of Object.entries(SOUNDS)) for (const channel of render()) {
    let peak = 0, energy = 0, step = 0;
    channel.forEach((v, i) => { peak = Math.max(peak, Math.abs(v)); energy += v * v; if (i) step = Math.max(step, Math.abs(v - channel[i - 1])); });
    assert.ok(Number.isFinite(energy) && peak <= .51 && energy / channel.length > 1e-6, `${name}: peak ${peak}`);
    if (LOOPS.includes(name)) assert.ok(Math.abs(channel[0] - channel.at(-1)) <= step, `${name}: the loop clicks`);
    else assert.ok(Math.abs(channel[0]) < .02 && Math.abs(channel.at(-1)) < .002, `${name}: starts or ends with a click`);
  }
  const none = engineMix([]), two = engineMix([{ v: 6, s: 0 }, { v: 0, s: -5 }]);
  assert.deepEqual([none.engine, none.idle], [0, 0]); assert.ok(two.engine > 0 && two.idle > 0 && two.pitch > none.pitch);
  const seconds = scoreSeconds(TOWN_DRIVE);
  for (const { at, pitch } of scoreNotes(TOWN_DRIVE)) assert.ok(at < seconds && pitch >= 36 && pitch <= 108);
  for (const { chords, tunes } of TOWN_DRIVE.sections) for (const tune of Object.values(tunes)) {
    assert.equal(tune.length, chords.length);
    for (const bar of tune) for (const [at, , beats] of bar) assert.ok(at + beats <= 4);
  }
});

test('a tap brings the camera a little closer, with every light still in reach', () => {
  for (const [screen, aspect] of Object.entries(SCREENS)) for (const tapped of world.lights.map(light => light.anchor)) {
    const push = createPush({ amount: TAP_PUSH });
    look(aspect, 'play');
    const home = camera.position.clone(), before = tapped.clone().project(camera);
    push.to(tapped, home); push.update(.4);
    camera.position.add(push.offset); camera.updateMatrixWorld();
    const after = tapped.clone().project(camera);
    assert.ok(Math.hypot(after.x - before.x, after.y - before.y) < .01, `${screen}: it stays under the finger`);
    assert.ok(camera.position.distanceTo(tapped) < home.distanceTo(tapped) * (1 - TAP_PUSH * .95));
    for (const other of world.lights.map(light => light.anchor)) { const at = other.clone().project(camera); assert.ok(Math.abs(at.x) < .97 && Math.abs(at.y) < .97, `${screen}: ${at.x}, ${at.y}`); }
  }
});
