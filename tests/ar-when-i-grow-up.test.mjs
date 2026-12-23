import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/when-i-grow-up/index.js';
import { AR_TRUCK_CYCLE, AR_TRUCK_LENGTH, AR_TRUCK_STEPS as S, createFireTruckAR } from '../stories/when-i-grow-up/ar-fire-truck.js';
import { AR_SYRINGE_CYCLE, AR_SYRINGE_HEIGHT, AR_SYRINGE_STEPS as D, SYRINGE, createSyringeAR } from '../stories/when-i-grow-up/ar-syringe.js';
import { AR_POLICE_CYCLE, AR_POLICE_HEIGHT, AR_POLICE_STEPS as P, createPoliceAR } from '../stories/when-i-grow-up/ar-police.js';
import { AR_PILOT_CYCLE, AR_PILOT_HEIGHT, AR_PILOT_STEPS as F, AR_PLANE_SPAN, createPilotAR } from '../stories/when-i-grow-up/ar-pilot.js';
import { AR_BUILDER_HEIGHT, AR_DIGGER_CYCLE, AR_DIGGER_LENGTH, AR_DIGGER_STEPS as B, AR_HEAPS, createDiggerAR } from '../stories/when-i-grow-up/ar-digger.js';
import { AR_ENGINEER_HEIGHT, AR_ROBOT_CYCLE, AR_ROBOT_STEPS as R, createRobotAR } from '../stories/when-i-grow-up/ar-robot.js';
import { AR_CHEF_CYCLE, AR_CHEF_HEIGHT, AR_CHEF_STEPS as C, createChefAR } from '../stories/when-i-grow-up/ar-chef.js';
import { AR_BED, AR_FARMER_CYCLE, AR_FARMER_HEIGHT, AR_FARMER_STEPS as G, createFarmerAR } from '../stories/when-i-grow-up/ar-farmer.js';
import { AR_BOARD, AR_TEACHER_CYCLE, AR_TEACHER_HEIGHT, AR_TEACHER_STEPS as L, createTeacherAR } from '../stories/when-i-grow-up/ar-teacher.js';
import { AR_ASTRONAUT_CYCLE, AR_ASTRONAUT_HEIGHT, AR_ASTRONAUT_STEPS as A, AR_FLAG, createAstronautAR } from '../stories/when-i-grow-up/ar-astronaut.js';

const STEP = 1 / 30, middle = ([a, b]) => (a + b) / 2;
const CREW = ['Fire truck driver', 'AR firefighter with the hose', 'AR firefighter on the roof', 'AR firefighter in the basket'];
function setup({ create = createFireTruckAR, ...options } = {}) {
  const content = create({ THREE, ...options }), { object } = content;
  const find = name => object.getObjectByName(name), at = name => find(name).getWorldPosition(new THREE.Vector3());
  const box = (node, skip = () => false) => {
    const bounds = new THREE.Box3();
    (function visit(n) { if (!n.visible || skip(n)) return; if (n.isMesh && !n.isInstancedMesh) { n.geometry.computeBoundingBox(); bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld)); } n.children.forEach(visit); })(node);
    return bounds;
  };
  let clock = 0;
  const to = (time, visit = () => {}) => {
    while (clock < time - 1e-6) { content.update(STEP); clock += STEP; object.updateMatrixWorld(true); visit(clock); }
  };
  object.updateMatrixWorld(true);
  return { content, object, find, at, box, to };
}

test('every AR model belongs to a scene and has its own wording', () => {
  const ids = story.scenes.map(scene => scene.id);
  assert.ok(story.arModels.firefighter);
  for (const id of Object.keys(story.arModels)) {
    assert.ok(ids.includes(id), id);
    assert.ok(story.arText[id].character && story.arText[id].place, `${id}: wording`);
  }
});

test('the truck is one meter long on the real floor, with a driver and three firefighters', () => {
  const { content, object, find, at, box } = setup();
  const size = box(find('Fire truck'), node => CREW.includes(node.name));
  assert.ok(Math.abs(size.max.z - size.min.z - AR_TRUCK_LENGTH) < .03, `${size.max.z - size.min.z} m`);
  assert.ok(Math.abs(size.min.y) < .01 && Math.abs(size.max.z + size.min.z) < .03, 'on the floor, in the middle');
  for (const name of CREW) assert.ok(find(name), name);
  const roof = 1.66 / 6.3;
  for (const name of CREW.slice(1)) assert.ok(at(name).y > roof, `${name} stands on the truck`);
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) meshes++; });
  assert.ok(meshes < 400, `${meshes} meshes`);
});

test('water and ladder take turns, and everything moves smoothly', () => {
  const { find, at, to } = setup();
  const jet = find('Water jet'), low = at('Rescue basket').y;
  let last = CREW.map(at), highest = 0, sprayed = 0;
  to(AR_TRUCK_CYCLE + 1, clock => {
    const y = at('Rescue basket').y;
    highest = Math.max(highest, y);
    if (jet.visible) { sprayed += STEP; assert.ok(y < low + .02, `ladder down while spraying at ${clock.toFixed(1)}`); }
    CREW.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .03, `${name} at ${clock.toFixed(2)}`); last[i] = now; });
  });
  assert.ok(sprayed > 7 && sprayed < 13, `${sprayed} s of water`);
  assert.ok(highest > .95, `basket at ${highest} m`);
  assert.ok(Math.abs(at('Rescue basket').y - low) < .01, 'down again');
});

