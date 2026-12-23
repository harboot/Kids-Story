// Scene 2 in AR: a friendly giant syringe, so that children need not fear one (user,
// 2026-12-23). It has a smiling face, little arms and no needle at all: a bubble wand
// sits on its soft round top. The doctor stands beside it with an arm round it. When it
// bobs down on its plunger it blows bubbles, later stars; they share a big hug, and at the
// end it hops for joy. Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold } from '../../core/story-timeline.js';
import { LOOKS } from './cast.js';
import { createPerson } from './people.js';
import { heartGeometry, starGeometry } from './teddy.js';

export const AR_SYRINGE_HEIGHT = 1.2; // meters, from the floor to the top of the wand
export const AR_SYRINGE_CYCLE = 30; // seconds until the program starts again
// The program: from-to in seconds.
export const AR_SYRINGE_STEPS = Object.freeze({ hello: [1, 4.2], bubbles: [5.5, 10.5], hug: [12, 17], stars: [18.5, 22.5], joy: [24, 27.6] });
const S = AR_SYRINGE_STEPS;

// In the scene's units (the doctor is 2.1 tall). The barrel rides on the plunger.
export const SYRINGE = Object.freeze({ x: .36, radius: .36, rest: .55, press: .42, barrel: 1.5, top: 2.95 });
const DOCTOR = Object.freeze({ x: -.38, yaw: .25, hugYaw: 1.3 });
const ROUND = SYRINGE.radius + .075; // how near the middle of his arm comes to the barrel's axis
const UPPER_ARM = .3;

