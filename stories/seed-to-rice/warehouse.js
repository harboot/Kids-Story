import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { shapesOf } from './paddy.js';
import { TAU, addLetters, chance, createInstances, createPropSet, createReaction, lambert, shapeOf } from './props.js';
import { LYING, createRiceSack, createSackPile, stackSpot } from './sacks.js';
import { createVehicle } from './vehicles.js';

// The rice warehouse (scene 5): a high steel hall, closed above, with a row of windows under
// the roof. Along the back runs the line: spout and scale, belt, sewing machine; the stack
// stands at the right, and a side door shows the truck that waits outside.
export const STORE = Object.freeze({
  half: 7, back: -6.2, front: 5, height: 7.2, lintel: 6.2, floor: 8.3, door: Object.freeze([-.6, 3.4]),
  fill: Object.freeze([-2.4, .22, -2.6]), belt: Object.freeze({ from: -1.4, to: 3.2, z: -2.6, y: .68 }), start: -1.05, sew: .5, end: 2.85,
  dial: Object.freeze([-3.75, -3.1]), stack: Object.freeze([5, -4.1]), stacked: 8, room: 12, shelf: Object.freeze([-6.2, -1.4]), hoist: Object.freeze([-4.6, 1.5]), dog: Object.freeze([2.35, 1.5]), truck: Object.freeze([8.75, 1.4]), clock: Object.freeze([1.4, 4.1]),
});
const W = STORE, nearTo = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
/** The height the camera must clear; the walls count as very high. */
export function storeGround(x, z) {
  if (z > W.front + .4) return .2;
  if (Math.abs(x) > W.half - .5 || z < W.back + .5) return W.height + 5;
  if (x > -3.4 && x < -1.4 && z < -2.1) return 5.2;
  if (x > W.belt.from && x < 3.6 && Math.abs(z - W.belt.z) < .8) return 2.3;
  return x < -5.4 && z < 1 ? 4 : nearTo(x, z, W.stack, 1.4) ? 2 : nearTo(x, z, W.dial, .8) ? 2.8 : nearTo(x, z, W.hoist, .8) ? 2.6 : nearTo(x, z, W.dog, .7) ? .9 : 0;
}

