import { addGroup } from '../../core/geometry.js';
import { createShipModel, waveAt } from './harbour.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// Who and what can be tapped in the harbour. The camera turns round Christopher at 5.6
// (8.2 in portrait): what stands inside that ring stays low.
export const HARBOUR_PLACES = Object.freeze({
  loom: Object.freeze([-9.6, 3]), wool: Object.freeze([-3, 2]), cat: Object.freeze([3.1, 2.1]), gull: Object.freeze([2.9, -2.6]),
  donkey: Object.freeze([9.6, 3.6]), barrels: Object.freeze([9.4, -5.6]), stall: Object.freeze([2.4, 11]), ship: Object.freeze([-1.5, -16]),
  rowboat: Object.freeze([7.4, -12.2]), lighthouse: Object.freeze([17, -24]), sun: Object.freeze([-26, -66]),
});
/** What the camera must clear: [place, radius, height]. */
const BULK = [['loom', 2.2, 2.6], ['wool', 1.1, .9], ['cat', 1, .9], ['gull', 1, .9], ['donkey', 2.2, 2.6], ['barrels', 1.8, 1.9], ['stall', 2.2, 2.8], ['ship', 4.5, 7.5], ['rowboat', 2, 1.2], ['lighthouse', 3.5, 14]];
export const friendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - HARBOUR_PLACES[id][0], z - HARBOUR_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.hypot(x, z) > 13 && z > -6 ? 9 : 0);

const INK = 0x2a1f22, WHITE = 0xffffff, WOOD = 0xb98250, DARK = 0x7a4e30, RED = 0xd8452e, WOOL = 0xfaf2e0;

/** A plump seagull; returns its wings. */
export function createGull(THREE, kit, parent) {
  const own = shapesOf(THREE, kit), { ball, cone, box } = own(parent);
  ball(WHITE, 0, .42, 0, .3, .28, .46); ball(WHITE, 0, .74, .3, .2, .2, .21); ball(0xd8dee8, 0, .44, -.44, .12, .06, .26);
  cone(0xffb52e, 0, .72, .56, .07, .22, 6).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { ball(INK, s * .15, .8, .42, .034, .042, .03); box(0xff9a2e, s * .12, .09, .05, .06, .2, .06); box(0xff9a2e, s * .12, .02, .11, .14, .04, .2); }
  return [-1, 1].map(s => {
    const wing = addGroup(THREE, parent, 'Gull wing', s * .26, .5, 0), w = own(wing);
    w.ball(0xaebaca, s * .34, 0, -.04, .4, .055, .22); w.ball(0x3a4050, s * .7, 0, -.1, .14, .045, .12);
    return { wing, s };
  });
}

