import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, createInstances, createReaction, lambert } from './props.js';

// The evening sky over Huffman Prairie, May 1910: clouds that can be tapped, and far below
// the patchwork of fields, a river, a red barn, the hangar, cows and trees.
export const CLOUDS = Object.freeze([Object.freeze([-8.5, 11, -5]), Object.freeze([8.4, 5.6, -7]), Object.freeze([.5, 13.4, -10])]);
/** Where the river runs, and the line of the railway that crosses it on a bridge. */
export const riverX = z => -8.4 + 2.4 * Math.sin(z * .16);
export const RAILWAY = -12.5;

/** The village, the church, the road, the river's boat and bridge, and the train. */
function createLand(THREE, scene, kit, sound) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const stone = matte(0xb8aca0), dark = matte(0x3a3034), steel = matte(0x8a9098), wood = matte(0x7a5a40), white = matte(0xfaf4e8), glass = matte(0xf8d878), red = matte(0xc04a3a), gold = matte(0xe0b84a);
  const roof = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4), walls = [0xf2e6cc, 0xe8c49a, 0xd8d0c0, 0xf0d8b0], roofs = [0xc0503c, 0x4a6a9a, 0x8a4a3a, 0x5a7a5a];
  const house = (x, z, yaw, i, s = 1) => { const home = addGroup(THREE, scene, 'House below', x, 0, z, yaw); mesh(box, matte(walls[i % 4]), 0, .5 * s, 0, 1.5 * s, s, 1.1 * s, home); mesh(roof, matte(roofs[(i + 1) % 4]), 0, 1.4 * s, 0, 1.25 * s, .8 * s, .95 * s, home); mesh(box, wood, -.3 * s, .28 * s, .56 * s, .26 * s, .55 * s, .03, home); mesh(box, glass, .32 * s, .55 * s, .56 * s, .32 * s, .3 * s, .03, home); mesh(box, stone, .45 * s, 1.45 * s, -.15, .18 * s, .5 * s, .18 * s, home); };
  [[3, -17, .2], [5.6, -19.5, -.3], [8.6, -17.4, .1], [11.6, -20, .5], [14.4, -17.8, -.2], [4, -23.5, 0], [7.4, -25.4, .4], [13, -25, -.4], [17, -22.5, .3], [-3, -19, -.3], [-1, -28, .2], [20, -16, -.5], [-19, -8, .4], [-21, -17, -.2], [-18.4, -24, .1], [15, -4.6, -.6], [17.4, -8.4, .2]].forEach(([x, z, yaw], i) => house(x + .007 * i, z, yaw, i, i % 3 ? 1 : 1.25));
  // Lanes between the houses, and a road over the railway.
  const lane = matte(0xd8c09a);
  mesh(box, lane, 9.4, .02, -21.6, 18, .04, .9); mesh(box, lane, 9.5, .024, -14, .9, .04, 30); mesh(box, lane, -20, .026, -14, .8, .04, 28);
  // Haystacks and a water tower.
  for (const [x, z] of [[12.6, -5.4], [13.8, -6.8], [-16, -4], [-4, -16], [-2.4, -16.8]]) { mesh(drum(.55, .7, .7, 9), matte(0xe0bc5c), x, .35, z); mesh(new THREE.ConeGeometry(.62, .55, 9), matte(0xd0a848), x, .97, z); }
  const tower = addGroup(THREE, scene, 'Water tower below', 18.6, 0, -13.8); for (const x of [-.5, .5]) for (const z of [-.5, .5]) mesh(box, wood, x, 1.2, z, .12, 2.4, .12, tower); mesh(drum(.85, .85, 1.1, 10), matte(0x9a6a4a), 0, 2.95, 0, 1, 1, 1, tower); mesh(new THREE.ConeGeometry(.95, .55, 10), dark, 0, 3.78, 0, 1, 1, 1, tower);
  // The railway: sleepers and two rails, and a stone bridge where it crosses the river.
  mesh(box, matte(0xa8987c), 0, .03, RAILWAY, 110, .05, 1.5);
  for (let i = 0; i < 86; i++) mesh(box, wood, -46 + i * 1.08, .08, RAILWAY, .28, .06, 1.25);
  for (const s of [-.42, .42]) mesh(box, steel, 0, .15, RAILWAY + s, 100, .08, .09);
  const bx = riverX(RAILWAY); for (const s of [-1, 1]) { mesh(box, stone, bx, .36, RAILWAY + s * .9, 5.2, .5, .2); for (let i = -2; i <= 2; i++) mesh(box, stone, bx + i * 1.2, .72, RAILWAY + s * .9, .24, .26, .26); }
  const targets = [], moving = [];
  const thing = (id, object, y, radius, cue, move) => { const react = createReaction(() => sound(cue)); targets.push({ id, object, hit: createHitBox(THREE, object, { y, radius, name: `${object.name} hit area` }), onTap: react.onTap }); let time = 0; moving.push({ update(dt) { const tapped = react.step(dt); time += dt; move(tapped, time, dt); }, reset() { react.reset(); time = 0; move(0, 0, 0); } }); };
  const church = addGroup(THREE, scene, 'Church', 1, 0, -22.5, .2); mesh(box, white, 0, 1, 0, 2.2, 2, 3, church); mesh(roof, red, 0, 2.55, 0, 1.75, 1.1, 2.3, church); mesh(box, white, 0, 2.2, 1.7, 1, 4.4, 1, church); mesh(roof, dark, 0, 5.4, 1.7, .85, 2, .85, church); mesh(box, gold, 0, 6.75, 1.7, .08, .6, .08, church); mesh(box, gold, 0, 6.8, 1.7, .34, .08, .08, church); mesh(box, wood, 0, .55, 2.22, .5, 1.1, .04, church);
  const bell = addGroup(THREE, church, 'Church bell', 0, 3.85, 2.24); mesh(drum(.1, .24, .34, 10), gold, 0, -.17, 0, 1, 1, 1, bell);
  thing('church', church, 3, 2, 'gong', (tapped, time) => { bell.rotation.z = .7 * tapped * Math.sin(time * 6); });
  const boat = addGroup(THREE, scene, 'River boat'); mesh(box, red, 0, .22, 0, .8, .3, 1.8, boat); mesh(box, white, 0, .55, -.2, .55, .38, .7, boat); mesh(box, wood, 0, 1, .45, .07, 1.3, .07, boat); mesh(box, white, .02, 1.15, .1, .03, .8, .65, boat);
  thing('boat', boat, .7, 1.5, 'whistle', (tapped, time) => { const z = -5 + 4 * Math.sin(time * .12); boat.position.set(riverX(z), .02 * Math.sin(time * 2), z); boat.rotation.set(0, Math.atan2(riverX(z + 1) - riverX(z), 1), .12 * tapped * Math.sin(time * 5)); });
  // The steam train puffs along from left to right, again and again.
  const train = addGroup(THREE, scene, 'Steam train', 0, 0, RAILWAY), black = matte(0x2e2a30), wheel = drum(.3, .3, .14, 12).rotateX(Math.PI / 2);
  const wheels = (x, parent) => { for (const dx of [-.55, .55]) for (const z of [-.45, .45]) mesh(wheel, dark, x + dx, .48, z, 1, 1, 1, parent); };
  mesh(drum(.48, .48, 1.7, 12).rotateZ(Math.PI / 2), black, .35, 1.16, 0, 1, 1, 1, train); mesh(box, red, -.85, 1.35, 0, .9, 1.25, 1.1, train); mesh(box, black, -.85, 2.05, 0, 1.15, .16, 1.25, train); mesh(box, black, 0, .7, 0, 2.6, .22, .9, train); mesh(drum(.2, .14, .7, 10), black, .9, 1.9, 0, 1, 1, 1, train); mesh(round, gold, .2, 1.65, 0, .2, .2, .2, train); mesh(new THREE.ConeGeometry(.55, .7, 4).rotateZ(-Math.PI / 2), red, 1.6, .55, 0, 1, 1, 1, train); mesh(box, glass, -.85, 1.6, .57, .45, .4, .03, train); wheels(0, train);
  [0x3a6aa0, 0x4a8a5a, 0xd09a3a].forEach((tint, i) => { const x = -2.6 - i * 2.05; mesh(box, matte(tint), x, 1.15, 0, 1.75, .95, 1.05, train); mesh(box, black, x, 1.7, 0, 1.9, .16, 1.2, train); for (const dx of [-.5, 0, .5]) mesh(box, glass, x + dx, 1.28, .54, .3, .36, .03, train); mesh(box, dark, x + 1.02, .7, 0, .34, .1, .2, train); wheels(x, train); });
  const puffs = Array.from({ length: 6 }, () => { const puff = mesh(new THREE.IcosahedronGeometry(1, 1), white, 0, 0, 0, 1, 1, 1, train); puff.name = 'Train smoke'; return puff; });
  thing('train', train, 1.4, 2.6, 'train', (tapped, time) => { train.position.x = ((time * 2.2 + 2) % 60) - 30; puffs.forEach((puff, i) => { const u = (time * .7 + i / 6) % 1; puff.position.set(.9 - 3.2 * u, 2.3 + (1.6 + tapped) * u, 0); puff.scale.setScalar(Math.max(.001, (.18 + .5 * u) * (1 - u * u) * (1 + tapped))); }); });
  return { targets, update(dt) { for (const one of moving) one.update(dt); }, reset() { for (const one of moving) one.reset(); } };
}

