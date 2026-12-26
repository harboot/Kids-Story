import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createMountClemens } from './country.js';
import { createInstances, createPropSet, createReaction, lambert } from './props.js';

// The station at Mount Clemens, Michigan, on an August afternoon in 1862: the track runs along x
// at z = STATION.track, the platform and the telegraph table are in front of it.
export const STATION = Object.freeze({
  track: -.6, house: Object.freeze([0, -6]), table: Object.freeze([3, 1.55]), bell: Object.freeze([-3.2, 2.2]),
  crates: Object.freeze([4.9, 3]), dog: Object.freeze([-1.9, 3.1]), signal: Object.freeze([-4.6, -2.3]), rail: .2,
});
const P = STATION;
export const CAR_LENGTH = 3.4, TABLE_TOP = .86;

/** What the camera must clear at (x, z): the station house, the track with its car, and the taller things. */
export function stationGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (Math.abs(x) < 4.2 && z < -4.4 && z > -7.8) return 5.4;
  if (Math.abs(z - P.track) < 1.2) return 3.1;
  if (near(P.signal, .8)) return 3.8;
  if (near(P.bell, .7)) return 2.6;
  if (near(P.table, .9)) return 1.6;
  return near(P.crates, 1) ? 1.4 : 0;
}

/** A boxcar that rolls along the track; `to(x)` puts it there and turns its wheels. */
export function createBoxcar(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, matte } = kit, object = addGroup(THREE, scene, 'Freight car', 0, 0, P.track), body = addGroup(THREE, object, 'Car body', 0, P.rail, 0);
  const red = matte(0xa8503c), deep = matte(0x8a3c2c), dark = matte(0x3c3238), iron = matte(0x4a4852), gold = matte(0xd8a848), L = CAR_LENGTH;
  mesh(box, dark, 0, .55, 0, L, .18, 1.3, body); mesh(box, red, 0, 1.45, 0, L - .2, 1.6, 1.25, body); mesh(box, dark, 0, 2.32, 0, L, .14, 1.4, body); mesh(box, deep, 0, 2.43, 0, L - .4, .1, .7, body);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) mesh(box, deep, -1.4 + i * .35, 1.45, s * .63, .05, 1.56, .02, body);
  for (const s of [-1, 1]) { mesh(box, deep, 0, 1.4, s * .65, 1, 1.45, .03, body); for (const t of [-1, 1]) mesh(box, gold, 0, 1.4, s * .675, .07, 1.6, .012, body).rotation.z = t * .6; mesh(box, iron, s * (L / 2 + .12), .55, 0, .24, .14, .3, body); }
  const wheels = [-1.25, -.65, .65, 1.25].flatMap(x => [-.55, .55].map(z => { const wheel = addGroup(THREE, object, 'Car wheel', x, P.rail + .26, z); mesh(new THREE.CylinderGeometry(.27, .27, .12, 14).rotateX(Math.PI / 2), iron, 0, 0, 0, 1, 1, 1, wheel); mesh(box, gold, 0, 0, .07 * Math.sign(z), .44, .06, .02, wheel); return wheel; }));
  const react = createReaction(() => sound('chug'));
  let phase = 0;
  const car = {
    id: 'boxcar', object, hit: createHitBox(THREE, object, { radius: 1.6, y: 1.6, name: 'Freight car hit area' }), onTap: react.onTap,
    to(x) { object.position.x = x; for (const wheel of wheels) wheel.rotation.z = -x / .27; },
    update(dt) { const amount = react.step(dt); phase += dt * 6; body.position.y = P.rail + .1 * amount * Math.abs(Math.sin(phase * 1.3)); },
    reset() { react.reset(); phase = 0; body.position.y = P.rail; },
  };
  return car;
}

/** The telegraph table: the key clicks and little sparks fly up its wire. */
export function createTelegraph(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, [x, z] = P.table, object = addGroup(THREE, scene, 'Telegraph table', x, 0, z);
  const wood = matte(0x96612f), dark = matte(0x5e3a24), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), black = matte(0x2a2228);
  mesh(box, wood, 0, TABLE_TOP - .06, 0, 1.1, .12, .8, object); for (const sx of [-.45, .45]) for (const sz of [-.3, .3]) mesh(box, dark, sx, .38, sz, .09, .76, .09, object);
  mesh(box, dark, -.15, TABLE_TOP + .05, .1, .5, .1, .3, object); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.06, .06, .16, 10), brass, .28 + s * .09, TABLE_TOP + .08, -.18, 1, 1, 1, object);
  const key = addGroup(THREE, object, 'Telegraph key', -.3, TABLE_TOP + .15, .1); mesh(box, brass, .14, 0, 0, .38, .05, .07, key); mesh(round, black, .32, .05, 0, .08, .05, .08, key);
  mesh(box, dark, .48, TABLE_TOP + .7, -.3, .08, 1.4, .08, object); mesh(box, dark, .48, TABLE_TOP + 1.38, -.3, .3, .06, .06, object);
  const sparks = createInstances(THREE, object, 'Signals', round, new THREE.MeshBasicMaterial({ color: 0xfff27a }), 8);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.7, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Telegraph hit area'; hit.position.set(0, 1.1, 0); object.add(hit);
  let time = 0, wanted = 0, extra = 0;
  const telegraph = {
    id: 'telegraph', object, hit, send: 0,
    onTap() { wanted = 2.2; sound('tik'); },
    update(dt) {
      time += dt; wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.min(1, wanted) - extra));
      const send = Math.max(telegraph.send, extra);
      key.rotation.z = -.16 * send * Math.max(0, Math.sin(time * 14));
      for (let i = 0; i < 8; i++) { const n = (time * .7 + i / 8) % 1; sparks.put(i, [.48 - 1.6 * n * (i % 2), TABLE_TOP + 1.4 + .5 * n, -.3 - .4 * n], send < .01 ? .0001 : [.04 + (i % 3 ? 0 : .08), .04, .04].map(v => v * send)); }
    },
    reset() { time = wanted = extra = 0; telegraph.send = 0; telegraph.update(0); },
  };
  telegraph.update(0);
  return telegraph;
}

