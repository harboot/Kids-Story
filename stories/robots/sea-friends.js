import { createPropSet, TAU } from './props.js';

// The tappable things of the seabed.
export const SEA_SPOTS = Object.freeze({ chest: [-5.6, 1.4], anchor: [-6, -1.8], coral: [6.4, -1.4], clam: [4.8, 2.4], turtle: [6.8, -4.6] });

export function createSeaFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('chest', 'Old chest', SEA_SPOTS.chest, .5, { y: .6, radius: 1 }, 'creak', object => {
    const o = shapes(object); o.box(0x8a5a38, 0, .4, 0, 1.4, .8, .9); for (const x of [-.55, .55]) o.box(0xffc21f, x, .4, .456, .12, .8, .02); o.box(0xffc21f, 0, .62, .46, .2, .24, .03); for (let i = 0; i < 7; i++) o.ball(i % 2 ? 0xffe06a : 0x8ff0ff, -.45 + i * .15, .82, (i % 3) * .12 - .1, .1);
    const lid = kit.group(object, 'Chest lid', 0, .8, -.45), l = shapes(lid); l.box(0x8a5a38, 0, .12, .45, 1.44, .22, .94); l.box(0xffc21f, 0, .12, .93, 1.44, .08, .02);
    return (k, t, phase) => { lid.rotation.x = -1 * k - .04 * Math.max(0, Math.sin(t * .9)); };
  });
  set.prop('anchor', 'Old anchor', SEA_SPOTS.anchor, .4, { y: 1, radius: 1 }, 'clunk', object => {
    const anchor = kit.group(object, 'Anchor body'), o = shapes(anchor); o.pipe(0x6c7488, 0, 1, 0, .1, .1, 1.7, 10); o.ring(0x6c7488, 0, 2, 0, .2, .07, 20); o.box(0x6c7488, 0, 1.55, 0, 1, .14, .14); o.ring(0x6c7488, 0, .75, 0, .68, .1, 26, Math.PI).rotation.z = Math.PI; for (const x of [-.68, .68]) o.cone(0x6c7488, x, .92, 0, .18, .36, 6);
    return (k, t, phase) => { anchor.rotation.z = .2 * k * Math.sin(phase * .35); };
  });
  set.prop('coral', 'Coral garden', SEA_SPOTS.coral, -.6, { y: .9, radius: 1.1 }, 'sparkle', object => {
    const made = [[-.5, 0xff6a8c], [0, 0xff9a3a], [.5, 0xc06ae0]].map(([x, tint], i) => { const branch = kit.group(object, 'Coral', x, 0, i % 2 * .3), c = shapes(branch), h = 1.1 + (i % 2) * .5; c.pipe(tint, 0, h / 2, 0, .09, .14, h, 8); c.ball(tint, 0, h, 0, .14); for (const side of [-1, 1]) { c.pipe(tint, side * .2, h * .6, 0, .06, .07, .5, 7).rotation.z = -side * .9; c.ball(tint, side * .4, h * .72, 0, .1); } return branch; });
    return (k, t, phase) => made.forEach((branch, i) => { branch.rotation.z = .06 * Math.sin(t * 1.3 + i) + .2 * k * Math.sin(phase * .4 + i * 2); branch.scale.setScalar(1 + .12 * k); });
  });
  set.prop('clam', 'Giant clam', SEA_SPOTS.clam, -.5, { y: .5, radius: 1 }, 'pop', object => {
    const o = shapes(object); o.ball(0x9a8ad8, 0, .22, 0, .72, .26, .56); o.ball(0xf6d0e0, 0, .34, 0, .62, .1, .46); o.ball(0xffffff, 0, .5, .02, .17);
    const lid = kit.group(object, 'Clam lid', 0, .4, -.45), l = shapes(lid); l.ball(0x9a8ad8, 0, .1, .45, .72, .2, .56); for (let i = -2; i <= 2; i++) l.ball(0x7c6ac0, i * .25, .27, .42, .06, .05, .46);
    return (k, t) => { lid.rotation.x = -.35 - .06 * Math.sin(t * 1.1) - .65 * k; };
  });
  set.prop('turtle', 'Sea turtle', SEA_SPOTS.turtle, -.9, { y: 3.4, radius: 1.1 }, 'boing', object => {
    const turtle = kit.group(object, 'Turtle body', 0, 3.4, 0), o = shapes(turtle); o.ball(0x4f9a5a, 0, 0, 0, .7, .34, .82); o.ball(0x3f7a48, 0, .18, 0, .5, .24, .6); for (let i = 0; i < 6; i++) o.ball(0x6fb870, Math.sin(i / 6 * TAU) * .32, .34, Math.cos(i / 6 * TAU) * .4, .14, .08, .16); o.ball(0x9ad48a, 0, .06, .95, .24, .2, .28); for (const x of [-.1, .1]) o.ball(0x1d222b, x, .14, 1.17, .04);
    const fins = [-1, 1].map(side => { const fin = kit.group(turtle, 'Turtle fin', side * .55, -.04, .35); shapes(fin).ball(0x9ad48a, side * .45, 0, 0, .5, .06, .2).rotation.y = side * .4; return fin; });
    return (k, t, phase) => { turtle.position.y = 3.4 + .18 * Math.sin(t * .9) + .25 * k; turtle.rotation.z = .3 * k * Math.sin(phase * .3); fins.forEach((fin, i) => { fin.rotation.z = (i ? -1 : 1) * (.3 * Math.sin(t * 2) + .2 * k * Math.sin(phase * .6)); }); };
  });
  return set;
}
