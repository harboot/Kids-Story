// "Christopher Columbus" in AR, opened from the last scene: the Santa María, as old paintings
// show her (red crosses on the sails, red pennants), rocking on a small round slab of sea on
// the real floor (user, 2026-12-25: rocking on the waves, no shouting). By itself a big wave
// comes, and a dolphin leaps beside her. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, span } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, shapeOf, shapesOf } from './props.js';

export const AR_SHIP_LENGTH = 1; // metres, from the stern to the tip of the bowsprit
export const AR_SHIP_CYCLE = 24; // seconds until the program starts again
export const AR_SHIP_STEPS = Object.freeze({ wave: [5.5, 12], leap: [14, 17], again: [18.5, 21.5] });
const S = AR_SHIP_STEPS, SEA = .75, RX = 4.5, RZ = 2.7;
const WOOD = 0x8a5630, DARK = 0x5a3620, PALE = 0xc8945a, CANVAS = 0xfff2d8, RED = 0xd8362a, GOLD = 0xf0c860;
/** Stations of the hull: [x, half width, keel height, deck height]. */
const HULL = [[-2.45, .5, -.05, 1.3], [-1.9, .78, -.42, 1.12], [-.9, .9, -.55, .86], [.3, .9, -.55, .82], [1.4, .72, -.48, .94], [2.1, .42, -.3, 1.14], [2.55, .06, .1, 1.34]];

/** A band of the hull between two heights (0 the keel, 1 the deck) on both sides. */
function strake(THREE, from, to) {
  const point = ([x, w, low, high], k, s) => [x, low + (high - low) * k, s * w * Math.sin((.25 + .75 * k) * Math.PI / 2) ** .7];
  const corners = [];
  for (let i = 1; i < HULL.length; i++) for (const s of [-1, 1]) {
    const a = point(HULL[i - 1], from, s), b = point(HULL[i], from, s), c = point(HULL[i], to, s), d = point(HULL[i - 1], to, s);
    corners.push(a, b, c, a, c, d);
  }
  return shapeOf(THREE, corners);
}

