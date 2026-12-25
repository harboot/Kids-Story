import { addGroup } from '../../core/geometry.js';
import { createGull } from './harbour-friends.js';
import { DECK, MASTS } from './deck.js';
import { TAU, chance, createPropSet, shapesOf } from './props.js';

// What can be tapped on the deck. Inside the camera's ring everything stays low.
export const DECK_PLACES = Object.freeze({
  seaweed: Object.freeze([3, 2]), birds: Object.freeze([8, -16]), moon: Object.freeze([26, -60]), lantern: Object.freeze([-2.6, -2.8]),
  barrels: Object.freeze([8.6, -8.4]), wheel: Object.freeze([2.6, 7.6]), hourglass: Object.freeze([-2.8, 3.2]), log: Object.freeze([3, -2.6]), dolphin: Object.freeze([-14, -8]),
});
const BULK = [['barrels', 1.6, 1.9], ['seaweed', .9, .7], ['lantern', .8, 1.5], ['wheel', 1, 1.6], ['hourglass', .7, 1.3], ['log', .9, 1.2]];
export const friendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - DECK_PLACES[id][0], z - DECK_PLACES[id][1]) < r ? Math.max(top, height) : top),
  Math.max(Math.hypot(x - MASTS.lookout[0], z - MASTS.lookout[1]) < 1.6 || Math.hypot(x - MASTS.main[0], z - MASTS.main[1]) < 1 || (Math.abs(z - MASTS.main[1]) < 1.6 && Math.abs(x - MASTS.main[0]) < 4) ? 9 : 0,
    Math.abs(x) < DECK.half && z > DECK.back && z < DECK.front ? 0 : -1),
  // the castle aft and the one over the bow
  Math.abs(x) < 6.4 && z >= DECK.front ? (z < DECK.front + 3.8 ? 3.1 : -1) : -1, Math.abs(x) < 5 && z <= DECK.back && z > DECK.back - 3.4 ? 2.3 : -1);

const INK = 0x2a1f22, WOOD = 0xb98250, DARK = 0x7a4e30, GOLD = 0xf0c860;

