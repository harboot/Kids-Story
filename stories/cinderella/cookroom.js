import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createPainter } from '../../core/painter.js';
import { flagstones, plasterWall } from './masonry.js';
import { createFarPalace } from './palace.js';
import { TAU, arc, createInstances, createPropSet, lambert } from './props.js';

// The old kitchen where Cinderella works: a high room of plaster, stone and dark beams with
// a closed ceiling, open only at the front (z = ROOM.front) like a doll's house. The
// stepsisters come through the arched door in the back wall; the window looks at the palace.
export const ROOM = Object.freeze({
  half: 6.6, back: -5.4, front: 5.4, height: 6.4,
  hearth: Object.freeze([-1.75, -4.75]), door: Object.freeze({ x: 4, width: 2.3, top: 3.1 }), hole: Object.freeze([1.15, -5.25]),
  window: Object.freeze({ z: -1.3, y: 3.15, width: 2.6, tall: 2.1 }), sink: Object.freeze([-6.05, -1.3]), clock: Object.freeze([-5.2, -4.45]),
  table: Object.freeze([-4.5, 1.7]), pumpkin: Object.freeze([4.1, 1.5]), dresser: Object.freeze([6.05, -.4]), laundry: Object.freeze([1.75, -2.35]), pans: Object.freeze([1.15, -5.1]),
});
const R = ROOM;

/** What the camera must clear at (x, z): walls, furniture and the props on the floor. */
export function roomGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < R.front + .6 && (Math.abs(x) > R.half - .55 || z < R.back + .6)) return 9;
  if (near(R.hearth, 2)) return 5;
  if (near(R.clock, .9)) return 4;
  if (Math.abs(x - R.dresser[0]) < .75 && Math.abs(z - R.dresser[1]) < 1.6) return 3.6;
  if (near(R.sink, 1.3) || near(R.table, 1.5)) return 1.5;
  if (x > 5 && z > 2.6) return 1.6; // the barrel and the pails
  if (near(R.pumpkin, 1) || near(R.laundry, .85)) return 1.2;
  return 0;
}