test('the water leaves the nozzle and lands on the floor beside the truck', () => {
  const { object, find, to } = setup();
  to(middle(S.spray));
  const jet = find('Water jet'), figure = find('AR fire crew');
  const nozzle = find(CREW[1]).getObjectByName('Nozzle tip'), tip = nozzle.getWorldPosition(new THREE.Vector3());
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), drops = [];
  for (let i = 0; i < jet.count; i++) { jet.getMatrixAt(i, m); drops.push(p.setFromMatrixPosition(m).applyMatrix4(figure.matrixWorld).clone()); }
  assert.ok(Math.min(...drops.map(d => d.distanceTo(tip))) < .03, 'from the nozzle');
  const lowest = drops.reduce((a, b) => (b.y < a.y ? b : a));
  assert.ok(lowest.y > -.04 && lowest.y < .08 && lowest.x < -.4, `lands at ${lowest.toArray().map(v => v.toFixed(2))}`);
  // The nozzle points where the water goes.
  const ahead = nozzle.localToWorld(new THREE.Vector3(0, 0, 1)).sub(tip).setY(0).normalize();
  assert.ok(ahead.dot(lowest.clone().sub(tip).setY(0).normalize()) > .9);
  assert.ok(object.visible);
});

test('ladder and basket never pass through the crew on the roof', () => {
  const { find, box, to } = setup();
  const riderless = node => node.name === CREW[3], roof = CREW.slice(1, 3);
  let frame = 0;
  to(AR_TRUCK_CYCLE, clock => {
    if (frame++ % 6 || clock < S.up[0] || clock > S.down[1]) return;
    // Helmet and body as a slim box; the rungs as points along the ladder.
    const basket = box(find('Rescue basket'), riderless), ladder = find('Ladder'), upper = find('Upper ladder');
    for (const name of roof) {
      const feet = find(name).getWorldPosition(new THREE.Vector3());
      const body = new THREE.Box3(feet.clone().add(new THREE.Vector3(-.04, 0, -.04)), feet.clone().add(new THREE.Vector3(.04, .33, .04)));
      assert.ok(!basket.intersectsBox(body), `${name}: basket at ${clock.toFixed(1)}`);
      for (const [part, half] of [[ladder, .365], [upper, .275]]) for (const x of [-half, half]) for (let z = 0; z <= 3.2; z += .1)
        assert.ok(!body.containsPoint(part.localToWorld(new THREE.Vector3(x, 0, z))), `${name}: ladder at ${clock.toFixed(1)}`);
    }
  });
});

test('the hose runs past the firefighter, not through her, and the driver keeps his arms under the roof', () => {
  const { find, at, to } = setup();
  const hose = find('AR hose'), figure = find('AR fire crew'), m = new THREE.Matrix4(), p = new THREE.Vector3();
  const hand = find(CREW[0]).getObjectByName('rightWrist'), roof = 2.46 / 6.3;
  to(AR_TRUCK_CYCLE, clock => {
    const her = at(CREW[1]);
    for (let i = 0; i < hose.count; i++) {
      hose.getMatrixAt(i, m);
      p.setFromMatrixPosition(m).applyMatrix4(figure.matrixWorld);
      assert.ok(Math.hypot(p.x - her.x, p.z - her.z) > .036, `piece ${i} at ${clock.toFixed(1)}`);
      assert.ok(p.y > 1.7 / 6.3, 'above the roof');
    }
    assert.ok(hand.getWorldPosition(p).y < roof, `hand at ${p.y} m, ${clock.toFixed(1)}`);
  });
});

test('with reduced motion the beacons rest and the ladder does not turn', () => {
  const { find, to } = setup({ reducedMotion: () => true });
  const yaw = find('Ladder turntable').rotation.y;
  to(AR_TRUCK_CYCLE, () => {
    assert.equal(find('Ladder turntable').rotation.y, yaw);
    assert.equal(find('Beacon mirror').rotation.y, 0);
  });
});

const floating = mesh => { const m = new THREE.Matrix4(); let n = 0; for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); if (m.elements[0] || m.elements[5]) n++; } return n; };

