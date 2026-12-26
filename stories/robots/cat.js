import { createHitBox } from '../../core/story-scene.js';
import { TAU } from './props.js';

// Miko, the grey tabby of the house (original design). Its front is +z.
export function createCat(THREE, parent, kit, { x = 0, z = 0, yaw = 0 } = {}) {
  const { shapes, group } = kit, object = group(parent, 'Miko', x, 0, z, yaw), body = group(object, 'Miko body'), s = shapes(body);
  const GREY = 0x9aa3b4, DARK = 0x6c7488, WHITE = 0xfffaf0, PINK = 0xff8fb4, INK = 0x262230;
  s.ball(GREY, 0, .42, -.12, .42, .38, .56); s.ball(WHITE, 0, .36, .26, .26, .26, .2);
  for (const at of [-.4, -.14, .1]) s.ball(DARK, 0, .76, at, .28, .06, .07);
  for (const side of [-1, 1]) { s.ball(WHITE, side * .2, .09, .38, .13, .1, .18); s.ball(GREY, side * .34, .24, -.34, .18, .22, .28); }
  const head = group(body, 'Miko head', 0, .9, .34), h = shapes(head);
  h.ball(GREY, 0, 0, 0, .39, .33, .33); h.ball(WHITE, 0, -.1, .25, .18, .12, .12); h.ball(PINK, 0, -.04, .37, .045, .035, .03);
  for (const at of [-.1, 0, .1]) h.box(DARK, at, .26, .2, .045, .11, .05);
  for (const side of [-1, 1]) {
    h.cone(GREY, side * .23, .33, 0, .14, .28, 4).rotation.z = -side * .25; h.cone(PINK, side * .225, .31, .05, .075, .18, 4).rotation.z = -side * .25;
    h.ball(0xbce86a, side * .15, .05, .29, .07, .085, .04); h.ball(INK, side * .15, .05, .325, .03, .07, .018); h.ball(0xffffff, side * .13, .08, .342, .016);
    for (const at of [-.04, .03]) h.box(WHITE, side * .33, -.09 + at, .25, .26, .008, .008).rotation.z = side * at * 3;
  }
  s.ring(0xf2584a, 0, .68, .3, .24, .035, 18).rotation.x = Math.PI / 2 + .35; s.ball(0xffd24a, 0, .6, .54, .06);
  const tail = group(body, 'Miko tail', 0, .3, -.62), tl = shapes(tail);
  for (let i = 0; i < 8; i++) tl.ball(i % 2 ? DARK : GREY, .06 * i, .02 + .012 * i * i, -.09 * i + .008 * i * i, .11 - i * .005);
  const hit = createHitBox(THREE, object, { radius: .85, y: .6, name: 'Miko hit area' });
  let time = 0, swing = 0;
  return {
    id: 'cat', object, hit, head,
    /** `joy` 0..1: it looks up and its tail swings. */
    update(dt, joy = 0) {
      time += dt; swing += dt * 6;
      body.scale.y = 1 + .025 * Math.sin(time * 1.7);
      head.rotation.set(-.25 * joy, .35 * Math.sin(time * .5) * (1 - joy), .09 * Math.sin(time * .9) + .12 * joy * Math.sin(swing * .5));
      tail.rotation.y = .35 * Math.sin(time * 1.3) + .4 * joy * Math.sin(swing);
    },
    reset() { time = swing = 0; },
  };
}
