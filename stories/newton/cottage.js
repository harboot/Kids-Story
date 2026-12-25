import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The stone farmhouse at Woolsthorpe on a snowy winter night: one room, open at the front
// like a doll's house (z = ROOM.front), with a fire, a window on the snow and the night sky.
export const ROOM = Object.freeze({
  half: 5.4, back: -3.8, front: 4.4, height: 5,
  hearth: Object.freeze([-1.6, -3.3]), window: Object.freeze({ x: 2.2, y: 2.75, width: 2.3, tall: 1.9 }),
  lamb: Object.freeze([-3.3, -1.3]), bed: Object.freeze([-4.35, 1.6]), spinner: Object.freeze([4.25, .9]), stool: Object.freeze([1.55, .95]), table: Object.freeze([3.9, -2.2]),
});
const R = ROOM;
/** Height of the top of the stool that the big mug ends up on. */
export const STOOL_TOP = .72;

/** What the camera must clear at (x, z): walls, hearth and furniture. */
export function roomGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < R.front + .4 && (Math.abs(x) > R.half - .5 || z < R.back + .5)) return 9;
  if (near(R.hearth, 1.8)) return 3.2;
  if (near(R.table, 1.1)) return 2;
  if (near(R.lamb, .9)) return 1;
  if (Math.abs(x - R.bed[0]) < 1 && Math.abs(z - R.bed[1]) < 1.6) return 1.4;
  if (near(R.spinner, .9)) return 2;
  return near(R.stool, .5) ? 1.4 : 0;
}

/** A dome of night sky with stars and a moon, and snow falling outside the house. */
export function createWinterNight(THREE, scene, kit) {
  const radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0x5a6fae), high = new THREE.Color(0x141c44), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky'; dome.renderOrder = -2; scene.add(dome);
  const stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6cc, fog: false }), 90);
  for (let i = 0; i < 90; i++) { const a = hash2(i, 1) * TAU, h = .06 + .7 * hash2(i, 2), r = 82; stars.put(i, [Math.sin(a) * r * Math.cos(h), r * Math.sin(h), Math.cos(a) * r * Math.cos(h)], .18 + .28 * hash2(i, 3)); }
  const flakes = createInstances(THREE, scene, 'Snowflakes', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 320);
  // Outside only: behind the back wall (seen through the window) and beside the house.
  const spots = Array.from({ length: 320 }, (_, i) => {
    const a = hash2(i, 4), b = hash2(i, 5);
    return i < 140 ? [a * 9 - 2, R.back - .5 - b * 4] : [(i % 2 ? 1 : -1) * (R.half + .7 + a * 6), -6 + b * 14];
  });
  let time = 0;
  const fall = () => spots.forEach(([x, z], i) => { const u = (hash2(i, 6) + time * (.07 + .04 * hash2(i, 7))) % 1; flakes.put(i, [x + .2 * Math.sin(time * .8 + i), 6.5 * (1 - u), z], .025 + .02 * hash2(i, 8)); });
  fall();
  return { update(dt) { time += dt; fall(); }, reset() { time = 0; fall(); } };
}

