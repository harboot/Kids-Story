import { createPropSet, TAU } from './props.js';

// The tappable things round the bus stop.
export const STREET_SPOTS = Object.freeze({ lamp: [-6, -3.4], mailbox: [5.6, -3.2], frog: [-5.4, 3.2], sign: [8.8, 3.4], ball: [3.4, 3.8] });

export function createStreetFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('lamp', 'Street lamp', STREET_SPOTS.lamp, 0, { y: 2.4, radius: 1 }, 'click', object => {
    const o = shapes(object); o.pipe(0x3a4458, 0, .08, 0, .28, .34, .16, 16); o.pipe(0x3a4458, 0, 1.5, 0, .06, .09, 2.9, 10);
    const head = kit.group(object, 'Lamp head', 0, 3.1, 0), h = shapes(head); h.ball(0xffdc8a, 0, 0, 0, .3); h.cone(0x3a4458, 0, .34, 0, .42, .3, 10);
    return (k, t, phase) => { head.rotation.z = .2 * k * Math.sin(phase * .35); head.scale.setScalar(1 + .2 * k); };
  });
  set.prop('mailbox', 'Mailbox', STREET_SPOTS.mailbox, -.3, { y: .9, radius: 1 }, 'tumble', object => {
    const o = shapes(object); o.pipe(0x3a4458, 0, .3, 0, .1, .14, .6, 10);
    const box = kit.group(object, 'Mailbox body', 0, 1.05, 0), b = shapes(box); b.pipe(0xe8493f, 0, 0, 0, .36, .36, .9, 18); b.ball(0xe8493f, 0, .45, 0, .36, .2, .36); b.box(0x2a2f3a, 0, .2, .355, .34, .06, .03); b.box(0xffffff, 0, -.12, .357, .3, .2, .02);
    return (k, t, phase) => { box.rotation.z = .16 * k * Math.sin(phase * .5); };
  });
  set.prop('frog', 'Puddle frog', STREET_SPOTS.frog, .9, { y: .5, radius: 1 }, 'boing', object => {
    shapes(object).pipe(0x7fa4c8, 0, .012, 0, .95, .95, .024, 24);
    const frog = kit.group(object, 'Frog body'), o = shapes(frog); o.ball(0x57b85a, 0, .3, 0, .36, .28, .34); o.ball(0xbfe88a, 0, .24, .2, .24, .18, .18); for (const x of [-.17, .17]) { o.ball(0x57b85a, x, .57, .1, .13); o.ball(0xffffff, x, .59, .19, .085); o.ball(0x1d222b, x, .6, .26, .035); o.ball(0x3f9e4a, x * 2, .09, .12, .16, .07, .24); } o.box(0x2a5a30, 0, .33, .34, .26, .025, .02);
    return (k, t, phase) => { frog.position.y = .9 * k * Math.sin(phase * .5) ** 2; frog.scale.y = 1 + .06 * Math.sin(t * 3); };
  });
  set.prop('sign', 'Bus stop sign', STREET_SPOTS.sign, -.5, { y: 2, radius: 1 }, 'honk', object => {
    const o = shapes(object); o.pipe(0x8a8f9c, 0, 1, 0, .05, .07, 2, 10); o.box(0xffffff, 0, .9, .06, .5, .7, .04); for (let i = 0; i < 4; i++) o.box(0x6a7a94, 0, 1.12 - i * .14, .085, .36, .035, .01);
    const plate = kit.group(object, 'Sign plate', 0, 2.3, 0), p = shapes(plate); p.pipe(0x3f8fd8, 0, 0, 0, .46, .46, .08, 24).rotation.x = Math.PI / 2; p.box(0xffffff, 0, .03, .05, .46, .3, .02); for (const x of [-.13, .13]) { p.box(0x3f8fd8, x, .08, .065, .15, .11, .012); p.ball(0x2a2f3a, x, -.14, .06, .05, .05, .02); }
    return (k, t, phase) => { plate.rotation.y = .7 * k * Math.sin(phase * .3); };
  });
  set.prop('ball', 'Play ball', STREET_SPOTS.ball, 0, { y: .7, radius: .95 }, 'boing', object => {
    const ball = kit.group(object, 'Ball body', 0, .72, 0), o = shapes(ball); o.ball(0x3f8fd8, 0, 0, 0, .72); o.ring(0xffffff, 0, 0, 0, .715, .05, 36); o.ring(0xffd23a, 0, 0, 0, .715, .05, 36).rotation.y = Math.PI / 2;
    return (k, t, phase) => { ball.position.y = .72 + .9 * k * Math.sin(phase * .5) ** 2; ball.rotation.y = .4 * Math.sin(phase * .2) * k; };
  });
  return set;
}