export function createCookroom(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const beam = matte(0x6b432a), beamLight = matte(0x855638), plaster = matte(0xeed3a4), plasterWarm = matte(0xe5c48f), stones = [matte(0xb4a590), matte(0xa39482), matte(0xc4b59c)];
  const copper = lambert(THREE, 0xd87a42, { emissive: 0x2a0f04 }), iron = matte(0x474650), cream = matte(0xfaf0dc), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), wood = matte(0xa8703f), leaf = matte(0x6a9a4a), rust = matte(0xc4502e), teal = matte(0x3f8078);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 18) => new THREE.TorusGeometry(r, tube, 6, n);
  const depth = R.front - R.back, mid = (R.front + R.back) / 2, W = R.window, D = R.door;

  // Worn flagstones inside; outside the open front a cobbled yard and grass.
  flagstones(THREE, scene, { x0: -R.half - .1, x1: R.half + .1, z0: R.back - .1, z1: R.front + .1, tones: [0xc9a987, 0xbd9a78, 0xd3b593, 0xb9977a, 0xc4a58e], name: 'Kitchen flagstones' });
  const land = createPatternGround(THREE, { size: 44, segments: 88, jitter: .3, name: 'Kitchen floor',
    tint(x, z, h) {
      if (z < 9.5 && z > 0) return pickTone([0xb9ac96, 0xaea08a, 0xc6b9a2], hash2(Math.floor(x), Math.floor(z)) * .7 + h * .3);
      return pickTone([0x6fa552, 0x7db35c, 0x8cbf64, 0x9ac96e], hash2(Math.floor(x / 2), Math.floor(z / 2)) * .5 + h * .5);
    } });
  land.position.y = -.06; scene.add(land);

  // The back wall with its arched door, and the left wall with its window.
  const backWall = (x0, x1, y0, y1) => mesh(box, plaster, (x0 + x1) / 2, (y0 + y1) / 2, R.back - .15, x1 - x0, y1 - y0, .3);
  const dl = D.x - D.width / 2, dr = D.x + D.width / 2;
  backWall(-R.half, dl, 0, R.height); backWall(dr, R.half, 0, R.height); backWall(dl, dr, D.top, R.height);
  const sideWall = (s, z0, z1, y0, y1) => mesh(box, plasterWarm, s * (R.half + .15), (y0 + y1) / 2, (z0 + z1) / 2, .3, y1 - y0, z1 - z0);
  sideWall(1, R.back, R.front, 0, R.height);
  const wz0 = W.z - W.width / 2, wz1 = W.z + W.width / 2, wy0 = W.y - W.tall / 2, wy1 = W.y + W.tall / 2;
  sideWall(-1, R.back, wz0, 0, R.height); sideWall(-1, wz1, R.front, 0, R.height); sideWall(-1, wz0, wz1, 0, wy0); sideWall(-1, wz0, wz1, wy1, R.height);
  // Uneven plaster over them, sooty above the hearth and paler near the window.
  const soot = new THREE.Color(0x8d7460), pale = new THREE.Color(0xf6e2bc), ochre = new THREE.Color(0xe9cb97);
  plasterWall(THREE, scene, { from: -R.half, to: R.half, height: R.height, holes: [[dl, dr, 0, D.top]], name: 'Back plaster', place: (u, y, out) => [u, y, R.back + out],
    tint(x, y, c) { c.copy(ochre).lerp(pale, Math.min(1, y / 7)).lerp(soot, .5 * Math.exp(-(((x - R.hearth[0]) / 2.3) ** 2)) * Math.min(1, y / 3) + .18 * Math.exp(-y * 1.4)); } });
  for (const s of [-1, 1]) plasterWall(THREE, scene, { from: R.back, to: R.front, height: R.height, holes: s < 0 ? [[wz0, wz1, wy0, wy1]] : [], name: 'Side plaster', place: (u, y, out) => [s * (R.half - out), y, u],
    tint(z, y, c) { c.copy(ochre).lerp(pale, s < 0 ? .7 * Math.exp(-(((z - W.z) / 2.6) ** 2)) : .2).lerp(soot, .2 * Math.exp(-y * 1.2) + .14 * Math.max(0, (y - 4.4) / 2)); } });
  // A stone foot along the walls, and rough stones showing through the plaster.
  for (let i = 0; i < 17; i++) { const x = -R.half + .4 + i * .79; if (x > dl - .4 && x < dr + .4) continue; for (const row of [0, 1]) mesh(box, stones[(i + row * 2) % 3], x + row * .2, .2 + row * .38, R.back + .04, .74, .35, .14 + (i % 2) * .03); }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) for (const row of [0, 1]) mesh(box, stones[(i * 2 + row) % 3], s * (R.half - .04), .2 + row * .38, R.back + .45 + i * .81 + row * .2, .14 + (i % 2) * .03, .35, .76);
  for (const [x, y] of [[-5.9, 3.7], [-5.5, 4], [-3.9, 5.1], [2.3, 4.6], [2.65, 4.35], [6.1, 4.8], [5.8, 1.6], [.45, 5.3], [-4.1, 1.9]]) mesh(round, stones[Math.round(Math.abs(x * 3)) % 3], x, y, R.back, .26, .16, .06);
  // Timber: posts, a rail, slanting braces, ceiling planks and heavy cross beams.
  for (const x of [-R.half + .2, -3.95, .4, dl - .2, dr + .2, R.half - .2]) mesh(box, beam, x, R.height / 2, R.back + .1, .3, R.height, .24);
  mesh(box, beam, 0, 4.85, R.back + .12, R.half * 2, .26, .22);
  for (const s of [-1, 1]) { for (const z of [-2.95, .35, 3]) mesh(box, beam, s * (R.half - .1), R.height / 2, z, .24, R.height, .3); mesh(box, beam, s * (R.half - .12), 4.85, mid, .22, .26, depth); }
  mesh(box, beamLight, 0, R.height + .12, mid, R.half * 2 + .6, .24, depth + .4);
  for (const z of [-4.2, -1.6, 1, 3.6]) mesh(box, beam, 0, R.height - .2, z, R.half * 2, .4, .34);
  for (const s of [-1, 1]) for (const z of [-4.2, 1, 3.6]) mesh(box, beamLight, s * (R.half - .6), R.height - .75, z, 1.5, .2, .22).rotation.z = s * .72;
  // The front: posts, a long beam, and a plaster gable with crossed timbers under a tiled roof.
  for (const s of [-1, 1]) { mesh(box, beam, s * (R.half + .1), R.height / 2, R.front, .5, R.height + .2, .5); mesh(box, stones[1], s * (R.half + .1), .35, R.front, .8, .7, .8); }
  mesh(box, beam, 0, R.height + .2, R.front, R.half * 2 + 1, .5, .5);
  const gable = new THREE.Shape(); gable.moveTo(-6.9, 0); gable.lineTo(6.9, 0); gable.lineTo(0, 4.3); gable.closePath();
  mesh(new THREE.ShapeGeometry(gable), lambert(THREE, 0xeed3a4, { side: THREE.DoubleSide }), 0, R.height + .4, R.front - .05, 1, 1, 1);
  mesh(box, beam, 0, R.height + 2.4, R.front + .02, .3, 4, .16); for (const s of [-1, 1]) { mesh(box, beam, s * 1.7, R.height + 1.55, R.front + .02, .26, 3, .14).rotation.z = s * .85; const roof = mesh(box, rust, s * 3.75, R.height + 2.75, R.front - .6, 9, .3, 1.8); roof.rotation.z = -s * .557; for (let i = 0; i < 9; i++) mesh(drum(.2, .2, .1, 10).rotateX(Math.PI / 2), i % 2 ? rust : matte(0xd8683c), s * (.5 + i * .8), R.height + 4.55 - i * .5, R.front + .34, 1, 1, 1); }

  // Beyond the door: a warm passage up to the fine rooms, with a red carpet.
  const hall = matte(0xc9808a); mesh(box, hall, D.x, 1.9, R.back - 3, 3.4, 4, .2); for (const s of [-1, 1]) mesh(box, hall, D.x + s * 1.6, 1.9, R.back - 1.6, .2, 4, 3); mesh(box, matte(0xf4dcb0), D.x, 3.7, R.back - 1.6, 3.4, .2, 3);
  mesh(box, matte(0xa8324a), D.x, .035, R.back - 1.35, 1.3, .03, 2.9); mesh(box, brass, D.x, 2.1, R.back - 2.86, .9, 1.2, .06); mesh(box, matte(0x7ab0c8), D.x, 2.1, R.back - 2.82, .72, 1, .04); mesh(round, cream, D.x, 2, R.back - 2.8, .16, .22, .03); // a picture in a gold frame
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i + .5) / 9; const stone = mesh(box, stones[i % 3], D.x + Math.cos(a) * 1.28, D.top - .62 + Math.sin(a) * .95, R.back + .14, .42, .34, .3); stone.rotation.z = a - Math.PI / 2; }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) mesh(box, stones[(i + (s > 0)) % 3], D.x + s * 1.26, .26 + i * .5, R.back + .14, i % 2 ? .4 : .32, .47, .3);

  // A braided rag rug, each ring a little higher than the last.
  [[1.75, 0x8a4a3a], [1.5, 0xe4ac3e], [1.22, 0x3f8078], [.92, 0xf1e2c2], [.6, 0xc0623c]].forEach(([r, tint], i) => mesh(drum(r, r + .03, .024, 26), matte(tint), 0, .014 + i * .014, .6, 1, 1, .82));

  // The hearth: a deep stone fireplace with a copper kettle over the flames.
  const fire = { glow: 0 }, glowLight = new THREE.PointLight(0xff9a48, 12, 9, 1.7); glowLight.name = 'Firelight'; glowLight.position.set(R.hearth[0], 1.3, R.hearth[1] + 1.1); scene.add(glowLight);
  prop('hearth', 'Hearth', R.hearth, 0, { y: 1.2, radius: 1.35 }, 'fire', object => {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) mesh(box, stones[(i + (s > 0 ? 1 : 0)) % 3], s * (1.52 + .03 * (i % 2)), .28 + i * .49, 0, .62, .46, 1.2, object);
    mesh(box, beam, 0, 2.62, .08, 4, .36, 1.4, object); mesh(box, stones[2], 0, .06, .5, 3.8, .12, 1.7, object); mesh(box, matte(0x3f3230), 0, 1.25, -.5, 2.6, 2.6, .2, object);
    mesh(drum(.85, 1.75, R.height - 2.8, 4).rotateY(Math.PI / 4), plasterWarm, 0, 2.8 + (R.height - 2.8) / 2, -.12, 1.15, 1, .6, object);
    // On the mantel: jugs, a candlestick and a bunch of flowers.
    [[-1.5, 0x7fa6a0, .15], [-1.12, 0xc0623c, .11], [1.45, 0xe4ac3e, .14]].forEach(([x, tint, r]) => { mesh(round, matte(tint), x, 2.8 + r, .3, r, r * 1.1, r, object); mesh(drum(r * .5, r * .6, r, 10), matte(tint), x, 2.8 + r * 2.2, .3, 1, 1, 1, object); });
    mesh(drum(.05, .06, .3, 8), cream, 1, 3.02, .32, 1, 1, 1, object); mesh(drum(.13, .15, .05, 10), brass, 1, 2.84, .32, 1, 1, 1, object); for (let i = 0; i < 5; i++) mesh(round, i % 2 ? cream : rust, -1.12 + .09 * Math.cos(i * 1.26), 3.15 + .03 * (i % 2), .3 + .09 * Math.sin(i * 1.26), .055, .055, .055, object);
    for (const [x, z, r] of [[-.25, .12, .3], [.28, .16, -.3], [0, -.05, 1.5]]) mesh(drum(.1, .1, 1.1, 7).rotateZ(Math.PI / 2), beamLight, x, .26, z, 1, 1, 1, object).rotation.y = r;
    const kettle = addGroup(THREE, object, 'Copper kettle', 0, 2.3, .1); mesh(box, iron, 0, -.24, 0, .035, .5, .035, kettle);
    mesh(round, copper, 0, -.86, 0, .36, .32, .36, kettle); mesh(drum(.2, .27, .08, 14), copper, 0, -.58, 0, 1, 1, 1, kettle); mesh(round, brass, 0, -.51, 0, .05, .05, .05, kettle); mesh(ring(.27, .025, 14), iron, 0, -.62, 0, 1, 1, .4, kettle); mesh(drum(.045, .075, .36, 8), copper, .4, -.76, 0, 1, 1, 1, kettle).rotation.z = -.8;
    const flame = addGroup(THREE, object, 'Hearth flame', 0, .3, .08), hot = lambert(THREE, 0xff9a34, { emissive: 0xc04a00 }), core = lambert(THREE, 0xffe07a, { emissive: 0xd89a20 });
    for (const [x, z, h] of [[0, 0, .85], [-.34, .05, .55], [.34, .02, .6], [.14, .2, .45], [-.16, .2, .4]]) mesh(new THREE.ConeGeometry(.2, h, 6), hot, x, h / 2, z, 1, 1, 1, flame); mesh(new THREE.ConeGeometry(.13, .5, 6), core, 0, .26, .24, 1, 1, 1, flame);
    const steam = createInstances(THREE, object, 'Kettle steam', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x808080 }), 7);
    return (amount, time) => {
      const lively = Math.max(amount, fire.glow); flame.scale.set(1 + .06 * Math.sin(time * 4.6) + .22 * lively, 1 + .13 * Math.sin(time * 5.7) + .45 * lively, 1 + .06 * Math.sin(time * 4));
      glowLight.intensity = 12 + 1.6 * Math.sin(time * 3.1) + 9 * lively; kettle.rotation.z = .025 * Math.sin(time * 1.3) + .1 * amount * Math.sin(time * 5);
      for (let i = 0; i < 7; i++) { const u = (time * .32 + i / 7) % 1; steam.put(i, [.56 + .16 * u + .05 * Math.sin(time + i), 1.72 + .75 * u, .15 + .35 * u], (.05 + .1 * u) * Math.sin(Math.PI * u) * (1 + 1.1 * amount) + .001); }
    };
  });
  // Firewood beside it, and herbs, onions and garlic hanging from the beams.
  for (const [x, y] of [[0, .13], [.27, .13], [.54, .13], [.13, .35], [.4, .35], [.27, .57]]) mesh(drum(.13, .13, .8, 8).rotateX(Math.PI / 2), y > .3 ? wood : beamLight, .42 + x * .9 - .28, y, -4.72, 1, 1, 1);
  const hanging = addGroup(THREE, scene, 'Hanging herbs');
  [[-3.1, 0], [-2.3, 1], [2, 2], [2.8, 0], [3.6, 1], [-.6, 2], [.6, 1]].forEach(([x, kind], i) => {
    const z = i < 2 ? -1.4 : -1.42, y = R.height - .5; mesh(box, cream, x, y - .12, z, .02, .4, .02, hanging);
    if (kind === 0) for (let j = 0; j < 6; j++) mesh(round, j % 2 ? leaf : matte(0x86b45c), x + .1 * Math.cos(j * 1.05), y - .5 - .06 * (j % 3), z + .1 * Math.sin(j * 1.05), .08, .22, .08, hanging);
    else for (let j = 0; j < 7; j++) mesh(round, kind === 1 ? (j % 2 ? matte(0xd89a4c) : matte(0xc0623c)) : cream, x + (j % 2 ? .08 : -.08), y - .34 - j * .11, z, .1, .09, .1, hanging);
  });

  // The window: crossbars, curtains, a flower pot, and a robin on the sill.
  prop('window', 'Kitchen window', [-R.half + .02, W.z], Math.PI / 2, { y: W.y, radius: 1.2 }, 'robin', object => {
    mesh(box, beamLight, 0, wy0 - .06, .1, W.width + .5, .14, .6, object); mesh(box, beamLight, 0, wy1 + .06, 0, W.width + .4, .16, .3, object); for (const s of [-1, 1]) mesh(box, beamLight, s * (W.width / 2 + .06), W.y, 0, .16, W.tall, .3, object);
    mesh(box, beamLight, 0, W.y, -.08, .08, W.tall, .08, object); mesh(box, beamLight, 0, W.y + .1, -.08, W.width, .08, .08, object);
    mesh(drum(.03, .03, W.width + .9, 8).rotateZ(Math.PI / 2), brass, 0, wy1 + .22, .22, 1, 1, 1, object);
    mesh(drum(.17, .12, .28, 10), rust, .85, wy0 + .14, .2, 1, 1, 1, object); for (let i = 0; i < 7; i++) mesh(round, i % 3 ? leaf : matte(0xf07aa0), .85 + .13 * Math.cos(i * .9), wy0 + .38 + .06 * (i % 3), .2 + .13 * Math.sin(i * .9), .09, .09, .09, object);
    const check = [matte(0xd8604a), cream], curtains = [-1, 1].map(s => { const one = addGroup(THREE, object, 'Curtain', s * (W.width / 2 + .3), wy1 + .2, .22); for (let i = 0; i < 4; i++) mesh(drum(.1, .13, 1.9, 7), check[i % 2], -s * i * .16, -.95, 0, 1, 1, .6, one); return { one, s }; });
    const bird = addGroup(THREE, object, 'Robin', -.45, wy0 + .02, .22), brown = matte(0x8a6448); mesh(round, brown, 0, .15, 0, .13, .13, .17, bird); mesh(round, matte(0xe8683a), 0, .15, .07, .105, .11, .12, bird); mesh(round, brown, 0, .3, .06, .095, .09, .095, bird); mesh(new THREE.ConeGeometry(.025, .08, 5).rotateX(Math.PI / 2), matte(0xe0a43c), 0, .29, .18, 1, 1, 1, bird); mesh(box, brown, 0, .15, -.2, .08, .025, .16, bird); for (const s of [-1, 1]) { mesh(round, matte(0x2a2024), s * .055, .32, .125, .016, .018, .014, bird); mesh(round, matte(0x6e4e38), s * .12, .16, -.03, .03, .08, .13, bird); }
    return (amount, time, phase) => { for (const { one, s } of curtains) { one.scale.x = 1 - .25 * amount; one.rotation.z = s * .025 * Math.sin(time * 1.1); } bird.position.y = wy0 + .02 + .16 * amount * Math.sin(phase) ** 2; bird.rotation.y = .5 * Math.sin(time * .7) + .5 * amount * Math.sin(phase * .5); bird.rotation.x = -.2 * amount; };
  });
  const sunbeam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.7, 6.4, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: .09, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  sunbeam.name = 'Sunbeam'; sunbeam.position.set(-R.half + 2.6, 1.75, W.z + .25); sunbeam.rotation.z = 1.08; sunbeam.renderOrder = 2; scene.add(sunbeam);

  // The stone sink with its iron pump: the handle works and water runs into a bucket.
  prop('pump', 'Water pump', R.sink, Math.PI / 2, { y: .9, radius: .85 }, 'pump', object => {
    mesh(box, stones[2], 0, .62, .05, 2.2, .3, .95, object); mesh(box, matte(0x8a7c6c), 0, .775, .1, 1.9, .02, .66, object); for (const s of [-1, 1]) mesh(box, stones[1], s * .85, .25, .05, .3, .5, .8, object);
    mesh(drum(.11, .15, .95, 10), iron, -.35, 1.24, -.18, 1, 1, 1, object); mesh(round, iron, -.35, 1.76, -.18, .15, .12, .15, object); mesh(drum(.05, .06, .4, 8).rotateX(Math.PI / 2), iron, -.35, 1.42, .08, 1, 1, 1, object); mesh(drum(.055, .055, .14, 8), iron, -.35, 1.36, .27, 1, 1, 1, object);
    const handle = addGroup(THREE, object, 'Pump handle', -.35, 1.64, -.18); mesh(box, iron, .3, .1, 0, .7, .06, .06, handle).rotation.z = .25; mesh(round, rust, .64, .19, 0, .08, .08, .08, handle);
    mesh(drum(.26, .2, .34, 12), wood, -.35, .95, .27, 1, 1, 1, object); mesh(ring(.245, .02, 14).rotateX(Math.PI / 2), brass, -.35, 1.02, .27, 1, 1, 1, object); mesh(drum(.235, .235, .02, 12), matte(0x7fd0ec), -.35, 1.115, .27, 1, 1, 1, object);
    for (const [x, tint] of [[.35, 0xfaf0dc], [.45, 0x7fa6a0], [.42, 0xfaf0dc]].entries()) mesh(drum(.24, .16, .05, 14), matte(tint[1]), tint[0] + .1, .82 + x * .055, .1, 1, 1, 1, object);
    const drops = createInstances(THREE, object, 'Pump water', new THREE.IcosahedronGeometry(.04, 1), lambert(THREE, 0x8adcf8, { emissive: 0x2a6a80 }), 14);
    return (amount, time, phase) => { handle.rotation.z = -.45 * amount * (.5 - .5 * Math.cos(phase)); for (let i = 0; i < 14; i++) { const u = (time * 1.7 + i / 14) % 1; drops.put(i, [-.35 + .02 * Math.sin(i * 2.4), 1.29 - .17 * u, .27], [1, 1.5, 1].map(n => n * amount + .001)); } };
  });

  // The tall clock: at twelve the magic will end. A tap spins the hands to midnight.
  prop('clock', 'Tall clock', R.clock, .6, { y: 1.9, radius: 1.05 }, 'clock', object => {
    mesh(box, beam, 0, .2, 0, 1, .4, .6, object); mesh(box, wood, 0, 1.25, 0, .72, 1.8, .46, object); mesh(box, matte(0x3f2a22), 0, 1.25, .232, .46, 1.4, .02, object); mesh(box, beam, 0, 2.6, 0, 1, .98, .6, object); mesh(new THREE.ConeGeometry(.74, .42, 4).rotateY(Math.PI / 4), wood, 0, 3.3, 0, 1, 1, .62, object); mesh(round, brass, 0, 3.56, 0, .08, .1, .08, object);
    mesh(drum(.38, .38, .04, 24).rotateX(Math.PI / 2), cream, 0, 2.6, .31, 1, 1, 1, object); mesh(ring(.39, .035, 24), brass, 0, 2.6, .33, 1, 1, 1, object); for (let i = 0; i < 12; i++) mesh(box, iron, Math.sin(i / 12 * TAU) * .31, 2.6 + Math.cos(i / 12 * TAU) * .31, .335, i % 3 ? .02 : .035, i % 3 ? .02 : .06, .012, object).rotation.z = -i / 12 * TAU;
    const hand = (name, length, width) => { const one = addGroup(THREE, object, name, 0, 2.6, .35); mesh(box, iron, 0, length / 2, 0, width, length, .012, one); return one; }, hours = hand('Hour hand', .19, .04), minutes = hand('Minute hand', .28, .026);
    const pendulum = addGroup(THREE, object, 'Pendulum', 0, 1.95, .27); mesh(box, brass, 0, -.45, 0, .03, .9, .02, pendulum); mesh(drum(.13, .13, .04, 16).rotateX(Math.PI / 2), brass, 0, -.95, 0, 1, 1, 1, pendulum);
    return (amount, time) => { pendulum.rotation.z = .15 * Math.sin(time * 2.6); minutes.rotation.z = TAU * .35 * (1 - amount); hours.rotation.z = TAU * .11 * (1 - amount); object.rotation.z = .012 * amount * Math.sin(time * 9); };
  });

  // Copper pans in a row on the back wall: they swing and ring one after another.
  prop('pans', 'Copper pans', R.pans, 0, { y: 3.25, radius: .95 }, 'pans', object => {
    mesh(box, beamLight, 0, 3.95, -.05, 2.1, .14, .16, object);
    const pans = [[-.78, .3], [-.12, .24], [.42, .19], [.84, .14]].map(([x, r]) => { const one = addGroup(THREE, object, 'Pan', x, 3.86, .12); mesh(box, iron, 0, -.26, 0, .045, .52, .03, one); mesh(drum(r, r * .9, .1, 18).rotateX(Math.PI / 2), copper, 0, -.5 - r, 0, 1, 1, 1, one); mesh(drum(r * .8, r * .8, .02, 18).rotateX(Math.PI / 2), brass, 0, -.5 - r, .05, 1, 1, 1, one); return one; });
    return (amount, time, phase) => pans.forEach((pan, i) => { pan.rotation.z = .34 * amount * Math.sin(phase - i * .8) + .012 * Math.sin(time + i); });
  });

  // The call bells over the door: the stepsisters ring for her all day.
  const bells = { ring: 0 };
  prop('bells', 'Call bells', [D.x, R.back + .2], 0, { y: 4.35, radius: .95 }, 'bells', object => {
    mesh(box, beamLight, 0, 4.6, 0, 2.5, .3, .12, object);
    const row = [-.95, -.48, 0, .48, .95].map(x => { const one = addGroup(THREE, object, 'Call bell', x, 4.45, .18); mesh(box, iron, 0, .03, -.05, .03, .16, .1, one); mesh(drum(.06, .16, .2, 12), brass, 0, -.14, 0, 1, 1, 1, one); mesh(ring(.155, .018, 14).rotateX(Math.PI / 2), brass, 0, -.24, 0, 1, 1, 1, one); mesh(round, iron, 0, -.27, 0, .04, .05, .04, one); return one; });
    return (amount, time, phase) => row.forEach((bell, i) => { bell.rotation.z = .55 * Math.max(amount, bells.ring) * Math.sin(phase * 1.35 - i * .9); });
  });

  // The kitchen table: a loaf, a mixing bowl, a rolling pin that rolls, and apples that hop.
  prop('table', 'Kitchen table', R.table, .2, { y: 1, radius: 1.05 }, 'table', object => {
    mesh(box, wood, 0, .92, 0, 2.3, .14, 1.25, object); for (const x of [-1, 1]) for (const z of [-.45, .45]) mesh(box, beamLight, x * .95, .43, z, .17, .86, .17, object); mesh(box, beamLight, 0, .28, 0, 1.8, .1, .1, object);
    mesh(round, matte(0xd8964a), -.62, 1.13, -.15, .34, .19, .22, object); for (let i = 0; i < 3; i++) mesh(box, matte(0xf6dca4), -.8 + i * .18, 1.3, -.15, .05, .03, .24, object).rotation.y = .4;
    mesh(new THREE.CylinderGeometry(.3, .17, .26, 16, 1, true), lambert(THREE, 0x7fa6a0, { side: THREE.DoubleSide }), .15, 1.12, -.2, 1, 1, 1, object); mesh(drum(.27, .2, .16, 14), cream, .15, 1.1, -.2, 1, 1, 1, object); mesh(drum(.02, .025, .6, 6), wood, .27, 1.4, -.2, 1, 1, 1, object).rotation.z = -.4;
    const pin = addGroup(THREE, object, 'Rolling pin', -.2, 1.075, .35); mesh(drum(.085, .085, .62, 12).rotateZ(Math.PI / 2), matte(0xe0b27a), 0, 0, 0, 1, 1, 1, pin); for (const s of [-1, 1]) mesh(drum(.035, .035, .16, 8).rotateZ(Math.PI / 2), rust, s * .38, 0, 0, 1, 1, 1, pin); mesh(box, rust, 0, .08, 0, .1, .012, .05, pin);
    const apples = [[.72, .1], [.92, .28], [.62, .36]].map(([x, z], i) => { const apple = addGroup(THREE, object, 'Apple', x, 1.1, z); mesh(round, matte(i % 2 ? 0x9cc04c : 0xd8483a), 0, 0, 0, .12, .115, .12, apple); mesh(box, beam, 0, .13, 0, .015, .06, .015, apple); return apple; });
    return (amount, time, phase) => { const roll = .12 * amount * Math.sin(phase * .7); pin.position.z = .35 + roll; pin.rotation.x = roll / .085; apples.forEach((apple, i) => { apple.position.y = 1.1 + .3 * amount * Math.sin(phase * .8 - i * .8) ** 2; }); };
  });

  // A crate of pumpkins: the biggest swells and glows, as if it knew what is coming.
  prop('pumpkin', 'Big pumpkin', R.pumpkin, -.3, { y: .55, radius: .85 }, 'pumpkin', object => {
    mesh(drum(.95, .95, .05, 18), matte(0xe0bc6c), 0, .03, 0, 1, 1, .85, object);
    const skin = lambert(THREE, 0xf0862e, { emissive: 0x000000, userData: { recolors: true } }), shine = new THREE.Color(0xffb52e), pumpkin = addGroup(THREE, object, 'Pumpkin', 0, .02, 0);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, skin, Math.sin(a) * .28, .42, Math.cos(a) * .28, .3, .4, .3, pumpkin); } mesh(drum(.05, .09, .26, 7), leaf, .02, .88, 0, 1, 1, 1, pumpkin).rotation.z = -.3; mesh(round, leaf, .22, .82, .08, .2, .035, .14, pumpkin).rotation.z = -.2;
    for (const [x, z, r, tint] of [[.78, .32, .22, 0xe89a3c], [-.72, .4, .19, 0xd8b04a]]) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, matte(tint), x + Math.sin(a) * r * .5, r * .85, z + Math.cos(a) * r * .5, r * .66, r * .85, r * .66, object); } mesh(drum(.025, .04, .12, 6), leaf, x, r * 1.75, z, 1, 1, 1, object); }
    return (amount, time, phase) => { pumpkin.scale.set(1 + .13 * amount, 1 + .13 * amount + .05 * amount * Math.sin(phase), 1 + .13 * amount); pumpkin.rotation.y = .4 * amount * Math.sin(phase * .5); skin.emissive.copy(shine).multiplyScalar(.55 * amount); };
  });

  // The dresser with its blue plates and hanging cups.
  prop('dresser', 'Dresser', R.dresser, -Math.PI / 2, { y: 1.7, radius: 1.25 }, 'plates', object => {
    mesh(box, wood, 0, .55, 0, 2.6, 1.1, .8, object); mesh(box, beamLight, 0, 1.13, .02, 2.75, .1, .9, object); mesh(box, beamLight, 0, 2.2, -.3, 2.6, 2.1, .12, object); for (const s of [-1, 1]) { mesh(box, beam, s * 1.3, 2.2, -.12, .1, 2.1, .4, object); mesh(box, beam, s * .62, .55, .41, 1.1, .85, .03, object); mesh(round, brass, s * .16, .6, .45, .05, .05, .05, object); } mesh(box, beam, 0, 3.3, -.1, 2.9, .16, .56, object);
    const plates = []; for (const y of [1.75, 2.55]) { mesh(box, beam, 0, y - .24, -.1, 2.6, .06, .36, object); for (let i = 0; i < 4; i++) { const plate = addGroup(THREE, object, 'Plate', -.95 + i * .63, y - .2, -.1), blue = matte((i + (y > 2)) % 2 ? 0x5a8ab8 : 0xd8604a); mesh(drum(.25, .25, .04, 18).rotateX(Math.PI / 2), cream, 0, .26, 0, 1, 1, 1, plate); mesh(ring(.19, .02, 18), blue, 0, .26, .025, 1, 1, 1, plate); mesh(round, blue, 0, .26, .02, .07, .07, .02, plate); plate.rotation.x = -.14; plates.push(plate); } }
    [[-.8, 0xc0623c], [-.35, 0x7fa6a0], [.7, 0xe4ac3e]].forEach(([x, tint]) => { mesh(drum(.12, .1, .26, 12), matte(tint), x, 1.31, .2, 1, 1, 1, object); mesh(ring(.07, .02, 10), matte(tint), x + .14, 1.32, .2, 1, 1, 1, object); });
    return (amount, time, phase) => plates.forEach((plate, i) => { plate.rotation.z = .3 * amount * Math.sin(phase - i * .75); });
  });

  // The laundry basket: socks jump out of the pile; the thrown gown lands on it (`laundry.pile`).
  const laundry = { drop: 0 };
  prop('laundry', 'Laundry basket', R.laundry, .3, { y: .55, radius: .75 }, 'laundry', object => {
    mesh(drum(.62, .5, .5, 16), matte(0xc8965a), 0, .26, 0, 1, 1, .8, object); for (const y of [.14, .3, .46]) mesh(ring(.55 + y * .16, .035, 18).rotateX(Math.PI / 2), wood, 0, y, 0, 1, 1, .8, object);
    const pile = addGroup(THREE, object, 'Laundry pile', 0, .5, 0); [[-.25, .04, 0xfaf0dc], [.2, .05, 0x7fa6a0], [0, .12, 0xf07aa0], [.05, .02, 0xe4ac3e]].forEach(([x, y, tint], i) => mesh(round, matte(tint), x, y, (i % 2 ? .12 : -.12), .3, .17, .26, pile));
    const socks = [[-.22, 0xd8604a], [.02, 0xe4ac3e], [.26, 0x5a8ab8]].map(([x, tint], i) => { const sock = addGroup(THREE, object, 'Sock', x, .55, .1 - i * .1); mesh(drum(.055, .055, .24, 8), matte(tint), 0, .1, 0, 1, 1, 1, sock); mesh(round, matte(tint), .06, -.02, 0, .12, .06, .06, sock); mesh(drum(.06, .06, .05, 8), cream, 0, .21, 0, 1, 1, 1, sock); return sock; });
    return (amount, time, phase) => { pile.scale.y = 1 - .3 * laundry.drop + .15 * amount; socks.forEach((sock, i) => { sock.position.y = .5 + .85 * amount * Math.sin(phase * .6 - i * .6) ** 2; sock.rotation.z = .8 * amount * Math.sin(phase * .6 - i); }); };
  });

  furnish(THREE, scene);
  // Embers in the hearth, and the light of the window on the floor.
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.7), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: .2, depthWrite: false, fog: false })); patch.name = 'Sunlight on the floor'; patch.rotation.set(-Math.PI / 2, 0, .12); patch.position.set(-3.1, .012, W.z + .55); patch.renderOrder = 1; scene.add(patch);
  // The mouse hole at the foot of the back wall, and a stool.
  mesh(drum(.27, .27, .1, 16).rotateX(Math.PI / 2), matte(0x2e211d), R.hole[0], .2, R.back + .14, 1, 1.2, 1); mesh(ring(.28, .05, 18), beamLight, R.hole[0], .2, R.back + .2, 1, 1.2, 1);
  mesh(drum(.36, .36, .09, 14), wood, -3.7, .52, -3.3, 1, 1, 1); for (let i = 0; i < 3; i++) mesh(drum(.045, .055, .5, 7), beamLight, -3.7 + .22 * Math.sin(i * 2.1), .25, -3.3 + .22 * Math.cos(i * 2.1), 1, 1, 1);

  return { fire, bells, laundry, targets: props.targets,
    update(dt) { props.update(dt); }, reset() { fire.glow = bells.ring = laundry.drop = 0; props.reset(); } };
}

