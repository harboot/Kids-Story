import { addGroup } from '../../core/geometry.js';
import { streamAt } from './hills.js';
import { TAU, chance, createPropSet, lambert, shapesOf } from './props.js';

// What can be tapped in the hills. The camera turns round Leonardo at 5.6 (8.2 in
// portrait): what stands inside that ring stays low.
export const HILL_PLACES = Object.freeze({
  basket: Object.freeze([-3, 2.4]), butterflies: Object.freeze([3.1, -2.2]), hen: Object.freeze([-2.9, -3]),
  sheep: Object.freeze([8.8, -4.4]), olive: Object.freeze([-9.6, -3.6]), bench: Object.freeze([-9.2, 2]),
  mill: Object.freeze([8, -14.2]), fish: Object.freeze([1.5, streamAt(1.5)]), tower: Object.freeze([1, -33]), sun: Object.freeze([-26, -66]),
});
/** What the camera must clear: [place, radius, height]. */
const BULK = [['basket', .9, .8], ['butterflies', 1, 1.2], ['hen', 1, .9], ['sheep', 2.4, 1.9], ['olive', 2.6, 4.2], ['bench', 1.8, 1.5], ['mill', 3.4, 5]];
export const friendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - HILL_PLACES[id][0], z - HILL_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.hypot(x, z) > 13 ? 9 : 0);

/** A part that moves on its own: a group, so it is never merged with its still neighbours. */
const loose = (THREE, parent, name, x, y, z) => addGroup(THREE, parent, name, x, y, z);
const WHITE = 0xfaf4e6, INK = 0x2a1f22, WOOD = 0xb98250, DARK = 0x7a4e30;

