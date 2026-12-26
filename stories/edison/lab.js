import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createMenloPark } from './country.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The laboratory at Menlo Park, New Jersey, late one evening about 1876: a doll's house open at
// the front (z = LAB.front), with night windows, shelves of bottles and benches.
export const LAB = Object.freeze({
  half: 6.2, back: -4.2, front: 4.6, height: 4.8, windows: Object.freeze([-3.9, 0, 3.9]),
  table: Object.freeze([-.5, .4]), lathe: Object.freeze([3.6, -1.2]), shelves: Object.freeze([-4.4, -3.6]), clock: Object.freeze([2, -4]),
  lamp: Object.freeze([-4.3, .6]), stove: Object.freeze([4.9, -3]), basket: Object.freeze([-3.2, 2.4]),
});
const P = LAB;
export const TABLE_TOP = .9;

/** What the camera must clear at (x, z): walls and the taller things. */
export function labGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < P.front + .4 && (Math.abs(x) > P.half - .4 || z < P.back + .4)) return 9;
  if (near(P.shelves, 1.5)) return 3.4;
  if (near(P.stove, 1)) return 3;
  if (near(P.lathe, 1.2)) return 2.2;
  if (near(P.lamp, .8)) return 2.3;
  if (near(P.table, 1.2)) return 1.7;
  return near(P.basket, .8) ? 1.2 : 0;
}

/** The drawing table. `draw` 0..1 lifts a glowing drawing of the next idea off the paper. */
export function createPlanTable(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, [x, z] = P.table, object = addGroup(THREE, scene, 'Plan table', x, 0, z);
  const wood = matte(0x96612f), dark = matte(0x5e3a24), paper = matte(0xfaf4e4), ink = matte(0x4a6a9a);
  mesh(box, wood, 0, TABLE_TOP - .06, 0, 1.9, .12, 1, object); for (const sx of [-.82, .82]) for (const sz of [-.38, .38]) mesh(box, dark, sx, (TABLE_TOP - .1) / 2, sz, .12, TABLE_TOP - .1, .12, object);
  mesh(box, paper, -.1, TABLE_TOP + .012, .05, 1.1, .012, .72, object); for (let i = 0; i < 4; i++) mesh(box, ink, -.1, TABLE_TOP + .022, -.2 + i * .16, .85 - .12 * (i % 2), .004, .02, object); mesh(new THREE.TorusGeometry(.17, .012, 5, 20).rotateX(Math.PI / 2), ink, -.35, TABLE_TOP + .024, .06, 1, 1, 1, object);
  mesh(new THREE.CylinderGeometry(.08, .09, .14, 10), matte(0x2a3048), .66, TABLE_TOP + .07, -.25, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(.012, .012, .4, 6), paper, .7, TABLE_TOP + .25, -.25, 1, 1, 1, object).rotation.z = -.35;
  const rolls = [[.62, .25], [.74, .08]].map(([rx, rz]) => mesh(new THREE.CylinderGeometry(.06, .06, .55, 8).rotateZ(Math.PI / 2), paper, rx, TABLE_TOP + .06, rz, 1, 1, 1, object));
  rolls.forEach((roll, i) => { roll.rotation.y = .3 + i * .4; });
  const idea = addGroup(THREE, object, 'Idea drawing', -.1, TABLE_TOP + .3, 0), glow = new THREE.MeshBasicMaterial({ color: 0xfff27a });
  mesh(new THREE.TorusGeometry(.26, .025, 6, 22), glow, 0, .2, 0, 1, 1, 1, idea); for (const s of [-1, 1]) mesh(box, glow, s * .07, -.1, 0, .03, .2, .03, idea); mesh(box, glow, 0, -.2, 0, .2, .04, .04, idea); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(box, glow, .42 * Math.sin(a), .2 + .42 * Math.cos(a), 0, .025, .12, .025, idea).rotation.z = -a; }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.85, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Plan table hit area'; hit.position.set(0, TABLE_TOP + .2, 0); object.add(hit);
  let time = 0, wanted = 0, extra = 0;
  const table = {
    id: 'plans', object, hit, draw: 0,
    onTap() { wanted = 2.2; sound('scratch'); },
    update(dt) {
      time += dt; wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.min(1, wanted) - extra));
      const draw = Math.max(table.draw, extra);
      idea.visible = draw > .01; idea.scale.setScalar(.2 + .8 * draw); idea.position.y = TABLE_TOP + .25 + 1.05 * draw + .05 * Math.sin(time * 2); idea.rotation.y = .25 * Math.sin(time * 1.3);
    },
    reset() { time = wanted = extra = 0; table.draw = 0; table.update(0); },
  };
  table.update(0);
  return table;
}

