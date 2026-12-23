import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { shapesOf } from './paddy.js';
import { createPalms } from './plants.js';
import { TAU, chance, createInstances, createPropSet, createReaction, lambert, shapeOf } from './props.js';
import { createSackPile } from './sacks.js';
import { ROAD } from './village.js';

// The harbour (scene 7) in the orange light of late afternoon: a stone quay along the sea,
// the road and the warehouses behind it, a lighthouse on its breakwater, islands far away.
export const QUAY = Object.freeze({ edge: -3.2, back: 9, water: -1.15, crane: Object.freeze([6.2, -2]), jib: 8.6, truck: Object.freeze([8.85, 3.1]), pickup: Object.freeze([2.4, -1.4]), containers: Object.freeze([-7.6, -.6]), pelican: Object.freeze([-2.5, -2.6]), baskets: Object.freeze([3.3, 2.1]), boat: Object.freeze([-9.5, -7]), buoy: Object.freeze([6.4, -8.4]), lighthouse: Object.freeze([-23, -25]), fisher: Object.freeze([-4.2, -3.0]) });
const Q = QUAY, lerp = (a, b, k) => a + (b - a) * k, near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
/** The height the camera must clear. */
export const quayGround = (x, z) => (near(x, z, Q.crane, 1.3) ? 3.4 : Math.abs(x - Q.truck[0] + .2) < 2.9 && Math.abs(z - Q.truck[1]) < 1.3 ? 2.7 : Math.abs(x - Q.containers[0]) < 2 && Math.abs(z - Q.containers[1]) < 1.8 ? 2.9 : near(x, z, Q.fisher, .9) ? 1.6 : near(x, z, Q.pelican, .6) ? 2 : near(x, z, Q.baskets, .9) ? .9 : z < Q.edge ? 0 : .1);

function buildPlace(THREE, scene, kit) {
  const { mesh, matte } = kit, place = addGroup(THREE, scene, 'Harbour'), [part, ball, pipe] = shapesOf(THREE, kit)(place), stone = 0xc8b8a4, deep = Q.back - Q.edge;
  // The quay: big paving stones, a kerb, tyres along the wall, bollards.
  part(0xa89a88, 0, -1.62, (Q.edge + Q.back) / 2, 116, 3, deep); const slabs = createInstances(THREE, place, 'Paving stones', new THREE.BoxGeometry(1.94, .1, 1.94), matte(0xffffff), 32 * 6); for (let i = 0; i < 32 * 6; i++) { slabs.put(i, [-31 + i % 32 * 2, -.07, Q.edge + 1.35 + Math.floor(i / 32) * 2]); slabs.color(i, [0xd8c8b0, 0xccbca6, 0xe0d2bc, 0xc4b49e][Math.floor(chance(i) * 4)]); }
  part(0xe8dcc8, 0, .02, Q.edge + .16, 116, .24, .34); const tyres = createInstances(THREE, place, 'Quay tyres', new THREE.TorusGeometry(.34, .13, 7, 14), matte(0x33363f), 18); for (let i = 0; i < 18; i++) tyres.put(i, [-25.5 + i * 3, -.55, Q.edge - .1]);
  for (let i = 0; i < 9; i++) { const x = -20.4 + i * 5.1; pipe(0x35547a, x, .3, Q.edge + .5, .16, .2, .5, 12); ball(0x35547a, x, .58, Q.edge + .5, .24, .1, .24); }
  // Land, road, warehouses, palms.
  part(0xd8c090, 0, -.62, 34, 116, 1, 50); part(0x8c8a90, 0, -.08, ROAD.z, 116, .1, ROAD.half * 2); const lines = createInstances(THREE, place, 'Road lines', new THREE.BoxGeometry(1.5, .02, .12), matte(0xfaf4e4), 30); for (let i = 0; i < 30; i++) lines.put(i, [-56 + i * 3.86, -.02, ROAD.z]);
  const greens = [0x9cc05a, 0x84b04e, 0xb8cc68], tufts = createInstances(THREE, place, 'Grass tufts', new THREE.ConeGeometry(.2, .6, 4).translate(0, .3, 0), matte(0xffffff), 160); for (let i = 0; i < 160; i++) { tufts.put(i, [(chance(i) - .5) * 80, -.13, 13.6 + 22 * chance(i + 300) ** 1.6], .7 + .8 * chance(i + 7)); tufts.color(i, greens[i % 3]); }
  [[-19, 0xe87a5a], [-9.5, 0x5aa8b8], [0, 0xf0b850], [9.5, 0xc86a78], [19, 0x7aa868]].forEach(([x, tint], i) => { // warehouses with round roofs and big doors
    const z = 19, roof = matte([0x8a5a4a, 0x6a6a7a][i % 2]); part(tint, x, 2, z, 8, 4.2, 7); part(0xfff2dc, x, 4.1, z - 3.52, 8.1, .3, .1); mesh(new THREE.CylinderGeometry(1, 1, 7.4, 20, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), roof, x, 4.1, z, 4.2, 1.7, 1, place); part(0x7a4a34, x, 1.4, z - 3.54, 3, 2.9, .12); for (let n = 0; n < 5; n++) part(0x935c40, x - 1.2 + n * .6, 1.4, z - 3.62, .08, 2.8, .06); for (const s of [-1, 1]) { part(0xfff2dc, x + s * 2.8, 2.3, z - 3.54, 1.2, 1.3, .1); part(0xffe08a, x + s * 2.8, 2.3, z - 3.6, 1, 1.1, .08); }
  });
  const palms = createPalms(THREE, place, kit, [[-14.3, 14.2, 6.6], [-4.8, 14, 7.2], [4.8, 14.2, 6.4], [14.3, 14, 7.4], [-25, 14.4, 7], [25, 14.2, 6.8]]);
  for (const [x, z, r, h] of [[-30, 40, 16, 9], [4, 46, 20, 12], [34, 42, 17, 8]]) mesh(new THREE.ConeGeometry(r, h, 12), matte(0xa8b868), x, h / 2 - 1, z, 1, 1, .7, place);
  // The breakwater with its lighthouse, islands in the haze.
  const [lx, lz] = Q.lighthouse; for (let i = 0; i < 26; i++) { const u = i / 25; mesh(kit.round, matte([0x9a8a80, 0x847670, 0xb0a090][i % 3]), lerp(-44, lx + 1.5, u), Q.water + .1, lerp(-10, lz, u) + chance(i) - .5, 1.5 + .7 * chance(i + 4), .9 + .5 * chance(i + 9), 1.4, place); } pipe(0xa89a88, lx, Q.water + .5, lz, 2.6, 3, 1.4, 16);
  const haze = lambert(THREE, 0xb888a0, { emissive: 0x6a4458, fog: false }); for (const [x, z, r, h] of [[-46, -72, 16, 9], [-22, -80, 13, 6], [38, -74, 20, 13], [58, -58, 13, 7]]) mesh(new THREE.ConeGeometry(r, h, 9), haze, x, h / 2 - 2, z, 1, 1, .5, place);
  return palms;
}

