import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { modelKite } from './kite.js';

// A windy hill above Richmond, Indiana, about 1882: grass and daisies on the round top, and
// below it the brick town with its steeples, the railway, the river, farms and woods.
export const VALLEY = -5.213;
export const HILL = Object.freeze({
  stall: Object.freeze({ x: -1.75, z: .95, yaw: .55 }), log: Object.freeze([2.15, -.75]), tree: Object.freeze([-11, 2.6]), laundry: Object.freeze([10.6, -5.2]), bench: Object.freeze([10.8, 4.2]),
  cows: Object.freeze([[-9.5, 10.5], [-12.5, 9]]), dog: Object.freeze([1.75, 2.35]), cloud: Object.freeze([9, 15, -30]), track: -21,
});
/** The height of the ground: flat on top (within 8 of the middle), then down to the valley. */
export function hillHeight(x, z) {
  const k = Math.max(0, Math.min(1, (Math.hypot(x, z) - 8) / 11));
  return VALLEY * k * k * (3 - 2 * k);
}
const RIVER = [[-60, -8], [-34, -12], [-22, -17], [-13, -26], [-14, -38], [-20, -60]];

/** What the camera must clear at (x, z): the ground, the stall, the log and what stands on the hill. */
export function hillGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r, base = hillHeight(x, z);
  if (near([HILL.stall.x, HILL.stall.z], 1.1)) return 1.6;
  if (near(HILL.log, .9)) return 1.9;
  if (near(HILL.dog, .7)) return .8;
  if (near(HILL.tree, 3.4)) return base + 7;
  if (near(HILL.laundry, 2.6)) return base + 2.6;
  return near(HILL.bench, 1.2) ? base + 2 : base;
}

