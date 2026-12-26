import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, lerp, shapesOf } from './props.js';

// The toys of scene 9 and their homes: six blocks for the box, three balls for the basket, three
// bears for the shelf, and a train on an oval of rails that carries the blocks.
export const HOMES = Object.freeze({ box: Object.freeze([-3.9, .4]), basket: Object.freeze([3.9, -.8]), shelf: Object.freeze([1.9, -3.1]) });
export const RAILS = Object.freeze({ rx: 2.9, rz: 1.9, z: -.2 });
export const SHELF_TOP = 1.3;
const RED = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, GREEN = 0x8ccf6a, VIOLET = 0xa98af0, ORANGE = 0xff9a5a, WOOD = 0xc08a58, INK = 0x33211c, WHITE = 0xfffaf0;

// The oval by its length, so that the cars keep their distance round the bends.
const STEPS = 240, TABLE = [0];
const point = a => [RAILS.rx * Math.sin(a), RAILS.z + RAILS.rz * Math.cos(a)];
for (let i = 1; i <= STEPS; i++) { const [x, z] = point(i / STEPS * TAU), [u, v] = point((i - 1) / STEPS * TAU); TABLE.push(TABLE[i - 1] + Math.hypot(x - u, z - v)); }
export const ROUND = TABLE[STEPS];
/** Where the rails are `s` along from the front, and which way they run there. */
export function railAt(s) {
  const d = ((s % ROUND) + ROUND) % ROUND; let i = 1; while (TABLE[i] < d && i < STEPS) i++;
  const a = (i - 1 + (d - TABLE[i - 1]) / (TABLE[i] - TABLE[i - 1])) / STEPS * TAU, [x, z] = point(a);
  return { x, z, yaw: Math.atan2(RAILS.rx * Math.cos(a), -RAILS.rz * Math.sin(a)) };
}
const GAP = .86;
/** The engine stands here when its wagons are beside the toy box. */
export const AT_BOX = TABLE[STEPS * 3 / 4] + 2 * GAP;