test('syringe: 1.2 m tall on the floor, smiling, without a needle', () => {
  const { content, object, find, box } = setup({ create: createSyringeAR });
  const size = box(find('AR friendly syringe'));
  assert.ok(Math.abs(size.max.y - AR_SYRINGE_HEIGHT) < .03 && size.min.y > -.005 && size.min.y < .02, `${size.min.y} to ${size.max.y} m`);
  const wand = box(find('AR bubble wand'));
  assert.ok(wand.max.x - wand.min.x > .15 && wand.max.y > size.max.y - .01, 'a round wand is its highest point');
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name)); } });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('syringe: bubbles, then a hug with hearts, then stars, and all is smooth', () => {
  const { find, at, to } = setup({ create: createSyringeAR });
  const [bubbles, hearts, stars] = ['AR bubbles', 'AR hearts', 'AR stars'].map(find), seen = { bubbles: 0, hearts: 0, stars: 0 };
  const names = ['AR syringe barrel', 'leftWrist', 'rightWrist', 'head'];
  let last = names.map(at);
  to(AR_SYRINGE_CYCLE + 1, clock => {
    if (clock < D.bubbles[0]) assert.equal(floating(bubbles) + floating(hearts) + floating(stars), 0);
    if (clock < D.hug[0]) seen.bubbles = Math.max(seen.bubbles, floating(bubbles));
    if (clock > D.hug[0] && clock < D.hug[1]) seen.hearts = Math.max(seen.hearts, floating(hearts));
    if (clock > D.stars[0]) seen.stars = Math.max(seen.stars, floating(stars));
    if (clock < D.stars[0]) assert.equal(floating(stars), 0);
    names.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .05, `${name} moved ${now.distanceTo(last[i])} at ${clock.toFixed(2)}`); last[i] = now; });
  });
  assert.ok(seen.bubbles > 10 && seen.hearts > 1 && seen.stars > 10, JSON.stringify(seen));
});

test('syringe: the doctor holds it without his arms or head going through', () => {
  const { find, at, to } = setup({ create: createSyringeAR });
  const scale = AR_SYRINGE_HEIGHT / SYRINGE.top, axis = SYRINGE.x * scale, radius = SYRINGE.radius * scale;
  let hugging = 0;
  to(AR_SYRINGE_CYCLE, clock => {
    for (const side of ['left', 'right']) {
      const joints = ['Shoulder', 'Elbow', 'Wrist'].map(part => at(side + part));
      for (let i = 0; i < 2; i++) for (let k = 0; k <= 1; k += .1) {
        const p = joints[i].clone().lerp(joints[i + 1], k), gap = Math.hypot(p.x - axis, p.z) - radius;
        assert.ok(gap > .012, `${side} arm ${i} ${gap.toFixed(3)} at ${clock.toFixed(1)}`);
      }
    }
    const head = at('head');
    assert.ok(Math.hypot(head.x - axis, head.z) > radius + .07, `head at ${clock.toFixed(1)}`);
    assert.ok(at('leftWrist').z < 0, 'one arm behind it all the time');
    if (clock > D.hug[0] + 1.2 && clock < D.hug[1] - 1.2) { hugging++; assert.ok(at('rightWrist').z > .1 && Math.hypot(at('rightWrist').x - axis, at('rightWrist').z) < radius + .08, 'the other in front'); }
  });
  assert.ok(hugging > 50);
  assert.ok(find('AR syringe glass').material.transparent);
});

test('syringe: with reduced motion it does not hop', () => {
  const { find, to } = setup({ create: createSyringeAR, reducedMotion: () => true });
  to(AR_SYRINGE_CYCLE, () => assert.equal(find('AR friendly syringe').position.y, 0));
});

test('police: one meter tall, all alone on the floor', () => {
  const { content, object, box } = setup({ create: createPoliceAR });
  const size = box(object, node => /shadow$/.test(node.name));
  assert.ok(Math.abs(size.max.y - AR_POLICE_HEIGHT) < .03 && Math.abs(size.min.y) < .01, `${size.min.y} to ${size.max.y} m`);
  assert.ok(size.max.x - size.min.x < .6, 'nothing beside him');
  assert.equal(content.onTap, undefined);
  object.traverse(node => assert.ok(!/hit area/.test(node.name), node.name));
});

test('police: his signals can be read, smooth and clear of his face, with his feet in place', () => {
  const { at, box, find, to } = setup({ create: createPoliceAR });
  const joints = ['leftElbow', 'rightElbow', 'leftWrist', 'rightWrist', 'head'], feet = ['leftAnkle', 'rightAnkle'];
  const frameIn = ([a, b]) => Math.round((a + b) / 2 / STEP) * STEP; // on a frame
  const home = feet.map(at), shoulder = at('leftShoulder').y, reach = { right: [9, -9], left: [9, -9] };
  let last = joints.map(at);
  to(AR_POLICE_CYCLE + 1, clock => {
    joints.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .035, `${name} at ${clock.toFixed(2)}`); last[i] = now; });
    feet.forEach((name, i) => assert.ok(at(name).distanceTo(home[i]) < .012, `${name} at ${clock.toFixed(2)}`));
    const [left, right, head] = [at('leftWrist'), at('rightWrist'), at('head')];
    const middle = head.clone().setY(head.y + .05); // the middle of his face
    if (clock < P.salute[0]) for (const hand of [left, right]) assert.ok(hand.distanceTo(middle) > .1, `hand on his face at ${clock.toFixed(2)}`);
    if (Math.abs(clock - frameIn(P.halt)) < STEP / 2) assert.ok(right.z > .2 && right.y > shoulder - .02 && find('Whistle').visible === false, 'a hand held up in front');
    if (Math.abs(clock - frameIn(P.wide)) < STEP / 2) assert.ok(left.x > .3 && right.x < -.3, 'both arms out');
    for (const [step, name, pointing, beckoning] of [[P.fromRight, 'right', left.x, -right.x], [P.fromLeft, 'left', -right.x, left.x]]) {
      if (clock < step[0] + 1 || clock > step[1] - 1) continue;
      assert.ok(pointing > .3, 'one arm shows the way');
      reach[name] = [Math.min(reach[name][0], beckoning), Math.max(reach[name][1], beckoning)];
    }
  });
  for (const [near, far] of Object.values(reach)) assert.ok(far - near > .15, `the other waves them on: ${near} to ${far}`);
  assert.ok(box(find('Police cap')).max.y > .95);
});