/** The machinist's lathe: `turn` 0..1 spins its wheels. */
export function createLathe(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, [x, z] = P.lathe, object = addGroup(THREE, scene, 'Lathe', x, 0, z, -.35);
  const iron = matte(0x4a4852), dark = matte(0x5e3a24), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), red = matte(0xb8443c);
  mesh(box, dark, 0, .75, 0, 1.8, .18, .7, object); for (const sx of [-.75, .75]) mesh(box, iron, sx, .36, 0, .14, .72, .6, object); for (const sx of [-.6, .55]) mesh(box, iron, sx, 1.05, 0, .24, .42, .34, object);
  const rod = addGroup(THREE, object, 'Lathe rod', 0, 1.1, 0); mesh(new THREE.CylinderGeometry(.09, .09, 1.1, 10).rotateZ(Math.PI / 2), brass, 0, 0, 0, 1, 1, 1, rod); mesh(box, red, 0, .1, 0, .2, .04, .06, rod);
  const wheel = addGroup(THREE, object, 'Lathe wheel', -.95, 1.05, 0); mesh(new THREE.TorusGeometry(.34, .05, 6, 20).rotateY(Math.PI / 2), red, 0, 0, 0, 1, 1, 1, wheel); for (const t of [0, 1, 2]) mesh(box, iron, 0, 0, 0, .04, .66, .04, wheel).rotation.x = t * Math.PI / 3;
  const chips = createInstances(THREE, object, 'Chips', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffd860 }), 10);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.9, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Lathe hit area'; hit.position.set(0, 1, 0); object.add(hit);
  let time = 0, spin = 0, wanted = 0, extra = 0;
  const lathe = {
    id: 'lathe', object, hit, turn: 0,
    onTap() { wanted = 2.2; sound('crank'); },
    update(dt) {
      time += dt; wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.min(1, wanted) - extra));
      const turn = Math.max(lathe.turn, extra); spin += dt * 6 * turn;
      wheel.rotation.x = rod.rotation.x = spin;
      for (let i = 0; i < 10; i++) { const n = (time * 1.4 + i / 10) % 1; chips.put(i, [.2 + .5 * n * Math.sin(i * 2), 1.15 + .6 * n - n * n, .15 + .5 * n], turn < .01 ? .0001 : .03 * turn * (1 - n)); }
    },
    reset() { time = spin = wanted = extra = 0; lathe.turn = 0; lathe.update(0); },
  };
  lathe.update(0);
  return lathe;
}

