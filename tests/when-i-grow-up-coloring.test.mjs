import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/when-i-grow-up/index.js';
import { COLORING_ACTION_EVERY, COLORING_FIRST_ACTION, COLORING_PARTS, createFireTruckColoring } from '../stories/when-i-grow-up/coloring-fire-truck.js';
import { COLORING_PARTS as TEDDY_PARTS, createTeddyColoring } from '../stories/when-i-grow-up/coloring-teddy.js';
import { COLORING_PARTS as CAR_PARTS, createPoliceCarColoring } from '../stories/when-i-grow-up/coloring-police-car.js';
import { COLORING_PARTS as PLANE_PARTS, createPlaneColoring } from '../stories/when-i-grow-up/coloring-plane.js';
import { COLORING_PARTS as DIGGER_PARTS, createDiggerColoring } from '../stories/when-i-grow-up/coloring-digger.js';
import { COLORING_PARTS as ROBOT_PARTS, createRobotColoring } from '../stories/when-i-grow-up/coloring-robot.js';
import { COLORING_PARTS as PIZZA_PARTS, createPizzaColoring } from '../stories/when-i-grow-up/coloring-pizza.js';
import { COLORING_PARTS as TRACTOR_PARTS, createTractorColoring } from '../stories/when-i-grow-up/coloring-tractor.js';
import { COLORING_PARTS as ROCKET_PARTS, createRocketColoring } from '../stories/when-i-grow-up/coloring-rocket.js';
import { COLORING_FLIGHT, COLORING_PARTS as BOARD_PARTS, createBoardColoring } from '../stories/when-i-grow-up/coloring-board.js';
import { createColoringScreen } from '../core/coloring/coloring-screen.js';
import { drawPage, FEATURE, readFigure } from '../core/coloring/drawing.js';
import { createPaintedFigure } from '../core/coloring/paint-texture.js';
import { paintColor } from '../core/coloring/paint.js';
import { measureScene } from './helpers/story-checks.mjs';

const content = createFireTruckColoring({ THREE }), figure = readFigure(THREE, content.figure, content);
const page = drawPage(figure, content.page.height), painted = createPaintedFigure(THREE, figure, page, COLORING_PARTS.length);

test('When I Grow Up offers a drawing in every scene', () => {
  assert.deepEqual(Object.keys(story.coloring), ['firefighter', 'doctor', 'police', 'pilot', 'builder', 'it-engineer', 'chef', 'farmer', 'teacher', 'astronaut']);
  assert.deepEqual(story.scenes.map(scene => scene.id), Object.keys(story.coloring));
  assert.equal(story.scenes[0].id, 'firefighter');
});

test('every part of the truck can be painted, and the drawing is not a thin strip', () => {
  const count = new Map();
  for (const part of page.part) count.set(part, (count.get(part) ?? 0) + 1);
  COLORING_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 500, `${part}: ${count.get(i + 1)}`));
  assert.ok(count.get(FEATURE) > 1000);
  assert.ok(page.width / page.height < 1.3, `${page.width} × ${page.height}`);
});

test('the colors reach every side of it', () => {
  painted.refresh(Uint8Array.from(page.part, part => (part === FEATURE ? 0 : part)));
  const { data, width, height } = painted.texture.image;
  assert.ok(width <= 4096 && height <= 4096, `${width} × ${height}`);
  for (const { mesh, pieceOf } of figure.meshes) {
    const { uv } = mesh.geometry.attributes;
    for (let i = 0; i < uv.count; i += 7) {
      const { part } = figure.pieces[pieceOf[i]];
      if (part === FEATURE) continue;
      const at = (Math.floor(uv.getY(i) * height) * width + Math.floor(uv.getX(i) * width)) * 4;
      const color = [...data.subarray(at, at + 3)];
      // (a corner that sticks out past the drawing may take the white margin)
      assert.ok(String(color) === String(paintColor(part + 1)) || String(color) === '255,255,255', `${mesh.parent.name} ${color}`);
    }
  }
});

