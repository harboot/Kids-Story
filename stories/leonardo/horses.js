import { addGroup } from '../../core/geometry.js';
import { createPropSet, shapesOf } from './props.js';

export const HORSE_PLACES = Object.freeze({
  giant: Object.freeze([-1.8, -6.4]), steed: Object.freeze([3.7, -1.9]), ladder: Object.freeze([-5.4, -5.2]), drawings: Object.freeze([-4, -.8]),
});
export const GIANT_SCALE = 2.3;
const INK = 0x2a1f22, WOOD = 0xb98250, DARK = 0x6a4428;

/** A horse facing +x, standing on y 0, about 2.7 tall. Its head, tail and near foreleg move. */
function buildHorse(THREE, kit, parent, coat, mane, hoof) {
  const own = shapesOf(THREE, kit), body = addGroup(THREE, parent, 'Horse body'), b = own(body);
  b.ball(coat, 0, 1.38, 0, .98, .55, .46); b.ball(coat, .62, 1.45, 0, .5, .56, .42); b.ball(coat, -.66, 1.47, 0, .5, .54, .46);
  const leg = (group, x, z) => { const l = own(group); l.pipe(coat, x, -.35, z, .17, .11, .7, 8); l.ball(coat, x, -.7, z, .12); l.pipe(coat, x, -.98, z, .09, .085, .52, 7); l.pipe(hoof, x, -1.28, z, .12, .15, .18, 8); };
  for (const [x, z] of [[.62, -.28], [-.68, .28], [-.68, -.28]]) leg(addGroup(THREE, parent, 'Horse leg', x, 1.37, z), 0, 0);
  const raised = addGroup(THREE, parent, 'Horse foreleg', .72, 1.37, .28); leg(raised, 0, 0);
  const neck = addGroup(THREE, parent, 'Horse neck', .86, 1.68, 0), n = own(neck);
  n.pipe(coat, .2, .34, 0, .2, .34, .9, 10).rotation.z = -.55;
  const head = addGroup(THREE, neck, 'Horse head', .46, .78, 0), h = own(head);
  h.ball(coat, .06, 0, 0, .27, .25, .22); h.ball(coat, .34, -.17, 0, .3, .17, .16).rotation.z = -.6; h.ball(mane === coat ? coat : 0x4a3326, .52, -.31, 0, .13, .12, .14);
  for (const s of [-1, 1]) { h.cone(coat, -.06, .3, s * .13, .07, .24, 5); h.ball(INK, .16, .06, s * .2, .045, .055, .03); h.ball(0xffffff, .18, .08, s * .22, .015); h.ball(INK, .58, -.3, s * .09, .028); }
  const crest = addGroup(THREE, neck, 'Horse mane'), m = own(crest);
  for (let i = 0; i < 7; i++) m.ball(mane, -.18 + i * .09, .14 + i * .14, 0, .13, .17, .09).rotation.z = -.55;
  const tail = addGroup(THREE, parent, 'Horse tail', -1.08, 1.68, 0), t = own(tail);
  t.ball(mane, -.16, -.2, 0, .16, .4, .14).rotation.z = -.5; t.ball(mane, -.3, -.66, 0, .13, .36, .12).rotation.z = -.15;
  return { head, neck, tail, raised, crest };
}

/**
 * The great clay horse, Leonardo's real horse, a ladder and his table of drawings.
 * `state.made` 0..1 puts the head, mane and tail on the clay horse; `state.alive` 0..1
 * makes it move, as if it could trot away.
 */
