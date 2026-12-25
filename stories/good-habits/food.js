import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { shapesOf } from './props.js';

// The food of the rainbow breakfast (scene 2).
const GREEN = 0x4fae4a, LEAF = 0x7fcb54, STALK = 0xb8dc8a;
/** One bite of each colour, about .13 wide, from the outer row (red) to the inner one (purple). */
const BITES = [
  ({ ball, cone }, x, y, z) => { cone(0xf0483e, x, y, z, .07, .13, 7).rotation.x = Math.PI; ball(LEAF, x, y + .07, z, .055, .016, .055); }, // strawberry
  ({ pipe }, x, y, z) => { pipe(0xff8f2e, x, y - .02, z, .07, .07, .06, 9); pipe(0xffb45e, x, y + .015, z, .035, .035, .012, 7); }, // slice of carrot
  ({ pipe }, x, y, z) => { pipe(0xffe07a, x, y - .02, z, .07, .07, .06, 9); pipe(0xfff2b8, x, y + .015, z, .045, .045, .012, 7); }, // slice of banana
  ({ ball, pipe }, x, y, z) => { pipe(STALK, x, y - .03, z, .025, .03, .07, 6); ball(GREEN, x, y + .03, z, .07, .055, .07); }, // broccoli
  ({ ball }, x, y, z) => { ball(0x4a6ae0, x, y, z, .06); ball(0x2f4ab0, x, y + .055, z, .025, .012, .025); }, // blueberry
  ({ ball }, x, y, z) => { ball(0x9a4fd0, x, y, z, .06, .066, .06); ball(0xc890f0, x - .02, y + .045, z + .02, .018); }, // grape
];
export const ROWS = BITES.length;

/** A rainbow of six rows on a board; `show(count, ripple, phase)`: how many rows lie there (0..6), and a wave through them. */
export function createRainbow(THREE, parent, kit) {
  const own = shapesOf(THREE, kit), rows = BITES.map((bite, i) => {
    const row = addGroup(THREE, parent, `Rainbow row ${i + 1}`), shapes = own(row), r = 1.18 - i * .145, count = Math.round(Math.PI * r / .185);
    for (let n = 0; n <= count; n++) { const a = -Math.PI / 2 + Math.PI * n / count; bite(shapes, Math.sin(a) * r, .07, -Math.cos(a) * r * .8); }
    return row;
  });
  return {
    show(count, ripple = 0, phase = 0) { rows.forEach((row, i) => { const k = smooth(count - i); row.visible = k > .01; row.scale.setScalar(Math.max(.01, k)); row.position.y = .6 * (1 - k) + .26 * ripple * Math.max(0, Math.sin(phase * .7 - i * .6)); }); },
  };
}

/** The three big treats that Momo tastes: about .7 high, their middle at the origin. */
export function createTreats(THREE, scene, kit) {
  const treat = (name, build) => { const object = addGroup(THREE, scene, name); build(shapesOf(THREE, kit)(object)); return object; };
  return {
    carrot: treat('Big carrot', ({ cone, ball }) => { cone(0xff8f2e, 0, -.08, 0, .17, .62, 10).rotation.x = Math.PI; for (let i = 0; i < 4; i++) ball(0xf07a1a, .02 * (i % 2 ? 1 : -1), .1 - i * .1, .13 - i * .028, .05, .012, .02); for (const [x, z, tilt] of [[-.07, 0, .4], [.07, 0, -.4], [0, .05, 0]]) ball(GREEN, x, .36, z, .045, .15, .045).rotation.z = tilt; }),
    broccoli: treat('Big broccoli', ({ pipe, ball }) => { pipe(STALK, 0, -.16, 0, .1, .13, .36, 9); for (const s of [-1, 1]) pipe(STALK, s * .12, -.02, 0, .05, .06, .22, 7).rotation.z = -s * .7; for (const [x, y, z, r] of [[0, .24, 0, .22], [-.2, .12, .02, .17], [.2, .12, .02, .17], [0, .13, .17, .16], [0, .13, -.17, .16], [-.12, .27, .1, .12], [.13, .28, .08, .12]]) ball(r > .13 ? GREEN : 0x5fc058, x, y, z, r, r * .86, r); }),
    dragonfruit: treat('Big dragon fruit', ({ ball, cone, pipe }) => {
      ball(0xf0458a, 0, 0, -.03, .27, .33, .24); pipe(0xfff6fa, 0, 0, .14, .23, .25, .1, 16).rotation.x = Math.PI / 2;
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .19 * Math.sqrt((i + .5) / 14); ball(0x33211c, Math.sin(a) * r, Math.cos(a) * r, .192, .014, .02, .008); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; cone(i % 2 ? 0x8ad05a : 0xf77aac, Math.sin(a) * .29, Math.cos(a) * .32, -.05, .05, .2, 4).rotation.z = -a; }
    }),
  };
}