test('Play: on its street it sounds the siren, works the ladder and drives, and taps work', () => {
  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene), truck = scene.getObjectByName('Fire truck'), ladder = scene.getObjectByName('Ladder');
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  for (const name of ['Town', 'Fire station', 'Fire truck', 'Coloring beacon glow']) if (name !== 'Fire station') assert.ok(scene.getObjectByName(name), name);
  const shadows = [];
  scene.traverse(node => { if (node.name === 'Coloring fire truck shadow') shadows.push(node); });
  assert.equal(shadows.length, 1);
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));

  // Nothing of the set stands between the camera and the truck, in portrait and landscape.
  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring fire station street').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.5, -.25, 0, .25, .5]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-2, 0, 2]) for (const y of [.5, 1.6, 2.6]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;

  assert.ok(Math.abs(ladder.rotation.x) < .01, 'folded at first');
  run(COLORING_FIRST_ACTION + .8);
  assert.ok(scene.getObjectByName('Coloring beacon glow').visible, 'the siren by itself');
  run(COLORING_ACTION_EVERY + 1.2);
  assert.ok(ladder.rotation.x < -.5, 'then the ladder goes up');
  run(COLORING_ACTION_EVERY - .6);
  let far = 0;
  for (let i = 0; i < 80; i++) { run(.05); far = Math.max(far, Math.hypot(truck.position.x, truck.position.z)); }
  assert.ok(far > 1, 'and it drives');
  run(COLORING_ACTION_EVERY);
  assert.ok(Math.hypot(truck.position.x, truck.position.z) < .01, 'and comes back');

  const at = scene.getObjectByName('Fire truck coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 8), new THREE.Vector3(0, 0, -1));
  const picked = content.pick(ray);
  assert.equal(picked.id, 'fire-truck');
  assert.equal(content.tap(ray), 'fire-truck');
  assert.equal(content.tap(ray), 'fire-truck', 'a second tap while it is busy is safe');
  run(8);
});

test('Teddy: every part can be painted, and in Play he sits on the bed and takes taps', () => {
  const bear = createTeddyColoring({ THREE }), read = readFigure(THREE, bear.figure, bear), drawing = drawPage(read, bear.page.height);
  const count = new Map();
  for (const part of drawing.part) count.set(part, (count.get(part) ?? 0) + 1);
  TEDDY_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 800, `${part}: ${count.get(i + 1)}`));
  assert.ok(count.get(FEATURE) > 500, 'the eyes stay');
  const { image } = createPaintedFigure(THREE, read, drawing, TEDDY_PARTS.length).texture;
  assert.ok(image.width <= 4096 && image.height <= 4096, `${image.width} × ${image.height}`);

  const scene = new THREE.Scene();
  scene.add(bear.object);
  const view = bear.stage(scene), seat = scene.getObjectByName('Teddy');
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) bear.update(.05); scene.updateMatrixWorld(true); };
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));
  assert.ok(scene.getObjectByName('Coloring teddy shadow'));

  // Nothing of the set stands between the camera and Teddy, in portrait and landscape.
  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring clinic').traverseVisible(node => { if (node.isMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.5, -.25, 0, .25, .5]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-.6, 0, .6]) for (const y of [1.2, 1.6, 2]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;

  const [first, every] = [1.5, 6];
  run(first + 3 * .2); // waves by himself
  run(every);
  assert.ok(scene.getObjectByName('Coloring heart').visible, 'then a heart beats');
  run(every - .4);
  let high = 0;
  for (let i = 0; i < 40; i++) { run(.05); high = Math.max(high, seat.position.y); }
  assert.ok(high > .15, 'and he hops');
  run(every - 2);
  assert.ok(Math.abs(seat.position.y) < .001, 'and sits again');

  const at = scene.getObjectByName('Teddy coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 8), new THREE.Vector3(0, 0, -1));
  assert.equal(bear.tap(ray), 'teddy');
  run(6);
});

