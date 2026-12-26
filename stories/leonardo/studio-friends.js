import { addGroup } from '../../core/geometry.js';
import { ROOM, WINDOW } from './studio.js';
import { TAU, createPropSet, shapesOf } from './props.js';

// What can be tapped in Leonardo's room. Only low things stand near the middle.
export const STUDIO_PLACES = Object.freeze({
  table: Object.freeze([3.9, -2.2]), jar: Object.freeze([-2.6, 1.6]), bat: Object.freeze([2.6, -4.8]), candle: Object.freeze([-4.2, -3.6]),
  chest: Object.freeze([5.8, 1]), cat: Object.freeze([-5.4, 1.2]), curtain: Object.freeze([WINDOW.x, ROOM.back + .45]),
});
/** What the camera must clear: [place, radius, height]. */
const BULK = [['table', 1.9, 2], ['jar', 1, 1.1], ['bat', 1.2, 6], ['candle', 1, 2.4], ['chest', 1.6, 1.6], ['cat', 1.1, 1.1], ['curtain', 2, 5]];
export const studioFriendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - STUDIO_PLACES[id][0], z - STUDIO_PLACES[id][1]) < r ? Math.max(top, height) : top), 0);

const INK = 0x2a1f22, WOOD = 0xb98250, DARK = 0x6a4428;

