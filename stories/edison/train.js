import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createFarCountry } from './country.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// A baggage car on the line from Port Huron to Detroit, about 1860: a doll's house open at the
// front (z = CAR.front), with the country going by outside its windows.
export const CAR = Object.freeze({
  half: 5.8, back: -3.4, front: 3.6, height: 4.4, ground: -1.5, windows: Object.freeze([-3.3, 0, 3.3]),
  press: Object.freeze([-2.6, -.7]), papers: Object.freeze([-4.3, 1.1]), basket: Object.freeze([.4, -2.3]),
  bell: Object.freeze([4.9, -2.3]), mail: Object.freeze([-4.6, -2.1]), seat: Object.freeze([2.35, -.35]),
});
const C = CAR;
const SPEED = 4.2;

/** What the camera must clear at (x, z): the walls and the taller things. */
export function carGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < C.front + .4 && (Math.abs(x) > C.half - .4 || z < C.back + .4)) return 9;
  if (near(C.press, 1.1)) return 2.2;
  if (near(C.mail, 1.2)) return 1.8;
  if (near(C.bell, .8)) return 2.6;
  return near(C.papers, .9) ? 1.4 : 0;
}

/** The sky and the country rolling past, the track and the car's wheels. */
export function createLine(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0xe4f2fb), high = new THREE.Color(0x5aa8ea), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .4))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Day sky'; dome.renderOrder = -2; scene.add(dome);
  const ground = createPatternGround(THREE, { size: 60, segments: 80, jitter: .3, name: 'Country', tint: (x, z, h) => (Math.abs(z) < 3.4 ? pickTone([0x9a8a76, 0x8a7a68, 0xa89884], h) : pickTone([0x7ab84a, 0x88c456, 0x6aa840, 0xc8b84a], h)) });
  ground.position.y = C.ground; scene.add(ground);
  createFarCountry(THREE, scene, kit, C.ground - .06);
  const iron = matte(0x4a4852);
  for (const z of [-2.2, 2.2]) mesh(box, iron, 0, C.ground + .2, z, 176, .12, .14);
  // Things that pass: sleepers under the rails, trees, fence posts and farmhouses.
  const flow = (name, geo, material, count, place, span = 56) => {
    const set = createInstances(THREE, scene, name, geo, material, count);
    return time => { for (let i = 0; i < count; i++) { const [x, y, z, scale] = place(i); set.put(i, [((x - time * SPEED) % span + span * 1.5) % span - span / 2, y, z], scale); } };
  };
  const moving = [
    flow('Sleepers', box, matte(0x6a4a34), 46, i => [i * 56 / 46, C.ground + .07, 0, [.34, .14, 5.2]]),
    flow('Posts', box, matte(0xf4efe4), 34, i => [i * 56 / 34, C.ground + .5, -6, [.14, 1, .14]]),
    flow('Trunks', box, matte(0x7a5236), 16, i => [i * 3.5 + hash2(i, 1), C.ground + 1, -9 - 6 * hash2(i, 2), [.35, 2, .35]]),
    flow('Crowns', new THREE.IcosahedronGeometry(1, 0), matte(0x3f8a3c), 16, i => [i * 3.5 + hash2(i, 1), C.ground + 2.7 + .5 * hash2(i, 3), -9 - 6 * hash2(i, 2), [1.2 + .4 * hash2(i, 4), 1.3, 1.1]]),
    flow('Farm walls', box, matte(0xc86a52), 3, i => [i * 19 + 5, C.ground + 1.2, -17, [3.4, 2.4, 2.6]]),
    flow('Farm roofs', new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4), matte(0x5a4440), 3, i => [i * 19 + 5, C.ground + 3.1, -17, [3, 1.4, 2.4]]),
    // Farther off: fields, woods, houses and cows, on a longer round so they come and go out of sight.
    flow('Far fields', box, matte(0xd8c060), 9, i => [i * 14, C.ground + .06, -25 - 3 * (i % 2), [9, .12, 5]], 126),
    flow('Far corn', new THREE.ConeGeometry(1, 1, 5), matte(0x5a9a3c), 180, i => [Math.floor(i / 20) * 14 - 3.6 + (i % 10) * .8, C.ground + .75, -24 - 3 * (Math.floor(i / 20) % 2) - 2 * (Math.floor(i / 10) % 2), [.3, 1.5, .3]], 126),
    flow('Far trunks', box, matte(0x7a5236), 60, i => [i * 2.1 + hash2(i, 11), C.ground + 1.1, -31 - 6 * hash2(i, 12), [.4, 2.2, .4]], 126),
    flow('Far crowns', new THREE.IcosahedronGeometry(1, 1), matte(0x4f9a44), 60, i => [i * 2.1 + hash2(i, 11), C.ground + 3.2 + .6 * hash2(i, 13), -31 - 6 * hash2(i, 12), [1.5 + .5 * hash2(i, 14), 1.7, 1.4]], 126),
    flow('Far house walls', box, matte(0xfaf0dc), 6, i => [i * 21 + 9, C.ground + 1.4, -20.4, [4, 2.8, 2.6]], 126),
    flow('Far house roofs', new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4), matte(0x8a4a3a), 6, i => [i * 21 + 9, C.ground + 3.6, -20.4, [3.4, 1.7, 2.6]], 126),
    flow('Far cows', round, matte(0xa86a42), 12, i => [Math.floor(i / 2) * 21 + 17 + (i % 2) * 4, C.ground + .8, -19.6 - 1.6 * hash2(i, 16), [.9, .55, .45]], 126),
    flow('Haycocks', new THREE.ConeGeometry(1, 1, 8), matte(0xe0b84c), 9, i => [i * 6.3 + 2, C.ground + .7, 7 + 4 * hash2(i, 7), [1, 1.4, 1]]),
  ];
  const clouds = createInstances(THREE, scene, 'Clouds', round, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 20);
  // The car's frame and wheels, and puffs of smoke blowing back from the engine.
  const black = matte(0x2a2228);
  mesh(box, matte(0x5e3a24), 0, -.3, (C.front + C.back) / 2, C.half * 2 + .6, .5, C.front - C.back + .3);
  const wheels = [-4.6, -3.2, 3.2, 4.6].flatMap(x => [C.front - .2, C.back + .2].map(z => {
    const wheel = addGroup(THREE, scene, 'Wheel', x, C.ground + .83, z);
    mesh(new THREE.CylinderGeometry(.56, .56, .16, 18).rotateX(Math.PI / 2), black, 0, 0, 0, 1, 1, 1, wheel);
    for (const turn of [0, 1, 2]) mesh(box, matte(0xd8a848), 0, 0, .09, .96, .08, .02, wheel).rotation.z = turn * Math.PI / 3;
    return wheel;
  }));
  const smoke = createInstances(THREE, scene, 'Smoke', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xeeeef4, transparent: true, opacity: .7, depthWrite: false }), 14);
  let time = 0;
  const roll = () => {
    for (const move of moving) move(time);
    for (let i = 0; i < 20; i++) clouds.put(i, [34 - ((Math.floor(i / 4) * 14 + time * .5) % 68) + (i % 4) * 1.5, 12 + (Math.floor(i / 4) % 3) * 2 + .3 * (i % 2), -34], [1.6 - .2 * (i % 3), .8, .8]);
    for (let i = 0; i < 14; i++) { const n = (time * .35 + i / 14) % 1; smoke.put(i, [8 - 20 * n, C.height + 1.2 + 2 * n + .2 * Math.sin(i * 3), -8 + .5 * Math.sin(i * 2.3)], .2 + .6 * n); }
    for (const wheel of wheels) wheel.rotation.z = -time * SPEED / .56;
  };
  roll();
  return { update(dt) { time += dt; roll(); }, reset() { time = 0; roll(); } };
}

