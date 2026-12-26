import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// The delivery drone (original design): a round white body, four rotors in rings, two skids,
// a camera and a hook. The medicine box hangs under it and comes down with a parachute.
export const DRONE = Object.freeze({ half: 1, rest: .3, hang: .12 });
const WHITE = 0xf6f7fa, BLUE = 0x2f8fe0, DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, RED = 0xe8383f, ORANGE = 0xff8a1f;

export function createDrone(THREE, parent, kit, { name = 'Drone', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  s.ball(WHITE, 0, .42, 0, .46, .24, .56); s.ball(BLUE, 0, .52, -.04, .36, .2, .44); s.box(ORANGE, 0, .42, .52, .34, .08, .1); s.box(RED, 0, .43, -.555, .2, .07, .04);
  s.pipe(DARK, 0, .28, .28, .11, .13, .12, 16); s.pipe(BLACK, 0, .25, .38, .08, .08, .05, 18).rotation.x = Math.PI / 2;
  const glow = new THREE.MeshBasicMaterial({ color: 0x66f0ff }); glow.userData.recolors = true;
  mesh(kit.round, glow, 0, .25, .41, .045, .045, .015, body).name = 'Drone eye';
  for (const x of [-.34, .34]) { s.pipe(DARK, x, .05, 0, .035, .035, .9, 8).rotation.x = Math.PI / 2; for (const z of [-.25, .25]) s.pipe(DARK, x * .9, .17, z, .025, .025, .27, 6).rotation.z = Math.sign(x) * .25; }
  const rotors = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const arm = s.box(STEEL, x * .42, .47, z * .42, .09, .07, .62); arm.rotation.y = Math.atan2(x, z);
    s.pipe(DARK, x * .65, .52, z * .65, .09, .1, .16, 14); s.ring(BLUE, x * .65, .62, z * .65, .33, .028, 30).rotation.x = Math.PI / 2;
    for (const a of [0, Math.PI / 2]) s.box(STEEL, x * .65, .54, z * .65, .66, .02, .025).rotation.y = a;
    s.ball(x > 0 ? 0x5ce08a : RED, x * .65, .43, z * .65, .04);
    const rotor = group(body, `${name} rotor`, x * .65, .64, z * .65), r = shapes(rotor);
    r.pipe(ORANGE, 0, .015, 0, .04, .05, .06, 10); for (const side of [-1, 1]) r.box(DARK, side * .16, 0, 0, .28, .012, .07).rotation.x = side * .2;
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
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.sin(a), z = Math.cos(a); c.box(i % 2 ? ORANGE : WHITE, x * .3, .98, z * .3, .44, .05, .5).rotation.set(Math.cos(a) * .5, a, -Math.sin(a) * .5); c.pipe(DARK, x * .25, .42, z * .25, .006, .006, .98, 4).rotation.set(Math.cos(a) * .52, 0, -Math.sin(a) * .52); }
  c.ball(ORANGE, 0, 1.12, 0, .26, .09, .26);
  return {
    object,
    place(x, y, z, { open = 0, size = 1, swing = 0 } = {}) {
      object.position.set(x, y, z); object.rotation.z = swing; object.scale.setScalar(Math.max(.01, size)); object.visible = size > .02;
      chute.scale.setScalar(Math.max(.01, clamp01(open))); chute.visible = open > .02;
    },
  };
}
