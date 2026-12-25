import { addGroup } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';
import { createBicycle } from './bicycle.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// An open field at the edge of Dayton, by the Union Biblical Seminary, on a late summer
// afternoon in 1899: long grass, a pond, a wheat field behind the rail fence, and farms.
export const FIELD = Object.freeze({
  crate: Object.freeze([-2.15, 1.38]), bicycle: Object.freeze([-2.95, -.25, .75]), hay: Object.freeze([-5.9, -4.3]), scarecrow: Object.freeze([5.3, -4.7]), pond: Object.freeze([-7.4, 4.6]), rabbit: Object.freeze([4.3, 3.3]),
  sunflowers: Object.freeze([-1.6, -6.6]), cow: Object.freeze([8.6, -5.4]), butterflies: Object.freeze([-3.6, 3]), wagon: Object.freeze([9.4, 1.6]), windpump: Object.freeze([-12.6, -7.4]), fence: -7.6,
});
const F = FIELD, PATH = [[-14, 7.6], [-5, 8.4], [2, 6.2], [9, 7.4], [16, 5]];
const near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;

/** What the camera must clear at (x, z): the haystack, the scarecrow, the wagon and the trees. */
export function fieldGround(x, z) {
  if (near(x, z, F.hay, 2)) return 2.6;
  if (near(x, z, F.scarecrow, 1.1)) return 2.7;
  if (near(x, z, F.wagon, 2.6)) return 3.2;
  if (near(x, z, F.windpump, 2)) return 8;
  if (near(x, z, F.cow, 1.6) || near(x, z, F.bicycle, 1)) return 1.9;
  if (near(x, z, F.crate, .8)) return 1;
  return near(x, z, F.sunflowers, 2.6) ? 2.3 : z < F.fence + .4 ? 1.8 : 0;
}

