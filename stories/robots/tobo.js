import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01 } from './props.js';

// Tobo, the little robot Raka built (original design): a lunch box on four toy wheels, a tin
// head on a spring, bottle-cap eyes, a lamp on a wire, bendy-straw arms, a broom and a spoon.
/** What Tobo does, all at rest. */
export const TOBO_REST = Object.freeze({
  wake: 1, // 0 switched off (head low, eyes shut), 1 awake
  sweep: 0, // the broom swishes
  wave: 0, cheer: 0, // the spoon arm waves; both arms up
  dizzy: 0, // the head goes round
  roll: 0, // wheels turn
  lift: 0, // both arms forward, carrying something
});
const BOX = 0xffb52e, LID = 0xff7a3a, TIN = 0x7fd0e8, STEEL = 0xb9c4d2, DARK = 0x39414f, RED = 0xf2584a, WHITE = 0xfffaf0;

export function createTobo(THREE, parent, kit, { x = 0, z = 0, yaw = 0, helmet = false } = {}) {
  const { shapes, group, mesh, matte } = kit, object = group(parent, 'Tobo', x, 0, z, yaw), body = group(object, 'Tobo body'), s = shapes(body);
  // Four toy wheels with spoked hubs on two pencil axles.
  const wheels = [];
  for (const side of [-1, 1]) for (const front of [-1, 1]) {
    const wheel = group(body, 'Tobo wheel', side * .55, .23, front * .28), w = shapes(wheel);
    w.ring(DARK, 0, 0, 0, .16, .07, 16).rotation.y = Math.PI / 2; w.pipe(0xffe06a, 0, 0, 0, .11, .11, .09, 12).rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) w.box(RED, side * .05, 0, 0, .012, .2, .03).rotation.x = i / 3 * Math.PI;
    wheels.push(wheel);
  }
  for (const front of [-1, 1]) s.pipe(0xffd86a, 0, .23, front * .28, .035, .035, 1.1, 6).rotation.z = Math.PI / 2;
  // The lunch box: body, lid rim, latch, carry handle, stickers and a dial.
  s.box(BOX, 0, .7, 0, .98, .7, .66); s.box(LID, 0, 1.08, 0, 1.04, .1, .72); s.box(LID, 0, .36, 0, 1.02, .06, .7);
  for (const side of [-1, 1]) for (const front of [-1, 1]) s.pipe(BOX, side * .49, .7, front * .33, .045, .045, .7, 8);
  s.box(STEEL, 0, 1.02, .355, .2, .14, .045); s.box(DARK, 0, 1, .385, .08, .04, .02);
  s.ring(STEEL, 0, .9, -.37, .2, .035, 16, Math.PI);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s.cone(0xffe06a, -.24 + Math.sin(a) * .1, .66 + Math.cos(a) * .1, .345, .05, .11, 4).rotation.z = -a; }
  s.pipe(0xffe06a, -.24, .66, .34, .075, .075, .025, 10).rotation.x = Math.PI / 2;
  s.pipe(WHITE, .22, .68, .34, .15, .15, .035, 18).rotation.x = Math.PI / 2; s.ring(STEEL, .22, .68, .36, .15, .022, 20); s.box(RED, .25, .72, .366, .02, .13, .012).rotation.z = -.6;
  for (let i = 0; i < 3; i++) s.ball([RED, 0x6fcf6a, 0x58a8f0][i], -.16 + i * .16, .46, .345, .042, .042, .025);
  // A spring neck and the tin head.
  const neck = group(body, 'Tobo neck', 0, 1.13, 0), n = shapes(neck);
  for (let i = 0; i < 4; i++) n.ring(STEEL, 0, .03 + i * .055, 0, .14, .025, 16).rotation.x = Math.PI / 2 + (i % 2 ? .08 : -.08);
  const head = group(body, 'Tobo head', 0, 1.62, 0), h = shapes(head);
  h.box(TIN, 0, 0, 0, .86, .6, .62); for (const y of [-.3, .3]) h.box(STEEL, 0, y, 0, .9, .05, .66);
  for (const side of [-1, 1]) { h.pipe(STEEL, side * .46, 0, 0, .12, .12, .07, 12).rotation.z = Math.PI / 2; h.box(DARK, side * .5, 0, 0, .012, .17, .03); h.box(DARK, side * .5, 0, 0, .012, .03, .17); }
  for (const x2 of [-.36, .36]) for (const y of [-.22, .22]) h.pipe(STEEL, x2, y, .315, .025, .025, .016, 8).rotation.x = Math.PI / 2;
  const eyes = [-1, 1].map(side => {
    const eye = group(head, 'Tobo eye', side * .2, .06, .33), e = shapes(eye);
    e.pipe(side < 0 ? RED : 0x6fcf6a, 0, 0, 0, .165, .165, .05, 20).rotation.x = Math.PI / 2;
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; e.box(side < 0 ? 0xc43c30 : 0x4ca848, Math.sin(a) * .165, Math.cos(a) * .165, 0, .018, .03, .05).rotation.z = -a; }
    const ball = group(eye, 'Tobo pupil', 0, 0, .035), p = shapes(ball); p.ball(WHITE, 0, 0, 0, .12, .12, .03); p.ball(0x1d222b, 0, -.005, .025, .065, .072, .02); p.ball(0xffffff, -.022, .03, .045, .022, .022, .008);
    return ball;
  });
  const mouth = group(head, 'Tobo mouth', 0, -.17, .32), m = shapes(mouth);
  for (let i = -2; i <= 2; i++) m.ball(0xfff0a0, i * .07, .012 * i * i, 0, .028, .028, .016);
  // The lamp on a bent wire.
  const antenna = group(head, 'Tobo antenna', .12, .32, 0), a = shapes(antenna);
  a.pipe(STEEL, 0, .11, 0, .018, .018, .22, 6); a.ring(STEEL, 0, .24, 0, .045, .012, 10);
  const bulb = new THREE.MeshBasicMaterial({ color: RED }); bulb.userData.recolors = true;
  mesh(kit.round, bulb, 0, .34, 0, .085, .1, .085, antenna).name = 'Tobo lamp';
  a.pipe(DARK, 0, .26, 0, .045, .045, .04, 8);
  if (helmet) { h.ball(0xffd23a, -.2, .34, 0, .25, .14, .25); h.pipe(0xf2b020, -.2, .33, .03, .29, .29, .03, 16); } // a tiny hard hat beside the lamp
  // Arms of bendy straws: a broom in the left hand, a spoon in the right.
  const arms = [-1, 1].map(side => {
    const arm = group(body, side < 0 ? 'Tobo left arm' : 'Tobo right arm', side * .55, .86, 0), r = shapes(arm);
    r.ball(STEEL, 0, 0, 0, .085);
    for (let i = 0; i < 9; i++) r.pipe(i % 2 ? RED : WHITE, side * (.02 + i * .012), -.06 - i * .055, .01 + i * .014, .052, .052, .05, 8).rotation.set(-.2, 0, side * .2);
    const hand = group(arm, 'Tobo hand', side * .13, -.55, .14), g = shapes(hand); g.ball(TIN, 0, 0, 0, .09);
    if (side < 0) { // the broom: a stick and a bunch of straw
      g.pipe(0xc08a58, 0, .02, .04, .03, .03, .36, 7).rotation.x = -.35; g.box(RED, 0, -.13, .1, .24, .07, .12);
      for (let i = 0; i < 9; i++) g.pipe(0xf0cf6a, -.1 + i * .025, -.22, .13 + (i % 3) * .02, .012, .018, .14, 5).rotation.set(-.3, 0, (i - 4) * .05);
    } else { // the spoon
      g.pipe(STEEL, 0, .14, .03, .028, .028, .28, 7).rotation.x = .2; g.ball(STEEL, 0, .34, .07, .09, .12, .035);
    }
    return arm;
  });
  const hit = createHitBox(THREE, object, { radius: 1, y: 1.1, name: 'Tobo hit area' });
  const pose = { ...TOBO_REST }, shown = { ...TOBO_REST }; // the arms follow `pose` calmly, so nothing jumps
  let time = 0, swing = 0, spin = 0, turn = 0;
  const tobo = {
    id: 'tobo', object, hit, pose,
    set(channels) { Object.assign(pose, TOBO_REST, channels); },
    update(dt) {
      for (const key of ['wave', 'cheer', 'lift', 'dizzy']) shown[key] += Math.max(-dt * 2.4, Math.min(dt * 2.4, pose[key] - shown[key]));
      const p = { ...pose, wave: shown.wave, cheer: shown.cheer, lift: shown.lift, dizzy: shown.dizzy }, wake = clamp01(p.wake);
      time += dt; swing += dt * 7; spin += dt * p.roll; turn += dt * 5 * p.dizzy;
      body.position.y = .06 * p.cheer * Math.sin(swing) ** 2;
      head.position.y = 1.5 + .12 * wake + .006 * Math.sin(time * 2.2);
      neck.scale.y = .55 + .45 * wake;
      head.rotation.set(.35 * (1 - wake), .18 * Math.sin(time * .8) * wake * (1 - p.dizzy) + .5 * Math.sin(turn) * p.dizzy, .14 * Math.cos(turn) * p.dizzy + .02 * Math.sin(time * 1.4));
      antenna.rotation.z = .08 * Math.sin(time * 2.6) + .25 * p.dizzy * Math.sin(turn);
      bulb.color.set(RED).multiplyScalar(.35 + .65 * wake * (.75 + .25 * Math.sin(time * 4)));
      const blink = time % 4.1 < .16 ? Math.sin(time % 4.1 / .16 * Math.PI) : 0;
      for (const eye of eyes) eye.scale.y = Math.max(.08, wake * (1 - .9 * blink));
      mouth.scale.setScalar(Math.max(.05, wake * (1 + .25 * p.cheer)));
      const sweep = p.sweep * Math.sin(swing * .9);
      arms[0].rotation.set(-.55 * p.sweep - .1 * sweep - 2.4 * p.cheer - 1.3 * p.lift, .5 * sweep, -.04 - .5 * p.cheer + .15 * p.lift);
      arms[1].rotation.set(-2.4 * p.cheer - 1.3 * p.lift, 0, .04 + .5 * p.cheer - .15 * p.lift + p.wave * (2.1 + .35 * Math.sin(swing)));
      for (const wheel of wheels) wheel.rotation.x = spin * 5;
    },
    reset() { time = swing = spin = turn = 0; Object.assign(pose, TOBO_REST); Object.assign(shown, TOBO_REST); },
  };
  return tobo;
}