function buildHall(THREE, scene, kit) {
  const { mesh, box, matte } = kit, hall = addGroup(THREE, scene, 'Warehouse'), [part, ball, pipe] = shapesOf(THREE, kit)(hall), H = W.height, wide = W.half * 2, deep = W.front - W.back, mid = (W.front + W.back) / 2;
  const steel = 0xa8cce0, brick = 0xc87258, white = 0xfffaf0, navy = 0x35547a, sun = 0xffd24a, red = 0xe8604a;
  // A concrete floor with yellow lanes.
  part(0xb8b4ac, 0, -.112, (W.back + W.floor) / 2, wide + .7, .2, W.floor - W.back + .4);
  const slabs = createInstances(THREE, hall, 'Floor slabs', new THREE.BoxGeometry(1.96, .02, 2.02), matte(0xffffff), 49); for (let i = 0; i < 49; i++) { slabs.put(i, [-6 + i % 7 * 2, -.008, W.back + 1.05 + Math.floor(i / 7) * 2.07]); slabs.color(i, [0xd8d2c4, 0xccc8bc, 0xe0dacc][(i * 5 + (i >> 2)) % 3]); }
  for (const [x, z, w, d] of [[.9, -1.35, 7.4, .1], [3.85, .9, .1, 4.4], [6.65, .9, .1, 4.4], [-4.2, 3.4, .1, 3]]) part(sun, x, .008, z, w, .02, d);
  // Walls: brick below, ribbed steel above, a door on the right.
  const wall = (x, z, w, d, low = 0) => { const alongX = w > d; if (low < 1.4) { part(brick, x, .7, z, w, 1.4, d); part(white, x, 1.42, z, w + (alongX ? 0 : .06), .1, d + (alongX ? .06 : 0)); } const from = Math.max(low, 1.4); part(steel, x, (from + H) / 2, z, w - (alongX ? 0 : .04), H - from, d - (alongX ? .04 : 0)); };
  wall(0, W.back - .13, wide + .5, .25); wall(-W.half - .13, mid, .25, deep); const [d0, d1] = W.door; wall(W.half + .13, (W.back + d0) / 2, .25, d0 - W.back); wall(W.half + .13, (d1 + W.front) / 2, .25, W.front - d1); wall(W.half + .13, (d0 + d1) / 2, .25, d1 - d0, 3.5);
  for (const z of [d0, d1]) part(sun, W.half + .02, 1.75, z, .16, 3.5, .16); part(sun, W.half + .02, 3.5, (d0 + d1) / 2, .16, .16, d1 - d0 + .16); for (let i = 0; i < 4; i++) part(0xe4e8ec, W.half - .08 - i * .03, 3.62 + i * .16, (d0 + d1) / 2, .1, .15, d1 - d0); // a rolled-up door
  const ribs = []; for (let i = 0; i < 27; i++) ribs.push([-6.76 + i * .52, W.back + .02, 0]); for (let i = 0; i < 20; i++) { const z = W.back + .5 + i * .54; ribs.push([-W.half + .02, z, 1]); ribs.push([W.half - .02, z, 1]); }
  const rib = createInstances(THREE, hall, 'Steel ribs', new THREE.BoxGeometry(.1, H - 1.5, .06), matte(0x8cb4cc), ribs.length); ribs.forEach(([x, z, side], i) => { const low = side && x > 0 && z > d0 && z < d1; rib.put(i, [x, low ? (H + 4.3) / 2 : (H + 1.5) / 2, z], [1, low ? (H - 4.3) / (H - 1.5) : 1, 1], [0, side * Math.PI / 2, 0]); });
  const bricks = createInstances(THREE, hall, 'Bricks', new THREE.BoxGeometry(.4, .16, .03), matte(0xffffff), 90); for (let i = 0; i < 90; i++) { bricks.put(i, [-6.6 + 13.2 * chance(i), .15 + .21 * Math.floor(chance(i + 200) * 6), W.back + .005]); bricks.color(i, [0xd88468, 0xb8604a, 0xe09478][i % 3]); }
  for (const x of [-6.8, -2.3, 2.3, 6.8]) part(navy, x, H / 2, W.back + .16, .24, H, .24); for (const s of [-1, 1]) for (const z of [-2.6, 4]) part(navy, s * (W.half - .16), H / 2, z, .24, H, .24);
  // High windows and the light that falls through them.
  const pane = lambert(THREE, 0xbfeaff, { emissive: 0x5a9ab8 }); for (let i = 0; i < 6; i++) { const x = -5.5 + i * 2.2; part(white, x, 5.95, W.back + .04, 1.9, 1.2, .08); mesh(box, pane, x, 5.95, W.back + .07, 1.7, 1, .06, hall); part(white, x, 5.95, W.back + .11, .06, 1, .04); } for (let i = 0; i < 4; i++) { const z = -4.4 + i * 2.6; part(white, -W.half + .04, 5.95, z, .08, 1.2, 2); mesh(box, pane, -W.half + .07, 5.95, z, .06, 1, 1.8, hall); part(white, -W.half + .11, 5.95, z, .04, 1, .06); }
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff6d4, transparent: true, opacity: .11, depthWrite: false, side: THREE.DoubleSide, fog: false }); for (const x of [-5.5, -1.1, 3.3]) { const shaft = mesh(shapeOf(THREE, [[x - .8, 6.4, -6], [x + 1.6, .04, -.2], [x + 3.6, .04, -.2], [x - .8, 6.4, -6], [x + 3.6, .04, -.2], [x + .8, 6.4, -6]]), glow, 0, 0, 0, 1, 1, 1, hall); shaft.name = 'Light shaft'; shaft.renderOrder = 3; }
  // Closed ceiling on steel trusses.
  part(0xe8eef0, 0, H + .1, mid, wide + .5, .2, deep + .3); const beams = createInstances(THREE, hall, 'Truss bars', new THREE.BoxGeometry(1, .08, .08), matte(red), 5 * 16); for (let n = 0; n < 5; n++) { const z = W.back + 1.4 + n * 2.3; part(red, 0, H - .06, z, wide, .12, .16); part(red, 0, H - .72, z, wide, .1, .14); for (let i = 0; i < 16; i++) beams.put(n * 16 + i, [-6.56 + i * .875, H - .4, z], [1.05, 1, 1], [0, 0, i % 2 ? .65 : -.65]); }
  for (const [x, z] of [[-3.4, 2.1], [0, .2], [3.4, 2.1]]) { part(navy, x, H - 1, z, .03, .6, .03); mesh(new THREE.CylinderGeometry(.12, .4, .26, 14, 1, true), lambert(THREE, navy, { side: THREE.DoubleSide }), x, H - 1.36, z, 1, 1, 1, hall); mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xfff8d8 }), x, H - 1.44, z, .14, .12, .14, hall); }
  // The front: a round steel roof edge, the sign with rice ears, striped canopy, bollards.
  const F = W.front + .16; part(steel, 0, (W.lintel + H) / 2 + .1, F, wide + .5, H - W.lintel + .3, .26); part(navy, 0, W.lintel, F, wide + .6, .22, .36); mesh(new THREE.CylinderGeometry(1, 1, .26, 30, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matte(steel), 0, H + .22, F, W.half + .3, 1.9, 1, hall); mesh(new THREE.TorusGeometry(1, .02, 5, 40, Math.PI), matte(navy), 0, H + .22, F, W.half + .35, 1.95, 9, hall);
  mesh(new THREE.CylinderGeometry(1, 1, deep + .6, 26, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), lambert(THREE, 0x7ea8c0, { side: THREE.DoubleSide }), 0, H + .2, mid, W.half + .3, 1.88, 1, hall);
  part(navy, 0, H + .55, F + .17, 7.7, 1.3, .1); part(red, 0, H + .55, F + .22, 7.4, 1.04, .08); addLetters(kit, hall, 'RICE STORE', 0xfff6d8, 0, H + .55, F + .3, .165); for (const s of [-1, 1]) for (let n = 0; n < 8; n++) ball(sun, s * (4.25 + .25 * Math.sin(n * .3)) + (n % 2 ? .07 : -.07), H + .1 + n * .11, F + .2, .07, .1, .05);
  for (const s of [-1, 1]) { part(brick, s * (W.half - .1), W.lintel / 2, F, .56, W.lintel, .46); part(white, s * (W.half - .1), 1.2, F, .62, .14, .52); for (let i = 0; i < 3; i++) { pipe(i % 2 ? white : red, s * (W.half + .9), .16 + i * .28, W.front + 1.2, .14, .14, .28, 12); } ball(sun, s * (W.half + .9), .92, W.front + 1.2, .16); }
  for (let i = 0; i < 16; i++) part(i % 2 ? white : red, -6.56 + i * .875, W.lintel - .02, F + .5, .875, .06, .85).rotation.x = .3;
}

