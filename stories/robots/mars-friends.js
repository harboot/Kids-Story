import { createPropSet, TAU } from './props.js';
import { EARTH, EARTH_TURN, turned } from './mars.js';

// The tappable things: some on Mars, two in the control room.
export const MARS_SPOTS = Object.freeze({ spire: [6.6, -3.8], crater: [-1.8, -3.6], devil: [6.6, 3.2], globe: Object.freeze(turned(-4.4, 4.2)), console: Object.freeze(turned(-7.3, 3.8)) });

export function createMarsFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('spire', 'Rock tower', MARS_SPOTS.spire, 0, { y: 1.2, radius: 1.1 }, 'clunk', object => {
    const o = shapes(object); o.pipe(0x9a4228, 0, .5, 0, .6, .9, 1, 9); o.pipe(0xad4e2e, 0, 1.35, 0, .42, .55, .7, 8);
    const top = kit.group(object, 'Top rock', 0, 1.95, 0); shapes(top).ball(0xb85c38, 0, 0, 0, .55, .34, .5);
    return (k, t, phase) => { top.rotation.z = .2 * k * Math.sin(phase * .7); top.position.y = 1.95 + .3 * k * Math.sin(phase * .35) ** 2; };
  });
  set.prop('crater', 'Crater', MARS_SPOTS.crater, 0, { y: .3, radius: 1.3 }, 'tumble', object => {
    const o = shapes(object); o.pipe(0x8a3a22, 0, .02, 0, 1, 1, .03, 28); o.ring(0xd97f52, 0, .06, 0, 1.08, .2, 28).rotation.x = Math.PI / 2;
    const stones = [0, 1, 2, 3].map(i => { const stone = kit.group(object, 'Stone', Math.sin(i * 1.8) * .5, .14, Math.cos(i * 1.8) * .5); shapes(stone).ball(0xc4673f, 0, 0, 0, .17, .12, .15); return stone; });
    return (k, t, phase) => stones.forEach((stone, i) => { stone.position.y = .14 + .9 * k * Math.sin(phase * .4 + i) ** 2; stone.rotation.x = k * Math.sin(phase * .3 + i) * 2; });
  });
  set.prop('devil', 'Dust whirl', MARS_SPOTS.devil, 0, { y: 1, radius: 1 }, 'spray', object => {
    const o = shapes(object); o.pipe(0xd97f52, 0, .03, 0, .5, .6, .05, 18);
    const rings = [0, 1, 2, 3, 4, 5].map(i => { const ring = kit.group(object, 'Whirl', 0, .2 + i * .32, 0); shapes(ring).ring(i % 2 ? 0xe8a070 : 0xd98a60, 0, 0, 0, .16 + i * .09, .045, 16, TAU * .8).rotation.x = Math.PI / 2; return ring; });
    return (k, t, phase) => rings.forEach((ring, i) => { ring.rotation.y = t * 1.6 + i + 2 * k * Math.sin(phase * .2 + i); ring.position.x = .08 * Math.sin(t * 2 + i); ring.scale.setScalar(1 + .35 * k); });
  });
  set.prop('globe', 'Earth globe', MARS_SPOTS.globe, 0, { y: .9, radius: .9 }, 'sparkle', object => {
    const o = shapes(object); o.pipe(0x8a8f9c, 0, EARTH.floor + .06, 0, .4, .45, .12, 16); o.pipe(0x8a8f9c, 0, .5, 0, .05, .05, .6, 8);
    const globe = kit.group(object, 'Globe ball', 0, 1.25, 0), g = shapes(globe); g.ball(0x3f8fd8, 0, 0, 0, .55); for (const [x, y, z, r] of [[.3, .2, .4, .22], [-.4, -.1, .3, .2], [0, -.25, -.48, .24], [.45, .05, -.25, .2], [-.15, .45, -.2, .18]]) g.ball(0x57b85a, x, y, z, r, r * .8, r * .7);
    return (k, t, phase) => { globe.rotation.y = t * .5 + 2.5 * k * Math.sin(phase * .3); };
  });
  set.prop('console', 'Control desk', MARS_SPOTS.console, .5 + EARTH_TURN, { y: .9, radius: .9 }, 'beep', object => {
    const o = shapes(object); o.box(0x55607a, 0, .55, 0, 1.3, .8, .7); o.box(0x333b49, 0, .99, 0, 1.4, .1, .8); o.box(0x10304a, 0, 1.3, -.2, .9, .55, .08); o.box(0x8fd0ff, 0, 1.3, -.155, .76, .42, .01);
    const keys = [0, 1, 2, 3, 4].map(i => { const key = kit.group(object, 'Desk key', -.48 + i * .24, 1.07, .2); shapes(key).pipe([0xe8493f, 0xffd23a, 0x5ce08a, 0x6fb0f0, 0xff8a1f][i], 0, 0, 0, .075, .085, .07, 12); return key; });
    return (k, t, phase) => keys.forEach((key, i) => { key.position.y = 1.07 - .04 * k * Math.sin(phase * .9 + i * 1.3) ** 2; key.scale.setScalar(1 + .3 * k * Math.sin(phase * .9 + i * 1.3) ** 2); });
  });
  return set;
}
