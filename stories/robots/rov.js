import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// The diving robot (original design): a yellow float on an open frame, thrusters, two lamps,
// a camera in a round window and an arm with a claw. People steer it from the boat.
export const ROV = Object.freeze({ half: .85, under: .5, top: .72, arm: Object.freeze([.27, -.3, .74]), rest: .2, reach: .85 });
const YELLOW = 0xffc21f, AMBER = 0xd99a10, RED = 0xe8383f, DARK = 0x333b49, BLACK = 0x1d222b, STEEL = 0xb4c0d0, ORANGE = 0xff7a2a, WHITE = 0xf6f7fa;

export function createRov(THREE, parent, kit, { name = 'Diver', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011), s = shapes(body);
  // The float: a yellow block with rounded sides and ends, panel seams, screws and stripes.
  s.box(YELLOW, 0, .36, 0, 1.36, .42, 1.1);
  for (const x of [-.68, .68]) { s.pipe(YELLOW, x, .36, 0, .21, .21, 1.1, 40).rotation.x = Math.PI / 2; for (const z of [-.55, .55]) s.orb(YELLOW, x, .36, z, .21, .21, .07); }
  s.box(ORANGE, 0, .578, 0, 1.2, .022, .24);
  for (const z of [-.3, .3]) s.box(AMBER, 0, .574, z, 1.34, .012, .018);
  for (const x of [-.45, .45]) for (const z of [-.42, -.2, .2, .42]) s.pipe(STEEL, x, .576, z, .022, .022, .014, 12);
  s.ring(STEEL, 0, .66, 0, .12, .028, 36); for (const x of [-.12, .12]) s.pipe(DARK, x, .6, 0, .045, .055, .04, 18);
  s.pipe(BLACK, 0, .605, -.32, .05, .065, .07, 18); s.pipe(STEEL, 0, .655, -.32, .035, .035, .04, 14); // where the cable plugs in
  s.pipe(DARK, -.48, .73, -.4, .008, .012, .3, 8); s.orb(RED, -.48, .9, -.4, .035); // the antenna
  for (const x of [-.891, .891]) for (let i = 0; i < 4; i++) s.box(DARK, x, .36, -.21 + i * .14, .012, .17, .05); // side vents
  s.box(BLACK, -.36, .36, .556, .3, .14, .012); for (let i = 0; i < 4; i++) s.box(WHITE, -.45 + i * .06, .36, .566, .03, .07, .006); // the name plate
  s.box(ORANGE, .38, .44, .556, .28, .035, .012); s.box(ORANGE, .38, .3, .556, .28, .035, .012);
  for (const x of [-.6, .6]) for (const y of [.22, .5]) s.orb(STEEL, x, y, .556, .022, .022, .012);
  // The frame: posts, round skids, cross bars and the equipment tubes under the float.
  for (const x of [-.66, .66]) {
    for (const z of [-.5, .5]) { s.pipe(DARK, x, -.08, z, .042, .042, .52, 16); s.orb(STEEL, x, .14, z, .065, .04, .065); s.orb(STEEL, x, -.34, z, .065, .045, .065); }
    s.pipe(DARK, x, -.36, 0, .05, .05, 1.14, 18).rotation.x = Math.PI / 2; for (const z of [-.57, .57]) s.orb(BLACK, x, -.36, z, .058);
  }
  for (const z of [-.5, .5]) s.pipe(DARK, 0, -.34, z, .03, .03, 1.32, 12).rotation.z = Math.PI / 2;
  s.box(DARK, 0, .1, 0, 1.3, .08, .9);
  for (const x of [-.2, .2]) { s.pipe(STEEL, x, -.11, -.14, .13, .13, .46, 28).rotation.x = Math.PI / 2; for (const z of [-.37, .09]) s.orb(BLACK, x, -.11, z, .12, .12, .05); for (const z of [-.27, -.01]) s.ring(DARK, x, -.11, z, .133, .014, 32); }
  // Cables from the tubes to the camera and the lamps.
  for (const x of [-.34, .34]) { const cable = s.ring(BLACK, x, .02, .34, .18, .016, 24, Math.PI); cable.rotation.set(0, Math.PI / 2, Math.PI); }
  const rotors = [];
  for (const [x, z] of [[-.95, -.25], [.95, -.25], [-.3, -.66], [.3, -.66]]) {
    const pod = group(body, `${name} thruster`, x, .1, z), p = shapes(pod);
    p.ring(DARK, 0, 0, 0, .18, .045, 40); for (const d of [-.055, .055]) p.ring(STEEL, 0, 0, d, .18, .012, 40);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; p.box(STEEL, Math.sin(a) * .09, Math.cos(a) * .09, -.07, .016, .18, .016).rotation.z = -a; }
    p.pipe(STEEL, 0, 0, -.02, .055, .055, .15, 20).rotation.x = Math.PI / 2;
    const rotor = group(pod, `${name} rotor`), r = shapes(rotor); r.orb(DARK, 0, 0, .065, .05, .05, .045);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, blade = r.orb(ORANGE, Math.sin(a) * .085, Math.cos(a) * .085, 0, .042, .08, .01); blade.rotation.set(0, .4, -a); }
    rotors.push(rotor);
  }
  // Camera dome and two lamps, each with a cone of light.
  s.pipe(DARK, 0, .1, .53, .2, .2, .14, 40).rotation.x = Math.PI / 2; s.ring(STEEL, 0, .1, .603, .175, .018, 48);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.orb(STEEL, Math.sin(a) * .177, .1 + Math.cos(a) * .177, .622, .016); }
  s.orb(0x9fd8ff, 0, .1, .61, .145, .145, .09); s.ring(DARK, 0, .1, .693, .075, .014, 36); s.orb(BLACK, 0, .1, .695, .062, .062, .028); s.orb(WHITE, -.022, .125, .724, .016, .016, .006);
  const glass = new THREE.MeshBasicMaterial({ color: 0x55606c }); glass.userData.recolors = true;
  const beam = new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide });
  const cone = new THREE.ConeGeometry(.55, 1.8, 20, 1, true);
  const beams = [-.48, .48].map(x => {
    s.pipe(STEEL, x, .14, .6, .12, .14, .16, 32).rotation.x = Math.PI / 2; s.ring(DARK, x, .14, .685, .108, .016, 36); s.ring(DARK, x, .14, .56, .135, .016, 36); s.box(DARK, x, .26, .57, .06, .09, .07); mesh(kit.round, glass, x, .14, .69, .095, .095, .03, body).name = `${name} lamp`;
    const light = group(body, `${name} beam`, x, .14, .7), shine = mesh(cone, beam, 0, -.14, .9, 1, 1, 1, light); shine.rotation.x = -Math.PI / 2 + .15; shine.name = `${name} light`;
    return light;
  });
  // The arm: a rod that slides down from the front, with a claw of two fingers.
  const [ax, ay, az] = ROV.arm;
  s.box(DARK, ax, ay + .24, az - .16, .14, .14, .26); s.orb(STEEL, ax, ay + .24, az - .09, .085);
  s.pipe(STEEL, ax, ay + .44, az, .055, .055, .72, 24); for (const y of [.09, .79]) s.pipe(DARK, ax, ay + y, az, .068, .068, .05, 24); s.orb(ORANGE, ax, ay + .83, az, .05, .025, .05);
  const hand = group(body, `${name} hand`, ax, ay - ROV.rest, az), h = shapes(hand);
  h.pipe(WHITE, 0, .52, 0, .03, .03, .94, 18); h.pipe(DARK, 0, .11, 0, .05, .05, .05, 20); h.orb(DARK, 0, .04, 0, .085, .07, .075);
  for (const z of [-.078, .078]) h.orb(STEEL, 0, .04, z, .028, .028, .012);
  const fingers = [-1, 1].map(side => {
    const finger = group(hand, `${name} finger`, side * .05, 0, 0), f = shapes(finger);
    f.orb(STEEL, side * .02, .015, 0, .032, .032, .06); f.box(ORANGE, side * .05, -.075, 0, .036, .18, .095); f.box(ORANGE, side * .02, -.175, 0, .09, .036, .095);
    for (const z of [-.028, .028]) f.box(DARK, side * .004, -.152, z, .03, .016, .018);
    return finger;
  });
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