/** The sea: long soft waves, and golden glints on the way to the sun. */
function createSea(THREE, scene) {
  const wide = 58, long = 44, geometry = new THREE.PlaneGeometry(150, 92, wide, long).rotateX(-Math.PI / 2), at = geometry.attributes.position, sea = new THREE.Mesh(geometry, lambert(THREE, 0x4a9ac0, { emissive: 0x2c3050 })); sea.name = 'Sea'; sea.frustumCulled = false; sea.position.set(0, Q.water, Q.edge - 45.9); scene.add(sea);
  const glints = createInstances(THREE, scene, 'Sun glints', new THREE.BoxGeometry(1, .03, .12), new THREE.MeshBasicMaterial({ color: 0xffd890 }), 90); let time = 0;
  const wave = (x, z, t) => .09 * Math.sin(x * .55 + t * 1.1) + .08 * Math.sin(z * .7 - t * .9 + x * .2);
  const api = { wave: (x, z) => Q.water + wave(x, z, time),
    update(dt) { time += dt; for (let i = 0; i < at.count; i++) at.setY(i, wave(at.getX(i), at.getZ(i) + sea.position.z, time)); at.needsUpdate = true;
      for (let i = 0; i < 90; i++) { const u = (i + chance(i)) / 90, z = -7 - 62 * u, x = .27 * z + (chance(i + 100) - .5) * (3 + 11 * u); glints.put(i, [x, Q.water + .2, z], [Math.max(.05, (.7 + 1.6 * u) * (.5 + .5 * Math.sin(time * (1 + chance(i + 50)) + i))), 1, 1 + 2 * u]); } },
    reset() { time = 0; api.update(0); } };
  return api;
}