test('pilot: the plane stands parked on its wheels, the pilot beside it and clear of it', () => {
  const { content, object, find, at, box, to } = setup({ create: createPilotAR });
  const plane = box(find('Plane')), scale = AR_PLANE_SPAN / 12.7;
  assert.ok(Math.abs(plane.max.x - plane.min.x - AR_PLANE_SPAN) < .05, `${plane.max.x - plane.min.x} m wide`);
  assert.ok(Math.abs(plane.min.y) < .01 && Math.abs(plane.max.z + plane.min.z) < .06, 'on the floor, in the middle');
  const person = box(find('Pilot'));
  assert.ok(Math.abs(person.max.y - AR_PILOT_HEIGHT) < .04, `pilot ${person.max.y} m`);
  assert.ok(person.min.z > plane.max.z - (4.6 - 2) * scale, 'in front of the wing');
  assert.ok(person.min.x > 1.35 * scale, 'clear of the hull and the propeller');
  const block = box(find('AR wheel block'));
  assert.ok(Math.abs(block.min.y) < .001 && block.max.y > .015, 'the blocks lie flat');
  assert.ok(Math.abs(at('Pilot').y) < .002, 'the pilot stands on the floor');
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name), node.name); } });
  assert.ok(meshes < 260, `${meshes} meshes`);
  const parts = ['Plane', 'Propeller', 'Plane tilt'].map(find), before = parts.map(part => part.matrixWorld.toArray().join());
  const blade = () => { const m = new THREE.Matrix4(); find('Propeller').getMatrixAt(0, m); return m.elements.join(); }, still = blade();
  const names = ['leftWrist', 'rightWrist', 'head'];
  let last = names.map(at);
  to(AR_PILOT_CYCLE + 1, clock => {
    names.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .02, `${name} at ${clock.toFixed(2)}`); last[i] = now; });
    // The hull is 1 wide on either side and the propeller 1.3; the wing begins at z 1.75.
    const x = at('rightWrist').x / scale;
    assert.ok(x > 1.5, `hand at ${x}`);
  });
  assert.equal(blade(), still, 'the propeller rests');
  parts.forEach((part, i) => assert.equal(part.matrixWorld.toArray().join(), before[i], part.name));
});

test('pilot: an open arm shows the plane', () => {
  const { at, to } = setup({ create: createPilotAR });
  to(middle(F.show));
  assert.ok(at('rightShoulder').x - at('rightWrist').x > .07, 'toward the plane');
});

test('digger: small on the floor with the builder beside it, as tall as the digger', () => {
  const { content, object, find, at, box } = setup({ create: createDiggerAR });
  const scale = AR_DIGGER_LENGTH / 5, digger = box(find('Digger')), builder = box(find('Builder'));
  const length = box(find('Digger cab')).max.z - digger.min.z;
  assert.ok(Math.abs(length - AR_DIGGER_LENGTH) < .04, `${length} m long`);
  assert.ok(Math.abs(at('Digger driver').y - .51 * scale) < .002, 'the driver sits as in the scene');
  assert.ok(digger.min.y > -.003 && digger.min.y < .01, `on the floor: ${digger.min.y}`);
  assert.ok(Math.abs(builder.max.y - AR_BUILDER_HEIGHT) < .05 && Math.abs(at('Builder').y) < .002, `${builder.max.y} m`);
  assert.ok(builder.max.x < -1.7 * scale, 'clear of the turning cab');
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name), node.name); } });
  assert.ok(meshes < 300, `${meshes} meshes`);
});