test('the police car: every part can be painted, and in Play it drives at the crossroads', () => {
  const content = createPoliceCarColoring({ THREE }), read = readFigure(THREE, content.figure, content), drawing = drawPage(read, content.page.height);
  const count = new Map();
  for (const part of drawing.part) count.set(part, (count.get(part) ?? 0) + 1);
  CAR_PARTS.forEach((part, i) => assert.ok(count.get(i + 1) > 900, `${part}: ${count.get(i + 1)}`));
  assert.ok(drawing.width / drawing.height < 2.1, `${drawing.width} × ${drawing.height}`);
  const { image } = createPaintedFigure(THREE, read, drawing, CAR_PARTS.length).texture;
  assert.ok(image.width <= 4096 && image.height <= 4096, `${image.width} × ${image.height}`);

  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene), car = scene.getObjectByName('Police car'), taxi = scene.getObjectByName('Taxi');
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));
  assert.ok(scene.getObjectByName('Coloring police car shadow'));

  // Nothing of the set stands between the camera and the car, in portrait and landscape.
  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName('Coloring crossroads').traverseVisible(node => { if (node.isMesh && !node.isInstancedMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.5, -.25, 0, .25, .5]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of [-1, 0, 1]) for (const y of [.5, 1, 1.5]) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;

  run(1.5 + .8);
  assert.ok(scene.getObjectByName('Coloring beacon glow').visible, 'the siren by itself');
  run(7 - .8);
  const before = taxi.position.x;
  run(4);
  assert.ok(taxi.position.x < -4 && taxi.position.x - before < 20, `then the traffic waits: ${taxi.position.x}`);
  run(3);
  let far = 0;
  for (let i = 0; i < 100; i++) { run(.05); far = Math.max(far, Math.hypot(car.position.x, car.position.z)); }
  assert.ok(far > 1, 'and it drives');
  run(3);
  assert.ok(Math.hypot(car.position.x, car.position.z) < .01, 'and comes back');

  const at = scene.getObjectByName('Police car coloring hit area').getWorldPosition(new THREE.Vector3());
  ray.set(at.clone().setZ(at.z + 8), new THREE.Vector3(0, 0, -1));
  assert.equal(content.tap(ray), 'police-car');
  run(8);
});

/** A drawing with every part big enough to paint, and its Play: set, budget, a clear view and taps. */
function check(create, parts, { id, set, shadow, smallest, sides, heights, hit }) {
  const content = create({ THREE }), read = readFigure(THREE, content.figure, content), drawing = drawPage(read, content.page.height);
  const count = new Map();
  for (const part of drawing.part) count.set(part, (count.get(part) ?? 0) + 1);
  parts.forEach((part, i) => assert.ok(count.get(i + 1) > smallest, `${part}: ${count.get(i + 1)}`));
  assert.ok(drawing.width / drawing.height < 2.1, `${drawing.width} × ${drawing.height}`);
  const { image } = createPaintedFigure(THREE, read, drawing, parts.length).texture;
  assert.ok(image.width <= 4096 && image.height <= 4096, `${image.width} × ${image.height}`);

  const scene = new THREE.Scene();
  scene.add(content.object);
  const view = content.stage(scene);
  const run = seconds => { for (let t = 0; t < seconds - 1e-6; t += .05) content.update(.05); scene.updateMatrixWorld(true); };
  const budget = measureScene(scene);
  assert.ok(budget.meshes <= 700 && budget.triangles <= 500000, JSON.stringify(budget));
  if (shadow) assert.ok(scene.getObjectByName(shadow));

  scene.updateMatrixWorld(true);
  const scenery = [], ray = new THREE.Raycaster(), eye = new THREE.Vector3(), point = new THREE.Vector3(), way = new THREE.Vector3();
  scene.getObjectByName(set).traverseVisible(node => { if (node.isMesh && !node.isInstancedMesh && node.material.visible) scenery.push(node); });
  for (const aspect of [.46, 1.78]) for (const angle of [-.5, -.25, 0, .25, .5]) {
    const far = Math.max(view.height, view.width / aspect) / 2 / Math.tan(view.fov * Math.PI / 360);
    eye.set(view.target[0] + Math.sin(angle) * far, view.target[1] + view.rise, view.target[2] + Math.cos(angle) * far);
    for (const side of sides) for (const y of heights) {
      point.set(view.target[0] + side * Math.cos(angle), y, view.target[2] - side * Math.sin(angle));
      way.subVectors(point, eye);
      ray.far = way.length() - .1;
      ray.set(eye, way.normalize());
      const [blocked] = ray.intersectObjects(scenery, false);
      assert.ok(!blocked, `${aspect}/${angle}/${side}/${y}: ${blocked?.object.parent.name} at ${blocked?.point.toArray()}`);
    }
  }
  ray.far = Infinity;

  return { content, scene, run, tap() {
    const at = scene.getObjectByName(hit).getWorldPosition(new THREE.Vector3());
    ray.set(at.clone().add(new THREE.Vector3(.01, .013, 12)), new THREE.Vector3(0, 0, -1)); // (not through a corner of the sphere)
    assert.equal(content.tap(ray), id);
  } };
}

