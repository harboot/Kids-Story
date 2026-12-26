import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// The diving robot (original design): a yellow float on an open frame, thrusters, two lamps,
// a camera in a round window and an arm with a claw. People steer it from the boat.
export const ROV = Object.freeze({ half: .85, under: .5, top: .72, arm: Object.freeze([0, -.3, .72]), rest: .2, reach: .85 });
const YELLOW = 0xffc21f, DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, ORANGE = 0xff7a2a, WHITE = 0xf6f7fa;

export function createRov(THREE, parent, kit, { name = 'Diver', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  s.box(YELLOW, 0, .36, 0, 1.36, .42, 1.1); for (const x of [-.68, .68]) s.pipe(YELLOW, x, .36, 0, .21, .21, 1.1, 16).rotation.x = Math.PI / 2;
  s.box(ORANGE, 0, .58, 0, 1.2, .04, .24); s.ring(STEEL, 0, .66, 0, .12, .032, 18); s.box(BLACK, .42, .36, .556, .34, .14, .012); for (let i = 0; i < 4; i++) s.box(WHITE, .3 + i * .08, .36, .566, .04, .07, .006);
  for (const x of [-.66, .66]) { for (const z of [-.5, .5]) s.pipe(DARK, x, -.08, z, .045, .045, .5, 8); s.pipe(DARK, x, -.36, 0, .05, .05, 1.14, 8).rotation.x = Math.PI / 2; }
  s.box(DARK, 0, .1, 0, 1.3, .08, .9); s.box(STEEL, 0, -.1, -.14, .7, .26, .46);
  const rotors = [];
  for (const [x, z] of [[-.95, -.25], [.95, -.25], [-.3, -.66], [.3, -.66]]) {
    const pod = group(body, `${name} thruster`, x, .1, z), p = shapes(pod);
    p.ring(DARK, 0, 0, 0, .18, .05, 20); p.pipe(STEEL, 0, 0, 0, .05, .05, .16, 10).rotation.x = Math.PI / 2;
    const rotor = group(pod, `${name} rotor`), r = shapes(rotor); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; r.box(ORANGE, Math.sin(a) * .08, Math.cos(a) * .08, 0, .06, .13, .015).rotation.set(0, .4, -a); }
    rotors.push(rotor);
  }
  // Camera dome and two lamps, each with a cone of light.
  s.pipe(DARK, 0, .1, .53, .2, .2, .14, 18).rotation.x = Math.PI / 2; s.ball(0x9fd8ff, 0, .1, .62, .15, .15, .08); s.ball(BLACK, 0, .1, .69, .07, .07, .03);
  const glass = new THREE.MeshBasicMaterial({ color: 0x55606c }); glass.userData.recolors = true;
  const beam = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide });
  const cone = new THREE.ConeGeometry(.55, 1.8, 20, 1, true);
  const beams = [-.48, .48].map(x => {
    s.pipe(STEEL, x, .14, .6, .12, .14, .16, 16).rotation.x = Math.PI / 2; mesh(kit.round, glass, x, .14, .69, .095, .095, .03, body).name = `${name} lamp`;
    const light = group(body, `${name} beam`, x, .14, .7), shine = mesh(cone, beam, 0, -.14, .9, 1, 1, 1, light); shine.rotation.x = -Math.PI / 2 + .15; shine.name = `${name} light`;
    return light;
  });
  // The arm: a rod that slides down from the front, with a claw of two fingers.
  const [ax, ay, az] = ROV.arm;
  s.box(DARK, ax, ay + .24, az - .14, .16, .16, .3); s.pipe(STEEL, ax, ay + .06, az, .07, .07, .34, 10);
  const hand = group(body, `${name} hand`, ax, ay - ROV.rest, az), h = shapes(hand);
  h.pipe(WHITE, 0, .5, 0, .035, .035, .92, 8); h.ball(DARK, 0, .04, 0, .09);
  const fingers = [-1, 1].map(side => { const finger = group(hand, `${name} finger`, side * .05, 0, 0), f = shapes(finger); f.box(ORANGE, side * .05, -.08, 0, .04, .2, .1); f.box(ORANGE, side * .02, -.18, 0, .09, .04, .1); return finger; });
  const hit = hitArea ? createHitBox(THREE, object, { radius: 1.15, y: .15, name: `${name} hit area` }) : null;
  let time = 0, turn = 0, power = 0;
  return {
    object, hit,
    /** At [x, y, z] (its middle); `lamps` 0..1, `reach` how far the hand is down, `grip` closes the claw. */
    place(x, y, z, { yaw = 0, lamps = 0, spin = 0, reach = ROV.rest, grip = 0, flash = 0 } = {}) {
      object.position.set(x, y, z); object.rotation.y = yaw; power = spin; hand.position.y = ay - reach;
      fingers.forEach((finger, i) => { finger.rotation.z = (i ? 1 : -1) * .5 * (1 - clamp01(grip)); });
      glass.color.set(0x55606c).lerp(bright, clamp01(Math.max(lamps, flash)));
      for (const light of beams) { const k = Math.max(lamps, flash * 1.3); light.visible = k > .03; light.scale.setScalar(Math.max(.01, k)); }
    },
    update(dt) { time += dt; turn += dt * 7 * power; rotors.forEach((rotor, i) => { rotor.rotation.z = (i % 2 ? -turn : turn) + i; }); },
    reset() { time = turn = power = 0; },
  };
}
const bright = { r: 1, g: .97, b: .75, isColor: true };

