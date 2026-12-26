import { createHitBox } from '../../core/story-scene.js';
import { TAU, clamp01, lerp } from './props.js';

// The walking robot (original design): white shells over dark joints, teal trim, a round head
// with a face screen. It can wobble, stand on one leg, dance and give a high five.
export const WALKER = Object.freeze({ height: 2.75, half: .85 });
const WHITE = 0xf6f7fa, TEAL = 0x2fb8b0, DARK = 0x333b49, BLACK = 0x161b26, STEEL = 0xb4c0d0, ORANGE = 0xff8a1f;
const REST = Object.freeze({ walk: 0, wobble: 0, oneLeg: 0, dance: 0, five: 0, wave: 0 });

export function createWalker(THREE, parent, kit, { name = 'Walker', hitArea = true } = {}) {
  const { shapes, group, mesh, matte } = kit, object = group(parent, name), body = group(object, `${name} body`, .0013, .0017, .0011);
  const smooth = new THREE.SphereGeometry(1, 20, 14);
  /** A smooth rounded shell, `rx` by `ry` by `rz` from its middle. */
  const orb = (into, tint, x, y, z, rx, ry = rx, rz = rx) => mesh(smooth, matte(tint), x, y, z, rx, ry, rz, into);
  const hips = group(body, `${name} hips`, 0, 1.28, 0), h = shapes(hips);
  orb(hips, WHITE, 0, .01, 0, .3, .145, .2); orb(hips, TEAL, 0, -.08, 0, .23, .055, .165); orb(hips, DARK, 0, .16, 0, .15, .1, .12);
  for (const x of [-.2, .2]) { h.pipe(STEEL, x, .02, .176, .05, .05, .02, 14).rotation.x = Math.PI / 2; h.ball(DARK, x, .02, .188, .022, .022, .01); orb(hips, WHITE, x * 1.3, -.04, 0, .08, .13, .15); }
  orb(hips, DARK, 0, .02, .19, .07, .045, .016); for (let i = 0; i < 3; i++) h.ring(i % 2 ? STEEL : DARK, 0, .12 + i * .045, 0, .13, .018, 20).rotation.x = Math.PI / 2;
  const torso = group(hips, `${name} torso`, 0, .2, 0), t = shapes(torso);
  // The chest: one rounded shell turned on a lathe, narrow at the waist and broad at the shoulders.
  const profile = [[0, .05], [.15, .07], [.215, .17], [.25, .3], [.33, .45], [.385, .6], [.37, .71], [.29, .79], [.16, .83], [0, .845]];
  const DEEP = .64, around = y => { const i = Math.max(1, profile.findIndex(p => p[1] >= y)), [r0, y0] = profile[i - 1], [r1, y1] = profile[i]; return lerp(r0, r1, clamp01((y - y0) / (y1 - y0))); };
  mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 28), matte(WHITE), 0, 0, 0, 1, 1, DEEP, torso);
  const front = y => around(y) * DEEP;
  orb(torso, TEAL, 0, .47, front(.47) - .035, .17, .14, .05);
  orb(torso, DARK, 0, .52, -front(.52) - .005, .2, .23, .075); for (let i = 0; i < 4; i++) orb(torso, STEEL, -.105 + i * .07, .52, -front(.52) - .074, .016, .15, .012);
  for (let i = 0; i < 3; i++) t.ball([0x6fe08a, 0xffd23a, ORANGE][i], -.08 + i * .08, .68, front(.68), .024, .024, .016);
  t.ring(DARK, 0, .2, 0, around(.2), .012, 36).rotation.x = Math.PI / 2; torso.children.at(-1).scale.y = DEEP;
  t.ring(TEAL, 0, .805, 0, .17, .03, 28).rotation.x = Math.PI / 2;
  for (const x of [-.355, .355]) { orb(torso, TEAL, x, .5, 0, .04, .15, .11); for (const y of [.44, .56]) orb(torso, STEEL, x * 1.11, y, 0, .016); }
  const glow = new THREE.MeshBasicMaterial({ color: 0x66f0ff }); glow.userData.recolors = true;
  mesh(smooth, glow, 0, .47, front(.47) + .016, .072, .072, .018, torso).name = `${name} core`;
  t.pipe(DARK, 0, .84, 0, .09, .11, .12, 14);
  const head = group(torso, `${name} head`, 0, 1.09, 0), d = shapes(head);
  orb(head, WHITE, 0, 0, 0, .3, .27, .27); orb(head, BLACK, 0, -.01, .12, .24, .18, .17); for (const x of [-.31, .31]) d.pipe(TEAL, x, 0, 0, .085, .085, .07, 16).rotation.z = Math.PI / 2; d.pipe(STEEL, 0, .32, 0, .012, .012, .13, 6); d.ball(ORANGE, 0, .41, 0, .045);
  // Ear discs, a brow strip, a crown seam and a camera lens.
  for (const x of [-.35, .35]) { d.pipe(STEEL, x, 0, 0, .052, .052, .025, 14).rotation.z = Math.PI / 2; d.pipe(DARK, x * 1.05, 0, 0, .026, .026, .02, 10).rotation.z = Math.PI / 2; d.pipe(STEEL, x * .97, .12, -.02, .01, .01, .16, 6); d.ball(TEAL, x * .97, .2, -.02, .022); }
  d.box(TEAL, 0, .17, .215, .26, .035, .04).rotation.x = -.6; d.box(STEEL, 0, .268, .02, .03, .012, .24); d.pipe(STEEL, 0, .215, .185, .032, .032, .03, 12).rotation.x = 1; d.ball(0x2a6fb0, 0, .225, .205, .018); d.box(DARK, 0, -.215, .13, .2, .05, .08);
  for (const x of [-.09, .09]) mesh(kit.round, glow, x, .015, .282, .045, .06, .012, head).name = `${name} eye`;
  mesh(new THREE.TorusGeometry(.07, .012, 5, 14, Math.PI), glow, 0, -.065, .28, 1, 1, 1, head).rotation.z = Math.PI;
  const arms = [-1, 1].map(side => {
    const upper = group(torso, `${name} ${side < 0 ? 'left' : 'right'} shoulder`, side * .47, .68, 0), u = shapes(upper);
    orb(upper, DARK, 0, 0, 0, .11); orb(upper, TEAL, side * .04, .03, 0, .125, .115, .12); orb(upper, WHITE, 0, -.24, 0, .093, .23, .09);
    u.pipe(STEEL, side * .158, .03, 0, .05, .05, .02, 14).rotation.z = Math.PI / 2; u.ball(DARK, side * .172, .03, 0, .012, .022, .022); u.ring(STEEL, 0, -.12, 0, .086, .014, 18).rotation.x = Math.PI / 2; u.box(TEAL, side * .075, -.27, 0, .02, .2, .07); u.pipe(STEEL, 0, -.33, -.08, .016, .016, .22, 8);
    const fore = group(upper, `${name} elbow`, 0, -.48, 0), f = shapes(fore);
    f.ball(DARK, 0, 0, 0, .075); orb(fore, WHITE, 0, -.2, 0, .083, .2, .08); f.ball(DARK, 0, -.39, 0, .055); orb(fore, TEAL, 0, -.475, 0, .075, .082, .048); for (let i = -1; i <= 1; i++) orb(fore, WHITE, i * .042, -.585, 0, .02, .066, .026); orb(fore, WHITE, -side * .082, -.5, .022, .022, .055, .027);
    f.pipe(STEEL, side * .075, 0, 0, .036, .036, .02, 12).rotation.z = Math.PI / 2; f.ring(TEAL, 0, -.31, 0, .068, .018, 18).rotation.x = Math.PI / 2; f.box(DARK, 0, -.17, .072, .045, .16, .012); f.ball(0x6fe08a, 0, -.12, .082, .014);
    for (let i = -1; i <= 1; i++) { f.ball(DARK, i * .042, -.535, 0, .019); f.ball(STEEL, i * .042, -.645, .006, .016, .018, .022); } f.ball(DARK, -side * .085, -.535, .02, .022); f.pipe(STEEL, 0, -.48, .045, .03, .03, .012, 10).rotation.x = Math.PI / 2;
    return { upper, fore, side };
  });
  const legs = [-1, 1].map(side => {
    const thigh = group(hips, `${name} ${side < 0 ? 'left' : 'right'} hip`, side * .2, -.08, 0), a = shapes(thigh);
    a.ball(DARK, 0, 0, 0, .11); orb(thigh, WHITE, 0, -.27, 0, .125, .27, .122);
    a.pipe(STEEL, side * .12, 0, 0, .045, .045, .025, 14).rotation.z = Math.PI / 2; a.box(TEAL, side * .112, -.26, 0, .022, .24, .08); a.box(DARK, 0, -.28, .11, .09, .22, .016); a.ring(STEEL, 0, -.45, 0, .098, .016, 18).rotation.x = Math.PI / 2; a.pipe(STEEL, 0, -.33, -.115, .02, .02, .3, 8); a.pipe(DARK, 0, -.47, -.115, .03, .03, .08, 8);
    const shin = group(thigh, `${name} knee`, 0, -.56, 0), b = shapes(shin);
    b.ball(DARK, 0, 0, 0, .09); b.ball(TEAL, 0, 0, .07, .07, .08, .04); orb(shin, WHITE, 0, -.26, 0, .106, .25, .1);
    b.pipe(STEEL, side * .09, 0, 0, .042, .042, .022, 12).rotation.z = Math.PI / 2; b.box(TEAL, 0, -.22, .092, .07, .18, .02); b.pipe(STEEL, 0, -.3, -.1, .018, .018, .32, 8); b.ring(DARK, 0, -.44, 0, .082, .018, 18).rotation.x = Math.PI / 2;
    const foot = group(shin, `${name} ankle`, 0, -.53, 0), c = shapes(foot);
    c.ball(DARK, 0, 0, 0, .07); orb(foot, WHITE, 0, -.06, .08, .14, .075, .23); orb(foot, DARK, 0, -.1, .08, .15, .025, .24);
    orb(foot, TEAL, 0, -.04, .23, .105, .045, .075); orb(foot, STEEL, 0, .005, .09, .08, .018, .09); for (const x of [-.14, .14]) c.pipe(STEEL, x, -.055, .02, .032, .032, .02, 12).rotation.z = Math.PI / 2;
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