/** The night outside, the room, and the things in it. `light` 0..1 turns up the lamps. */
export function createLab(THREE, scene, kit, { sound = () => {}, day = false, supper = true } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const wood = matte(0x8a5a36), dark = matte(0x5e3a24), white = matte(0xf6f0e4), iron = matte(0x3c3a44), black = matte(0x2a2228), red = matte(0xb8443c), gold = matte(0xe0a83c), cream = matte(0xfaf0dc);
  const brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  shell(THREE, scene, kit, day); createMenloPark(THREE, scene, kit, { day });
  const flame = lambert(THREE, 0xffe6b0, { emissive: 0xc08830 });
  const glow = new THREE.PointLight(0xffd08a, 10, 14, 1.4); glow.name = 'Lamplight'; glow.position.set(0, 3.6, .5); scene.add(glow);
  let light = 0;

  prop('lamp', 'Oil lamp', P.lamp, .4, { y: 1.7, radius: .75 }, 'lamp', object => {
    mesh(drum(.5, .5, .08, 18), dark, 0, 1.1, 0, 1, 1, 1, object); mesh(drum(.07, .1, 1.1, 8), dark, 0, .55, 0, 1, 1, 1, object); mesh(drum(.35, .4, .08, 14), dark, 0, .04, 0, 1, 1, 1, object);
    mesh(drum(.14, .2, .12), brass, 0, 1.2, 0, 1, 1, 1, object); mesh(round, brass, 0, 1.38, 0, .2, .17, .2, object);
    mesh(drum(.1, .13, .4), new THREE.MeshLambertMaterial({ color: 0xeaf4ff, transparent: true, opacity: .4, depthWrite: false }), 0, 1.75, 0, 1, 1, 1, object);
    const fire = addGroup(THREE, object, 'Lamp flame', 0, 1.62, 0); mesh(new THREE.ConeGeometry(.08, .26, 7), flame, 0, .1, 0, 1, 1, 1, fire);
    return (amount, time) => { fire.scale.setScalar(1 + .7 * amount + .08 * Math.sin(time * 7) + .3 * light); };
  });
  prop('clock', 'Wall clock', P.clock, 0, { y: 3.2, radius: .7 }, 'chime', object => {
    mesh(drum(.55, .55, .12, 26).rotateX(Math.PI / 2), dark, 0, 3.2, 0, 1, 1, 1, object); mesh(drum(.45, .45, .04, 26).rotateX(Math.PI / 2), cream, 0, 3.2, .07, 1, 1, 1, object);
    for (let i = 0; i < 12; i++) mesh(box, black, .37 * Math.sin(i * TAU / 12), 3.2 + .37 * Math.cos(i * TAU / 12), .1, .03, .05, .02, object);
    const hands = [[.22, .045, 'Hour hand'], [.34, .03, 'Minute hand']].map(([l, w, name]) => { const hand = addGroup(THREE, object, name, 0, 3.2, .12); mesh(box, black, 0, l / 2, 0, w, l, .015, hand); return hand; });
    mesh(box, dark, 0, 2.45, 0, .1, .5, .06, object); const swing = addGroup(THREE, object, 'Pendulum', 0, 2.75, .08); mesh(box, brass, 0, -.3, 0, .03, .6, .02, swing); mesh(drum(.12, .12, .03, 14).rotateX(Math.PI / 2), brass, 0, -.62, 0, 1, 1, 1, swing);
    return (amount, time) => { swing.rotation.z = (.14 + .1 * amount) * Math.sin(time * 3); hands[0].rotation.z = -TAU * (9 + 3 * light) / 12 - .5 * amount; hands[1].rotation.z = -TAU * 2 * light - 3 * amount; };
  });
  prop('jars', 'Bottle shelves', P.shelves, 0, { y: 2, radius: 1.3 }, 'clink', object => {
    mesh(box, dark, 0, 1.7, -.2, 2.4, 3.2, .08, object); for (const s of [-1, 1]) mesh(box, wood, s * 1.18, 1.7, 0, .1, 3.2, .45, object);
    const tints = [0xd86a4a, 0x6ab0c8, 0xe0c050, 0x8ab85a, 0xa878c0], bottles = [];
    for (let row = 0; row < 4; row++) { const y = .5 + row * .76; mesh(box, wood, 0, y - .06, 0, 2.3, .08, .46, object); for (let i = 0; i < 7; i++) { const jar = addGroup(THREE, object, 'Jar', -.96 + i * .32, y, .02), h = .26 + .22 * hash2(i, row); mesh(drum(.1, .11, h, 9), matte(tints[Math.floor(hash2(i, row + 9) * 5)]), 0, h / 2, 0, 1, 1, 1, jar); mesh(drum(.04, .06, .1, 8), cream, 0, h + .04, 0, 1, 1, 1, jar); bottles.push({ jar, y, k: i + row * 7 }); } }
    return (amount, time, phase) => { for (const { jar, y, k } of bottles) jar.position.y = y + .14 * amount * Math.abs(Math.sin(phase * .7 + k)); };
  });
  prop('stove', 'Iron stove', P.stove, -.3, { y: 1, radius: .85 }, 'fire', object => {
    mesh(drum(.55, .48, 1.2, 16), iron, 0, .75, 0, 1, 1, 1, object); mesh(drum(.62, .62, .12, 16), black, 0, 1.4, 0, 1, 1, 1, object); mesh(drum(.14, .14, 3, 10), black, 0, 2.9, -.1, 1, 1, 1, object); for (let i = 0; i < 4; i++) mesh(round, black, .4 * Math.sin(i * TAU / 4 + .8), .1, .4 * Math.cos(i * TAU / 4 + .8), .08, .12, .08, object);
    const coals = addGroup(THREE, object, 'Stove fire', 0, .7, .5); for (const x of [-.12, 0, .12]) mesh(new THREE.ConeGeometry(.08, .28 - Math.abs(x), 6), lambert(THREE, 0xff9a34, { emissive: 0xc04a00 }), x, 0, 0, 1, 1, .5, coals);
    const pot = addGroup(THREE, object, 'Coffee pot', .1, 1.62, 0); mesh(drum(.16, .22, .36, 12), brass, 0, 0, 0, 1, 1, 1, pot); mesh(box, black, .25, .04, 0, .06, .26, .05, pot); mesh(drum(.03, .06, .26, 7), brass, -.23, .08, 0, 1, 1, 1, pot).rotation.z = .8;
    return (amount, time, phase) => { coals.scale.set(1, 1 + .15 * Math.sin(time * 6) + .7 * amount, 1); pot.position.y = 1.62 + .12 * amount * Math.abs(Math.sin(phase * 1.2)); };
  });
  if (!day && supper) prop('supper', 'Supper basket', P.basket, .4, { y: .6, radius: .75 }, 'straw', object => {
    mesh(box, dark, 0, .2, 0, 1, .4, .7, object); mesh(drum(.42, .34, .32, 14), matte(0xc89a5a), 0, .56, 0, 1, 1, .8, object); mesh(new THREE.TorusGeometry(.4, .035, 6, 18, Math.PI), matte(0xa87a44), 0, .7, 0, 1, 1, 1, object);
    const goods = [[-.2, 0xd8a058, .15], [.04, red.color.getHex(), .12], [.22, gold.color.getHex(), .11]].map(([gx, tint, r], i) => { const one = addGroup(THREE, object, 'Treat', gx, .74, .04 * (i - 1)); mesh(round, matte(tint), 0, 0, 0, r, r * .85, r, one); return { one, i }; });
    return (amount, time, phase) => { for (const { one, i } of goods) one.position.y = .74 + .45 * amount * Math.abs(Math.sin(phase * .6 + i * 1.4)); };
  });

  const snow = day ? snowfall(THREE, scene) : null;
  return {
    targets: props.targets,
    set light(value) { light = value; },
    get light() { return light; },
    update(dt) { snow?.(dt); props.update(dt); glow.intensity = 8 + 16 * light; },
    reset() { light = 0; glow.intensity = 8; snow?.(0, true); props.reset(); },
  };
}