export function createSky(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], stops = [new THREE.Color(0xffb070), new THREE.Color(0xf88a90), new THREE.Color(0x6a78c0)], c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { const k = Math.max(0, Math.min(1, at.getY(i) / 110 / .55)); c.copy(k < .4 ? stops[0] : stops[1]).lerp(k < .4 ? stops[1] : stops[2], k < .4 ? k / .4 : (k - .4) / .6); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sunset sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: 0xffd070, fog: false }), -24, 9, -92).lookAt(0, 4, 0);
  const far = createInstances(THREE, scene, 'Far clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffd4c4, emissive: 0x9a5a68, flatShading: true, fog: false }), 96);
  const drift = time => { for (let i = 0; i < 96; i++) { const g = Math.floor(i / 6), j = i % 6, a = g / 16 * TAU + time * .012, r = 62 + 22 * hash2(g, 5), s = 2 + 2.4 * hash2(i, 9), along = (j - 2.5) * 3.2; far.put(i, [Math.sin(a) * r + Math.cos(a) * along, 8 + 30 * hash2(g, 7) + (j % 2), Math.cos(a) * r - Math.sin(a) * along], [s * 1.7, s * .4, s]); } };
  // Fields of many greens and golds, seen from above.
  const FIELD = [0x8aa850, 0xc8b050, 0x6e9448, 0xd8c468, 0xa0783c, 0x7a9e58];
  scene.add(createPatternGround(THREE, { size: 140, segments: 100, jitter: .15, name: 'Fields', height: () => 0, tint: (x, z, h) => pickTone(Math.abs(x - riverX(z)) < 1.7 ? [0x5a9ccc, 0x68acd8, 0x7cbce0] : Math.abs(x - riverX(z)) < 2.4 ? [0xd8c48c, 0xcab478] : [FIELD[Math.floor(hash2(Math.floor((x + 200) / 7), Math.floor((z + 200) / 6)) * FIELD.length)]], h) }));
  const trees = createInstances(THREE, scene, 'Trees below', new THREE.IcosahedronGeometry(.8, 0), lambert(THREE, 0x4e7a3c), 160);
  for (let i = 0, n = 0; n < 160; i++) { const x = (hash2(i, 61) - .5) * 80, z = 6 - hash2(i, 62) * 50; if ((Math.abs(x) < 9 && z > -8) || Math.abs(x - riverX(z)) < 3 || Math.abs(z - RAILWAY) < 2.5 || (x > 1 && x < 19 && z < -15 && z > -28)) continue; trees.put(n++, [x, .5, z], .6 + .8 * hash2(i, 63)); }
  const barn = addGroup(THREE, scene, 'Barn below', 10, 0, -8, -.4); mesh(box, matte(0xb8483a), 0, .7, 0, 2.6, 1.4, 1.8, barn); mesh(new THREE.ConeGeometry(1.8, .9, 4).rotateY(Math.PI / 4), matte(0x5a5250), 0, 1.85, 0, 1.05, 1, .75, barn);
  const hangar = addGroup(THREE, scene, 'Hangar below', -6, 0, -8.6, .5); mesh(box, matte(0xc8a474), 0, .65, 0, 3, 1.3, 2, hangar); mesh(box, matte(0x6a5a4e), 0, 1.38, 0, 3.3, .16, 2.3, hangar); mesh(box, matte(0x3a2e28), 0, .55, 1.02, 2.2, 1.1, .04, hangar);
  for (const [x, z, yaw] of [[6.4, -5.6, 1], [8, -4.4, -2], [-6.4, -4.8, 2.4]]) { const cow = addGroup(THREE, scene, 'Cow below', x + .011, 0, z, yaw); mesh(round, matte(0xfaf6ea), 0, .42, 0, .22, .22, .4, cow); mesh(round, matte(0x3a3034), .06, .52, .08, .17, .15, .18, cow); mesh(round, matte(0xfaf6ea), 0, .5, .45, .12, .13, .15, cow); for (const a of [-.12, .12]) for (const b of [-.22, .22]) mesh(drum(.04, .035, .32, 5), matte(0x6a5a4a), a, .16, b, 1, 1, 1, cow); }
  const land = createLand(THREE, scene, kit, sound);
  // Three soft clouds near enough to touch: they puff up and giggle.
  let time = 0;
  const clouds = CLOUDS.map(([x, y, z], i) => {
    const object = addGroup(THREE, scene, 'Cloud', x, y, z), puff = addGroup(THREE, object, 'Cloud puffs'), soft = new THREE.MeshLambertMaterial({ color: 0xfff0ea, emissive: 0xa8707a, flatShading: true });
    for (const [px, py, r] of [[0, 0, 1], [.95, -.15, .7], [-.95, -.2, .75], [.35, .45, .65], [-.4, .35, .6]]) mesh(new THREE.IcosahedronGeometry(1, 1), soft, px, py, 0, r, r * .72, r * .8, puff);
    const hit = createHitBox(THREE, object, { y: 0, radius: 1.5, name: 'Cloud hit area' }), react = createReaction(() => sound('breeze'));
    return { id: i ? `cloud-${i + 1}` : 'cloud', object, hit, onTap: react.onTap, update(dt) { const tapped = react.step(dt); puff.scale.setScalar(1 + .25 * tapped * (.8 + .2 * Math.sin(time * 5))); object.position.set(x + .6 * Math.sin(time * .15 + i * 2), y + .15 * Math.sin(time * .5 + i), z); }, reset() { react.reset(); } };
  });
  const move = dt => { drift(time); land.update(dt); for (const cloud of clouds) cloud.update(dt); };
  move(0);
  return { targets: [...clouds, ...land.targets], update(dt) { time += dt; move(dt); }, reset() { time = 0; for (const cloud of clouds) cloud.reset(); land.reset(); move(0); } };
}
