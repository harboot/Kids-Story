import { createPropSet, TAU } from './props.js';

// The tappable things of the festival.
export const FESTIVAL_SPOTS = Object.freeze({ speaker: [-7.2, 1.2], balloons: [7.3, -2.2], drum: [-5.6, 4.2], cake: [5.4, 4.3], trophy: [2.6, 4.4] });

export function createFestivalFriends(THREE, scene, kit, { sound }) {
  const set = createPropSet(THREE, scene, sound), shapes = kit.shapes;
  set.prop('speaker', 'Big speaker', FESTIVAL_SPOTS.speaker, .5, { y: 1, radius: 1.1 }, 'honk', object => {
    const box = kit.group(object, 'Speaker body'), o = shapes(box); o.box(0x262c48, 0, 1, 0, 1.1, 2, .8);
    const cones = [.55, 1.45].map(y => { const cone = kit.group(box, 'Speaker cone', 0, y, .42), c = shapes(cone); c.ring(0xb4c0d0, 0, 0, 0, .33, .05, 24); c.ball(0x1d222b, 0, 0, -.02, .3, .3, .08); c.ball(0xff8a1f, 0, 0, .06, .1, .1, .05); return cone; });
    return (k, t, phase) => cones.forEach((cone, i) => { cone.scale.setScalar(1 + .25 * k * Math.sin(phase * 1.3 + i) ** 2 + .02 * Math.sin(t * 5)); });
  });
  set.prop('balloons', 'Balloons', FESTIVAL_SPOTS.balloons, 0, { y: 2.2, radius: 1.2 }, 'pop', object => {
    const o = shapes(object); o.pipe(0x8a8f9c, 0, .12, 0, .25, .3, .24, 12);
    const made = [[-.45, 2.2, 0xff5a6a], [.05, 2.7, 0xffd23a], [.5, 2.15, 0x6fb0f0]].map(([x, y, tint], i) => { const balloon = kit.group(object, 'Balloon', x, y, i * .1), b = shapes(balloon); b.ball(tint, 0, 0, 0, .36, .44, .36); b.cone(tint, 0, -.46, 0, .07, .1, 8); b.pipe(0xf6f7fa, -x / 2, -y / 2 - .2, 0, .006, .006, y - .4, 4).rotation.z = -Math.atan2(x, y); return { balloon, x, y }; });
    return (k, t, phase) => made.forEach(({ balloon, y }, i) => { balloon.position.y = y + .08 * Math.sin(t * 1.6 + i) + .6 * k * Math.sin(phase * .3 + i) ** 2; });
  });
  set.prop('drum', 'Festival drum', FESTIVAL_SPOTS.drum, .3, { y: .8, radius: 1 }, 'tumble', object => {
    const drum = kit.group(object, 'Drum body'), o = shapes(drum); o.pipe(0xe8493f, 0, .55, 0, .7, .7, .9, 28); for (const y of [.12, 1]) o.ring(0xffd23a, 0, y, 0, .7, .05, 36).rotation.x = Math.PI / 2; o.pipe(0xfff6e4, 0, 1.02, 0, .66, .66, .04, 28); for (let i = 0; i < 8; i++) o.box(0xffffff, Math.sin(i / 8 * TAU) * .71, .55, Math.cos(i / 8 * TAU) * .71, .05, .8, .05).rotation.y = i / 8 * TAU;
    const sticks = [-1, 1].map(side => { const stick = kit.group(object, 'Drum stick', side * .4, 1.45, 0), s = shapes(stick); s.pipe(0xc08a58, -side * .2, 0, 0, .035, .035, .55, 8).rotation.z = Math.PI / 2; s.ball(0xfff6e4, -side * .48, 0, 0, .08); return { stick, side }; });
    return (k, t, phase) => { sticks.forEach(({ stick, side }) => { stick.rotation.z = side * (.35 - .5 * k * Math.sin(phase * 1.2 + side) ** 2); }); drum.scale.y = 1 - .04 * k * Math.sin(phase * 2.4) ** 2; };
  });
  set.prop('cake', 'Festival cake', FESTIVAL_SPOTS.cake, -.3, { y: 1, radius: 1 }, 'sparkle', object => {
    const o = shapes(object); o.pipe(0x8a5a38, 0, .3, 0, .09, .14, .6, 10); o.pipe(0xc08a58, 0, .62, 0, .85, .85, .08, 24); o.pipe(0xff9db0, 0, .88, 0, .62, .62, .44, 24); o.pipe(0xfff6e4, 0, 1.24, 0, .42, .42, .3, 24);
    const candles = [0, 1, 2].map(i => { const candle = kit.group(object, 'Candle', Math.sin(i / 3 * TAU) * .2, 1.4, Math.cos(i / 3 * TAU) * .2), c = shapes(candle); c.pipe(0x6fb0f0, 0, .13, 0, .035, .035, .28, 8); c.ball(0xffb02e, 0, .34, 0, .055, .09, .055); return candle; });
    return (k, t, phase) => candles.forEach((candle, i) => { candle.scale.y = 1 + .08 * Math.sin(t * 7 + i) + .6 * k * Math.sin(phase * .5 + i) ** 2; });
  });
  set.prop('trophy', 'Golden cup', FESTIVAL_SPOTS.trophy, 0, { y: .9, radius: .95 }, 'cheer', object => {
    const o = shapes(object); o.box(0x262c48, 0, .25, 0, .9, .5, .7);
    const cup = kit.group(object, 'Cup', 0, .5, 0), c = shapes(cup); c.pipe(0xffc21f, 0, .12, 0, .1, .22, .24, 16); c.pipe(0xffc21f, 0, .62, 0, .45, .2, .75, 20); for (const x of [-.45, .45]) c.ring(0xffc21f, x, .68, 0, .2, .045, 18); c.ball(0xfff2a0, 0, .72, .4, .1, .1, .03);
    return (k, t, phase) => { cup.rotation.y = .4 * Math.sin(t * .6) + k * Math.sin(phase * .25) * 2.5; cup.position.y = .5 + .4 * k * Math.sin(phase * .5) ** 2; };
  });
  return set;
}