/** Balloons of one shape that float out of the wand, sway, and shrink away: bubbles, stars, hearts. */
function createFloaters(THREE, parent, { geometry, material, colors, count, name }) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  const pool = Array.from({ length: count }, () => ({ age: 9, life: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, rise: 0, size: 0, phase: 0 }));
  const tint = new THREE.Color(), piece = new THREE.Object3D();
  for (let i = 0; i < count; i++) mesh.setColorAt(i, tint.set(colors[i % colors.length]));
  let next = 0;
  return {
    emit(at, { size, life, rise, out }) {
      const p = pool[next], a = next * 2.4, k = .55 + .45 * ((next * 7 % 5) / 4); // golden-angle spread
      next = (next + 1) % count;
      Object.assign(p, { age: 0, life: life * (.8 + .3 * k), x: at.x, y: at.y, z: at.z, vx: Math.cos(a) * out * k, vz: Math.sin(a) * out * k, rise: rise * k, size: size * k, phase: a });
    },
    update(dt) {
      pool.forEach((p, i) => {
        p.age += dt;
        const u = p.age / p.life, s = u < 1 ? p.size * Math.min(1, u * 6, (1 - u) * 8) : 0;
        piece.position.set(p.x + p.vx * p.age + .05 * Math.sin(p.age * 2 + p.phase), p.y + p.rise * p.age, p.z + p.vz * p.age);
        piece.rotation.set(0, .5 * Math.sin(p.age * 1.5 + p.phase), .3 * Math.sin(p.age * 1.2 + p.phase));
        piece.scale.setScalar(s);
        piece.updateMatrix();
        mesh.setMatrixAt(i, piece.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

function createFriendlySyringe(THREE, parent, kit) {
  const { mesh, box, round, matte } = kit, { radius, barrel: tall } = SYRINGE;
  const blue = matte(0x3f8ae0), pale = matte(0xdff0ff), gold = matte(0xffd24a), dark = matte(0x2a2e38), white = matte(0xffffff), pink = matte(0xff8ab8), cheek = matte(0xff9aa8);
  const object = addGroup(THREE, parent, 'AR friendly syringe', SYRINGE.x);
  const disc = (material, y, top, bottom, h, into) => mesh(new THREE.CylinderGeometry(top, bottom, h, 24), material, 0, y, 0, 1, 1, 1, into);
  // The plunger it stands on, with two little shoes.
  disc(blue, .1, .34, .38, .1, object);
  disc(pale, .6, .12, .12, .95, object);
  for (const s of [-1, 1]) mesh(round, gold, s * .16, .075, .22, .13, .075, .19, object);
  const barrel = addGroup(THREE, object, 'AR syringe barrel', 0, SYRINGE.rest, 0);
  disc(blue, .03, .43, .43, .06, barrel); // the finger grip
  const glass = new THREE.MeshLambertMaterial({ color: 0xe4f6ff, transparent: true, opacity: .32, depthWrite: false });
  disc(glass, tall / 2, radius, radius, tall, barrel).name = 'AR syringe glass';
  const medicine = addGroup(THREE, barrel, 'AR syringe medicine', 0, tall - .02, 0);
  mesh(new THREE.CylinderGeometry(radius - .03, radius - .03, 1, 24).translate(0, -.5, 0), pink, 0, 0, 0, 1, 1, 1, medicine);
  const piston = addGroup(THREE, barrel, 'AR syringe piston');
  disc(dark, 0, radius - .025, radius - .025, .1, piston);
  // The measuring lines, at the side of its face.
  for (let i = 0; i < 6; i++) { const a = .95; mesh(box, blue, Math.sin(a) * radius, .25 + i * .2, Math.cos(a) * radius, i % 2 ? .1 : .17, .025, .02, barrel).rotation.y = a; }
  // A soft round top without a needle, and the bubble wand.
  disc(blue, tall + .02, radius + .03, radius + .03, .08, barrel);
  mesh(new THREE.SphereGeometry(radius, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), pale, 0, tall + .05, 0, 1, .62, 1, barrel);
  disc(blue, tall + .32, .085, .11, .2, barrel);
  const wand = addGroup(THREE, barrel, 'AR bubble wand', 0, SYRINGE.top - SYRINGE.rest - .24, 0);
  mesh(new THREE.TorusGeometry(.2, .035, 8, 24), gold, 0, 0, 0, 1, 1, 1, wand);
  // The face.
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, barrel, 'AR syringe eye', s * .13, 1.2, radius - .01);
    mesh(new THREE.SphereGeometry(1, 12, 8), dark, 0, 0, 0, .055, .075, .035, eye);
    mesh(round, white, .016, .028, .03, .02, .024, .012, eye);
    return eye;
  });
  for (const s of [-1, 1]) mesh(round, cheek, s * .225, 1.05, .285, .055, .038, .03, barrel);
  mesh(new THREE.TorusGeometry(.095, .02, 6, 16, Math.PI).rotateZ(Math.PI), dark, 0, 1.09, radius + .005, 1, 1, 1, barrel);
  // Little arms with round gloves; the outer one waves.
  const arms = [-1, 1].map(s => {
    const a = s < 0 ? -.45 : 1.35, arm = addGroup(THREE, barrel, 'AR syringe arm', Math.sin(a) * radius, .5, Math.cos(a) * radius, a);
    mesh(new THREE.CylinderGeometry(.045, .045, .3, 8).rotateX(Math.PI / 2), blue, 0, 0, .13, 1, 1, 1, arm);
    mesh(round, white, 0, 0, .33, .1, .1, .1, arm);
    mesh(round, white, 0, .09, .29, .04, .06, .04, arm);
    return arm;
  });
  let time = 0;
  return {
    object, wand,
    /** `press` 0..1 pushes it down on its plunger, `wave` and `joy` lift its arms, `cosy` closes its eyes. */
    update(dt, { press, wave, joy, cosy }) {
      time += dt;
      const down = SYRINGE.press * press, bottom = .2 + down; // the piston's height inside the barrel
      barrel.position.y = SYRINGE.rest - down;
      piston.position.y = bottom;
      medicine.scale.y = tall - .07 - bottom;
      object.rotation.z = .025 * Math.sin(time * 1.6) * (1 - cosy);
      const blink = time % 3.7 < .16 ? 1 : 0;
      for (const eye of eyes) eye.scale.y = Math.max(.14, 1 - Math.max(blink, cosy) * .86);
      arms[0].rotation.x = .35 - .8 * joy - .1 * Math.sin(time * 1.6);
      arms[1].rotation.x = .35 - 1.5 * Math.max(wave, joy) + .3 * Math.sin(time * 7) * Math.max(wave, joy);
    },
  };
}

export function createSyringeAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'AR Doctor and syringe';
  const figure = addGroup(THREE, object, 'AR doctor pair', 0, 0, 0); // the scene's units, the feet at 0
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  const syringe = createFriendlySyringe(THREE, figure, kit);
  const doctor = createPerson(THREE, figure, kit, LOOKS.doctor, { x: DOCTOR.x, yaw: DOCTOR.yaw });
  // The invisible story tap target must not affect the AR size.
  doctor.hit.removeFromParent();
  doctor.hit.geometry.dispose();
  doctor.hit.material.dispose();

  const bubbles = createFloaters(THREE, figure, { name: 'AR bubbles', count: 40, colors: [0xbfe8ff, 0xffd0ec, 0xd8ffd8, 0xfff0b8], geometry: new THREE.IcosahedronGeometry(1, 2),
    material: new THREE.MeshLambertMaterial({ transparent: true, opacity: .55, depthWrite: false, emissive: 0x304050 }) });
  const stars = createFloaters(THREE, figure, { name: 'AR stars', count: 36, colors: [0xffd23a, 0xff8ab8, 0x6cc8ff, 0x9ae86a], geometry: starGeometry(THREE, 2, .4),
    material: new THREE.MeshLambertMaterial({ emissive: 0x403418, flatShading: true }) });
  const hearts = createFloaters(THREE, figure, { name: 'AR hearts', count: 10, colors: [0xff5a7a, 0xff8ab8], geometry: heartGeometry(THREE, 2, .4),
    material: new THREE.MeshLambertMaterial({ emissive: 0x401018, flatShading: true }) });

  const scale = AR_SYRINGE_HEIGHT / SYRINGE.top;
  figure.scale.setScalar(scale);
  createSoftShadow(THREE, figure, { radius: .62, opacity: .55, x: DOCTOR.x, y: .003 / scale, name: 'AR doctor shadow' });
  const shadow = createSoftShadow(THREE, figure, { radius: .72, opacity: .6, x: SYRINGE.x, y: .005 / scale, name: 'AR syringe shadow' });

  // His arms lie along the round barrel: each upper arm points along the line that just
  // touches it, and the forearm bends on round it, so no arm ever goes through.
  const down = new THREE.Vector3(0, -1, 0), aim = new THREE.Vector3(), from = new THREE.Vector3(), wanted = new THREE.Quaternion(), above = new THREE.Quaternion();
  function point(joint, amount) { // turns a bone toward `aim`, given in the figure's space
    joint.parent.getWorldQuaternion(above).invert();
    figure.getWorldQuaternion(wanted);
    aim.applyQuaternion(wanted).applyQuaternion(above).normalize();
    joint.quaternion.slerp(wanted.setFromUnitVectors(down, aim), amount);
    joint.updateWorldMatrix(false, true);
  }
  function embrace(side, sign, amount) { // sign: 1 behind the barrel, -1 in front of it
    if (amount < .001) return;
    const shoulder = doctor.joint(`${side}Shoulder`), elbow = doctor.joint(`${side}Elbow`), wrist = doctor.joint(`${side}Wrist`);
    figure.worldToLocal(shoulder.getWorldPosition(from));
    const dx = SYRINGE.x - from.x, dz = -from.z, far = Math.hypot(dx, dz);
    const touch = Math.sqrt(Math.max(0, far * far - ROUND * ROUND));
    const heading = Math.atan2(dx, dz) + sign * Math.asin(Math.min(1, ROUND / far)), slope = -.45;
    const bend = -sign * .7 * Math.max(0, Math.min(1, (2 * UPPER_ARM - touch) / UPPER_ARM));
    aim.set(Math.sin(heading), slope, Math.cos(heading));
    point(shoulder, amount);
    aim.set(Math.sin(heading + bend * .5), slope, Math.cos(heading + bend * .5));
    point(elbow, amount);
    aim.set(Math.sin(heading + bend), slope, Math.cos(heading + bend));
    point(wrist, amount);
  }

  // Bobbing: `n` presses inside a window, still at both ends.
  const bob = (t, [a, b], n) => (t <= a || t >= b ? 0 : .5 - .5 * Math.cos((t - a) / (b - a) * n * Math.PI * 2));
  const mouth = new THREE.Vector3();
  let clock = 0, lastPress = 0, wait = 0;
  function update(dt) {
    clock = (clock + dt) % AR_SYRINGE_CYCLE;
    const t = clock, calm = reducedMotion(), hello = hold(t, [S.hello[0], S.hello[1] - .8], .8), hug = hold(t, [S.hug[0], S.hug[1] - 1], 1), joy = hold(t, [S.joy[0], S.joy[1] - .8], .8);
    const press = Math.max(bob(t, S.bubbles, calm ? 1 : 3), bob(t, S.stars, calm ? 1 : 2));
    const hop = calm ? 0 : Math.max(0, Math.sin((t - S.joy[0]) / (S.joy[1] - S.joy[0]) * Math.PI * 3)) * joy;
    syringe.object.position.y = .22 * hop;
    shadow.setHeight(hop * .6);
    syringe.update(dt, { press, wave: hello, joy, cosy: hug });

    Object.assign(doctor.travel, { weight: 1, x: DOCTOR.x, z: 0, yaw: DOCTOR.yaw + (DOCTOR.hugYaw - DOCTOR.yaw) * hug, cheer: joy });
    doctor.update(dt);
    // He waves with his free hand; the other arm stays round his friend.
    const greet = hello * (1 - hug), arm = doctor.joint('rightShoulder'), elbow = doctor.joint('rightElbow');
    if (greet > .001) {
      arm.rotation.x -= 2.3 * greet; arm.rotation.z -= .4 * greet;
      elbow.rotation.x -= (.6 + .3 * Math.sin(t * 6)) * greet;
    }
    doctor.joint('head').rotation.y -= .55 * hug; // his face stays in view during the hug
    figure.updateWorldMatrix(true, true);
    embrace('left', 1, 1);
    embrace('right', -1, hug);

    // Pushing down blows; coming up again draws breath.
    figure.worldToLocal(syringe.wand.getWorldPosition(mouth));
    const blowing = press - lastPress > dt * .15;
    lastPress = press;
    wait -= dt;
    if (wait <= 0 && blowing) {
      wait = .09;
      if (t < S.hug[0]) bubbles.emit(mouth, { size: .12, life: 4, rise: .32, out: .36 });
      else { stars.emit(mouth, { size: .1, life: 2.6, rise: .4, out: .55 }); if (!calm) stars.emit(mouth, { size: .08, life: 2.4, rise: .15, out: .7 }); }
    }
    if (wait <= 0 && hug > .8) { wait = .7; hearts.emit(mouth, { size: .12, life: 2.4, rise: .3, out: .16 }); }
    bubbles.update(dt); stars.update(dt); hearts.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, figure);
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update }; // both face the viewer
}
