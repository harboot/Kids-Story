import { addGroup } from '../../core/geometry.js';
import { createGull } from './harbour-friends.js';
import { createShipModel, waveAt } from './harbour.js';
import { WATER_Y, sandAt } from './shore.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// Who and what can be tapped on the beach. The camera turns round Christopher at 5.6
// (8.2 in portrait): what stands inside that ring stays low.
export const SHORE_PLACES = Object.freeze({
  crab: Object.freeze([3, 1.8]), shell: Object.freeze([-3, 1.6]), barrel: Object.freeze([-8.4, -6.8]), turtle: Object.freeze([9.6, 2.4]),
  dolphin: Object.freeze([-6, -13]), surf: Object.freeze([3.5, -9.6]), boat: Object.freeze([10, -2.6]), gull: Object.freeze([-9.2, 3.8]),
  wreck: Object.freeze([9, -27]), sun: Object.freeze([-26, -66]),
});
/** What the camera must clear: [place, radius, height]. */
const BULK = [['crab', 1, .7], ['shell', 1, .9], ['barrel', 1.4, 1], ['turtle', 1.5, 1], ['dolphin', 3, 2.6], ['surf', 2.5, 1.6], ['boat', 2.6, 2.4], ['gull', 1.1, 2], ['wreck', 4, 6]];
export const friendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - SHORE_PLACES[id][0], z - SHORE_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.hypot(x, z) > 14 && z > -4 ? 7 : Math.max(sandAt(x, z), WATER_Y));

const INK = 0x2a1f22, WHITE = 0xffffff, WOOD = 0xb98250, DARK = 0x7a4e30;

/** A dolphin, nose to +z. Returns its tail. */
function createDolphin(THREE, kit, parent) {
  const own = shapesOf(THREE, kit), { ball, cone } = own(parent), BLUE = 0x6a8aa8;
  ball(BLUE, 0, 0, 0, .42, .46, 1.05); ball(0xe4eef4, 0, -.16, .08, .34, .32, .9); ball(BLUE, 0, -.02, 1.05, .14, .12, .42); cone(BLUE, 0, .55, -.1, .22, .55, 4).rotation.x = -.6;
  for (const s of [-1, 1]) { ball(INK, s * .34, .1, .64, .05, .06, .05); ball(BLUE, s * .46, -.2, .22, .3, .05, .14).rotation.z = -s * .5; }
  const tail = addGroup(THREE, parent, 'Dolphin tail', 0, 0, -.95), t = own(tail); t.ball(BLUE, 0, 0, -.22, .16, .18, .36); for (const s of [-1, 1]) t.ball(BLUE, s * .24, 0, -.58, .28, .05, .15).rotation.y = s * .5;
  return tail;
}

