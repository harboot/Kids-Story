import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction } from './ambient.js';

// The pilot's plane of scene 4: a chubby red-and-white propeller plane with low wings and
// an open cabin like a doll's house. In the scene the nose points along +x (`object` is
// turned); inside `cabin`, where everybody sits, +z is forward and x the plane's left.
// The plane itself stays at the origin: the world moves past it.
export const PLANE = Object.freeze({ yaw: Math.PI / 2, pivot: 1.5, span: 6.2, half: 1, nose: 4.6, tail: -6.2,
  pilot: Object.freeze({ x: 0, y: .38, z: 1.15 }), seats: Object.freeze([Object.freeze({ x: .43, y: .72, z: -.95 }), Object.freeze({ x: -.43, y: .7, z: -.95 })]), wheel: Object.freeze([-1.15, 2.35]) });

/** The height the camera must clear over the plane, in scene coordinates. */
export function planeGround(x, z) {
  if (Math.abs(z) < 1.5 && x > PLANE.tail - .4 && x < PLANE.nose + .4) return 3;
  if (Math.abs(z) < PLANE.span + .4 && x > -.6 && x < 2.3) return 1.3;
  return 0;
}

export function createPlane(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, P = PLANE, red = 0xe8503c, white = 0xfbf8f0, gold = 0xffd24a, dark = 0x34404e, blue = 0x3f7fc8, leather = 0xb87a4a;
  const object = addGroup(THREE, scene, 'Plane', 0, 0, 0, P.yaw), tilt = addGroup(THREE, object, 'Plane tilt', 0, P.pivot, 0), cabin = addGroup(THREE, tilt, 'Plane cabin', 0, -P.pivot, 0);
  tilt.rotation.order = 'YXZ';
  const block = (color, x, y, z, w, h, d, parent = cabin) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const barrel = (color, y, z, front, back, length, squash = 1) => mesh(new THREE.CylinderGeometry(front, back, length, 14).rotateX(Math.PI / 2), matte(color), 0, y, z, 1, squash, 1, cabin);

  // The hull: an open tub with a rounded belly, the engine in front, the tail behind.
  block(white, 0, .74, -.2, 1.7, .14, 5.2); block(leather, 0, .82, -.2, 1.55, .04, 5);
  for (const s of [-1, 1]) { block(red, s * .9, 1.2, -.2, .14, .9, 5.2); block(white, s * .91, 1.16, -.2, .15, .16, 5.22); block(gold, s * .9, 1.67, -.2, .2, .07, 5.24); }
  mesh(round, matte(white), 0, .82, -.2, .92, .28, 2.9, cabin);
  barrel(red, 1.2, 3, .74, .97, 1.3); barrel(white, 1.2, 3.72, .6, .74, .3); barrel(dark, 1.2, 3.9, .5, .6, .1); block(red, 0, 1.24, 2.38, 1.8, .92, .12);
  for (const s of [-1, 1]) { mesh(round, matte(dark), s * .3, 1.3, 3.93, .13, .16, .05, cabin); for (let i = 0; i < 3; i++) block(dark, s * .87, 1.0 + i * .14, 3, .06, .05, .5); }
  barrel(red, 1.24, -4.2, .95, .34, 3, .92); block(red, 0, 1.24, -2.76, 1.8, .92, .12); mesh(round, matte(red), 0, 1.24, -5.7, .33, .3, .36, cabin);
  mesh(box, matte(red), 0, 2.15, -5.35, .14, 1.7, 1, cabin).rotation.x = -.28; block(gold, 0, 2.7, -5.55, .16, .28, .84); block(red, 0, 1.45, -5.3, 3.9, .12, .95); for (const s of [-1, 1]) block(white, s * 1.75, 1.45, -5.3, .42, .13, .97);
  // Low wings with round tips, stripes and lamps.
  block(white, 0, .84, .85, P.span * 2 - .8, .17, 1.8); for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.9, .9, .17, 14, 1, false, s > 0 ? 0 : Math.PI, Math.PI), matte(red), s * (P.span - .42), .84, .85, .55, 1, 1, cabin); for (const [x, color] of [[4.3, red], [3.7, gold]]) block(color, s * x, .845, .85, .34, .18, 1.82); block(0xdcd6c8, s * 3, .85, 0, 3.4, .16, .3);
    mesh(round, new THREE.MeshLambertMaterial({ color: s > 0 ? 0xff5a4a : 0x5af08a, emissive: s > 0 ? 0xc02010 : 0x109040 }), s * (P.span + .1), .86, 1, .08, .08, .1, cabin);
    // Wheels in white spats.
    block(dark, s * P.wheel[0], .6, P.wheel[1] - .1, .09, .5, .12); mesh(round, matte(white), s * P.wheel[0], .42, P.wheel[1], .17, .24, .44, cabin); mesh(new THREE.CylinderGeometry(.3, .3, .16, 14).rotateZ(Math.PI / 2), matte(dark), s * P.wheel[0], .3, P.wheel[1], 1, 1, 1, cabin);
  }
  block(dark, 0, .62, -5, .07, .95, .1); mesh(new THREE.CylinderGeometry(.16, .16, .1, 10).rotateZ(Math.PI / 2), matte(dark), 0, .16, -5, 1, 1, 1, cabin);
  // Seats, dashboard with dials and switches, the wheel to steer by, the windscreen.
  const seat = (x, top, z, w) => { block(leather, x, top - .1, z, w, .2, .62); block(leather, x, top + .2, z - .34, w, .62, .12); };
  seat(P.pilot.x, 1.36, P.pilot.z - .08, .8); for (const { x, z } of P.seats) seat(x, 1.38, z - .06, .7);
  block(dark, 0, 1.52, 2.15, 1.6, .5, .2); [[-.55, white], [-.25, gold], [.25, white], [.55, 0x8fe0a0]].forEach(([x, color]) => { mesh(new THREE.CylinderGeometry(.1, .1, .03, 12).rotateX(Math.PI / 2), matte(color), x, 1.6, 2.04, 1, 1, 1, cabin); block(red, x + .02, 1.62, 2.02, .02, .08, .01); });
  const lamps = new THREE.MeshLambertMaterial({ color: 0x9adcff, emissive: 0x4ab0f0, emissiveIntensity: .1 }); for (let i = 0; i < 6; i++) mesh(round, lamps, -.5 + i * .2, 1.4, 2.03, .035, .035, .025, cabin).name = 'Dashboard lamp';
  const yoke = addGroup(THREE, cabin, 'Steering wheel', 0, 1.55, 1.78); yoke.rotation.x = -.35; mesh(new THREE.TorusGeometry(.2, .03, 6, 16), matte(gold), 0, 0, 0, 1, 1, 1, yoke); block(gold, 0, 0, 0, .38, .04, .03, yoke); block(dark, 0, -.02, .16, .05, .05, .32, yoke);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(.84, .92, .62, 14, 1, true, -Math.PI * .42, Math.PI * .84), new THREE.MeshLambertMaterial({ color: 0xd4f0ff, transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide })); glass.name = 'Windscreen'; glass.position.set(0, 2, 1.62); glass.scale.z = .9; cabin.add(glass);

  // The propeller: three instanced blades and a faint disc when it is fast.
  mesh(new THREE.ConeGeometry(.24, .5, 12).rotateX(Math.PI / 2), matte(gold), 0, 1.2, 4.2, 1, 1, 1, cabin);
  const blades = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, 1.2, .06).translate(0, .66, 0), matte(white), 3); blades.name = 'Propeller'; blades.frustumCulled = false; blades.position.set(0, 1.2, 4.1); cabin.add(blades);
  const blur = new THREE.Mesh(new THREE.CircleGeometry(1.24, 26), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })); blur.name = 'Propeller blur'; blur.position.set(0, 1.2, 4.12); cabin.add(blur);
  const matrix = new THREE.Matrix4(), tap = createReaction(() => sound('prop')), nose = addGroup(THREE, cabin, 'Propeller hub', 0, 1.2, 4.1);
  mesh(round, matte(gold), 0, 0, .1, .2, .2, .2, nose);
  let angle = 0, time = 0;
  const plane = {
    object, cabin, tilt,
    /** 0..1: how fast the propeller turns; `lamps` 0..1 lights the dashboard; `pitch` (nose up) and `roll` (left wing up) in radians. */
    power: 0, lamps: 0, pitch: 0, roll: 0,
    propeller: { id: 'propeller', object: nose, hit: createHitBox(THREE, nose, { radius: 1.2, name: 'Propeller hit area' }), onTap: tap.onTap },
    update(dt) {
      time += dt; const k = tap.step(dt); angle = (angle + dt * (13 * plane.power + 9 * k)) % (Math.PI * 2);
      for (let i = 0; i < 3; i++) blades.setMatrixAt(i, matrix.makeRotationZ(angle + i * Math.PI * 2 / 3)); blades.instanceMatrix.needsUpdate = true;
      blur.visible = plane.power > .05; blur.material.opacity = .22 * plane.power + .16 * k;
      lamps.emissiveIntensity = .1 + plane.lamps * (.6 + .3 * Math.sin(time * 3));
      tilt.rotation.set(-plane.pitch, 0, plane.roll); yoke.rotation.z = -1.2 * plane.roll;
    },
    reset() { tap.reset(); angle = time = 0; Object.assign(plane, { power: 0, lamps: 0, pitch: 0, roll: 0 }); plane.update(0); },
  };
  plane.reset();
  return plane;
}
