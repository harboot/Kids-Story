import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// The delivery drone (original design): a round white body, four rotors in rings, two skids,
// a camera and a hook. The medicine box hangs under it and comes down with a parachute.
export const DRONE = Object.freeze({ half: 1, rest: .3, hang: .12 });
const WHITE = 0xf6f7fa, BLUE = 0x2f8fe0, DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, RED = 0xe8383f, ORANGE = 0xff8a1f;

export function createDrone(THREE, parent, kit, { name = 'Drone', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  // The shell: a smooth white body, a blue canopy, a belly, a seam ring, vents and a battery.
  s.orb(WHITE, 0, .42, 0, .44, .22, .54); s.orb(BLUE, 0, .53, -.02, .34, .18, .42); s.orb(STEEL, 0, .34, 0, .34, .15, .42);
  s.ring(STEEL, 0, .42, 0, .5, .012, 48).rotation.x = Math.PI / 2;
  body.children[body.children.length - 1].scale.set(.885, 1.085, 1);
  s.orb(DARK, 0, .675, .1, .14, .05, .17); s.orb(0x8fe4ff, 0, .705, .15, .06, .03, .07); // the sensor window on top
  s.box(DARK, 0, .66, -.24, .26, .08, .2); s.box(ORANGE, 0, .705, -.24, .18, .012, .12); // the battery
  for (let i = 0; i < 3; i++) for (const x of [-1, 1]) s.box(DARK, x * .425, .39, -.14 + i * .09, .035, .03, .045);
  s.box(ORANGE, 0, .43, .535, .3, .06, .06); for (const x of [-.11, .11]) s.orb(0xfff3b0, x, .43, .57, .035, .035, .02); // nose and headlights
  s.orb(RED, 0, .44, -.54, .09, .03, .025);
  for (const x of [-.1, .1]) { s.pipe(DARK, x, .72, -.4, .008, .012, .2, 8).rotation.set(-.5, 0, -x); s.orb(ORANGE, x * 1.1, .81, -.45, .022); }
  // The camera on its gimbal.
  s.pipe(STEEL, 0, .25, .3, .05, .05, .07, 16); s.orb(DARK, 0, .2, .34, .1, .095, .095); for (const x of [-.11, .11]) s.pipe(STEEL, x, .2, .34, .028, .028, .03, 14).rotation.z = Math.PI / 2;
  s.pipe(BLACK, 0, .2, .42, .062, .07, .05, 24).rotation.x = Math.PI / 2; s.ring(STEEL, 0, .2, .447, .06, .01, 24);
  const glow = new THREE.MeshBasicMaterial({ color: 0x66f0ff }); glow.userData.recolors = true;
  mesh(kit.round, glow, 0, .2, .45, .038, .038, .014, body).name = 'Drone eye';
  s.pipe(STEEL, 0, .17, 0, .018, .018, .08, 10); s.ring(DARK, 0, .125, 0, .03, .009, 16, Math.PI * 1.5); // the hook
  // Landing gear: two skids on curved-looking legs with rubber tips.
  for (const x of [-.34, .34]) {
    s.pipe(DARK, x, .05, 0, .033, .033, .86, 14).rotation.x = Math.PI / 2;
    for (const z of [-.43, .43]) s.orb(BLACK, x, .05, z, .042);
    for (const z of [-.25, .25]) { s.pipe(DARK, x * .9, .17, z, .022, .03, .28, 10).rotation.z = Math.sign(x) * .25; s.orb(STEEL, x * .8, .3, z, .045); }
  }
  const rotors = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const turned = Math.atan2(x, z);
    const arm = s.pipe(WHITE, x * .43, .47, z * .43, .042, .055, .6, 14); arm.rotation.order = 'YXZ'; arm.rotation.set(Math.PI / 2, turned, 0);
    s.orb(STEEL, x * .27, .47, z * .27, .085, .065, .085); // the folding joint
    s.pipe(DARK, x * .65, .5, z * .65, .095, .07, .14, 24); for (const y of [.47, .51]) s.ring(STEEL, x * .65, y, z * .65, .093, .007, 24).rotation.x = Math.PI / 2;
    s.pipe(STEEL, x * .65, .585, z * .65, .055, .085, .035, 24);
    s.ring(BLUE, x * .65, .63, z * .65, .33, .026, 48).rotation.x = Math.PI / 2; s.ring(WHITE, x * .65, .6, z * .65, .33, .009, 48).rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const a = turned + Math.PI + (i - 1) * 1.9, strut = s.box(STEEL, x * .65 + Math.sin(a) * .2, .55, z * .65 + Math.cos(a) * .2, .022, .022, .27); strut.rotation.y = a; }
    s.orb(x > 0 ? 0x5ce08a : RED, x * .65, .42, z * .65, .038, .03, .038);
    const rotor = group(body, `${name} rotor`, x * .65, .645, z * .65), r = shapes(rotor);
    r.pipe(STEEL, 0, 0, 0, .025, .025, .05, 12); r.orb(ORANGE, 0, .035, 0, .042, .032, .042);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3, blade = r.orb(DARK, Math.sin(a) * .16, 0, Math.cos(a) * .16, .042, .007, .14); blade.rotation.order = 'YXZ'; blade.rotation.set(0, a, .22); r.orb(ORANGE, Math.sin(a) * .285, 0, Math.cos(a) * .285, .018, .006, .024).rotation.y = a; }
    rotors.push(rotor);
  }
  const hit = hitArea ? createHitBox(THREE, object, { radius: 1.1, y: .4, name: `${name} hit area` }) : null;
  let time = 0, turn = 0, power = 0;
  return {
    object, hit,
    /** At [x, y, z] (y = its skids); `spin` 0..1 turns the rotors, `tilt` leans it forward. */
    place(x, y, z, { yaw = 0, spin = 0, tilt = 0 } = {}) { object.position.set(x, y, z); object.rotation.y = yaw; body.rotation.x = tilt; power = spin; },
    update(dt) {
      time += dt; turn += dt * 7 * power; rotors.forEach((rotor, i) => { rotor.rotation.y = (i % 2 ? -turn : turn) + i; });
      glow.color.set(0x66f0ff).multiplyScalar(.85 + .15 * Math.sin(time * 3));
    },
    reset() { time = turn = power = 0; },
  };
}