export function createToys(THREE, scene, kit) {
  const make = (name, build) => { const object = addGroup(THREE, scene, name); build(shapesOf(THREE, kit)(object), object); return object; };
  const set = make('Toy homes', ({ box, ball, pipe }) => {
    // Rails: sleepers and two lines.
    for (let i = 0; i < 40; i++) { const { x, z, yaw } = railAt(i / 40 * ROUND); box(WOOD, x, .045, z, .56, .03, .12).rotation.y = yaw; for (const s of [-1, 1]) box(0x8a96a8, x + s * .19 * Math.cos(yaw), .075, z - s * .19 * Math.sin(yaw), .05, .04, ROUND / 40 + .03).rotation.y = yaw; }
    // The toy box with a star, the basket for the balls, and the low shelf for the bears.
    const [bx, bz] = HOMES.box; box(RED, bx, .06, bz, 1.25, .12, .95); for (const s of [-1, 1]) { box(RED, bx + s * .6, .34, bz, .08, .56, .95); box(RED, bx, .34, bz + s * .45, 1.25, .56, .08); } ball(GOLD, bx, .35, bz + .5, .18, .18, .03);
    const [kx, kz] = HOMES.basket; pipe(0xe0b070, kx, .07, kz, .6, .55, .14, 20); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; pipe(i % 2 ? 0xe0b070 : 0xc89050, kx + .62 * Math.sin(a), .28, kz + .62 * Math.cos(a), .09, .08, .5, 6); } for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; ball(0xa8743c, kx + .64 * Math.sin(a), .54, kz + .64 * Math.cos(a), .1, .06, .1); }
    const [sx, sz] = HOMES.shelf; box(WOOD, sx, SHELF_TOP - .08, sz, 3.5, .14, .8); box(WOOD, sx, .5, sz, 3.5, .1, .7); for (const s of [-1, 1]) box(0xa87444, sx + s * 1.68, .66, sz, .14, 1.32, .8); for (let i = 0; i < 6; i++) box([BLUE, GOLD, GREEN][i % 3], sx - 1.3 + i * .52, .78, sz, .34, .44, .5);
  });
  const blocks = [RED, GOLD, BLUE, GREEN, VIOLET, ORANGE].map((tint, i) => make(`Block ${i + 1}`, ({ box, ball }) => { box(tint, 0, 0, 0, .32, .32, .32); ball(WHITE, 0, 0, .165, .08, .08, .02); ball(WHITE, 0, .165, 0, .08, .02, .08); }));
  const balls = [RED, BLUE, GOLD].map((tint, i) => make(`Ball ${i + 1}`, ({ ball, pipe }) => { ball(tint, 0, 0, 0, .27); pipe(WHITE, 0, 0, 0, .274, .274, .07, 18); ball(WHITE, 0, .26, 0, .07, .03, .07); }));
  const bears = [0xc8925a, 0xe8c48a, 0x9a6a4a].map((fur, i) => make(`Bear ${i + 1}`, ({ ball }) => {
    ball(fur, 0, .3, 0, .24, .28, .2); ball(0xfff0d6, 0, .28, .14, .15, .18, .08); ball(fur, 0, .7, .02, .23, .21, .2); ball(0xfff0d6, 0, .65, .19, .11, .08, .07); ball(INK, 0, .68, .26, .035); for (const s of [-1, 1]) { ball(fur, s * .17, .88, 0, .09); ball(INK, s * .08, .74, .2, .028); ball(fur, s * .25, .34, .06, .09, .17, .09); ball(fur, s * .14, .07, .13, .11, .08, .16); } ball([RED, BLUE, GREEN][i], 0, .5, .16, .14, .06, .07);
  }));
  const cars = [RED, BLUE, GOLD, GREEN].map((tint, i) => make(`Train car ${i + 1}`, ({ box, ball, pipe, cone }) => {
    box(i ? tint : 0x4a5a78, 0, .24, 0, .5, .12, .7); for (const s of [-1, 1]) for (const d of [-1, 1]) { pipe(INK, s * .24, .17, d * .23, .1, .1, .08, 12).rotation.z = Math.PI / 2; ball(GOLD, s * .29, .17, d * .23, .02, .035, .035); }
    if (i) { for (const s of [-1, 1]) { box(tint, s * .23, .38, 0, .05, .18, .7); box(tint, 0, .38, s * .33, .5, .18, .05); } }
    else { pipe(tint, 0, .47, .08, .2, .2, .46, 16).rotation.x = Math.PI / 2; box(tint, 0, .56, -.22, .48, .52, .28); box(GOLD, 0, .85, -.22, .58, .06, .38); box(0xd8f4ff, 0, .66, -.075, .3, .2, .02); pipe(INK, 0, .72, .2, .09, .06, .2, 10); pipe(GOLD, 0, .83, .2, .11, .11, .04, 10); ball(GOLD, 0, .47, .33, .07); cone(GOLD, 0, .26, .42, .16, .14, 4).rotation.x = Math.PI / 2; for (const s of [-1, 1]) ball(INK, s * .09, .53, .31, .03); }
  }));
  const puffs = [0, 1, 2].map(i => make(`Puff ${i + 1}`, ({ ball }) => ball(WHITE, 0, 0, 0, .13)));
  let station = AT_BOX;
  return {
    set, blocks, balls, bears, cars,
    /** The engine `s` along the rails, its wagons behind; `steam` 0..1 lets puffs rise. */
    train(s, time, steam = 0) {
      station = s;
      cars.forEach((car, i) => { const { x, z, yaw } = railAt(s - i * GAP); car.position.set(x, .01 * steam * Math.abs(Math.sin(time * 9 + i)), z); car.rotation.y = yaw; });
      puffs.forEach((puff, i) => { const u = (time * .9 + i / 3) % 1, k = steam * Math.sin(Math.PI * u); puff.visible = k > .03; puff.scale.setScalar(Math.max(.03, k * (.6 + u))); const { x, z, yaw } = railAt(s - u * .9); puff.position.set(x + .2 * Math.sin(yaw), .95 + u * .8, z + .2 * Math.cos(yaw)); });
    },
    /** Where block i rides: two in each wagon. */
    wagonSeat(i) { const { x, z, yaw } = railAt(station - (1 + Math.floor(i / 2)) * GAP), d = i % 2 ? .17 : -.17; return [x + d * Math.sin(yaw), .5, z + d * Math.cos(yaw)]; },
    /** Where each toy lies when it is at home. */
    boxSlot: i => [HOMES.box[0] - .36 + (i % 3) * .36, .62 + .03 * (i % 2), HOMES.box[1] - .18 + Math.floor(i / 3) * .36],
    basketSlot: i => [HOMES.basket[0] + [-.25, .27, .01][i], .55 + .2 * (i === 2), HOMES.basket[1] + [.1, .08, -.2][i]],
    shelfSlot: i => [HOMES.shelf[0] - 1.05 + i * 1.05, SHELF_TOP, HOMES.shelf[1]],
    /** Puts `toy` on its way from a to b: u = 0..1, in an arc `high` above. */
    fly(toy, a, b, u, high = 1) { const k = smooth(u); toy.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k) + arc(u, high), lerp(a[2], b[2], k)); },
  };
}