export function createHarbourFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = HARBOUR_PLACES, set = createPropSet(THREE, scene, sound);
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const state = { salute: 0, weaving: 0 }; // set by the scene: the ship answers a wave

  // The family's loom under a striped awning; it faces +z, toward the weaver.
  set.prop('loom', 'Loom', P.loom, Math.PI / 2, { y: 1.2, radius: 1.5 }, 'loom', object => {
    const { box, pipe, ball } = own(object);
    for (const x of [-.9, .9]) for (const z of [-.5, .3]) box(DARK, x, .8, z, .12, 1.6, .12);
    for (const y of [.3, 1.55]) for (const z of [-.5, .3]) box(WOOD, 0, y, z, 1.9, .1, .1);
    const beam = addGroup(THREE, object, 'Loom beam', 0, 1, -.45); own(beam).pipe(0xd8452e, 0, 0, 0, .14, .14, 1.6, 10).rotation.z = Math.PI / 2; own(beam).box(0xffd23a, .4, .13, 0, .2, .05, .2);
    for (let i = 0; i < 17; i++) box(WOOL, -.72 + i * .09, 1.02, -.08, .022, .022, .82).rotation.x = .12;
    [0xd8452e, 0xffd23a, 0x2f8f8a].forEach((tint, i) => box(tint, 0, .95 + i * .012, .12 + i * .09, 1.52, .04, .09));
    const shuttle = addGroup(THREE, object, 'Shuttle', 0, 1.1, -.1); own(shuttle).ball(DARK, 0, 0, 0, .2, .06, .08);
    const comb = addGroup(THREE, object, 'Loom comb', 0, 1.18, -.05); own(comb).box(WOOD, 0, .12, 0, 1.66, .08, .06);
    for (const x of [-1.5, 1.5]) pipe(DARK, x, 1.35, -.9, .06, .06, 2.7, 6);
    for (let i = 0; i < 9; i++) box(i % 2 ? WOOL : RED, -1.4 + i * .35, 2.72, -.45, .35, .08, 1.5).rotation.x = .2;
    for (let i = 0; i < 9; i++) ball(i % 2 ? WOOL : RED, -1.4 + i * .35, 2.52, .28, .17, .12, .04);
    let across = 0;
    return (k, t, phase, dt) => { const go = Math.max(k, state.weaving); across += dt * (2 + 4 * go); shuttle.position.x = .66 * Math.sin(across); comb.position.z = -.05 + .1 * (.3 + .7 * go) * Math.sin(across * 2) ** 2; beam.rotation.x = across * .1; };
  });

  // Soft wool: a basket of skeins in many colours.
  set.prop('wool', 'Wool basket', P.wool, .3, { y: .45, radius: .85 }, 'wool', object => {
    const { ball, pipe } = own(object); pipe(0xc08a4c, 0, .2, 0, .66, .5, .4, 14); for (const y of [.1, .3]) pipe(0xe0ae6a, 0, y, 0, .56 + y * .25, .54 + y * .25, .06, 14);
    const balls = [[WOOL, -.28, .45, .1], [0xd8452e, .26, .44, .16], [0x2f8f8a, .05, .46, -.28], [0xffd23a, -.02, .66, .02]].map(([tint, x, y, z]) => {
      const one = addGroup(THREE, object, 'Wool ball', x, y, z), b = own(one); b.ball(tint, 0, 0, 0, .23);
      for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(.23, .014, 4, 16), matte(tint), 0, 0, 0, 1, 1, 1, one).rotation.set(i * 1.05, i * .7, 0);
      return { one, x, y, z };
    });
    ball(0x2f8f8a, .72, .05, .3, .1, .05, .1);
    return (k, t, phase) => balls.forEach(({ one, y }, i) => { one.position.y = y + .5 * k * Math.sin(phase * .5 + i * .9) ** 2; one.rotation.set(k * Math.sin(phase * .5 + i), k * 2 * Math.sin(phase * .3 + i), 0); });
  });

  // A ginger cat who waits for fish.
  set.prop('cat', 'Cat', P.cat, -.5, { y: .45, radius: .85 }, 'purr', object => {
    const cat = addGroup(THREE, object, 'Cat body'), c = own(cat), G = 0xf09a48; c.ball(G, 0, .28, -.1, .34, .3, .48); for (const z of [-.35, -.1, .15]) c.ball(0xd8742c, 0, .54, z, .24, .05, .06); c.ball(0xfff0d8, 0, .2, .24, .2, .17, .14);
    const head = addGroup(THREE, cat, 'Cat head', 0, .58, .32), h = own(head); h.ball(G, 0, 0, 0, .28, .25, .25); h.ball(0xfff0d8, 0, -.08, .19, .13, .09, .09); h.ball(0xff8a8a, 0, -.03, .28, .035, .026, .026); for (const s of [-1, 1]) { h.cone(G, s * .17, .25, 0, .1, .2, 4); h.ball(INK, s * .12, .05, .23, .034, .045, .02); }
    const tail = addGroup(THREE, cat, 'Cat tail', 0, .2, -.55); own(tail).ball(G, .16, .06, -.1, .1, .09, .3); own(tail).ball(0xfff0d8, .26, .1, -.38, .09, .08, .1);
    return (k, t, phase) => { cat.scale.y = 1 + .03 * Math.sin(t * 1.6) + .1 * k; cat.position.y = .22 * k * Math.sin(phase * .5) ** 2; head.rotation.set(0, .4 * Math.sin(t * .5) * (1 - k) + .5 * k * Math.sin(phase * .4), .08 * Math.sin(t * .8)); tail.rotation.set(0, .35 * Math.sin(t * 1.2) + .6 * k * Math.sin(phase * .7), 0); };
  });

  // A seagull on the paving.
  set.prop('gull', 'Seagull', P.gull, -.7, { y: .5, radius: .85 }, 'flap', object => {
    const bird = addGroup(THREE, object, 'Gull body'), wings = createGull(THREE, kit, bird);
    return (k, t, phase) => { bird.position.y = .7 * k * Math.sin(phase * .35) ** 2; bird.rotation.y = .5 * Math.sin(t * .6); for (const { wing, s } of wings) wing.rotation.z = s * (-.5 * (1 - k) + k * .8 * Math.sin(phase * 1.3)); };
  });

  // A donkey with bales of wool on a cart.
  set.prop('donkey', 'Donkey', P.donkey, -1.9, { y: 1.1, radius: 1.7 }, 'donkey', object => {
    const body = addGroup(THREE, object, 'Donkey body'), { ball, pipe } = own(body), GREY = 0x9a9098;
    ball(GREY, 0, 1.05, .2, .46, .46, .78); for (const [x, z] of [[-.24, .7], [.24, .7], [-.24, -.3], [.24, -.3]]) { pipe(GREY, x, .5, z, .12, .1, .85, 8); pipe(0x4a4048, x, .08, z, .12, .14, .16, 8); }
    const neck = addGroup(THREE, body, 'Donkey neck', 0, 1.25, .8), n = own(neck); n.ball(GREY, 0, .3, .14, .23, .5, .26); n.ball(GREY, 0, .72, .34, .26, .27, .38); n.ball(0xf0e4d8, 0, .62, .66, .2, .18, .18); eyes(n.ball, .2, .82, .52, .05); for (const s of [-1, 1]) { n.ball(GREY, s * .17, 1.18, .24, .08, .34, .05).rotation.z = -s * .25; n.ball(0x5a4a50, s * .07, .64, .83, .03, .035, .02); }
    const cart = own(object); cart.box(WOOD, 0, .66, -1.45, 1.3, .14, 1.4); for (const s of [-1, 1]) { cart.box(DARK, s * .66, .84, -1.45, .08, .3, 1.4); cart.pipe(DARK, s * .8, .46, -1.5, .46, .46, .12, 14).rotation.z = Math.PI / 2; cart.pipe(0xffd23a, s * .88, .46, -1.5, .12, .12, .06, 8).rotation.z = Math.PI / 2; cart.box(DARK, s * .45, .7, -.55, .08, .08, .8); }
    const bales = [[-.3, 1.02, -1.75], [.3, 1.02, -1.3], [0, 1.45, -1.55]].map(([x, y, z]) => { const bale = addGroup(THREE, object, 'Wool bale', x, y, z), b = own(bale); b.ball(WOOL, 0, 0, 0, .38, .28, .4); b.box(0x8a5a38, 0, .0, 0, .05, .57, .78); return { bale, y }; });
    return (k, t, phase) => { neck.rotation.set(.1 * Math.sin(t * .7) - .2 * k * Math.sin(phase * .6) ** 2, .2 * Math.sin(t * .4), 0); body.position.y = .1 * k * Math.sin(phase * .5) ** 2; bales.forEach(({ bale, y }, i) => { bale.position.y = y + .35 * k * Math.sin(phase * .5 + i) ** 2; }); };
  });

  // Barrels and sacks waiting for the next voyage.
  set.prop('barrels', 'Barrels', P.barrels, -.4, { y: .9, radius: 1.5 }, 'barrels', object => {
    const barrels = [[-.5, 0, .2], [.5, 0, -.1], [0, 1.02, .05]].map(([x, y, z]) => { const one = addGroup(THREE, object, 'Barrel', x, y, z), b = own(one); b.pipe(WOOD, 0, .26, 0, .46, .38, .52, 12); b.pipe(WOOD, 0, .76, 0, .38, .46, .48, 12); for (const at of [.12, .52, .9]) b.pipe(0x5a5a66, 0, at, 0, at === .52 ? .47 : .42, at === .52 ? .47 : .42, .07, 12); b.pipe(DARK, 0, 1.01, 0, .34, .34, .03, 12); return { one, y }; });
    const { ball } = own(object); ball(0xd8c096, 1.25, .36, .5, .42, .4, .38); ball(0xc8ac80, 1.25, .8, .5, .12, .1, .12);
    return (k, t, phase) => barrels.forEach(({ one, y }, i) => { one.position.y = y + .3 * k * Math.sin(phase * .5 + i) ** 2; one.rotation.z = .12 * k * Math.sin(phase * .7 + i); });
  });

  // A fish stall.
  set.prop('stall', 'Fish stall', P.stall, Math.PI, { y: 1.3, radius: 1.7 }, 'splash', object => {
    const { box, pipe, ball } = own(object); box(WOOD, 0, .5, 0, 2.6, 1, 1.1); box(0xbfe4f4, 0, 1.04, .05, 2.4, .1, .95); for (const x of [-1.25, 1.25]) pipe(DARK, x, 1.4, -.5, .06, .06, 2.8, 6); for (let i = 0; i < 8; i++) box(i % 2 ? WHITE : 0x2f86c4, -1.22 + i * .35, 2.75, 0, .35, .08, 1.5).rotation.x = .18;
    const fish = Array.from({ length: 5 }, (_, i) => { const one = addGroup(THREE, object, 'Fish', -.9 + i * .45, 1.2, .1 + .2 * (i % 2)), f = own(one), tint = [0x8ab8d8, 0xff9a5c, 0xa0c8b0][i % 3]; f.ball(tint, 0, 0, 0, .12, .11, .3); f.cone(tint, 0, 0, -.36, .14, .2, 4).rotation.x = Math.PI / 2; f.ball(INK, .09, .03, .18, .03); return one; });
    ball(0xffd23a, 1.05, 1.18, -.25, .14);
    return (k, t, phase) => fish.forEach((one, i) => { one.position.y = 1.2 + .9 * k * Math.sin(phase * .45 + i * .8) ** 2; one.rotation.set(k * .8 * Math.sin(phase * .9 + i), .2 * (i - 2), 0); });
  });

  // The big ship. The scene moves `ship.sail` when one sails in; it rides the waves.
  const sail = { x: P.ship[0] };
  set.prop('ship', 'Sailing ship', P.ship, 0, { y: 3, radius: 3.6 }, 'horn', object => {
    const ride = addGroup(THREE, object, 'Ship hull'), { flag } = createShipModel(THREE, kit, ride);
    return (k, t, phase) => { const go = Math.max(k, state.salute); object.position.x = sail.x; ride.position.y = waveAt(sail.x, P.ship[1], t) - .2 + .3 * go * Math.sin(phase * .4) ** 2; ride.rotation.set(.03 * Math.sin(t * 1.1) + .06 * go * Math.sin(phase * .5), 0, .025 * Math.sin(t * .8)); flag.rotation.y = .3 * Math.sin(t * 3) + .4 * go * Math.sin(phase); };
  }, { duration: 2.6 });

  // A rowing boat with a fisher.
  set.prop('rowboat', 'Rowing boat', P.rowboat, .5, { y: .5, radius: 1.6 }, 'splash', object => {
    const boat = addGroup(THREE, object, 'Boat'), { ball, box, pipe } = own(boat); ball(0x9a6238, 0, .1, 0, 1.3, .34, .62); box(0x3f8fd8, 0, .34, 0, 2.2, .14, 1); box(DARK, 0, .42, 0, 1.9, .05, .74);
    pipe(0x2f8f8a, -.2, .75, 0, .2, .28, .6, 8); ball(0xf0c3a0, -.2, 1.22, 0, .2); ball(0xffd23a, -.2, 1.38, 0, .3, .08, .3); eyes(ball, .07, 1.24, .19, .025);
    const oars = [-1, 1].map(s => { const oar = addGroup(THREE, boat, 'Oar', 0, .6, s * .45), o = own(oar); o.pipe(WOOD, 0, -.1, s * .5, .04, .04, 1.3, 5).rotation.x = s * 1.35; o.ball(WOOD, 0, -.24, s * 1.15, .16, .03, .24); return { oar, s }; });
    return (k, t, phase) => { boat.position.y = waveAt(...P.rowboat, t) - .05; boat.rotation.set(.05 * Math.sin(t * 1.4), .5 * k * Math.sin(phase * .3), .04 * Math.sin(t * 1.1)); for (const { oar, s } of oars) oar.rotation.y = s * (.2 * Math.sin(t * 1.2) + .7 * k * Math.sin(phase * .7)); };
  });

  // The old lighthouse of Genoa on its rock, and its lamp.
  set.prop('lighthouse', 'Lighthouse', P.lighthouse, 0, { y: 7, radius: 4 }, 'lamp', object => {
    const { ball, box, pipe, cone } = own(object); ball(0x8a8078, 0, -.4, 0, 3.4, 1.4, 3); ball(0x9a9088, 1.8, -.3, 1.2, 1.6, 1, 1.4);
    box(0xf0dcb8, 0, 4, 0, 2.6, 7, 2.6); box(0xc4533a, 0, 7.6, 0, 3, .35, 3); box(0xf6e6c8, 0, 9.4, 0, 1.8, 3.2, 1.8); box(0xc4533a, 0, 11.1, 0, 2.2, .3, 2.2); for (const y of [2.5, 5, 9.4]) box(0x3f5a78, 0, y, y > 7 ? .92 : 1.32, .4, .8, .05);
    pipe(0x5a5a66, 0, 11.7, 0, .6, .6, .9, 8); cone(0xc4533a, 0, 12.6, 0, .9, .9, 8);
    const lamp = addGroup(THREE, object, 'Lamp', 0, 11.7, 0); mesh(new THREE.IcosahedronGeometry(.62, 1), new THREE.MeshBasicMaterial({ color: 0xffe68a }), 0, 0, 0, 1, 1, 1, lamp);
    const rays = addGroup(THREE, object, 'Lamp rays', 0, 11.7, 0); for (const s of [-1, 1]) own(rays).box(0xffe68a, s * 1.7, 0, 0, 1.8, .14, .14);
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.5 + 2 * k); lamp.scale.setScalar(1 + .5 * k); rays.rotation.y = turn; rays.scale.setScalar(.001 + k); };
  });

  // The Sun, with a friendly face, always looking at the middle.
  set.prop('sun', 'Sun', P.sun, 0, { y: 0, radius: 7 }, 'warm', object => {
    object.position.y = 24; object.lookAt(0, 1, 0); const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (parent, name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 30, from, sweep), flat(tint), x, y, z, 1, 1, 1, parent); one.name = name; return one; };
    const rays = addGroup(THREE, object, 'Sun rays', 0, 0, -.3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ray = mesh(new THREE.CircleGeometry(1.4, 3), flat(i % 2 ? 0xffb52e : 0xffc93c), Math.cos(a) * 6.1, Math.sin(a) * 6.1, 0, 1, .75, 1, rays); ray.name = 'Sun ray'; ray.rotation.z = a; }
    disc(object, 'Sun disc', 0xffd23f, 4.8, 0, 0, 0); disc(object, 'Sun light', 0xffe06a, 4, 0, 0, .1); for (const s of [-1, 1]) { disc(object, 'Sun eye', 0x8a4a1c, .55, s * 1.5, .7, .25); disc(object, 'Sun cheek', 0xff9a5c, .7, s * 2.6, -.6, .2); } disc(object, 'Sun smile', 0x8a4a1c, 1.2, 0, -.6, .25, Math.PI, Math.PI);
    return (k, t, phase) => { rays.rotation.z = -t * .08; rays.scale.setScalar(1 + .03 * Math.sin(t * 1.6) + .14 * k); object.scale.setScalar(1 + .06 * k * Math.sin(phase * .5) ** 2); };
  });

  // Gulls that wheel over the water by themselves.
  const flock = addGroup(THREE, scene, 'Gull flock', 0, 8, -14), flyers = Array.from({ length: 5 }, (_, i) => { const one = addGroup(THREE, flock, 'Flying gull', Math.sin(i / 5 * TAU) * (5 + i), chance(i) * 2, Math.cos(i / 5 * TAU) * (5 + i), i / 5 * TAU + Math.PI / 2); one.scale.setScalar(.7); return createGull(THREE, kit, one); });
  let time = 0;
  const fly = dt => { time += dt; flock.rotation.y = time * .18; flyers.forEach((wings, i) => { for (const { wing, s } of wings) wing.rotation.z = s * .45 * Math.sin(time * 5 + i); }); };

  return {
    state, sail, targets: set.targets,
    update(dt) { set.update(dt); fly(dt); },
    reset() { Object.assign(state, { salute: 0, weaving: 0 }); sail.x = P.ship[0]; time = 0; set.reset(); fly(0); },
  };
}
