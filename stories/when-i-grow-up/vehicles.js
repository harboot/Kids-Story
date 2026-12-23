import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction } from './ambient.js';

// The town's vehicles: +Z is forward, `length` bumper to bumper. The wheels are one
// instanced mesh per vehicle; `roll(metres)` turns them. Tap: a hop and a honk.
const TAU = Math.PI * 2, DARK = 0x2a2e38, GLASS = 0xbfe4f4;
const saloon = paint => (block) => {
  block(paint, 0, .58, 0, 1.28, .5, 2.7); block(paint, 0, 1.28, -.15, 1.12, .1, 1.35); block(GLASS, 0, 1.03, -.15, 1.06, .42, 1.42); block(DARK, 0, .34, 0, 1.3, .1, 2.74);
  for (const s of [-1, 1]) for (const z of [-.8, -.12, .5]) block(paint, s * .54, 1.03, z, .06, .44, .08);
};
const KINDS = Object.freeze({
  car: { name: 'Yellow car', length: 2.7, axle: .85, build: saloon(0xffc93a) },
  taxi: { name: 'Taxi', length: 2.7, axle: .85, build(block) {
    saloon(0x4a9ae0)(block); block(0xffffff, 0, 1.43, -.15, .5, .2, .24); block(0xffd23a, 0, 1.43, -.02, .4, .12, .02);
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) block(k % 2 ? 0xffffff : DARK, s * .645, .66, -1.05 + k * .3, .012, .12, .3);
  } },
  van: { name: 'Flower van', length: 3.1, axle: .98, build(block, ball) {
    block(0x5ab8a8, 0, 1.05, -.35, 1.32, 1.4, 2.4); block(0x5ab8a8, 0, .68, 1.15, 1.32, .66, .8); block(GLASS, 0, 1.3, .95, 1.2, .55, .5); block(0xffffff, 0, .98, -.35, 1.34, .12, 2.42); block(DARK, 0, .34, 0, 1.3, .1, 3.12);
    for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) ball(0xf58aa8, s * .67, 1.4 + Math.cos(k * TAU / 5) * .16, -.5 + Math.sin(k * TAU / 5) * .16, .03, .1, .1); ball(0xffd84a, s * .68, 1.4, -.5, .04, .09, .09); }
  } },
  lorry: { name: 'Apple lorry', length: 3.6, axle: 1.15, build(block, ball) {
    block(0xf2784a, 0, 1.0, 1.25, 1.32, 1.1, 1.05); block(GLASS, 0, 1.28, 1.5, 1.2, .46, .6); block(DARK, 0, .36, 0, 1.3, .14, 3.62); block(0xb87a4a, 0, .52, -.55, 1.34, .14, 2.45);
    for (const s of [-1, 1]) for (const y of [.75, 1]) block(0xc88a54, s * .65, y, -.55, .06, .16, 2.45); for (const z of [-1.75, .65]) block(0xc88a54, 0, .86, z, 1.3, .44, .06);
    for (let i = 0; i < 15; i++) ball(i % 4 ? 0xe8443c : 0x8ac84a, -.42 + i % 3 * .42, 1.02 + (i * 7 % 3) * .07, -1.45 + Math.floor(i / 3) * .44, .24, .22, .24);
  } },
  police: { name: 'Police car', length: 2.7, axle: .85, build(block, ball) {
    saloon(0xf6f8fa)(block); for (const s of [-1, 1]) { block(0x2a5ab8, s * .645, .62, 0, .012, .2, 2.6); ball(0xffd23a, s * .65, .62, -.12, .02, .15, .15); }
    block(0x2a5ab8, 0, .84, .95, 1.1, .02, .5);
  } },
  ambulance: { name: 'Ambulance', length: 3.3, axle: 1.05, build(block) {
    block(0xfdfdfb, 0, 1.15, -.4, 1.4, 1.6, 2.5); block(0xfdfdfb, 0, .74, 1.2, 1.36, .78, .9); block(GLASS, 0, 1.42, 1, 1.24, .6, .5); block(DARK, 0, .34, 0, 1.34, .12, 3.32); block(0xe8503c, 0, .78, -.4, 1.42, .2, 2.52);
    for (const s of [-1, 1]) { block(0xe8503c, s * .71, 1.42, -.5, .02, .6, .2); block(0xe8503c, s * .71, 1.42, -.5, .02, .2, .6); }
  } },
  bus: { name: 'School bus', length: 5.6, axle: 1.75, build(block) {
    block(0xffb82a, 0, 1.35, -.25, 1.75, 1.7, 5.1); block(0xffb82a, 0, .9, 2.45, 1.7, .8, .7); block(DARK, 0, .42, 0, 1.76, .16, 5.6); block(0xfdf6e6, 0, 2.23, -.25, 1.6, .1, 4.9);
    block(GLASS, 0, 1.72, 2.32, 1.5, .6, .04); block(DARK, 0, 1.12, -.25, 1.78, .08, 5.12);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) block(k === 4 && s > 0 ? 0xe8503c : GLASS, s * .885, k === 4 && s > 0 ? 1.4 : 1.65, -2.2 + k * .95, .02, k === 4 && s > 0 ? 1.4 : .6, .72);
  } },
});

