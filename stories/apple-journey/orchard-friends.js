import { addGroup } from '../../core/geometry.js';
import { createApples, lawnAt } from './orchard.js';
import { TAU, chance, createInstances, createPropSet, lambert, shapesOf } from './props.js';

// Who and what can be tapped in the orchard of scene 1. The camera turns round Pipo at 5.4
// (7.9 in portrait): what stands inside that ring stays low.
export const ORCHARD_PLACES = Object.freeze({
  'apple-tree': Object.freeze([-8.4, -9.3]), tub: Object.freeze([-2.2, -2.54]), basket: Object.freeze([3.3, -1.9]), hedgehog: Object.freeze([-2.7, 2.6]),
  pony: Object.freeze([10.2, -6.4]), bird: Object.freeze([-9.8, 3.2]), cat: Object.freeze([2.6, 10.6]), wheelbarrow: Object.freeze([-6.4, 9.4]), windmill: Object.freeze([17, -31]), sun: Object.freeze([-24, -66]),
});
/** Where the ripe apple hangs that Raka picks. */
export const RIPE = Object.freeze([-5.71, 2.05, -7.11]);
export const TUB_WATER = .66;
/** What the camera must clear: [place, radius, height]. */
const BULK = [['apple-tree', 4.4, 9], ['tub', .8, .9], ['basket', .9, 1.1], ['hedgehog', 1, .9], ['pony', 1.9, 3], ['bird', 1.3, 2.7], ['cat', 1.8, 2.3], ['wheelbarrow', 1.8, 1.7], ['windmill', 5, 14]];
export const friendsGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - ORCHARD_PLACES[id][0], z - ORCHARD_PLACES[id][1]) < r ? Math.max(top, height) : top), lawnAt(x, z));