/** Everything that only stands or hangs there: shelves, sacks, a barrel, tools, a candle wheel. One mesh. */
function furnish(THREE, scene) {
  const paint = createPainter(THREE), box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 2), drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), hoop = (r, t, n = 20) => new THREE.TorusGeometry(r, t, 6, n);
  const wood = 0xa8703f, dark = 0x6b432a, pale = 0xc8965a, iron = 0x474650, brass = 0xe6b440, cream = 0xfaf0dc, slab = (tint, at, scale, turn) => paint.add(box, tint, { at, scale, turn });
  // A spice shelf between the hearth and the door: jars with cloth lids, and bundles of herbs under it.
  const shelf = (x, y, z, wide, yaw) => { const c = Math.cos(yaw), n = Math.sin(yaw), at = (u, h, out) => [x + u * c + out * n, y + h, z - u * n + out * c]; slab(wood, at(0, 0, .17), [wide, .06, .34], [0, yaw, 0]); for (const u of [-.38, .38]) { slab(dark, at(u * wide, -.12, .1), [.06, .22, .2], [0, yaw, 0]); } return at; };
  const jars = (at, list) => list.forEach(([u, r, h, tint, lid]) => { paint.add(drum(r, r * .86, h), tint, { at: at(u, .03 + h / 2, .17) }); paint.add(drum(r * .98, r * 1.1, .05), lid, { at: at(u, .05 + h, .17) }); paint.add(ball, lid, { at: at(u, .08 + h, .17), scale: [r * .8, .035, r * .8] }); });
  const left = shelf(-R.half + .02, 2.45, 2.9, 2.2, Math.PI / 2); // on the left wall, above the table
  jars(left, [[-.82, .13, .3, 0xd8604a, cream], [-.5, .11, .24, 0xe4ac3e, 0xd8604a], [-.18, .14, .34, 0x7fa6a0, cream], [.18, .1, .22, 0x9a5a7a, 0xf0c850], [.5, .13, .28, 0xe0904a, cream], [.84, .11, .24, 0x86b45c, 0xd8604a]]);
  const upper = shelf(-R.half + .02, 3.25, 2.9, 2.2, Math.PI / 2);
  for (let i = 0; i < 5; i++) { paint.add(drum(.2, .12, .07, 18), i % 2 ? 0x7fa6a0 : cream, { at: upper(-.8 + i * .4, .2, .17), turn: [Math.PI / 2 - .2, Math.PI / 2, 0] }); paint.add(hoop(.17, .014, 18), i % 2 ? cream : 0xd8604a, { at: upper(-.8 + i * .4, .2, .215), turn: [-.2, Math.PI / 2, 0] }); }
  // Sacks of flour and a basket of leeks in the left corner.
  for (const [x, z, r, tint] of [[-5.75, 4.35, .5, 0xe6d3ae], [-5.05, 4.75, .42, 0xdcc498]]) { paint.add(ball, tint, { at: [x, r * .82, z], scale: [r, r * .95, r * .9] }); paint.add(drum(r * .34, r * .5, r * .3, 10), tint, { at: [x, r * 1.72, z] }); paint.add(hoop(r * .36, .03, 12), 0x9a6638, { at: [x, r * 1.66, z], turn: [Math.PI / 2, 0, 0] }); paint.add(ball, cream, { at: [x, r * 1.86, z], scale: [r * .4, r * .12, r * .4] }); }
  // On the right wall: her cloak and straw hat on pegs; a barrel, a mop and pails below.
  const X = R.half - .05; slab(dark, [X - .04, 2.75, 2.9], [.08, .16, 2.3]); for (const z of [2, 2.6, 3.2, 3.8]) paint.add(drum(.03, .04, .2, 7), wood, { at: [X - .15, 2.76, z], turn: [0, 0, Math.PI / 2 - .25] });
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .17; paint.add(drum(.06, .15, 1.25, 7), i % 2 ? 0x4f7a72 : 0x3f6a63, { at: [X - .2, 2.06, 2.6 + a * 1.15], turn: [a * .2, 0, 0], scale: [1, 1, 1] }); } paint.add(ball, 0x4f7a72, { at: [X - .2, 2.68, 2.6], scale: [.16, .14, .4] });
  paint.add(drum(.42, .44, .03, 22), 0xe8c87a, { at: [X - .13, 2.58, 3.75], turn: [0, 0, Math.PI / 2] }).add(ball, 0xdfba66, { at: [X - .17, 2.58, 3.75], scale: [.17, .22, .22] }).add(hoop(.225, .03, 18), 0xc0623c, { at: [X - .18, 2.58, 3.75], turn: [0, Math.PI / 2, 0] });
  const [bx, bz] = [5.75, 3.35]; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; slab(i % 2 ? 0x9a6638 : 0xa8723f, [bx + Math.sin(a) * .47, .58, bz + Math.cos(a) * .47], [.215, 1.16, .06], [0, a, 0]); } for (const [y, r] of [[.16, .49], [.58, .515], [1, .49]]) paint.add(hoop(r, .025, 24), iron, { at: [bx, y, bz], turn: [Math.PI / 2, 0, 0] }); paint.add(drum(.46, .46, .05, 18), pale, { at: [bx, 1.14, bz] });
  for (const [i, tint] of [0xd8483a, 0xe8b23c, 0xd8483a, 0x9cc04c, 0xd8483a].entries()) { const a = i * 1.3; paint.add(ball, tint, { at: [bx + .22 * Math.sin(a), 1.27, bz + .22 * Math.cos(a)], scale: [.12, .115, .12] }).add(drum(.01, .014, .07, 5), dark, { at: [bx + .22 * Math.sin(a), 1.4, bz + .22 * Math.cos(a)] }); }
  for (const [x, z] of [[4.95, 4.4], [5.85, 4.45]]) { paint.add(drum(.27, .2, .36, 14), wood, { at: [x, .18, z] }).add(drum(.245, .245, .02, 14), 0x9ad4e8, { at: [x, .33, z] }); for (const y of [.08, .29]) paint.add(hoop(.232 + (y > .2 ? .035 : 0), .016, 18), iron, { at: [x, y, z], turn: [Math.PI / 2, 0, 0] }); paint.add(new THREE.TorusGeometry(.27, .014, 5, 16, Math.PI), iron, { at: [x, .33, z], turn: [.5, .3, 0] }); }
  paint.add(drum(.025, .028, 1.9, 7), pale, { at: [X - .3, 1, 1.35], turn: [0, 0, -.2] }); for (let i = 0; i < 9; i++) paint.add(ball, i % 2 ? cream : 0xe4dcc8, { at: [X - .5 + .05 * Math.sin(i * 2), .12 + .03 * (i % 3), 1.35 + (i - 4) * .05], scale: [.05, .13, .05] });
  // A cartwheel with candles under the beams, a horseshoe over the hearth, and cobwebs in the corners.
  const wheel = [1.9, 5.05, 1]; paint.add(hoop(.95, .06, 26), dark, { at: wheel, turn: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) slab(dark, wheel, [1.9, .05, .07], [0, i * Math.PI / 3, 0]); paint.add(drum(.014, .014, 1, 5), iron, { at: [wheel[0], 5.55, wheel[2]] });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = wheel[0] + Math.sin(a) * .95, z = wheel[2] + Math.cos(a) * .95; paint.add(drum(.09, .07, .04, 10), brass, { at: [x, 5.12, z] }).add(drum(.04, .045, .2 + .05 * (i % 3), 8), cream, { at: [x, 5.24, z] }); }
  for (let i = 0; i < 9; i++) { const a = -2.2 + i * .55; paint.add(ball, iron, { at: [R.hearth[0] + .2 * Math.sin(a), 3.72 + .24 * Math.cos(a), R.back + 1.02], scale: [.045, .05, .025] }); }
  for (let i = 0; i < 14; i++) paint.add(ball, i % 3 ? 0x3b302c : 0xff8a3a, { at: [R.hearth[0] - .8 + (i * .618 % 1) * 1.6, .16, R.hearth[1] + .1 + .3 * Math.sin(i * 2.4)], scale: [.07, .045, .06], turn: [i, i, 0] });
  // Her own few things by the hearth: a stool with mending, wooden clogs, a bellows and a poker.
  slab(0x8a5a34, [-3.72, .6, -3.3], [.42, .03, .34], [0, .5, 0]); paint.add(ball, 0x7fa6a0, { at: [-3.72, .66, -3.3], scale: [.2, .07, .16] }).add(ball, 0xc0623c, { at: [-3.58, .72, -3.22], scale: [.06, .06, .06] });
  for (const s of [-1, 1]) paint.add(ball, 0xb98a55, { at: [.62 + s * .1, .07, -3.95], scale: [.075, .07, .17], turn: [0, .3, 0] }).add(ball, 0x5a3a26, { at: [.62 + s * .1 - .02, .11, -4], scale: [.05, .04, .08], turn: [0, .3, 0] });
  paint.add(drum(.018, .018, 1.35, 6), iron, { at: [-4, .7, -4.55], turn: [-.16, 0, .05] }).add(hoop(.06, .014, 10), iron, { at: [-4.03, 1.42, -4.66] });
  paint.mesh('Kitchen things', scene, { flatShading: true });
}

