import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createSack } from './harvest.js';
import { shapesOf } from './paddy.js';
import { TAU, addLetters, arc, chance, createInstances, createPropSet, lambert, shapeOf } from './props.js';

// The village rice mill (scene 4): a high hall under a closed ceiling, open to the front,
// with its gable and sign above the opening. The machine stands along the back: grain goes
// into the hopper, up the elevator, through the rollers; husks fly out at the window and
// white rice slides into the tub.
export const MILL = Object.freeze({
  half: 7, back: -6.2, front: 5, height: 7.2, lintel: 6, floor: 8.3,
  hopper: Object.freeze([-2.9, -2.25]), top: 1.02, huller: Object.freeze([0, -3.4]), tub: Object.freeze([2.9, -2]),
  mouth: Object.freeze([1.65, 4.55, -3.9]), window: Object.freeze([4.4, 4.5, -6.1]),
  sacks: Object.freeze([-5.3, .2]), cat: Object.freeze([-5.2, 1.25, .25]), controls: Object.freeze([5.3, -4.4]), husks: Object.freeze([3.3, -5.1]), trolley: Object.freeze([5.4, .9]), fan: Object.freeze([-5.2, 4.2]), doves: Object.freeze([3.6, 5.3, -1.6]),
});
const M = MILL, lerp = (a, b, k) => a + (b - a) * k, nearTo = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
/** The height the camera must clear; the walls count as very high. */
export function millGround(x, z) {
  if (z > M.front + .4) return .2;
  if (Math.abs(x) > M.half - .5 || z < M.back + .5) return M.height + 5;
  if (z < -2.3 && z > -4.4 && x > -3.7 && x < 2.2) return 5.8;
  return nearTo(x, z, M.hopper, .9) || nearTo(x, z, M.tub, .9) ? 1.2 : nearTo(x, z, M.sacks, 1.5) ? 1.7 : nearTo(x, z, M.controls, 1) ? 2.2 : nearTo(x, z, M.trolley, 1) ? 1.7 : 0;
}