export function createVehicle(THREE, scene, kit, kind, { x = 0, z = 0, yaw = 0, sound = () => {}, cue = 'honk' } = {}) {
  const { name, length, axle, build } = KINDS[kind], { mesh, box, round, matte } = kit;
  const object = addGroup(THREE, scene, name, x, 0, z, yaw), body = addGroup(THREE, object, `${name} body`);
  const wide = kind === 'bus' ? .82 : .6, big = kind === 'bus' ? 1.35 : 1;
  build((color, bx, by, bz, w, h, d) => mesh(box, matte(color), bx, by, bz, w, h, d, body), (color, bx, by, bz, w, h, d) => mesh(round, matte(color), bx, by, bz, w, h, d, body));
  for (const s of [-1, 1]) { mesh(box, matte(0xfff2b8), s * .42, .62, length / 2 + .01, .2, .14, .04, body); mesh(box, matte(0xe8503c), s * .42, .62, -length / 2 - .01, .2, .14, .04, body); }
  let beacon = null;
  if (kind === 'police' || kind === 'ambulance') {
    beacon = new THREE.MeshLambertMaterial({ color: 0x4a9af0, emissive: 0x2a7af0, emissiveIntensity: .2 });
    mesh(new THREE.CylinderGeometry(.12, .15, .2, 10), beacon, 0, kind === 'police' ? 1.43 : 2.05, -.15, 1, 1, 1, body).name = 'Beacon';
  }
  const wheels = new THREE.InstancedMesh(new THREE.CylinderGeometry(.3, .3, .2, 7).rotateZ(Math.PI / 2), matte(0x33363f), 4);
  wheels.name = 'Wheels'; wheels.frustumCulled = false; object.add(wheels);
  const matrix = new THREE.Matrix4(), size = new THREE.Vector3(1, big, big), hit = createHitBox(THREE, object, { radius: kind === 'bus' ? 2 : 1.25, y: .8, name: `${name} hit area` }), tap = createReaction(() => sound(cue));
  let time = x;
  const vehicle = {
    id: kind, object, body, hit, length, onTap: tap.onTap,
    roll(distance) {
      [-1, 1].forEach((sx, a) => [-1, 1].forEach((sz, b) => wheels.setMatrixAt(a * 2 + b, matrix.makeRotationX((distance / .3) % TAU).scale(size).setPosition(sx * wide, .3 * big, sz * axle))));
      wheels.instanceMatrix.needsUpdate = true;
    },
    update(dt) {
      time += dt; const k = tap.step(dt);
      body.position.y = .012 * Math.sin(time * 9) + .1 * k * Math.sin(time * 6) ** 2; body.rotation.z = .05 * k * Math.sin(time * 6);
      if (beacon) beacon.emissiveIntensity = .2 + k * (.6 + .4 * Math.sin(time * 6));
    },
    reset() { tap.reset(); time = x; vehicle.roll(0); vehicle.update(0); },
  };
  vehicle.reset();
  return vehicle;
}