export function createOrchardFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, own = shapesOf(THREE, kit), P = ORCHARD_PLACES, set = createPropSet(THREE, scene, sound);
  const WHITE = 0xffffff, INK = 0x2a1f22, WOOD = 0xb98250, DARK = 0x8a5a38, RED = 0xe5402f, STRAW = 0xf0c860;
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(WHITE, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  const state = { shake: 0, wash: 0, picked: false }; // set by the scene: the tree sways, the tub splashes

  // The old apple tree: one low branch reaches out to where Raka stands.
  set.prop('apple-tree', 'Apple tree', P['apple-tree'], 0, { y: 5, radius: 4 }, 'rustle', object => {
    const { ball, pipe } = own(object), at = ([x, y, z]) => new THREE.Vector3(x - P['apple-tree'][0], y, z - P['apple-tree'][1]), tube = (points, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 14, r, 7), matte(DARK), 0, 0, 0, 1, 1, 1, object);
    pipe(DARK, 0, 2.2, 0, .55, .95, 4.6, 11); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ball(DARK, Math.sin(a) * .95, .1, Math.cos(a) * .95, .4, .24, .4); }
    const [rx, ry, rz] = RIPE; tube([new THREE.Vector3(0, 2.6, 0), new THREE.Vector3(1.2, 3.1, .9), at([rx - .4, ry + .8, rz - .3]), at([rx, ry + .42, rz])], .13); tube([new THREE.Vector3(0, 3, 0), new THREE.Vector3(-1.4, 4.2, .4), new THREE.Vector3(-2.4, 5.2, .6)], .2); tube([new THREE.Vector3(0, 3.2, 0), new THREE.Vector3(.8, 4.4, -1), new THREE.Vector3(1.6, 5.4, -1.8)], .2);
    ball(0x5fa843, rx - P['apple-tree'][0] - .3, ry + .72, rz - P['apple-tree'][1] - .25, .42, .2, .36); ball(0x86c455, rx - P['apple-tree'][0] + .22, ry + .5, rz - P['apple-tree'][1] + .05, .2, .05, .11);
    const crown = addGroup(THREE, object, 'Tree crown', 0, 4.2, 0), leaf = own(crown).ball;
    [[0, 2.7, 0, 2.7], [-2.2, 1.5, .5, 2], [2, 1.6, -.9, 2.1], [.3, 1.5, 2, 1.9], [-.5, 1.4, -2.2, 1.9], [1.3, 3.2, 1.2, 1.7], [-1.4, 3.3, -.8, 1.7]].forEach(([x, y, z, r], i) => leaf([0x5fa843, 0x76b94c, 0x8ccb58][i % 3], x, y, z, r, r * .82, r));
    const many = 16, apples = createApples(THREE, crown, 'Tree apples', many), ripe = addGroup(THREE, object, 'Ripe apple', rx - P['apple-tree'][0], ry, rz - P['apple-tree'][1]), one = createApples(THREE, ripe, 'Ripe one', 1); one.put(0, [0, 0, 0], .2);
    return (k, t, phase) => {
      const go = Math.max(k, state.shake); crown.rotation.set(.012 * Math.sin(t * .9), 0, .015 * Math.sin(t * .7) + .06 * go * Math.sin(phase * .9)); ripe.visible = !state.picked; ripe.rotation.z = .06 * Math.sin(t * 1.3);
      for (let i = 0; i < many; i++) { const a = i * 2.39996, r = 2.9 + .5 * chance(i); apples.put(i, [Math.sin(a) * r, .5 + 2.6 * chance(i + 20) - .3 * go * Math.sin(phase * .8 + i) ** 2, Math.cos(a) * r], .26, .25 * go * Math.sin(phase + i)); }
    };
  }, { duration: 2.6 });

  // The washing tub on its little stand, with a rubber duck and bubbles.
  set.prop('tub', 'Washing tub', P.tub, .4, { y: .7, radius: .95 }, 'duck', object => {
    const { ball, box, pipe } = own(object); pipe(0xc99a5e, 0, .46, 0, .58, .5, .6, 16); for (const y of [.28, .64]) pipe(0x7f8c98, 0, y, 0, .565 + (y - .28) * .1, .55 + (y - .28) * .1, .06, 16); pipe(0x5ac4ee, 0, TUB_WATER + .06, 0, .52, .52, .1, 16);
    for (const [x, z] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) box(DARK, x, .1, z, .12, .22, .12);
    const duck = addGroup(THREE, object, 'Rubber duck'), d = own(duck); d.ball(0xffd23a, 0, .1, 0, .17, .13, .22); d.ball(0xffd23a, 0, .3, .1, .12, .12, .12); d.ball(0xff8a3a, 0, .28, .23, .06, .03, .06); eyes(d.ball, .06, .34, .19, .022); ball(0xffffff, -.2, TUB_WATER + .1, -.2, .03);
    const bubbles = createInstances(THREE, object, 'Bubbles', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshPhongMaterial({ color: 0xd8f6ff, specular: 0xffffff, shininess: 90, transparent: true, opacity: .7 }), 16);
    return (k, t, phase) => {
      const go = Math.max(k, state.wash); duck.position.set(-.22 + .06 * Math.sin(t * .7), TUB_WATER + .06 + .03 * Math.sin(t * 2) + .3 * k * Math.sin(phase * .5) ** 2, -.2); duck.rotation.set(0, .5 * Math.sin(t * .5), .3 * k * Math.sin(phase * .8));
      for (let i = 0; i < 16; i++) { const u = (t * .55 + chance(i)) % 1, a = i * 2.39996; bubbles.put(i, [Math.sin(a) * (.2 + .4 * u), TUB_WATER + .1 + .95 * u, Math.cos(a) * (.2 + .4 * u)], .0001 + .085 * go * Math.sin(Math.PI * u) * (.6 + .6 * chance(i + 9))); }
    };
  });

  // A basket full of apples.
  set.prop('basket', 'Apple basket', P.basket, -.5, { y: .6, radius: 1.05 }, 'basket', object => {
    const { ball, pipe } = own(object); pipe(0xc08a4c, 0, .27, 0, .72, .56, .54, 14); for (const y of [.12, .3, .5]) pipe(0xe0ae6a, 0, y, 0, .6 + y * .3, .58 + y * .3, .07, 14); mesh(new THREE.TorusGeometry(.68, .05, 6, 18, Math.PI), matte(0xa87440), 0, .5, 0, 1, .8, 1, object); ball(0xf4f0e0, 0, .5, 0, .64, .08, .64);
    const pile = createApples(THREE, object, 'Basket apples', 9);
    return (k, t, phase) => { for (let i = 0; i < 9; i++) { const a = i * 2.39996, r = i < 6 ? .42 : .18; pile.put(i, [Math.sin(a) * r, (i < 6 ? .66 : .86) + .55 * k * Math.sin(phase * .7 + i * 1.1) ** 2, Math.cos(a) * r], .21, i + 1.2 * k * Math.sin(phase * .7 + i)); } };
  });

  // A hedgehog that carries a leaf and an apple on its spines.
  set.prop('hedgehog', 'Hedgehog', P.hedgehog, .5, { y: .45, radius: 1 }, 'hedgehog', object => {
    const body = addGroup(THREE, object, 'Hedgehog body'), { ball, cone } = own(body); ball(0x7a5a44, 0, .42, -.12, .56, .46, .66); ball(0xf0d0a4, 0, .34, .42, .38, .32, .36); ball(0xf0d0a4, 0, .27, .74, .15, .13, .18); ball(INK, 0, .31, .91, .07, .06, .06); eyes(ball, .15, .45, .68, .06); for (const s of [-1, 1]) { ball(0xd8a878, s * .3, .62, .34, .11, .12, .06); ball(0xff9a8a, s * .25, .32, .66, .06, .04, .03); }
    for (let i = 0; i < 34; i++) { const u = .1 + .85 * chance(i), a = i * 2.39996, y = Math.cos(u * 1.35), r = Math.sin(u * 1.35), x = Math.sin(a) * r, z = Math.cos(a) * r - .15; if (z > .45) continue; const spine = cone(i % 2 ? 0x5a4030 : 0x9a7658, x * .56, .42 + y * .46, z * .66 - .06, .06, .28, 5); spine.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, z).normalize()); }
    const load = addGroup(THREE, body, 'Hedgehog apple', 0, 1.02, -.15), l = own(load); l.ball(RED, 0, 0, 0, .19, .17, .19); l.ball(0x76b94c, .1, .2, 0, .11, .03, .06);
    const feet = [[-.26, .3], [.26, .3], [-.26, -.42], [.26, -.42]].map(([x, z]) => { const foot = addGroup(THREE, body, 'Hedgehog foot', x, .06, z); own(foot).ball(0xd8a878, 0, 0, .03, .11, .08, .15); return foot; });
    return (k, t, phase) => { body.rotation.set(0, .5 * k * Math.sin(phase * .4), .08 * k * Math.sin(phase)); body.scale.y = 1 + .02 * Math.sin(t * 2); load.position.y = 1.02 + .3 * k * Math.sin(phase * .5) ** 2; feet.forEach((foot, i) => { foot.position.y = .06 + .1 * k * Math.max(0, Math.sin(phase * 1.4 + (i % 3 ? Math.PI : 0))); }); };
  });

  // A pony behind a low rail.
  set.prop('pony', 'Pony', P.pony, -1.1, { y: 1.4, radius: 1.8 }, 'pony', object => {
    const { box } = own(object), body = addGroup(THREE, object, 'Pony body'), { ball, pipe } = own(body), TAN = 0xd89a5c, MANE = 0xfff0d0;
    ball(TAN, 0, 1.25, 0, .55, .55, .95); for (const [x, z] of [[-.28, .58], [.28, .58], [-.28, -.6], [.28, -.6]]) { pipe(TAN, x, .6, z, .15, .12, 1, 8); pipe(0x5a4030, x, .09, z, .14, .16, .18, 8); }
    const neck = addGroup(THREE, body, 'Pony neck', 0, 1.5, .7), n = own(neck); n.ball(TAN, 0, .35, .18, .28, .62, .32); n.ball(TAN, 0, .85, .42, .3, .3, .42); n.ball(0xf4d0a4, 0, .74, .78, .22, .2, .22); for (const s of [-1, 1]) { n.ball(0x8a5a38, s * .08, .78, .98, .035, .045, .03); n.ball(INK, s * .24, .95, .6, .06, .085, .06); n.ball(WHITE, s * .275, .98, .63, .022); n.cone(TAN, s * .17, 1.2, .3, .09, .28, 6); } for (let i = 0; i < 6; i++) n.ball(MANE, 0, 1.15 - i * .19, .28 - i * .1, .11, .17, .15);
    const tail = addGroup(THREE, body, 'Pony tail', 0, 1.5, -.9); own(tail).ball(MANE, 0, -.4, -.12, .13, .5, .15);
    for (const x of [-1.7, 1.7]) box(WHITE, x, .6, 1.75, .16, 1.2, .16); for (const y of [.5, .95]) box(WHITE, 0, y, 1.75, 3.6, .12, .1);
    return (k, t, phase) => { body.position.y = .18 * k * Math.sin(phase * .5) ** 2; neck.rotation.set(.12 * Math.sin(t * .6) + .22 * k * Math.sin(phase * .7), .25 * Math.sin(t * .4), 0); tail.rotation.set(.1, 0, .3 * Math.sin(t * 1.4) + .5 * k * Math.sin(phase * .8)); };
  });

  // A plump bluebird on a birdhouse.
  set.prop('bird', 'Bluebird', P.bird, 1.9, { y: 1.8, radius: 1.3 }, 'tweet', object => {
    const { ball, box, cone, pipe } = own(object); pipe(DARK, 0, .5, 0, .1, .14, 1, 8); box(0xffe0a8, 0, 1.25, 0, .8, .7, .7); cone(RED, 0, 1.85, 0, .75, .5, 4).rotation.y = Math.PI / 4; ball(INK, 0, 1.28, .35, .17, .17, .03);
    const bird = addGroup(THREE, object, 'Bluebird body', 0, 2.1, 0), b = own(bird); b.ball(0x4a9ce8, 0, .32, 0, .34, .33, .4); b.ball(0xffb074, 0, .25, .14, .27, .25, .3); b.ball(0x4a9ce8, 0, .68, .14, .25, .24, .25); b.cone(0xffc23a, 0, .66, .44, .07, .2, 6).rotation.x = Math.PI / 2; eyes(b.ball, .13, .74, .33, .045); b.ball(0x2f78c4, 0, .3, -.48, .12, .05, .26);
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Bluebird wing', s * .3, .45, 0); own(wing).ball(0x2f78c4, s * .06, -.14, -.05, .08, .22, .3); return { wing, s }; });
    return (k, t, phase) => { bird.position.y = 2.1 + .5 * k * Math.sin(phase * .5) ** 2; bird.rotation.y = .4 * Math.sin(t * .8); for (const { wing, s } of wings) wing.rotation.z = s * (.08 + k * Math.abs(Math.sin(phase))); };
  });

  // A ginger cat on a bale of straw.
  set.prop('cat', 'Cat', P.cat, Math.PI + .25, { y: 1.3, radius: 1.5 }, 'purr', object => {
    const { box } = own(object); box(STRAW, 0, .5, 0, 2.2, 1, 1.3); for (const x of [-.6, .6]) box(0xd89a3c, x, .5, 0, .08, 1.02, 1.32); for (let i = 0; i < 8; i++) box(0xffdc84, -1 + i * .28, .25 + .5 * chance(i), .66, .05, .3, .03).rotation.z = i;
    const cat = addGroup(THREE, object, 'Cat body', 0, 1, 0), c = own(cat), G = 0xf09a48; c.ball(G, -.1, .3, 0, .62, .32, .4); for (const x of [-.45, -.15, .15]) c.ball(0xd8742c, x, .5, 0, .07, .13, .3); c.ball(0xfff0d8, .42, .1, .28, .16, .09, .12);
    const head = addGroup(THREE, cat, 'Cat head', .55, .45, .14), h = own(head); h.ball(G, 0, 0, 0, .32, .28, .28); h.ball(0xfff0d8, 0, -.09, .22, .15, .1, .1); h.ball(0xff8a8a, 0, -.03, .31, .04, .03, .03); for (const s of [-1, 1]) { h.cone(G, s * .2, .28, 0, .11, .22, 4); h.box(0x3a2a24, s * .13, .05, .27, .12, .025, .03); }
    const tail = addGroup(THREE, cat, 'Cat tail', -.65, .25, .1); own(tail).ball(G, -.2, .05, .12, .34, .1, .12); own(tail).ball(0xfff0d8, -.5, .07, .18, .1, .09, .1);
    return (k, t, phase) => { cat.scale.y = 1 + .03 * Math.sin(t * 1.6) + .14 * k; head.position.y = .45 + .22 * k; head.rotation.set(0, .5 * k * Math.sin(phase * .4), .05 * Math.sin(t * .8)); tail.rotation.set(0, .3 * Math.sin(t * .9) + .6 * k * Math.sin(phase * .7), 0); };
  });

  // A wheelbarrow with pumpkins.
  set.prop('wheelbarrow', 'Wheelbarrow', P.wheelbarrow, 2.4, { y: .9, radius: 1.5 }, 'pumpkins', object => {
    const barrow = addGroup(THREE, object, 'Barrow'), { box, pipe } = own(barrow); box(0x3f8fd8, 0, .62, 0, 1.2, .14, 1.5); for (const s of [-1, 1]) { box(0x5aa8ec, s * .62, .86, 0, .1, .5, 1.6); box(WOOD, s * .5, .62, -1.2, .1, .1, 1.1); box(DARK, s * .5, .28, -.6, .1, .56, .1); } box(0x5aa8ec, 0, .86, .78, 1.3, .5, .1); pipe(0x4a4048, 0, .32, 1.05, .32, .32, .16, 14).rotation.z = Math.PI / 2; pipe(0xffd23a, 0, .32, 1.05, .14, .14, .2, 10).rotation.z = Math.PI / 2;
    const pumpkins = [[-.28, -.3, .36], [.3, -.1, .32], [-.1, .4, .34]].map(([x, z, r]) => { const one = addGroup(THREE, barrow, 'Pumpkin', x, .7 + r * .8, z), p = own(one); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.ball(i % 2 ? 0xff9a2e : 0xf58420, Math.sin(a) * r * .45, 0, Math.cos(a) * r * .45, r * .58, r * .8, r * .58); } p.pipe(0x5a8a3c, 0, r * .9, 0, .03, .05, .16, 6); return { one, home: .7 + r * .8 }; });
    return (k, t, phase) => { barrow.rotation.z = .04 * k * Math.sin(phase); pumpkins.forEach(({ one, home }, i) => { one.position.y = home + .5 * k * Math.sin(phase * .5 + i) ** 2; one.rotation.y = .8 * k * Math.sin(phase * .5 + i); }); };
  });

  // A windmill on the hill.
  set.prop('windmill', 'Windmill', P.windmill, -.5, { y: 6, radius: 5 }, 'windmill', object => {
    object.position.y = lawnAt(...P.windmill) - .4; const { box, cone, pipe } = own(object); pipe(0xfff4e0, 0, 4, 0, 1.5, 2.4, 8, 10); cone(RED, 0, 9, 0, 1.9, 2.2, 10); box(DARK, 0, 1.2, 2.2, 1.1, 2.2, .3); for (const y of [4, 6]) box(0x7cc4ec, 0, y, 1.9, .8, .9, .3);
    const sails = addGroup(THREE, object, 'Windmill sails', 0, 7.6, 1.9); for (let i = 0; i < 4; i++) { const arm = addGroup(THREE, sails, 'Windmill sail'), a = own(arm); arm.rotation.z = i * Math.PI / 2; a.box(DARK, 0, 2.3, 0, .16, 4.6, .16); a.box(i % 2 ? 0xffd23a : 0xff8a6a, .5, 2.8, 0, .9, 3.2, .06); }
    let angle = 0, last = 0;
    return (k, t) => { const dt = Math.max(0, t - last); angle = t ? angle + dt * (.5 + 1.8 * k) : 0; last = t; sails.rotation.z = angle; };
  });

  // The Sun, with a friendly face, always looking at the middle.
  set.prop('sun', 'Sun', P.sun, 0, { y: 0, radius: 7 }, 'warm', object => {
    object.position.y = 27; object.lookAt(0, 1, 0); const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), disc = (parent, name, tint, r, x, y, z, from = 0, sweep = TAU) => { const one = mesh(new THREE.CircleGeometry(r, 30, from, sweep), flat(tint), x, y, z, 1, 1, 1, parent); one.name = name; return one; };
    const rays = addGroup(THREE, object, 'Sun rays', 0, 0, -.3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, ray = mesh(new THREE.CircleGeometry(1.4, 3), flat(i % 2 ? 0xffb52e : 0xffc93c), Math.cos(a) * 6.1, Math.sin(a) * 6.1, 0, 1, .75, 1, rays); ray.name = 'Sun ray'; ray.rotation.z = a; }
    disc(object, 'Sun disc', 0xffd23f, 4.8, 0, 0, 0); disc(object, 'Sun light', 0xffe06a, 4, 0, 0, .1); for (const s of [-1, 1]) { disc(object, 'Sun eye', 0x8a4a1c, .55, s * 1.5, .7, .25); disc(object, 'Sun cheek', 0xff9a5c, .7, s * 2.6, -.6, .2); } const smile = disc(object, 'Sun smile', 0x8a4a1c, 1.2, 0, -.6, .25, Math.PI, Math.PI);
    return (k, t, phase) => { rays.rotation.z = -t * .08; rays.scale.setScalar(1 + .03 * Math.sin(t * 1.6) + .14 * k); object.scale.setScalar(1 + .06 * k * Math.sin(phase * .5) ** 2); smile.scale.y = .75 + .4 * k; };
  });

  return { state, targets: set.targets, update(dt) { set.update(dt); }, reset() { Object.assign(state, { shake: 0, wash: 0, picked: false }); set.reset(); } };
}