test('the plane: every part can be painted, and in Play it spins its propeller and hops', () => {
  const { scene, run, tap } = check(createPlaneColoring, PLANE_PARTS, { id: 'plane', set: 'Coloring airport', shadow: 'Coloring plane shadow', smallest: 2000, sides: [-2, 0, 2], heights: [.6, 1.5, 2.4], hit: 'Plane coloring hit area' });
  const plane = scene.getObjectByName('Plane'), rotor = scene.getObjectByName('Coloring propeller');
  assert.equal(scene.getObjectByName('Coloring plane lean').rotation.x, 0, 'level in Play');
  run(1.5 + 1.5);
  assert.ok(rotor.rotation.z > 5, 'the engine by itself');
  run(7 + 7 - 1.5);
  let high = 0;
  for (let i = 0; i < 100; i++) { run(.05); high = Math.max(high, plane.position.y); }
  assert.ok(high > 1, 'and a hop');
  run(3);
  assert.ok(Math.abs(plane.position.y) < .001, 'and lands');
  tap();
  run(5);
});

test('the digger: every part can be painted, and in Play it scoops and drives', () => {
  const { scene, run, tap } = check(createDiggerColoring, DIGGER_PARTS, { id: 'digger', set: 'Coloring building site', shadow: 'Coloring digger shadow', smallest: 2000, sides: [-1.5, 0, 1.5], heights: [.6, 1.4, 2.2], hit: 'Digger coloring hit area' });
  const digger = scene.getObjectByName('Digger'), boom = scene.getObjectByName('Digger boom');
  const start = digger.position.clone(), folded = boom.rotation.x;
  let lifted = 0;
  for (let i = 0; i < 90; i++) { run(.05); lifted = Math.max(lifted, boom.rotation.x - folded); }
  assert.ok(lifted > .2, 'it scoops by itself');
  run(7 + 7 - 4.5);
  let far = 0;
  for (let i = 0; i < 100; i++) { run(.05); far = Math.max(far, digger.position.distanceTo(start)); }
  assert.ok(far > .8, 'and it drives');
  run(3);
  assert.ok(digger.position.distanceTo(start) < .01, 'and comes back');
  tap();
  run(6);
});

test('the robot: every part can be painted, and in Play it dances and spins in its lab', () => {
  const { scene, run, tap } = check(createRobotColoring, ROBOT_PARTS, { id: 'robot', set: 'Coloring robot lab', shadow: 'Coloring robot shadow', smallest: 2000, sides: [-.5, 0, .5], heights: [.4, 1, 1.6], hit: 'Robot coloring hit area' });
  const robot = scene.getObjectByName('Robot'), body = scene.getObjectByName('Robot body');
  const rest = robot.rotation.y;
  let high = 0, turned = 0;
  for (let i = 0; i < 90; i++) { run(.05); high = Math.max(high, body.position.y); }
  assert.ok(high > .05, 'it dances by itself');
  run(7 - 4.5);
  for (let i = 0; i < 90; i++) { run(.05); turned = Math.max(turned, robot.rotation.y - rest); }
  assert.ok(turned > 3, 'then it spins');
  run(9);
  assert.ok(Math.abs(robot.rotation.y - rest) < .01, 'and faces front again');
  tap();
  run(6);
});

