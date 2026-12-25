import { addGroup } from '../../core/geometry.js';
import { createGull } from './harbour-friends.js';
import { createCaravel } from './caravel.js';
import { waveAt } from './harbour.js';
import { TAU, chance, createPropSet, shapesOf } from './props.js';

// What can be tapped at Palos. The camera turns round Christopher at 5.6 (8.2 in portrait):
// what stands inside that ring stays low. The three ships lie on the sea side.
export const PALOS_PLACES = Object.freeze({
  'santa-maria': Object.freeze([.5, -18]), pinta: Object.freeze([-13, -21]), nina: Object.freeze([13.5, -20]),
  barrels: Object.freeze([9.4, -5.6]), rope: Object.freeze([-2.6, -2.8]), anchor: Object.freeze([3.2, -2.4]),
  hens: Object.freeze([-9.6, 2.6]), chest: Object.freeze([-3, 2]), gull: Object.freeze([3, 2.2]), sun: Object.freeze([20, -66]),
});
const BULK = [['santa-maria', 6.5, 11], ['pinta', 5, 9], ['nina', 5, 9], ['barrels', 1.8, 1.9], ['rope', 1, .6], ['anchor', 1, .9], ['hens', 1.6, 1.6], ['chest', 1, .9], ['gull', 1, .9]];
export const friendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - PALOS_PLACES[id][0], z - PALOS_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.hypot(x, z) > 13 && z > -6 ? 9 : 0);

const INK = 0x2a1f22, WHITE = 0xffffff, WOOD = 0xb98250, DARK = 0x7a4e30, GOLD = 0xf0c860;