/** The car and what is in it. */
export function createCar(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const wood = matte(0x8a5a36), dark = matte(0x5e3a24), cream = matte(0xfaf0dc), white = matte(0xf6f0e4), iron = matte(0x3c3a44), black = matte(0x2a2228),
    red = matte(0xb8443c), blue = matte(0x4a76a8), green = matte(0x3f7a4e), gold = matte(0xe0a83c);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  shell(THREE, scene, kit);

  // Candy sticks, apples and pears in a big basket.
  prop('basket', 'Candy basket', C.basket, 0, { y: .8, radius: .9 }, 'straw', object => {
    mesh(drum(.72, .56, .55, 16), matte(0xc89a5a), 0, .28, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.72, .06, 6, 20).rotateX(Math.PI / 2), matte(0xa87a44), 0, .56, 0, 1, 1, 1, object);
    mesh(new THREE.TorusGeometry(.7, .045, 6, 18, Math.PI), matte(0xa87a44), 0, .56, 0, 1, 1.1, 1, object);
    const goods = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, r = i % 3 ? .42 : .16, one = addGroup(THREE, object, 'Treat', r * Math.sin(a), .62, r * Math.cos(a));
      if (i % 2) mesh(round, [red, gold, green][i % 3], 0, 0, 0, .15, .15, .15, one); else { mesh(drum(.045, .045, .46, 7), white, 0, .08, 0, 1, 1, 1, one); for (let j = 0; j < 3; j++) mesh(drum(.048, .048, .05, 7), red, 0, -.04 + j * .12, 0, 1, 1, 1, one); one.rotation.z = .5 * Math.sin(i); }
      return { one, i }; });
    return (amount, time, phase) => { for (const { one, i } of goods) one.position.y = .62 + .55 * amount * Math.abs(Math.sin(phase * .6 + i * .9)); };
  });

  // Bundles of newspapers: the top sheets flutter up.
  prop('papers', 'Newspaper stack', C.papers, .5, { y: .9, radius: .85 }, 'page', object => {
    for (let i = 0; i < 3; i++) { mesh(box, cream, .04 * (i - 1), .18 + i * .26, .03 * (i % 2), 1.1, .24, .8, object); mesh(box, dark, .04 * (i - 1), .18 + i * .26, .03 * (i % 2), .06, .25, .82, object); }
    const sheets = [0, 1, 2].map(i => { const sheet = addGroup(THREE, object, 'Loose sheet', 0, .86 + i * .02, 0); mesh(box, white, 0, 0, 0, .8, .015, .58, sheet); for (let j = 0; j < 4; j++) mesh(box, iron, 0, .012, -.18 + j * .11, .62, .004, .02, sheet); return { sheet, i }; });
    return (amount, time, phase) => { for (const { sheet, i } of sheets) { sheet.position.set(.35 * amount * Math.sin(phase * .4 + i * 2), .86 + i * .02 + amount * (.4 + i * .35), 0); sheet.rotation.set(.3 * amount * Math.sin(phase * .5 + i), amount * (i - 1), 0); } };
  });

  // The engine's signal bell on a post by the door.
  prop('bell', 'Train bell', C.bell, 0, { y: 2.1, radius: .7 }, 'whistle', object => {
    mesh(box, dark, 0, 1.3, 0, .18, 2.6, .18, object); mesh(box, dark, -.3, 2.55, 0, .7, .14, .16, object);
    const bell = addGroup(THREE, object, 'Bell', -.55, 2.45, 0), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 });
    mesh(drum(.16, .36, .46), brass, 0, -.3, 0, 1, 1, 1, bell); mesh(round, brass, 0, -.07, 0, .17, .12, .17, bell); mesh(round, iron, 0, -.6, 0, .08, .08, .08, bell);
    return (amount, time, phase) => { bell.rotation.z = .04 * Math.sin(time * 4) + .55 * amount * Math.sin(phase * .9); };
  });

  // Mail sacks and trunks, with a little dog that pops up out of one.
  prop('dog', 'Mail sack', C.mail, .6, { y: .9, radius: .95 }, 'bark', object => {
    mesh(box, green, -.55, .35, -.1, .95, .7, .7, object); for (const x of [-.85, -.25]) mesh(box, gold, x, .35, -.1, .07, .72, .72, object);
    mesh(round, matte(0xc4a474), .35, .45, .1, .52, .5, .48, object); mesh(new THREE.TorusGeometry(.26, .05, 6, 14).rotateX(Math.PI / 2), dark, .35, .9, .1, 1, 1, 1, object);
    const pup = addGroup(THREE, object, 'Puppy', .35, .7, .1), fur = matte(0xe8c48a), ear = matte(0x9a6a44);
    mesh(round, fur, 0, .2, 0, .25, .23, .23, pup); mesh(round, cream, 0, .13, .19, .13, .1, .11, pup); mesh(round, black, 0, .16, .3, .04, .03, .03, pup);
    for (const s of [-1, 1]) { mesh(round, black, s * .09, .26, .2, .032, .04, .024, pup); mesh(round, ear, s * .23, .24, 0, .07, .17, .1, pup).rotation.z = s * .5; }
    return (amount, time) => { pup.position.y = .7 + .42 * amount + .015 * Math.sin(time * 2); pup.rotation.z = .25 * amount * Math.sin(time * 6); };
  });
  return { targets: props.targets, update(dt) { props.update(dt); }, reset() { props.reset(); } };
}