export function createCottage(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const stone = [matte(0xc2b39a), matte(0xb3a48c), matte(0xcfc1a6)], beam = matte(0x5e3c28), wood = matte(0x8a5a34), plaster = matte(0xe8d3ac), snow = matte(0xeef4ff), cream = matte(0xfaf0dc), iron = matte(0x3f3d46), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 });
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), W = R.window, depth = R.front - R.back, mid = (R.front + R.back) / 2;

  scene.add(createPatternGround(THREE, { size: 44, segments: 88, jitter: .3, name: 'Cottage floor',
    tint(x, z, h) {
      if (Math.abs(x) < R.half + .3 && z > R.back - .3 && z < R.front) { const row = Math.floor(z / .9), slab = hash2(Math.floor((x + row % 2 * .6) / 1.3), row); return pickTone([0xb99a76, 0xac8d6a, 0xc4a680, 0x9e8264], slab * .85 + h * .15); }
      return pickTone([0xdfe8f8, 0xd2def2, 0xeaf1fc, 0xc8d6ee], hash2(Math.floor(x / 2), Math.floor(z / 2)) * .4 + h * .6);
    } }));

  // Plastered back and side walls on a stone foot, with a hole for the window.
  const wall = (x0, x1, y0, y1) => mesh(box, plaster, (x0 + x1) / 2, (y0 + y1) / 2, R.back - .15, x1 - x0, y1 - y0, .3);
  const wx0 = W.x - W.width / 2, wx1 = W.x + W.width / 2, wy0 = W.y - W.tall / 2, wy1 = W.y + W.tall / 2;
  wall(-R.half, wx0, 0, R.height); wall(wx1, R.half, 0, R.height); wall(wx0, wx1, 0, wy0); wall(wx0, wx1, wy1, R.height);
  for (const s of [-1, 1]) mesh(box, plaster, s * (R.half + .15), R.height / 2, mid, .3, R.height, depth);
  for (let i = 0; i < 14; i++) for (const row of [0, 1, 2]) { const x = -R.half + .4 + i * .76 + row * .18; if (x < R.half - .2) mesh(box, stone[(i + row) % 3], x, .2 + row * .37, R.back + .04, .7, .34, .12 + (i % 2) * .03); }
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) for (const row of [0, 1, 2]) mesh(box, stone[(i * 2 + row) % 3], s * (R.half - .04), .2 + row * .37, R.back + .45 + i * .8 + row * .18, .12 + (i % 2) * .03, .34, .74);
  // Beams, and a snowy roof with a gable over the open front.
  for (const x of [-R.half + .15, -3.6, .35, R.half - .15]) mesh(box, beam, x, R.height / 2, R.back + .08, .26, R.height, .2);
  mesh(box, beam, 0, 4.2, R.back + .1, R.half * 2, .24, .2);
  mesh(box, wood, 0, R.height + .1, mid, R.half * 2 + .5, .2, depth + .3);
  for (const z of [-2.6, -.2, 2.2]) mesh(box, beam, 0, R.height - .18, z, R.half * 2, .34, .28);
  for (const s of [-1, 1]) { mesh(box, beam, s * (R.half + .1), R.height / 2, R.front, .42, R.height + .1, .42); mesh(box, stone[1], s * (R.half + .1), .3, R.front, .7, .6, .7); }
  mesh(box, beam, 0, R.height + .2, R.front, R.half * 2 + .9, .42, .42);
  const gable = new THREE.Shape(); gable.moveTo(-5.7, 0); gable.lineTo(5.7, 0); gable.lineTo(0, 3.2); gable.closePath();
  mesh(new THREE.ShapeGeometry(gable), lambert(THREE, 0xc2b39a, { side: THREE.DoubleSide }), 0, R.height + .35, R.front - .05, 1, 1, 1);
  for (const s of [-1, 1]) { const roof = mesh(box, snow, s * 3.1, R.height + 2.15, mid + .1, 7, .34, depth + .7); roof.rotation.z = -s * .512; for (let i = 0; i < 8; i++) mesh(new THREE.ConeGeometry(.07, .35 + .25 * (i % 3), 5), snow, s * (.7 + i * .72), R.height + 3.55 - i * .41, R.front + .42, 1, 1, 1).rotation.x = Math.PI; }
  mesh(box, stone[0], -3, R.height + 3, -1.4, .8, 2.2, .8); mesh(box, snow, -3, R.height + 4.18, -1.4, .95, .2, .95);
  // Snowy trees and a dry stone wall outside.
  for (const [x, z, h] of [[-9, -7, 4.4], [-11, -1, 3.6], [-8.5, 4, 3], [9, -6.5, 4], [10.5, 1, 3.4], [8, 5.5, 2.6], [-4, -11, 5], [7, -12, 4.6]]) { mesh(drum(.18, .24, .8, 7), wood, x, .4, z); for (let i = 0; i < 3; i++) { mesh(new THREE.ConeGeometry(h * (.34 - .07 * i), h * .38, 8), matte(0x2f5c4e), x, .8 + h * (.16 + .23 * i), z); mesh(new THREE.ConeGeometry(h * (.22 - .05 * i), h * .16, 8), snow, x, .8 + h * (.3 + .23 * i), z); } }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { mesh(box, stone[i % 3], s * (7.2 + .12 * (i % 2)), .25, -5 + i * 1.2, .5, .5, 1.1); mesh(round, snow, s * 7.2, .52, -5 + i * 1.2, .32, .13, .55); }
  // The bare apple tree seen through the window, and the moon above it.
  mesh(drum(.14, .24, 2.2, 7), beam, 3.9, 1.1, R.back - 3.4);
  for (const [dx, y, a, l] of [[-.55, 2.6, .8, 1.5], [.5, 2.75, -.7, 1.4], [0, 3, -.05, 1.3], [-.9, 2.2, 1.25, .9]]) { mesh(drum(.04, .09, l, 6), beam, 3.9 + dx, y, R.back - 3.4).rotation.z = a; mesh(round, snow, 3.9 + dx * 1.3, y + .45, R.back - 3.4, .3, .1, .2); }
  mesh(new THREE.CircleGeometry(.55, 24), new THREE.MeshBasicMaterial({ color: 0xfff4c8, fog: false }), 2.1, 3.7, R.back - 6);

  // The window: crossbars, red curtains and a star that twinkles brighter on a tap.
  prop('window', 'Snowy window', [W.x, R.back + .06], 0, { y: W.y, radius: 1.15 }, 'snow', object => {
    mesh(box, wood, 0, wy0 - .06, .1, W.width + .4, .14, .42, object); mesh(box, wood, 0, wy1 + .06, 0, W.width + .3, .16, .26, object); for (const s of [-1, 1]) mesh(box, wood, s * (W.width / 2 + .05), W.y, 0, .15, W.tall, .26, object);
    mesh(box, wood, 0, W.y, -.1, .08, W.tall, .08, object); mesh(box, wood, 0, W.y, -.1, W.width, .08, .08, object);
    mesh(round, snow, -.45, wy0 + .06, -.05, .55, .11, .16, object); mesh(round, snow, .6, wy0 + .05, -.05, .45, .09, .16, object);
    const curtains = [-1, 1].map(s => { const one = addGroup(THREE, object, 'Curtain', s * (W.width / 2 + .28), wy1 + .15, .2); for (let i = 0; i < 3; i++) mesh(drum(.1, .13, 1.9, 7), matte(i % 2 ? 0xb0444c : 0xc25660), -s * i * .15, -.95, 0, 1, 1, .6, one); return { one, s }; });
    const star = addGroup(THREE, object, 'Christmas star', -.45, W.y + .45, -.25); for (const a of [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4]) { const ray = mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffe37a }), 0, 0, 0, .035, a % (Math.PI / 2) ? .14 : .25, .035, star); ray.rotation.z = a; }
    return (amount, time) => { star.scale.setScalar(1 + .12 * Math.sin(time * 2.4) + amount); star.rotation.z = .6 * amount * Math.sin(time * 3); for (const { one, s } of curtains) { one.scale.x = 1 - .2 * amount; one.rotation.z = s * .02 * Math.sin(time * 1.1); } };
  });

  // The hearth, with logs, flames and a hanging pot.
  const glow = new THREE.PointLight(0xff9a48, 16, 11, 1.6); glow.name = 'Firelight'; glow.position.set(R.hearth[0], 1.2, R.hearth[1] + 1.2); scene.add(glow);
  prop('hearth', 'Fireplace', R.hearth, 0, { y: 1.1, radius: 1.3 }, 'fire', object => {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) mesh(box, stone[(i + (s > 0 ? 1 : 0)) % 3], s * (1.3 + .03 * (i % 2)), .27 + i * .48, 0, .56, .45, 1, object);
    mesh(box, beam, 0, 2.2, .08, 3.4, .32, 1.15, object); mesh(box, stone[2], 0, .06, .45, 3.2, .12, 1.4, object); mesh(box, matte(0x3a2c2a), 0, 1.05, -.4, 2.2, 2.1, .18, object);
    mesh(drum(.7, 1.45, R.height - 2.4, 4).rotateY(Math.PI / 4), plaster, 0, 2.4 + (R.height - 2.4) / 2, -.1, 1.15, 1, .55, object);
    for (const [x, tint, r] of [[-1.2, 0x7fa6a0, .14], [-.8, 0xc0623c, .1], [1.15, 0xe4ac3e, .13]]) { mesh(round, matte(tint), x, 2.36 + r, .3, r, r * 1.1, r, object); mesh(drum(r * .5, r * .6, r, 10), matte(tint), x, 2.36 + r * 2.2, .3, 1, 1, 1, object); }
    for (const [x, z, r] of [[-.22, .1, .3], [.25, .14, -.3], [0, -.04, 1.5]]) mesh(drum(.1, .1, .95, 7).rotateZ(Math.PI / 2), wood, x, .24, z, 1, 1, 1, object).rotation.y = r;
    mesh(box, iron, .55, 1.72, -.05, .03, .65, .03, object); mesh(round, iron, .55, 1.25, -.05, .28, .24, .28, object); mesh(drum(.2, .25, .07, 12), iron, .55, 1.48, -.05, 1, 1, 1, object);
    const flame = addGroup(THREE, object, 'Fire flame', -.1, .28, .08), hot = lambert(THREE, 0xff9a34, { emissive: 0xc04a00 }), core = lambert(THREE, 0xffe07a, { emissive: 0xd89a20 });
    for (const [x, z, h] of [[0, 0, .75], [-.3, .05, .5], [.3, .02, .55], [.12, .18, .4]]) mesh(new THREE.ConeGeometry(.18, h, 6), hot, x, h / 2, z, 1, 1, 1, flame); mesh(new THREE.ConeGeometry(.12, .42, 6), core, 0, .22, .22, 1, 1, 1, flame);
    return (amount, time) => { flame.scale.set(1 + .06 * Math.sin(time * 4.6) + .2 * amount, 1 + .13 * Math.sin(time * 5.7) + .5 * amount, 1); glow.intensity = 16 + 2 * Math.sin(time * 3.1) + 9 * amount; };
  });

  // The big mug: a quart pot on a stool beside the cradle. The scene shows the pot itself
  // only once it has been carried there; the stool is always here.
  const mugHome = { shown: true };
  mesh(drum(.36, .36, .09, 14), wood, R.stool[0], STOOL_TOP - .05, R.stool[1]);
  for (let i = 0; i < 3; i++) mesh(drum(.045, .055, STOOL_TOP - .09, 7), beam, R.stool[0] + .22 * Math.sin(i * 2.1), (STOOL_TOP - .09) / 2, R.stool[1] + .22 * Math.cos(i * 2.1));
  prop('mug', 'Big mug', R.stool, 0, { y: 1.05, radius: .55 }, 'mug', object => {
    const pot = addGroup(THREE, object, 'Quart mug', 0, STOOL_TOP, 0);
    modelMug(THREE, pot, kit);
    return (amount, time, phase) => { pot.visible = mugHome.shown; pot.position.y = STOOL_TOP + .28 * amount * Math.sin(phase * .7) ** 2; pot.rotation.y = .9 * amount * Math.sin(phase * .35); };
  });

  // A side table with a candle.
  prop('candle', 'Candle', R.table, -.3, { y: 1.5, radius: .8 }, 'candle', object => {
    mesh(drum(.75, .75, .09, 18), wood, 0, 1.02, 0, 1, 1, 1, object); for (let i = 0; i < 3; i++) mesh(drum(.06, .08, 1, 7), beam, .45 * Math.sin(i * 2.1), .5, .45 * Math.cos(i * 2.1), 1, 1, 1, object);
    mesh(drum(.2, .24, .07, 14), brass, 0, 1.1, 0, 1, 1, 1, object); mesh(drum(.085, .095, .55, 10), cream, 0, 1.4, 0, 1, 1, 1, object); mesh(round, matte(0xd8964a), .42, 1.18, .1, .2, .12, .16, object);
    const flame = addGroup(THREE, object, 'Candle flame', 0, 1.69, 0); mesh(new THREE.ConeGeometry(.07, .24, 8), lambert(THREE, 0xffd25a, { emissive: 0xd88a10 }), 0, .12, 0, 1, 1, 1, flame);
    return (amount, time, phase) => { flame.scale.set(1 + .5 * amount, 1 + .12 * Math.sin(time * 7) + 1.1 * amount, 1 + .5 * amount); flame.rotation.z = .1 * Math.sin(time * 3) + .2 * amount * Math.sin(phase); };
  });

  furnish(THREE, scene, kit);

  // The spinning wheel by the right wall.
  prop('spinner', 'Spinning wheel', R.spinner, -1.25, { y: 1.1, radius: .9 }, 'spinner', object => {
    for (const x of [-.55, .1, .65]) mesh(drum(.045, .065, .62, 7), beam, x, .3, x === .1 ? .2 : -.05, 1, 1, 1, object); mesh(box, wood, .05, .64, 0, 1.5, .1, .24, object);
    mesh(box, beam, -.45, 1.05, -.1, .09, .85, .07, object); const wheel = addGroup(THREE, object, 'Spinner wheel', -.45, 1.42, 0);
    mesh(new THREE.TorusGeometry(.6, .045, 6, 28), wood, 0, 0, 0, 1, 1, 1, wheel); for (let i = 0; i < 6; i++) mesh(box, beam, 0, 0, 0, .035, 1.2, .03, wheel).rotation.z = i / 6 * Math.PI; mesh(drum(.09, .09, .14, 10).rotateX(Math.PI / 2), brass, 0, 0, 0, 1, 1, 1, wheel);
    mesh(box, wood, .6, .9, 0, .07, .45, .07, object); mesh(drum(.05, .05, .3, 8).rotateZ(Math.PI / 2), brass, .55, 1.13, 0, 1, 1, 1, object); mesh(round, cream, .72, 1.25, 0, .15, .2, .15, object);
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * 4.5 * amount; wheel.rotation.z = -turn; };
  });

  // A woven rug under the cradle.
  [[1.9, 0x8a4a3a], [1.6, 0xd9b36a], [1.25, 0x4f7c70], [.8, 0xf1e2c2]].forEach(([r, tint], i) => mesh(drum(r, r + .03, .022, 26), matte(tint), 0, .014 + i * .013, .4, 1, 1, .7));

  return { mug: mugHome, targets: props.targets, update(dt) { props.update(dt); }, reset() { mugHome.shown = true; props.reset(); } };
}