export function createPalosFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh } = kit, own = shapesOf(THREE, kit), P = PALOS_PLACES, set = createPropSet(THREE, scene, sound);
  // Set by the scene: how far the sails hang (0 furled, 1 full) and how far out the ships are.
  const state = { sails: 1, away: 0, salute: 0 };

  // Big and near enough to fill the sea, turned so that their sails and crosses are seen.
  const ship = (id, name, size, yaw, options) => set.prop(id, name, P[id], yaw, { y: 3 * size, radius: 3.2 * size }, 'horn', object => {
    const ride = addGroup(THREE, object, `${name} hull`); ride.scale.setScalar(size);
    const { sails, flutter } = createCaravel(THREE, kit, ride, options);
    return (k, t, phase) => {
      const [x, z] = P[id], go = Math.max(k, state.salute);
      object.position.z = z - 4 * state.away; ride.position.y = waveAt(x, z, t) + .1 + .3 * go * Math.sin(phase * .4) ** 2;
      ride.rotation.set(.03 * Math.sin(t * 1.1 + x) + .05 * go * Math.sin(phase * .5), 0, .022 * Math.sin(t * .8 + x));
      flutter(t + x, go);
      for (const sail of sails) sail.scale.y = .1 + .9 * state.sails;
    };
  }, { duration: 2.6 });
  ship('santa-maria', 'Santa Maria', 1.9, 1.05);
  ship('pinta', 'Pinta', 1.5, .75, { accent: 0x2f86c4, forecastle: false });
  ship('nina', 'Nina', 1.4, 2.35, { accent: 0x3f8a5a, forecastle: false });

  set.prop('barrels', 'Water barrels', P.barrels, -.4, { y: .9, radius: 1.5 }, 'barrels', object => {
    const barrels = [[-.5, 0, .2], [.5, 0, -.1], [0, 1.02, .05]].map(([x, y, z]) => { const one = addGroup(THREE, object, 'Barrel', x, y, z), b = own(one); b.pipe(WOOD, 0, .26, 0, .46, .38, .52, 12); b.pipe(WOOD, 0, .76, 0, .38, .46, .48, 12); for (const at of [.12, .9]) b.pipe(0x5a5a66, 0, at, 0, .42, .42, .07, 12); b.pipe(0x5ac4ee, 0, 1.01, 0, .32, .32, .03, 12); return { one, y }; });
    return (k, t, phase) => barrels.forEach(({ one, y }, i) => { one.position.y = y + .3 * k * Math.sin(phase * .5 + i) ** 2; one.rotation.z = .12 * k * Math.sin(phase * .7 + i); });
  });

  set.prop('rope', 'Rope coil', P.rope, 0, { y: .3, radius: .8 }, 'rope', object => {
    const coils = [0, 1, 2, 3].map(i => { const one = addGroup(THREE, object, 'Coil', 0, .08 + i * .1, 0); mesh(new THREE.TorusGeometry(.55 - i * .06, .07, 6, 20), kit.matte(i % 2 ? 0xc8a060 : 0xb89050), 0, 0, 0, 1, 1, 1, one).rotation.x = Math.PI / 2; return one; });
    return (k, t, phase) => coils.forEach((c, i) => { c.position.y = .08 + i * (.1 + .25 * k * Math.sin(phase * .4) ** 2); c.position.x = .12 * k * Math.sin(phase + i); });
  });

  set.prop('anchor', 'Anchor', P.anchor, -.5, { y: .5, radius: .9 }, 'anchor', object => {
    const anchor = addGroup(THREE, object, 'Anchor body'), a = own(anchor); a.pipe(0x4a4a56, 0, .75, 0, .09, .09, 1.3, 8); a.box(0x4a4a56, 0, 1.16, 0, .8, .1, .1); mesh(new THREE.TorusGeometry(.16, .05, 6, 14), kit.matte(0x4a4a56), 0, 1.56, 0, 1, 1, 1, anchor); mesh(new THREE.TorusGeometry(.52, .09, 6, 16, Math.PI), kit.matte(0x4a4a56), 0, .62, 0, 1, 1, 1, anchor).rotation.z = Math.PI; for (const s of [-1, 1]) a.cone(0x4a4a56, s * .52, .72, 0, .16, .3, 4);
    return (k, t, phase) => { anchor.position.y = .5 * k * Math.sin(phase * .4) ** 2; anchor.rotation.z = .25 * k * Math.sin(phase * .6); };
  });

  // Hens in a basket coop: food for the long voyage.
  set.prop('hens', 'Hens', P.hens, 1.2, { y: .7, radius: 1.3 }, 'hen', object => {
    const { box } = own(object); box(WOOD, 0, .12, 0, 1.7, .24, 1.1); for (let i = 0; i < 9; i++) box(DARK, -.8 + i * .2, .62, -.52, .05, .8, .05); box(DARK, 0, 1.04, -.52, 1.7, .08, .08);
    const hens = [[-.45, 0xfff4e0], [.3, 0xd8904a]].map(([x, tint]) => { const hen = addGroup(THREE, object, 'Hen', x, .24, .05), h = own(hen); h.ball(tint, 0, .32, 0, .32, .28, .38); h.ball(tint, 0, .64, .24, .19); h.cone(0xffb52e, 0, .62, .46, .06, .16, 5).rotation.x = Math.PI / 2; h.ball(0xd8452e, 0, .84, .24, .05, .09, .11); h.ball(tint, 0, .46, -.36, .1, .2, .14); for (const s of [-1, 1]) h.ball(INK, s * .14, .68, .36, .03); return hen; });
    return (k, t, phase) => hens.forEach((hen, i) => { hen.position.y = .24 + .6 * k * Math.sin(phase * .5 + i * 1.6) ** 2; hen.rotation.set(.12 * Math.max(0, Math.sin(t * 2.2 + i * 2)) * (1 - k), .5 * k * Math.sin(phase * .6 + i), 0); });
  });

  set.prop('chest', 'Sea chest', P.chest, .4, { y: .5, radius: .85 }, 'barrels', object => {
    const { box } = own(object); box(WOOD, 0, .28, 0, 1.1, .56, .7); for (const x of [-.4, .4]) box(0x4a4048, x, .28, 0, .09, .58, .72);
    const lid = addGroup(THREE, object, 'Chest lid', 0, .58, -.35), l = own(lid); l.box(DARK, 0, .06, .35, 1.14, .12, .74); l.box(GOLD, 0, .02, .73, .16, .16, .04);
    const bread = addGroup(THREE, object, 'Ship biscuits', 0, .4, 0), b = own(bread); for (let i = 0; i < 5; i++) b.ball(0xe0b060, -.32 + .16 * i, chance(i) * .1, .2 * chance(i + 2) - .1, .13, .06, .13);
    return (k, t, phase) => { lid.rotation.x = -1.3 * k; bread.position.y = .4 + .5 * k + .08 * k * Math.sin(phase); };
  });

  set.prop('gull', 'Seagull', P.gull, -.7, { y: .5, radius: .85 }, 'flap', object => {
    const bird = addGroup(THREE, object, 'Gull body'), wings = createGull(THREE, kit, bird);
    return (k, t, phase) => { bird.position.y = .7 * k * Math.sin(phase * .35) ** 2; bird.rotation.y = .5 * Math.sin(t * .6); for (const { wing, s } of wings) wing.rotation.z = s * (-.5 * (1 - k) + k * .8 * Math.sin(phase * 1.3)); };
  });

  // The rising sun.
  set.prop('sun', 'Sun', P.sun, 0, { y: 0, radius: 7 }, 'warm', object => {
    object.position.y = 13; object.lookAt(0, 1, 0); const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (parent, name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 30, from, sweep), flat(tint), x, y, z, 1, 1, 1, parent); one.name = name; return one; };
    const rays = addGroup(THREE, object, 'Sun rays', 0, 0, -.3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ray = mesh(new THREE.CircleGeometry(1.4, 3), flat(i % 2 ? 0xffa02e : 0xffb83c), Math.cos(a) * 6.1, Math.sin(a) * 6.1, 0, 1, .75, 1, rays); ray.name = 'Sun ray'; ray.rotation.z = a; }
    disc(object, 'Sun disc', 0xffc23f, 4.8, 0, 0, 0); disc(object, 'Sun light', 0xffd85a, 4, 0, 0, .1); for (const s of [-1, 1]) { disc(object, 'Sun eye', 0x8a4a1c, .55, s * 1.5, .7, .25); disc(object, 'Sun cheek', 0xff8a5c, .7, s * 2.6, -.6, .2); } disc(object, 'Sun smile', 0x8a4a1c, 1.2, 0, -.6, .25, Math.PI, Math.PI);
    return (k, t, phase) => { rays.rotation.z = -t * .08; rays.scale.setScalar(1 + .03 * Math.sin(t * 1.6) + .14 * k); object.scale.setScalar(1 + .06 * k * Math.sin(phase * .5) ** 2); };
  });

  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { Object.assign(state, { sails: 1, away: 0, salute: 0 }); set.reset(); } };
}
