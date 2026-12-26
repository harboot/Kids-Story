import { createPropSet } from './props.js';

// The tappable things of the greenhouse.
export const FARM_SPOTS = Object.freeze({ can: [-5.9, 1.2], hive: [-6.2, -3], barrow: [-4.6, 3.9], sprinkler: [6.2, -2.6], scarecrow: [6.6, 5.4] });

export function createFarmFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('can', 'Watering can', FARM_SPOTS.can, .5, { y: .8, radius: .9 }, 'tumble', object => {
    const can = kit.group(object, 'Can body', 0, .65, 0), o = shapes(can); o.pipe(0x3f8fd8, 0, 0, 0, .5, .55, .9, 20); o.ring(0x2f6fb0, 0, .45, 0, .5, .045, 24).rotation.x = Math.PI / 2; o.ring(0x2f6fb0, -.5, .1, 0, .36, .06, 20); o.pipe(0x3f8fd8, .72, .12, 0, .06, .11, .85, 10).rotation.z = -.95; o.pipe(0x2f6fb0, 1.08, .38, 0, .17, .07, .1, 14).rotation.z = -.95;
    const drops = [0, 1, 2, 3].map(i => { const drop = kit.group(can, 'Drop', 1.2, .3, (i - 1.5) * .09); shapes(drop).ball(0x8fd8ff, 0, 0, 0, .045, .07, .045); return drop; });
    return (k, t, phase) => { can.rotation.z = -.45 * k; drops.forEach((drop, i) => { const u = (phase * .12 + i / 4) % 1; drop.position.set(1.2 + .35 * u, .4 - .8 * u * u, drop.position.z); drop.scale.setScalar(Math.max(.01, k)); drop.visible = k > .03; }); };
  });
  set.prop('hive', 'Bee house', FARM_SPOTS.hive, .7, { y: 1.3, radius: 1 }, 'sparkle', object => {
    const o = shapes(object); o.pipe(0x8a5a38, 0, .4, 0, .09, .12, .8, 8); for (let i = 0; i < 3; i++) { o.box(i % 2 ? 0xf2b020 : 0xffd23a, 0, .96 + i * .3, 0, 1, .28, .8); o.box(0x8a5a38, 0, .84 + i * .3, .41, .24, .05, .02); } o.box(0xe8493f, 0, 1.85, 0, 1.14, .12, .94);
    const bees = [0, 1, 2].map(i => { const bee = kit.group(object, 'Bee'), b = shapes(bee); b.ball(0xffd23a, 0, 0, 0, .09, .075, .075); b.box(0x1d222b, 0, 0, 0, .035, .155, .155); for (const z of [-.07, .07]) b.ball(0xffffff, 0, .08, z, .05, .012, .07); return bee; });
    return (k, t) => bees.forEach((bee, i) => { const a = t * (.8 + i * .25) + i * 2.1, r = .75 + .25 * k; bee.position.set(Math.cos(a) * r, 1.7 + i * .2 + .1 * Math.sin(t * 3 + i), Math.sin(a) * r); bee.rotation.y = -a - Math.PI / 2; });
  });
  set.prop('barrow', 'Wheelbarrow', FARM_SPOTS.barrow, .6, { y: .7, radius: 1 }, 'clunk', object => {
    const barrow = kit.group(object, 'Barrow body'), o = shapes(barrow); o.box(0x3fb0a8, 0, .65, 0, 1.3, .45, .8); o.box(0x6b4630, 0, .9, 0, 1.18, .1, .68); for (const x of [-.45, .45]) o.box(0x8a5a38, x, .3, -.2, .09, .5, .09); for (const z of [-.3, .3]) o.pipe(0x8a5a38, -.9, .68, z, .04, .04, .7, 8).rotation.z = Math.PI / 2; o.pipe(0x1d222b, .68, .26, 0, .26, .26, .16, 18).rotation.x = Math.PI / 2;
    const sprouts = [-.35, 0, .35].map(x => { const sprout = kit.group(barrow, 'Sprout', x, .94, 0), p = shapes(sprout); p.pipe(0x3f9e4a, 0, .1, 0, .025, .025, .22, 6); for (const side of [-1, 1]) p.ball(0x57b85a, side * .09, .22, 0, .11, .04, .07).rotation.z = side * .5; return sprout; });
    return (k, t, phase) => sprouts.forEach((sprout, i) => { sprout.scale.setScalar(1 + .7 * k); sprout.rotation.z = .25 * k * Math.sin(phase * .6 + i); });
  });
  set.prop('sprinkler', 'Sprinkler', FARM_SPOTS.sprinkler, 0, { y: .9, radius: .9 }, 'servo', object => {
    const o = shapes(object); o.pipe(0x333b49, 0, .06, 0, .4, .45, .12, 16); o.pipe(0xb4c0d0, 0, .65, 0, .07, .07, 1.2, 10);
    const head = kit.group(object, 'Sprinkler head', 0, 1.3, 0), h = shapes(head); h.ball(0xe8493f, 0, 0, 0, .15); h.box(0xb4c0d0, 0, 0, 0, 1, .06, .06); for (const x of [-.5, .5]) h.ball(0x3f8fd8, x, 0, 0, .08);
    const drops = Array.from({ length: 8 }, () => { const drop = kit.group(head, 'Drop'); shapes(drop).ball(0x8fd8ff, 0, 0, 0, .04); return drop; });
    return (k, t, phase) => { head.rotation.y = t * .5 + 2.5 * k * Math.sin(phase * .25); drops.forEach((drop, i) => { const side = i < 4 ? -1 : 1, u = (phase * .14 + i / 4) % 1; drop.position.set(side * (.55 + .5 * u), .25 * u - .7 * u * u, 0); drop.visible = k > .03; drop.scale.setScalar(Math.max(.01, k)); }); };
  });
  set.prop('scarecrow', 'Scarecrow', FARM_SPOTS.scarecrow, -.8, { y: 1.3, radius: .95 }, 'hello', object => {
    const o = shapes(object); o.pipe(0x8a5a38, 0, .6, 0, .08, .08, 1.2, 8);
    const figure = kit.group(object, 'Scarecrow body', 0, 1.2, 0), f = shapes(figure); f.box(0x3f6fb8, 0, .25, 0, .55, .65, .3); f.pipe(0x8a5a38, 0, .42, 0, .05, .05, 1.5, 8).rotation.z = Math.PI / 2; for (const x of [-.75, .75]) f.ball(0xf0cf6a, x, .42, 0, .13, .1, .1); f.ball(0xf6dca0, 0, .84, 0, .27); for (const x of [-.09, .09]) f.ball(0x1d222b, x, .89, .25, .035); f.ring(0xe8493f, 0, .8, .26, .09, .018, 14, Math.PI).rotation.z = Math.PI; f.pipe(0xc08a58, 0, 1.06, 0, .46, .46, .05, 20); f.pipe(0xc08a58, 0, 1.18, 0, .2, .25, .22, 16);
    return (k, t, phase) => { figure.rotation.z = .3 * k * Math.sin(phase * .4); figure.rotation.y = .4 * k * Math.sin(phase * .2); };
  });
  return set;
}
