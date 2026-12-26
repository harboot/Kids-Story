import { createPropSet, TAU } from './props.js';

// The tappable things of the playroom.
export const PLAYROOM_SPOTS = Object.freeze({ lamp: [-5.6, -3.4], blocks: [4.8, -3.8], horse: [-5, 3.2], easel: [5.2, .4], ball: [3.4, 3.8] });

export function createPlayroomFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('lamp', 'Floor lamp', PLAYROOM_SPOTS.lamp, 0, { y: 1.5, radius: 1 }, 'click', object => {
    const o = shapes(object); o.pipe(0x8a5a38, 0, .06, 0, .45, .5, .12, 18); o.pipe(0x8a5a38, 0, 1, 0, .045, .045, 1.9, 8);
    const shade = kit.group(object, 'Shade', 0, 2.1, 0), s = shapes(shade); s.pipe(0xffc870, 0, 0, 0, .34, .62, .6, 20); s.ball(0xfff6c0, 0, -.3, 0, .2, .12, .2);
    return (k, t, phase) => { shade.rotation.z = .25 * k * Math.sin(phase * .35); shade.scale.setScalar(1 + .12 * k); };
  });
  set.prop('blocks', 'Block tower', PLAYROOM_SPOTS.blocks, -.3, { y: .9, radius: 1 }, 'tumble', object => {
    const made = [0xe8493f, 0x3f8fd8, 0xffd23a].map((tint, i) => { const block = kit.group(object, 'Block', 0, .28 + i * .54, 0), b = shapes(block); b.box(tint, 0, 0, 0, .54, .52, .54); b.pipe(0xffffff, 0, 0, .28, .14, .14, .02, i === 0 ? 3 : i === 1 ? 4 : 16).rotation.x = Math.PI / 2; return block; });
    return (k, t, phase) => made.forEach((block, i) => { block.rotation.y = i * .2 + k * Math.sin(phase * .3 + i * 2); block.position.y = .28 + i * .54 + .12 * i * k; });
  });
  set.prop('horse', 'Rocking horse', PLAYROOM_SPOTS.horse, .9, { y: .9, radius: 1.1 }, 'hello', object => {
    const horse = kit.group(object, 'Horse body'), o = shapes(horse); for (const z of [-.28, .28]) o.ring(0xe8493f, 0, 1.12, z, 1.1, .055, 30, 1.6).rotation.z = -Math.PI / 2 - .8; o.ball(0xd9a566, 0, .78, 0, .56, .3, .27); for (const x of [-.32, .32]) for (const z of [-.18, .18]) o.pipe(0xd9a566, x, .38, z, .07, .06, .6, 8); o.pipe(0xd9a566, .42, 1.08, 0, .11, .15, .55, 10).rotation.z = -.55; o.ball(0xd9a566, .66, 1.34, 0, .25, .17, .15); for (const z of [-.09, .09]) { o.cone(0xd9a566, .56, 1.55, z, .06, .18, 6); o.ball(0x2a1d22, .74, 1.4, z * 1.5, .03); } for (let i = 0; i < 5; i++) o.ball(0x8a5a38, .28 + i * .06, 1 + i * .1, 0, .07, .1, .09); o.ball(0x8a5a38, -.6, .74, 0, .1, .24, .1).rotation.z = -.6; o.box(0x3f8fd8, -.05, 1.07, 0, .42, .09, .5);
    return (k, t, phase) => { horse.rotation.z = .16 * k * Math.sin(phase * .4); };
  });
  set.prop('easel', 'Drawing easel', PLAYROOM_SPOTS.easel, -.7, { y: 1.2, radius: 1 }, 'sparkle', object => {
    const o = shapes(object); for (const x of [-.55, .55]) o.pipe(0xc08a58, x, .9, 0, .045, .05, 1.8, 8).rotation.z = x * .14; o.pipe(0xc08a58, 0, .75, -.35, .04, .045, 1.6, 8).rotation.x = .42; o.box(0xffffff, 0, 1.35, .06, 1.2, .95, .05); o.box(0xc08a58, 0, .84, .12, 1.25, .08, .16);
    const sun = kit.group(object, 'Drawn sun', .28, 1.55, .1), s = shapes(sun); s.ball(0xffd23a, 0, 0, 0, .15, .15, .015); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s.box(0xffb02e, Math.sin(a) * .23, Math.cos(a) * .23, 0, .03, .1, .012).rotation.z = -a; }
    o.ball(0x57b85a, -.2, 1.1, .09, .36, .2, .012); o.box(0xe8493f, -.22, 1.3, .1, .26, .22, .012);
    return (k, t, phase) => { sun.rotation.z = t * .4 + k * 2 * Math.sin(phase * .25); sun.scale.setScalar(1 + .5 * k); };
  });
  set.prop('ball', 'Play ball', PLAYROOM_SPOTS.ball, 0, { y: .7, radius: .95 }, 'boing', object => {
    const ball = kit.group(object, 'Ball body', 0, .72, 0), o = shapes(ball); o.ball(0x3f8fd8, 0, 0, 0, .72); o.ring(0xffffff, 0, 0, 0, .715, .05, 36); o.ring(0xffd23a, 0, 0, 0, .715, .05, 36).rotation.y = Math.PI / 2;
    return (k, t, phase) => { ball.position.y = .72 + .9 * k * Math.sin(phase * .5) ** 2; ball.rotation.y = .4 * Math.sin(phase * .2) * k; };
  });
  return set;
}