/** What the window looks out on: hedges, round trees, and the palace on its far hill. */
export function createWindowView(THREE, scene, kit) {
  const { mesh, round, box, matte } = kit, view = addGroup(THREE, scene, 'Window view'), green = [matte(0x6fa552), matte(0x5a9150), matte(0x86b85e)];
  for (let i = 0; i < 9; i++) mesh(round, green[i % 3], -11.5 - (i % 3), .7, -10 + i * 2.2, 1.6, 1.3, 1.6, view);
  for (const [x, z, h] of [[-15, -9, 3.4], [-17, -2.5, 4], [-14.5, 3.5, 3.2]]) { mesh(new THREE.CylinderGeometry(.25, .35, h, 7), matte(0x7a5232), x, h / 2, z, 1, 1, 1, view); for (const [dx, dy, r] of [[0, 0, 1.6], [1, -.4, 1.1], [-.9, -.3, 1.2]]) mesh(round, green[(h * 10 | 0) % 3], x + dx * .5, h + dy, z + dx, r, r, r, view); }
  createFarPalace(THREE, view, kit, { x: -52, z: -40, yaw: .9 });
}

const line = (a, b, n) => Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
const path = (points, n) => points.slice(1).flatMap((p, i) => line(points[i], p, n));
const circle = ([x, y], r, n, from = 0, to = TAU) => Array.from({ length: n }, (_, i) => { const a = from + (to - from) * i / n; return [x + Math.sin(a) * r, y + Math.cos(a) * r]; });
/** Sparks from the fire draw these two dreams: the palace, and a round golden coach. */
const DREAMS = Object.freeze([
  [...path([[-1.3, -.8], [1.3, -.8]], 14), ...[-1.1, 1.1].flatMap(x => path([[x - .2, -.7], [x - .2, .2], [x - .28, .2], [x, .72], [x + .28, .2], [x + .2, .2], [x + .2, -.7]], 5)), ...path([[-.35, -.7], [-.35, .55], [-.46, .55], [0, 1.25], [.46, .55], [.35, .55], [.35, -.7]], 6), ...path([[-.8, -.1], [-.42, -.1]], 4), ...path([[.42, -.1], [.8, -.1]], 4), ...circle([0, -.62], .17, 7, -Math.PI / 2, Math.PI / 2), ...circle([0, .3], .1, 6)],
  [...circle([-.1, .15], .72, 26), ...path([[-.42, .62], [-.52, .15], [-.42, -.36]], 5), ...path([[.22, .62], [.32, .15], [.22, -.36]], 5), ...circle([-.72, -.68], .3, 13), ...circle([.55, -.68], .3, 13), ...line([-.72, -.68], [-.72, -.4], 3), ...line([.55, -.68], [.55, -.4], 3), ...path([[.62, 0], [1.05, -.05], [1.35, -.4]], 5), ...path([[-.1, .87], [-.02, 1.12], [.2, 1.1]], 4), ...line([-.4, -.68], [.25, -.68], 6)],
]);
export const DREAM_SPARKS = Math.max(...DREAMS.map(points => points.length));