export function createHorses(THREE, scene, kit, { sound = () => {} } = {}) {
  const own = shapesOf(THREE, kit), P = HORSE_PLACES, set = createPropSet(THREE, scene, sound);
  const state = { made: 1, alive: 0, nod: 0 }; // set by the scene

  set.prop('giant', 'Great clay horse', P.giant, .5, { y: 3.6, radius: 2.4 }, 'clay', object => {
    const { box, pipe } = own(object); box(DARK, 0, .2, 0, 6, .4, 2.6); box(WOOD, 0, .44, 0, 5.8, .1, 2.4);
    // The wooden frame that holds the clay while he works.
    for (const x of [-3.2, 3.2]) for (const z of [-1.5, 1.5]) pipe(WOOD, x, 2.4, z, .09, .11, 4.8, 6);
    for (const z of [-1.5, 1.5]) { box(WOOD, 0, 4.7, z - (z > 0 ? 0 : .02), 6.4, .1, .1); box(WOOD, -2.5, .9, z, 1.5, .1, .1); }
    const giant = addGroup(THREE, object, 'Clay horse figure', 0, .45, 0); giant.scale.setScalar(GIANT_SCALE);
    const horse = buildHorse(THREE, kit, giant, 0xc08562, 0xa86a4a, 0x8a5a40);
    const frame = addGroup(THREE, giant, 'Head frame', .86, 1.68, 0), f = own(frame);
    f.pipe(DARK, .22, .36, 0, .035, .035, .9, 5).rotation.z = -.55; f.pipe(DARK, .62, .66, 0, .03, .03, .5, 5).rotation.z = 1.1;
    return (k, t, phase) => {
      const move = Math.max(k, state.alive), made = .001 + .999 * state.made;
      frame.visible = state.made < .98;
      horse.neck.scale.setScalar(made); horse.tail.scale.setScalar(made);
      horse.neck.rotation.z = .2 * move * (k * Math.sin(phase * .5) + (1 - k) * Math.sin(t * 3));
      horse.head.rotation.y = .4 * move * Math.sin(t * 2);
      horse.tail.rotation.z = -.35 * move * Math.sin(t * 4) ** 2;
      horse.raised.rotation.z = .55 + .4 * move * Math.sin(t * 4);
    };
  });

  set.prop('steed', 'Real horse', P.steed, 2.55, { y: 1.5, radius: 1.4 }, 'neigh', object => {
    const horse = buildHorse(THREE, kit, object, 0x8a4a2a, 0x3a2418, 0x3a2a20), { ball, pipe } = own(object);
    ball(0xc8344a, 0, 1.92, 0, .5, .1, .5); pipe(0xf4e4bc, 0, 1.55, 0, .52, .52, .1, 14).rotation.z = Math.PI / 2;
    return (k, t, phase) => {
      const nod = Math.max(k, state.nod);
      horse.neck.rotation.z = -.4 * nod * (k * Math.sin(phase * .5) ** 2 + (1 - k) * Math.sin(t * 1.5) ** 2) + .03 * Math.sin(t * 1.3);
      horse.tail.rotation.z = -.25 * Math.sin(t * 2.2) ** 2 * (.3 + nod);
      horse.raised.rotation.z = .9 * k * Math.sin(phase * .45) ** 2;
    };
  });

  set.prop('ladder', 'Ladder', P.ladder, .5, { y: 1.8, radius: 1.1 }, 'wood', object => {
    const ladder = addGroup(THREE, object, 'Ladder frame'), l = own(ladder);
    for (const x of [-.45, .45]) l.pipe(WOOD, x, 2, 0, .07, .08, 4, 6); for (let y = .4; y < 3.9; y += .45) l.box(DARK, 0, y, 0, .9, .08, .08);
    const { pipe } = own(object); pipe(0x8a8a94, .9, .3, .2, .3, .22, .6, 10); pipe(0xc08562, .9, .62, .2, .28, .28, .06, 10);
    return (k, t, phase) => { ladder.rotation.set(-.12, 0, .14 * k * Math.sin(phase * .7)); };
  });

  set.prop('drawings', 'Table of drawings', P.drawings, .55, { y: 1, radius: 1.1 }, 'paper', object => {
    const { box, ball } = own(object); box(WOOD, 0, .8, 0, 1.8, .12, 1); for (const x of [-.75, .75]) for (const z of [-.35, .35]) box(DARK, x, .37, z, .1, .74, .1);
    for (const [x, z, a] of [[-.45, .05, .2], [.25, -.15, -.15]]) { box(0xf4e4bc, x, .88, z, .6, .012, .45).rotation.y = a; ball(0x8a5a38, x, .89, z, .16, .008, .08); ball(0x8a5a38, x + .15, .89, z - .08, .06, .008, .06); for (let i = 0; i < 4; i++) box(0x8a5a38, x - .1 + i * .07, .89, z + .1, .018, .008, .12); }
    const roll = addGroup(THREE, object, 'Drawing roll', .65, .96, .2), r = own(roll); r.pipe(0xf4e4bc, 0, 0, 0, .09, .09, .7, 10).rotation.x = Math.PI / 2; r.pipe(0xc8344a, 0, 0, 0, .095, .095, .08, 10).rotation.x = Math.PI / 2;
    const sheet = addGroup(THREE, object, 'Flying sheet', 0, .95, 0), s = own(sheet); s.box(0xf4e4bc, 0, 0, 0, .55, .42, .012); s.ball(0x8a5a38, 0, -.02, .012, .14, .08, .006); s.ball(0x8a5a38, .14, .08, .012, .055, .065, .006);
    return (k, t, phase) => { roll.position.x = .65 - .3 * k * Math.sin(phase * .4) ** 2; roll.rotation.z = 2 * k * Math.sin(phase * .4) ** 2; sheet.scale.setScalar(.001 + Math.min(1, 1.6 * k)); sheet.position.y = .95 + .9 * k; sheet.rotation.y = .3 * Math.sin(phase * .5) * k; };
  });

  return {
    state, targets: set.targets,
    update(dt) { set.update(dt); },
    reset() { state.made = 1; state.alive = state.nod = 0; set.reset(); },
  };
}