test('digger: it scoops from one heap and tips the soil onto the other, smoothly and above the floor', () => {
  const { find, at, box, to } = setup({ create: createDiggerAR });
  const scale = AR_DIGGER_LENGTH / 5, figure = find('AR building site'), bucket = find('Digger bucket'), soil = find('Soil');
  const local = name => figure.worldToLocal(at(name)), names = ['Digger bucket', 'Digger stick', 'leftWrist', 'rightWrist'];
  names.forEach(name => assert.ok(find(name), name));
  let last = names.map(at), full = 0, dumped = null, lowest = 9;
  to(AR_DIGGER_CYCLE + 1, clock => {
    names.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .02, `${name} moved ${now.distanceTo(last[i])} at ${clock.toFixed(2)}`); last[i] = now; });
    const low = box(bucket).min.y;
    lowest = Math.min(lowest, low);
    assert.ok(low > -.002, `bucket at ${low} m, ${clock.toFixed(2)}`);
    if (soil.scale.x > .26 && !full) { full = clock; const p = local('Digger bucket'); assert.ok(Math.hypot(p.x - AR_HEAPS.front[0], p.z + .3 - AR_HEAPS.front[1]) < .5, 'full at the heap in front'); }
    if (full && dumped === null && soil.scale.x < .05) dumped = figure.worldToLocal(soil.getWorldPosition(new THREE.Vector3()));
  });
  assert.ok(lowest < .3 * scale, `it reaches down to ${lowest / scale}`);
  assert.ok(full && dumped && Math.hypot(dumped.x - AR_HEAPS.side[0], dumped.z - AR_HEAPS.side[1]) < .6, `emptied at ${dumped?.toArray()}`);
  assert.ok(dumped.y > .8, 'above the heap');
});

test('digger: the builder points at the heap while it digs', () => {
  const { find, to } = setup({ create: createDiggerAR });
  to(middle(B.point));
  const arm = part => find('Builder').getObjectByName(part).getWorldPosition(new THREE.Vector3()), way = arm('leftWrist').sub(arm('leftShoulder'));
  assert.ok(way.x > .06 && way.z > .03, way.toArray().join());
});

test('robot: smaller than the engineer, both on the floor, with a laptop in her hands', () => {
  const { content, object, find, at, box } = setup({ create: createRobotAR });
  const engineer = box(find('IT engineer')), robot = box(find('Robot')), laptop = box(find('AR laptop'));
  assert.ok(Math.abs(engineer.max.y - AR_ENGINEER_HEIGHT) < .06 && Math.abs(engineer.min.y) < .01, `${engineer.min.y} to ${engineer.max.y} m`);
  assert.ok(robot.max.y < .75 * engineer.max.y && Math.abs(robot.min.y) < .01, `robot ${robot.min.y} to ${robot.max.y} m`);
  assert.ok(robot.min.x > engineer.max.x, 'beside each other');
  assert.ok(laptop.max.y < at('head').y + .02, `her face stays free: ${laptop.max.y} and ${at('head').y}`);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name), node.name); } });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('robot: she types, the code flies over, and then it dances; all smooth', () => {
  const { find, at, box, to } = setup({ create: createRobotAR });
  const names = ['Robot head', 'Robot arm', 'AR laptop', 'leftWrist', 'rightWrist', 'head'], bits = find('AR code bits'), body = find('Robot body');
  const chest = at('chest').z;
  let last = names.map(at), sent = 0, danced = 0, turned = 0;
  to(AR_ROBOT_CYCLE + 1, clock => {
    names.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .035, `${name} moved ${now.distanceTo(last[i])} at ${clock.toFixed(2)}`); last[i] = now; });
    const near = at('leftWrist').distanceTo(at('AR laptop'));
    assert.ok(near < .13, `the laptop stays in her hand: ${near}`);
    assert.ok(box(find('AR laptop')).min.z > chest + .06, 'and in front of her');
    if (!sent && floating(bits) > 5) sent = clock;
    if (!danced && body.position.y > .05) danced = clock;
    turned = Math.max(turned, find('Robot').rotation.y);
    if (body.position.y > .02) assert.ok(clock > R.dance[0] && clock < R.dance[1] || clock > R.danceAgain[0] && clock < R.danceAgain[1], `still at ${clock}`);
  });
  assert.ok(sent > R.type[0] && danced > sent, `code at ${sent}, dance at ${danced}`);
  assert.ok(turned > 6, 'a whole twirl');
});

test('robot: with reduced motion it does not twirl or sway', () => {
  const { find, to } = setup({ create: createRobotAR, reducedMotion: () => true });
  const yaw = find('Robot').rotation.y;
  to(AR_ROBOT_CYCLE, () => assert.ok(find('Robot').rotation.y === yaw && find('Robot').position.x === 0));
});

