import { addGroup } from '../../core/geometry.js';
import { BATHROOM } from './bathroom.js';
import { createCat } from './pets.js';
import { TAU, createPropSet, shapesOf } from './props.js';

// What can be tapped in the bathroom. Momo stands at 0, 0 on the mat; things on the floor stay
// behind z = 2.6.
export const BATH_PLACES = Object.freeze({
  tub: Object.freeze([-4.5, -4.3]), shower: Object.freeze([-6.3, -5.3]), mirror: Object.freeze([.2, -5.85]), tap: Object.freeze([.2, -5.5]), paste: Object.freeze([-.75, -5.2]), soap: Object.freeze([1.2, -5.2]), washer: Object.freeze([3.4, -5.1]), hamper: Object.freeze([5.9, -4.7]),
  towels: Object.freeze([-6.7, -.9]), cat: Object.freeze([5.1, 1.2]), frog: Object.freeze([-3.9, -5.6]), scale: Object.freeze([-4.6, -.6]), whale: Object.freeze([-4.8, 1.8]),
});
const BULK = [['tub', 2.3, 1.7], ['washer', 1, 2], ['hamper', .9, 1.7], ['towels', .8, 2.4], ['cat', .8, .9], ['scale', .8, .5], ['whale', 1, 1.2]];
export const bathGround = (x, z) => BULK.reduce((top, [id, r, height]) => (Math.hypot(x - BATH_PLACES[id][0], z - BATH_PLACES[id][1]) < r ? Math.max(top, height) : top), Math.abs(x) > BATHROOM.half - .5 || z < BATHROOM.back + 1.4 ? BATHROOM.height : 0);
const INK = 0x33211c, WHITE = 0xfffaf0, WOOD = 0xd8a868, CORAL = 0xf2705a, GOLD = 0xffd24a, BLUE = 0x58b4d8, PINK = 0xff8fb4, STEEL = 0xb8c8d0;

