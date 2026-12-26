import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// The cleaning robot (original design): a round body with a bumper, a laser turret, a face
// screen, two side brushes, two treaded wheels and a charging light. Its front is +z, its
// wheels stand on y = 0, and it is VACUUM.radius in size.
export const VACUUM = Object.freeze({ radius: 1.15, height: .92 });
/** What it does, all at rest. A scene or the AR program sets these channels every frame. */
export const VACUUM_REST = Object.freeze({
  x: 0, y: 0, z: 0, yaw: 0, tip: 0, // where it is; tip > 0 lifts its nose (a ramp)
  run: 0, // 0..1: brushes and wheels turn, the body hums
  wake: 1, // 0 asleep (screen dark), 1 awake
  joy: 0, // happy curved eyes
  alert: 0, // red light and wide eyes: an edge
  charge: 0, // the light pulses green
});
const WHITE = 0xf1f4f8, SHELL = 0xdde4ec, DARK = 0x39414f, BLACK = 0x1d222b, TEAL = 0x22b5ad, STEEL = 0xa8b4c4, GOLD = 0xf2c14e, ORANGE = 0xff9a3a;

export function createVacuum(THREE, parent, kit, { name = 'Vacuum robot', hitArea = true } = {}) {
  const { shapes, group, mesh, matte } = kit, object = group(parent, name), body = group(object, `${name} body`);
  object.rotation.order = 'YXZ';
  const s = shapes(body);

  // The shell: one turned profile, a dark skirt below and a raised lid on top.
  const profile = [[.001, .1], [.92, .1], [1.06, .18], [1.11, .3], [1.1, .46], [1.03, .55], [.9, .6], [.001, .62]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(profile, 40), matte(WHITE), 0, 0, 0, 1, 1, 1, body);
  s.pipe(DARK, 0, .13, 0, .97, .9, .09, 40);
  s.ring(TEAL, 0, .605, 0, .86, .035, 48).rotation.x = Math.PI / 2;
  s.pipe(SHELL, 0, .635, -.06, .74, .78, .045, 36);
  // The bumper round its front half, with a soft rubber strip.
  for (const [tint, r, tall, y] of [[DARK, 1.15, .2, .36], [ORANGE, 1.165, .05, .36]]) {
    const band = new THREE.CylinderGeometry(r, r, tall, 30, 1, true, -1.75, 3.5);
    mesh(band, new THREE.MeshLambertMaterial({ color: tint, side: THREE.DoubleSide, flatShading: true }), 0, y, 0, 1, 1, 1, body);
  }
  s.box(BLACK, 0, .24, 1.09, .34, .1, .05); for (const x of [-.09, .09]) s.ball(0x6cc8ff, x, .24, 1.12, .035); // the front camera
  for (const x of [-.62, .62]) s.ball(BLACK, x, .26, .92, .07, .06, .07); // obstacle sensors
  // Back: air slats, the charging plates and the dust bin's handle.
  for (let i = -4; i <= 4; i++) { const a = Math.PI + i * .075; s.box(DARK, Math.sin(a) * 1.105, .38, Math.cos(a) * 1.105, .035, .18, .035).rotation.y = a; }
  for (const x of [-.24, .24]) s.box(GOLD, x, .17, -1.05, .2, .09, .06);
  s.box(STEEL, 0, .665, -.72, .42, .03, .09); s.box(DARK, 0, .662, -.6, .9, .012, .02);
  // Buttons: power (a ring and a bar) and home (a little house).
  s.pipe(SHELL, .46, .68, .03, .14, .15, .06, 18); s.ring(TEAL, .46, .715, .03, .065, .016, 18).rotation.x = Math.PI / 2; s.box(TEAL, .46, .722, -.02, .028, .02, .09);
  s.pipe(SHELL, -.46, .68, .03, .14, .15, .06, 18); s.box(TEAL, -.46, .716, .06, .1, .016, .09); s.cone(TEAL, -.46, .722, -.035, .085, .1, 3).rotation.x = -Math.PI / 2;
  // Screws round the lid.
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52; s.pipe(STEEL, Math.sin(a) * .66, .662, Math.cos(a) * .66 - .06, .032, .032, .02, 8); }

  // The laser turret at the back, its window turning while it works.
  s.pipe(DARK, 0, .72, -.34, .32, .34, .14, 24);
  const turret = group(body, 'Vacuum turret', 0, .86, -.34), t = shapes(turret);
  t.pipe(BLACK, 0, 0, 0, .27, .29, .14, 24); t.box(0x8fe8ff, 0, 0, .28, .16, .07, .03); t.pipe(SHELL, 0, .1, 0, .22, .27, .06, 24); t.ball(TEAL, 0, .14, 0, .07, .035, .07);

  // The face: a dark screen that leans back, with two eyes and a smile made of light.
  const screen = group(body, 'Vacuum screen', 0, .7, .5); screen.rotation.x = .42;
  const sc = shapes(screen); sc.box(STEEL, 0, -.012, 0, .98, .06, .56); sc.box(BLACK, 0, .02, 0, .9, .045, .48);
  const glow = new THREE.MeshBasicMaterial({ color: 0x66f0ff }); glow.userData.recolors = true;
  const lit = (geometry, x, y, z, sx, sy, sz, into) => mesh(geometry, glow, x, y, z, sx, sy, sz, into);
  const eyes = group(screen, 'Vacuum eyes', 0, .05, -.02), happy = group(screen, 'Vacuum happy eyes', 0, .05, -.02);
  for (const x of [-.2, .2]) {
    lit(kit.round, x, 0, 0, .085, .018, .11, eyes); mesh(kit.round, matte(0xffffff), x - .025, .016, -.035, .025, .008, .03, eyes);
    lit(new THREE.TorusGeometry(.085, .022, 5, 12, Math.PI).rotateX(-Math.PI / 2), x, 0, .03, 1, 1, 1, happy);
  }
  const smile = group(screen, 'Vacuum smile', 0, .05, .13); lit(new THREE.TorusGeometry(.09, .018, 5, 12, Math.PI).rotateX(Math.PI / 2), 0, 0, -.02, 1, 1, 1, smile);
  // The status light.
  const lamp = new THREE.MeshBasicMaterial({ color: 0x5ce08a }); lamp.userData.recolors = true;
  mesh(kit.round, lamp, 0, .675, .11, .07, .035, .07, body).name = 'Vacuum light';

  // Two side brushes: three arms of bristles each.
  const brushes = [-1, 1].map(side => {
    const brush = group(object, 'Vacuum brush', side * .74, .07, .74), b = shapes(brush);
    brush.scale.setScalar(.65); // short bristles: they stay close to the body
    b.pipe(DARK, 0, .03, 0, .09, .11, .08, 10);
    for (let i = 0; i < 3; i++) {
      const arm = group(brush, 'Vacuum brush arm', 0, 0, 0, i / 3 * TAU), a = shapes(arm);
      a.box(TEAL, 0, .02, .2, .05, .035, .34);
      for (let j = -2; j <= 2; j++) a.box(0xffd86a, j * .035, -.01, .46, .014, .012, .24).rotation.y = j * .16;
    }
    return { brush, side };
  });
  // Two treaded wheels, a little one in front and the roller brush between.
  const wheels = [-1, 1].map(side => {
    const wheel = group(object, 'Vacuum wheel', side * .88, .17, -.08), w = shapes(wheel);
    w.pipe(BLACK, 0, 0, 0, .17, .17, .16, 16).rotation.z = Math.PI / 2; w.pipe(STEEL, side * .085, 0, 0, .08, .08, .02, 10).rotation.z = Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; w.box(DARK, 0, Math.sin(a) * .166, Math.cos(a) * .166, .17, .03, .045).rotation.x = -a; }
    return wheel;
  });
  const caster = shapes(object); caster.ball(DARK, 0, .08, .78, .08);
  const roller = group(object, 'Vacuum roller', 0, .12, .2), r = shapes(roller);
  r.pipe(ORANGE, 0, 0, 0, .09, .09, .9, 10).rotation.z = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i * .8; r.box(DARK, -.4 + i * .115, Math.sin(a) * .09, Math.cos(a) * .09, .08, .03, .03); }

  const hit = hitArea ? createHitBox(THREE, object, { radius: 1.3, y: .55, name: `${name} hit area` }) : null;
  const pose = { ...VACUUM_REST }, tint = new THREE.Color();
  let time = 0, spin = 0;
  const robot = {
    id: 'robot', object, hit, pose,
    set(channels) { Object.assign(pose, VACUUM_REST, channels); },
    update(dt) {
      const p = pose, run = clamp01(p.run), wake = clamp01(p.wake);
      time += dt; spin += dt * run;
      object.position.set(p.x, p.y, p.z); object.rotation.set(-p.tip, p.yaw, 0);
      body.position.y = run * .012 * Math.sin(time * 26) + .006 * (1 - run) * Math.sin(time * 1.8);
      for (const { brush, side } of brushes) brush.rotation.y = -side * spin * 6;
      for (const wheel of wheels) wheel.rotation.x = spin * 5;
      roller.rotation.x = spin * 6; turret.rotation.y = spin * 3 + .25 * Math.sin(time * .7) * wake;
      const blink = time % 3.6 < .16 ? Math.sin(time % 3.6 / .16 * Math.PI) : 0, joyful = p.joy > .5;
      eyes.visible = !joyful; happy.visible = joyful;
      eyes.scale.set(1 + .25 * p.alert, 1, Math.max(.08, (1 - .9 * blink) * wake * (1 + .25 * p.alert)));
      smile.scale.setScalar(Math.max(.05, wake * (1 - p.alert)));
      glow.color.set(0x1d3a44).lerp(tint.set(p.alert > .5 ? 0xffb36a : 0x66f0ff), wake);
      lamp.color.set(p.alert > .5 ? 0xff5a4a : p.charge > .5 ? 0x5ce08a : 0x6cc8ff).multiplyScalar(p.charge > .5 ? .65 + .35 * Math.sin(time * 3) : .4 + .6 * wake);
    },
    reset() { time = spin = 0; Object.assign(pose, VACUUM_REST); },
  };
  return robot;
}

/** The charging dock: a slanted back with a light and two gold pins; the robot backs onto it (its front to +z). */
export function createDock(THREE, parent, kit, { name = 'Charging dock' } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), s = shapes(object);
  s.box(DARK, 0, .035, .1, 1.5, .07, .8); s.box(SHELL, 0, .5, -.28, 1.4, 1, .28).rotation.x = -.12; s.box(WHITE, 0, .98, -.34, 1.26, .12, .34);
  s.box(TEAL, 0, .72, -.13, 1.1, .06, .03); for (const x of [-.24, .24]) s.box(GOLD, x, .17, -.08, .18, .08, .12);
  s.box(BLACK, 0, .5, -.1, .4, .2, .04);
  const light = new THREE.MeshBasicMaterial({ color: 0x5ce08a }); light.userData.recolors = true;
  for (let i = 0; i < 3; i++) mesh(kit.box, light, -.1 + i * .1, .5, -.07, .06, .1, .02, object).name = `Dock bar ${i + 1}`;
  return {
    object,
    /** `charge` 0..1 fills the three bars. */
    show(charge) { for (let i = 0; i < 3; i++) object.getObjectByName(`Dock bar ${i + 1}`).scale.y = charge > i / 3 ? .1 : .025; },
  };
}