test('chef: one meter tall on the floor', () => {
  const { content, object, find, box } = setup({ create: createChefAR });
  const size = box(find('Chef'));
  assert.ok(Math.abs(size.max.y - AR_CHEF_HEIGHT) < .03 && Math.abs(size.min.y) < .01, `${size.min.y} to ${size.max.y} m`);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name), node.name); } });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('chef: dough and pizza fly up and come back to his hands, never through his hat or tummy', () => {
  const { object, find, at, to } = setup({ create: createChefAR });
  const scale = find('AR kitchen magic').scale.x, dough = find('Dough'), pizza = find('Pizza'), highest = [0, 0, 0];
  const joints = ['leftWrist', 'rightWrist', 'head'];
  let last = joints.map(at), before = null, turned = 0;
  to(AR_CHEF_CYCLE + 1, clock => {
    joints.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .035, `${name} moved ${now.distanceTo(last[i])} at ${clock.toFixed(2)}`); last[i] = now; });
    const disc = dough.visible ? dough : pizza.visible ? pizza : null;
    if (!disc) { before = null; return; }
    assert.ok(!(dough.visible && pizza.visible), 'one or the other');
    const p = disc.getWorldPosition(new THREE.Vector3()), radius = (disc === dough ? disc.scale.x : disc.scale.x * .675) * scale;
    assert.ok(p.z - radius > .06, `${disc.name} ${p.z - radius} m from his middle at ${clock.toFixed(2)}`);
    if (before) assert.ok(p.distanceTo(before) < .09, `${disc.name} moved ${p.distanceTo(before)} at ${clock.toFixed(2)}`);
    before = p;
    const hands = at('leftWrist').add(at('rightWrist')).multiplyScalar(.5), above = p.y - hands.y, flying = C.toss.findIndex(([a, b]) => clock > a && clock < b);
    if (flying < 0) assert.ok(above > .02 && above < .07, `${above} m above his hands at ${clock.toFixed(2)}`);
    else highest[flying] = Math.max(highest[flying], above);
    if (disc === pizza) turned = pizza.rotation.y;
  });
  highest.forEach((height, i) => assert.ok(height > .45, `throw ${i}: ${height} m`));
  assert.ok(Math.abs(turned / (Math.PI * 2) - Math.round(turned / (Math.PI * 2))) < 1e-6, 'the picture faces the viewer again');
  assert.ok(object.visible);
});

test('chef: he juggles tomatoes, and the next pizza wears another picture', () => {
  const { find, to } = setup({ create: createChefAR });
  const picture = () => { const m = new THREE.Matrix4(); find('Toppings').getMatrixAt(0, m); return [m.elements[12], m.elements[14]].map(v => v.toFixed(2)).join(); };
  to(C.show[1]);
  const first = picture();
  assert.equal(find('Juggled tomatoes').visible, false);
  to(middle(C.juggle));
  assert.ok(find('Juggled tomatoes').visible && !find('Pizza').visible);
  to(AR_CHEF_CYCLE + C.show[1]);
  assert.notEqual(picture(), first);
});

const VEGETABLES = ['AR carrot', 'AR cabbage', 'AR pumpkin'];

test('farmer: she stands behind an empty bed, without a tractor', () => {
  const { content, object, find, box } = setup({ create: createFarmerAR });
  const size = box(find('Farmer'));
  assert.ok(Math.abs(size.max.y - AR_FARMER_HEIGHT) < .07 && Math.abs(size.min.y) < .01, `${size.min.y} to ${size.max.y} m`);
  assert.ok(size.max.z < box(find('AR bed')).max.z && box(find('AR bed')).min.y > -.001, 'behind the bed');
  for (const name of VEGETABLES) assert.equal(find(name).visible, false, name);
  assert.equal(object.getObjectByName('Tractor'), undefined);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name), node.name); } });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('farmer: she plants, waters and waits, then lifts each vegetable into the crate, and it starts again', () => {
  const { find, at, box, to } = setup({ create: createFarmerAR });
  const garden = find('AR vegetable garden'), local = name => garden.worldToLocal(at(name)), seed = find('AR seed');
  const names = ['leftWrist', 'rightWrist', 'head'], feet = ['leftAnkle', 'rightAnkle'], floor = at('leftAnkle').y, seeds = [0, 0, 0], highest = [0, 0, 0];
  let last = names.map(at), before = VEGETABLES.map(() => null);
  to(AR_FARMER_CYCLE - 2.2, clock => {
    names.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .05, `${name} moved ${now.distanceTo(last[i])} at ${clock.toFixed(2)}`); last[i] = now; });
    // Crouching bends her knees, not the floor.
    for (const name of feet) assert.ok(at(name).y > floor - .012 && at(name).y < floor + .07, `${name} at ${at(name).y} m, ${clock.toFixed(2)}`);
    G.sow.forEach((start, i) => {
      if (!seed.visible || clock < start || clock > start + 2.3) return;
      const p = local('AR seed');
      if (p.y < AR_BED.top + .1 && Math.abs(p.x - AR_BED.plants[i]) < .2 && Math.abs(p.z - AR_BED.z) < .36) seeds[i] = clock;
    });
    VEGETABLES.forEach((name, i) => {
      const plant = find(name);
      if (clock < G.water[0]) assert.equal(plant.visible, false, `${name} before the water`);
      if (!plant.visible) return;
      const p = local(name);
      if (before[i]) assert.ok(p.distanceTo(before[i]) < (clock > G.harvest[i] + 3.5 ? .22 : .08), `${name} moved ${p.distanceTo(before[i])} at ${clock.toFixed(2)}`);
      before[i] = p;
      highest[i] = Math.max(highest[i], p.y);
      if (clock < G.harvest[i]) assert.ok(Math.abs(p.x - AR_BED.plants[i]) < .01 && Math.abs(p.y - AR_BED.top) < .01, `${name} grows in the bed`);
      assert.ok(box(plant).min.y > -.002, `${name} under the floor at ${clock.toFixed(2)}`);
    });
    if (clock > G.grow[1] && clock < G.harvest[0]) VEGETABLES.forEach(name => assert.ok(find(name).scale.x > .99, `${name} is ripe`));
  });
  assert.ok(seeds.every(Boolean), `three seeds in the soil: ${seeds}`);
  highest.forEach((y, i) => assert.ok(y > 1.6, `${VEGETABLES[i]} lifted to ${y}`));
  VEGETABLES.forEach(name => { const p = local(name); assert.ok(Math.abs(p.x - AR_BED.crate[0]) < .3 && Math.abs(p.z - AR_BED.crate[1]) < .3, `${name} in the crate`); });
  to(AR_FARMER_CYCLE + 1);
  VEGETABLES.forEach(name => assert.equal(find(name).visible, false, `${name}: a new round`));
  assert.ok(Math.abs(local('Farmer').x - AR_BED.plants[0]) < .01, 'back at the first plant');
});