/** Sky, fields, the track, the station house, trees and the things on the platform. */
export function createStation(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const wood = matte(0x8a5a36), dark = matte(0x5e3a24), white = matte(0xf6f0e4), iron = matte(0x4a4852), red = matte(0xb8443c), gold = matte(0xe0a83c), cream = matte(0xfaf0dc), black = matte(0x2a2228), yellow = matte(0xe8c470);
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  const radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0xfbe0ac), high = new THREE.Color(0x66aee8), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .42))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Afternoon sky'; dome.renderOrder = -2; scene.add(dome);
  scene.add(createPatternGround(THREE, { size: 60, segments: 120, jitter: .28, name: 'Station ground',
    tint(x, z, h) {
      if (Math.abs(z - P.track) < 1.1) return pickTone([0x9a8a76, 0x8a7a68, 0xa89884], h);
      if (z > P.track && z < 4.4 && Math.abs(x) < 6.5) return pickTone([0xc89a62, 0xb88a54, 0xd2a46c], hash2(Math.floor(x / .6), 3) * .7 + h * .3);
      return pickTone([0x86b44a, 0x94c256, 0x76a640, 0xc8b44a], h);
    } }));
  for (let i = 0; i < 60; i++) mesh(box, dark, -23.6 + i * .8, .05, P.track, .3, .1, 1.7);
  for (const s of [-.55, .55]) mesh(box, iron, 0, P.rail - .05, P.track + s, 48, .1, .09);
  createMountClemens(THREE, scene, kit, P.track);
  // The station house with its wide roof, door, windows, clock and name board.
  const [hx, hz] = P.house;
  mesh(box, yellow, hx, 1.6, hz, 6.6, 3.2, 2.4); mesh(box, matte(0x6a4440), hx, 3.35, hz + .5, 8, .22, 3.8);
  mesh(new THREE.CylinderGeometry(.02, 1, 1, 4).rotateY(Math.PI / 4), matte(0x7a4a44), hx, 4.2, hz, 5.2, 1.5, 2.4).name = 'Station roof';
  mesh(box, dark, hx, 1.05, hz + 1.22, 1.1, 2.1, .06); for (const s of [-1, 1]) { mesh(box, white, hx + s * 2.1, 1.7, hz + 1.22, 1.2, 1.2, .05); mesh(box, matte(0x5a86a8), hx + s * 2.1, 1.7, hz + 1.25, 1, 1, .03); mesh(box, white, hx + s * 2.1, 1.7, hz + 1.28, .07, 1, .02); mesh(box, wood, hx + s * 3.4, 1.65, hz + 2.2, .16, 3.3, .16); }
  mesh(drum(.42, .42, .08, 22).rotateX(Math.PI / 2), white, hx, 2.75, hz + 1.24); mesh(box, black, hx, 2.87, hz + 1.3, .05, .26, .02); mesh(box, black, hx + .09, 2.75, hz + 1.3, .2, .05, .02);
  // Telegraph poles and wire, trees, fences and summer flowers.
  for (let i = -3; i <= 3; i++) { const x = i * 6 + 2; mesh(box, dark, x, 1.9, -3.4, .14, 3.8, .14); mesh(box, dark, x, 3.6, -3.4, .9, .08, .08); }
  for (const s of [-.35, .35]) mesh(box, black, 2 + s, 3.68, -3.4, 36, .02, .02);
  for (const [x, z, h] of [[-9, -6, 4.4], [9, -5, 4.8], [-10, 3, 3.8], [10, 4, 4.2], [-6.5, -10, 5], [6.5, -10, 4.6], [-13, -2.5, 4], [13, 2, 4.4], [-7.5, 8, 3.4], [8, 8.4, 3.2]]) {
    mesh(drum(.14, .22, h * .5, 7), wood, x, h * .25, z);
    for (const [dx, dy, dz, r] of [[0, .72, 0, .3], [-.2, .56, .1, .23], [.21, .58, -.06, .24], [.04, .88, .04, .2]]) mesh(round, matte(dx > 0 ? 0x5a9a44 : 0x46863a), x + dx * h, dy * h, z + dz * h, r * h, r * h * .85, r * h);
  }
  const blooms = [0xf8f4f0, 0xf8d040, 0xe87088].map((tint, i) => createInstances(THREE, scene, `Summer flowers ${i}`, new THREE.OctahedronGeometry(1, 0), lambert(THREE, tint), 30));
  for (let i = 0; i < 90; i++) { const x = -12 + 24 * hash2(i, 5), far = i % 2; blooms[i % 3].put(i / 3 | 0, [x, .12, far ? 5.4 + 5 * hash2(i, 6) : -2.4 - 2 * hash2(i, 6)], [.1, .08, .1]); }
  const clouds = createInstances(THREE, scene, 'Clouds', round, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 20);
  let drift = 0;
  const sail = () => { for (let i = 0; i < 20; i++) clouds.put(i, [-34 + ((Math.floor(i / 4) * 14 + drift * .4) % 68) + (i % 4) * 1.5, 12 + (Math.floor(i / 4) % 3) * 2 + .3 * (i % 2), -34], [1.6 - .2 * (i % 3), .8, .8]); };
  sail();
  for (const [x, z] of [[-5.2, 3.6], [-5.8, 2.6], [5.8, 1.2]]) { mesh(box, matte(0x3f6478), x, .3, z, .9, .6, .6); mesh(box, gold, x, .3, z, .08, .62, .62); }

  prop('station-bell', 'Station bell', P.bell, 0, { y: 1.9, radius: .75 }, 'bell', object => {
    for (const s of [-.42, .42]) mesh(box, dark, s, 1.15, 0, .12, 2.3, .12, object); mesh(box, dark, 0, 2.32, 0, 1.1, .14, .16, object);
    const bell = addGroup(THREE, object, 'Bell', 0, 2.2, 0), brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 });
    mesh(drum(.14, .32, .42), brass, 0, -.28, 0, 1, 1, 1, bell); mesh(round, iron, 0, -.55, 0, .07, .07, .07, bell);
    return (amount, time, phase) => { bell.rotation.z = .03 * Math.sin(time * 2) + .6 * amount * Math.sin(phase * .9); };
  });
  prop('signal', 'Signal post', P.signal, .4, { y: 3, radius: .8 }, 'whistle', object => {
    mesh(box, white, 0, 1.7, 0, .16, 3.4, .16, object); const arm = addGroup(THREE, object, 'Signal arm', 0, 3.1, .12); mesh(box, red, .55, 0, 0, 1.1, .26, .06, arm); mesh(box, white, .85, 0, .04, .12, .26, .02, arm);
    return amount => { arm.rotation.z = -.15 + .95 * amount; };
  });
  prop('crates', 'Apple crates', P.crates, -.3, { y: .7, radius: .8 }, 'straw', object => {
    mesh(box, wood, 0, .3, 0, 1, .6, .8, object); const top = addGroup(THREE, object, 'Apples', 0, .65, 0);
    const apples = Array.from({ length: 12 }, (_, i) => { const one = addGroup(THREE, top, 'Apple', -.33 + (i % 4) * .22, 0, -.22 + Math.floor(i / 4) * .22); mesh(round, i % 3 ? red : gold, 0, 0, 0, .12, .12, .12, one); return { one, i }; });
    return (amount, time, phase) => { for (const { one, i } of apples) one.position.y = .55 * amount * Math.abs(Math.sin(phase * .6 + i)); };
  });
  prop('dog', 'Station dog', P.dog, .7, { y: .65, radius: .75 }, 'bark', object => {
    const fur = matte(0xc89058), ear = matte(0x8a5a34), dog = addGroup(THREE, object, 'Dog'), head = addGroup(THREE, dog, 'Dog head', 0, .8, .35), tail = addGroup(THREE, dog, 'Dog tail', 0, .5, -.42);
    mesh(round, fur, 0, .42, 0, .3, .3, .46, dog); for (const x of [-.18, .18]) for (const z of [-.25, .28]) mesh(drum(.06, .06, .34, 7), fur, x, .17, z, 1, 1, 1, dog);
    mesh(round, fur, 0, .05, .05, .26, .24, .24, head); mesh(round, cream, 0, -.02, .28, .13, .1, .13, head); mesh(round, black, 0, .02, .4, .045, .035, .035, head);
    for (const s of [-1, 1]) { mesh(round, black, s * .1, .13, .24, .032, .04, .024, head); mesh(round, ear, s * .24, .06, 0, .08, .2, .11, head).rotation.z = s * .5; }
    mesh(drum(.03, .06, .4, 6), ear, 0, .14, -.06, 1, 1, 1, tail).rotation.x = -.6;
    return (amount, time, phase) => { dog.position.y = .35 * amount * Math.abs(Math.sin(phase * .7)); head.rotation.x = -.35 * amount; tail.rotation.z = .35 * Math.sin(time * 4) + .5 * amount * Math.sin(phase * 2); };
  });
  return {
    targets: props.targets,
    update(dt) { drift += dt; sail(); props.update(dt); },
    reset() { drift = 0; sail(); props.reset(); },
  };
}
