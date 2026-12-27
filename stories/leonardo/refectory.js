import { addGroup } from '../../core/geometry.js';
import { createCountry } from './country.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPropSet, createReaction, createInstances, lambert, shapesOf } from './props.js';

// The dining hall of the friars in Milan, its front open (+z) behind the camera, under a
// ceiling. The side windows are real openings, so the sky in them is the sky of the time of day.
export const HALL = Object.freeze({ half: 9, back: -6.6, front: 9.5, height: 8.4 });
export const SCAFFOLD = Object.freeze({ x: -4.2, z: -5.1, height: 1.2 });
export const HALL_PLACES = Object.freeze({ pots: Object.freeze([3.9, -3.4]), candles: Object.freeze([-3, 1.3]) });
const WOOD = 0xb98250, DARK = 0x6a4428;

export function createRefectory(THREE, scene, kit) {
  const room = addGroup(THREE, scene, 'Refectory'), own = shapesOf(THREE, kit)(room), { half: H, back: B, front: F, height: T } = HALL;
  own.box(0x8a5a40, 0, -.35, (B + F) / 2, H * 2 + .8, .4, F - B + .8); // under the tiles: no sky in the gaps
  const tiles = createInstances(THREE, room, 'Floor tiles', kit.box, lambert(THREE, 0xffffff), 15 * 14);
  for (let i = 0; i < 15; i++) for (let j = 0; j < 14; j++) { const n = i * 14 + j; tiles.put(n, [-H + .6 + i * 1.2, -.1, B + .6 + j * 1.2], [1.16, .2, 1.16]); tiles.color(n, (i + j) % 2 ? 0xc4754c : 0xe0b480); }
  own.box(0xf0dcb4, 0, T / 2, B - .25, H * 2 + .8, T, .5);
  createCountry(THREE, scene, kit, 'painting', { indoor: true });
  // Side walls with two tall windows each.
  for (const s of [-1, 1]) {
    const x = s * (H + .2), wall = (y, z, h, d) => own.box(0xe8cc9c, x, y, z, .4, h, d);
    wall(1.2, (B + F) / 2, 2.4, F - B); wall((5.6 + T) / 2, (B + F) / 2, T - 5.6, F - B);
    const edges = [B, -4.4, -2.6, .2, 2, F]; for (let i = 0; i < edges.length; i += 2) wall(4, (edges[i] + edges[i + 1]) / 2, 3.2, edges[i + 1] - edges[i]);
    for (const z of [-3.5, 1.1]) { own.box(DARK, x - s * .2, 4, z, .12, 3.2, .1); own.box(DARK, x - s * .2, 4.4, z, .12, .1, 1.8); own.box(0xc89870, x - s * .3, 2.42, z, .45, .14, 2.1); }
    own.box(0x8a5a38, s * (H - .05), 1.1, (B + F) / 2, .15, .16, F - B);
  }
  // The ceiling; the camera stays below it.
  own.box(0xf4e4c4, 0, T + .2, (B + F) / 2, H * 2 + .8, .2, F - B + .8);
  for (let z = B + 3.1; z < F; z += 3.1) own.box(DARK, 0, T - .02, z, H * 2, .24, .34);
  // Ceiling beams along the back, and long tables with benches down the sides.
  own.box(DARK, 0, T - .15, B + .25, H * 2, .35, .5); for (let x = -7.5; x <= 7.5; x += 3) own.box(DARK, x, T - .15, B + .8, .3, .3, 1.6);
  for (const s of [-1, 1]) { own.box(WOOD, s * 7.4, .9, .6, 1.3, .12, 6); own.box(DARK, s * 6.3, .5, .6, .45, .1, 5.6); for (const z of [-2, 3.2]) { own.box(DARK, s * 7.4, .42, z, .9, .84, .14); own.box(DARK, s * 6.3, .23, z, .3, .46, .1); }
    for (let i = 0; i < 4; i++) { own.pipe(0xc4673f, s * 7.4, 1.04, -1.6 + i * 1.5, .28, .18, .16, 10); own.ball(0xd8a860, s * 7.4, 1.14, -1.6 + i * 1.5, .18, .1, .24); } }
  // The painter's scaffold with its steps.
  const { x: sx, z: sz, height: h } = SCAFFOLD;
  own.box(WOOD, sx, h - .08, sz, 2.8, .16, 1.4);
  for (const x of [-1.3, 1.3]) for (const z of [-.62, .62]) own.box(DARK, sx + x, h / 2, sz + z, .12, h, .12);
  for (let i = 1; i <= 3; i++) own.box(WOOD, sx, h - i * .3 - .06, sz + .7 + i * .38, 1.2, .12, .36);
  for (const x of [-1.34, 1.34]) { own.box(DARK, sx + x, h + .55, sz - .62, .1, 1.1, .1); own.box(DARK, sx + x, h + .55, sz + .62, .1, 1.1, .1); own.box(DARK, sx + x, h + 1.1, sz, .08, .08, 1.3); }
}

