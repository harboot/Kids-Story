import { createPropSet, TAU } from './props.js';
import { WATER, riverZ } from './river.js';

// The tappable things of the valley.
export const VALLEY_SPOTS = Object.freeze({ windmill: [-7.6, -3.8], boat: [-6.4, riverZ(-6.4)], sheep: [5.4, 3.6], flag: [-7, 2.9], kite: [7.6, 3] });

export function createValleyFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('windmill', 'Windmill', VALLEY_SPOTS.windmill, .6, { y: 2.2, radius: 1.3 }, 'servo', object => {
    const o = shapes(object); o.pipe(0xfdf6ec, 0, 1.1, 0, .35, .6, 2.2, 12); o.cone(0xd9584a, 0, 2.5, 0, .5, .6, 12); o.box(0x8a5a38, 0, .35, .55, .28, .6, .06);
    const sails = kit.group(object, 'Sails', 0, 2.05, .6), s = shapes(sails); s.ball(0x333b49, 0, 0, 0, .13); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; s.box(i % 2 ? 0xe8493f : 0xffffff, Math.sin(a) * .65, Math.cos(a) * .65, 0, .28, 1.1, .03).rotation.z = -a; }
    return (k, t, phase) => { sails.rotation.z = t * .7 + 2 * k * Math.sin(phase * .25); };
  });
  set.prop('boat', 'Boat', VALLEY_SPOTS.boat, 0, { y: .1, radius: 1 }, 'toot', object => {
    const boat = kit.group(object, 'Boat body', 0, WATER - .1, 0), o = shapes(boat); o.box(0xc0603a, 0, .18, 0, 1.3, .3, .62); o.cone(0xc0603a, .82, .18, 0, .32, .36, 4).rotation.z = -Math.PI / 2; o.box(0xd9a566, 0, .36, 0, 1.2, .06, .52); o.pipe(0x8a5a38, 0, 1, 0, .035, .035, 1.3, 8); o.box(0xffffff, .3, 1.25, 0, .55, .6, .03); o.box(0xe8493f, .14, 1.68, 0, .26, .17, .03);
    return (k, t, phase) => { boat.position.y = WATER - .1 + .06 * Math.sin(t * 2) + .18 * k * Math.sin(phase * .5) ** 2; boat.rotation.z = .2 * k * Math.sin(phase * .4); };
  });
  set.prop('sheep', 'Sheep', VALLEY_SPOTS.sheep, -.6, { y: .8, radius: 1 }, 'boing', object => {
    const sheep = kit.group(object, 'Sheep body'), o = shapes(sheep); for (const [x, y, z, r] of [[0, .75, 0, .52], [-.4, .7, 0, .38], [.35, .72, 0, .38], [0, 1, 0, .36]]) o.ball(0xfaf7f0, x, y, z, r, r * .85, r * .9); o.ball(0x4a3a34, .76, .92, 0, .24, .28, .22); for (const z of [-.11, .11]) o.ball(0xffffff, .93, .99, z, .05); for (const x of [-.3, .3]) for (const z of [-.22, .22]) o.pipe(0x4a3a34, x, .18, z, .07, .06, .36, 8);
    return (k, t, phase) => { sheep.position.y = .5 * k * Math.sin(phase * .5) ** 2 + .015 * Math.sin(t * 2); };
  });
  set.prop('flag', 'Wind flag', VALLEY_SPOTS.flag, .4, { y: 1.7, radius: 1 }, 'hello', object => {
    const o = shapes(object); o.pipe(0x8a8f9c, 0, 1.2, 0, .05, .07, 2.4, 10);
    const cloth = kit.group(object, 'Flag cloth', 0, 2.15, 0), c = shapes(cloth); for (let i = 0; i < 4; i++) c.pipe(i % 2 ? 0xffffff : 0xff8a1f, .17 + i * .28, 0, 0, .2 - i * .03, .23 - i * .03, .28, 12).rotation.z = Math.PI / 2;
    return (k, t, phase) => { cloth.rotation.z = -.35 * (1 - k) + .08 * Math.sin(t * 3); cloth.rotation.y = .5 * Math.sin(t * .8) + .6 * k * Math.sin(phase * .3); };
  });
  set.prop('kite', 'Kite', VALLEY_SPOTS.kite, -.5, { y: 2.4, radius: 1 }, 'sparkle', object => {
    const o = shapes(object); o.pipe(0x8a5a38, 0, .06, 0, .18, .22, .12, 10);
    const kite = kit.group(object, 'Kite body', 0, 2.4, 0), c = shapes(kite); c.box(0xff5a8a, 0, 0, 0, .75, .75, .04).rotation.z = Math.PI / 4; c.box(0xffd23a, 0, 0, .03, 1, .05, .012); c.box(0xffd23a, 0, 0, .03, .05, 1, .012); for (let i = 1; i <= 4; i++) c.ball(i % 2 ? 0x3f8fd8 : 0xffd23a, .1 * Math.sin(i * 2), -.5 - i * .25, 0, .09, .05, .03);
    c.pipe(0x333b49, 0, -1.6, 0, .006, .006, 1.4, 4);
    return (k, t, phase) => { kite.position.set(.15 * Math.sin(t * 1.1), 2.4 + .1 * Math.sin(t * 1.7) + .4 * k, 0); kite.rotation.z = .12 * Math.sin(t * 1.4) + .35 * k * Math.sin(phase * .3); };
  });
  return set;
}