/**
 * The things of the house, all still: mother's bed, a blanket chest, shelves of pots, herbs
 * and onions from the beams, firewood, a broom and bucket, wool and a wooden horse, and the
 * holly and ivy that English houses hung up at Christmas (there was no Christmas tree yet).
 */
function furnish(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, wood = matte(0x8a5a34), dark = matte(0x5e3c28), linen = matte(0xfdf6e8), straw = matte(0xd9b36a), iron = matte(0x3f3d46);
  const red = matte(0xc0423c), blue = matte(0x5a7fa8), green = matte(0x3f7a4a), ivy = matte(0x6a9a52), clay = matte(0xc0623c), teal = matte(0x7fa6a0), cream = matte(0xfaf0dc), mustard = matte(0xe4ac3e);
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  /** A sprig of holly: leaves round three red berries. */
  const holly = (x, y, z, size = 1) => {
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5; mesh(round, i % 2 ? green : ivy, x + Math.cos(a) * .11 * size, y + Math.sin(a) * .09 * size, z, .12 * size, .06 * size, .04 * size).rotation.z = a; }
    for (const [dx, dy] of [[0, .025], [-.035, -.02], [.035, -.02]]) mesh(round, red, x + dx * size, y + dy * size, z + .045 * size, .032 * size, .032 * size, .032 * size);
  };
  // Garlands along the mantel, the wall beam and over the window.
  for (let i = 0; i <= 12; i++) { const x = R.hearth[0] - 1.6 + i * .267; holly(x, 2.17 - .16 * Math.sin(Math.PI * (i % 4) / 4), R.hearth[1] + .68, .85); }
  for (let i = 0; i <= 20; i++) holly(-5 + i * .5, 4.2 - .2 * Math.sin(Math.PI * (i % 5) / 5), R.back + .25, .9);
  for (let i = 0; i <= 5; i++) holly(R.window.x - 1 + i * .4, R.window.y + R.window.tall / 2 + .3, R.back + .36);

  // Mother's bed along the left wall, with a patchwork quilt.
  const [bx, bz] = R.bed;
  mesh(box, wood, bx, .34, bz, 1.5, .28, 2.7); mesh(box, linen, bx, .56, bz, 1.4, .2, 2.55);
  for (const z of [-1.4, 1.4]) { const head = z < 0; mesh(box, dark, bx, head ? .75 : .45, bz + z, 1.6, head ? 1.5 : .9, .12); for (const x of [-.78, .78]) mesh(round, wood, bx + x, head ? 1.55 : .95, bz + z, .1, .1, .1); }
  mesh(round, linen, bx, .74, bz - .95, .55, .16, .28);
  const patches = [red, blue, mustard, teal, cream];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) mesh(box, patches[(i * 2 + j) % 5], bx - .54 + i * .36, .68, bz - .42 + j * .36, .35, .07, .35);

  // A blanket chest under the window, with folded cloths.
  mesh(box, wood, 2.1, .32, -3.25, 1.7, .6, .7); mesh(box, dark, 2.1, .66, -3.25, 1.8, .1, .78); for (const x of [-.6, .6]) mesh(box, iron, 2.1 + x, .34, -2.89, .09, .62, .02); mesh(round, mustard, 2.1, .46, -2.88, .06, .08, .03);
  [[blue, .76], [linen, .87], [red, .98]].forEach(([tint, y], i) => mesh(box, tint, 1.85 + i * .03, y, -3.25, .75 - i * .08, .11, .5));
  mesh(round, teal, 2.65, .92, -3.25, .18, .2, .18); mesh(drum(.07, .1, .16), teal, 2.65, 1.15, -3.25);

  // Shelves on both side walls with plates and pots.
  for (const s of [-1, 1]) {
    const z = s < 0 ? -2.1 : -1.1;
    for (const [row, y] of [[0, 1.85], [1, 2.75]]) {
      mesh(box, wood, s * (R.half - .22), y, z, .42, .08, 2);
      for (let i = 0; i < 4; i++) {
        const at = z - .7 + i * .47, x = s * (R.half - .26), tint = [blue, clay, teal, mustard][(i + row + (s > 0)) % 4];
        if ((i + row) % 2) { mesh(drum(.23, .23, .05, 18).rotateZ(Math.PI / 2), cream, s * (R.half - .1), y + .27, at); mesh(new THREE.TorusGeometry(.17, .02, 5, 18).rotateY(Math.PI / 2), tint, s * (R.half - .14), y + .27, at); }
        else { mesh(round, tint, x, y + .19, at, .15, .16, .15); mesh(drum(.07, .09, .12), tint, x, y + .39, at); }
      }
    }
  }

  // Herbs, onions and a copper pan hanging from the middle beam.
  [[-3.9, 0], [-3.1, 1], [3, 0], [3.7, 2], [4.4, 1]].forEach(([x, kind]) => {
    const y = R.height - .55, z = -.2;
    mesh(box, cream, x, y - .05, z, .02, .35, .02);
    if (kind === 0) for (let j = 0; j < 6; j++) mesh(round, j % 2 ? green : ivy, x + .09 * Math.cos(j), y - .45 - .06 * (j % 3), z + .09 * Math.sin(j), .08, .2, .08);
    else if (kind === 1) for (let j = 0; j < 6; j++) mesh(round, j % 2 ? clay : straw, x + (j % 2 ? .08 : -.08), y - .3 - j * .11, z, .1, .09, .1);
    else { mesh(drum(.3, .26, .14, 18).rotateX(Math.PI / 2), clay, x, y - .55, z); mesh(box, iron, x, y - .25, z, .05, .4, .03); }
  });

  // Firewood beside the hearth, a broom and a bucket.
  for (const [x, y] of [[0, .13], [.27, .13], [.54, .13], [.13, .35], [.4, .35], [.27, .57]]) { mesh(drum(.13, .13, .8, 8).rotateX(Math.PI / 2), wood, .1 + x, y, -3.3); mesh(drum(.09, .09, .02, 8).rotateX(Math.PI / 2), straw, .1 + x, y, -2.89); }
  const broom = addGroup(THREE, scene, 'Broom', 4.95, 0, -3.3); broom.rotation.z = -.12;
  mesh(drum(.035, .04, 1.9, 7), wood, 0, 1.25, 0, 1, 1, 1, broom); mesh(drum(.08, .24, .55, 10), straw, 0, .3, 0, 1, 1, .7, broom);
  mesh(drum(.3, .24, .4), wood, 4.55, .2, -.75); mesh(new THREE.TorusGeometry(.29, .025, 5, 18).rotateX(Math.PI / 2), iron, 4.55, .34, -.75);

  // In front: a basket of wool and a little wooden horse.
  mesh(drum(.45, .34, .34, 16), matte(0xc8965a), -2.25, .17, 2.35); mesh(new THREE.TorusGeometry(.45, .045, 6, 20).rotateX(Math.PI / 2), wood, -2.25, .34, 2.35);
  [[-2.4, .43, 2.28, red], [-2.1, .44, 2.4, blue], [-2.25, .55, 2.45, cream], [-1.6, .15, 2.75, mustard]].forEach(([x, y, z, tint]) => { mesh(round, tint, x, y, z, .16, .16, .16); mesh(new THREE.TorusGeometry(.162, .012, 4, 14), linen, x, y, z).rotation.set(.8, .5, 0); });
  const horse = addGroup(THREE, scene, 'Toy horse', -.75, 0, 2.55, .5), paint = matte(0xb8743c);
  mesh(box, dark, 0, .07, 0, .75, .06, .32, horse); for (const x of [-.26, .26]) for (const z of [-.14, .14]) mesh(drum(.07, .07, .05, 12).rotateX(Math.PI / 2), red, x, .07, z * 1.25, 1, 1, 1, horse);
  for (const x of [-.2, .2]) mesh(box, paint, x, .22, 0, .08, .26, .12, horse);
  mesh(box, paint, 0, .42, 0, .58, .2, .18, horse); mesh(box, paint, .27, .6, 0, .13, .32, .13, horse).rotation.z = -.35; mesh(box, paint, .39, .73, 0, .26, .14, .13, horse); mesh(box, dark, .24, .68, 0, .06, .3, .15, horse).rotation.z = -.35; mesh(box, red, -.02, .535, 0, .22, .04, .2, horse);
}