function buildHall(THREE, scene, kit) {
  const { mesh, box, matte } = kit, hall = addGroup(THREE, scene, 'Mill hall'), [part, ball, pipe] = shapesOf(THREE, kit)(hall), H = M.height, wide = M.half * 2, deep = M.front - M.back, mid = (M.front + M.back) / 2;
  const cream = 0xfbe9c8, band = 0x4aa89a, wood = 0xa8703c, dark = 0x7a4c2a, white = 0xfffaf0, red = 0xd8553c, sun = 0xffd24a, tile = 0xc0583a;
  // Floor: warm boards that run on into the yard.
  part(0xc89a68, 0, -.112, (M.back + M.floor) / 2, wide + .7, .2, M.floor - M.back + .4);
  const boards = createInstances(THREE, hall, 'Floor boards', new THREE.BoxGeometry(.9, .02, 2.36), matte(0xffffff), 96); for (let i = 0; i < 96; i++) { const x = i % 16, z = Math.floor(i / 16); boards.put(i, [-6.97 + x * .93, -.008, M.back + 1.25 + z * 2.4 + (x % 2) * .02]); boards.color(i, [0xdcb07c, 0xd0a26c, 0xe6bc8a, 0xd8aa74][(x * 3 + z) % 4]); }
  // Walls: plaster over a painted band, posts, a rail; windows with sky and bright shafts of light.
  part(cream, 0, H / 2, M.back - .13, wide + .5, H, .25); part(band, 0, .6, M.back + .02, wide, 1.2, .06); part(white, 0, 1.24, M.back + .03, wide, .09, .09);
  for (const s of [-1, 1]) { part(cream, s * (M.half + .13), H / 2, mid, .25, H, deep); part(band, s * (M.half - .02), .6, mid, .06, 1.2, deep); part(white, s * (M.half - .03), 1.24, mid, .09, .09, deep); }
  for (let i = 0; i < 7; i++) part(wood, -6.85 + i * 2.283, H / 2, M.back + .1, .2, H, .2);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) part(wood, s * (M.half - .1), H / 2, M.back + 2.4 + i * 2.1, .2, H, .2);
  const pane = lambert(THREE, 0xa8e0fa, { emissive: 0x4a90b0 }), cloud = lambert(THREE, 0xffffff, { emissive: 0x808080 });
  const windowAt = (x, y, z, yaw, w = 1.5, h = 1.6, open = false) => { const frame = addGroup(THREE, hall, 'Mill window', x, y, z, yaw), put = (material, ...rest) => mesh(box, material, ...rest, frame); put(matte(white), 0, 0, .04, w + .24, h + .24, .08); put(pane, 0, 0, .07, w, h, .06); for (const [dx, dy, s] of [[-.3, .2, .17], [-.12, .26, .2], [.1, .2, .16], [.4, -.3, .13]]) mesh(kit.round, cloud, dx, dy, .1, s, s * .7, .02, frame); if (!open) { put(matte(white), 0, 0, .12, .07, h, .05); put(matte(white), 0, 0, .12, w, .07, .05); } put(matte(wood), 0, -h / 2 - .14, .16, w + .4, .08, .26); };
  windowAt(M.window[0], M.window[1], M.back, 0, 2, 1.7, true); windowAt(-3.4, 4.5, M.back, 0, 1.2, 1.5); for (const s of [-1, 1]) for (const z of [-2.75, 1.45, 3.55]) windowAt(s * M.half, 4, z, -s * Math.PI / 2);
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (const z of [-2.75, 1.45, 3.55]) { const shaft = mesh(shapeOf(THREE, [[6.9, 4.8, z - .7], [2.2, .03, z - .3], [2.2, .03, z + 1.6], [6.9, 4.8, z - .7], [2.2, .03, z + 1.6], [6.9, 4.8, z + .7]]), glow, 0, 0, 0, 1, 1, 1, hall); shaft.name = 'Light shaft'; shaft.renderOrder = 3; }
  // Closed ceiling with beams and roof trusses.
  part(0xd8a870, 0, H + .1, mid, wide + .5, .2, deep + .3); for (let i = 0; i < 6; i++) part(dark, 0, H - .13, M.back + .9 + i * 2, wide, .26, .22); for (const x of [-4.4, 0, 4.4]) part(wood, x, H - .32, mid, .2, .14, deep);
  // The front: gable, sign, posts, bunting and a tiled roof.
  const F = M.front + .16, rise = 2.6; part(cream, 0, (M.lintel + H) / 2 + .1, F, wide + .5, H - M.lintel + .3, .26); part(dark, 0, M.lintel - .02, F, wide + .6, .2, .36);
  mesh(new THREE.CylinderGeometry(1, 1, .26, 3).rotateX(Math.PI / 2).rotateZ(Math.PI), matte(cream), 0, H + .2 + rise / 3, F, (wide + .5) / 1.732, rise / 1.5, 1, hall);
  for (const s of [-1, 1]) { const slope = Math.atan2(rise, M.half + .25), long = Math.hypot(rise, M.half + .25) + .9, one = part(tile, s * (M.half + .7) / 2, H + .22 + rise / 2 - .1, mid + .2, long, .2, deep + 1.8); one.rotation.z = -s * slope; for (let i = 0; i < 13; i++) { const rib = part(0xd06a48, s * (M.half + .7) / 2, H + .34 + rise / 2 - .1, M.back - .5 + i * 1.02, long, .1, .16); rib.rotation.z = -s * slope; } }
  part(0xa04830, 0, H + rise + .32, mid + .2, .5, .24, deep + 1.9);
  for (const s of [-1, 1]) { part(wood, s * (M.half - .1), M.lintel / 2, F, .5, M.lintel, .42); part(red, s * (M.half - .1), .5, F, .56, 1, .48); part(sun, s * (M.half - .1), 1.05, F, .6, .12, .52); const brace = part(wood, s * (M.half - .85), M.lintel - .7, F, .18, 1.9, .2); brace.rotation.z = s * -.85; }
  part(dark, 0, H + .42, F + .17, 7, 1.5, .1); part(0x2f7a4a, 0, H + .42, F + .22, 6.7, 1.24, .08); addLetters(kit, hall, 'RICE MILL', 0xfff6d8, 0, H + .42, F + .3, .175);
  for (const s of [-1, 1]) for (let n = 0; n < 9; n++) ball(sun, s * (3.75 + .3 * Math.sin(n * .3)) + (n % 2 ? .07 : -.07), H - .1 + n * .1, F + .22, .07, .1, .05);
  const flags = createInstances(THREE, hall, 'Mill bunting', new THREE.CylinderGeometry(.2, .001, .36, 3).scale(1, 1, .12).translate(0, -.18, 0), matte(0xffffff), 30); for (let i = 0; i < 30; i++) flags.color(i, [red, sun, 0x4a9ae0, 0x5ac07a, 0xff8ab0][i % 5]);
  // Flower pots by the entrance, husks on the floor.
  for (const s of [-1, 1]) { pipe(0xc8693f, s * 7.75, .32, M.front + .9, .42, .3, .64, 14); for (let i = 0; i < 9; i++) ball([0xff7a9a, sun, 0xffffff][i % 3], s * 7.75 + Math.sin(i * 2.4) * .3, .84 + i % 2 * .12, M.front + .9 + Math.cos(i * 2.4) * .3, .12); ball(0x5ab05a, s * 7.75, .68, M.front + .9, .42, .24, .42); }
  const litter = createInstances(THREE, hall, 'Loose husks', new THREE.IcosahedronGeometry(.045, 0).scale(.6, .25, 1), lambert(THREE, 0xe0b45c), 150); for (let i = 0; i < 150; i++) litter.put(i, [-3.6 + 8 * chance(i + 3), .012, -2.2 + 3.4 * chance(i + 90) ** 2], .8 + .6 * chance(i), [0, i, 0]);
  // Lamps that swing a little.
  const lamps = [[-3.4, 1.6], [0, .4], [3.4, 1.6]].map(([x, z]) => { const lamp = addGroup(THREE, hall, 'Mill lamp', x, H - .3, z); mesh(box, matte(dark), 0, -.55, 0, .03, 1.1, .03, lamp); mesh(new THREE.CylinderGeometry(.09, .42, .28, 14, 1, true), lambert(THREE, 0x3f9a5c, { side: THREE.DoubleSide }), 0, -1.2, 0, 1, 1, 1, lamp); mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xfff4c0 }), 0, -1.28, 0, .13, .13, .13, lamp); return lamp; });
  return time => { lamps.forEach((lamp, i) => { lamp.rotation.z = .05 * Math.sin(time * 1.1 + i); }); for (let i = 0; i < 30; i++) { const u = (i + .5) / 30; flags.put(i, [lerp(-6.6, 6.6, u), M.lintel - .1 - .35 * Math.sin(Math.PI * (u * 3 % 1)), M.front + .42], 1, [.2 * Math.sin(time * 1.8 + i * .6), 0, 0]); } };
}

