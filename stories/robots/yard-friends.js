import { createPropSet, TAU } from './props.js';

// The tappable things of the yard.
export const YARD_SPOTS = Object.freeze({ tree: [-6, -2.8], barrel: [-6, 2.8], truck: [5.8, -3.4], pond: [-3.4, 4.2], lantern: [6.4, 2.4] });

export function createYardFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('tree', 'Bent tree', YARD_SPOTS.tree, 0, { y: 1.6, radius: 1.3 }, 'creak', object => {
    const o = shapes(object); o.pipe(0x8a5a38, 0, .7, 0, .2, .3, 1.4, 10);
    const crown = kit.group(object, 'Crown', 0, 1.35, 0), c = shapes(crown); for (const [x, y, r] of [[0, .7, .8], [-.55, .35, .55], [.6, .4, .6], [.1, 1.25, .55]]) c.ball(0x4f8a46, x, y, 0, r, r * .85, r * .8);
    return (k, t, phase) => { crown.rotation.z = -.12 + .04 * Math.sin(t) + .22 * k * Math.sin(phase * .4); };
  });
  set.prop('barrel', 'Rain barrel', YARD_SPOTS.barrel, 0, { y: .7, radius: .9 }, 'tumble', object => {
    const barrel = kit.group(object, 'Barrel body'), o = shapes(barrel); o.pipe(0x8a5a38, 0, .7, 0, .52, .48, 1.4, 18); for (const y of [.3, 1.1]) o.ring(0x6c7488, 0, y, 0, .53, .045, 28).rotation.x = Math.PI / 2; o.pipe(0x6fb0f0, 0, 1.41, 0, .46, .46, .02, 18);
    const drops = [0, 1, 2, 3, 4].map(i => { const drop = kit.group(object, 'Splash'); shapes(drop).ball(0xbfe0ff, 0, 0, 0, .07); return drop; });
    return (k, t, phase) => { barrel.rotation.z = .08 * k * Math.sin(phase * .6); drops.forEach((drop, i) => { const u = (phase * .1 + i / 5) % 1, a = i / 5 * TAU; drop.position.set(Math.sin(a) * .5 * u, 1.45 + 1.6 * u * (1 - u), Math.cos(a) * .5 * u); drop.visible = k > .03; drop.scale.setScalar(Math.max(.01, k)); }); };
  });
  set.prop('truck', 'Rescue truck', YARD_SPOTS.truck, -.5, { y: 1, radius: 1.3 }, 'honk', object => {
    const truck = kit.group(object, 'Truck body'), o = shapes(truck); o.box(0xe8493f, -.25, .8, 0, 1.5, .9, 1.1); o.box(0xe8493f, .85, .65, 0, .7, .65, 1.05); o.box(0xbfe8ff, 1.21, .78, 0, .02, .3, .8); o.box(0xffffff, -.25, .8, .555, 1.3, .16, .012); for (const x of [-.65, .7]) for (const z of [-.56, .56]) { o.pipe(0x1d222b, x, .3, z, .3, .3, .16, 18).rotation.x = Math.PI / 2; o.pipe(0xb4c0d0, x, .3, z * 1.16, .11, .11, .03, 12).rotation.x = Math.PI / 2; }
    const lamp = kit.group(truck, 'Truck lamp', .85, 1.1, 0), l = shapes(lamp); l.ball(0xffa020, 0, 0, 0, .14, .16, .14); l.box(0xfff2a0, 0, 0, 0, .34, .08, .05);
    return (k, t, phase) => { lamp.rotation.y = t * .6 + 2.5 * k * Math.sin(phase * .35); truck.position.y = .05 * k * Math.sin(phase * .9) ** 2; };
  });
  set.prop('pond', 'Puddle duck', YARD_SPOTS.pond, .4, { y: .4, radius: .95 }, 'toot', object => {
    const o = shapes(object); o.pipe(0x6fb0f0, 0, .025, 0, .95, 1, .04, 28);
    const duck = kit.group(object, 'Duck', 0, .1, 0), d = shapes(duck); d.ball(0xffd23a, 0, .22, 0, .4, .27, .52); d.ball(0xffd23a, 0, .6, .34, .23); d.ball(0xff8a1f, 0, .55, .6, .1, .055, .13); for (const x of [-.1, .1]) d.ball(0x1d222b, x, .67, .53, .035); d.ball(0xffd23a, 0, .36, -.5, .12, .09, .16);
    return (k, t, phase) => { duck.rotation.y = .5 * Math.sin(t * .5) + k * Math.sin(phase * .2) * 2; duck.position.y = .1 + .02 * Math.sin(t * 2) + .25 * k * Math.sin(phase * .5) ** 2; };
  });
  set.prop('lantern', 'Work lamp', YARD_SPOTS.lantern, -.6, { y: 1.3, radius: .9 }, 'click', object => {
    const o = shapes(object); for (const a of [0, 1, 2]) o.pipe(0x333b49, Math.sin(a * 2.1) * .25, .5, Math.cos(a * 2.1) * .25, .035, .035, 1.05, 7).rotation.set(-Math.cos(a * 2.1) * .5, 0, Math.sin(a * 2.1) * .5); o.pipe(0x333b49, 0, 1.3, 0, .05, .05, .7, 8);
    const head = kit.group(object, 'Lamp head', 0, 1.75, 0), h = shapes(head); h.box(0xffd23a, 0, 0, 0, .75, .5, .3); h.box(0xfff6c0, 0, 0, .16, .62, .38, .02);
    return (k, t, phase) => { head.rotation.y = .5 * Math.sin(t * .4) + k * Math.sin(phase * .3); head.scale.setScalar(1 + .15 * k); };
  });
  return set;
}