/** The line. State 0..1: `pour`, `weight`, `sew`; `speed` of the belt. */
function createLine(THREE, scene, kit) {
  const { mesh, box, matte } = kit, line = addGroup(THREE, scene, 'Filling line'), [part, ball, pipe] = shapesOf(THREE, kit)(line), navy = 0x35547a, steel = 0xc8d0d8, sun = 0xffd24a, red = 0xe8604a, dark = 0x343a46, green = 0x4ab088, B = W.belt, [fx, , fz] = W.fill;
  // Silo on four legs, its spout over the scale.
  for (const x of [-.8, .8]) for (const z of [-1.25, .1]) part(navy, fx + x, 1.6, fz - .3 + z, .12, 3.2, .12); part(navy, fx, 3.1, fz - .87, 1.8, .14, 1.5);
  pipe(green, fx, 4.15, fz - .87, .85, .85, 1.7, 20); pipe(steel, fx, 5.05, fz - .87, .5, .88, .2, 20); for (const y of [3.45, 4.85]) mesh(new THREE.TorusGeometry(.86, .035, 6, 26).rotateX(Math.PI / 2), matte(steel), fx, y, fz - .87, 1, 1, 1, line); part(0xf4ffff, fx, 4.15, fz - .03, .34, 1.1, .06); part(0xffffff, fx, 3.98, fz + .005, .26, .72, .04); // a glass that shows the rice
  mesh(new THREE.CylinderGeometry(.82, .2, .8, 20), matte(steel), fx, 2.7, fz - .87, 1, 1, 1, line); const neck = pipe(steel, fx, 2, fz - .43, .15, .17, 1.05, 14); neck.rotation.x = -.98; pipe(sun, fx, 1.6, fz, .18, .2, .34, 14); part(red, fx + .32, 1.72, fz, .34, .07, .07); ball(red, fx + .52, 1.72, fz, .07);
  // The scale: a low platform and a big dial.
  part(dark, fx, .06, fz, 1.06, .12, .9); part(steel, fx, .17, fz, .98, .08, .82); const [dx, dz] = W.dial;
  const belt = createInstances(THREE, line, 'Belt slats', new THREE.BoxGeometry(.2, .04, .74), matte(0xffffff), 21); for (let i = 0; i < 21; i++) belt.color(i, i % 4 ? 0x4a5464 : 0xffd24a);
  part(navy, (B.from + B.to) / 2, B.y - .1, B.z, B.to - B.from, .1, .7); for (const s of [-1, 1]) part(sun, (B.from + B.to) / 2, B.y - .06, B.z + s * .42, B.to - B.from + .1, .14, .06); for (const x of [-1.1, .5, 2.9]) for (const s of [-1, 1]) part(navy, x, .28, B.z + s * .34, .1, .56, .1); for (const x of [B.from, B.to]) pipe(steel, x, B.y - .08, B.z, .09, .09, .8, 12).rotation.x = Math.PI / 2;
  // Sewing arch over the belt: a head with a needle, and a spool of red thread.
  for (const s of [-1, 1]) part(red, W.sew, 1.25, B.z + s * .56, .26, 1.9, .14); part(red, W.sew, 2.2, B.z, .34, .24, 1.3); part(0xf08070, W.sew, 1.98, B.z, .5, .26, .5); part(sun, W.sew, 2.2, B.z + .66, .2, .14, .03);
  const needle = addGroup(THREE, line, 'Needle', W.sew, 1.84, B.z); mesh(new THREE.ConeGeometry(.03, .3, 8).rotateX(Math.PI), matte(steel), 0, -.12, 0, 1, 1, 1, needle); mesh(box, matte(dark), 0, .04, 0, .12, .08, .12, needle);
  const spool = addGroup(THREE, line, 'Thread spool', W.sew, 2.36, B.z - .2); mesh(new THREE.CylinderGeometry(.13, .13, .26, 14), matte(0xff5a6a), 0, .14, 0, 1, 1, 1, spool); for (const y of [.02, .28]) mesh(new THREE.CylinderGeometry(.19, .19, .03, 16), matte(0xf4e4c0), 0, y, 0, 1, 1, 1, spool); mesh(box, matte(0xffffff), .125, .14, 0, .03, .24, .03, spool);
  const object = addGroup(THREE, scene, 'Weighing dial', dx, 0, dz, .35), [plate, dot, tube] = shapesOf(THREE, kit)(object); plate(dark, 0, .06, 0, .8, .12, .6); plate(red, 0, .85, 0, .26, 1.5, .2); tube(red, 0, 2.05, 0, .66, .66, .26, 26).rotation.x = Math.PI / 2; tube(0xfffdf4, 0, 2.05, .14, .56, .56, .03, 26).rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) { const a = -2.3 + i * .575; plate(i > 5 ? green : dark, Math.sin(a) * .47, 2.05 + Math.cos(a) * .47, .165, .04, .1, .02).rotation.z = -a; }
  const hand = addGroup(THREE, object, 'Dial hand', 0, 2.05, .18); mesh(box, matte(red), 0, .17, 0, .05, .42, .02, hand); dot(dark, 0, 2.05, .19, .06, .06, .03);
  let run = 0, spin = 0, time = 0, shown = 0;
  const state = {
    dial: object, pour: 0, weight: 0, sew: 0, speed: 0,
    update(dt, extra = 0) {
      time += dt; run += dt * .9 * state.speed; spin += dt * 5 * state.sew; shown += Math.max(-1.9 * dt, Math.min(1.9 * dt, Math.max(state.weight, extra * (.5 + .5 * Math.sin(time * 4))) - shown));
      for (let i = 0; i < 21; i++) belt.put(i, [B.from + ((i * (B.to - B.from) / 21 + run) % (B.to - B.from)), B.y - .025, B.z]);
      needle.position.y = 1.84 - .16 * state.sew * Math.abs(Math.sin(time * 11)); spool.rotation.y = spin; hand.rotation.z = 2.3 - 3.7 * shown + .04 * Math.sin(time * 6) * shown;
    },
    reset() { run = spin = time = shown = 0; Object.assign(state, { pour: 0, weight: 0, sew: 0, speed: 0 }); state.update(0); },
  };
  return state;
}