export function createBathroomFriends(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, matte } = kit, own = shapesOf(THREE, kit), P = BATH_PLACES, top = BATHROOM.basin, set = createPropSet(THREE, scene, sound), flat = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const state = { shine: 0 }; // set by the scene: the mirror sparkles with him
  const eyes = (ball, x, y, z, r) => { for (const s of [-1, 1]) { ball(INK, s * x, y, z, r, r * 1.2, r * .7); ball(0xffffff, s * x - r * .25, y + r * .4, z + r * .6, r * .32); } };
  /** Drops that fall (or jump) between two heights, shown by `amount`. */
  const drops = (object, count, spread, from, to, size = .05) => { const all = Array.from({ length: count }, (_, i) => { const one = addGroup(THREE, object, 'Drop', Math.sin(i * 2.4) * spread, from, Math.cos(i * 2.4) * spread); own(one).ball(0x7accf4, 0, 0, 0, size, size * 1.5, size); return one; }); return (amount, t, speed = 1) => all.forEach((one, i) => { const u = (t * speed + i / count) % 1; one.visible = amount > .05; one.position.y = from + (to - from) * u * u; one.scale.setScalar(Math.max(.05, amount * Math.min(1, (1 - u) * 6))); }); };

  // The tub full of foam, with a duck family.
  set.prop('tub', 'Bathtub', P.tub, 0, { y: 1, radius: 1.8 }, 'duck', object => {
    const { ball, pipe } = own(object); ball(WHITE, 0, .72, 0, 2.15, .72, 1.12); pipe(0xf0f4f6, 0, 1.06, 0, 1.12, 1.06, .14, 30).scale.x = 1.92; pipe(0xa8e4f4, 0, 1.12, 0, 1, 1, .06, 30).scale.x = 1.9; for (const x of [-1.3, 1.3]) for (const z of [-.6, .6]) ball(GOLD, x, .14, z, .17, .16, .17);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .55 + .4 * ((i * 7) % 22) / 22; ball(0xffffff, Math.sin(a) * r * 1.85, 1.18, Math.cos(a) * r * .95, .22 + .06 * (i % 3), .15 + .05 * (i % 2), .2); }
    const ducks = [[-.55, .2, 1, GOLD], [.4, .3, .62, 0xffe07a], [1.05, .15, .56, 0xffb04a]].map(([x, z, size, tint], i) => { const duck = addGroup(THREE, object, 'Rubber duck', x, 1.2, z, .3 - i * .3), d = own(duck); duck.scale.setScalar(size); d.ball(tint, 0, .2, 0, .36, .26, .3); d.ball(tint, -.32, .32, 0, .12, .12, .12); d.ball(tint, .2, .58, .04, .23, .22, .22); d.ball(0xff8a2e, .26, .54, .26, .12, .05, .1); for (const s of [0, 1]) { d.ball(INK, .13 + s * .2, .65, .22 - s * .03, .035, .045, .025); } return { duck, i }; });
    return (k, t, phase) => { for (const { duck, i } of ducks) { duck.position.y = 1.2 + .035 * Math.sin(t * 1.6 + i) + .6 * k * Math.sin(phase * .5 + i * .7) ** 2; duck.rotation.z = .06 * Math.sin(t * 1.3 + i) + .2 * k * Math.sin(phase * .5 + i); } };
  });
  set.prop('shower', 'Shower', P.shower, .5, { y: 3.3, radius: .8 }, 'shower', object => {
    const { pipe } = own(object); pipe(STEEL, 0, 2.5, 0, .05, .05, 3, 8); pipe(STEEL, 0, 3.98, .3, .05, .05, .64, 8).rotation.x = Math.PI / 2; const head = addGroup(THREE, object, 'Shower head', 0, 3.96, .62), h = own(head); h.cone(STEEL, 0, -.05, 0, .32, .26, 16); h.pipe(GOLD, 0, -.19, 0, .32, .32, .04, 16); const rain = drops(object, 14, .24, 3.7, 1.3, .045);
    return (k, t, phase) => { head.rotation.x = .2 * k * Math.sin(phase * .4); rain(k, t, 1.1); };
  });
  // The mirror over the basin; stars run round its frame.
  set.prop('mirror', 'Mirror', P.mirror, 0, { y: 3.2, radius: 1.2 }, 'shine', object => {
    const { pipe } = own(object); pipe(GOLD, 0, 3.2, 0, 1.3, 1.3, .12, 36).rotation.x = Math.PI / 2; pipe(0xd4f2fc, 0, 3.2, .03, 1.12, 1.12, .12, 36).rotation.x = Math.PI / 2; for (const [x, y, tall] of [[-.35, 3.45, 1], [-.08, 3.3, .7]]) own(object).box(0xf4fcff, x, y, .095, .1, tall, .01).rotation.z = -.6;
    const stars = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, star = addGroup(THREE, object, 'Mirror star', Math.sin(a) * 1.22, 3.2 + Math.cos(a) * 1.22, .12); mesh(new THREE.OctahedronGeometry(.13, 0), flat(0xfff2a0), 0, 0, 0, .6, 1.3, .4, star); return star; });
    return (k, t, phase) => stars.forEach((star, i) => { star.scale.setScalar(.6 + .15 * Math.sin(t * 2 + i) + 1.4 * Math.max(k, state.shine) * Math.max(0, Math.sin(phase * .7 - i * .8))); });
  });
  set.prop('tap', 'Water tap', P.tap, 0, { y: top + .35, radius: .55 }, 'drip', object => {
    const { pipe } = own(object); pipe(STEEL, 0, top + .22, 0, .05, .07, .45, 8); pipe(STEEL, 0, top + .42, .14, .05, .05, .32, 8).rotation.x = Math.PI / 2; const wheels = [-1, 1].map(s => { const wheel = addGroup(THREE, object, 'Tap wheel', s * .24, top + .16, 0); for (let i = 0; i < 4; i++) own(wheel).ball(s < 0 ? CORAL : BLUE, Math.sin(i / 4 * TAU) * .06, .06, Math.cos(i / 4 * TAU) * .06, .045); return { wheel, s }; }), run = drops(object, 5, .01, top + .38, top + .02, .04);
    return (k, t) => { for (const { wheel, s } of wheels) wheel.rotation.y = s * 1.6 * k; for (const drop of object.children) if (drop.name === 'Drop') drop.position.z = .3; run(k, t, 1.4); };
  });
  // The tube of paste and the soap pump on the basin.
  set.prop('paste', 'Smiling paste', P.paste, .3, { y: top + .35, radius: .42 }, 'squeeze', object => {
    const tube = addGroup(THREE, object, 'Paste body', 0, top, 0), { ball, box, pipe } = own(tube); pipe(CORAL, 0, .07, 0, .13, .15, .14, 12); ball(0x7ae0d0, 0, .4, 0, .21, .32, .15); box(BLUE, 0, .7, 0, .4, .1, .05); eyes(ball, .08, .46, .13, .03); ball(CORAL, 0, .36, .145, .04, .02, .015);
    return (k, t, phase) => { tube.scale.set(1 + .14 * k * Math.sin(phase * .7), 1 - .16 * k * Math.sin(phase * .7), 1); tube.rotation.z = .14 * k * Math.sin(phase * .5); };
  });
  set.prop('soap', 'Soap pump', P.soap, 0, { y: top + .35, radius: .42 }, 'bubble', object => {
    const { pipe, ball } = own(object); pipe(PINK, 0, top + .24, 0, .17, .2, .46, 12); ball(WHITE, 0, top + .24, .17, .1, .12, .04); const pump = addGroup(THREE, object, 'Pump', 0, top + .5, 0); own(pump).pipe(WHITE, 0, .08, 0, .035, .035, .18, 6); own(pump).box(WHITE, 0, .18, .06, .1, .06, .24);
    const bubbles = [0, 1, 2, 3].map(i => { const one = addGroup(THREE, object, 'Soap bubble', 0, top, .2); own(one).ball(0xd8f4ff, 0, 0, 0, .07 + .02 * i); return one; });
    return (k, t, phase) => { pump.position.y = top + .5 - .1 * k * Math.sin(phase * .6) ** 2; bubbles.forEach((one, i) => { const u = (t * .45 + i / 4) % 1; one.visible = k > .05; one.position.set(.2 * Math.sin(i * 2 + t), top + .7 + 1.2 * u, .25); one.scale.setScalar(Math.max(.05, k * Math.min(1, 6 * (1 - u)))); }); };
  });

  // The washing machine turns the socks round.
  set.prop('washer', 'Washing machine', P.washer, 0, { y: 1, radius: 1.1 }, 'washer', object => {
    const box = addGroup(THREE, object, 'Washer body'), w = own(box); w.box(WHITE, 0, .95, 0, 1.6, 1.8, 1.3); w.box(BLUE, 0, 1.68, .66, 1.5, .26, .04); for (const [x, tint] of [[-.5, GOLD], [-.3, CORAL], [.45, 0x8ccf9a]]) w.ball(tint, x, 1.68, .7, .08, .08, .04); w.pipe(STEEL, 0, .82, .66, .58, .58, .08, 28).rotation.x = Math.PI / 2; w.pipe(0x8acce4, 0, .82, .69, .47, .47, .07, 28).rotation.x = Math.PI / 2;
    const drum = addGroup(THREE, box, 'Washer drum', 0, .82, .74), d = own(drum); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; d.ball([CORAL, GOLD, PINK, 0x8ccf9a, WHITE][i], Math.sin(a) * .27, Math.cos(a) * .27, 0, .13, .09, .04).rotation.z = -a; } let turn = 0;
    return (k, t, phase, dt) => { turn += dt * (.7 + 6 * k); drum.rotation.z = -turn; box.position.y = .05 * k * Math.sin(phase * 1.4) ** 2; box.rotation.z = .025 * k * Math.sin(phase * 1.3); };
  });
  set.prop('hamper', 'Laundry basket', P.hamper, -.4, { y: .9, radius: 1 }, 'hop', object => {
    const { pipe } = own(object); pipe(WOOD, 0, .6, 0, .68, .54, 1.16, 16); for (const y of [.25, .6, .95]) pipe(0xb8843c, 0, y, 0, .58 + .1 * y, .57 + .1 * y, .07, 16);
    const socks = [[-.3, CORAL], [.05, BLUE], [.34, GOLD]].map(([x, tint], i) => { const sock = addGroup(THREE, object, 'Sock', x, 1.2, .1 * (i - 1)), o = own(sock); o.pipe(tint, 0, .16, 0, .12, .12, .42, 9); o.ball(tint, .08, -.06, 0, .2, .12, .12); o.pipe(WHITE, 0, .36, 0, .13, .13, .08, 9); eyes(o.ball, .045, .2, .11, .024); return { sock, i }; });
    return (k, t, phase) => { for (const { sock, i } of socks) { sock.position.y = 1.2 + .7 * k * Math.sin(phase * .45 + i * .8) ** 2; sock.rotation.z = .1 * (1 - i) + .3 * k * Math.sin(phase * .5 + i); } };
  });
  set.prop('towels', 'Towels', P.towels, Math.PI / 2 - .3, { y: 1.4, radius: 1 }, 'rustle', object => {
    const { pipe } = own(object); for (const x of [-.75, .75]) pipe(WOOD, x, 1.15, 0, .05, .06, 2.3, 8); for (const y of [1.2, 2.1]) pipe(WOOD, 0, y, 0, .04, .04, 1.6, 8).rotation.z = Math.PI / 2;
    const hung = [[-.36, 2.1, PINK], [.36, 2.1, GOLD], [0, 1.2, 0x7accd8]].map(([x, y, tint], i) => { const towel = addGroup(THREE, object, 'Towel', x, y, 0), o = own(towel); o.box(tint, 0, -.36, .05, .62, .8, .05); o.box(WHITE, 0, -.6, .08, .62, .08, .02); return { towel, i }; });
    return (k, t, phase) => { for (const { towel, i } of hung) towel.rotation.x = .02 * Math.sin(t + i) - .5 * k * Math.sin(phase * .5 + i * .8) ** 2; };
  });
  set.prop('cat', 'Cat', P.cat, -1, { y: .5, radius: .85 }, 'purr', object => createCat(THREE, kit, object));
  // A tree frog that came in by the window.
  set.prop('frog', 'Frog', P.frog, .3, { y: 3.1, radius: .55 }, 'ribbit', object => {
    const frog = addGroup(THREE, object, 'Frog body', 0, 2.83, .05), { ball } = own(frog), G = 0x6fcf5a; ball(G, 0, .2, 0, .27, .2, .24); ball(0xf0f8c8, 0, .14, .1, .2, .13, .17); for (const s of [-1, 1]) { ball(G, s * .14, .38, .06, .1, .1, .1); ball(WHITE, s * .14, .39, .12, .075, .08, .05); ball(INK, s * .14, .39, .16, .04, .05, .025); ball(G, s * .27, .1, -.04, .11, .09, .16); ball(G, s * .18, .03, .2, .08, .03, .08); }
    const throat = addGroup(THREE, frog, 'Frog throat', 0, .12, .2); own(throat).ball(0xf8ffd8, 0, 0, 0, .13, .1, .08);
    return (k, t, phase) => { throat.scale.setScalar(1 + .1 * Math.sin(t * 3) + .8 * k * Math.sin(phase * .8) ** 2); frog.position.y = 2.83 + .5 * k * Math.sin(phase * .4) ** 2; };
  });
  set.prop('scale', 'Bathroom scale', P.scale, .6, { y: .4, radius: .75 }, 'spring', object => {
    const { box } = own(object); box(CORAL, 0, .09, 0, 1, .14, .9); const plate = addGroup(THREE, object, 'Scale plate', 0, .2, 0), p = own(plate); p.box(WHITE, 0, 0, 0, .94, .08, .84); p.pipe(0xd4f2fc, 0, .05, -.22, .17, .17, .03, 18); const needle = addGroup(THREE, plate, 'Scale needle', 0, .075, -.22); own(needle).box(CORAL, 0, 0, -.06, .025, .015, .14); for (const s of [-1, 1]) p.ball(0xffc8b8, s * .22, .045, .12, .1, .015, .2);
    return (k, t, phase) => { plate.position.y = .2 + .22 * k * Math.sin(phase * .7) ** 2; needle.rotation.y = .1 * Math.sin(t) - 1.8 * k * Math.sin(phase * .4); };
  });
  // A toy whale that spouts.
  set.prop('whale', 'Toy whale', P.whale, .8, { y: .6, radius: 1 }, 'spout', object => {
    const whale = addGroup(THREE, object, 'Whale body'), { ball } = own(whale); ball(BLUE, 0, .5, 0, .62, .5, .74); ball(WHITE, 0, .32, .12, .52, .32, .66); eyes(ball, .34, .56, .54, .06); for (const s of [-1, 1]) { ball(PINK, s * .42, .42, .5, .08, .05, .04); ball(BLUE, s * .66, .3, .06, .24, .07, .17).rotation.z = -s * .5; }
    const tail = addGroup(THREE, whale, 'Whale tail', 0, .6, -.68), ta = own(tail); ta.ball(BLUE, 0, .1, -.1, .16, .2, .24); for (const s of [-1, 1]) ta.ball(BLUE, s * .2, .32, -.2, .22, .07, .14).rotation.z = s * .5;
    const jet = Array.from({ length: 9 }, (_, i) => { const drop = addGroup(THREE, object, 'Jet drop', 0, 1, 0); own(drop).ball(0x9ae0fa, 0, 0, 0, .075, .095, .075); return { drop, i }; });
    return (k, t, phase) => { tail.rotation.x = .12 * Math.sin(t * 1.4) + .4 * k * Math.sin(phase * .6); whale.rotation.x = -.08 * k; for (const { drop, i } of jet) { const u = (t * .8 + i / 9) % 1, a = i * 2.4; drop.visible = k > .05; drop.position.set(Math.sin(a) * .5 * u, 1 + k * 3 * (u - u * u) * 1.5, Math.cos(a) * .5 * u); drop.scale.setScalar(Math.max(.05, k * Math.min(1, 6 * (1 - u)))); } };
  });
  return { state, targets: set.targets, update: set.update, reset() { state.shine = 0; set.reset(); } };
}