export function createShipAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR ship';
  const kit = createSceneKit(THREE, object, { flatShading: true }), { mesh } = kit, both = color => lambert(THREE, color, { side: THREE.DoubleSide });
  const ride = addGroup(THREE, object, 'AR Santa Maria', 0, SEA, 0), ship = shapesOf(THREE, kit)(ride), { box, pipe, ball, cone } = ship;

  // The round hull in coloured bands, its deck and the flat stern.
  [[0, .34, DARK], [.34, .6, WOOD], [.6, .7, PALE], [.7, .9, WOOD], [.9, 1, DARK]].forEach(([from, to, tint]) => mesh(strake(THREE, from, to), both(tint), 0, 0, 0, 1, 1, 1, ride).name = 'AR hull');
  const deck = []; for (let i = 1; i < HULL.length; i++) { const [a, wa, , ya] = HULL[i - 1], [b, wb, , yb] = HULL[i]; deck.push([a, ya - .1, wa], [b, yb - .1, wb], [b, yb - .1, -wb], [a, ya - .1, wa], [b, yb - .1, -wb], [a, ya - .1, -wa]); }
  mesh(shapeOf(THREE, deck), both(PALE), 0, 0, 0, 1, 1, 1, ride);
  const [sx, sw, sk, sd] = HULL[0];
  mesh(shapeOf(THREE, [[sx, sk, -.12], [sx, sk, .12], [sx, sd, sw], [sx, sk, -.12], [sx, sd, sw], [sx, sd, -sw]]), both(WOOD), 0, 0, 0, 1, 1, 1, ride);
  // The high castle aft with its windows, and the small one over the bow.
  box(WOOD, -1.9, 1.38, 0, 1.15, .42, 1.36); box(PALE, -1.9, 1.62, 0, 1.3, .08, 1.5); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(GOLD, -2.25 + i * .36, 1.38, s * .69, .16, .18, .03);
  for (const z of [-.3, 0, .3]) box(GOLD, -2.5, 1.02, z, .03, .2, .18);
  box(WOOD, 1.75, 1.2, 0, .66, .24, .72); box(PALE, 1.75, 1.35, 0, .78, .07, .84);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = -2.3 + i * .55, z = i > 6 ? .6 - (i - 6) * .18 : .86, y = x < -1.3 ? 1.78 : x > 1.4 ? 1.48 : 1.02; pipe(DARK, x, y, s * (x < -1.3 ? .7 : x > 1.4 ? .38 : z - .04), .025, .025, .26, 5); }
  for (let i = 0; i < 7; i++) ball(i % 2 ? RED : GOLD, -1.1 + i * .36, .66, .9, .11, .11, .05);
  for (let i = 0; i < 7; i++) ball(i % 2 ? RED : GOLD, -1.1 + i * .36, .66, -.9, .11, .11, .05);
  pipe(DARK, 2.95, 1.55, 0, .05, .08, 1.7, 7).rotation.z = -1.15; // the bowsprit
  box(DARK, -2.55, .4, 0, .12, 1, .1); // the rudder

  // Masts, yards and billowing sails with red crosses.
  const pennants = [];
  const bulge = (u, v, w, h) => .3 * Math.cos(u / w * Math.PI) * Math.cos(v / h * Math.PI * .75);
  const cloth = (parent, tint, w, h, cw, ch, cu, cv, lift) => {
    const geometry = new THREE.PlaneGeometry(cw, ch, 8, 8), at = geometry.attributes.position;
    for (let i = 0; i < at.count; i++) { const u = at.getX(i) + cu, v = at.getY(i) + cv; at.setXYZ(i, u, v, bulge(u, v, w, h) + lift); }
    geometry.computeVertexNormals();
    return mesh(geometry, both(tint), 0, 0, 0, 1, 1, 1, parent);
  };
  const sail = (x, y, w, h, cross) => {
    const group = addGroup(THREE, ride, 'AR sail', x + .1, y, 0, Math.PI / 2);
    cloth(group, CANVAS, w, h, w, h, 0, 0, 0);
    if (cross) for (const face of [.02, -.02]) { cloth(group, RED, w, h, w * .13, h * .62, 0, 0, face); cloth(group, RED, w, h, w * .46, h * .14, 0, h * .06, face); cloth(group, RED, w, h, w * .2, h * .07, 0, h * .31, face); cloth(group, RED, w, h, w * .2, h * .07, 0, -h * .31, face); }
    for (const at of [h / 2, -h / 2]) box(DARK, x + .08, y + at, 0, .08, .08, w + .2);
  };
  const flag = (x, y, length, tint, wide = .16) => {
    const group = addGroup(THREE, ride, 'AR pennant', x, y, 0), steps = 4, parts = [];
    let from = group;
    for (let i = 0; i < steps; i++) { const piece = addGroup(THREE, from, 'AR pennant part', i ? -length / steps : 0, 0, 0), k = 1 - i / steps, j = 1 - (i + 1) / steps, l = length / steps;
      mesh(shapeOf(THREE, [[0, wide * k, 0], [0, -wide * k, 0], [-l, -wide * j, 0], [0, wide * k, 0], [-l, -wide * j, 0], [-l, wide * j, 0]]), both(tint), 0, 0, 0, 1, 1, 1, piece); parts.push(piece); from = piece; }
    pennants.push(parts);
  };
  const mast = (x, height) => { pipe(DARK, x, .7 + height / 2, 0, .06, .1, height, 8); ball(GOLD, x, .72 + height, 0, .09); };
  mast(.05, 4.5); mast(1.55, 3.4); mast(-1.6, 3.2);
  sail(.05, 2.45, 2.3, 1.8, true); sail(.05, 4.1, 1.45, 1.05, true); sail(1.55, 2.3, 1.55, 1.4, true); sail(1.55, 3.55, .9, .75, false); sail(2.95, 1.45, .95, .6, false);
  pipe(WOOD, .05, 4.72, 0, .3, .22, .2, 10); // the lookout
  // The three-cornered sail aft, on its long slanting yard.
  const lateen = [[-.55, 3.75, 0], [-2.7, 2.2, 0], [-1.4, 1.85, .34]];
  mesh(shapeOf(THREE, lateen), both(CANVAS), 0, 0, 0, 1, 1, 1, ride).name = 'AR lateen sail';
  pipe(DARK, -1.62, 2.98, 0, .04, .04, 2.75, 6).rotation.z = -.945;
  flag(.02, 5.3, 1.1, RED, .24); flag(1.52, 4.22, .9, RED); flag(-1.63, 4.0, .8, RED);
  shapesOf(THREE, kit)(ride).box(GOLD, -2.45, 2.28, 0, .03, 1.1, .03); flag(-2.45, 2.75, .55, 0xfff2d8, .2);
  // Ropes from the masts to the rails.
  const ropes = [[[.05, 5, 0], [-.9, .9, .9]], [[.05, 5, 0], [-.9, .9, -.9]], [[1.55, 3.9, 0], [2.5, 1.35, 0]], [[1.55, 3.9, 0], [1, .95, .8]], [[1.55, 3.9, 0], [1, .95, -.8]], [[.05, 5.1, 0], [1.55, 4, 0]], [[.05, 5.1, 0], [-1.6, 3.9, 0]]]
    .flatMap(([a, b]) => [[a[0] - .012, a[1], a[2]], [b[0] - .012, b[1], b[2]], [b[0] + .012, b[1], b[2]], [a[0] - .012, a[1], a[2]], [b[0] + .012, b[1], b[2]], [a[0] + .012, a[1], a[2]]]);
  mesh(shapeOf(THREE, ropes), both(0x4a3324), 0, 0, 0, 1, 1, 1, ride);

  // The sea: an oval slab of water whose top rolls in waves.
  const water = addGroup(THREE, object, 'AR sea'), RINGS = 10, ROUND = 48;
  const top = new THREE.RingGeometry(0, 1, ROUND, RINGS).rotateX(-Math.PI / 2), at = top.attributes.position, tints = [0x2f86c4, 0x3a98d0, 0x2a7ab8, 0x48a8d8].map(hex => new THREE.Color(hex)), colors = [];
  for (let i = 0; i < at.count; i++) { const c = tints[Math.floor(chance(i + 7) * 4)]; colors.push(c.r, c.g, c.b); }
  top.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const surface = mesh(top, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: 0x88b8d8, shininess: 40, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, water); surface.name = 'AR waves';
  const flat = Float32Array.from({ length: at.count * 2 }, (_, i) => (i % 2 ? at.getZ((i - 1) / 2) * RZ : at.getX(i / 2) * RX));
  const side = new THREE.CylinderGeometry(1, .93, 1, ROUND, 1, true).translate(0, .5, 0), rim = side.attributes.position, round = Float32Array.from({ length: rim.count * 3 }, (_, i) => rim.array[i]);
  mesh(side, both(0x1f6aa0), 0, 0, 0, 1, 1, 1, water).name = 'AR sea side';
  const foam = createInstances(THREE, water, 'AR foam', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf4fbff, { emissive: 0x404a50 }), 46);
  const dolphin = addGroup(THREE, object, 'AR dolphin'), d = shapesOf(THREE, kit)(dolphin), BLUE = 0x6f9fc4; dolphin.scale.setScalar(.85);
  d.ball(BLUE, 0, 0, 0, .7, .27, .26); d.ball(0xe8f0f6, .08, -.1, 0, .55, .17, .21); d.ball(BLUE, .72, -.02, 0, .22, .08, .09); d.cone(BLUE, -.08, .32, 0, .13, .34, 4);
  for (const s of [-1, 1]) { d.ball(0x2a1f22, .48, .06, s * .19, .035); d.ball(BLUE, -.72, 0, s * .2, .13, .04, .22); }

  let clock = 0, time = 0;
  const height = (x, z, swell) => SEA + swell * (.075 * Math.sin(x * 1.5 + time * 2) + .055 * Math.sin(z * 2.3 - time * 1.6) + .03 * Math.sin((x + z) * 3 + time * 3));
  function update(dt) {
    time += dt; clock = (clock + dt) % AR_SHIP_CYCLE; const t = clock, move = reducedMotion() ? .35 : 1;
    const big = hold(t, S.wave, 2) * move, swell = move * (1 + 1.3 * big);
    for (let i = 0; i < at.count; i++) { const x = flat[2 * i], z = flat[2 * i + 1]; at.setXYZ(i, x, height(x, z, swell), z); }
    at.needsUpdate = true; top.computeBoundingSphere();
    for (let i = 0; i < rim.count; i++) { const [x, y, z] = [round[3 * i], round[3 * i + 1], round[3 * i + 2]]; rim.setXYZ(i, x * RX, y ? height(x * RX, z * RZ, swell) : .04, z * RZ); }
    rim.needsUpdate = true; side.computeBoundingSphere();
    // She rises and falls, nods and leans.
    ride.position.y = SEA + move * (.09 * Math.sin(time * 2) + .14 * big * Math.sin(time * 2.4));
    ride.rotation.set(move * (.075 * Math.sin(time * 1.35) + .12 * big * Math.sin(time * 1.9)), 0, move * (.05 * Math.sin(time * 2 + .9) + .09 * big * Math.sin(time * 2.4 + .9)));
    pennants.forEach((parts, n) => parts.forEach((piece, i) => { piece.rotation.y = (.16 + .1 * big) * Math.sin(time * 6 - i * 1.3 + n); }));
    // Foam round the hull, most at the bow.
    for (let i = 0; i < 46; i++) {
      const bow = i < 16, a = i / (bow ? 16 : 30) * TAU, x = bow ? 2.35 + .45 * chance(i) - .9 * (i % 2) * chance(i + 3) : 2.5 * Math.cos(a), z = bow ? (i % 2 ? 1 : -1) * (.15 + .6 * chance(i + 9)) : .98 * Math.sin(a);
      const pop = (time * (bow ? 1.6 : .7) + chance(i + 20)) % 1, s = (.05 + (bow ? .09 + .08 * big : .04) * Math.sin(pop * Math.PI)) * (bow ? 1 : .8);
      foam.put(i, [x, height(x, z, swell) + (bow ? .14 * Math.sin(pop * Math.PI) : .01), z], [s, s * .55, s]);
    }
    // The dolphin leaps in front of her, one way and later back.
    const first = span(t, S.leap), second = span(t, S.again), going = first > 0 && first < 1 ? first : second > 0 && second < 1 ? second : -1, back = second > 0 && second < 1;
    dolphin.visible = going >= 0 && move === 1;
    if (going >= 0) { const way = back ? -1 : 1, x = way * (-2.6 + 5.2 * going), arc = Math.sin(going * Math.PI); dolphin.position.set(x, SEA - .35 + 1.7 * arc, back ? -1.85 : 1.85); dolphin.rotation.set(0, back ? Math.PI : 0, .9 * Math.cos(going * Math.PI)); }
  }
  update(0);
  mergeRigidParts(THREE, object);

  // One metre from the rudder to the tip of the bowsprit.
  object.updateMatrixWorld(true); const length = new THREE.Box3().setFromObject(ride, true).getSize(new THREE.Vector3()).x, scale = AR_SHIP_LENGTH / length; object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: [RX * 1.16, RZ * 1.2], opacity: .5, y: .003 / scale, name: 'AR sea shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: .85, update };
}
