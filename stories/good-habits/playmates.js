import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, shapesOf } from './props.js';

// Momo's friends (original designs): a bunny, a duckling, a small turtle and a hedgehog, about 1.6 tall.
// A scene sets `pose` every frame: x y z yaw, squash, lean, roll, arms (0..1 up), step.
const INK = 0x33211c, WHITE = 0xfffdf8, PINK = 0xffa0b0;
const FRIENDS = Object.freeze({
  bunny: Object.freeze({ name: 'Bunny', cue: 'thump', skin: 0xf4dcc4, belly: 0xfffaf0, arm: 0xf4dcc4, foot: 0xfffaf0,
    build({ ball }, { body, moving }, group) {
      for (const s of [-1, 1]) { const ear = group(body, 'Bunny ear', s * .15, 1.3, -.04), e = moving(ear, s); e.ball(0xf4dcc4, 0, .24, 0, .095, .3, .07); e.ball(PINK, 0, .24, .045, .05, .21, .04); }
      ball(WHITE, 0, .32, -.42, .14); ball(PINK, 0, 1.02, .39, .045, .035, .03); for (const s of [-1, 1]) ball(WHITE, s * .02, .9, .37, .02, .035, .012); ball(0x58b4d8, 0, .7, .14, .27, .06, .26); ball(0x58b4d8, .12, .62, .38, .07, .12, .03);
    } }),
  duck: Object.freeze({ name: 'Duck', cue: 'quack', skin: 0xffdc5a, belly: 0xfff0a8, arm: 0xffc83a, foot: 0xff9a3a,
    build({ ball }, { body, moving }, group) {
      ball(0xff9a3a, 0, .99, .42, .16, .05, .14); ball(0xf08020, 0, .94, .4, .12, .035, .1); ball(0xffc83a, 0, .45, -.42, .14, .16, .16);
      for (const s of [-1, 0, 1]) { const tuft = group(body, 'Duck tuft', s * .05, 1.38, 0), e = moving(tuft, s); e.ball(0xffc83a, s * .03, .08, 0, .035, .13, .035); } ball(0xf2705a, 0, .69, .06, .25, .05, .25); for (const s of [-1, 1]) ball(0xf2705a, s * .1, .67, .34, .09, .06, .04);
    } }),
  turtle: Object.freeze({ name: 'Turtle', cue: 'slowly', skin: 0x9ad47a, belly: 0xfff0c0, arm: 0x9ad47a, foot: 0x86c268,
    build({ ball, pipe }, { body, moving }, group) {
      ball(0x4a9a72, 0, .5, -.2, .46, .5, .32); ball(0xe0c080, 0, .5, -.08, .48, .52, .1); for (const [x, y] of [[0, .52], [-.24, .7], [.24, .7], [-.24, .32], [.24, .32]]) ball(0x6abf8c, x, y, -.4 + .22 * Math.hypot(x, y - .5), .13, .13, .1);
      ball(0x86c268, 0, .12, -.46, .07, .06, .13); const hat = group(body, 'Turtle hat', 0, 1.3, 0), e = moving(hat, 0); e.ball(0xffd24a, 0, .04, -.02, .3, .16, .3); e.ball(0xffd24a, 0, .01, .24, .2, .035, .18); e.ball(0xf2705a, 0, .2, -.02, .05); pipe(0xf2705a, 0, 1.3, -.02, .305, .31, .05, 16);
    } }),
  hedgehog: Object.freeze({ name: 'Hedgehog', cue: 'squeak', skin: 0xf0d4b0, belly: 0xfff4e0, arm: 0xf0d4b0, foot: 0xd8b088,
    build({ ball, cone }, { body, moving }, group) {
      ball(0x8a5f48, 0, .52, -.12, .43, .46, .34); ball(0x8a5f48, 0, 1.12, -.1, .43, .36, .34); // his coat, with spines all over the back
      for (let i = 0; i < 34; i++) { const a = -1.75 + 3.5 * (i * .618 % 1), y = .22 + 1.2 * i / 33, r = y > .85 ? .42 * Math.sqrt(Math.max(.05, 1 - ((y - 1.12) / .4) ** 2)) : .42, spine = cone(i % 3 ? 0x6e4634 : 0xa87a5c, Math.sin(a) * r, y, -.1 - Math.cos(a) * r * .85, .075, .24, 5); spine.rotation.order = 'YXZ'; spine.rotation.set(-1.25 + .9 * Math.max(0, y - .95), -a, 0); }
      ball(0x33211c, 0, 1.02, .4, .06, .05, .05); ball(0xf0d4b0, 0, .98, .33, .13, .1, .1); for (const s of [-1, 1]) { const ear = group(body, 'Hedgehog ear', s * .29, 1.3, .08), e = moving(ear, s); e.ball(0xf0d4b0, 0, .05, 0, .09, .1, .05); e.ball(PINK, 0, .05, .03, .05, .06, .03); }
      ball(0x8ccf6a, 0, .7, .08, .28, .06, .27); ball(0x8ccf6a, -.12, .6, .33, .07, .13, .03);
    } }),
});