test('farmer: her hands are on each vegetable while she lifts it', () => {
  const { find, at, to } = setup({ create: createFarmerAR });
  const garden = find('AR vegetable garden');
  G.harvest.forEach((start, i) => {
    for (const u of [2.7, 3.1, 3.4]) {
      to(start + u);
      const middle = garden.worldToLocal(at('leftWrist').add(at('rightWrist')).multiplyScalar(.5)), plant = garden.worldToLocal(at(VEGETABLES[i]));
      assert.ok(middle.distanceTo(plant) < .5 && at('leftWrist').y > .4, `${VEGETABLES[i]} at ${u}: ${middle.distanceTo(plant)}`);
    }
  });
});

const SIGNS = ['A', 'B', 'C', '1', '2', '3'].map(name => `AR ${name}`);

test('teacher: he stands with his book beside the blackboard', () => {
  const { content, object, find, box } = setup({ create: createTeacherAR });
  const teacher = box(find('Teacher')), board = box(find('AR blackboard'));
  assert.ok(Math.abs(teacher.max.y - AR_TEACHER_HEIGHT) < .06 && Math.abs(teacher.min.y) < .01, `${teacher.min.y} to ${teacher.max.y} m`);
  assert.ok(board.min.y > -.001 && board.min.y < .005 && board.max.y < teacher.max.y + .05, `board ${board.min.y} to ${board.max.y} m`);
  assert.ok(find('Story book').visible);
  for (const name of SIGNS) assert.equal(find(name).visible, false, name);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name), node.name); } });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('teacher: letters and numbers leap from the book, land on the board and go home, smoothly', () => {
  const { find, at, box, to } = setup({ create: createTeacherAR });
  const lesson = find('AR lesson'), local = name => lesson.worldToLocal(at(name)), names = ['leftWrist', 'rightWrist', 'head'], started = {};
  let last = names.map(at);
  const before = {};
  const onBoard = name => {
    const p = local(name), size = box(find(name));
    assert.ok(Math.abs(p.x - AR_BOARD.x) < AR_BOARD.width / 2 - .2 && Math.abs(p.y - AR_BOARD.y) < AR_BOARD.height / 2 - .15, `${name} at ${p.toArray()}`);
    assert.ok(size.min.z > lesson.localToWorld(new THREE.Vector3(0, 0, AR_BOARD.z + .02)).z, `${name} in front of the board`);
  };
  to(AR_TEACHER_CYCLE + 1, clock => {
    names.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .04, `${name} moved ${now.distanceTo(last[i])} at ${clock.toFixed(2)}`); last[i] = now; });
    for (const name of SIGNS) {
      if (!find(name).visible) { before[name] = null; continue; }
      const p = local(name);
      if (!started[name]) { started[name] = clock; assert.ok(p.distanceTo(local('Story book')) < .7, `${name} comes out of the book`); }
      if (before[name]) assert.ok(p.distanceTo(before[name]) < .15, `${name} moved ${p.distanceTo(before[name])} at ${clock.toFixed(2)}`);
      before[name] = p;
    }
    if (Math.abs(clock - L.cheer[0]) < STEP / 2) SIGNS.forEach(onBoard);
    if (Math.abs(clock - Math.round(L.show[0][0] / STEP) * STEP) < STEP / 2) { SIGNS.slice(0, 3).forEach(onBoard); assert.ok(!find(SIGNS[3]).visible, 'numbers come later'); }
  });
  const order = SIGNS.map(name => started[name]);
  assert.ok(order.every((clock, i) => clock > (order[i - 1] ?? 0)), `one after the other: ${order}`);
  for (const name of SIGNS) assert.equal(find(name).visible, false, `${name} is home again`);
});

test('teacher: he points at the board', () => {
  const { at, to } = setup({ create: createTeacherAR });
  for (const window of L.show) {
    to(middle(window));
    const way = at('leftWrist').sub(at('leftShoulder'));
    assert.ok(way.x > .1, way.toArray().join());
  }
});