export function createHillFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = HILL_PLACES, set = createPropSet(THREE, scene, sound);
  const state = { swirl: 0 }; // set by the scene: the butterflies fly round Leonardo

  set.prop('basket', 'Picnic basket', P.basket, .4, { y: .45, radius: .8 }, 'basket', object => {
    const { pipe, ball, box } = own(object);
    box(0xf4ead2, 0, .02, 0, 1.3, .03, 1.1); for (let i = 0; i < 4; i++) box(0xd8452e, -.48 + i * .32, .04, 0, .1, .012, 1.1);
    pipe(0xc08a4c, 0, .2, 0, .42, .32, .34, 12); for (const y of [.12, .3]) pipe(0xe0ae6a, 0, y, 0, .34 + y * .2, .33 + y * .2, .05, 12);
    const food = [[0xe0a858, -.16, .42, 0, .26, .13, .15], [0xffd86a, .18, .42, .1, .16, .11, .14], [0xd8452e, .04, .46, -.18, .12, .12, .12]].map(([tint, x, y, z, a, b, c]) => { const one = loose(THREE, object, 'Food', x, y, z); own(one).ball(tint, 0, 0, 0, a, b, c); return { one, y }; });
    return (k, t, phase) => food.forEach(({ one, y }, i) => { one.position.y = y + .5 * k * Math.sin(phase * .5 + i) ** 2; one.rotation.y = .6 * k * Math.sin(phase * .4); });
  });

  set.prop('butterflies', 'Butterfly flowers', P.butterflies, 0, { y: .7, radius: 1 }, 'flutter', object => {
    const { pipe, ball } = own(object);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .15 + .07 * i, x = Math.sin(a) * r, z = Math.cos(a) * r, h = .3 + .3 * chance(i + 3); pipe(0x4a8a3a, x, h / 2, z, .02, .025, h, 5); ball([0xff6a7a, 0xffd23a, 0xc98ae0][i % 3], x, h + .05, z, .11, .07, .11); ball(0xfff0a0, x, h + .11, z, .04); }
    const flies = Array.from({ length: 7 }, (_, i) => {
      const one = addGroup(THREE, object, 'Butterfly'); own(one).ball(INK, 0, 0, 0, .025, .025, .09);
      const tint = [0xffd23a, 0xff8a3a, 0x6ab8ff, 0xff6aa8][i % 4], wings = [-1, 1].map(s => { const wing = addGroup(THREE, one, 'Butterfly wing'); own(wing).ball(tint, s * .11, 0, .03, .12, .012, .09); own(wing).ball(tint, s * .08, 0, -.07, .08, .012, .06); return { wing, s }; });
      return { one, wings, i };
    });
    return (k, t) => {
      const go = Math.max(k, state.swirl);
      for (const { one, wings, i } of flies) {
        const a = t * (.5 + .08 * i) + i * TAU / 7 + 2 * go * Math.sin(t * .7), r = .35 + .12 * (i % 3) + go * .5;
        const x = Math.sin(a) * r, z = Math.cos(a) * r, y = .75 + .12 * i % .5 + .2 * Math.sin(t * 2 + i) + go * (.8 + .14 * i);
        // In a swirl they cross the meadow to circle Leonardo, at the middle.
        const bring = state.swirl; one.position.set(x + bring * (-P.butterflies[0] + Math.sin(a) * .8), y, z + bring * (-P.butterflies[1] + Math.cos(a) * .8));
        one.rotation.y = a + Math.PI / 2;
        for (const { wing, s } of wings) wing.rotation.z = s * (.3 + .65 * Math.sin(t * 9 + i * 2));
      }
    };
  });

  set.prop('hen', 'Hen', P.hen, .9, { y: .5, radius: .85 }, 'cluck', object => {
    const hen = addGroup(THREE, object, 'Hen body'), { ball, cone, box } = own(hen);
    ball(0xc8703a, 0, .42, -.04, .3, .28, .38); ball(0x8a4a2a, 0, .58, -.34, .14, .22, .12);
    for (const s of [-1, 1]) { ball(0xa85a30, s * .26, .44, -.06, .08, .16, .24); box(0xffb52e, s * .1, .1, 0, .05, .2, .05); box(0xffb52e, s * .1, .02, .07, .13, .04, .2); }
    const head = addGroup(THREE, hen, 'Hen head', 0, .72, .26), h = own(head); h.ball(0xd8804a, 0, 0, 0, .18); h.ball(0xd8452e, 0, .18, 0, .05, .08, .12); h.cone(0xffc23a, 0, -.02, .2, .06, .16, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) h.ball(INK, s * .1, .04, .14, .03);
    const chicks = [-1, 1].map((s, i) => { const chick = addGroup(THREE, object, 'Chick', s * .55, 0, .2 + i * .25), c = own(chick); c.ball(0xffe05a, 0, .16, 0, .14); c.ball(0xffe05a, 0, .33, .07, .1); c.cone(0xff9a2e, 0, .32, .18, .03, .08, 5).rotation.x = Math.PI / 2; for (const e of [-1, 1]) c.ball(INK, e * .05, .36, .15, .018); return chick; });
    return (k, t, phase) => { hen.position.y = .3 * k * Math.sin(phase * .5) ** 2; head.rotation.x = .7 * Math.max(0, Math.sin(t * 2.4)) ** 4 * (1 - k); chicks.forEach((chick, i) => { chick.position.y = .08 * Math.sin(t * 5 + i) ** 2 + .35 * k * Math.sin(phase * .7 + i) ** 2; chick.rotation.y = .4 * Math.sin(t + i * 2); }); };
  });

  set.prop('sheep', 'Sheep', P.sheep, -1.2, { y: .8, radius: 1.8 }, 'baa', object => {
    const flock = [[0, 0, 1], [1.4, .9, .8], [-1.2, 1.2, .7]].map(([x, z, s], i) => {
      const one = addGroup(THREE, object, 'One sheep', x, 0, z, i * .5), { ball, pipe } = own(one); one.scale.setScalar(s);
      ball(WHITE, 0, .82, -.1, .52, .46, .7); for (let n = 0; n < 8; n++) ball(WHITE, Math.sin(n * 2.4) * .34, .98 + .2 * chance(n + i), -.45 + n * .1, .24);
      for (const [lx, lz] of [[-.25, .3], [.25, .3], [-.25, -.45], [.25, -.45]]) pipe(0x4a3a3a, lx, .24, lz, .07, .06, .5, 6);
      const head = addGroup(THREE, one, 'Sheep head', 0, 1.05, .55), h = own(head); h.ball(0x4a3a3a, 0, 0, .14, .2, .23, .24); h.ball(WHITE, 0, .2, .06, .18, .12, .16); for (const e of [-1, 1]) { h.ball(0x4a3a3a, e * .24, .08, .08, .13, .05, .08); h.ball(0xffffff, e * .1, .06, .34, .045); h.ball(INK, e * .1, .06, .38, .024); }
      return { one, head, i };
    });
    return (k, t, phase) => flock.forEach(({ one, head, i }) => { one.position.y = .5 * k * Math.sin(phase * .5 + i) ** 2; head.rotation.x = .7 * Math.max(0, Math.sin(t * .8 + i * 2)) * (1 - k) - .2 * k; });
  });

  set.prop('olive', 'Old olive tree', P.olive, .2, { y: 2.2, radius: 1.9 }, 'leaves', object => {
    const { pipe, ball } = own(object);
    pipe(0x8a6a50, 0, .8, 0, .28, .46, 1.6, 7); for (const s of [-1, 1]) pipe(0x8a6a50, s * .4, 1.75, 0, .13, .22, 1.1, 6).rotation.z = -s * .6;
    const crown = addGroup(THREE, object, 'Olive crown', 0, 2.4, 0), c = own(crown);
    [[0, .5, 0, 1.3], [-1.1, .1, .2, .95], [1.1, .15, -.2, 1], [.3, 1.1, .2, .85], [-.4, .2, -.8, .9], [.4, 0, .85, .8]].forEach(([x, y, z, r], i) => c.ball(i % 2 ? 0x9cb888 : 0x86a474, x, y, z, r, r * .7, r));
    const olives = Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, x = Math.sin(a) * (1 + .5 * chance(i)), z = Math.cos(a) * (1 + .5 * chance(i + 2)), y = 2.2 + .9 * chance(i + 5); const one = loose(THREE, object, 'Olive', x, y, z); own(one).ball(i % 3 ? 0x4a5a3a : 0x5a3a5a, 0, 0, 0, .085, .11, .085); return { one, y }; });
    return (k, t, phase) => { crown.rotation.z = .07 * k * Math.sin(phase * .9) + .012 * Math.sin(t); olives.forEach(({ one, y }, i) => { one.position.y = y - (y - .12) * Math.min(1, k * 1.3) * (i % 2); }); };
  });

  set.prop('bench', 'Bench', P.bench, Math.PI / 2, { y: .5, radius: 1.3 }, 'basket', object => {
    const { box, ball, pipe } = own(object); box(WOOD, 0, .46, 0, 1.9, .1, .62); for (const x of [-.8, .8]) box(DARK, x, .22, 0, .14, .44, .5);
    const jug = addGroup(THREE, object, 'Water jug', .72, .5, 0), j = own(jug); j.pipe(0xc4673f, 0, .2, 0, .12, .18, .4, 10); j.ball(0xc4673f, 0, .42, 0, .14, .06, .14); mesh(new THREE.TorusGeometry(.12, .03, 6, 12), matte(0xc4673f), .17, .24, 0, 1, 1, 1, jug);
    return (k, t, phase) => { jug.position.y = .5 + .5 * k * Math.sin(phase * .5) ** 2; jug.rotation.z = .5 * k * Math.sin(phase * .5); };
  });

  set.prop('mill', 'Watermill', P.mill, -.25, { y: 2, radius: 2.8 }, 'water', object => {
    const { box } = own(object);
    box(0xe8d0a0, 0, 1.6, -1.2, 3.4, 3.2, 2.6); mesh(new THREE.CylinderGeometry(0, .72, 1, 4).rotateY(Math.PI / 4), matte(0xc4623a), 0, 3.85, -1.2, 3.9, 1.4, 3.1, object);
    box(0x6a4428, -.8, .75, .12, .8, 1.5, .08); for (const x of [.5, 1.2]) box(0x3f5a78, x, 2.3, .12, .42, .52, .06);
    const wheel = addGroup(THREE, object, 'Mill wheel', .9, 1.15, .75), w = own(wheel);
    for (const d of [-.3, .3]) mesh(new THREE.TorusGeometry(1.15, .09, 6, 22), matte(DARK), 0, 0, d, 1, 1, 1, wheel);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; w.box(WOOD, Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0, .34, .08, .74).rotation.z = a; w.box(DARK, Math.cos(a) * .55, Math.sin(a) * .55, 0, 1.1, .06, .07).rotation.z = a; }
    w.pipe(0x4a4048, 0, 0, 0, .14, .14, .9, 8).rotation.x = Math.PI / 2;
    const drops = Array.from({ length: 10 }, () => { const drop = loose(THREE, object, 'Drop', 0, 0, 0); own(drop).ball(0xbfe8ff, 0, 0, 0, .09, .13, .09); return drop; });
    let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.8 + 2.6 * k); wheel.rotation.z = -turn; drops.forEach((drop, i) => { const p = (t * (.9 + .8 * k) + i / 10) % 1; drop.position.set(2.1 + .5 * p, 1.5 - 1.5 * p * p + .3 * Math.sin(p * Math.PI), .75 + .2 * Math.sin(i * 2.1)); }); };
  });

  set.prop('fish', 'Jumping fish', P.fish, .3, { y: .5, radius: 1.3 }, 'water', object => {
    const fish = [-1, 1].map((s, i) => { const one = addGroup(THREE, object, 'Fish', s * .7, 0, 0), f = own(one), tint = i ? 0xff9a5c : 0xb8c8d8; f.ball(tint, 0, 0, 0, .14, .13, .34); f.cone(tint, 0, 0, -.42, .16, .24, 4).rotation.x = Math.PI / 2; for (const e of [-1, 1]) f.ball(INK, e * .11, .04, .2, .03); return { one, s, i }; });
    const rings = [-1, 1].map(s => { const ring = loose(THREE, object, 'Ripple', s * .7, .06, 0); mesh(new THREE.TorusGeometry(.3, .025, 4, 18).rotateX(Math.PI / 2), matte(0xe8f8ff), 0, 0, 0, 1, 1, 1, ring); return ring; });
    return (k, t, phase) => { fish.forEach(({ one, s, i }) => { const hop = Math.sin(t * 1.3 + i * 2.4), up = Math.max(0, hop - .55) * 1.6 + 1.3 * k * Math.sin(phase * .4 + i) ** 2; one.position.y = up - .22; one.rotation.x = -.9 * Math.cos(t * 1.3 + i * 2.4) * Math.min(1, up * 2); }); rings.forEach((ring, i) => ring.scale.setScalar(.4 + ((t * .5 + i * .5) % 1) * (1.2 + k))); };
  });

  set.prop('tower', 'Castle bell', P.tower, 0, { y: 9, radius: 3.4 }, 'bells', object => {
    const bell = addGroup(THREE, object, 'Bell', 0, 9.2, 1.9), { pipe, ball, box } = own(bell);
    pipe(0xf0c040, 0, -.45, 0, .26, .52, .8, 12); ball(0xf0c040, 0, -.05, 0, .28, .2, .28); ball(DARK, 0, -.92, 0, .14); box(DARK, 0, .16, 0, 1.3, .14, .14);
    object.position.y = 3;
    return (k, t, phase) => { bell.rotation.z = .7 * k * Math.sin(phase * .8); };
  });

  set.prop('sun', 'Sun', P.sun, 0, { y: 0, radius: 7 }, 'warm', object => {
    object.position.y = 26; object.lookAt(0, 1, 0); const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (parent, name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 30, from, sweep), flat(tint), x, y, z, 1, 1, 1, parent); one.name = name; return one; };
    const rays = addGroup(THREE, object, 'Sun rays', 0, 0, -.3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ray = mesh(new THREE.CircleGeometry(1.4, 3), flat(i % 2 ? 0xffb52e : 0xffc93c), Math.cos(a) * 6.1, Math.sin(a) * 6.1, 0, 1, .75, 1, rays); ray.name = 'Sun ray'; ray.rotation.z = a; }
    disc(object, 'Sun disc', 0xffd23f, 4.8, 0, 0, 0); disc(object, 'Sun light', 0xffe06a, 4, 0, 0, .1); for (const s of [-1, 1]) { disc(object, 'Sun eye', 0x8a4a1c, .55, s * 1.5, .7, .25); disc(object, 'Sun cheek', 0xff9a5c, .7, s * 2.6, -.6, .2); } disc(object, 'Sun smile', 0x8a4a1c, 1.2, 0, -.6, .25, Math.PI, Math.PI);
    return (k, t, phase) => { rays.rotation.z = -t * .08; rays.scale.setScalar(1 + .03 * Math.sin(t * 1.6) + .14 * k); object.scale.setScalar(1 + .06 * k * Math.sin(phase * .5) ** 2); };
  });

  return {
    state, targets: set.targets,
    update(dt) { set.update(dt); },
    reset() { state.swirl = 0; set.reset(); },
  };
}