/** The harbour crane. State: `yaw` and `reach` of the jib, `hook` the height of its hook. */
function createCrane(THREE, scene, kit) {
  const [cx, cz] = Q.crane, crane = addGroup(THREE, scene, 'Harbour crane', cx, 0, cz), [part, , pipe] = shapesOf(THREE, kit)(crane), sun = 0xffb83a, dark = 0x35404e, red = 0xe8503c, H = Q.jib, { mesh, box, matte } = kit;
  for (const x of [-.75, .75]) for (const z of [-.75, .75]) { part(sun, x, 1, z, .2, 2, .2); part(dark, x, .12, z, .4, .24, .4); } part(sun, 0, 2, 0, 1.9, .24, 1.9); pipe(dark, 0, 2.24, 0, .7, .7, .3, 18);
  const top = addGroup(THREE, crane, 'Crane top'), [plate, bead, rod] = shapesOf(THREE, kit)(top); for (const x of [-.36, .36]) for (const z of [-.36, .36]) plate(sun, x, 5.4, z, .13, 6.2, .13); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const y = 2.8 + i * .86; plate(sun, s * .36, y, 0, .07, .07, .74); plate(sun, 0, y, s * .36, .74, .07, .07); const brace = plate(0xe8a02a, s * .36, y + .43, 0, .05, 1.1, .05); brace.rotation.x = (i % 2 ? 1 : -1) * .7; }
  plate(red, .95, 3.4, .1, 1.05, 1.3, 1.3); plate(0xbfe8f8, .95, 3.6, .78, .8, .7, .06); plate(0xbfe8f8, 1.5, 3.6, .1, .06, .7, .9); plate(0xfff2dc, .95, 4.1, .1, 1.2, .12, 1.45); // the cab
  for (const s of [-1, 1]) plate(sun, s * .3, H, 3.4, .12, .14, 13); for (let i = 0; i < 16; i++) plate(0xe8a02a, 0, H, -2.6 + i * .82, .6, .07, .07); plate(sun, 0, H + .75, 2.6, .1, .1, 9.4); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const strut = plate(0xe8a02a, s * .15, H + .38, -1.8 + i * .98, .05, .86, .05); strut.rotation.z = s * .38; } plate(dark, 0, H - .5, -2.6, 1.1, 1, 1); bead(red, 0, H + .25, 9.9, .16); rod(dark, 0, 9.3, 0, .06, .06, 1.2); bead(red, 0, 9.95, 0, .13);
  const trolley = addGroup(THREE, top, 'Crane trolley'), rope = addGroup(THREE, top, 'Crane rope'), hook = addGroup(THREE, top, 'Crane hook'); mesh(box, matte(dark), 0, H - .16, 0, .8, .2, .5, trolley); for (const s of [-1, 1]) mesh(box, matte(0x4a4440), s * .1, -.5, 0, .035, 1, .035, rope); mesh(box, matte(red), 0, .22, 0, .42, .3, .24, hook); mesh(new THREE.TorusGeometry(.13, .045, 7, 16, Math.PI * 1.5).rotateZ(Math.PI * .9), matte(dark), 0, 0, 0, 1, 1, 1, hook);
  const state = { object: crane, yaw: 0, reach: 5, hook: 5,
    /** The jib's pose that brings the hook over (x, z) at height y; `turns` picks the way round. */
    over: ([x, z], y, turns = 0) => ({ yaw: Math.atan2(x - cx, z - cz) + turns * TAU, reach: Math.hypot(x - cx, z - cz), hook: y }),
    set({ yaw, reach, hook: y }) { Object.assign(state, { yaw, reach, hook: y }); },
    get at() { return [cx + Math.sin(state.yaw) * state.reach, state.hook, cz + Math.cos(state.yaw) * state.reach]; },
    show() { top.rotation.y = state.yaw; trolley.position.z = hook.position.z = rope.position.z = state.reach; hook.position.y = state.hook; rope.position.y = H - .2; rope.scale.y = H - .2 - state.hook - .3; } };
  return state;
}
/** From pose a to pose b in one lift: up to `high`, across, and down (u 0..1). */
export function haul(a, b, u, high) {
  const go = (from, to) => smooth(Math.max(0, Math.min(1, (u - from) / (to - from)))), k = go(.2, .8), up = go(0, .34), down = go(.68, 1);
  return { yaw: lerp(a.yaw, b.yaw, k), reach: lerp(a.reach, b.reach, k), hook: u < .5 ? lerp(a.hook, high, up) : lerp(high, b.hook, down) };
}