/**
 * The long wall painting, made of our own simple figures: a table, and friends at supper
 * in front of three painted windows. `shown` 0..1 paints it section by section; a tap or
 * `glow` 0..1 makes each section swell gently in turn.
 */
export function createMural(THREE, scene, kit, { sound = () => {} } = {}) {
  const object = addGroup(THREE, scene, 'Wall painting', 0, 3.75, HALL.back + .06), own = shapesOf(THREE, kit), o = own(object);
  o.box(0x8a5a38, 0, 0, -.03, 11.4, 3.3, .04); o.box(0xd8c8b0, 0, 0, 0, 11, 3, .04);
  // Thin brown lines show where everything will go.
  for (let i = 0; i < 13; i++) o.ball(0xb09878, -4.8 + i * .8, .05, .025, .14, .17, .005);
  o.box(0xb09878, 0, -.65, .025, 10.4, .03, .005);
  const sections = [], section = (name, x, y, z, build) => { const g = addGroup(THREE, object, name, x, y, z); build(own(g)); sections.push(g); };
  section('Painted room', 0, 0, .04, p => {
    p.box(0xc8a078, 0, 0, 0, 10.9, 2.9, .02); for (const x of [-4.6, -3.1, 3.1, 4.6]) p.box(0x8a6a58, x, .45, .015, .8, 1.5, .01);
    for (const x of [-1.5, 0, 1.5]) { p.box(0x9ed0ec, x, .55, .015, x ? .85 : 1.15, 1.35, .01); p.box(0x7aa86a, x, .05, .022, x ? .85 : 1.15, .35, .01); }
  });
  section('Painted table', 0, -.85, .14, p => {
    p.box(0xf8f4ea, 0, 0, 0, 10.4, .55, .06); p.box(0xd8d0c0, 0, .29, .02, 10.4, .05, .1); for (const x of [-4.6, -1.6, 1.6, 4.6]) p.box(0x8a5a38, x, -.45, -.02, .18, .4, .05);
    for (let i = 0; i < 14; i++) { const x = -4.9 + i * .75; p.ball(i % 3 ? 0xd8a860 : 0x9aa4b8, x, .34, .07, i % 3 ? .12 : .17, .07, .07); if (i % 4 === 1) p.pipe(0xc4673f, x + .3, .42, .05, .07, .05, .2, 7); }
  });
  const ROBES = [0x3f7a5a, 0xc8603a, 0x6a5aa8, 0xd8a040, 0x3f6a9a, 0x9a3f4a, 0xc8455a, 0x5a8a4a, 0xd8703a, 0x4a6ac4, 0x8a5a9a, 0xb8903a, 0x3f8a8a];
  const friend = (p, i, x) => {
    const lean = i === 6 ? 0 : (i % 3 - 1) * .08;
    p.ball(ROBES[i], x, -.12, 0, .36, .48, .06); p.ball(0xf0c3a0, x + lean, .48, .04, .17, .2, .05); p.ball([0x4a2e22, 0x8a5a38, 0x2a1f22, 0xc8c4bc][i % 4], x + lean, .6, .02, .2, .14, .05);
    for (const s of [-1, 1]) p.ball(0x2a1f22, x + lean + s * .06, .5, .09, .016, .02, .008); p.ball(0xf0c3a0, x + .16 * (i % 2 ? 1 : -1), -.3, .08, .08, .06, .03);
  };
  section('Painted teacher', 0, -.05, .09, p => { friend(p, 6, 0); p.ball(0x3f6ac4, .2, -.15, .03, .2, .4, .05); });
  for (const [name, x, first] of [['Painted friends left', -1.95, 3], ['Painted friends right', 1.95, 7], ['Painted friends far left', -4.15, 0], ['Painted friends far right', 4.15, 10]])
    section(name, x, -.05, .09, p => { for (let i = 0; i < 3; i++) friend(p, first + i, (i - 1) * .7); });
  const react = createReaction(() => sound('angel'));
  const hit = createHitBox(THREE, object, { radius: 1.6, y: 0, name: 'Wall painting hit area' });
  let time = 0;
  const mural = {
    id: 'painting', object, hit, onTap: react.onTap, shown: 1, glow: 0,
    update(dt) {
      time += dt;
      const k = Math.max(mural.glow, react.step(dt));
      sections.forEach((part, i) => {
        const made = Math.max(0, Math.min(1, mural.shown * sections.length - i));
        part.visible = made > .01;
        const swell = 1 + .08 * k * Math.sin(time * 4 - i * .9) ** 2;
        part.scale.set((.001 + .999 * made) * swell, (.001 + .999 * made) * swell, 1);
      });
    },
    reset() { react.reset(); time = 0; mural.glow = 0; mural.shown = 1; mural.update(0); },
  };
  mural.update(0);
  return mural;
}