/** The medicine box with its parachute; `place` takes the bottom of the box, `open` 0..1 the parachute. */
export function createParcel(THREE, parent, kit, { name = 'Parcel' } = {}) {
  const { shapes, group } = kit, object = group(parent, name), box = group(object, `${name} box`, .0017, .0013, .0019), s = shapes(box);
  s.box(WHITE, 0, .2, 0, .5, .4, .42); s.box(0xdfe6f0, 0, .41, 0, .54, .04, .46);
  for (const side of [-1, 1]) { s.box(RED, 0, .2, side * .216, .24, .08, .012); s.box(RED, 0, .2, side * .216, .08, .24, .012); }
  const chute = group(object, `${name} parachute`, 0, .42, 0), c = shapes(chute);
  // A round canopy of eight gores, with an inner side so it also shows from below.
  const R = .58, DOWN = 1.15, MIDDLE = .52, rim = R * Math.sin(DOWN), edge = MIDDLE + R * Math.cos(DOWN);
  const gore = i => {
    const outer = new THREE.SphereGeometry(R, 5, 8, i * TAU / 8, TAU / 8, 0, DOWN).toNonIndexed();
    const from = outer.getAttribute('position').array, all = new Float32Array(from.length * 2);
    all.set(from);
    for (let t = 0; t < from.length; t += 9) for (let v = 0; v < 3; v++) for (let k = 0; k < 3; k++) all[from.length + t + v * 3 + k] = from[t + (2 - v) * 3 + k] * .975;
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.BufferAttribute(all, 3)); shape.computeVertexNormals();
    return shape;
  };
  for (let i = 0; i < 8; i++) kit.mesh(gore(i), kit.matte(i % 2 ? ORANGE : WHITE), 0, MIDDLE, 0, 1, 1, 1, chute);
  c.orb(BLUE, 0, MIDDLE + R, 0, .08, .025, .08);
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 8; i++) {
    // SphereGeometry's seams are at (-cos, sin) of their angle.
    const a = i * TAU / 8, to = new THREE.Vector3(-Math.cos(a) * rim, edge, Math.sin(a) * rim);
    c.pipe(DARK, to.x / 2, to.y / 2, to.z / 2, .005, .005, to.length(), 5).quaternion.setFromUnitVectors(up, to.normalize());
    s.orb(STEEL, 0, .44, 0, .03, .02, .03);
  }
  return {
    object,
    place(x, y, z, { open = 0, size = 1, swing = 0 } = {}) {
      object.position.set(x, y, z); object.rotation.z = swing; object.scale.setScalar(Math.max(.01, size)); object.visible = size > .02;
      chute.scale.setScalar(Math.max(.01, clamp01(open))); chute.visible = open > .02;
    },
  };
}