export const SEAT = 2.4; // the seat of the swing hangs this far below the hook
export const SLING = 2.3; // the hook is this far above the bottom of a net
/** A net full of rice sacks on a small pallet; `hang` shows the ropes to the hook. */
function createNet(THREE, scene, kit, name) {
  const { mesh, box, matte } = kit, net = addGroup(THREE, scene, name), ropes = addGroup(THREE, net, `${name} ropes`), pile = createSackPile(THREE, net, 7, `${name} sacks`), rope = matte(0x8a6a3c), up = new THREE.Vector3(0, 1, 0);
  for (const z of [-.5, .5]) mesh(box, matte(0xc08850), 0, .05, z, 1.9, .1, .16, net); for (let i = 0; i < 5; i++) mesh(box, matte(0xd8a864), -.76 + i * .38, .12, 0, .3, .05, 1.3, net);
  for (let i = 0; i < 7; i++) { const layer = i < 4 ? 0 : i < 6 ? 1 : 2; pile.put(i, layer === 0 ? [i % 2 ? .48 : -.48, .15, i < 2 ? .32 : -.32] : layer === 1 ? [0, .55, i === 4 ? .32 : -.32] : [0, .95, 0]); }
  const cord = (parent, from, to) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), one = mesh(box, rope, 0, 0, 0, .045, a.distanceTo(b), .045, parent); one.position.copy(a).add(b).multiplyScalar(.5); one.quaternion.setFromUnitVectors(up, b.sub(a).normalize()); };
  const ring = s => [[-s, -s * .62], [0, -s * .7], [s, -s * .62], [s, s * .62], [0, s * .7], [-s, s * .62]]; const low = ring(1.02).map(([x, z]) => [x, .14, z]), middle = ring(1.04).map(([x, z]) => [x, .62, z * 1.02]), high = ring(.62).map(([x, z]) => [x, 1.3, z]);
  for (let i = 0; i < 6; i++) { const n = (i + 1) % 6; cord(net, low[i], middle[i]); cord(net, middle[i], middle[n]); cord(net, middle[i], high[i]); cord(net, high[i], high[n]); cord(net, low[i], middle[n]); cord(ropes, high[i], [0, SLING, 0]); }
  return { object: net, size: 1, hang: false, show(at, size = 1, hang = false) { net.visible = size > .01; net.position.set(...at); net.scale.setScalar(Math.max(.001, size)); ropes.visible = hang; } };
}

/** The big rice ship; its bow points to -x and its middle is at the origin of `object`. */
function createShip(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Rice ship'), hull = addGroup(THREE, object, 'Ship hull'), [part, ball, pipe] = shapesOf(THREE, kit)(hull), navy = 0x2f5a8a, white = 0xfffaf0, red = 0xd8483c, sun = 0xffc23a, wood = 0xc8905c;
  const body = (grow, y0, y1, tint) => { const outline = new THREE.Shape([[-9 - grow, 0], [-7.2, 1.35 + grow], [-5, 2.05 + grow], [7.6, 2.05 + grow], [8.6 + grow, 1.2], [8.6 + grow, -1.2], [7.6, -2.05 - grow], [-5, -2.05 - grow], [-7.2, -1.35 - grow]].map(([x, z]) => new THREE.Vector2(x, z))); mesh(new THREE.ExtrudeGeometry(outline, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2), matte(tint), 0, y0, 0, 1, 1, 1, hull); };
  body(0, -1, .5, red); body(.1, .5, .72, white); body(.16, .72, 2.5, navy); body(.26, 2.5, 2.68, white); body(.02, 2.68, 2.74, wood);
  for (const [x0, x1] of [[-6.8, -4.6], [2.6, 8.2]]) for (const s of [-1, 1]) { part(white, (x0 + x1) / 2, 3.32, s * 2, x1 - x0, .07, .07); for (let i = 0; i <= 4; i++) part(white, lerp(x0, x1, i / 4), 3.02, s * 2, .06, .62, .06); }
  part(0x9a5a34, -.7, 2.86, 0, 5, .3, 3.1); part(0x4a3428, -.7, 3.03, 0, 4.4, .06, 2.5); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) ball(white, -5.2 + i * 1.1, 1.75, s * 2.22, .2, .2, .05); // hold and portholes
  part(white, 5.4, 3.9, 0, 4, 2.3, 3.3); part(sun, 5.4, 5.1, 0, 4.2, .16, 3.5); part(white, 4.9, 5.95, 0, 2.6, 1.6, 2.9); part(navy, 4.9, 6.82, 0, 2.9, .16, 3.2); part(0x8ad0ec, 3.58, 6.1, 0, .08, .7, 2.4); for (const s of [-1, 1]) { part(0x8ad0ec, 4.9, 6.1, s * 1.46, 1.9, .7, .06); for (let i = 0; i < 3; i++) ball(0x8ad0ec, 4.2 + i * 1.2, 4.1, s * 1.66, .3, .3, .05); mesh(new THREE.TorusGeometry(.26, .09, 7, 16), matte(red), 7, 3.9, s * 1.7, 1, 1, 1, hull); }
  pipe(red, 6.9, 6.3, 0, .55, .62, 2.6, 16); pipe(white, 6.9, 6.7, 0, .6, .62, .5, 16); pipe(0x2a2e38, 6.9, 7.65, 0, .57, .57, .22, 16); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ball(sun, 6.9 + (i - 2) * .1, 6.68 + .05 * (2 - Math.abs(i - 2)), s * .62, .04, .12, .04);
  pipe(white, -5.6, 4.9, 0, .09, .13, 4.4); part(white, -5.6, 6.2, 0, .1, .1, 1.8); const flags = [red, sun, 0x5ac88a, 0x4a9ae0].map(tint => lambert(THREE, tint, { side: THREE.DoubleSide })); for (let i = 0; i < 8; i++) { const u = (i + .5) / 8, x = lerp(-5.6, -8.9, u), y = lerp(7, 3.1, u) - .5 * 4 * u * (1 - u); mesh(shapeOf(THREE, [[-.2, 0, 0], [.2, 0, 0], [0, -.4, 0]]), flags[i % 4], x, y, 0, 1, 1, 1, hull); }
  const hold = createSackPile(THREE, hull, 18, 'Sacks in the hold'), smoke = createInstances(THREE, scene, 'Ship smoke', new THREE.IcosahedronGeometry(.4, 1), lambert(THREE, 0xfff2e8, { emissive: 0x70584c }), 9), foam = createInstances(THREE, scene, 'Ship wake', new THREE.IcosahedronGeometry(.4, 1).scale(1, .3, 1), lambert(THREE, 0xffffff, { emissive: 0x707478 }), 24);
  let time = 0, puff = 0;
  const ship = { object, hull, x: 0, z: -7.7, yaw: 0, stowed: 0, steam: 0, moving: 0, hop: 0,
    update(dt) {
      time += dt; puff += dt * (.18 + .3 * ship.steam); object.position.set(ship.x, Q.water + .1 + .06 * Math.sin(time * .8), ship.z); object.rotation.y = ship.yaw; hull.rotation.x = .012 * Math.sin(time * .7) + .03 * ship.hop * Math.sin(time * 3); hull.rotation.z = .008 * Math.sin(time * .55);
      for (let i = 0; i < 18; i++) { const size = i < 11 ? 1 : smooth(Math.max(0, Math.min(1, ship.stowed * 2 - (i - 11) * .14))); hold.put(i, [-2.2 + i % 4 * 1, 3.06 + Math.floor(i / 8) * .4, i % 8 < 4 ? .4 : -.4], 0, size); }
      const c = Math.cos(ship.yaw), s = Math.sin(ship.yaw); for (let i = 0; i < 9; i++) { const u = (puff + i / 9) % 1; smoke.put(i, [ship.x + 6.9 * c + 3 * u, Q.water + 7.9 + 3.6 * u, ship.z - 6.9 * s], Math.max(.0001, (.35 + .65 * ship.steam) * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (.6 + 1.7 * u))); }
      for (let i = 0; i < 24; i++) { const u = (time * .5 + i / 24) % 1, side = i % 2 ? 1 : -1, along = -8.6 + 19 * u; foam.put(i, [ship.x + along * c + side * s * 2, Q.water + .16, ship.z - along * s + side * (.6 + 2 * Math.min(1, u * 3) + 1.2 * u) * c], Math.max(.0001, ship.moving * Math.sin(Math.PI * u) * (1 + chance(i)))); }
    },
    reset() { time = puff = 0; Object.assign(ship, { x: 0, z: -7.7, yaw: 0, stowed: 0, steam: 0, moving: 0, hop: 0 }); ship.update(0); } };
  return ship;
}