/** The machine. Its state (0..1): `power`, `gold` grain going up, `husk` flying out, `white` rice coming down, `fill` of the tub, `beat` a hop to the music. */
function createMachine(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, frame = addGroup(THREE, scene, 'Mill machine'), body = addGroup(THREE, frame, 'Huller', M.huller[0], 0, M.huller[1]), own = shapesOf(THREE, kit), [part, , pipe] = own(frame), [plate, knob, tube] = own(body);
  const teal = 0x2f9a94, light = 0x54bcb0, red = 0xd8553c, sun = 0xffd24a, steel = 0xc4ccd4, wood = 0xa8703c, dark = 0x3a4048, up = new THREE.Vector3(0, 1, 0);
  const pipeTo = (tint, a, b, r) => { const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), way = to.clone().sub(from), one = mesh(new THREE.CylinderGeometry(r, r, way.length(), 12), matte(tint), ...from.clone().add(to).multiplyScalar(.5).toArray(), 1, 1, 1, frame); one.quaternion.setFromUnitVectors(up, way.normalize()); return one; };
  // Hopper and elevator.
  const [hx, hz] = M.hopper; mesh(new THREE.CylinderGeometry(.66, .34, .56, 4, 1, true).rotateY(Math.PI / 4), lambert(THREE, 0xe8a03c, { side: THREE.DoubleSide }), hx, M.top - .28, hz, 1.1, 1, 1, frame); part(dark, hx, .3, hz, .56, .5, .56); part(wood, hx, .05, hz, .9, .1, .9); const pit = mesh(round, lambert(THREE, 0xffc83a, { emissive: 0x4a3000 }), hx, M.top - .22, hz, .42, .1, .38, frame); pit.name = 'Hopper grain';
  part(red, hx, 2.6, -3.45, 1, 5.2, .8); part(0xe87058, hx, 5.28, -3.45, 1.12, .3, .92); part(dark, hx, 2.7, -3.03, .62, 4.2, .06); for (const s of [-1, 1]) part(sun, hx + s * .36, 2.7, -3, .08, 4.3, .08); for (const y of [.52, 4.86]) part(sun, hx, y, -3, .8, .08, .08);
  const cups = createInstances(THREE, frame, 'Elevator cups', new THREE.BoxGeometry(.46, .16, .14), matte(steel), 9), loads = createInstances(THREE, frame, 'Lifted grain', new THREE.IcosahedronGeometry(1, 1).scale(.21, .09, .08), lambert(THREE, 0xffc83a, { emissive: 0x4a3000 }), 9);
  pipeTo(light, [hx + .3, 5.1, -3.45], [-.35, 3.55, -3.45], .17); pipeTo(sun, [hx + 1.25, 4.446, -3.45], [hx + 1.4, 4.342, -3.45], .2);
  // Huller: body, funnel, a window on the rollers, dials and lamps.
  plate(teal, 0, 1.35, 0, 2.2, 2.3, 1.2); plate(dark, 0, .12, 0, 2.4, .24, 1.4); plate(light, 0, 2.55, 0, 2.3, .14, 1.3); mesh(new THREE.CylinderGeometry(.72, .42, .8, 4).rotateY(Math.PI / 4), matte(sun), -.35, 3.02, -.05, 1, 1, 1, body); for (const s of [-1, 1]) plate(sun, s * 1.06, 1.35, .62, .1, 2.3, .05); plate(red, 0, 2.3, .62, 2.02, .16, .05);
  plate(dark, .2, 1.05, .61, 1.2, .95, .04); for (const [x, y, w, h] of [[.2, 1.55, 1.36, .08], [.2, .55, 1.36, .08], [-.44, 1.05, .08, 1], [.84, 1.05, .08, 1]]) plate(steel, x, y, .65, w, h, .08);
  const rollers = [-1, 1].map(s => { const roller = addGroup(THREE, body, 'Huller roller', .2 + s * .245, 1.08, .66); mesh(new THREE.CylinderGeometry(.23, .23, .1, 16).rotateX(Math.PI / 2), matte(0xf4ecdc), 0, 0, 0, 1, 1, 1, roller); for (let i = 0; i < 5; i++) mesh(box, matte(red), Math.sin(i * TAU / 5) * .13, Math.cos(i * TAU / 5) * .13, .055, .05, .05, .02, roller); return { roller, s }; });
  const inside = createInstances(THREE, body, 'Grain in the rollers', new THREE.IcosahedronGeometry(.03, 0).scale(.6, 1, .6), lambert(THREE, 0xffffff, { emissive: 0x303030 }), 26);
  const dials = [-.7, -.3].map((x, i) => { knob(0xffffff, x, 1.95, .62, .16, .16, .04); const needle = addGroup(THREE, body, 'Dial needle', x, 1.95, .67); mesh(box, matte(red), 0, .05, 0, .025, .13, .015, needle); return { needle, i }; });
  const lamps = createInstances(THREE, body, 'Mill lights', new THREE.IcosahedronGeometry(.07, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), 5), tint = new THREE.Color(), LIT = [0xff5a4a, 0xffb02e, 0xffe83a, 0x5ae06a, 0x5ab8ff]; for (let i = 0; i < 5; i++) lamps.put(i, [.1 + i * .2, 1.95, .64]);
  tube(steel, -.75, 1.05, .62, .2, .2, .06, 14).rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) plate(sun, -.75 + (i - 2) * .05, 1.02 + .03 * (2 - Math.abs(i - 2)), .66, .03, .2, .015).rotation.z = (2 - i) * .35; // badge: an ear of rice
  // Blower pipe towards the open window, and the slide to the tub.
  pipeTo(steel, [.75, 2.6, -3.7], [.75, 3.9, -3.9], .2); mesh(round, matte(steel), .75, 3.95, -3.9, .22, .22, .22, frame); pipeTo(steel, [.75, 3.95, -3.9], [M.mouth[0], M.mouth[1], M.mouth[2]], .2); pipeTo(sun, [M.mouth[0] - .1, M.mouth[1] - .065, M.mouth[2]], [M.mouth[0] + .05, M.mouth[1] + .035, M.mouth[2]], .25);
  const A = [1.08, 1.52, -3.05], B = [2.48, 1.02, -2.2], slide = addGroup(THREE, frame, 'Rice slide', (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2); slide.rotation.order = 'YXZ'; { const dx = B[0] - A[0], dz = B[2] - A[2], flat = Math.hypot(dx, dz), long = Math.hypot(flat, B[1] - A[1]); slide.rotation.set(Math.atan2(A[1] - B[1], flat), Math.atan2(dx, dz), 0); mesh(box, matte(steel), 0, -.05, 0, .42, .04, long, slide); for (const s of [-1, 1]) mesh(box, matte(light), s * .21, .03, 0, .04, .18, long, slide); }
  const [tx, tz] = M.tub; mesh(new THREE.CylinderGeometry(.68, .56, .72, 16, 1, true), lambert(THREE, 0xb87c44, { side: THREE.DoubleSide }), tx, .38, tz, 1, 1, 1, frame); mesh(new THREE.CylinderGeometry(.54, .54, .04, 16), matte(wood), tx, .05, tz, 1, 1, 1, frame); for (const [y, r] of [[.2, .605], [.58, .668]]) mesh(new THREE.TorusGeometry(r, .025, 5, 22).rotateX(Math.PI / 2), matte(dark), tx, y, tz, 1, 1, 1, frame);
  const pearl = lambert(THREE, 0xffffff, { emissive: 0x505058 }), heap = addGroup(THREE, frame, 'White rice heap', tx, .1, tz); mesh(new THREE.CylinderGeometry(.6, .57, .1, 16), pearl, 0, -.02, 0, 1, 1, 1, heap); mesh(new THREE.ConeGeometry(.6, .26, 16), pearl, 0, .16, 0, 1, 1, 1, heap);
  const slip = createInstances(THREE, frame, 'White rice', new THREE.IcosahedronGeometry(.036, 0).scale(.6, .6, 1.2), pearl, 110), leaps = createInstances(THREE, frame, 'Leaping rice', new THREE.IcosahedronGeometry(.036, 0).scale(.6, 1.2, .6), pearl, 70);
  const flying = createInstances(THREE, scene, 'Flying husks', new THREE.IcosahedronGeometry(.07, 0).scale(.55, .25, 1), lambert(THREE, 0xe8b850, { emissive: 0x3a2400 }), 120);
  // Wheels with belts: [x, y, radius, colour], all turning in one plane; [from, to, depth].
  const Z = -2.52, spec = [[-1.4, 1.35, .75, red], [-.9, 5.6, .5, sun], [.62, 3.3, .46, 0x4a9ae0], [1.75, 2.75, .36, 0x5ac07a]], wheels = spec.map(([x, y, r, color], n) => { const wheel = addGroup(THREE, frame, 'Mill wheel', x, y, Z); mesh(new THREE.TorusGeometry(r, .06, 6, 28), matte(color), 0, 0, 0, 1, 1, 1.8, wheel); for (let i = 0; i < 3; i++) mesh(box, matte(n % 2 ? wood : 0xf4ecdc), 0, 0, 0, .08, r * 1.95, .07, wheel).rotation.z = i * Math.PI / 3; mesh(new THREE.CylinderGeometry(.12, .12, .24, 12).rotateX(Math.PI / 2), matte(dark), 0, 0, 0, 1, 1, 1, wheel); return { wheel, r }; });
  part(wood, -1.4, .68, Z - .22, .16, 1.36, .12); part(wood, -.9, 6.1, Z - .22, .14, 1.5, .12); part(steel, .62, 3, Z - .26, .12, .8, .1); part(steel, 1.5, 2.6, Z - .3, .9, .12, .12);
  const stitches = []; [[0, 1, .06], [1, 2, -.06], [2, 3, .06]].forEach(([a, b, depth]) => { const [ax, ay, ar] = spec[a], [bx, by, br] = spec[b], long = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / long, ny = (bx - ax) / long; for (const s of [-1, 1]) { const from = [ax + s * nx * (ar + .07), ay + s * ny * (ar + .07)], to = [bx + s * nx * (br + .07), by + s * ny * (br + .07)], strap = part(0x6a4a34, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2, Z + depth, .05, Math.hypot(to[0] - from[0], to[1] - from[1]), .1), turn = -Math.atan2(to[0] - from[0], to[1] - from[1]); strap.rotation.z = turn; for (let i = 0; i < 6; i++) stitches.push({ from, to, turn, depth, way: s, u: i / 6 }); } });
  const marks = createInstances(THREE, frame, 'Belt stitches', new THREE.BoxGeometry(.07, .12, .115), matte(0xf4d8a0), stitches.length);
  let run = 0, spin = 0, time = 0;
  const machine = {
    power: 0, gold: 0, husk: 0, white: 0, fill: 0, beat: 0, lit: 0,
    update(dt) {
      const { power, gold, husk, white } = machine; time += dt; run += dt * (.12 + .55 * power) * Math.min(1, power * 4); spin += dt * 2.6 * power;
      wheels.forEach(({ wheel, r }, i) => { wheel.rotation.z = -spin * .9 / (r + .3) - i; }); stitches.forEach(({ from, to, turn, depth, way, u }, i) => { const k = (((u + way * spin * .22) % 1) + 1) % 1; marks.put(i, [lerp(from[0], to[0], k), lerp(from[1], to[1], k), Z + depth], 1, [0, 0, turn]); });
      const hop = machine.beat; body.scale.set(1 + .05 * hop, 1 - .06 * hop, 1 + .05 * hop); body.position.x = .008 * power * Math.sin(time * 14);
      for (const { roller, s } of rollers) roller.rotation.z = s * spin * 1.5; for (const { needle, i } of dials) needle.rotation.z = 1.1 - 2 * power + .1 * power * Math.sin(time * (3 + i));
      for (let i = 0; i < 9; i++) { const u = (run * .55 + i / 9) % 1, y = .75 + 3.95 * u, s = Math.max(.0001, smooth(Math.min(u, 1 - u) * 14)); cups.put(i, [hx, y, -2.96], s); loads.put(i, [hx, y + .09, -2.95], s * Math.max(.0001, smooth(gold * 1.5 - u * .5))); }
      for (let i = 0; i < 26; i++) { const u = (run * 1.5 + chance(i)) % 1, shown = chance(i + 40) < Math.min(gold, power) ? 1 : .0001; inside.put(i, [.2 + (u < .5 ? (chance(i + 9) - .5) * .3 * (1 - u * 1.7) : (chance(i + 9) - .5) * .6 * (u - .4)), 1.46 - .84 * u, .685], shown, [0, 0, i]); inside.color(i, tint.set(u < .5 ? 0xffc83a : 0xffffff)); } inside.mesh.instanceColor.needsUpdate = true;
      for (let i = 0; i < 5; i++) lamps.color(i, tint.set(LIT[i]).multiplyScalar(.45 + .55 * Math.max(machine.lit * (.5 + .5 * Math.sin(time * 9 - i * 1.25)), power * (.5 + .5 * Math.sin(time * 2.4 + i))))); lamps.mesh.instanceColor.needsUpdate = true;
      for (let i = 0; i < 120; i++) { const u = (time * (.42 + .1 * chance(i)) + chance(i + 7)) % 1, w = .1 + .7 * u, dx = (chance(i + 20) - .5) * w, dy = (chance(i + 50) - .5) * w; flying.put(i, [lerp(M.mouth[0], M.window[0], u) + dx, lerp(M.mouth[1], M.window[1], u) + arc(u, .45) + dy, lerp(M.mouth[2], M.window[2] + .12, u) + dx * .4], chance(i + 90) < husk ? 1 - .5 * u * u : .0001, [time * 3 + i, i, time * 2]); }
      for (let i = 0; i < 110; i++) { const u = (time * .8 + i / 110) % 1, side = (chance(i + 4) - .5) * .3, k = u / .68, fall = (u - .68) / .32, floor = .24 + .42 * machine.fill, at = u < .68 ? [lerp(A[0], B[0], k) + side * .5, lerp(A[1], B[1], k) + .02 + .04 * chance(i), lerp(A[2], B[2], k) - side * .8] : [lerp(B[0], tx, fall) + side * .5, lerp(B[1] + .03, floor, fall * fall), lerp(B[2], tz, fall) - side * .6]; slip.put(i, at, chance(i + 300) < white ? 1 : .0001, [i, i * 2, 0]); }
      heap.position.y = .1 + .44 * smooth(machine.fill); heap.scale.set(.9 + .13 * machine.fill, 1, .9 + .13 * machine.fill); heap.visible = machine.fill > .01;
      for (let i = 0; i < 70; i++) { const u = (time * 1.05 + chance(i + 600)) % 1, a = i * 2.4, r = .5 * u; leaps.put(i, [tx + Math.sin(a) * r, heap.position.y + .1 + arc(u, 1.1 + .7 * chance(i)), tz + Math.cos(a) * r], chance(i + 700) < machine.lit ? 1 : .0001, [u * 6, a, 0]); }
      pit.position.y = M.top - .3 + .12 * gold; pit.visible = gold > .02;
    },
    reset() { run = spin = time = 0; Object.assign(machine, { power: 0, gold: 0, husk: 0, white: 0, fill: 0, beat: 0, lit: 0 }); machine.update(0); },
  };
  machine.reset();
  return machine;
}