/** An octopus whose arms curl; `wave` 0..1 lifts one, `joy` 0..1 makes it bounce. */
export function createOctopus(THREE, parent, kit, { name = 'Octopus' } = {}) {
  const { shapes, group } = kit, object = group(parent, name), body = group(object, `${name} body`), s = shapes(body), SKIN = 0xf2705a, SPOT = 0xffa08a;
  s.ball(SKIN, 0, .85, 0, .52, .6, .5); s.ball(SPOT, -.2, 1.33, .1, .11, .07, .1); s.ball(SPOT, .22, 1.24, -.1, .09, .07, .08);
  for (const x of [-.19, .19]) { s.ball(0xffffff, x, .9, .43, .15, .17, .08); s.ball(0x1d222b, x, .88, .5, .075, .09, .04); s.ball(0xffffff, x - .03, .93, .535, .025); }
  s.ring(0x8a2f2a, 0, .66, .47, .09, .018, 14, Math.PI).rotation.z = Math.PI;
  const arms = Array.from({ length: 8 }, (_, i) => {
    const a = (i + .5) / 8 * TAU, root = group(body, `${name} arm`, Math.sin(a) * .32, .42, Math.cos(a) * .32, a);
    let joint = root; const joints = [];
    for (let k = 0; k < 5; k++) { joint = group(joint, `${name} arm part`, 0, k ? -.02 : 0, k ? .2 : 0); const j = shapes(joint); j.ball(k % 2 ? SKIN : 0xe8604a, 0, 0, .1, .13 - k * .018, .11 - k * .016, .16); joints.push(joint); }
    return joints;
  });
  let time = 0, swing = 0;
  return {
    object,
    update(dt, { wave = 0, joy = 0 } = {}) {
      time += dt; swing += dt * 6;
      body.position.y = .04 * Math.sin(time * 1.6) + .2 * joy * Math.sin(swing * .5) ** 2;
      arms.forEach((joints, i) => joints.forEach((joint, k) => {
        const up = i === 0 ? wave : 0;
        joint.rotation.x = (k < 2 ? .22 : -.18) * (1 - up) - .42 * up + .07 * Math.sin(time * 1.8 + i + k) + (up && k > 1 ? .28 * up * Math.sin(swing) : 0);
      }));
    },
    reset() { time = swing = 0; },
  };
}