export function createField(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), basic = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const wood = matte(0x8a5e38), oak = matte(0xb0804c), dark = matte(0x4e3626), white = matte(0xfaf4e6), red = matte(0xb8483a), straw = matte(0xe8c060), pale = matte(0xf2d684), green = matte(0x5a9440), steel = matte(0xb4bcc4), blue = matte(0x4a78a8), glass = matte(0x7a9ab0), black = matte(0x2a2426);
  // A golden afternoon sky with a low sun.
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xffdca4), high = new THREE.Color(0x62a6dc), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 110 / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Afternoon sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(5.5, 30), basic(0xfff0b4), -58, 24, -72).lookAt(0, 0, 0);
  const clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xfff4e4, emissive: 0x9a8478, flatShading: true, fog: false }), 60);
  const blow = time => { for (let i = 0; i < 60; i++) { const g = Math.floor(i / 6), j = i % 6, a = g / 10 * TAU + .3 * hash2(g, 3) + time * .005, r = 72 + 12 * hash2(g, 5), s = 2.4 + 2.2 * hash2(i, 9), along = (j - 2.5) * 3.2; clouds.put(i, [Math.sin(a) * r + Math.cos(a) * along, 20 + 20 * hash2(g, 7) + (j % 2) * 1.5, Math.cos(a) * r - Math.sin(a) * along], [s * 1.35, s * .62, s]); } };

  const wheatland = (x, z) => z < F.fence - .8 && z > -19 && x > -9 && x < 12;
  scene.add(createPatternGround(THREE, { size: 150, segments: 120, jitter: .3, name: 'Field',
    tint(x, z, h) {
      const pond = Math.hypot((x - F.pond[0]) / 1.25, z - F.pond[1]);
      if (pond < 1.9) return pickTone([0x5aa4c0, 0x68b0c8, 0x4e98b6], h);
      if (pond < 2.4) return pickTone([0xc8b27a, 0xbca66e], h);
      if (distanceToPath(PATH, x, z) < .8) return pickTone([0xd0b47c, 0xc4a870, 0xdabe88], h);
      if (wheatland(x, z)) return pickTone([0xdcb450, 0xd0a844, 0xe6c060], h);
      if (Math.hypot(x, z) > 20) { const field = hash2(Math.floor((x + 200) / 14), Math.floor((z + 200) / 11)); if (field > .4) return pickTone(field > .75 ? [0xe0bc5c, 0xd4b050] : field > .58 ? [0x9a7850, 0x8e6c46] : [0xa8bc58, 0x9cb04e], h); }
      return pickTone([0x8ab04c, 0x96bc56, 0x7ea444, 0xa4c462], waves(x, z, 1.5) * .6 + h * .4);
    } }));
  // Long grass, wild flowers and wheat, all leaning with the wind.
  const spots = [];
  for (let i = 0; spots.length < 300; i++) { const a = hash2(i, 21) * TAU, r = 2.4 + 12 * Math.sqrt(hash2(i, 22)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > F.fence + .3 && !near(x, z, F.pond, 2.9) && distanceToPath(PATH, x, z) > .9) spots.push([x, z]); }
  const grass = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.06, .55, 4).translate(0, .27, 0), lambert(THREE, 0x6e9a38), 200), blooms = [0xf8f4e8, 0xf0c040, 0x8a6ac8].map(tint => createInstances(THREE, scene, 'Wild flowers', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, tint), 33));
  const wheat = createInstances(THREE, scene, 'Wheat', new THREE.ConeGeometry(.09, 1.1, 5).translate(0, .55, 0), lambert(THREE, 0xe2b84c), 420);
  const nod = (time, gust) => {
    spots.forEach(([x, z], i) => { const lean = (.14 + .1 * Math.sin(time * 2 - x * .5)) * (1 + gust); if (i < 200) { grass.put(i, [x, 0, z], .6 + .8 * hash2(i, 31), [0, 0, -lean]); return; } const j = i - 200; if (j < 99) blooms[j % 3].put(Math.floor(j / 3), [x + .3 * lean, .28 + .14 * hash2(i, 33), z], [.085, .06, .085]); });
    for (let i = 0; i < 420; i++) { const x = -8.6 + (i % 42) * .49 + .3 * hash2(i, 41), z = F.fence - 1.1 - Math.floor(i / 42) * .95 - .5 * hash2(i, 42); wheat.put(i, [x, 0, z], .8 + .4 * hash2(i, 43), [0, 0, -(.1 + .11 * Math.sin(time * 1.8 - x * .45)) * (1 + gust)]); }
  };

  // The rail fence, trees, farms, and the seminary with its tower.
  for (let i = 0; i < 15; i++) { const x = -15 + i * 2.2; mesh(box, wood, x, .62, F.fence, .15, 1.24, .15); if (i < 14) for (const y of [.42, .78, 1.08]) mesh(box, y > .7 && y < 1 ? wood : oak, x + 1.1, y + .02 * Math.sin(i * 3), F.fence, 2.24, .09, .07).rotation.z = .02 * Math.sin(i * 5 + y * 9); }
  const trunks = createInstances(THREE, scene, 'Tree trunks', drum(.22, .34, 2, 6), lambert(THREE, 0x6a4830), 70), crowns = createInstances(THREE, scene, 'Tree crowns', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x5e9444), 210);
  for (let i = 0; i < 70; i++) { const a = i / 70 * TAU + .1 * hash2(i, 51), r = 23 + 26 * hash2(i, 52), s = 1 + .8 * hash2(i, 53); let x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < -18 && Math.abs(x - 1) < 13) x += x < 1 ? -14 : 14; trunks.put(i, [x, .9 * s, z], s); for (const [j, dx, dy, dz, q] of [[0, 0, 3, 0, 1.5], [1, .9, 3.5, .3, 1.05], [2, -.8, 3.3, -.3, 1.15]]) crowns.put(i * 3 + j, [x + dx * s, dy * s, z + dz * s], [q * s, q * s * .9, q * s]); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2, r = 74 + 8 * hash2(i, 61); mesh(round, matte([0x8cae88, 0x9aba8e, 0x7ea282][i % 3]), Math.sin(a) * r, -2, Math.cos(a) * r, 18, 7 + 6 * hash2(i, 62), 12); }
  const pitched = (name, x, z, w, h, d, wall, roof, yaw) => { const house = addGroup(THREE, scene, name, x + .013, .004, z + .011, yaw), top = new THREE.Shape(); mesh(box, matte(wall), 0, h / 2, 0, w, h, d, house); top.moveTo(-d / 2 - .3, 0); top.lineTo(d / 2 + .3, 0); top.lineTo(0, d * .45); top.closePath(); mesh(new THREE.ExtrudeGeometry(top, { depth: w + .5, bevelEnabled: false }).translate(0, 0, -w / 2 - .25).rotateY(Math.PI / 2), matte(roof), 0, h, 0, 1, 1, 1, house); return house; };
  const barn = pitched('Barn', 17, -14, 8, 4.2, 6, 0xb04434, 0x5a4a50, -.6); mesh(box, white, 0, 1.6, 3.02, 2.7, 3.2, .06, barn); for (const s of [-1, 1]) { mesh(box, red, s * .63, 1.55, 3.06, 1.15, 2.9, .06, barn); const bar = mesh(box, white, s * .63, 1.55, 3.1, .12, 3, .04, barn); bar.rotation.z = s * .36; mesh(box, glass, s * 2.9, 2.2, 3.03, .8, .9, .06, barn); } mesh(drum(1.3, 1.3, 7, 14), matte(0xd8d0c0), 5.6, 3.5, -.6, 1, 1, 1, barn); mesh(new THREE.SphereGeometry(1.36, 14, 6, 0, TAU, 0, Math.PI / 2), matte(0x8a94a0), 5.6, 7, -.6, 1, 1, 1, barn);
  for (const [x, z, yaw, wall, roof] of [[-17.5, -15, .6, 0xfaf0dc, 0x7a4a3e], [-20, 9, 1.5, 0xe8d8b0, 0x5a5a64], [19, 13, -2, 0xc87a5a, 0x5a4a50], [-3, 21, 3.1, 0xf4ecd8, 0x6a5048]]) { const farm = pitched('Farmhouse', x, z, 6.4, 3.6, 4.6, wall, roof, yaw); mesh(box, dark, 0, 1.1, 2.32, 1, 2.2, .08, farm); for (const s of [-1, 1]) for (const wy of [1.3, 2.8]) { mesh(box, white, s * 2, wy, 2.32, .95, .95, .08, farm); mesh(box, glass, s * 2, wy, 2.36, .7, .7, .06, farm); } mesh(box, white, 0, 2.5, 3.1, 5, .12, 1.7, farm); for (const s of [-1, -.3, .3, 1]) mesh(box, white, s * 2.35, 1.25, 3.8, .12, 2.5, .12, farm); mesh(box, matte(0xa85a48), 1.8, 5.2, 0, .7, 2.2, .7, farm); }
  const hall = pitched('Seminary', 2, -29, 15, 7.4, 6.5, 0xa8543e, 0x4a5058, 0), stone = matte(0xe0d0b4); mesh(box, matte(0xb05c44), 0, 6, 3.4, 3.4, 12, 3.2, hall); mesh(new THREE.ConeGeometry(2.7, 4.6, 4).rotateY(Math.PI / 4), matte(0x4a5058), 0, 14.3, 3.4, 1, 1, 1, hall); mesh(drum(.8, .8, .1, 20).rotateX(Math.PI / 2), white, 0, 10.4, 5.05, 1, 1, 1, hall); mesh(box, black, 0, 10.65, 5.12, .09, .55, .04, hall); mesh(box, black, .18, 10.4, 5.12, .4, .09, .04, hall); mesh(box, dark, 0, 1.4, 5.04, 1.5, 2.8, .1, hall); mesh(box, stone, 0, 7.5, 3.3, 15.2, .22, .3, hall); mesh(box, stone, 0, .25, 0, 15.3, .5, 6.9, hall);
  for (let i = 0; i < 8; i++) for (const y of [2, 5]) { const x = (i < 4 ? -6.6 + i * 1.45 : 2.25 + (i - 4) * 1.45); mesh(box, stone, x, y, 3.27, .95, 1.9, .08, hall); mesh(box, glass, x, y, 3.31, .7, 1.6, .08, hall); } mesh(box, stone, 0, 6.4, 5.04, 1.3, 2, .1, hall); mesh(box, glass, 0, 6.4, 5.09, 1, 1.7, .08, hall);
  for (let i = 0; i < 9; i++) { const x = -30 + i * 8 + 3 * hash2(i, 71); if (Math.abs(x - 2) > 9) pitched('Town house', x, -38, 5, 4 + 2 * hash2(i, 72), 4.6, [0xb8644c, 0xe0c898, 0xa85444][i % 3], 0x5a4a50, 0); }

  // Wilbur's things: a crate of inner tubes and his own bicycle.
  const crate = addGroup(THREE, scene, 'Crate', F.crate[0], 0, F.crate[1], .35); for (const s of [-1, 1]) { for (const y of [.12, .32, .5]) { mesh(box, oak, 0, y, s * .3, 1, .15, .05, crate); mesh(box, wood, s * .5, y, 0, .05, .15, .6, crate); } } mesh(box, wood, 0, .05, 0, 1, .06, .6, crate); mesh(box, oak, 0, .58, 0, 1.06, .05, .66, crate);
  mesh(box, wood, .9, .12, .5, .5, .24, .3, crate); mesh(box, steel, .9, .27, .5, .26, .04, .05, crate); mesh(new THREE.TorusGeometry(.24, .05, 6, 18).rotateX(Math.PI / 2), black, -.85, .05, .35, 1, 1, 1, crate); mesh(new THREE.TorusGeometry(.24, .05, 6, 18).rotateX(Math.PI / 2 - .12), matte(0x8a4a3a), -.8, .13, .37, 1, 1, 1, crate);
  const [bx, bz, byaw] = F.bicycle, bicycle = createBicycle(THREE, scene, kit, { x: bx, z: bz, yaw: byaw, color: 0x2f6a8a, sound });

  prop('hay', 'Haystack', F.hay, 0, { y: 1, radius: 1.5 }, 'leaves', object => {
    const pile = addGroup(THREE, object, 'Hay pile'); mesh(drum(1.05, 1.5, 1.2, 14), straw, 0, .6, 0, 1, 1, 1, pile); mesh(new THREE.ConeGeometry(1.2, 1.3, 14), pale, 0, 1.8, 0, 1, 1, 1, pile); mesh(drum(.05, .05, 2.8, 6), wood, 0, 1.5, 0, 1, 1, 1, pile);
    for (let i = 0; i < 22; i++) { const a = i * 2.4, y = .15 + 1.7 * (i / 22), r = y < 1.2 ? 1.5 - .36 * y : 1.2 * (2.45 - y) / 1.3 + .06; mesh(box, i % 2 ? pale : straw, Math.sin(a) * r, y, Math.cos(a) * r, .05, .4, .05, pile).rotation.set(.3 * Math.cos(a), 0, -.3 * Math.sin(a)); } const fork = addGroup(THREE, object, 'Hay fork', 1.35, 0, .95, .5); fork.rotation.x = -.35; mesh(drum(.03, .03, 1.9, 6), oak, 0, .95, 0, 1, 1, 1, fork); for (const s of [-1, 0, 1]) mesh(box, steel, s * .1, 2.05, 0, .025, .4, .025, fork); mesh(box, steel, 0, 1.87, 0, .24, .03, .03, fork);
    const mouse = addGroup(THREE, object, 'Field mouse', .2, .5, 1.05), fur = matte(0xb08a62); mesh(round, fur, 0, .1, 0, .13, .12, .18, mouse); mesh(round, matte(0xf0b0a0), 0, .1, .19, .025, .022, .02, mouse); for (const s of [-1, 1]) { mesh(round, fur, s * .09, .23, .04, .065, .07, .025, mouse); mesh(round, black, s * .05, .14, .15, .018, .022, .015, mouse); }
    return (amount, time, phase) => { mouse.position.z = 1.05 + .42 * amount; mouse.position.y = .5 + .05 * amount * Math.abs(Math.sin(phase)); pile.rotation.y = .04 * amount * Math.sin(phase * 1.2); };
  });
  prop('scarecrow', 'Scarecrow', F.scarecrow, -.5, { y: 1.5, radius: 1 }, 'leaves', object => {
    mesh(drum(.05, .07, 2, 7), wood, 0, 1, 0, 1, 1, 1, object); const top = addGroup(THREE, object, 'Scarecrow body', 0, 1.2, 0); mesh(box, wood, 0, .45, 0, 1.7, .07, .07, top); mesh(drum(.24, .32, .85, 10), blue, 0, .2, 0, 1, 1, .7, top); mesh(box, red, .1, .1, .2, .16, .16, .03, top);
    for (const s of [-1, 1]) { mesh(drum(.11, .13, .55, 8).rotateZ(Math.PI / 2), blue, s * .45, .45, 0, 1, 1, 1, top); for (const a of [-.4, 0, .4]) mesh(box, pale, s * .85, .45 + .1 * a, .1 * a, .3, .03, .03, top).rotation.z = a; }
    const head = addGroup(THREE, top, 'Scarecrow head', 0, .85, 0); mesh(round, matte(0xe8cc98), 0, 0, 0, .24, .25, .23, head); for (const s of [-1, 1]) { mesh(round, black, s * .09, .05, .21, .03, .035, .02, head); mesh(round, matte(0xe88a6a), s * .14, -.04, .18, .04, .03, .02, head); } mesh(new THREE.TorusGeometry(.09, .014, 5, 12, Math.PI).rotateZ(Math.PI), black, 0, -.05, .2, 1, 1, 1, head); mesh(drum(.42, .42, .03, 16), straw, 0, .2, 0, 1, 1, 1, head); mesh(drum(.17, .24, .24, 12), straw, 0, .32, 0, 1, 1, 1, head); mesh(drum(.235, .245, .06, 12), red, 0, .23, 0, 1, 1, 1, head);
    return (amount, time, phase) => { top.rotation.y = .5 * amount * Math.sin(phase * .8); top.rotation.z = .02 * Math.sin(time * 1.4) + .08 * amount * Math.sin(phase); head.rotation.z = .3 * amount * Math.sin(phase * .8 + 1); };
  });
  prop('ducks', 'Ducks', F.pond, 0, { y: .3, radius: 1.5 }, 'quack', object => {
    for (let i = 0; i < 9; i++) { const a = i * .7 + 2, x = Math.sin(a) * 2.7, z = Math.cos(a) * 2.1, h = .9 + .4 * hash2(i, 81); mesh(drum(.02, .03, h, 5), green, x, h / 2, z, 1, 1, 1, object); if (i % 2) mesh(drum(.06, .06, .26, 7), dark, x, h, z, 1, 1, 1, object); }
    const ducks = [0, 1, 2, 3].map(i => { const duck = addGroup(THREE, object, 'Duck'), s = i ? .55 : 1, feathers = i ? matte(0xf4d45a) : white; mesh(round, feathers, 0, .16 * s, 0, .22 * s, .16 * s, .32 * s, duck); mesh(round, feathers, 0, .42 * s, .24 * s, .13 * s, .14 * s, .14 * s, duck); mesh(round, feathers, 0, .27 * s, .2 * s, .08 * s, .14 * s, .08 * s, duck); mesh(box, matte(0xf09a34), 0, .4 * s, .41 * s, .11 * s, .035 * s, .14 * s, duck); mesh(round, feathers, 0, .24 * s, -.3 * s, .09 * s, .07 * s, .12 * s, duck); for (const e of [-1, 1]) mesh(round, black, e * .09 * s, .46 * s, .33 * s, .02 * s, .024 * s, .02 * s, duck); return duck; });
    return (amount, time) => ducks.forEach((duck, i) => { const a = time * .35 - i * .42; duck.position.set(Math.sin(a) * 1.35, .02 + .02 * Math.sin(time * 3 + i) + .14 * amount * Math.abs(Math.sin(time * 6 + i)), Math.cos(a) * 1.05); duck.rotation.y = a + Math.PI / 2; duck.rotation.x = .12 * Math.sin(time * 2 + i) * (1 + amount); });
  });
  prop('rabbit', 'Rabbit', F.rabbit, -.9, { y: .45, radius: .75 }, 'hop', object => {
    mesh(round, matte(0x9a7a4e), 0, .02, -.75, .55, .22, .4, object); mesh(round, black, 0, .08, -.44, .24, .16, .12, object);
    const rabbit = addGroup(THREE, object, 'Rabbit body'), fur = matte(0xc09a70); mesh(round, fur, 0, .24, -.05, .2, .22, .28, rabbit); mesh(round, white, 0, .24, -.33, .09, .09, .08, rabbit); mesh(round, fur, 0, .47, .2, .16, .16, .17, rabbit); mesh(round, white, 0, .43, .32, .08, .065, .06, rabbit); mesh(round, matte(0xe88a8a), 0, .47, .375, .025, .02, .02, rabbit); for (const s of [-1, 1]) { mesh(round, black, s * .1, .51, .3, .026, .032, .022, rabbit); mesh(round, fur, s * .12, .06, .12, .06, .06, .12, rabbit); mesh(round, fur, s * .16, .1, -.12, .08, .1, .16, rabbit); }
    const ears = [-1, 1].map(s => { const ear = addGroup(THREE, rabbit, 'Rabbit ear', s * .07, .59, .16); mesh(round, fur, 0, .2, 0, .05, .22, .035, ear); mesh(round, matte(0xf0b8b0), 0, .2, .022, .028, .16, .02, ear); return [s, ear]; });
    return (amount, time, phase) => { rabbit.position.y = .5 * amount * Math.abs(Math.sin(phase * .9)); rabbit.position.z = .3 * amount; for (const [s, ear] of ears) { ear.rotation.z = -s * (.14 + .08 * Math.sin(time * 1.9 + s)); ear.rotation.x = -.35 * amount * Math.abs(Math.sin(phase * .9)); } };
  });
  prop('sunflowers', 'Sunflowers', F.sunflowers, 0, { y: 1.3, radius: 1.3 }, 'leaves', object => {
    const flowers = Array.from({ length: 7 }, (_, i) => { const h = 1.35 + .5 * hash2(i, 91), flower = addGroup(THREE, object, 'Sunflower', -2.1 + i * .7, 0, .25 * Math.sin(i * 2)); mesh(drum(.03, .045, h, 6), green, 0, h / 2, 0, 1, 1, 1, flower); for (const s of [-1, 1]) mesh(round, green, s * .16, h * (.45 + .1 * s), 0, .17, .03, .1, flower).rotation.z = s * .4; for (let j = 0; j < 12; j++) { const a = j / 12 * TAU; mesh(round, matte(0xf4bc34), Math.sin(a) * .22, h + Math.cos(a) * .22, .05, .075, .12, .025, flower).rotation.z = -a; } mesh(round, matte(0x6a4228), 0, h, .07, .16, .16, .05, flower); return flower; });
    return (amount, time, phase) => flowers.forEach((flower, i) => { flower.rotation.z = -.04 + .035 * Math.sin(time * 1.5 - i * .5) + .16 * amount * Math.sin(phase * .9 - i * .6); });
  });
  prop('cow', 'Cow', F.cow, -1.1, { y: 1, radius: 1.2 }, 'moo', object => {
    const hide = matte(0xb8764a), cream = matte(0xf6ead4); mesh(round, hide, 0, 1.05, 0, .48, .48, .85, object); mesh(round, cream, .3, 1.15, -.1, .24, .28, .34, object); for (const x of [-.26, .26]) for (const z of [-.5, .5]) { mesh(drum(.1, .09, .75, 7), hide, x, .4, z, 1, 1, 1, object); mesh(drum(.1, .11, .1, 7), dark, x, .05, z, 1, 1, 1, object); } mesh(round, matte(0xf0b0a0), 0, .68, -.3, .2, .14, .22, object);
    const head = addGroup(THREE, object, 'Cow head', 0, 1.3, .85); mesh(round, hide, 0, .05, .12, .24, .26, .32, head); mesh(round, matte(0xf0b8a4), 0, -.06, .38, .19, .15, .14, head); mesh(round, cream, 0, .14, .3, .08, .16, .12, head); for (const s of [-1, 1]) { mesh(round, black, s * .19, .12, .28, .035, .045, .035, head); mesh(round, hide, s * .32, .12, .05, .15, .06, .05, head); mesh(new THREE.ConeGeometry(.045, .2, 6), cream, s * .14, .34, .06, 1, 1, 1, head).rotation.z = -s * .4; mesh(round, dark, s * .07, -.04, .51, .025, .03, .015, head); }
    const tail = addGroup(THREE, object, 'Cow tail', 0, 1.3, -.82); mesh(drum(.025, .02, .7, 5), hide, 0, -.35, -.03, 1, 1, 1, tail); mesh(round, dark, 0, -.72, -.03, .06, .1, .06, tail);
    return (amount, time, phase) => { head.rotation.x = .18 + .14 * Math.sin(time * .8) - .55 * amount; head.rotation.z = .1 * amount * Math.sin(phase); tail.rotation.z = .3 * Math.sin(time * 1.9); };
  });
  prop('butterflies', 'Butterflies', F.butterflies, 0, { y: .9, radius: .9 }, 'flutter', object => {
    for (let i = 0; i < 7; i++) { const a = i * .9, x = .55 * Math.sin(a), z = .4 * Math.cos(a), h = .4 + .25 * hash2(i, 95); mesh(drum(.015, .02, h, 5), green, x, h / 2, z, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.12, .22, 7), matte(0xc87ab8), x, h + .06, z, 1, 1, 1, object); }
    const all = [0xf0903a, 0xf6d860, 0x6a9ae0].map(tint => { const fly = addGroup(THREE, object, 'Butterfly'); mesh(round, black, 0, 0, 0, .02, .02, .1, fly); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, fly, 'Butterfly wing'); mesh(round, matte(tint), s * .11, 0, .05, .11, .012, .1, wing); mesh(round, matte(tint), s * .08, 0, -.07, .08, .012, .07, wing); mesh(round, white, s * .14, .008, .06, .03, .01, .03, wing); return [s, wing]; }); return { fly, wings }; });
    return (amount, time) => all.forEach(({ fly, wings }, i) => { const a = time * (.7 + .1 * i) + i * 2.1; fly.position.set(.8 * Math.sin(a), .95 + .25 * Math.sin(time * 1.3 + i * 2) + .6 * amount, .6 * Math.cos(a)); fly.rotation.y = a + Math.PI / 2; for (const [s, wing] of wings) wing.rotation.z = s * (.45 + .6 * Math.sin(time * 9 + i)); });
  });
  prop('wagon', 'Hay wagon', F.wagon, -.25, { y: 1.3, radius: 1.6 }, 'leaves', object => {
    mesh(box, red, 0, .85, 0, 1.7, .3, 3.2, object); mesh(box, oak, 0, 1.02, 0, 1.8, .06, 3.3, object); for (const s of [-1, 1]) { for (const z of [-1, 1]) { mesh(new THREE.TorusGeometry(.52, .06, 6, 20).rotateY(Math.PI / 2), dark, s * .98, .58, z, 1, 1, 1, object); for (let i = 0; i < 4; i++) mesh(box, matte(0xe0a83c), s * .98, .58, z, .05, 1, .05, object).rotation.x = i * Math.PI / 4; } for (const z of [-1.5, 0, 1.5]) mesh(box, wood, s * .86, 1.45, z, .07, .85, .07, object); mesh(box, wood, s * .86, 1.75, 0, .06, .08, 3.1, object); } mesh(box, wood, 0, .6, 2.4, .1, .1, 1.8, object);
    const load = addGroup(THREE, object, 'Hay load'); for (const [x, y, z, r] of [[-.35, 1.5, -1, .75], [.35, 1.5, -.3, .8], [-.3, 1.55, .5, .8], [.25, 1.5, 1.1, .65], [0, 2, -.3, .75], [0, 1.95, .5, .6]]) mesh(round, r > .74 ? straw : pale, x, y, z, r, r * .7, r, load);
    const hen = addGroup(THREE, object, 'Hen', .1, 2.45, .1), feather = matte(0xc86a3a); mesh(round, feather, 0, .16, 0, .2, .18, .25, hen); mesh(round, feather, 0, .38, .18, .1, .13, .1, hen); mesh(round, red, 0, .52, .17, .03, .06, .08, hen); mesh(new THREE.ConeGeometry(.035, .1, 5).rotateX(Math.PI / 2), matte(0xf0a838), 0, .38, .31, 1, 1, 1, hen); mesh(round, dark, 0, .3, -.24, .05, .16, .1, hen); for (const s of [-1, 1]) mesh(round, black, s * .075, .42, .24, .016, .02, .016, hen);
    return (amount, time, phase) => { load.scale.y = 1 + .06 * amount * Math.sin(phase * 1.2); hen.position.y = 2.45 + .4 * amount * Math.abs(Math.sin(phase * .9)); hen.rotation.y = .5 * Math.sin(time * .7); };
  });
  prop('windpump', 'Wind pump', F.windpump, .9, { y: 5, radius: 2.2 }, 'creak', object => {
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const leg = mesh(box, wood, x * .55, 3, z * .55, .13, 6.1, .13, object); leg.rotation.set(-z * .12, 0, x * .12); } for (const [y, w] of [[1.2, 1.9], [2.8, 1.45], [4.4, 1.05]]) for (const s of [-1, 1]) { mesh(box, oak, 0, y, s * w / 2, w, .08, .06, object); mesh(box, oak, s * w / 2, y, 0, .06, .08, w, object); }
    mesh(drum(.8, .8, .7, 14), oak, 2, .35, .4, 1, 1, 1, object); mesh(drum(.72, .72, .03, 14), matte(0x5aa4c0), 2, .7, .4, 1, 1, 1, object); mesh(box, steel, 0, 6.2, -.9, .06, .9, 1, object);
    const wheel = addGroup(THREE, object, 'Wind wheel', 0, 6.2, .5); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, blade = addGroup(THREE, wheel, 'Wind blade'); blade.rotation.z = a; mesh(box, i % 7 ? white : red, 0, 1, 0, .3, 1, .03, blade).rotation.y = .45; } mesh(round, red, 0, 0, .05, .18, .18, .12, wheel);
    let turn = 0, last = 0; return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (1.3 + 4 * amount); wheel.rotation.z = -turn; };
  });

  const wind = { gust: 0 };
  let time = 0; blow(0); nod(0, 0);
  return {
    wind, targets: [...props.targets, bicycle],
    update(dt) { time += dt; blow(time); nod(time, wind.gust); props.update(dt); bicycle.update(dt); },
    reset() { time = wind.gust = 0; blow(0); nod(0, 0); props.reset(); bicycle.reset(); },
  };
}