export function createHarbour(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, own = shapesOf(THREE, kit), palms = buildPlace(THREE, scene, kit), sea = createSea(THREE, scene), crane = createCrane(THREE, scene, kit), ship = createShip(THREE, scene, kit), nets = [createNet(THREE, scene, kit, 'Rice net'), createNet(THREE, scene, kit, 'Second net')], { targets, prop, update, reset } = createPropSet(THREE, scene, sound), dark = 0x35404e, red = 0xe8503c, sun = 0xffc23a;
  const swing = addGroup(THREE, scene, 'Crane swing'); { const [part, ball] = own(swing); part(0xc8804a, 0, -SEAT, 0, 1, .1, .5); part(red, 0, -SEAT + .07, 0, .9, .05, .44); for (const s of [-1, 1]) { const line = part(0x8a6a3c, s * .27, -SEAT / 2, 0, .05, SEAT + .06, .05); line.rotation.z = s * .22; ball(sun, s * .5, -SEAT + .1, 0, .07); } }
  const horn = createReaction(() => sound('shiphorn')); targets.push({ id: 'ship', object: ship.object, hit: createHitBox(THREE, ship.object, { y: 4.5, radius: 4, name: 'Ship hit area' }), onTap: horn.onTap });
  prop('lighthouse', 'Lighthouse', Q.lighthouse, 0, { y: 6, radius: 3.4 }, 'shine', object => { // red and white, its beam sweeps the sea
    const [part, dot, pipe] = own(object); for (let i = 0; i < 5; i++) pipe(i % 2 ? 0xfffaf0 : red, 0, 1 + i * 1.7, 0, 1.45 - (i + 1) * .13, 1.45 - i * .13, 1.7, 18); pipe(dark, 0, 9.3, 0, 1.2, 1.2, .2, 18); pipe(0xfff2a8, 0, 10, 0, .6, .6, 1.2, 14); mesh(new THREE.ConeGeometry(.95, .9, 16), matte(red), 0, 11.05, 0, 1, 1, 1, object); dot(sun, 0, 11.6, 0, .16); part(0x7a4a34, 0, .8, 1.44, .7, 1.3, .2);
    const beam = addGroup(THREE, object, 'Lighthouse beam', 0, 10, 0), light = new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide, fog: false }); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(1.9, 15, 14, 1, true).rotateX(-Math.PI / 2 * s).translate(0, 0, s * 7.9), light, 0, 0, 0, 1, 1, 1, beam).name = 'Beam';
    let turn = 0; return (k, t, phase, dt) => { turn = dt ? turn + dt * (.35 + 1.8 * k) : 0; beam.rotation.y = turn; beam.scale.set(1 + .5 * k, 1 + .5 * k, 1); };
  }, { duration: 3.4 });
  prop('fishing-boat', 'Fishing boat', Q.boat, .35, { y: .6, radius: 2 }, 'toot', object => {
    const boat = addGroup(THREE, object, 'Fishing boat body'), [part, dot, pipe] = own(boat), corners = [], rim = [[-2.2, 0], [-1.2, .8], [1.6, .85], [1.9, 0], [1.6, -.85], [-1.2, -.8]]; rim.forEach(([x, z], i) => { const [X, Z] = rim[(i + 1) % 6], a = [x, i ? .8 : 1.15, z], b = [X, i === 5 ? 1.15 : .8, Z], c = [x * .75, -.3, z * .6], d = [X * .75, -.3, Z * .6]; corners.push(a, b, d, a, d, c); }); mesh(shapeOf(THREE, corners), lambert(THREE, 0x4ac0a8, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, boat);
    part(0xd8a864, 0, .45, 0, 3, .08, 1.3); part(0xfffaf0, .7, 1.2, 0, 1.1, 1.4, 1); part(red, .7, 1.96, 0, 1.4, .14, 1.3); part(0x8ad0ec, .13, 1.4, 0, .05, .5, .7); for (const s of [-1, 1]) part(0x8ad0ec, .7, 1.4, s * .51, .6, .5, .04); pipe(0x8a5a34, -.7, 1.6, 0, .05, .07, 2.4); dot(sun, -.7, 2.85, 0, .1); for (let i = 0; i < 4; i++) dot(0xff8a3a, -1.25 + i * .22, .6, .1 * (i % 2 ? 1 : -1), .16);
    return (k, t, phase) => { boat.position.y = Q.water + .18 + .07 * Math.sin(t * 1.1) + .35 * k * Math.max(0, Math.sin(phase * .6)) ** 2; boat.rotation.set(.05 * Math.sin(t * .9), 0, .04 * Math.sin(t * 1.2) + .12 * k * Math.sin(phase * .6)); };
  });
  prop('buoy', 'Bell buoy', Q.buoy, 0, { y: 0, radius: 1.1 }, 'bellbuoy', object => {
    const buoy = addGroup(THREE, object, 'Bell buoy body'), [part, dot, pipe] = own(buoy); pipe(red, 0, .1, 0, .75, .85, .5, 16); pipe(0xfffaf0, 0, .4, 0, .6, .74, .14, 16); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .8, bar = part(red, Math.sin(a) * .34, 1.15, Math.cos(a) * .34, .07, 1.5, .07); bar.rotation.set(-Math.cos(a) * .2, 0, Math.sin(a) * .2); } dot(sun, 0, 2, 0, .16); const bellGroup = addGroup(THREE, buoy, 'Buoy bell', 0, 1.6, 0); mesh(new THREE.CylinderGeometry(.08, .24, .36, 14), matte(sun), 0, -.2, 0, 1, 1, 1, bellGroup);
    return (k, t, phase) => { buoy.position.y = Q.water + .1 + .08 * Math.sin(t * 1.3); buoy.rotation.z = .1 * Math.sin(t * 1.1) + .3 * k * Math.sin(phase * .8); bellGroup.rotation.z = -.2 * Math.sin(t * 1.1) - .5 * k * Math.sin(phase * .8); };
  });
  prop('containers', 'Containers', Q.containers, .1, { y: 1.4, radius: 1.7 }, 'knock', object => { // a parrot looks out of the top one
    const block = (tint, x, y, z, w) => { const [part] = own(object); part(tint, x, y, z, w, 1.3, 1.4); for (let i = 0; i < Math.round(w / .3); i++) part(new THREE.Color(tint).multiplyScalar(.86).getHex(), x - w / 2 + .15 + i * .3, y, z + .71, .1, 1.1, .05); }; block(0x4a9ab8, 0, .67, 0, 3.2); block(0xe87a4a, -.2, .67, -1.5, 3.2); const top = addGroup(THREE, object, 'Top container', .1, 1.33, 0), [part] = own(top); part(0xf0b83c, 0, .66, 0, 2.6, 1.3, 1.36); for (let i = 0; i < 8; i++) part(0xd8a02c, -1.1 + i * .3, .66, .7, .1, 1.1, .05);
    const bird = addGroup(THREE, object, 'Parrot', .7, 2.62, .2), put = (parent, tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, parent); put(bird, 0xe8403c, 0, .26, 0, .15, .24, .15); put(bird, 0xe8403c, 0, .55, .03, .13); put(bird, 0xffd24a, 0, .52, .16, .05, .07, .08); put(bird, 0x3a78d8, 0, .06, -.2, .06, .06, .24); for (const s of [-1, 1]) { put(bird, 0xffffff, s * .09, .58, .09, .04); put(bird, 0x1a1a20, s * .105, .58, .115, .02); } const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Parrot wing', s * .13, .4, 0); put(wing, 0x3aa85a, s * .03, -.14, -.03, .05, .2, .11); return { wing, s }; });
    return (k, t, phase) => { top.position.y = 1.33 + .16 * k * Math.max(0, Math.sin(phase * .9)) ** 2; bird.position.y = 2.62 + .8 * smooth(k) + .06 * k * Math.sin(phase); bird.rotation.y = .4 * Math.sin(t * .8); for (const { wing, s } of wings) wing.rotation.z = s * k * (1.1 + .6 * Math.sin(phase * 1.2)); };
  });
  prop('pelican', 'Pelican', Q.pelican, .5, { y: 1.3, radius: .75 }, 'gull', object => { // sits on a post and swallows a fish
    const [part, , pipe] = own(object), put = (parent, tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, parent); pipe(0x8a6244, 0, .4, 0, .16, .18, .9, 10); part(0xfff2dc, 0, .86, 0, .36, .06, .36); const bird = addGroup(THREE, object, 'Pelican body', 0, .92, 0); put(bird, 0xfffaf0, 0, .3, -.04, .25, .23, .36); put(bird, 0xe8e0d4, 0, .34, -.38, .1, .06, .18); for (const s of [-1, 1]) { put(bird, 0xffa03a, s * .1, .05, .04, .05, .08, .07); }
    const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Pelican wing', s * .22, .4, 0); put(wing, 0xd8d4d0, s * .04, -.08, -.08, .06, .16, .32); put(wing, 0x4a4650, s * .05, -.12, -.3, .04, .09, .14); return { wing, s }; }), neck = addGroup(THREE, bird, 'Pelican neck', 0, .42, .2); put(neck, 0xfffaf0, 0, .16, .02, .08, .2, .09); put(neck, 0xfffaf0, 0, .38, .05, .12, .12, .13); for (const s of [-1, 1]) put(neck, 0x1a1a20, s * .1, .41, .1, .022); mesh(box, matte(0xffb03a), 0, .37, .4, .1, .04, .52, neck); const pouch = addGroup(THREE, neck, 'Pelican pouch', 0, .34, .16); put(pouch, 0xff8a4a, 0, -.05, .22, .06, .08, .25);
    return (k, t, phase) => { neck.rotation.x = .08 * Math.sin(t * .9) - .5 * k; neck.rotation.y = .4 * Math.sin(t * .45) * (1 - k); pouch.rotation.x = .35 * k * (1 + Math.sin(phase * .9)); for (const { wing, s } of wings) wing.rotation.z = s * k * (.9 + .5 * Math.sin(phase)); };
  });
  prop('baskets', 'Fish baskets', Q.baskets, -.3, { y: .5, radius: .85 }, 'plop', object => { // fish hop from one basket to the other
    const weave = lambert(THREE, 0xc8904c, { side: THREE.DoubleSide }), fish = createInstances(THREE, object, 'Fish', new THREE.IcosahedronGeometry(.13, 1).scale(1.7, .8, .5), lambert(THREE, 0xffffff), 12); for (const x of [-.5, .5]) { mesh(new THREE.CylinderGeometry(.42, .32, .46, 14, 1, true), weave, x, .23, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.42, .035, 6, 18).rotateX(Math.PI / 2), matte(0xe8b870), x, .46, 0, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(.38, .33, .04, 14), matte(0x8ac0d8), x, .3, 0, 1, 1, 1, object); }
    for (let i = 0; i < 12; i++) fish.color(i, [0x6ab0e0, 0xff9a5a, 0xc8d8e0][i % 3]); return (k, t, phase) => { for (let i = 0; i < 12; i++) { const a = i * 2.1, home = [(i % 2 ? .5 : -.5) + .2 * Math.sin(a), .4, .2 * Math.cos(a)], hop = Math.max(0, Math.sin(phase * .7 - i * .5)) ** 2 * k; fish.put(i, [home[0] * (1 - .5 * hop), home[1] + .9 * hop, home[2]], 1, [0, a, .9 * hop * Math.sin(a) + .1 * Math.sin(t * 3 + i)]); } };
  });
  return {
    targets, sea, crane, ship, nets, swing,
    update(dt) { palms.update(dt); sea.update(dt); update(dt); ship.hop = horn.step(dt); ship.update(dt); crane.show(); },
    reset() { palms.reset(); horn.reset(); reset(); sea.reset(); ship.reset(); },
  };
}