export function createMill(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, own = shapesOf(THREE, kit), swing = buildHall(THREE, scene, kit), machine = createMachine(THREE, scene, kit), { targets, prop, update, reset } = createPropSet(THREE, scene, sound), dark = 0x3a4048, red = 0xd8553c, sun = 0xffd24a, wood = 0xa8703c, steel = 0xc4ccd4;
  let beat = 0;
  const tiedSack = (parent, x, y, z, s = 1, yaw = 0) => { const sack = createSack(THREE, parent, kit); Object.assign(sack, { fill: 1, closed: true, size: s }); sack.object.position.set(x, y, z); sack.object.rotation.y = yaw; sack.show(); return sack.object; };
  prop('grain-sacks', 'Sacks of grain', M.sacks, 0, { y: .7, radius: 1.35 }, 'thump', object => { // Pak Tani's harvest, waiting its turn
    const pile = [[-.75, 0, -.5], [0, 0, -.6], [.72, 0, -.45], [-.4, 0, .25], [.36, 0, .3], [-.38, .8, -.35], [.4, .8, -.3]].map(([x, y, z], i) => ({ sack: tiedSack(object, x, y, z, 1, i), y, i }));
    return (k, t, phase) => { for (const { sack, y, i } of pile) sack.position.y = y * (1 + .1 * Math.max(k, beat)) + (.24 * k * Math.max(0, Math.sin(phase * .9 - i * .7)) ** 2 + .1 * beat); };
  });
  prop('cat', 'Mill cat', [M.cat[0], M.cat[2] + 1.15], .5, { y: M.cat[1], radius: .62 }, 'meow', object => { // asleep on a cushion beside the sacks; a tap makes it stretch and look
    const cat = addGroup(THREE, object, 'Cat', 0, .86, 0), put = (parent, tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, parent), fur = 0xf0983c, cream = 0xfff0d8; cat.scale.setScalar(1.15);
    mesh(box, matte(0xb87c44), 0, .36, 0, .95, .72, .8, object); for (const y of [.14, .58]) mesh(box, matte(0xd8a864), 0, y, .41, 1, .12, .04, object); mesh(round, matte(0xd8553c), 0, .75, 0, .44, .12, .38, object); const body = addGroup(THREE, cat, 'Cat body'); put(body, fur, 0, .15, -.08, .2, .16, .3); put(body, cream, 0, .1, .02, .16, .1, .22); for (const z of [-.24, -.1, .04]) put(body, 0xd07a28, 0, .22, z, .16, .1, .03); for (const s of [-1, 1]) put(body, cream, s * .11, .04, .2, .055, .045, .1);
    const head = addGroup(THREE, cat, 'Cat head', 0, .22, .2); put(head, fur, 0, .08, .04, .17, .15, .14); put(head, cream, 0, .03, .14, .08, .06, .06); put(head, 0xff8a9a, 0, .06, .2, .02, .016, .014); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.065, .13, 4), matte(fur), s * .1, .23, .03, 1, 1, .6, head); mesh(new THREE.ConeGeometry(.035, .08, 4), matte(0xffb0b0), s * .1, .22, .055, 1, 1, .5, head); for (const y of [-.01, .02]) mesh(box, matte(0xffffff), s * .15, .04 + y, .15, .13, .006, .006, head).rotation.z = s * y * 6; }
    const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, head, 'Cat eye', s * .07, .1, .155); put(eye, 0x7ad05a, 0, 0, 0, .034, .036, .02); put(eye, 0x1a1a20, 0, 0, .014, .012, .03, .012); return eye; }), tail = addGroup(THREE, cat, 'Cat tail', .1, .1, -.32); for (let i = 0; i < 7; i++) put(tail, i > 4 ? cream : fur, .06 * i, .02 + .012 * i * i, -.03 * i, .055);
    return (k, t, phase) => { const up = smooth(k); body.scale.set(1, 1 + .06 * Math.sin(t * 1.6) + .3 * up, 1); head.position.y = .2 + .16 * up; head.rotation.set(.35 * (1 - up), .2 * up * Math.sin(phase * .5), .12 * up * Math.sin(phase * .7)); for (const eye of eyes) eye.scale.y = .12 + .88 * up; tail.rotation.y = .25 * Math.sin(t * .9) + .4 * up * Math.sin(phase * .7); };
  });
  prop('controls', 'Control panel', M.controls, -.55, { y: 1.1, radius: 1.05 }, 'toot', object => { // lever, lamps, and a steam whistle
    const [part, ball, pipe] = own(object); part(0x4a78a8, 0, .85, 0, 1.5, 1.7, .5); part(0x6a9ac8, 0, 1.72, 0, 1.6, .1, .6); part(dark, 0, .08, 0, 1.6, .16, .6); part(0xf4ecdc, 0, 1.25, .26, 1.24, .7, .03);
    for (let i = 0; i < 4; i++) { ball([0xff6a5a, sun, 0x5ae07a, 0x5ab8ff][i], -.42 + i * .28, 1.44, .29, .075, .075, .04); part(dark, -.42 + i * .28, 1.18, .285, .05, .22, .02); part(red, -.42 + i * .28, 1.12 + (i * 3 % 4) * .045, .3, .1, .05, .03); } pipe(0xd8a040, .5, 2.05, 0, .07, .07, .6, 10); pipe(0xf0c050, .5, 2.42, 0, .11, .11, .2, 12); pipe(0xd8a040, .5, 2.56, 0, .02, .11, .1, 12);
    const lever = addGroup(THREE, object, 'Lever', -.2, .72, .3); mesh(box, matte(steel), 0, .22, 0, .06, .46, .06, lever); mesh(round, matte(red), 0, .48, 0, .09, .09, .09, lever);
    const steam = createInstances(THREE, object, 'Whistle steam', new THREE.IcosahedronGeometry(.13, 1), lambert(THREE, 0xffffff, { emissive: 0x808080 }), 9);
    return (k, t) => { lever.rotation.x = -.5 + 1.2 * Math.max(k, smooth(machine.power * 1.4)); for (let i = 0; i < 9; i++) { const u = (t * .9 + i / 9) % 1; steam.put(i, [.5 + .25 * u * Math.sin(i * 2), 2.65 + 1.1 * u, .1 * Math.cos(i * 2)], Math.max(.0001, k * Math.sin(Math.PI * u) * (.7 + .9 * u))); } };
  });
  prop('husk-pile', 'Pile of husks', M.husks, 0, { y: .45, radius: 1 }, 'breeze', object => { // light as feathers
    mesh(new THREE.ConeGeometry(1, .8, 16), matte(0xd8a848), 0, .4, 0, 1, 1, .8, object); mesh(new THREE.ConeGeometry(.6, .5, 14), matte(0xe8bc60), .7, .25, .2, 1, 1, .8, object);
    const flakes = createInstances(THREE, object, 'Husk flakes', new THREE.IcosahedronGeometry(.06, 0).scale(.55, .25, 1), lambert(THREE, 0xf0c868, { emissive: 0x3a2400 }), 90);
    return (k, t) => { for (let i = 0; i < 90; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / 90), u = (t * .6 + chance(i)) % 1; flakes.put(i, i < 40 ? [Math.sin(a) * q * .95, .8 * (1 - q * .95) + .02, Math.cos(a) * q * .76] : [Math.sin(a) * (.3 + u), .5 + arc(u, 1.6 * k), Math.cos(a) * (.3 + u) * .6], i < 40 ? 1.2 : Math.max(.0001, k), [i + t * (i < 40 ? 0 : 3), i, 0]); } };
  });
  prop('trolley', 'Sack trolley', M.trolley, -.7, { y: .75, radius: .95 }, 'creak', object => {
    const cart = addGroup(THREE, object, 'Trolley'), put = (tint, ...rest) => mesh(box, matte(tint), ...rest, cart); put(0x3f78b8, 0, .22, .1, .8, .07, .6); for (const s of [-1, 1]) { put(red, s * .3, .85, -.28, .07, 1.4, .07); put(red, s * .3, 1.55, -.38, .07, .07, .26); } for (const y of [.5, .9, 1.3]) put(steel, 0, y, -.28, .6, .05, .05); put(dark, 0, 1.55, -.5, .7, .07, .07); tiedSack(cart, 0, .26, .12, .95);
    const wheels = [-1, 1].map(s => { const wheel = addGroup(THREE, cart, 'Trolley wheel', s * .42, .19, -.22); mesh(new THREE.CylinderGeometry(.19, .19, .09, 14).rotateZ(Math.PI / 2), matte(dark), 0, 0, 0, 1, 1, 1, wheel); mesh(box, matte(sun), s * .05, 0, 0, .02, .26, .06, wheel); return wheel; });
    return (k, t, phase) => { const go = .4 * k * Math.sin(phase * .55); cart.position.z = go; cart.rotation.x = -.12 * k * Math.sin(phase * .55 + 1); for (const wheel of wheels) wheel.rotation.x = go / .19; };
  });
  prop('fan', 'Wall fan', [M.fan[0], M.back], 0, { y: M.fan[1], radius: 1 }, 'whirr', object => {
    const [part, , pipe] = own(object); part(dark, 0, M.fan[1], .1, 1.9, 1.9, .12); mesh(new THREE.TorusGeometry(.84, .07, 6, 28), matte(sun), 0, M.fan[1], .22, 1, 1, 1, object); for (let i = 0; i < 3; i++) part(steel, 0, M.fan[1], .44, 1.7, .03, .02).rotation.z = i * Math.PI / 3; pipe(red, 0, M.fan[1], .4, .14, .14, .12, 14).rotation.x = Math.PI / 2;
    const blades = addGroup(THREE, object, 'Fan blades', 0, M.fan[1], .28); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, blade = mesh(round, matte(i % 2 ? 0x8adcd0 : 0x54bcb0), Math.sin(a) * .42, Math.cos(a) * .42, 0, .17, .36, .03, blades); blade.rotation.set(0, .4, -a, 'ZYX'); } let spin = 0;
    return (k, t, phase, dt) => { spin = dt ? spin + dt * (1.4 + 4.6 * k) : 0; blades.rotation.z = -spin; };
  });
  prop('doves', 'Doves', [M.doves[0], M.doves[2]], 0, { y: M.doves[1] + .2, radius: .95 }, 'coo', object => { // on a perch under the roof
    const [part] = own(object), Y = M.doves[1]; part(wood, 0, Y - .05, 0, 2.2, .1, .12); for (const s of [-1, 1]) part(dark, s * .95, (Y + M.height) / 2, 0, .04, M.height - Y, .04);
    const birds = [-.6, 0, .62].map((x, i) => { const bird = addGroup(THREE, object, 'Dove', x, Y, 0, .25 - i * .3), body = addGroup(THREE, bird, 'Dove body', 0, .18, 0), put = (tint, px, py, pz, a, b = a, c = a) => mesh(round, matte(tint), px, py, pz, a, b, c, body), coat = [0xffffff, 0xd8dce8, 0xf4e8dc][i]; put(coat, 0, 0, 0, .13, .14, .2); put(coat, 0, .18, .12, .09, .1, .1); put(coat, 0, -.02, -.24, .07, .025, .14); put(0xffa83a, 0, .165, .22, .025, .022, .05); for (const s of [-1, 1]) { put(0x1a1a20, s * .072, .205, .165, .016); put(0xff8a6a, s * .05, -.15, .03, .018, .05, .018); } const wings = [-1, 1].map(s => { const wing = addGroup(THREE, body, 'Dove wing', s * .11, .06, 0); mesh(shapeOf(THREE, [[0, 0, .12], [s * .42, 0, 0], [0, 0, -.18]]), lambert(THREE, coat, { side: THREE.DoubleSide, emissive: 0x303030 }), 0, 0, 0, 1, 1, 1, wing); return { wing, s }; }); return { bird, body, wings, i }; });
    return (k, t, phase) => { const up = smooth(k); for (const { bird, body, wings, i } of birds) { bird.position.y = Y + .55 * up * (.8 + .2 * Math.sin(phase * .5 + i)); bird.position.z = .5 * up; body.rotation.x = .1 * Math.sin(t * 1.4 + i * 2) * (1 - up); for (const { wing, s } of wings) wing.rotation.z = s * (-1.3 * (1 - up) + up * .6 * Math.sin(phase + i)); } };
  });
  let time = 0;
  return {
    targets, machine,
    update(dt) { time += dt; beat = machine.beat; machine.update(dt); update(dt); swing(time); },
    reset() { time = beat = 0; machine.reset(); reset(); swing(0); },
  };
}