test('the pizza: every part can be painted, and in Play it spins and is tossed in the kitchen', () => {
  const { scene, run, tap } = check(createPizzaColoring, PIZZA_PARTS, { id: 'pizza', set: 'Coloring kitchen', shadow: 'Coloring pizza shadow', smallest: 2000, sides: [-.5, 0, .5], heights: [1.3, 1.6, 2], hit: 'Pizza coloring hit area' });
  const disc = scene.getObjectByName('Coloring pizza disc');
  run(1.5 + 1.5);
  assert.ok(disc.rotation.y > 2, 'it spins by itself');
  run(7 - 1.5);
  let high = 0;
  for (let i = 0; i < 70; i++) { run(.05); high = Math.max(high, disc.position.y); }
  assert.ok(high > .7, 'then it is tossed');
  run(5);
  assert.ok(scene.getObjectByName('Coloring heart').visible, 'and loved');
  run(3);
  assert.equal(disc.position.y, 0);
  tap();
  run(5);
});

test('the tractor: every part can be painted, without its trailer, and in Play it drives on the farm', () => {
  const { scene, run, tap } = check(createTractorColoring, TRACTOR_PARTS, { id: 'tractor', set: 'Coloring farm', shadow: 'Coloring tractor shadow', smallest: 2000, sides: [-1, 0, 1], heights: [.5, 1.2, 1.9], hit: 'Tractor coloring hit area' });
  const tractor = scene.getObjectByName('Tractor');
  assert.equal(scene.getObjectByName('Trailer').visible, false);
  let far = 0;
  for (let i = 0; i < 90; i++) { run(.05); far = Math.max(far, tractor.position.x); }
  assert.ok(far > .4, 'it drives by itself');
  run(20);
  tap();
  run(5);
});

test('the rocket: every part can be painted, and in Play it blasts up and comes back in space', () => {
  const { scene, run, tap } = check(createRocketColoring, ROCKET_PARTS, { id: 'rocket', set: 'Coloring space', smallest: 2000, sides: [-.3, 0, .6], heights: [1, 2.2, 3.4], hit: 'Rocket coloring hit area' });
  const rocket = scene.getObjectByName('Toy rocket');
  let high = 0;
  for (let i = 0; i < 90; i++) { run(.05); high = Math.max(high, rocket.position.y); }
  assert.ok(high > 2, 'it blasts off by itself');
  run(2);
  assert.ok(Math.abs(rocket.position.y) < .1, 'and comes back');
  run(14);
  tap();
  run(5);
});

test('the teacher drawing: every part can be painted, and in Play the creatures fly round and back', () => {
  const { content, scene, run } = check(createBoardColoring, BOARD_PARTS, { id: 'bird', set: 'Coloring classroom', smallest: 1500, sides: [-.6, 0, .6], heights: [1, 2, 2.9], hit: 'bird coloring hit area' });
  assert.equal(scene.getObjectByName('Blackboard'), undefined, 'the room keeps only this board');
  assert.ok(scene.getObjectByName('Coloring blackboard'), 'Play has the board behind them');
  const [bird, butterfly, fish] = ['Coloring bird', 'Coloring butterfly', 'Coloring fish'].map(name => scene.getObjectByName(name));
  const home = [bird, butterfly, fish].map(one => one.position.clone());
  const away = (one, i) => one.position.distanceTo(home[i]);
  run(1.5 + COLORING_FLIGHT / 2);
  assert.ok(away(bird, 0) > 3 && away(butterfly, 1) === 0, `the bird first: ${away(bird, 0)}`);
  run(COLORING_FLIGHT);
  assert.equal(away(bird, 0), 0, 'and back in its place');
  const at = scene.getObjectByName('fish coloring hit area').getWorldPosition(new THREE.Vector3());
  const ray = new THREE.Raycaster(at.clone().add(new THREE.Vector3(.01, .013, 12)), new THREE.Vector3(0, 0, -1));
  assert.equal(content.tap(ray), 'fish', 'a tap sends that one');
  run(COLORING_FLIGHT / 2);
  assert.ok(away(fish, 2) > 3);
  run(COLORING_FLIGHT / 2 + .2);
  assert.equal(away(fish, 2), 0);

  const calm = createBoardColoring({ THREE, reducedMotion: () => true }), room = new THREE.Scene();
  room.add(calm.object);
  calm.stage(room);
  for (let i = 0; i < 70; i++) calm.update(.05);
  assert.equal(room.getObjectByName('Coloring bird').position.distanceTo(home[0]), 0, 'no flight with reduced motion');
});