test('astronaut: 75 cm tall, all alone, floating a little above the floor', () => {
  const { content, object, find, box } = setup({ create: createAstronautAR });
  const size = box(find('Astronaut'));
  assert.ok(Math.abs(size.max.y - size.min.y - AR_ASTRONAUT_HEIGHT) < .03, `${size.max.y - size.min.y} m`);
  assert.ok(size.min.y > .08 && size.min.y < .2, `${size.min.y} m above the floor`);
  assert.equal(find('AR flag').visible, false);
  for (const name of ['Earth', 'Moon', 'Rocket']) assert.equal(object.getObjectByName(name), undefined, name);
  assert.equal(content.onTap, undefined);
  let meshes = 0;
  object.traverseVisible(node => { if (node.isMesh) { meshes++; assert.ok(!/hit area/.test(node.name), node.name); } });
  assert.ok(meshes < 200, `${meshes} meshes`);
});

test('astronaut: jetpack, one whole somersault, then the flag stands on the floor; smooth and never under it', () => {
  const { find, at, box, to } = setup({ create: createAstronautAR });
  const float = find('AR floating astronaut'), flag = find('AR flag'), scale = find('AR space walk').scale.x, jet = find('AR jet left'), puffs = find('AR jet puffs');
  const names = ['leftWrist', 'rightWrist', 'head', 'leftAnkle', 'rightAnkle'];
  let last = names.map(at), highest = 0, puffed = 0, upsideDown = 0, stood = 0, pole = null;
  to(AR_ASTRONAUT_CYCLE + 1, clock => {
    names.forEach((name, i) => { const now = at(name); assert.ok(now.distanceTo(last[i]) < .045, `${name} moved ${now.distanceTo(last[i])} at ${clock.toFixed(2)}`); last[i] = now; });
    const body = box(find('Astronaut'));
    assert.ok(body.min.y > -.006, `${body.min.y} m at ${clock.toFixed(2)}`);
    if (clock > A.jet[0] && clock < A.jet[1]) { highest = Math.max(highest, body.min.y); if (jet.visible) puffed = Math.max(puffed, floating(puffs)); }
    if (at('head').y < at('leftAnkle').y) { upsideDown += STEP; assert.ok(clock > A.turn[0] && clock < A.turn[1]); }
    if (!flag.visible) { pole = null; return; }
    assert.ok(clock > A.fetch[0] && clock < A.stow[1], `flag at ${clock}`);
    assert.ok(box(flag).min.y > -.002, `flag ${box(flag).min.y} m at ${clock.toFixed(2)}`);
    const p = at('AR flag');
    if (pole) assert.ok(p.distanceTo(pole) < .06, `flag moved ${p.distanceTo(pole)} at ${clock.toFixed(2)}`);
    pole = p;
    if (clock > A.plant[1] && clock < A.furl[1]) { stood += STEP; assert.ok(Math.abs(p.y) < .002 && Math.abs(p.x - AR_FLAG.x * scale) < .002 && body.min.y < .01, 'both stand on the floor'); }
  });
  assert.ok(highest > .35 && highest < .55, `up to ${highest} m`);
  assert.ok(puffed > 3, `${puffed} puffs`);
  assert.ok(upsideDown > .8 && upsideDown < 3, `upside down for ${upsideDown} s`);
  assert.ok(stood > 7, `the flag stands for ${stood} s`);
  assert.ok(Math.abs(Math.sin(float.rotation.y)) < .01 && Math.cos(float.rotation.y) > .99 && Math.cos(float.rotation.x) > .99, 'facing the viewer again');
});

test('astronaut: the left hand holds the pole, clear of the helmet, while the right one salutes', () => {
  const { find, at, box, to } = setup({ create: createAstronautAR });
  const scale = find('AR space walk').scale.x;
  to(A.fetch[1]);
  to(A.stow[0], clock => {
    const pole = at('AR flag'), hand = at('leftWrist'), helmet = box(find('Space helmet'));
    assert.ok(Math.hypot(hand.x - pole.x, hand.z - pole.z) < .13 * scale, `${Math.hypot(hand.x - pole.x, hand.z - pole.z) / scale} from the pole at ${clock.toFixed(2)}`);
    assert.ok(pole.x - helmet.max.x > .03, `helmet ${pole.x - helmet.max.x} m from the pole`);
    assert.ok(box(find('AR flag cloth')).min.x > helmet.max.x, 'the cloth flies away from the face');
    if (Math.abs(clock - middle(A.salute)) < STEP) assert.ok(at('rightWrist').y > at('rightShoulder').y, 'a salute');
    if (Math.abs(clock - middle(A.wave)) < STEP) assert.ok(at('rightWrist').y > at('head').y && at('leftWrist').y < at('leftShoulder').y, 'a wave with the free hand');
  });
});

test('astronaut: with reduced motion there is no somersault and no flight round', () => {
  const { find, to } = setup({ create: createAstronautAR, reducedMotion: () => true }), float = find('AR floating astronaut');
  to(AR_ASTRONAUT_CYCLE, () => assert.ok(Math.abs(float.rotation.x) < .1 && float.rotation.y === 0 && float.position.x === 0));
});
