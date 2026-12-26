import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01, lerp } from './props.js';

// The walking robot (original design): white shells over dark joints, teal trim, a round head
// with a face screen. It can wobble, stand on one leg, dance and give a high five.
export const WALKER = Object.freeze({ height: 2.75, half: .85 });
const WHITE = 0xf6f7fa, TEAL = 0x2fb8b0, DARK = 0x333b49, BLACK = 0x161b26, STEEL = 0xb4c0d0, ORANGE = 0xff8a1f;
const REST = Object.freeze({ walk: 0, wobble: 0, oneLeg: 0, dance: 0, five: 0, wave: 0 });

export function createWalker(THREE, parent, kit, { name = 'Walker', hitArea = true } = {}) {
  const { shapes, group, mesh } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011);
  const hips = group(body, `${name} hips`, 0, 1.28, 0), h = shapes(hips);
  h.box(WHITE, 0, .02, 0, .56, .2, .34); h.box(TEAL, 0, -.09, 0, .46, .05, .3); h.ball(DARK, 0, .16, 0, .15, .1, .12);
  const torso = group(hips, `${name} torso`, 0, .2, 0), t = shapes(torso);
  t.box(WHITE, 0, .4, 0, .66, .56, .4); t.box(WHITE, 0, .72, 0, .76, .14, .42); t.ball(WHITE, 0, .14, 0, .26, .14, .18); t.box(TEAL, 0, .46, .206, .38, .3, .012); t.box(DARK, 0, .52, -.23, .42, .42, .09);
  for (let i = 0; i < 4; i++) t.box(STEEL, -.12 + i * .08, .52, -.278, .03, .32, .012); for (const x of [-.27, .27]) for (const y of [.2, .68]) t.ball(STEEL, x, y, .205, .022, .022, .012);
  const glow = new THREE.MeshBasicMaterial({ color: 0x66f0ff }); glow.userData.recolors = true;
  mesh(kit.round, glow, 0, .46, .222, .075, .075, .015, torso).name = `${name} core`;
  t.pipe(DARK, 0, .84, 0, .09, .11, .12, 14);
  const head = group(torso, `${name} head`, 0, 1.09, 0), d = shapes(head);
  d.ball(WHITE, 0, 0, 0, .3, .27, .27); d.ball(BLACK, 0, -.01, .12, .24, .18, .17); for (const x of [-.31, .31]) d.pipe(TEAL, x, 0, 0, .085, .085, .07, 16).rotation.z = Math.PI / 2; d.pipe(STEEL, 0, .32, 0, .012, .012, .13, 6); d.ball(ORANGE, 0, .41, 0, .045);
  for (const x of [-.09, .09]) mesh(kit.round, glow, x, .015, .282, .045, .06, .012, head).name = `${name} eye`;
  mesh(new THREE.TorusGeometry(.07, .012, 5, 14, Math.PI), glow, 0, -.065, .28, 1, 1, 1, head).rotation.z = Math.PI;
  const arms = [-1, 1].map(side => {
    const upper = group(torso, `${name} ${side < 0 ? 'left' : 'right'} shoulder`, side * .47, .68, 0), u = shapes(upper);
    u.ball(DARK, 0, 0, 0, .11); u.ball(TEAL, side * .04, .03, 0, .12, .11, .12); u.pipe(WHITE, 0, -.25, 0, .085, .07, .36, 14);
    const fore = group(upper, `${name} elbow`, 0, -.48, 0), f = shapes(fore);
    f.ball(DARK, 0, 0, 0, .075); f.pipe(WHITE, 0, -.2, 0, .075, .06, .32, 14); f.ball(DARK, 0, -.39, 0, .055); f.box(TEAL, 0, -.48, 0, .13, .12, .08); for (let i = -1; i <= 1; i++) f.box(WHITE, i * .042, -.58, 0, .03, .09, .05); f.box(WHITE, -side * .085, -.49, .02, .035, .08, .045);
    return { upper, fore, side };
  });
  const legs = [-1, 1].map(side => {
    const thigh = group(hips, `${name} ${side < 0 ? 'left' : 'right'} hip`, side * .2, -.08, 0), a = shapes(thigh);
    a.ball(DARK, 0, 0, 0, .11); a.pipe(WHITE, 0, -.28, 0, .12, .09, .42, 14);
    const shin = group(thigh, `${name} knee`, 0, -.56, 0), b = shapes(shin);
    b.ball(DARK, 0, 0, 0, .09); b.ball(TEAL, 0, 0, .07, .07, .08, .04); b.pipe(WHITE, 0, -.27, 0, .1, .075, .4, 14);
    const foot = group(shin, `${name} ankle`, 0, -.53, 0), c = shapes(foot);
    c.ball(DARK, 0, 0, 0, .07); c.box(WHITE, 0, -.055, .08, .26, .11, .42); c.box(DARK, 0, -.11, .08, .28, .025, .44);
    return { thigh, shin, foot, side };
  });
  const hit = hitArea ? createHitBox(THREE, object, { radius: 1.2, y: 1.6, name: `${name} hit area` }) : null;
  const pose = { ...REST }, shown = { ...REST };
  let time = 0, step = 0, swing = 0;
  return {
    object, hit, pose,
    set(channels) { Object.assign(pose, REST, channels); },
    update(dt) {
      time += dt; step += dt * 5; swing += dt * 5.2;
      for (const key in shown) shown[key] += Math.max(-dt * 2, Math.min(dt * 2, pose[key] - shown[key]));
      const { walk, wobble, oneLeg, dance, five, wave } = shown, beat = Math.sin(swing);
      torso.rotation.set(.05 * walk, .25 * dance * Math.sin(swing * .5), .22 * wobble * Math.sin(time * 7) + .06 * dance * beat + .06 * oneLeg);
      head.rotation.set(0, .2 * Math.sin(time * .7) * (1 - dance), .14 * dance * Math.sin(swing) - .1 * wobble * Math.sin(time * 7));
      for (const { thigh, shin, foot, side } of legs) {
        // One foot lifts at a time, the other stays flat on the floor.
        const lift = Math.max(walk * Math.max(0, Math.sin(step) * side) * .55, dance * (1 - oneLeg) * Math.max(0, beat * side) * .6, side > 0 ? oneLeg : 0);
        thigh.rotation.x = -1.05 * lift; shin.rotation.x = 1.6 * lift; foot.rotation.x = -.55 * lift;
      }
      for (const { upper, fore, side } of arms) {
        const up = Math.max(0, -side * beat), balance = Math.max(wobble, oneLeg), high = side < 0 ? five : 0, hello = side > 0 ? wave : 0;
        upper.rotation.set(
          walk * .35 * Math.sin(step) * side - 2.1 * high - .5 * dance,
          0,
          side * (.1 + 1.2 * balance + dance * (.5 + 1.4 * up) + hello * (1.9 + .2 * Math.sin(swing * 1.6))) * (1 - .8 * high),
        );
        fore.rotation.x = -.15 - .7 * dance - .25 * high; fore.rotation.z = side * hello * (.6 + .4 * Math.sin(swing * 1.6));
      }
      glow.color.set(0x66f0ff).multiplyScalar(.85 + .15 * Math.sin(time * 3));
    },
    reset() { time = step = swing = 0; Object.assign(pose, REST); Object.assign(shown, REST); },
  };
}