export function createStore(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, own = shapesOf(THREE, kit); buildHall(THREE, scene, kit);
  const line = createLine(THREE, scene, kit), { targets, prop, update, reset } = createPropSet(THREE, scene, sound), sun = 0xffd24a, red = 0xe8604a, navy = 0x35547a, dark = 0x343a46, wood = 0xc08850;
  const weigh = createReaction(() => sound('ding')); targets.push({ id: 'dial', object: line.dial, hit: createHitBox(THREE, line.dial, { y: 1.7, radius: .85, name: 'Dial hit area' }), onTap: weigh.onTap });
  // The stack on its pallet: `count` sacks lie there, `grow(n)` is the size of sack n.
  const pallet = addGroup(THREE, scene, 'Pallet', W.stack[0], 0, W.stack[1]); for (const z of [-.6, 0, .6]) mesh(box, matte(wood), 0, .05, z, 2.1, .1, .14, pallet); for (let i = 0; i < 6; i++) mesh(box, matte(i % 2 ? 0xd8a864 : 0xcc9858), -.88 + i * .352, .13, 0, .3, .05, 1.5, pallet);
  const stack = createSackPile(THREE, scene, W.room, 'Stacked sacks'), sizes = new Array(W.room).fill(0);
  prop('shelf', 'Shelf of sacks', W.shelf, Math.PI / 2, { y: 2, radius: 1.7 }, 'hops', object => { // three floors of sacks and boxes
    const [part] = own(object); for (const x of [-2.1, 0, 2.1]) for (const z of [-.45, .45]) part(navy, x, 1.9, z, .1, 3.8, .1); for (const y of [.35, 1.55, 2.75]) { part(sun, 0, y, .45, 4.3, .12, .08); part(sun, 0, y, -.45, 4.3, .12, .08); part(wood, 0, y + .08, 0, 4.2, .05, .9); }
    const spots = []; [.46, 1.66, 2.86].forEach((y, floor) => [-1.55, -.55, .55, 1.55].forEach((x, i) => { if ((i + floor) % 4 === 3) { part(0xd8a864, x, y + .32, 0, .74, .64, .66); part(red, x, y + .32, .34, .76, .1, .02); } else { spots.push([x, y, floor + i]); if ((i + floor) % 3 === 0) spots.push([x, y + LYING.height, floor + i + 2]); } }));
    const pile = createSackPile(THREE, object, spots.length, 'Shelf sacks'); return (k, t, phase) => spots.forEach(([x, y, n], i) => pile.put(i, [x, y + .22 * k * Math.max(0, Math.sin(phase * .8 - n * .7)) ** 2, 0], 0, .98));
  });
  prop('hoist', 'Rope hoist', W.hoist, 0, { y: 1.6, radius: .95 }, 'creak', object => { // a sack goes up and comes down
    const [part, , pipe] = own(object); part(dark, 0, W.height - .85, 0, .5, .2, .3); pipe(sun, 0, W.height - 1.05, 0, .2, .2, .14, 16).rotation.x = Math.PI / 2; const load = addGroup(THREE, object, 'Hoisted sack'), rope = addGroup(THREE, object, 'Hoist rope', 0, W.height - 1.05, 0); mesh(box, matte(0xd8b888), 0, -.5, 0, .04, 1, .04, rope).name = 'Rope';
    const sack = createRiceSack(THREE, load, kit); Object.assign(sack, { fill: 1, closed: true, size: 1 }); sack.show(); mesh(new THREE.TorusGeometry(.1, .025, 6, 14), matte(dark), 0, 1.07, 0, 1, 1, 1, load);
    return (k, t) => { const y = .75 + 2.6 * smooth(k), swing = .05 * Math.sin(t * 1.1); load.position.set(Math.sin(swing) * 2, y, 0); load.rotation.z = -swing; rope.rotation.z = swing; rope.scale.y = W.height - 1.05 - y - 1.15; };
  }, { duration: 3.4 });
  prop('dog', 'Warehouse dog', W.dog, -.5, { y: .5, radius: .75 }, 'woof', object => { // guards the rice, mostly asleep on its feet
    const put = (parent, tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, parent), tan = 0xc88a4a, cream = 0xfff0d8, dog = addGroup(THREE, object, 'Dog'); dog.scale.setScalar(1.25);
    put(dog, tan, 0, .34, -.06, .19, .28, .2); put(dog, tan, 0, .16, -.16, .22, .17, .22); put(dog, cream, 0, .36, .08, .12, .2, .1); for (const s of [-1, 1]) { put(dog, tan, s * .1, .17, .14, .055, .18, .06); put(dog, cream, s * .1, .03, .19, .065, .04, .09); put(dog, tan, s * .2, .06, .02, .07, .06, .16); } mesh(new THREE.TorusGeometry(.13, .025, 6, 16).rotateX(Math.PI / 2), matte(red), 0, .56, .02, 1, 1, 1, dog); put(dog, sun, 0, .52, .16, .035);
    const head = addGroup(THREE, dog, 'Dog head', 0, .66, .06); put(head, tan, 0, .06, 0, .17, .16, .16); put(head, cream, 0, .01, .15, .085, .07, .1); put(head, 0x2a2228, 0, .045, .245, .032, .026, .02); for (const s of [-1, 1]) { put(head, 0x2a2228, s * .07, .1, .14, .022, .028, .014); put(head, 0xffffff, s * .064, .11, .152, .007); } const tongue = put(head, 0xff8a9a, 0, -.05, .2, .035, .05, .015); tongue.name = 'Dog tongue';
    const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Dog ear', s * .13, .16, -.01); put(ear, 0x9a6230, s * .02, -.07, 0, .05, .11, .07); return { ear, s }; }), tail = addGroup(THREE, dog, 'Dog tail', 0, .16, -.34); put(tail, tan, 0, .1, -.05, .045, .15, .045); put(tail, cream, 0, .23, -.07, .04, .06, .04);
    return (k, t, phase) => { const up = smooth(k); dog.position.y = .22 * up * Math.max(0, Math.sin(phase * .9)) ** 2; head.rotation.set(.1 * Math.sin(t * .9) - .25 * up, .25 * Math.sin(t * .5) * (1 - up), .22 * up * Math.sin(phase * .5)); tail.rotation.z = .35 * Math.sin(t * 2.4) * (1 - up) + .5 * up * Math.sin(phase); for (const { ear, s } of ears) ear.rotation.z = s * (.1 + .5 * up * Math.max(0, Math.sin(phase * .9))); };
  });
  prop('clock', 'Wall clock', [W.clock[0], W.back + .28], 0, { y: W.clock[1], radius: .85 }, 'ding', object => {
    const [part, dot, pipe] = own(object), y = W.clock[1]; pipe(navy, 0, y, .02, .8, .8, .12, 28).rotation.x = Math.PI / 2; pipe(0xfffdf4, 0, y, .08, .7, .7, .06, 28).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; part(i % 3 ? navy : red, Math.sin(a) * .58, y + Math.cos(a) * .58, .12, i % 3 ? .04 : .07, i % 3 ? .08 : .13, .02).rotation.z = -a; } dot(red, 0, y, .17, .06, .06, .03);
    const hands = [[.4, .055, .13], [.54, .035, .15]].map(([long, w, z]) => { const one = addGroup(THREE, object, 'Clock hand', 0, y, z); mesh(box, matte(navy), 0, long / 2, 0, w, long, .015, one); return one; }); let turn = 0;
    return (k, t, phase, dt) => { turn = dt ? turn + dt * (.03 + 3 * k) : 0; hands[0].rotation.z = -.9 - turn / 12; hands[1].rotation.z = -turn; };
  });
  const truck = createVehicle(THREE, scene, kit, 'truck', sound), cargo = createSackPile(THREE, truck.object, 6, 'Truck sacks'); truck.object.position.set(W.truck[0], 0, W.truck[1]); truck.object.rotation.y = Math.PI; for (let i = 0; i < 6; i++) cargo.put(i, [i % 2 ? .34 : -.34, .7 + (i > 3 ? LYING.height : 0), -1.6 + (i > 3 ? .5 : (i >> 1) * .98)], Math.PI / 2, .98); targets.push(truck);
  return {
    targets, line, sizes,
    update(dt) { const k = weigh.step(dt); update(dt); line.update(dt, k); truck.update(dt); sizes.forEach((size, n) => stack.put(n, stackSpot(W.stack, n), 0, size)); },
    reset() { weigh.reset(); reset(); line.reset(); truck.reset(); sizes.forEach((_, n) => { sizes[n] = n < W.stacked ? 1 : 0; }); },
  };
}