export function createHill(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), basic = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const wood = matte(0x7a5232), oak = matte(0xa8743e), dark = matte(0x4e3626), white = matte(0xfaf4e6), red = matte(0xc8503e), blue = matte(0x4a80b8), mustard = matte(0xe8b040), green = matte(0x5a9a50);
  // The sky: a blue dome, the sun and slow clouds.
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xd8f0f8), high = new THREE.Color(0x4a9ade), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 110 / .6))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(4.2, 28), basic(0xfff4c0), 46, 58, 62).lookAt(0, 0, 0);
  const puffs = [], clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a9aa8, flatShading: true, fog: false }), 66);
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .4 * hash2(i, 3), r = 66 + 16 * hash2(i, 5), y = 20 + 22 * hash2(i, 7); for (let j = 0; j < 6; j++) puffs.push([a, r, y, (j - 2.5) * 3.2, (j % 2) * 1.6 + 1.2 * hash2(i, j), 2.6 + 2.2 * hash2(i + 9, j)]); }
  const blow = time => puffs.forEach(([a, r, y, along, up, size], i) => { const now = a + time * .006, x = Math.sin(now) * r + Math.cos(now) * along, z = Math.cos(now) * r - Math.sin(now) * along; clouds.put(i, [x, y + up, z], [size * 1.3, size * .72, size]); });

  scene.add(createPatternGround(THREE, { size: 150, segments: 110, jitter: .3, name: 'Hill', height: hillHeight,
    tint(x, z, h) {
      const r = Math.hypot(x, z), river = distanceToPath(RIVER, x, z);
      if (r > 14 && river < 2.2) return pickTone([0x5aa8d0, 0x4e9cc8, 0x6ab4d8], h);
      if (r > 14 && river < 3.2) return pickTone([0xd8c890, 0xccba80], h);
      if (r < 8.5 && distanceToPath([[-9, 5.2], [-4, 2.6], [0, 1.8], [4, 2.8], [9, 5.5]], x, z) < .75) return pickTone([0xc8b078, 0xbca46c, 0xd2ba84], h);
      if (z < -23 && z > -52 && Math.abs(x) < 26) return pickTone([0xb8a888, 0x9aac78, 0xa8b882], h); // the town
      if (r > 24) { const field = hash2(Math.floor((x + 200) / 13), Math.floor((z + 200) / 10)); if (field > .3) { const tones = field > .8 ? [0xe0c060, 0xd4b254] : field > .62 ? [0x8a6a44, 0x967650] : field > .46 ? [0xa8c860, 0x9cbc54] : [0x6aa44e, 0x609a46]; return tones[Math.abs(Math.floor(x * 1.2)) % 2]; } }
      return pickTone([0x6cb050, 0x7abc58, 0x62a648, 0x86c464], waves(x, z, 1.5) * .6 + h * .4);
    } }));
  // Grass, daisies and poppies on the hill; they nod in the wind.
  const spots = [];
  for (let i = 0; spots.length < 260; i++) { const a = hash2(i, 21) * TAU, r = 1.6 + 13 * Math.sqrt(hash2(i, 22)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.hypot(x - HILL.stall.x, z - HILL.stall.z) > 1) spots.push([x, hillHeight(x, z), z]); }
  const grass = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.07, .5, 4).translate(0, .25, 0), lambert(THREE, 0x4e9240), 170), stems = createInstances(THREE, scene, 'Flower heads', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xfff8e8), 60), poppies = createInstances(THREE, scene, 'Poppies', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xe8604a), 30), hearts = createInstances(THREE, scene, 'Flower hearts', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf2c03a), 90);
  const nod = (time, gust = 0) => spots.forEach(([x, y, z], i) => {
    const lean = (.16 + .12 * Math.sin(time * 2.2 - z * .6 + x * .3)) * (1 + gust);
    if (i < 170) { grass.put(i, [x, y, z], .7 + .7 * hash2(i, 31), [-lean, hash2(i, 32) * .6, 0]); return; }
    const j = i - 170, fx = x, fy = y + .3 + .15 * hash2(i, 33), fz = z - .3 * lean; (j < 60 ? stems : poppies).put(j < 60 ? j : j - 60, [fx, fy, fz], [.12, .05, .12]); hearts.put(j, [fx, fy + .04, fz], .045);
  });

  // The far country: hills, woods, and farms with red barns.
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .2, r = 72 + 8 * hash2(i, 41); mesh(round, matte([0x7ab09a, 0x88bca4, 0x6ca48e][i % 3]), Math.sin(a) * r, VALLEY - 2, Math.cos(a) * r, 17, 8 + 7 * hash2(i, 42), 12); }
  const trunks = createInstances(THREE, scene, 'Tree trunks', drum(.22, .32, 1.8, 6), lambert(THREE, 0x6a4830), 90), crowns = createInstances(THREE, scene, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x4a8a48), 180);
  for (let i = 0; i < 90; i++) { const a = hash2(i, 51) * TAU, r = 25 + 34 * hash2(i, 52); let x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -17 && Math.abs(x) < 27) x += x < 0 ? -27 : 27; if (distanceToPath(RIVER, x, z) < 4) z += 9; const s = .8 + .7 * hash2(i, 53); trunks.put(i, [x, VALLEY + .8 * s, z], s); crowns.put(i * 2, [x, VALLEY + 2.7 * s, z], [1.5 * s, 1.5 * s, 1.5 * s]); crowns.put(i * 2 + 1, [x + .7 * s, VALLEY + 3.7 * s, z + .3 * s], 1.05 * s); }
  const pitched = (x, y, z, w, h, d, wall, roof, yaw = 0) => { const house = addGroup(THREE, scene, 'House', x, y, z, yaw), rise = d * .42; mesh(box, matte(wall), 0, h / 2, 0, w, h, d, house); const top = new THREE.Shape(); top.moveTo(-d / 2 - .25, 0); top.lineTo(d / 2 + .25, 0); top.lineTo(0, rise); top.closePath(); mesh(new THREE.ExtrudeGeometry(top, { depth: w + .4, bevelEnabled: false }).translate(0, 0, -w / 2 - .2).rotateY(Math.PI / 2), matte(roof), 0, h, 0, 1, 1, 1, house); return house; };
  for (const [x, z, yaw] of [[34, -4, .4], [-36, 8, -.5], [24, 32, 2.6], [-20, 36, .8]]) { const barn = pitched(x, VALLEY, z, 6, 3.4, 4.6, 0xb84a3a, 0x5a4a50, yaw); mesh(box, white, 0, 1.2, 2.32, 1.8, 2.4, .06, barn); mesh(box, red, 0, 1.2, 2.36, 1.55, 2.15, .06, barn); mesh(drum(1, 1, 5.4, 12), matte(0xd8d0c0), 4.6, 2.7, -.4, 1, 1, 1, barn); mesh(new THREE.SphereGeometry(1.05, 12, 6, 0, TAU, 0, Math.PI / 2), matte(0x8a94a0), 4.6, 5.4, -.4, 1, 1, 1, barn); pitched(x + 6 * Math.sin(yaw + 1), VALLEY, z + 6 * Math.cos(yaw + 1), 3.4, 2.4, 2.8, 0xf4ecd8, 0x7a5a4a, yaw); }
  // Richmond: rows of brick houses, two churches and the courthouse with its clock.
  const brick = [0xb8604a, 0xc87a58, 0xa85444, 0xd8b088, 0xe8dcc0], roofs = [0x5a4a50, 0x6a4a40, 0x4a5a64], glass = matte(0x5a7e98);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    const x = -22 + i * 5.4 + (row % 2) * 1.6, z = -28 - row * 7.5, h = 2.8 + 1.7 * hash2(i, row + 60); if (row === 1 && (i === 2 || i === 6) || row === 0 && i === 4) continue;
    const house = pitched(x, VALLEY, z, 3.6 + hash2(i, row) * .9, h, 3.2, brick[(i * 2 + row) % 5], roofs[(i + row) % 3], i % 3 === 1 ? Math.PI / 2 : 0), turned = i % 3 === 1;
    mesh(box, matte(brick[2]), 1.1, h + 1.3, -.3, .5, 1.5, .5, house);
    for (const s of [-1, 1]) for (const y of h > 3.4 ? [1, 2.6] : [1.4]) turned ? mesh(box, glass, -1.85 - hash2(i, row) * .45, y, s * .8, .06, .85, .5, house) : mesh(box, glass, s * 1, y, 1.62, .5, .85, .06, house);
  }
  for (const [x, z, tint, tall] of [[-10.5, -35.5, 0xf6f0e2, 9.5], [11.6, -35.5, 0xb8604a, 8.4]]) { const church = pitched(x, VALLEY, z, 4, 4, 6, tint, 0x4a4a5a, Math.PI / 2); mesh(box, matte(tint), -3.4, tall / 2, 0, 1.9, tall, 1.9, church); mesh(new THREE.ConeGeometry(1.5, 4.2, 4).rotateY(Math.PI / 4), matte(0x4a4a5a), -3.4, tall + 2.1, 0, 1, 1, 1, church); mesh(box, mustard, -3.4, tall + 4.6, 0, .1, .9, .1, church); mesh(box, mustard, -3.4, tall + 4.7, 0, .1, .1, .5, church); }
  const hall = addGroup(THREE, scene, 'Courthouse', .2, VALLEY, -28.5); mesh(box, matte(0xd8c8a4), 0, 2.4, 0, 6, 4.8, 4, hall); mesh(box, matte(0x8a7a6a), 0, 4.95, 0, 6.5, .4, 4.5, hall); mesh(box, matte(0xd8c8a4), 0, 6.6, 0, 1.9, 3, 1.9, hall); mesh(new THREE.ConeGeometry(1.5, 1.8, 8), matte(0x5a8a7a), 0, 9, 0, 1, 1, 1, hall); mesh(drum(.6, .6, .1, 16).rotateX(Math.PI / 2), white, 0, 7, .98, 1, 1, 1, hall); mesh(box, dark, 0, 7.18, 1.05, .07, .4, .04, hall); mesh(box, dark, .13, 7, 1.05, .3, .07, .04, hall); for (let i = 0; i < 4; i++) { mesh(drum(.2, .24, 3.6, 8), white, -1.65 + i * 1.1, 1.9, 2.4, 1, 1, 1, hall); for (const y of [1.4, 3.5]) mesh(box, glass, -2.4 + i * 1.6, y, 2.03, .6, 1, .06, hall); } mesh(box, white, 0, 3.9, 2.35, 4.4, .4, .9, hall);
  // The railway in front of the town, and a bridge of rails to both edges.
  mesh(box, matte(0xa89a84), 0, VALLEY + .06, HILL.track, 140, .14, 2.2); for (const s of [-1, 1]) mesh(box, matte(0x5a5a64), 0, VALLEY + .24, HILL.track + s * .55, 140, .12, .1);
  const ties = createInstances(THREE, scene, 'Railway ties', box, lambert(THREE, 0x6a4a34), 90); for (let i = 0; i < 90; i++) ties.put(i, [-66 + i * 1.48, VALLEY + .16, HILL.track], [.4, .08, 1.8]);
  prop('steam-train', 'Steam train', [0, HILL.track], 0, { y: VALLEY + 1.6, radius: 3 }, 'whistle', object => {
    const train = addGroup(THREE, object, 'Train', 0, VALLEY + .3, 0), wheels = [], smoke = [], fog = lambert(THREE, 0xf4f4f8);
    const wheel = (x, r) => { for (const s of [-1, 1]) { const one = addGroup(THREE, train, 'Railway wheel', x, r, s * .72); mesh(drum(r, r, .12, 12).rotateX(Math.PI / 2), matte(0x2e2e38), 0, 0, 0, 1, 1, 1, one); mesh(box, red, 0, 0, 0, r * 1.7, .1, .15, one); wheels.push(one); } };
    mesh(drum(.62, .62, 2.8, 14).rotateZ(Math.PI / 2), matte(0x2f4a44), 1.3, 1.35, 0, 1, 1, 1, train); mesh(drum(.66, .66, .16, 14).rotateZ(Math.PI / 2), mustard, 2.72, 1.35, 0, 1, 1, 1, train); mesh(box, red, 1, .66, 0, 4, .24, 1.3, train); mesh(box, matte(0xb8443c), -.7, 1.6, 0, 1.3, 1.7, 1.5, train); mesh(box, dark, -.75, 2.52, 0, 1.7, .14, 1.8, train); mesh(box, glass, -.7, 1.95, .77, .6, .5, .04, train); mesh(box, glass, -.7, 1.95, -.77, .6, .5, .04, train);
    mesh(drum(.42, .16, .8, 12), dark, 2.2, 2.3, 0, 1, 1, 1, train); mesh(round, mustard, 1.3, 2.05, 0, .26, .26, .26, train); mesh(new THREE.ConeGeometry(.75, .9, 4).rotateZ(-Math.PI / 2 - .3), red, 3.2, .5, 0, 1, 1, 1, train); mesh(round, mustard, 2.85, 2, 0, .2, .2, .2, train);
    [[-3.4, 0x8a5a34], [-7, 0x3f6a9a], [-10.6, 0xb87a3a]].forEach(([x, tint], i) => { mesh(box, matte(tint), x, 1.4, 0, 3.1, i ? 1.7 : 1.1, 1.5, train); if (i) { mesh(box, dark, x, 2.35, 0, 3.4, .18, 1.75, train); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) mesh(box, matte(0xffe8a8), x - 1.1 + j * .73, 1.65, s * .77, .45, .6, .04, train); } else mesh(round, matte(0x2a2a30), x, 1.95, 0, 1.3, .35, .6, train); mesh(box, dark, x + 1.8, .7, 0, .5, .12, .2, train); wheel(x - 1, .38); wheel(x + 1, .38); });
    wheel(-.6, .5); wheel(.6, .5); wheel(1.9, .38);
    for (let i = 0; i < 9; i++) { const puff = addGroup(THREE, object, 'Smoke puff'); mesh(round, fog, 0, 0, 0, 1, 1, 1, puff); smoke.push(puff); }
    let last = 0, x = -14, rolled = 0;
    return (amount, time) => {
      const dt = Math.max(0, Math.min(.1, time - last)); last = time; if (time === 0) { x = -14; rolled = 0; } x += dt * 1.5; rolled += dt * 3; if (x > 62) x = -62;
      train.position.x = x; for (const one of wheels) one.rotation.z = -rolled;
      smoke.forEach((puff, i) => { const u = (time * .32 + i / 9) % 1; puff.position.set(x + 2.2 - u * 5.5, VALLEY + 3.2 + u * 3.4, -u * 1.6); puff.scale.setScalar(Math.max(.01, (.25 + u * .85) * Math.min(1, (1 - u) * 4) * (1 + .5 * amount))); });
    };
  });

  // Orville's stall: a plank on two crates, with paper, glue, sticks, string and a jar for pennies.
  const { x: sx, z: sz, yaw: syaw } = HILL.stall, stall = addGroup(THREE, scene, 'Kite stall', sx, 0, sz, syaw);
  for (const s of [-1, 1]) { mesh(box, oak, s * .52, .36, 0, .5, .72, .6, stall); for (const y of [.14, .36, .58]) mesh(box, wood, s * .52, y, .305, .52, .035, .02, stall); } mesh(box, wood, 0, .77, 0, 1.75, .09, .78, stall);
  [[-.45, 0xd8503e, .2], [-.42, 0x4a90d0, -.1], [-.46, 0xf6f0e0, .35]].forEach(([x, tint, turn], i) => { mesh(box, matte(tint), x, .825 + i * .014, .02, .5, .012, .42, stall).rotation.y = turn; });
  mesh(drum(.1, .12, .2), white, .1, .92, -.15, 1, 1, 1, stall); mesh(drum(.015, .015, .36, 5), wood, .13, 1.08, -.15, 1, 1, 1, stall).rotation.z = -.3; for (let i = 0; i < 6; i++) mesh(box, oak, .1 + i * .012, .83 + i * .008, .12 + i * .03, .72, .014, .02, stall).rotation.y = .05 * (i - 3);
  for (const [x, z, tint] of [[.5, -.2, white], [.32, -.24, red]]) mesh(round, tint, x, .9, z, .095, .095, .095, stall);
  mesh(box, wood, .84, 1.05, -.35, .07, 2.1, .07, stall); mesh(box, wood, -.84, 1.05, -.35, .07, 2.1, .07, stall); mesh(box, white, 0, 1.92, -.35, 1.75, .4, .04, stall); mesh(box, red, 0, 2.13, -.35, 1.85, .05, .07, stall); // the sign, with a small painted kite
  for (const [x, tint] of [[-.45, red], [.45, blue]]) mesh(box, tint, x, 1.92, -.32, .2, .2, .02, stall).rotation.z = Math.PI / 4; mesh(box, mustard, 0, 1.92, -.32, .24, .24, .02, stall).rotation.z = Math.PI / 4;
  for (const [x, paper, turn] of [[-1.15, 'leaf', .25], [1.2, 'plum', -.2]]) { const spare = addGroup(THREE, stall, 'Spare kite', x, .78, .05, turn); spare.rotation.x = -.22; spare.scale.setScalar(.75); modelKite(THREE, spare, kit, paper); }
  prop('coins', 'Penny jar', [sx + .55 * Math.cos(syaw) + .12 * Math.sin(syaw), sz - .55 * Math.sin(syaw) + .12 * Math.cos(syaw)], 0, { y: 1, radius: .36 }, 'coin', object => {
    mesh(drum(.14, .13, .28, 12), new THREE.MeshLambertMaterial({ color: 0xc8e4ec, transparent: true, opacity: .45, depthWrite: false }), 0, .97, 0, 1, 1, 1, object); const copper = matte(0xc87a3c);
    const coins = Array.from({ length: 7 }, (_, i) => { const coin = addGroup(THREE, object, 'Penny', .05 * Math.sin(i * 2.4), .85 + i * .022, .05 * Math.cos(i * 2.4)); mesh(drum(.06, .06, .016, 12), copper, 0, 0, 0, 1, 1, 1, coin); return coin; });
    return (amount, time, phase) => coins.forEach((coin, i) => { coin.position.y = .85 + i * .022 + .4 * amount * Math.abs(Math.sin(phase * .5 + i)); coin.rotation.x = 1.2 * amount * Math.sin(phase * .5 + i); });
  });

  // A log to sit on, and an old oak with a kite caught in it.
  const log = addGroup(THREE, scene, 'Log', HILL.log[0], .24, HILL.log[1], -.5); mesh(drum(.26, .28, 1.9, 10).rotateZ(Math.PI / 2), wood, 0, 0, 0, 1, 1, 1, log); for (const s of [-1, 1]) mesh(drum(.22, .22, .02, 10).rotateZ(Math.PI / 2), oak, s * .955, 0, 0, 1, 1, 1, log);
  const [tx, tz] = HILL.tree, ty = hillHeight(tx, tz);
  prop('stuck-kite', 'Old oak', HILL.tree, 1.3, { y: ty + 3.6, radius: 2.4 }, 'leaves', object => {
    mesh(drum(.42, .72, 3.6, 9), wood, 0, ty + 1.6, 0, 1, 1, 1, object); for (const [a, l] of [[.8, 1.8], [-.9, 1.7], [.2, 1.6]]) mesh(drum(.14, .28, l, 7), wood, -a * .7, ty + 3.7, a * .3, 1, 1, 1, object).rotation.z = a;
    const crown = addGroup(THREE, object, 'Oak crown', 0, ty + 4.6, 0); for (const [x, y, z, r, i] of [[0, .5, 0, 1.7, 0], [-1.4, 0, .3, 1.25, 1], [1.4, .1, -.2, 1.3, 2], [.3, .2, 1.3, 1.15, 1], [-.2, .3, -1.3, 1.2, 2], [.4, 1.6, .1, 1.05, 1]]) mesh(round, [green, matte(0x4e8c46), matte(0x68a858)][i], x, y, z, r, r * .85, r, crown);
    const caught = addGroup(THREE, crown, 'Stuck kite', .5, .1, 2.35); caught.rotation.z = .7; modelKite(THREE, caught, kit, 'sky', .3);
    return (amount, time, phase) => { crown.rotation.z = .015 * Math.sin(time * 1.3) + .05 * amount * Math.sin(phase * .8); caught.rotation.z = .7 + .08 * Math.sin(time * 2) + .35 * amount * Math.sin(phase * .7); };
  });
  // Washing on the line, drying fast.
  const [lx, lz] = HILL.laundry;
  prop('laundry', 'Washing line', HILL.laundry, -1.15, { y: hillHeight(lx, lz) + 1.6, radius: 1.8 }, 'flap', object => {
    const yard = addGroup(THREE, object, 'Yard', 0, hillHeight(lx, lz), 0); for (const s of [-1, 1]) { mesh(drum(.07, .09, 2.8, 7), wood, s * 2.3, 1.2, 0, 1, 1, 1, yard); mesh(box, wood, s * 2.3, 2.45, 0, .08, .08, .7, yard); } mesh(box, white, 0, 2.42, 0, 4.6, .02, .02, yard); mesh(drum(.4, .3, .32, 12), oak, 1.5, .15, .8, 1, 1, 1, yard); mesh(round, white, 1.5, .34, .8, .32, .16, .3, yard);
    const cloths = [[-1.8, .75, 1.2, white], [-.95, .7, .8, red], [-.2, .6, 1, blue], [.6, .8, 1.15, white], [1.5, .7, .75, mustard]].map(([x, w, h, tint], i) => { const cloth = addGroup(THREE, yard, 'Washing', x, 2.42, 0); mesh(box, tint, 0, -h / 2, 0, w, h, .03, cloth); for (const s of [-1, 1]) mesh(box, oak, s * w * .38, .03, 0, .04, .14, .05, cloth); return { cloth, i }; });
    return (amount, time) => { for (const { cloth, i } of cloths) cloth.rotation.x = .35 + .2 * Math.sin(time * 2.4 + i) + .45 * amount * (.6 + .4 * Math.sin(time * 4 + i)); };
  });
  // Two cows, and a dog that jumps at the strings.
  HILL.cows.forEach(([x, z], i) => prop(i ? 'cow-2' : 'cow', 'Cow', [x, z], i ? 1.1 : 2.2, { y: hillHeight(x, z) + 1, radius: 1.2 }, 'moo', object => {
    const cow = addGroup(THREE, object, 'Cow stand', 0, hillHeight(x, z), 0), hide = i ? matte(0xa8683c) : white, spot = i ? white : matte(0x3a3034), pink = matte(0xe8a898);
    mesh(round, hide, 0, 1.05, 0, .52, .5, .95, cow); mesh(round, spot, .3, 1.2, .25, .27, .28, .36, cow); mesh(round, spot, -.28, 1.15, -.35, .28, .3, .34, cow); mesh(round, pink, 0, .68, -.45, .2, .14, .22, cow); for (const a of [-1, 1]) for (const b of [-.6, .6]) { mesh(drum(.1, .08, .75, 7), hide, a * .3, .37, b, 1, 1, 1, cow); mesh(drum(.09, .1, .1, 7), dark, a * .3, .05, b, 1, 1, 1, cow); }
    const head = addGroup(THREE, cow, 'Cow head', 0, 1.25, .95); mesh(round, hide, 0, 0, .15, .25, .27, .34, head); mesh(round, pink, 0, -.1, .42, .19, .14, .12, head); for (const s of [-1, 1]) { mesh(round, dark, s * .17, .08, .33, .035, .045, .03, head); mesh(round, spot, s * .32, .08, .05, .15, .07, .08, head); mesh(new THREE.ConeGeometry(.05, .2, 6), matte(0xe8dcc0), s * .16, .3, .05, 1, 1, 1, head); }
    const tail = addGroup(THREE, cow, 'Cow tail', 0, 1.3, -.92); mesh(drum(.03, .03, .8, 5), hide, 0, -.4, -.04, 1, 1, 1, tail); mesh(round, dark, 0, -.84, -.04, .07, .13, .07, tail);
    return (amount, time) => { head.rotation.x = .55 + .12 * Math.sin(time * .9 + i) - .85 * amount; tail.rotation.z = .3 * Math.sin(time * 1.7 + i) + .3 * amount * Math.sin(time * 4); };
  }));
  prop('dog', 'Dog', HILL.dog, -2.5, { y: .5, radius: .65 }, 'bark', object => {
    const dog = addGroup(THREE, object, 'Dog body', 0, .42, 0), fur = matte(0xc8925a), pale = matte(0xf6e8d0); mesh(round, fur, 0, 0, 0, .21, .22, .38, dog); mesh(round, pale, 0, -.05, .24, .16, .17, .16, dog);
    const legs = [[-.13, .24], [.13, .24], [-.13, -.24], [.13, -.24]].map(([x, z], i) => { const leg = addGroup(THREE, dog, 'Dog leg', x, -.12, z); mesh(drum(.055, .045, .3, 6), i % 2 ? pale : fur, 0, -.15, 0, 1, 1, 1, leg); return leg; });
    const head = addGroup(THREE, dog, 'Dog head', 0, .24, .34); mesh(round, fur, 0, 0, 0, .19, .18, .19, head); mesh(round, pale, 0, -.05, .18, .1, .085, .12, head); mesh(round, dark, 0, -.02, .3, .04, .035, .03, head); for (const s of [-1, 1]) { mesh(round, dark, s * .085, .05, .16, .026, .032, .02, head); mesh(round, matte(0x8a5a30), s * .18, .02, -.02, .055, .15, .09, head); } mesh(new THREE.TorusGeometry(.15, .03, 6, 14), blue, 0, .12, .24, 1, 1, 1, dog).rotation.x = 1;
    const tail = addGroup(THREE, dog, 'Dog tail', 0, .12, -.34); mesh(round, fur, 0, .12, -.08, .05, .17, .05, tail);
    return (amount, time, phase) => { dog.position.y = .42 + .42 * amount * Math.sin(phase * .8) ** 2; dog.rotation.x = -.3 * amount; head.rotation.x = -.45 - .1 * Math.sin(time * 1.4); tail.rotation.z = .45 * Math.sin(time * 6); for (const [i, leg] of legs.entries()) leg.rotation.x = (i < 2 ? -.6 : .5) * amount; };
  });
  prop('cloud', 'Sheep cloud', [HILL.cloud[0], HILL.cloud[2]], 0, { y: HILL.cloud[1], radius: 4 }, 'cloud', object => {
    const cloud = addGroup(THREE, object, 'Cloud', 0, HILL.cloud[1], 0), puff = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a9aa8, flatShading: true, fog: false });
    for (const [x, y, z, r] of [[0, 0, 0, 2.3], [-2.1, -.3, 0, 1.7], [2, -.2, .2, 1.8], [-.9, 1, .1, 1.6], [1, .9, 0, 1.6], [3.3, .5, .4, 1.05]]) mesh(round, puff, x, y, z, r, r * .8, r * .8, cloud);
    return (amount, time, phase) => { cloud.position.x = 1.2 * Math.sin(time * .12); cloud.scale.set(1 + .1 * amount * Math.sin(phase * .8), 1 + .16 * amount, 1); };
  });

  // Leaves carried by the wind over the hill.
  const drift = createInstances(THREE, scene, 'Blown leaves', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xf0d060), 24);
  let time = 0;
  const wind = { gust: 0 };
  const draw = () => { blow(time); nod(time, wind.gust); for (let i = 0; i < 24; i++) { const u = (hash2(i, 71) + time * (.05 + .03 * hash2(i, 72))) % 1; drift.put(i, [-9 + 18 * hash2(i, 73) + 3 * u, .5 + 3.5 * hash2(i, 74) + .5 * Math.sin(time * 1.6 + i), 12 - 26 * u], [.09, .02, .06], [time * 1.4 + i, i, time]); } };
  draw();
  return {
    targets: props.targets, wind,
    update(dt) { time += dt * (1 + .8 * wind.gust); props.update(dt); draw(); },
    reset() { time = 0; wind.gust = 0; props.reset(); draw(); },
  };
}