export function createPlaymate(THREE, scene, kit, id, { sound = () => {} } = {}) {
  const look = FRIENDS[id]; if (!look) throw new TypeError(`Unknown friend: ${id}`);
  const group = (parent, name, x = 0, y = 0, z = 0) => addGroup(THREE, parent, name, x, y, z), own = shapesOf(THREE, kit), object = group(scene, look.name), body = group(object, `${look.name} body`), shapes = own(body), { ball } = shapes, loose = [];
  object.rotation.order = body.rotation.order = 'YXZ'; object.scale.setScalar(1.05);
  ball(look.skin, 0, .46, 0, .38, .42, .34); ball(look.belly, 0, .43, .12, .27, .32, .25); ball(look.skin, 0, 1.04, 0, .4, .36, .36); for (const s of [-1, 1]) ball(PINK, s * .27, .95, .24, .07, .045, .05);
  look.build(shapes, { body, moving(part, side) { loose.push({ part, side }); return own(part); } }, group);
  const eyes = [-1, 1].map(s => { const eye = group(body, `${look.name} eye`, s * .16, 1.1, .31), e = own(eye); e.ball(INK, 0, 0, 0, .062, .08, .045); e.ball(0xffffff, -.02, .028, .036, .022, .026, .014); return eye; });
  const arms = [-1, 1].map(s => { const arm = group(body, `${look.name} arm`, s * .34, .66, .04); own(arm).ball(look.arm, 0, -.15, 0, .1, .2, .1); return { arm, s }; }), feet = [-1, 1].map(s => { const foot = group(body, `${look.name} foot`, s * .19, .07, .1); own(foot).ball(look.foot, 0, 0, .04, .14, .08, .2); return foot; });
  const REST = { x: 0, y: 0, z: 0, yaw: 0, squash: 0, lean: 0, roll: 0, arms: 0, step: 0 }, pose = { ...REST }, react = createReaction(() => sound(look.cue)); let time = 0, phase = 0, raised = 0;
  return {
    id, object, hit: createHitBox(THREE, object, { y: .8, radius: .72, name: `${look.name} hit area` }), pose, onTap: react.onTap,
    set(channels) { Object.assign(pose, REST, channels); },
    update(dt) {
      time += dt; phase += dt * 6; raised += Math.max(-dt * 3, Math.min(dt * 3, pose.arms - raised)); const p = pose, k = react.step(dt), flat = p.squash + .012 * Math.sin(time * 2.3), up = Math.max(raised, k), blink = time % 3.7;
      object.position.set(p.x, p.y + .45 * k * Math.sin(phase * .6) ** 2, p.z); object.rotation.y = p.yaw; body.rotation.set(p.lean, 0, p.roll + .03 * Math.sin(time * 1.4)); body.scale.set(1 + flat * .5, 1 - flat, 1 + flat * .5);
      for (const { arm, s } of arms) arm.rotation.z = s * (.35 + 1.9 * up + .1 * Math.sin(time * 1.7)); feet.forEach((foot, i) => { foot.position.y = .07 + .1 * p.step * Math.max(0, Math.sin(time * 12 + i * Math.PI)); });
      for (const { part, side } of loose) part.rotation.z = -side * (.14 + .05 * Math.sin(time * 1.9 + side)) + .16 * k * Math.sin(phase * .7); for (const eye of eyes) eye.scale.y = blink > 3.5 ? Math.max(.08, Math.abs(blink - 3.6) / .1) : 1;
    },
    reset() { react.reset(); time = phase = raised = 0; Object.assign(pose, REST); },
  };
}