/** `show(out, change, gone, time)`: sparks fly from the fire to a picture round `at`; `change` 0..1 turns the palace into the coach. */
export function createFireDream(THREE, scene, from, at, size = 1.25) {
  const sparks = createInstances(THREE, scene, 'Dream sparks', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffd25a, fog: false }), DREAM_SPARKS), ease = k => k * k * (3 - 2 * k), clamp = k => Math.max(0, Math.min(1, k));
  const spot = (picture, i) => { const points = DREAMS[picture], [x, y] = points[Math.floor(i * points.length / DREAM_SPARKS)]; return [at[0] + x * size, at[1] + y * size, at[2]]; };
  sparks.mesh.visible = false;
  return {
    mesh: sparks.mesh,
    show(out, change, gone, time) {
      sparks.mesh.visible = out > 0 && gone < 1; if (!sparks.mesh.visible) return;
      for (let i = 0; i < DREAM_SPARKS; i++) {
        const lag = (i * .618) % 1, fly = ease(clamp(out * 1.6 - lag * .6)), turn = ease(clamp(change * 1.5 - lag * .5)), away = ease(clamp(gone * 1.5 - lag * .5)), a = spot(0, i), b = spot(1, i), swirl = .5 * arc(fly, 1) + .3 * arc(turn, 1), angle = i * 2.4 + time * 1.5;
        const x = a[0] + (b[0] - a[0]) * turn, y = a[1] + (b[1] - a[1]) * turn;
        sparks.put(i, [from[0] + (x - from[0]) * fly + swirl * Math.sin(angle), from[1] + (y - from[1]) * fly + swirl * .5 * Math.cos(angle) + 1.1 * away, from[2] + (at[2] - from[2]) * fly + .2 * swirl], fly <= 0 ? .001 : (.05 + .012 * Math.sin(time * 3 + i)) * (1 - away) + .001, [0, time + i, 0]);
      }
    },
    hide() { sparks.mesh.visible = false; },
  };
}