test('two drawings get ‹ and ›: each keeps its paint, and Back still leaves once', async () => {
  const make = () => Object.assign({ hidden: true, dataset: {}, style: {}, attributes: {}, listeners: {}, children: [], clientWidth: 400, clientHeight: 800 }, {
    setAttribute(name, value) { this.attributes[name] = value; }, toggleAttribute() {},
    addEventListener(name, run) { (this.listeners[name] ??= []).push(run); },
    fire(name, event) { for (const run of this.listeners[name] ?? []) run({ preventDefault() {}, ...event }); },
    append(...added) { this.children.push(...added); }, focus() {},
    getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }),
  });
  const parts = new Map();
  const root = Object.assign(make(), { ownerDocument: { createElement: make }, querySelector(id) { return parts.get(id) ?? parts.set(id, make()).get(id); } });
  const $ = id => root.querySelector(id);
  let closed = 0, at = 0;
  const screen = createColoringScreen({ THREE, root, view: { renderer: { renderLists: { dispose() {} } } }, painted: async () => {}, onClose: () => closed++ });
  const choice = { label: () => `${at + 1}/2`, turn(step) { at = (at + step + 2) % 2; return [`truck-${at}`, createFireTruckColoring]; } };
  await screen.open('truck-0', createFireTruckColoring, choice);
  assert.equal($('#coloring-models').hidden, false);
  assert.equal($('#coloring-model-name').textContent, '1/2');
  const first = screen.paint.paint;
  $('#coloring-model-next').fire('click');
  await new Promise(resolve => setTimeout(resolve));
  assert.equal($('#coloring-model-name').textContent, '2/2');
  assert.notEqual(screen.paint.paint, first);
  $('#coloring-model-prev').fire('click');
  await new Promise(resolve => setTimeout(resolve));
  assert.equal(screen.paint.paint, first, 'the same paint again');
  assert.equal(closed, 0);
  $('#coloring-back').fire('click');
  assert.equal(closed, 1);
  await screen.open('truck-0', createFireTruckColoring);
  assert.equal($('#coloring-models').hidden, true, 'one drawing needs no arrows');
  screen.close();

  // The excavator is wider than tall: it takes the full height and scrolls sideways.
  const bar = $('#coloring-scroll-x'), canvas = $('#coloring-paint'), rect = () => ({ left: 0, top: 0, width: 400, height: 40 });
  bar.getBoundingClientRect = rect;
  await screen.open('digger', createDiggerColoring);
  assert.equal(bar.style.visibility, '');
  assert.equal($('#coloring-scroll').style.visibility, 'hidden');
  assert.equal(canvas.style.height, '800px');
  const width = parseFloat(canvas.style.width), middle = parseFloat(canvas.style.left);
  assert.ok(width > 400 && Math.abs(middle - (400 - width) / 2) < .01, 'starts at its middle');
  bar.fire('keydown', { key: 'End' });
  assert.ok(Math.abs(parseFloat(canvas.style.left) - (400 - width)) < .01);
  screen.close();
  screen.close();
});
