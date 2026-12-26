import { createHitBox } from '../../core/story-scene.js';
import { TAU } from './props.js';

// The factory's robot arm (original design): a bolted pedestal, a turntable, two long links
// with motors, pistons and cables, a turning wrist, a two-finger gripper and a paint spray.
// `aim(x, y, z)` puts the tool's tip there (in the parent's space) with the tool hanging down.
export const ARM = Object.freeze({ shoulder: 1.9, upper: 2.5, fore: 2.3, tool: .7 });
/** Where the tool's tip waits when nothing is going on, from the arm's foot. */
export const ARM_REST = Object.freeze([0, 3.5, 1.7]);
const ORANGE = 0xff8a1f, DEEP = 0xd9690f, DARK = 0x333b49, STEEL = 0xa9b6c8, BLACK = 0x1d222b, YELLOW = 0xffd23a, WHITE = 0xf6f7fa;

export function createArm(THREE, parent, kit, { x = 0, z = 0, name = 'Robot arm', hitArea = true } = {}) {
  const { shapes, group, mesh, matte } = kit, object = group(parent, name, x, 0, z), base = shapes(object);
  // The pedestal: a plate with bolts, a striped column and a rim.
  base.pipe(DARK, 0, .09, 0, .95, 1, .18, 24);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; base.pipe(STEEL, Math.sin(a) * .8, .21, Math.cos(a) * .8, .07, .07, .08, 6); }
  base.pipe(ORANGE, 0, .72, 0, .6, .72, 1.1, 24);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; base.box(i % 2 ? YELLOW : BLACK, Math.sin(a) * .7, .36, Math.cos(a) * .7, .26, .16, .05).rotation.y = a; }
  base.pipe(STEEL, 0, 1.34, 0, .66, .66, .12, 24);

  const turn = group(object, `${name} turn`, 0, 1.4, 0), t = shapes(turn);
  t.pipe(DEEP, 0, .14, 0, .6, .62, .28, 24);
  for (const side of [-1, 1]) t.box(ORANGE, side * .4, .52, 0, .2, .72, .66);
  t.box(DARK, 0, .42, -.52, .62, .5, .4); for (let i = 0; i < 4; i++) t.box(STEEL, 0, .26 + i * .11, -.73, .5, .035, .03); // the motor and its cooling slats
  const lamp = new THREE.MeshBasicMaterial({ color: 0x5ce08a }); lamp.userData.recolors = true;
  mesh(kit.round, lamp, 0, .74, -.52, .11, .1, .11, turn).name = 'Arm light';

  /** A joint's round motor housing with a cap and a ring of bolts, along the x axis. */
  const hub = (into, r, wide) => {
    const h = shapes(into);
    h.pipe(DARK, 0, 0, 0, r, r, wide, 24).rotation.z = Math.PI / 2;
    for (const side of [-1, 1]) {
      h.pipe(STEEL, side * (wide / 2 + .03), 0, 0, r * .6, r * .6, .07, 18).rotation.z = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; h.ball(BLACK, side * (wide / 2 + .08), Math.sin(a) * r * .42, Math.cos(a) * r * .42, .03); }
    }
  };
  /** A link along +y: two tapering side plates, a spine, a piston and a cable. */
  const link = (into, long, wide, thick) => {
    const l = shapes(into);
    l.pipe(ORANGE, 0, long / 2, 0, thick * .62, thick, long * .86, 10);
    for (const side of [-1, 1]) l.box(DEEP, side * wide, long / 2, 0, .07, long * .8, thick * .8);
    l.box(WHITE, 0, long * .52, thick * .84, .2, long * .36, .04); l.box(BLACK, 0, long * .52, thick * .87, .11, long * .28, .02);
    l.pipe(STEEL, 0, long * .4, -thick * 1.15, .055, .055, long * .46, 8); l.pipe(DARK, 0, long * .7, -thick * 1.15, .09, .09, long * .22, 8);
    for (const y of [.16, .84]) l.box(DARK, 0, long * y, -thick * .9, .16, .1, thick * .7);
    for (let i = 0; i <= 10; i++) l.ball(BLACK, wide + .1, long * (.1 + i * .08), .12 + .14 * Math.sin(i / 10 * Math.PI), .05);
  };
  const shoulder = group(turn, `${name} shoulder`, 0, ARM.shoulder - 1.4, 0); hub(shoulder, .42, .72); link(shoulder, ARM.upper, .27, .28);
  const elbow = group(shoulder, `${name} elbow`, 0, ARM.upper, 0); hub(elbow, .33, .62); link(elbow, ARM.fore, .2, .21);
  const wrist = group(elbow, `${name} wrist`, 0, ARM.fore, 0); hub(wrist, .2, .42);
  const tool = group(wrist, `${name} tool`, 0, 0, 0), o = shapes(tool);
  o.pipe(STEEL, 0, .24, 0, .15, .18, .14, 16); o.pipe(DARK, 0, .34, 0, .2, .2, .08, 16);
  const gripper = group(tool, `${name} gripper`, 0, 0, 0), g = shapes(gripper);
  g.box(DARK, 0, .44, 0, .6, .14, .24); g.box(YELLOW, 0, .44, .125, .4, .05, .02);
  const fingers = [-1, 1].map(side => {
    const finger = group(gripper, `${name} finger`, side * .22, .5, 0), f = shapes(finger);
    f.box(STEEL, 0, .09, 0, .08, .2, .16); f.box(BLACK, -side * .05, .16, 0, .04, .09, .18);
    return { finger, side };
  });
  const spray = group(tool, `${name} spray`, 0, 0, 0), p = shapes(spray);
  p.pipe(WHITE, 0, .46, 0, .13, .13, .2, 14); p.pipe(STEEL, 0, .6, 0, .06, .09, .12, 10); p.pipe(0x39a0f0, .18, .44, 0, .09, .09, .18, 10);

  const hit = hitArea ? createHitBox(THREE, object, { radius: 1.7, y: 2.2, name: `${name} hit area` }) : null;
  const tip = { x: ARM_REST[0] + x, y: ARM_REST[1], z: ARM_REST[2] + z };
  const state = { spin: 0, open: 1, spraying: 0, busy: 0 };
  let time = 0;
  function solve() {
    const dx = tip.x - object.position.x, dz = tip.z - object.position.z, out = Math.max(.3, Math.hypot(dx, dz)), up = tip.y + ARM.tool - ARM.shoulder;
    const { upper: a, fore: b } = ARM, d = Math.max(.8, Math.min(a + b - .02, Math.hypot(out, up)));
    const lift = Math.atan2(up, out) + Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
    const bend = Math.PI - Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
    turn.rotation.y = Math.atan2(dx, dz);
    shoulder.rotation.x = Math.PI / 2 - lift;
    elbow.rotation.x = bend;
    wrist.rotation.x = Math.PI - (Math.PI / 2 - lift) - bend; // the tool hangs straight down
  }
  const arm = {
    id: 'robot', object, hit, tip, state,
    aim(tx, ty, tz) { tip.x = tx; tip.y = ty; tip.z = tz; },
    rest() { this.aim(x + ARM_REST[0], ARM_REST[1], z + ARM_REST[2]); Object.assign(state, { spin: 0, open: 1, spraying: 0, busy: 0 }); },
    update(dt) {
      time += dt;
      solve();
      tool.rotation.y = state.spin;
      gripper.visible = !state.spraying; spray.visible = !!state.spraying;
      for (const { finger, side } of fingers) finger.position.x = side * (.12 + .14 * state.open);
      lamp.color.set(state.busy ? 0xffb020 : 0x5ce08a).multiplyScalar(state.busy ? .65 + .35 * Math.sin(time * 9) : 1);
    },
    reset() { time = 0; this.rest(); },
  };
  arm.update(0);
  return arm;
}