/** Three dolphins that leap out of the sea: `show(n)` with the seconds since they came, null hides them. */
export function createDolphins(THREE, scene, kit) {
  const { mesh, round, matte } = kit, pod = [0, 1, 2].map(i => {
    const object = addGroup(THREE, scene, 'Dolphin'), put = (tint, x, y, z, a, b, c, parent = object) => mesh(round, matte(tint), x, y, z, a, b, c, parent), blue = [0x5a9ad0, 0x6aaade, 0x4a88c0][i]; object.rotation.order = 'YXZ';
    put(blue, 0, 0, 0, .36, .36, .95); put(0xeaf4fa, 0, -.13, .06, .28, .26, .8); put(blue, 0, .04, .72, .26, .26, .32); put(blue, 0, -.04, 1.08, .1, .08, .24); put(blue, 0, .02, -.95, .13, .14, .4); for (const s of [-1, 1]) { put(0x1a1a20, s * .21, .09, .86, .035, .045, .035); put(blue, s * .36, -.16, .22, .28, .05, .14).rotation.z = -s * .5; put(blue, s * .22, .02, -1.32, .26, .04, .13).rotation.y = -s * .5; }
    mesh(new THREE.ConeGeometry(.17, .44, 4).rotateX(-.5), matte(blue), 0, .42, -.08, .4, 1, 1, object); return object;
  });
  const leap = 1.5, gap = 2.1;
  return { leap, gap, hide() { for (const one of pod) one.visible = false; },
    show(n, leaps) { pod.forEach((one, i) => { const u = (n - i * .28) / gap, round1 = Math.floor(u), k = (u - round1) * gap / leap, on = u >= 0 && round1 < leaps && k < 1, way = round1 % 2 ? -1 : 1; one.visible = on; if (!on) return; const x = way * lerp(-3.4, 3.4, k); one.position.set(x, Q.water - .9 + 4 * 3.9 * k * (1 - k), -5.6 - i * .75); one.rotation.set(-Math.atan2(3.9 * 4 * (1 - 2 * k), 6.8), way * Math.PI / 2, 0); }); } };
}

