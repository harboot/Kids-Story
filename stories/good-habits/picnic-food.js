import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, lerp, shapesOf } from './props.js';

// Food for the picnic (scene 8): a cake of six slices, what the others brought, five cups of juice
// and three birds who come for the crumbs.
export const SLICES = 6;

/** The strawberry cake; `put(i, [x, y, z], size)` places slice i, whose tip is the middle of the cake. */
export function createCake(THREE, scene, kit) {
  const { mesh, matte } = kit, step = TAU / SLICES, slices = Array.from({ length: SLICES }, (_, i) => {
    const slice = addGroup(THREE, scene, `Cake slice ${i + 1}`), wedge = (tint, r, y, high) => mesh(new THREE.CylinderGeometry(r, r, high, 6, 1, false, i * step, step), matte(tint), 0, y, 0, 1, 1, 1, slice), side = (tint, r, y, high) => { for (const [a, turn] of [[i * step, 0], [(i + 1) * step, 0]]) { const wall = mesh(new THREE.PlaneGeometry(r, high), new THREE.MeshLambertMaterial({ color: tint, side: THREE.DoubleSide }), Math.sin(a) * r / 2, y, Math.cos(a) * r / 2, 1, 1, 1, slice); wall.rotation.y = a - Math.PI / 2 + turn; } };
    for (const [tint, r, y, high] of [[0xf4c878, .56, .07, .14], [0xff9ab0, .57, .17, .06], [0xf4c878, .56, .26, .12], [0xfff6ee, .6, .35, .08]]) { wedge(tint, r, y, high); side(tint, r - .005, y, high); }
    const a = (i + .5) * step, { ball } = shapesOf(THREE, kit)(slice); ball(0xf0343e, Math.sin(a) * .38, .46, Math.cos(a) * .38, .09, .11, .09); ball(0x5fb848, Math.sin(a) * .38, .56, Math.cos(a) * .38, .06, .018, .06); for (const b of [a - .3, a + .3]) ball(0xfff6ee, Math.sin(b) * .58, .32, Math.cos(b) * .58, .08, .09, .08);
    return slice;
  });
  return {
    slices,
    put(i, [x, y, z], size = 1) { const slice = slices[i]; slice.visible = size > .02; slice.position.set(x, y, z); slice.scale.setScalar(Math.max(.02, size)); },
    /** The direction from the middle of the cake to the middle of slice i. */
    out: i => [Math.sin((i + .5) * step), Math.cos((i + .5) * step)],
  };
}
/** What is left of a slice after `u` (0..1) of three bites. */
export const bitten = u => 1 - Math.ceil(Math.max(0, Math.min(1, u)) * 3 - .001) / 3;

/** What the others share: strawberries, a corn cob and rice balls, from their owner (k = 0) to the tray (k = 1). */
export function createTreatsToShare(THREE, scene, kit, from, [tx, ty, tz]) {
  const tray = addGroup(THREE, scene, 'Sharing tray', tx, 0, tz), t = shapesOf(THREE, kit)(tray); t.pipe(0xd8a868, 0, .06, 0, .78, .7, .08, 26); t.pipe(0xf0cc90, 0, .105, 0, .68, .68, .02, 26);
  const make = (name, build) => { const object = addGroup(THREE, scene, name); build(shapesOf(THREE, kit)(object)); return object; };
  const treats = [
    make('Shared strawberries', ({ ball }) => { for (const [x, y, z] of [[-.12, .08, 0], [.1, .08, .06], [0, .08, -.12], [0, .2, 0]]) { ball(0xf0343e, x, y, z, .09, .1, .09); ball(0x5fb848, x, y + .1, z, .06, .015, .06); } }),
    make('Shared corn', ({ ball }) => { ball(0xffd24a, 0, .1, 0, .3, .1, .1); for (let i = 0; i < 12; i++) ball(0xffe68a, -.2 + (i % 6) * .08, .17 - .03 * (i > 5), i > 5 ? .07 : -.02, .035); ball(0x7cc85a, -.28, .08, 0, .18, .07, .12); }),
    make('Shared rice balls', ({ ball, box }) => { for (const x of [-.14, .14]) { ball(0xffffff, x, .12, 0, .13, .13, .09); box(0x3a5a44, x, .06, .06, .13, .11, .07); ball(0x33211c, x - .035, .15, .085, .014); ball(0x33211c, x + .035, .15, .085, .014); } }),
  ], spots = [[-.32, .16], [.12, -.32], [.32, .2]];
  return { show(k) { treats.forEach((treat, i) => { const u = smooth(Math.min(1, Math.max(0, k * 1.8 - i * .4))), [fx, fz] = from[i], [sx, sz] = spots[i]; treat.position.set(lerp(fx, tx + sx, u), lerp(.02, ty, u) + arc(u, 1.3), lerp(fz, tz + sz, u)); }); } };
}

export function createCups(THREE, scene, kit, tints) {
  const cups = tints.map((tint, i) => { const cup = addGroup(THREE, scene, `Cup ${i + 1}`), { pipe } = shapesOf(THREE, kit)(cup); pipe(tint, 0, .13, 0, .13, .1, .26, 14); pipe(0xffb43a, 0, .255, 0, .11, .11, .02, 14); pipe(0xffffff, .05, .33, 0, .015, .015, .3, 6).rotation.z = -.25; return cup; });
  return { put(i, [x, y, z], tilt = 0) { cups[i].position.set(x, y, z); cups[i].rotation.x = tilt; } };
}

export function createGuestBirds(THREE, scene, kit) {
  const birds = [0x7ab8e8, 0xffb45e, 0xff8fb4].map((tint, i) => {
    const bird = addGroup(THREE, scene, `Guest bird ${i + 1}`), { ball, cone } = shapesOf(THREE, kit)(bird); ball(tint, 0, .17, 0, .17, .16, .21); ball(0xfffaf0, 0, .13, .08, .12, .11, .13); ball(tint, 0, .38, .09, .13, .12, .12); cone(0xff8a2e, 0, .36, .25, .035, .1, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { ball(0x33211c, s * .06, .41, .19, .024); ball(0xff8a2e, s * .06, .01, .03, .04, .015, .07); } ball(tint, 0, .19, -.25, .07, .03, .15);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Guest wing', s * .13, .22, 0); shapesOf(THREE, kit)(wing).ball(tint, s * .13, 0, -.02, .16, .035, .11); return { wing, s }; }); return { bird, wings };
  });
  /** Bird i on its way: 0 far off, 1 on its perch. */
  return { show(i, k, perch, time, peck = 0) {
    const { bird, wings } = birds[i], u = smooth(k), air = Math.min(1, 4 * (1 - u)); bird.visible = k > .01; const from = [[-9, 6, -6], [1, 7.5, -7], [9, 6, -5]][i]; bird.position.set(lerp(from[0], perch.x, u), lerp(from[1], perch.y, u) + .15 * air * Math.sin(time * 5 + i), lerp(from[2], perch.z, u)); bird.rotation.set(.5 * peck * Math.max(0, Math.sin(time * 5 + i)), [.5, 0, -.5][i], 0); for (const { wing, s } of wings) wing.rotation.z = s * (-1.1 + air * (1.1 + .7 * Math.sin(time * 6)));
  } };
}
