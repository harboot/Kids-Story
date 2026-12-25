import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { FILLS, hexLid, hexRing } from './hive.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The honey store of the hive (scene 7): giant combs stand round it like the walls of a
// cathedral, with a tall gate to the garden after the rain, and one great open room where the
// nectar is collected. Everything tall stays outside CLEAR; the line of bees is lower.
export const CLEAR = 9;
/** Where Bibi stands, and Titi's own small step beside her: x, height, z, radius. */
export const PODIUM = Object.freeze({ height: 1.3, radius: 1.5 });
export const STEP = Object.freeze([-2.2, .9, .8, .72]);
export const GATE = 2.55; // the side of the gate
const side = (a, r) => Object.freeze([Math.sin(a) * r, 0, Math.cos(a) * r]);
/** The line of sisters, from Bibi to the great room: [x, 0, z]. */
export const LINE = Object.freeze([[.7, 3.5], [1.4, 3.6], [2.06, 4], [2.62, 4.9], [3.07, 6.2], [3.5, 7.6]].map(([a, r]) => side(a, r)));
export const VAT = Object.freeze({ at: side(3.42, 11.2), radius: 1.9, height: 4 });
export const sharingGround = (x, z) => (Math.hypot(x, z) < CLEAR ? 1.65 : 6);