/** Al's little hand press: `run` 0..1 turns its wheel and pushes printed sheets out. */
export function createPress(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, matte } = kit, [x, z] = C.press, object = addGroup(THREE, scene, 'Printing press', x, 0, z, .35);
  const wood = matte(0x96612f), dark = matte(0x5e3a24), iron = matte(0x3c3a44), white = matte(0xfaf6ea), red = matte(0xb8443c);
  mesh(box, wood, 0, .72, 0, 1.5, .14, .95, object); for (const sx of [-.65, .65]) for (const sz of [-.36, .36]) mesh(box, dark, sx, .33, sz, .12, .66, .12, object);
  mesh(box, iron, -.15, .86, 0, .8, .16, .66, object); for (const sx of [-.55, .25]) mesh(box, iron, sx, 1.2, -.25, .09, .7, .09, object); mesh(box, iron, -.15, 1.52, -.25, .9, .1, .12, object);
  const plate = addGroup(THREE, object, 'Press plate', -.15, 1.2, 0); mesh(box, red, 0, 0, 0, .68, .12, .56, plate); mesh(box, iron, 0, .2, -.12, .1, .34, .1, plate);
  const wheel = addGroup(THREE, object, 'Press wheel', .78, .98, 0); mesh(new THREE.TorusGeometry(.3, .045, 6, 18).rotateY(Math.PI / 2), red, 0, 0, 0, 1, 1, 1, wheel); for (const t of [0, 1]) mesh(box, iron, 0, 0, 0, .05, .56, .05, wheel).rotation.x = t * Math.PI / 2;
  const sheets = [0, 1, 2].map(i => { const sheet = addGroup(THREE, object, 'Printed sheet', .4, .82, .2); mesh(box, white, 0, 0, 0, .46, .012, .56, sheet); for (let j = 0; j < 4; j++) mesh(box, iron, 0, .01, -.16 + j * .1, .34, .004, .02, sheet); return { sheet, i }; });
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.9, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Printing press hit area'; hit.position.set(0, 1.1, 0); object.add(hit);
  let spin = 0, wanted = 0, extra = 0;
  const press = {
    id: 'press', object, hit, run: 0,
    onTap() { wanted = 2.2; sound('press'); },
    update(dt) {
      wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.min(1, wanted) - extra));
      const run = Math.max(press.run, extra); spin += dt * 5 * run;
      wheel.rotation.x = spin; plate.position.y = 1.2 - .2 * run * Math.abs(Math.sin(spin));
      for (const { sheet, i } of sheets) { const n = (spin * .16 + i / 3) % 1; sheet.position.set(.4 + .1 * n, .82 + .03 * i + .5 * run * Math.sin(n * Math.PI), .2 + .55 * n * run); }
    },
    reset() { spin = wanted = extra = 0; press.run = 0; press.update(0); },
  };
  press.update(0);
  return press;
}