export function createStudioFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = STUDIO_PLACES, set = createPropSet(THREE, scene, sound);
  const state = { curtain: 0 }; // set by the scene: 1 opens the curtain
  const loose = (parent, name, x, y, z) => addGroup(THREE, parent, name, x, y, z);

  set.prop('table', 'Painting table', P.table, -.4, { y: 1.3, radius: 1.3 }, 'jars', object => {
    const { box, pipe, ball } = own(object);
    box(WOOD, 0, .95, 0, 2.2, .12, 1.1); for (const x of [-.95, .95]) for (const z of [-.42, .42]) box(DARK, x, .46, z, .12, .9, .12);
    const pots = [0xd8452e, 0xffc23a, 0x3f8fd8, 0x5aba4a].map((tint, i) => { const pot = loose(object, 'Colour pot', -.75 + i * .42, 1.02, .12), p = own(pot); p.pipe(0xc4673f, 0, .15, 0, .16, .12, .3, 9); p.ball(tint, 0, .31, 0, .14, .06, .14); return pot; });
    pipe(0xc4673f, .9, 1.2, -.2, .14, .11, .4, 9); for (let i = 0; i < 4; i++) { const brush = pipe(DARK, .9 + (i - 1.5) * .07, 1.6, -.2, .018, .018, .6, 5); brush.rotation.z = -(i - 1.5) * .18; } ball(0xf4ead2, -.2, 1.05, -.3, .35, .03, .25);
    return (k, t, phase) => pots.forEach((pot, i) => { pot.position.y = 1.02 + .55 * k * Math.sin(phase * .5 + i) ** 2; pot.rotation.z = .3 * k * Math.sin(phase * .6 + i); });
  });

  // The jar of grasshoppers he studies; they hop out and back.
  set.prop('jar', 'Grasshopper jar', P.jar, .3, { y: .6, radius: .9 }, 'cricket', object => {
    const { pipe, ball } = own(object);
    pipe(0xa8d8d0, 0, .1, 0, .42, .4, .2, 12); pipe(0x8ac0b8, 0, .45, 0, .04, .04, .5, 5); ball(0x6a9a4a, 0, .72, 0, .2, .08, .2); pipe(DARK, 0, .02, 0, .5, .52, .06, 12);
    const hoppers = Array.from({ length: 4 }, (_, i) => { const one = loose(object, 'Grasshopper', 0, 0, 0), g = own(one); g.ball(0x7ac83a, 0, .1, 0, .08, .08, .19); g.ball(0x5aa82a, 0, .16, .18, .08); for (const s of [-1, 1]) { g.ball(INK, s * .05, .2, .23, .025); g.box(0x5aa82a, s * .11, .13, -.08, .025, .26, .025).rotation.z = s * .5; } return one; });
    return (k, t, phase) => hoppers.forEach((one, i) => {
      const a = i / 4 * TAU + .4, hop = Math.max(0, Math.sin(t * 1.7 + i * 1.9) - .7) * 1.4 + 1.1 * k * Math.sin(phase * .45 + i) ** 2, r = .48 + .35 * k;
      one.position.set(Math.sin(a) * r, hop, Math.cos(a) * r); one.rotation.y = a + .7 * Math.sin(t * .6 + i);
    });
  });

  set.prop('bat', 'Sleepy bat', P.bat, 0, { y: 0, radius: .9 }, 'bat', object => {
    object.position.y = 5.2;
    const bat = loose(object, 'Bat body', 0, 0, 0), b = own(bat);
    b.ball(0x6a4a7a, 0, 0, 0, .25, .32, .2); b.ball(0x7a5a8a, 0, .32, .04, .22); for (const s of [-1, 1]) { b.cone(0x6a4a7a, s * .13, .54, .02, .08, .22, 4); b.ball(0xffffff, s * .09, .35, .22, .07); b.ball(INK, s * .09, .35, .28, .035); }
    const wings = [-1, 1].map(s => { const wing = loose(bat, 'Bat wing', s * .2, .06, 0), w = own(wing); w.ball(0x4a3260, s * .34, 0, 0, .4, .25, .04); for (let i = 0; i < 3; i++) w.cone(0x4a3260, s * (.16 + i * .22), -.24, 0, .08, .2, 4).rotation.x = Math.PI; return { wing, s }; });
    return (k, t, phase) => { bat.position.set(-1.4 * k * Math.sin(phase * .22), .35 * k * Math.sin(phase * .5) + .04 * Math.sin(t * 2), 1.2 * k); bat.rotation.z = .12 * Math.sin(t * .9) * (1 - k); for (const { wing, s } of wings) wing.rotation.z = s * (-1 * (1 - k) + .6 * k * Math.sin(phase * 1.4)); };
  });

  set.prop('candle', 'Candle stand', P.candle, 0, { y: 2, radius: .8 }, 'flame', object => {
    const { pipe } = own(object); pipe(0x4a4048, 0, .08, 0, .34, .4, .16, 10); pipe(0x4a4048, 0, .95, 0, .05, .05, 1.7, 6); pipe(0x4a4048, 0, 1.78, 0, .28, .18, .1, 10); pipe(0xfaf0dc, 0, 2, 0, .09, .09, .38, 8);
    const flame = loose(object, 'Candle flame', 0, 2.33, 0);
    mesh(new THREE.IcosahedronGeometry(.1, 1), new THREE.MeshBasicMaterial({ color: 0xffc84a }), 0, 0, 0, 1, 1.7, 1, flame);
    return (k, t) => { const f = 1 + .12 * Math.sin(t * 11) + .08 * Math.sin(t * 17); flame.scale.set(1 + k, f + 1.6 * k, 1 + k); };
  });

  set.prop('chest', 'Treasure chest', P.chest, -.9, { y: .7, radius: 1.2 }, 'creak', object => {
    const { box, ball } = own(object); box(0x8a5a34, 0, .4, 0, 1.6, .8, .9); for (const x of [-.6, 0, .6]) box(0xf0c860, x, .4, .46, .1, .8, .03);
    const lid = loose(object, 'Chest lid', 0, .82, -.45), l = own(lid); l.box(0x9a6a40, 0, .1, .45, 1.66, .2, .96); l.ball(0xf0c860, 0, .08, .95, .1);
    const finds = [[0xfff0dc, -.4], [0x5ab4e0, 0], [0xff8a5a, .4]].map(([tint, x]) => { const one = loose(object, 'Find', x, .6, 0); own(one).ball(tint, 0, 0, 0, .18, .14, .16); return one; });
    ball(0xf0c860, 0, .7, .47, .09);
    return (k, t, phase) => { lid.rotation.x = -1.3 * k; finds.forEach((one, i) => { one.position.y = .6 + k * (.6 + .25 * Math.sin(phase * .6 + i * 2)); one.rotation.y = k * Math.sin(phase * .4 + i); }); };
  });

  set.prop('cat', 'Cat', P.cat, 1.2, { y: .45, radius: .9 }, 'creak', object => {
    const cat = loose(object, 'Cat body', 0, 0, 0), c = own(cat), G = 0x8a8a98; c.ball(G, 0, .28, -.1, .34, .3, .48); c.ball(0xf4ead2, 0, .2, .24, .2, .17, .14);
    const head = loose(cat, 'Cat head', 0, .6, .32), h = own(head); h.ball(G, 0, 0, 0, .28, .25, .25); h.ball(0xff8a8a, 0, -.03, .26, .035, .026, .026); for (const s of [-1, 1]) { h.cone(G, s * .17, .25, 0, .1, .2, 4); h.ball(0xffd23a, s * .11, .05, .22, .06, .065, .03); h.ball(INK, s * .11, .05, .25, .018, .05, .015); }
    const tail = loose(cat, 'Cat tail', 0, .2, -.55); own(tail).ball(G, .16, .06, -.12, .1, .09, .32);
    return (k, t, phase) => { cat.position.y = .3 * k * Math.sin(phase * .5) ** 2; head.rotation.set(0, .4 * Math.sin(t * .5) * (1 - k), .1 * k * Math.sin(phase * .5)); tail.rotation.y = .35 * Math.sin(t * 1.2) + .6 * k * Math.sin(phase * .7); };
  });

  // The curtain over the window: two red halves that slide apart.
  set.prop('curtain', 'Curtain', P.curtain, 0, { y: 3.6, radius: 1.5 }, 'curtain', object => {
    own(object).pipe(0x4a4048, 0, WINDOW.y + WINDOW.h / 2 + .32, 0, .05, .05, WINDOW.w + 1.4, 6).rotation.z = Math.PI / 2;
    const halves = [-1, 1].map(s => { const half = loose(object, 'Curtain half', s * (WINDOW.w / 2 + .15), WINDOW.y, 0), h = own(half); for (let i = 0; i < 5; i++) h.pipe(i % 2 ? 0xa8343c : 0xc0444a, -s * (.14 + i * .28), 0, 0, .16, .18, WINDOW.h + .55, 7); return { half, s }; });
    return (k, t, phase) => { const open = Math.max(state.curtain, k); for (const { half, s } of halves) { half.scale.x = 1 - .65 * open; half.rotation.z = s * .012 * Math.sin(t * 1.3) + .05 * s * k * Math.sin(phase * .7); } };
  });

  return {
    state, targets: set.targets,
    update(dt) { set.update(dt); },
    reset() { state.curtain = 0; set.reset(); },
  };
}