/** Paper lanterns that rise from the quay into the evening sky. */
export function createLanterns(THREE, scene) {
  const many = 30, glow = tint => new THREE.MeshBasicMaterial({ color: tint, fog: false }), papers = createInstances(THREE, scene, 'Paper lanterns', new THREE.CylinderGeometry(.24, .17, .5, 8), glow(0xffffff), many), rims = createInstances(THREE, scene, 'Lantern rims', new THREE.CylinderGeometry(.18, .18, .06, 8).translate(0, -.27, 0), glow(0xb8542c), many);
  for (let i = 0; i < many; i++) papers.color(i, [0xffb84a, 0xff9a4a, 0xffd878, 0xff8a6a][i % 4]);
  return { hide() { papers.mesh.visible = rims.mesh.visible = false; }, show(n, gone) {
    papers.mesh.visible = rims.mesh.visible = n > 0 && gone < 1;
    for (let i = 0; i < many; i++) { const start = i * .07, u = Math.max(0, n - start), a = i * 2.39996, r = 1.25 + 2.4 * Math.sqrt(i / many), size = smooth(Math.min(1, u / .7)) * (1 - smooth(gone)), at = [Math.sin(a) * r + .3 * Math.sin(n * .8 + i), .4 + (.2 + .12 * chance(i)) * Math.max(0, u - .6) ** 1.7, Math.cos(a) * r * (Math.cos(a) > 0 ? .55 : 1.2) - .16 * Math.max(0, u - 1) ** 1.5 + .2 * Math.cos(n * .7 + i)]; for (const one of [papers, rims]) one.put(i, at, Math.max(.0001, size), [.08 * Math.sin(n + i), a, .08 * Math.cos(n * 1.1 + i)]); }
  } };
}