/** A quart pot of brown glazed clay, its foot at the origin. */
export function modelMug(THREE, parent, kit) {
  const { mesh, matte } = kit, glaze = matte(0x9a5a36), rim = matte(0xd9b36a);
  mesh(new THREE.CylinderGeometry(.27, .24, .62, 18, 1, true), lambert(THREE, 0x9a5a36, { side: THREE.DoubleSide }), 0, .31, 0, 1, 1, 1, parent);
  mesh(new THREE.CylinderGeometry(.24, .24, .04, 18), glaze, 0, .02, 0, 1, 1, 1, parent);
  for (const [y, r] of [[.62, .27], [.45, .262], [.1, .245]]) mesh(new THREE.TorusGeometry(r, .028, 6, 22).rotateX(Math.PI / 2), rim, 0, y, 0, 1, 1, 1, parent);
  mesh(new THREE.TorusGeometry(.17, .045, 7, 16), glaze, .3, .34, 0, .9, 1.15, 1, parent);
}

/** A little lamb brought in from the cold, lying in a basket by the fire. */
export function createLamb(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Lamb', x, 0, z, yaw);
  const wool = matte(0xf6f0e4), face = matte(0xd9b9a0), black = matte(0x2a2024), pink = matte(0xeaa098);
  mesh(new THREE.CylinderGeometry(.82, .7, .28, 18), matte(0xc8965a), 0, .14, 0, 1, 1, .72, object); mesh(new THREE.TorusGeometry(.82, .06, 6, 22).rotateX(Math.PI / 2), matte(0x9a6a38), 0, .28, 0, 1, 1, .72, object);
  const body = addGroup(THREE, object, 'Lamb body', 0, .45, 0);
  for (const [x1, y, z1, r] of [[0, 0, 0, .38], [-.3, .02, 0, .32], [.22, .02, .08, .3], [-.1, .2, .06, .27], [-.42, .1, -.04, .2]]) mesh(round, wool, x1, y, z1, r, r * .85, r, body);
  const head = addGroup(THREE, body, 'Lamb head', .5, .3, .12); head.rotation.y = .5;
  mesh(round, face, 0, 0, .02, .2, .21, .2, head); mesh(round, wool, 0, .16, -.03, .2, .13, .18, head); mesh(round, pink, 0, -.07, .21, .05, .035, .03, head);
  const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Lamb ear', s * .2, .08, -.02); mesh(round, face, s * .08, -.03, 0, .13, .055, .07, ear); mesh(round, black, -s * .12, -.04, .19, .025, .032, .018, ear); return { ear, s }; });
  const react = createReaction(() => sound('lamb'));
  let time = 0, beat = 0;
  const hit = createHitBox(THREE, object, { y: .6, radius: .85, name: 'Lamb hit area' });
  const lamb = {
    id: 'lamb', object, hit, onTap: react.onTap,
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; beat += step * 6;
      body.position.y = .45 + .2 * tapped * Math.sin(beat * .5) ** 2; body.scale.y = 1 + .03 * Math.sin(time * 1.8);
      head.position.y = .3 + .14 * tapped; head.rotation.x = .1 * Math.sin(time * .9) - .25 * tapped;
      for (const { ear, s } of ears) ear.rotation.z = s * (.1 * Math.sin(time * 1.4 + s) + .5 * tapped * Math.sin(beat));
    },
    reset() { react.reset(); time = beat = 0; lamb.update(0); },
  };
  lamb.update(0);
  return lamb;
}