/** The painter's pots and the tall candle stand. `state.lit` 0..1 lights the candles. */
export function createHallFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = HALL_PLACES, set = createPropSet(THREE, scene, sound), state = { lit: 0 };
  set.prop('paint', 'Paint table', P.pots, -.4, { y: 1, radius: 1.1 }, 'jars', object => {
    const { box } = own(object); box(WOOD, 0, .8, 0, 1.7, .12, .9); for (const x of [-.7, .7]) for (const z of [-.32, .32]) box(DARK, x, .37, z, .1, .74, .1);
    const pots = [0xd8452e, 0x3f6ac4, 0xffc23a, 0x5aba4a].map((tint, i) => { const pot = addGroup(THREE, object, 'Paint pot', -.55 + i * .36, .86, i % 2 ? -.15 : .15), p = own(pot); p.pipe(0xc4673f, 0, .14, 0, .15, .11, .28, 10); p.ball(tint, 0, .28, 0, .13, .06, .13); return pot; });
    own(object).pipe(0xd8c4a0, .65, 1.06, .2, .02, .02, .4, 5); own(object).ball(0x4a2e22, .65, 1.3, .2, .045, .09, .045);
    return (k, t, phase) => { pots.forEach((pot, i) => { pot.position.y = .86 + .4 * k * Math.sin(phase * .55 + i) ** 2; pot.rotation.y = k * Math.sin(phase * .4 + i); }); };
  });
  set.prop('candle', 'Candle stand', P.candles, .2, { y: 1.3, radius: .9 }, 'flame', object => {
    const { pipe } = own(object); pipe(0x5a5a62, 0, .65, 0, .06, .1, 1.3, 8); pipe(0x5a5a62, 0, .05, 0, .35, .4, .1, 12); pipe(0x5a5a62, 0, 1.3, 0, .42, .42, .06, 12);
    const flames = [-.28, 0, .28].map((x, i) => { pipe(0xfff2d8, x, 1.48 + (i === 1 ? .1 : 0), 0, .07, .07, i === 1 ? .5 : .32, 8); const flame = addGroup(THREE, object, 'Candle flame', x, i === 1 ? 1.86 : 1.68, 0); const f = own(flame); f.ball(0xffb52e, 0, .04, 0, .07, .13, .07); f.ball(0xfff2a8, 0, .02, .03, .035, .07, .035); return flame; });
    return (k, t, phase) => { const lit = Math.max(k, state.lit); flames.forEach((flame, i) => { flame.visible = lit > .03; flame.scale.setScalar(.001 + lit * (1 + .15 * Math.sin(t * 7 + i * 2) + .4 * k)); }); };
  });
  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { state.lit = 0; set.reset(); } };
}