export function createDeckFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = DECK_PLACES, set = createPropSet(THREE, scene, sound);
  // Set by the scene: how much of the flock has come by (0…1).
  const state = { flock: 0 };

  set.prop('seaweed', 'Seaweed tub', P.seaweed, -.4, { y: .45, radius: .8 }, 'water', object => {
    const { pipe } = own(object); pipe(WOOD, 0, .22, 0, .55, .45, .44, 12); pipe(0x3f8fd8, 0, .45, 0, .48, .48, .03, 12);
    const weeds = Array.from({ length: 7 }, (_, i) => { const weed = addGroup(THREE, object, 'Weed', Math.sin(i * 2.4) * .3, .45, Math.cos(i * 2.4) * .3), w = own(weed); w.ball(i % 2 ? 0x8aa838 : 0xa8b040, 0, .1, 0, .07, .2, .05); w.ball(0xc8b850, .06, .22, 0, .05); return weed; });
    const crab = addGroup(THREE, object, 'Crab', 0, .52, .1), c = own(crab); c.ball(0xe8503a, 0, 0, 0, .17, .09, .13); for (const s of [-1, 1]) { c.ball(0xe8503a, s * .2, .06, .1, .07); c.ball(INK, s * .06, .12, .09, .028); for (let i = 0; i < 2; i++) c.box(0xc4402a, s * .19, -.02, -.02 - i * .08, .12, .03, .03); }
    return (k, t, phase) => { crab.position.set(.2 * k * Math.sin(phase * .5), .52 + .5 * k * Math.sin(phase * .4) ** 2, .1); crab.rotation.y = .5 * Math.sin(t * .8); weeds.forEach((weed, i) => { weed.rotation.z = .15 * Math.sin(t * 1.4 + i) + .4 * k * Math.sin(phase + i); }); };
  });

  // A flock of land birds: they pass far off, and come back when tapped.
  set.prop('birds', 'Flock of birds', P.birds, 0, { y: 6, radius: 2.6 }, 'birds', object => {
    const flock = addGroup(THREE, object, 'Flock', 0, 6, 0), flyers = [[0, 0, 0], [-1.3, .3, -.8], [1.3, .2, -.7], [-2.5, .7, -1.5], [2.6, .5, -1.6]].map(([x, y, z]) => { const one = addGroup(THREE, flock, 'Flying bird', x, y, z); one.scale.setScalar(.8); return { one, y, wings: createGull(THREE, kit, one) }; });
    return (k, t, phase) => {
      flock.position.set(-14 * (1 - state.flock) + 1.5 * k * Math.sin(phase * .2), 6 + 1.2 * k * Math.sin(phase * .3) ** 2, 0);
      flyers.forEach(({ one, y, wings }, i) => { one.position.y = y + .12 * Math.sin(t * 3 + i); for (const { wing, s } of wings) wing.rotation.z = s * (.45 + .25 * k) * Math.sin(t * 5 + i); });
    };
  });

  set.prop('moon', 'Moon', P.moon, 0, { y: 0, radius: 6 }, 'stars', object => {
    object.position.y = 20; object.lookAt(0, 1, 0); const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 30, from, sweep), flat(tint), x, y, z, 1, 1, 1, object); one.name = name; return one; };
    disc('Moon disc', 0xfff2c0, 3.6, 0, 0, 0); for (const s of [-1, 1]) { disc('Moon eye', 0x6a5a3a, .4, s * 1.1, .5, .2); disc('Moon cheek', 0xffc8a0, .5, s * 2, -.5, .2); } disc('Moon smile', 0x6a5a3a, .9, 0, -.5, .2, Math.PI, Math.PI);
    return (k, t, phase) => { object.scale.setScalar(1 + .12 * k * Math.sin(phase * .5) ** 2 + .015 * Math.sin(t)); };
  });

  set.prop('lantern', 'Ship lantern', P.lantern, 0, { y: 1.2, radius: .8 }, 'lamp', object => {
    const { box, pipe, cone } = own(object); pipe(DARK, 0, .5, 0, .08, .12, 1, 8); box(DARK, 0, 1.02, 0, .5, .08, .5); for (const x of [-.2, .2]) for (const z of [-.2, .2]) box(INK, x, 1.3, z, .05, .5, .05); cone(0xd8452e, 0, 1.7, 0, .4, .3, 4);
    const flame = addGroup(THREE, object, 'Flame', 0, 1.26, 0); mesh(new THREE.IcosahedronGeometry(.16, 1), new THREE.MeshBasicMaterial({ color: 0xffd060 }), 0, 0, 0, 1, 1.3, 1, flame);
    return (k, t, phase) => { flame.scale.setScalar(1 + .1 * Math.sin(t * 9) + .7 * k + .2 * k * Math.sin(phase)); };
  });

  set.prop('barrels', 'Water barrels', P.barrels, -.4, { y: .9, radius: 1.4 }, 'barrels', object => {
    const barrels = [[-.5, 0, .2], [.5, 0, -.1], [0, 1.02, .05]].map(([x, y, z]) => { const one = addGroup(THREE, object, 'Barrel', x, y, z), b = own(one); b.pipe(WOOD, 0, .26, 0, .46, .38, .52, 12); b.pipe(WOOD, 0, .76, 0, .38, .46, .48, 12); for (const at of [.12, .9]) b.pipe(0x5a5a66, 0, at, 0, .42, .42, .07, 12); b.pipe(DARK, 0, 1.01, 0, .32, .32, .03, 12); return { one, y }; });
    return (k, t, phase) => barrels.forEach(({ one, y }, i) => { one.position.y = y + .3 * k * Math.sin(phase * .5 + i) ** 2; one.rotation.z = .12 * k * Math.sin(phase * .7 + i); });
  });

  set.prop('wheel', 'Tiller', P.wheel, 0, { y: .9, radius: .9 }, 'rope', object => {
    // Ships of 1492 were steered with a long tiller, not a wheel.
    own(object).box(DARK, 0, .35, .35, .5, .7, .5);
    const arm = addGroup(THREE, object, 'Tiller arm', 0, .8, .35), a = own(arm); a.box(WOOD, 0, 0, -.6, .16, .16, 1.4); a.ball(GOLD, 0, 0, -1.34, .11);
    return (k, t, phase) => { arm.rotation.y = .08 * Math.sin(t * .7) + .6 * k * Math.sin(phase * .5); };
  });

  set.prop('hourglass', 'Ship sand glass', P.hourglass, 0, { y: 1, radius: .75 }, 'clink', object => {
    const { pipe } = own(object); pipe(DARK, 0, .35, 0, .28, .34, .7, 10);
    const glass = addGroup(THREE, object, 'Glass', 0, 1.02, 0), g = own(glass);
    for (const y of [-.3, .3]) g.pipe(WOOD, 0, y, 0, .22, .22, .06, 10); g.pipe(0xbfe8f0, 0, .14, 0, .15, .03, .24, 10); g.pipe(0xbfe8f0, 0, -.14, 0, .03, .15, .24, 10); g.pipe(0xe0a050, 0, -.21, 0, .05, .13, .1, 10);
    return (k, t, phase) => { glass.position.y = 1.02 + .4 * k; glass.rotation.z = .5 * k * Math.sin(phase * .5); };
  });

  set.prop('log', 'Log book', P.log, -.6, { y: 1.05, radius: .85 }, 'quill', object => {
    const { box, pipe } = own(object); pipe(DARK, 0, .45, 0, .1, .14, .9, 8); box(WOOD, 0, .93, 0, 1, .08, .72);
    const book = addGroup(THREE, object, 'Book', 0, 1, 0), b = own(book); b.box(0x8a2a22, 0, 0, 0, .82, .05, .58); b.box(0xfff4dc, -.2, .04, 0, .38, .04, .52);
    const page = addGroup(THREE, book, 'Page', 0, .07, 0), p = own(page); p.box(0xfff4dc, .2, 0, 0, .38, .015, .52); for (let i = 0; i < 4; i++) p.box(0x5a4a40, .2, .012, -.15 + i * .1, .28, .006, .025);
    const quill = addGroup(THREE, object, 'Quill', .36, 1.1, .18), q = own(quill); q.ball(0xffffff, 0, .22, 0, .05, .26, .02); q.pipe(INK, 0, -.02, 0, .012, .012, .14, 5);
    return (k, t, phase) => { page.rotation.z = 1.4 * k * Math.sin(phase * .18) ** 2; quill.position.set(.36 - .2 * k + .1 * k * Math.sin(phase), 1.1 + .1 * k, .18); quill.rotation.z = -.4 + .2 * k * Math.sin(phase * 1.3); };
  });

  // A dolphin that leaps beside the ship.
  set.prop('dolphin', 'Dolphin', P.dolphin, .2, { y: 1, radius: 2 }, 'splash', object => {
    const body = addGroup(THREE, object, 'Dolphin body', 0, DECK.sea, 0), { ball, cone } = own(body), BLUE = 0x6f9fc4; body.scale.setScalar(1.6);
    ball(BLUE, 0, 0, 0, .3, .32, .8); ball(0xe8f0f6, 0, -.12, .1, .24, .2, .6); ball(BLUE, 0, -.02, .82, .1, .08, .24); cone(BLUE, 0, .38, -.1, .14, .38, 4); for (const s of [-1, 1]) { ball(INK, s * .2, .08, .56, .035); ball(BLUE, s * .2, -.02, -.82, .24, .05, .14); }
    return (k, t, phase) => { const leap = Math.max(k * Math.sin(phase * .3) ** 2, .35 * Math.max(0, Math.sin(t * .9)) ** 6); body.position.y = DECK.sea - .5 + 3 * leap; body.rotation.x = -.6 * leap * Math.cos(phase * .3 + t); };
  }, { duration: 2.6 });

  // The wake: little foam that slides past, so the ship is seen to sail.
  const foam = addGroup(THREE, scene, 'Foam'), flecks = Array.from({ length: 16 }, (_, i) => { const one = addGroup(THREE, foam, 'Fleck', (i % 2 ? 1 : -1) * (DECK.half + .8 + 3 * chance(i)), DECK.sea + .14, 0); own(one).ball(0xeaf6ff, 0, 0, 0, .14, .06, .7); return one; });
  let time = 0;
  const slide = dt => { time += dt; flecks.forEach((one, i) => { const z = DECK.back - 4 + (chance(i + 40) * 30 + time * 2.2) % 30; one.position.z = z; one.scale.setScalar(Math.max(.01, Math.min(1, (z - DECK.back + 4) / 3, (DECK.back + 26 - z) / 3))); }); };
  slide(0);

  return { state, targets: set.targets, update(dt) { set.update(dt); slide(dt); }, reset() { state.flock = 0; time = 0; set.reset(); slide(0); } };
}