/** Light snow falling outside the windows and round the house. */
function snowfall(THREE, scene) {
  const flakes = createInstances(THREE, scene, 'Snow', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 130);
  let time = 0;
  const fall = () => { for (let i = 0; i < 130; i++) { const back = i < 90, x = back ? -9 + 18 * hash2(i, 41) : (i % 2 ? 1 : -1) * (7 + 3 * hash2(i, 41)), z = back ? P.back - 1 - 4 * hash2(i, 42) : -4 + 10 * hash2(i, 42); flakes.put(i, [x + .25 * Math.sin(time + i), 6.5 - ((time * (.45 + .3 * hash2(i, 43)) + 6.5 * hash2(i, 44)) % 6.5), z], .04 + .03 * hash2(i, 45)); } };
  fall();
  return (dt, reset) => { time = reset ? 0 : time + dt; fall(); };
}

function shell(THREE, scene, kit, day) {
  const { mesh, box, round, matte } = kit, H = P.half, T = P.height, depth = P.front - P.back, mid = (P.front + P.back) / 2;
  const wall = matte(0xc8a878), panel = matte(0x8a5a38), dark = matte(0x5e3a24), white = matte(0xf6f0e4);
  const radius = 80, geometry = new THREE.SphereGeometry(radius, 20, 14), at = geometry.attributes.position, colors = [], low = new THREE.Color(day ? 0xeef4fa : 0x4a4a80), high = new THREE.Color(day ? 0x9ac4e8 : 0x10163a), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = day ? 'Winter sky' : 'Night sky'; dome.renderOrder = -2; scene.add(dome);
  const stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6cc, fog: false }), 70);
  stars.mesh.visible = !day;
  for (let i = 0; i < 70; i++) { const a = hash2(i, 1) * TAU, h = .08 + .7 * hash2(i, 2), r = 72; stars.put(i, [Math.sin(a) * r * Math.cos(h), r * Math.sin(h), Math.cos(a) * r * Math.cos(h)], .18 + .24 * hash2(i, 3)); }
  scene.add(createPatternGround(THREE, { size: 46, segments: 92, jitter: .25, name: 'Lab floor',
    tint(x, z, h) {
      if (Math.abs(x) < H + .3 && z > P.back && z < P.front) return pickTone([0xa8713f, 0x9a6436, 0xb57d49, 0x8d5a30], hash2(Math.floor(x / .5), Math.floor((z + 9) / 2.4)) * .85 + h * .15);
      return pickTone(day ? [0xf4f8fc, 0xe4ecf6, 0xeef2f8] : [0x3f6a56, 0x487560, 0x37604e], h);
    } }));
  // The back wall with three tall windows on the night.
  const sill = 1.5, top = 3.7, half = .75, edges = [-H, ...P.windows.flatMap(x => [x - half, x + half]), H];
  mesh(box, wall, 0, sill / 2, P.back - .15, H * 2, sill, .3); mesh(box, wall, 0, (top + T) / 2, P.back - .15, H * 2, T - top, .3);
  for (let i = 0; i < edges.length; i += 2) mesh(box, wall, (edges[i] + edges[i + 1]) / 2, (sill + top) / 2, P.back - .15, edges[i + 1] - edges[i], top - sill, .3);
  for (const x of P.windows) {
    mesh(box, white, x, sill - .05, P.back + .05, half * 2 + .25, .12, .3); mesh(box, white, x, top + .06, P.back + .03, half * 2 + .25, .14, .18);
    for (const s of [-1, 0, 1]) mesh(box, white, x + s * (half + .04), (sill + top) / 2, P.back + .01, s ? .1 : .06, top - sill, .1); mesh(box, white, x, 2.7, P.back + .01, half * 2, .06, .08);
  }
  if (!day) mesh(new THREE.CircleGeometry(.5, 22), new THREE.MeshBasicMaterial({ color: 0xfff2c4, fog: false }), -16, 21, -68, 5, 5, 1);
  for (const s of [-1, 1]) { mesh(box, wall, s * (H + .15), T / 2, mid, .3, T, depth); mesh(box, panel, s * (H - .03), .65, mid, .06, 1.3, depth); mesh(box, dark, s * (H - .07), 1.32, mid, .14, .1, depth); mesh(box, white, s * (H + .2), T / 2, P.front + .05, .4, T + .1, .3); }
  mesh(box, panel, 0, .65, P.back + .03, H * 2, 1.3, .06); mesh(box, dark, 0, 1.32, P.back + .07, H * 2, .08, .14);
  // Coils of wire and tools on the side walls.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -2.4 + i * 1.5; mesh(new THREE.TorusGeometry(.26, .05, 6, 18).rotateY(Math.PI / 2), matte(i % 2 ? 0xc87a3a : 0x4a4852), s * (H - .08), 2.5 + .25 * (i % 2), z); mesh(box, dark, s * (H - .06), 3.4, z + .6, .06, .7, .08); mesh(box, matte(0x4a4852), s * (H - .07), 3.78, z + .6, .08, .14, .34); }
  // Ceiling beams and the roof with its gable.
  for (const z of [P.back + .1, P.front - .05]) mesh(box, dark, 0, T + .02, z, H * 2 + .5, .26, .28);
  for (let i = 0; i < 5; i++) mesh(box, dark, -H + .5 + i * (H - .5) / 2, T - .05, mid, .14, .16, depth);
  for (const s of [-1, 1]) mesh(box, matte(0x5a4a52), s * 3.45, T + 1.9, mid, 7.6, .24, depth + .9).rotation.z = -s * .46;
  const gable = new THREE.Shape(); gable.moveTo(-6.4, 0); gable.lineTo(6.4, 0); gable.lineTo(0, 3); gable.closePath();
  mesh(new THREE.ShapeGeometry(gable), lambert(THREE, 0xe0d8c8, { side: THREE.DoubleSide }), 0, T + .15, P.front); mesh(new THREE.CircleGeometry(.55, 20), new THREE.MeshBasicMaterial({ color: 0xffdc90 }), 0, T + 1.3, P.front + .03); mesh(new THREE.TorusGeometry(.57, .07, 6, 22), white, 0, T + 1.3, P.front + .05);
}