/** Set `level` (0..1), how full the great room is, and `shine` (0..1), light that runs over the combs. */
export function createGallery(THREE, scene, kit) {
  const { mesh, round, matte } = kit, hall = addGroup(THREE, scene, 'Honey store'), color = new THREE.Color(), other = new THREE.Color();
  // The floor: six-sided slabs in cool violet browns with golden seams.
  mesh(new THREE.CircleGeometry(21, 48).rotateX(-Math.PI / 2), matte(0x9a6830), 0, -.04, 0, 1, 1, 1, hall).name = 'Store floor'; const slabs = [], SIZE = 1.15; for (let row = -11; row <= 11; row++) for (let i = -10; i <= 10; i++) { const x = (i + (row & 1) / 2) * SIZE * Math.sqrt(3), z = row * SIZE * 1.5; if (Math.hypot(x, z) < 19) slabs.push([x, z, row * 31 + i]); } const floor = createInstances(THREE, hall, 'Floor slabs', hexLid(THREE, SIZE * .94, .06).rotateX(-Math.PI / 2), lambert(THREE, 0xffffff), slabs.length); slabs.forEach(([x, z, n], i) => { floor.put(i, [x, 0, z]); floor.color(i, [0x5c4258, 0x6c4a50, 0x4c3a5a, 0x7a5244, 0x583c48][Math.floor(chance(n) * 5)]); });
  // Bibi's podium and Titi's step.
  const P = PODIUM, wax = matte(0xf0b860), rim = matte(0xffd88a), step = (x, h, z, r) => { mesh(new THREE.CylinderGeometry(r, r + .22, h, 6), wax, x, h / 2, z, 1, 1, 1, hall); mesh(new THREE.CylinderGeometry(r + .07, r + .07, .12, 6), rim, x, h - .05, z, 1, 1, 1, hall); }; step(0, P.height, 0, P.radius); step(...STEP); for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * TAU; mesh(hexLid(THREE, .42, .08), lambert(THREE, 0xffa81e, { emissive: 0x6a3000 }), Math.sin(a) * 1.42, .62, Math.cos(a) * 1.42, 1, 1, 1, hall).rotation.y = a; }
  for (const [x, , z] of LINE) mesh(new THREE.CylinderGeometry(.62, .72, .14, 6), rim, x, .07, z, 1, 1, 1, hall);

  // Ten giant combs, each a slab with rooms full of honey, pollen and lids.
  const rooms = [], ROOM = .78; for (let n = 0; n < 11; n++) { const a = GATE + .56 + n * (TAU - 1.12) / 10, r = 14.6 + 1.6 * (n % 2), comb = addGroup(THREE, hall, 'Giant comb', Math.sin(a) * r, 9.5, Math.cos(a) * r, a + Math.PI); mesh(new THREE.SphereGeometry(1, 16, 12), matte([0xa8642e, 0x945228][n % 2]), 0, 0, -.3, 5.2, 11.5, .55, comb); for (let row = -9; row <= 9; row++) for (let i = -3; i <= 3; i++) { const x = (i + (row & 1) / 2) * ROOM * Math.sqrt(3), y = row * ROOM * 1.5; if ((x / 4.9) ** 2 + (y / 11) ** 2 < .92 && y > -9.6) rooms.push([a, r, x, y, n * 1000 + row * 17 + i]); } }
  const rims = createInstances(THREE, hall, 'Store rooms', hexRing(THREE, ROOM, .4), matte(0xe0a04c), rooms.length), fills = createInstances(THREE, hall, 'Store fillings', hexLid(THREE, ROOM * .88, .1), lambert(THREE, 0xffffff, { emissive: 0x2c1404 }), rooms.length), base = rooms.map(([a, r, x, y, n], i) => { const yaw = a + Math.PI, put = out => [Math.sin(a) * r + Math.cos(yaw) * x + Math.sin(yaw) * out, 9.5 + y, Math.cos(a) * r - Math.sin(yaw) * x + Math.cos(yaw) * out], area = Math.sin(y * .5 + a * 3) + .8 * chance(n), list = area > .9 ? FILLS.lid : area > -.1 ? FILLS.honey : area > -.6 ? FILLS.pollen : FILLS.empty, tint = new THREE.Color(list[n % list.length < 0 ? 0 : Math.abs(n) % list.length]); rims.put(i, put(.12), 1, [0, yaw, 0]); fills.put(i, put(.2), 1, [0, yaw, 0]); fills.color(i, tint); return tint; });
  // The dark shell behind them, open at the gate, and a vault with small lights.
  const gap = .42, shell = lambert(THREE, 0x46304e, { side: THREE.DoubleSide }); mesh(new THREE.CylinderGeometry(19, 19, 22, 40, 1, true, GATE + gap, TAU - 2 * gap), shell, 0, 10, 0, 1, 1, 1, hall); mesh(new THREE.SphereGeometry(19.2, 40, 8, 0, TAU, 0, Math.PI / 2), shell, 0, 20.5, 0, 1, .32, 1, hall); const GLINTS = 60, glints = createInstances(THREE, hall, 'Small lights', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffd880 }), GLINTS);
  for (const s of [-1, 1]) { const a = GATE + s * (gap + .03), x = Math.sin(a) * 18.4, z = Math.cos(a) * 18.4; for (let i = 0; i < 9; i++) mesh(round, matte([0xf0b45c, 0xd89444][i % 2]), x, .8 + i * 2.5, z, 1.15, 1.45, 1.15, hall); for (let i = 0; i < 16; i++) { mesh(round, matte([0x5aa84a, 0x74c054, 0x3f8a42][i % 3]), x + Math.sin(i * 2) * 1.1, .6 + i * 1.3, z + Math.cos(i * 2) * 1.1, .6, .28, .5, hall); if (i % 3 === 0) for (let n = 0; n < 6; n++) mesh(round, matte(n === 5 ? 0xffd23c : [0xffffff, 0x8ab0ff][i % 2]), x * .94 + (n === 5 ? 0 : Math.cos(GATE) * Math.sin(n / 5 * TAU) * .34), .9 + i * 1.3 + (n === 5 ? 0 : Math.cos(n / 5 * TAU) * .34), z * .94 - (n === 5 ? 0 : Math.sin(GATE) * Math.sin(n / 5 * TAU) * .34), .24, .24, .24, hall); } }

  // Outside: the garden after the rain, with a rainbow, wet leaves and blue mountains.
  const out = addGroup(THREE, hall, 'Garden view', Math.sin(GATE) * 19, 0, Math.cos(GATE) * 19, GATE), looks = new Map(), bright = tint => { if (!looks.has(tint)) looks.set(tint, lambert(THREE, tint, { fog: false, emissive: tint, emissiveIntensity: .42 })); return looks.get(tint); };
  const sky = new THREE.PlaneGeometry(210, 130, 1, 12), tints = [], heights = sky.attributes.position; for (let i = 0; i < heights.count; i++) { color.set(0xfff0d0).lerp(other.set(0x7ac4f4), smooth((heights.getY(i) + 34) / 50)); tints.push(color.r, color.g, color.b); } sky.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); mesh(sky.rotateY(Math.PI), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), 0, 26, 60, 1, 1, 1, out).name = 'Washed sky';
  [0xff6a7a, 0xffa84a, 0xffe45a, 0x7ad87a, 0x5ab8ff, 0xa484f4].forEach((tint, i) => { mesh(new THREE.TorusGeometry(25 - i * 1.1, .56, 5, 48, Math.PI), new THREE.MeshBasicMaterial({ color: tint, fog: false }), 6, -3, 56, 1, 1, 1, out).name = 'Far rainbow'; });
  for (const [x, z, w, h, tint] of [[-24, 53, 16, 24, 0x7a9ac8], [-7, 54, 13, 17, 0x8aa8d0], [14, 53, 15, 22, 0x6e90c0], [30, 52, 13, 18, 0x82a2cc]]) { mesh(new THREE.ConeGeometry(w, h, 7), bright(tint), x, h / 2 - 2, z, 1, 1, .5, out); mesh(new THREE.ConeGeometry(w * .3, h * .3, 7), bright(0xffffff), x, h * .85 - 1.9, z - .3, 1.05, 1, .55, out); } for (const [x, y, z, w, h, tint] of [[-20, -3, 42, 26, 8, 0x66b45c], [18, -4, 40, 27, 9, 0x58a452], [0, -5, 28, 30, 7.5, 0x4c9a4a]]) mesh(round, bright(tint), x, y, z, w, h, 6, out);
  mesh(new THREE.CircleGeometry(30, 24).rotateX(-Math.PI / 2), bright(0x4c9a4a), 0, -.6, 30, 1, 1, 1, out); for (let i = 0; i < 26; i++) { const x = -15 + (i % 13) * 2.5, z = 12 + 9 * chance(i), h = 1.6 + 2.8 * chance(i + 5), y = -.6; mesh(new THREE.CylinderGeometry(.1, .15, h, 5), bright(0x4f9a44), x, y + h / 2, z, 1, 1, 1, out); if (i % 2) for (let n = 0; n < 6; n++) mesh(round, bright([0xff7ab4, 0xffffff, 0xffd04a, 0xb48af4][i % 4]), x + Math.sin(n / 6 * TAU) * .5, y + h + Math.cos(n / 6 * TAU) * .5, z - .2, .32, .32, .16, out); else mesh(round, bright([0x66b84c, 0x86cc5c][i % 4 / 2]), x, y + h, z, 1.3, .3, .9, out).rotation.z = .3; mesh(round, bright(0xffe27a), x, y + h, z - .35, .22, .22, .14, out); }
  for (let i = 0; i < 9; i++) { const x = (i < 5 ? -14 : 9) + (i % 5) * 1.9, h = 5 + 3 * chance(i + 40), z = 24 + 3 * (i % 2); mesh(new THREE.CylinderGeometry(.35, .5, h, 6), bright(0x7a5a44), x, h / 2 - .6, z, 1, 1, 1, out); mesh(round, bright([0x4f9a48, 0x66ae50][i % 2]), x, h + .6, z, 2.3, 2.6, 2, out); }

  // The great room: a six-sided frame of wax, and the honey that rises in it.
  const [vx, , vz] = VAT.at, vat = addGroup(THREE, hall, 'Great honey room', vx, 0, vz, Math.atan2(-vx, -vz)), R = VAT.radius, H = VAT.height; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(new THREE.CylinderGeometry(.17, .2, H, 7), wax, Math.sin(a) * R, H / 2, Math.cos(a) * R, 1, 1, 1, vat); mesh(round, rim, Math.sin(a) * R, H + .1, Math.cos(a) * R, .3, .3, .3, vat); } for (const y of [.15, H - .1]) mesh(new THREE.TorusGeometry(R, .17, 6, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 6), wax, 0, y, 0, 1, 1, 1, vat); mesh(new THREE.CylinderGeometry(R * .98, R * .98, .2, 6), matte(0xb0702e), 0, .1, 0, 1, 1, 1, vat);
  const honey = mesh(new THREE.CylinderGeometry(R * .93, R * .93, 1, 6).translate(0, .5, 0), new THREE.MeshLambertMaterial({ color: 0xffb020, emissive: 0x9a4c00, transparent: true, opacity: .9 }), 0, .2, 0, 1, 1, 1, vat); honey.name = 'Honey in the room'; const BUBBLES = 14, bubbles = createInstances(THREE, vat, 'Honey bubbles', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffd870, { emissive: 0x8a5000 }), BUBBLES);

  let time = 0, song = 0, lit = true;
  const place = { object: hall, vat, level: .4, shine: 0, stir: 0,
    update(dt) {
      time += dt; const high = (H - .5) * place.level + .1 * place.stir * Math.sin(time * 6); honey.scale.y = Math.max(.05, high);
      for (let i = 0; i < BUBBLES; i++) { const u = (time * (.14 + .1 * chance(i)) * (1 + place.stir) + chance(i + 30)) % 1, a = i * 2.4, r = R * .93; bubbles.put(i, [Math.sin(a) * r * .8, .25 + (high + .1 + .9 * place.stir) * u, Math.cos(a) * r * .8], (.08 + .09 * chance(i + 7)) * Math.sin(Math.PI * u) * (1 + place.stir) + .001); }
      for (let i = 0; i < GLINTS; i++) { const a = i * 2.39996 + time * .02 * (i % 2 ? 1 : -1), r = 4 + 11.5 * chance(i + 80); glints.put(i, [Math.sin(a) * r, 13 + 8 * chance(i + 110) + .4 * Math.sin(time * .7 + i), Math.cos(a) * r], .05 + .06 * (.5 + .5 * Math.sin(time * 1.6 + i * 2))); }
      song += dt * place.shine * 3; if (place.shine > .002 || lit) { lit = place.shine > .002; rooms.forEach(([a, , , y], i) => { const k = Math.max(0, Math.sin(song * 1.6 - y * .45 + a)) ** 2 * smooth(place.shine); fills.color(i, color.copy(base[i]).lerp(other.set(0xffd860), .7 * k).multiplyScalar(1 + .8 * k)); }); fills.mesh.instanceColor.needsUpdate = true; }
    },
    reset() { time = song = 0; lit = true; Object.assign(place, { level: .4, shine: 0, stir: 0 }); place.update(0); } };
  place.reset();
  return place;
}