function shell(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, H = C.half, T = C.height, depth = C.front - C.back, mid = (C.front + C.back) / 2;
  const red = matte(0xa8503c), deep = matte(0x96442f), wood = matte(0xb8854c), seam = matte(0xa87640), dark = matte(0x5e3a24), white = matte(0xf6f0e4), gold = matte(0xe0a83c), iron = matte(0x3c3a44);
  for (let i = 0; i < 24; i++) mesh(box, i % 2 ? wood : seam, -H + .25 + i * .49, -.02, mid, .47, .08, depth);
  // The back wall, open at three windows.
  const sill = 1.5, top = 3.2, half = .9, edges = [-H, ...C.windows.flatMap(x => [x - half, x + half]), H];
  mesh(box, red, 0, sill / 2, C.back - .12, H * 2, sill, .24); mesh(box, red, 0, (top + T) / 2, C.back - .12, H * 2, T - top, .24);
  for (let i = 0; i < edges.length; i += 2) mesh(box, red, (edges[i] + edges[i + 1]) / 2, (sill + top) / 2, C.back - .12, edges[i + 1] - edges[i], top - sill, .24);
  for (const x of C.windows) {
    mesh(box, white, x, sill - .05, C.back + .05, half * 2 + .25, .12, .26); mesh(box, white, x, top + .06, C.back + .03, half * 2 + .25, .12, .18);
    for (const s of [-1, 0, 1]) mesh(box, white, x + s * (half + .04), (sill + top) / 2, C.back + .01, s ? .1 : .06, top - sill, .1);
  }
  for (let i = 0; i < 20; i++) { const x = -H + .3 + i * .59; mesh(box, deep, x, sill / 2, C.back + .01, .08, sill, .03); mesh(box, deep, x, (top + T) / 2 + .05, C.back + .01, .08, T - top - .1, .03); }
  mesh(box, gold, 0, top + .28, C.back + .04, H * 2, .08, .04);
  for (const s of [-1, 1]) {
    mesh(box, red, s * (H + .12), T / 2, mid, .24, T, depth); for (let i = 0; i < 9; i++) mesh(box, deep, s * (H - .01), T / 2, C.back + .4 + i * .76, .03, T, .08);
    mesh(box, dark, s * (H - .03), 1.25, mid - .6, .06, 2.5, 1.7); mesh(box, gold, s * (H - .07), 1.25, mid - .1, .04, .14, .1);
    mesh(box, white, s * (H + .2), T / 2, C.front + .02, .4, T + .1, .26);
  }
  // Open on top, like a doll's house: a roof up there showed as beams floating in the sky.
  // A beam along the back wall, and a lantern on a bracket.
  mesh(box, dark, 0, T + .02, C.back, H * 2 + .5, .24, .26);
  mesh(box, iron, -1.65, T - .45, C.back + .25, .06, .06, .5); mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd884 }), -1.65, T - .75, C.back + .45, .24, .32, .24); mesh(new THREE.ConeGeometry(.24, .2, 4), iron, -1.65, T - .52, C.back + .45);
  for (const [x, z] of [[4.9, 2.6], [-5, 2.7], [4.6, -.3]]) { mesh(box, matte(0x8a5a36), x, .32, z, .8, .64, .7); mesh(box, iron, x, .32, z, .84, .08, .74); }
}