export function createShoreFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = SHORE_PLACES, set = createPropSet(THREE, scene, sound);
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  // Set by the scene: where the dolphin swims along (null = at its own spot), how far the wreck has sunk.
  const state = { escort: null, sunk: 1, leap: 0 };

  set.prop('crab', 'Crab', P.crab, -.4, { y: .35, radius: .85 }, 'crab', object => {
    const body = addGroup(THREE, object, 'Crab body'), { ball } = own(body), RED = 0xe8603a;
    ball(RED, 0, .32, 0, .46, .22, .34); for (const s of [-1, 1]) { ball(RED, s * .12, .58, .22, .04, .14, .04); ball(WHITE, s * .12, .72, .23, .09); ball(INK, s * .12, .73, .31, .04); }
    const claws = [-1, 1].map(s => { const claw = addGroup(THREE, body, 'Crab claw', s * .42, .34, .2), c = own(claw); c.ball(RED, s * .2, .1, .08, .2, .15, .12); c.ball(0xf88a5a, s * .28, .28, .08, .07, .14, .06); c.ball(0xf88a5a, s * .12, .26, .08, .06, .11, .05); return { claw, s }; });
    const legs = [-1, 1].flatMap(s => [0, 1, 2].map(i => { const leg = addGroup(THREE, body, 'Crab leg', s * .4, .28, .1 - i * .2); own(leg).ball(RED, s * .22, -.08, 0, .26, .045, .045).rotation.z = -s * .5; return { leg, s, i }; }));
    return (k, t, phase) => { body.position.x = .5 * k * Math.sin(phase * .45); body.position.y = .06 * k * Math.sin(phase) ** 2; for (const { claw, s } of claws) claw.rotation.z = s * (.15 * Math.sin(t * 2 + s) + .9 * k * Math.abs(Math.sin(phase * .7))); for (const { leg, s, i } of legs) leg.rotation.z = s * .25 * k * Math.sin(phase * 1.4 + i * 2); };
  });

  // A big spiral shell that sings of the sea.
  set.prop('shell', 'Sea shell', P.shell, .5, { y: .4, radius: .85 }, 'shell', object => {
    const shell = addGroup(THREE, object, 'Shell body'), { ball, cone } = own(shell);
    [[0, .34, 0, .42], [.34, .3, -.1, .32], [.6, .26, -.2, .23], [.8, .22, -.3, .15]].forEach(([x, y, z, r], i) => ball(i % 2 ? 0xf8b8a0 : 0xfdd8c0, x - .25, y, z, r, r * .82, r)); cone(0xf8b8a0, .72, .21, -.33, .1, .3, 7).rotation.z = -1.45; ball(0xe87a7a, -.55, .28, .14, .18, .22, .2);
    const notes = createInstances(THREE, object, 'Shell notes', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x7ad0f0), 6);
    return (k, t, phase) => { shell.rotation.z = .14 * k * Math.sin(phase * .7); shell.position.y = .35 * k * Math.sin(phase * .4) ** 2; for (let i = 0; i < 6; i++) { const u = (t * .5 + i / 6) % 1; notes.put(i, [-.5 + .5 * Math.sin(u * 6 + i), .5 + 1.5 * u, .3], .0001 + .1 * k * Math.sin(Math.PI * u)); } };
  });

  // A barrel from the ship, washed up.
  set.prop('barrel', 'Barrel', P.barrel, .7, { y: .5, radius: 1.1 }, 'barrels', object => {
    const barrel = addGroup(THREE, object, 'Washed barrel', 0, .48, 0), roll = addGroup(THREE, barrel, 'Barrel roll'), b = own(roll);
    for (const [x, top, bottom] of [[-.3, .46, .36], [.3, .36, .46]]) b.pipe(WOOD, x, 0, 0, top, bottom, .6, 12).rotation.z = Math.PI / 2;
    for (const [x, r] of [[-.55, .39], [0, .48], [.55, .39]]) b.pipe(0x5a5a66, x, 0, 0, r, r, .08, 12).rotation.z = Math.PI / 2;
    b.box(DARK, 0, .47, 0, 1, .03, .12);
    return (k, t, phase) => { barrel.position.set(0, .48 + .2 * k * Math.sin(phase * .5) ** 2, .7 * k * Math.sin(phase * .4)); roll.rotation.x = 1.5 * k * Math.sin(phase * .4); };
  });

  set.prop('turtle', 'Sea turtle', P.turtle, -1.9, { y: .5, radius: 1.15 }, 'splash', object => {
    const body = addGroup(THREE, object, 'Turtle body'), { ball } = own(body), GREEN = 0x5a9a5a;
    ball(0x3f7a48, 0, .42, 0, .62, .34, .74); ball(0x6aac60, 0, .66, 0, .34, .12, .42); ball(0xe8d8a0, 0, .26, 0, .56, .16, .68);
    const head = addGroup(THREE, body, 'Turtle head', 0, .4, .74), h = own(head); h.ball(GREEN, 0, .08, .2, .24, .22, .28); eyes(h.ball, .12, .16, .42, .045);
    const flippers = [[-.55, .42], [.55, .42], [-.45, -.5], [.45, -.5]].map(([x, z]) => { const f = addGroup(THREE, body, 'Turtle flipper', x, .2, z); own(f).ball(GREEN, Math.sign(x) * .24, -.04, 0, .34, .07, .17); return f; });
    return (k, t, phase) => { head.position.z = .74 + .12 * k + .03 * Math.sin(t); head.rotation.set(-.25 * k, .35 * Math.sin(t * .4) * (1 - k) + .4 * k * Math.sin(phase * .5), 0); body.position.y = .1 * k * Math.sin(phase * .5) ** 2; flippers.forEach((f, i) => { f.rotation.y = .5 * k * Math.sin(phase * .7 + i * 1.6); }); };
  });

  // The dolphin that keeps him company, then plays off shore.
  set.prop('dolphin', 'Dolphin', P.dolphin, 0, { y: .5, radius: 1.8 }, 'dolphin', object => {
    const leap = addGroup(THREE, object, 'Dolphin leap'), tail = createDolphin(THREE, kit, leap);
    let turn = 0;
    return (k, t, phase, dt) => {
      const e = state.escort, jump = Math.max(k, state.leap);
      object.position.set(e ? e.x : P.dolphin[0], 0, e ? e.z : P.dolphin[1]); object.rotation.y = e ? e.yaw : Math.PI / 2;
      turn += dt * 2.2;
      const rise = Math.sin(turn) * .28 * (1 - jump);
      leap.position.y = WATER_Y - .15 + rise + 2 * jump * Math.sin(phase * .22) ** 2; leap.rotation.x = -.2 * Math.cos(turn) * (1 - jump) - .6 * jump * Math.sin(phase * .44); tail.rotation.x = .3 * Math.sin(turn * 2) + .3 * jump * Math.sin(phase);
    };
  }, { duration: 2.6 });

  // A rolling wave with a crest of foam.
  set.prop('surf', 'Wave', P.surf, 0, { y: .3, radius: 1.8 }, 'wave', object => {
    const swell = addGroup(THREE, object, 'Wave swell'), { ball } = own(swell);
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .42, h = 1 - Math.abs(i - 4) / 6; ball(0x48a8d8, x, 0, 0, .42, .5 * h, .5); ball(0xf4fcff, x, .45 * h, .18, .24, .14 * h, .2); }
    const drops = createInstances(THREE, object, 'Wave drops', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf4fcff), 18);
    return (k, t) => {
      swell.position.set(0, WATER_Y - .12 + .08 * Math.sin(t * 1.4) + .5 * k, .25 * Math.sin(t * .7)); swell.scale.y = 1 + 1.1 * k;
      for (let i = 0; i < 18; i++) { const u = (t * .8 + chance(i)) % 1, x = (chance(i + 30) - .5) * 3.4; drops.put(i, [x, WATER_Y + .5 + 1.6 * Math.sin(Math.PI * u), .2 + u], .0001 + .09 * k); }
    };
  });

  // A fishing boat drawn up on the sand, its painted eye looking out to sea.
  set.prop('boat', 'Fishing boat', P.boat, -.9, { y: .7, radius: 2 }, 'splash', object => {
    const boat = addGroup(THREE, object, 'Beach boat'), { ball, box, pipe } = own(boat);
    ball(0x2f86c4, 0, .34, 0, .8, .45, 1.8); box(0xfff4dc, 0, .66, 0, 1.45, .12, 2.9); box(DARK, 0, .72, 0, 1.15, .06, 2.4); for (const z of [-.7, .4]) box(WOOD, 0, .8, z, 1.4, .1, .24);
    for (const s of [-1, 1]) { ball(WHITE, s * .7, .46, 1, .06, .16, .22); ball(INK, s * .75, .46, 1.04, .04, .08, .09); }
    pipe(WOOD, 0, 1.55, -.2, .05, .07, 1.7, 6);
    const flag = addGroup(THREE, boat, 'Boat pennant', 0, 2.3, -.2); own(flag).box(0xd8452e, .3, 0, 0, .55, .26, .03);
    const net = own(object); for (let i = 0; i < 14; i++) net.ball(i % 3 ? 0xc8b48a : 0xd8452e, -1.4 + .14 * (i % 7), .08 + .08 * (i % 2), .3 + .3 * Math.floor(i / 7), .12, .07, .12);
    return (k, t, phase) => { boat.rotation.z = .12 * k * Math.sin(phase * .6); boat.position.y = .15 * k * Math.sin(phase * .5) ** 2; flag.rotation.y = .5 * Math.sin(t * 2.4) + .5 * k * Math.sin(phase); };
  });

  set.prop('gull', 'Seagull', P.gull, 2.2, { y: 1.2, radius: 1 }, 'flap', object => {
    const { pipe } = own(object); pipe(DARK, 0, .4, 0, .16, .2, .8, 8);
    const bird = addGroup(THREE, object, 'Gull body', 0, .8, 0), wings = createGull(THREE, kit, bird);
    return (k, t, phase) => { bird.position.y = .8 + .8 * k * Math.sin(phase * .35) ** 2; bird.rotation.y = .5 * Math.sin(t * .6); for (const { wing, s } of wings) wing.rotation.z = s * (-.5 * (1 - k) + k * .8 * Math.sin(phase * 1.3)); };
  });

  // The ship, far out, going down slowly and quietly; its mast stays above the water.
  set.prop('wreck', 'Sinking ship', P.wreck, .5, { y: 2.5, radius: 4 }, 'horn', object => {
    const hull = addGroup(THREE, object, 'Wreck hull'), { flag } = createShipModel(THREE, kit, hull);
    return (k, t, phase) => { const s = state.sunk; hull.position.y = waveAt(...P.wreck, t, WATER_Y) - .2 - 1.7 * s; hull.rotation.set(.05 * Math.sin(t) + .1 * k * Math.sin(phase * .5), 0, -.08 - .3 * s); flag.rotation.y = .4 * Math.sin(t * 3); };
  });

  set.prop('sun', 'Sun', P.sun, 0, { y: 0, radius: 7 }, 'warm', object => {
    object.position.y = 17; object.lookAt(0, 1, 0); const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (parent, name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 30, from, sweep), flat(tint), x, y, z, 1, 1, 1, parent); one.name = name; return one; };
    const rays = addGroup(THREE, object, 'Sun rays', 0, 0, -.3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ray = mesh(new THREE.CircleGeometry(1.4, 3), flat(i % 2 ? 0xffa02e : 0xffb83c), Math.cos(a) * 6.1, Math.sin(a) * 6.1, 0, 1, .75, 1, rays); ray.name = 'Sun ray'; ray.rotation.z = a; }
    disc(object, 'Sun disc', 0xffc23f, 4.8, 0, 0, 0); disc(object, 'Sun light', 0xffd85a, 4, 0, 0, .1); for (const s of [-1, 1]) { disc(object, 'Sun eye', 0x8a4a1c, .55, s * 1.5, .7, .25); disc(object, 'Sun cheek', 0xff8a5c, .7, s * 2.6, -.6, .2); } disc(object, 'Sun smile', 0x8a4a1c, 1.2, 0, -.6, .25, Math.PI, Math.PI);
    return (k, t, phase) => { rays.rotation.z = -t * .08; rays.scale.setScalar(1 + .03 * Math.sin(t * 1.6) + .14 * k); object.scale.setScalar(1 + .06 * k * Math.sin(phase * .5) ** 2); };
  });

  return {
    state, targets: set.targets,
    update(dt) { set.update(dt); },
    reset() { Object.assign(state, { escort: null, sunk: 1, leap: 0 }); set.reset(); },
  };
}
