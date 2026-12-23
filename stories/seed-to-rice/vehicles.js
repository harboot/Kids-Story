import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { ROAD } from './village.js';
import { TAU, createReaction } from './props.js';

// The vehicles of "From Seed to Rice". +Z is forward. The pickup carries rice again in scene 6.
const DARK = 0x2a2e38, GLASS = 0xbfe4f4;
const KINDS = Object.freeze({
  pickup: { name: 'Pickup', length: 3.3, axle: 1.05, build(block, ball) {
    block(0xf26a4a, 0, .78, 1.15, 1.4, .56, .95); block(0xf26a4a, 0, 1, .3, 1.42, 1, .95); block(0xfff2e0, 0, 1.62, .3, 1.36, .1, 1); block(GLASS, 0, 1.28, .32, 1.44, .42, .7); block(GLASS, 0, 1.27, .77, 1.24, .42, .06); block(DARK, 0, .38, 0, 1.38, .14, 3.3);
    block(0xd8583c, 0, .58, -.9, 1.42, .14, 1.5); for (const s of [-1, 1]) block(0xf26a4a, s * .68, .8, -.9, .07, .36, 1.5); block(0xf26a4a, 0, .8, -1.62, 1.4, .36, .07);
    for (let i = 0; i < 9; i++) ball(i % 2 ? 0x7cc648 : 0xa4dc58, -.42 + i % 3 * .42, .9 + i % 2 * .06, -1.4 + Math.floor(i / 3) * .48, .24, .22, .24); // cabbages
  } },
  minibus: { name: 'Minibus', length: 3.6, axle: 1.15, build(block) {
    block(0x3f9ad8, 0, .82, 0, 1.46, .6, 3.6); block(0x3f9ad8, 0, 1.72, -.15, 1.42, .12, 3.1); block(GLASS, 0, 1.38, -.15, 1.38, .58, 3); block(0xffd24a, 0, .86, 0, 1.48, .14, 3.62); block(DARK, 0, .38, 0, 1.4, .14, 3.62);
    for (const s of [-1, 1]) for (const z of [-1.6, -.6, .4, 1.3]) block(0x3f9ad8, s * .69, 1.38, z, .06, .6, .1); block(0xe8c890, .2, 1.92, -.5, .7, .28, .9);
  } },
});

function createVehicle(THREE, scene, kit, kind, sound) {
  const { name, length, axle, build } = KINDS[kind], { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, name), body = addGroup(THREE, object, `${name} body`);
  build((tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, body), (tint, x, y, z, w, h, d) => mesh(round, matte(tint), x, y, z, w, h, d, body));
  for (const s of [-1, 1]) { mesh(box, matte(0xfff2b8), s * .48, .72, length / 2 + .01, .22, .16, .04, body); mesh(box, matte(0xe8403c), s * .5, .66, -length / 2 - .01, .18, .14, .04, body); }
  const wheels = new THREE.InstancedMesh(new THREE.CylinderGeometry(.34, .34, .22, 9).rotateZ(Math.PI / 2), matte(0x33363f), 4); wheels.name = 'Wheels'; wheels.frustumCulled = false; object.add(wheels);
  const hit = createHitBox(THREE, object, { radius: 1.6, y: .9, name: `${name} hit area` }), tap = createReaction(() => sound('honk')), matrix = new THREE.Matrix4();
  let phase = 0;
  const vehicle = {
    id: kind, object, hit, onTap: tap.onTap,
    update(dt, rolled = 0) {
      phase += dt * 6; const k = tap.step(dt);
      body.position.y = .012 * Math.sin(phase * 1.5) + .12 * k * Math.sin(phase) ** 2; body.rotation.z = .05 * k * Math.sin(phase);
      [-1, 1].forEach((sx, a) => [-1, 1].forEach((sz, b) => wheels.setMatrixAt(a * 2 + b, matrix.makeRotationX((rolled / .34) % TAU).setPosition(sx * .64, .34, sz * axle)))); wheels.instanceMatrix.needsUpdate = true;
    },
    reset() { tap.reset(); phase = 0; vehicle.update(0); },
  };
  return vehicle;
}

/** The pickup and the minibus drive past on the village road, each on its own side. */
export function createTraffic(THREE, scene, kit, sound) {
  const E = ROAD.end - 3, lanes = [['pickup', 1, 4.6, 34], ['minibus', -1, 5.4, 20]].map(([kind, way, speed, start]) => ({ way, speed, start, vehicle: createVehicle(THREE, scene, kit, kind, sound) }));
  let time = 0;
  const traffic = {
    targets: lanes.map(lane => lane.vehicle),
    update(dt) {
      time += dt;
      for (const { way, speed, start, vehicle } of lanes) { const run = start + time * speed; vehicle.object.position.set(way * ((run % (2 * E)) - E), 0, ROAD.z + way * .85); vehicle.object.rotation.y = way * Math.PI / 2; vehicle.update(dt, run); }
    },
    reset() { time = 0; for (const { vehicle } of lanes) vehicle.reset(); traffic.update(0); },
  };
  return traffic;
}
