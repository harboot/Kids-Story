import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, createInstances, createReaction, lambert } from './props.js';

// The evening sky over Huffman Prairie, May 1910: clouds that can be tapped, and far below
// the patchwork of fields, a river, a red barn, the hangar, cows and trees.
export const CLOUDS = Object.freeze([Object.freeze([-7.5, 6.6, -5]), Object.freeze([7.8, 5.4, -6]), Object.freeze([.5, 8.8, -10])]);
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
  scene.add(createPatternGround(THREE, { size: 140, segments: 100, jitter: .15, name: 'Fields', height: () => 0, tint: (x, z, h) => pickTone(Math.abs(x + 14 + 3 * Math.sin(z * .2)) < 1.4 ? [0x6aa8d0, 0x78b4d8] : [FIELD[Math.floor(hash2(Math.floor((x + 200) / 7), Math.floor((z + 200) / 6)) * FIELD.length)]], h) }));
  const trees = createInstances(THREE, scene, 'Trees below', new THREE.IcosahedronGeometry(.8, 0), lambert(THREE, 0x4e7a3c), 160);
  for (let i = 0, n = 0; n < 160; i++) { const x = (hash2(i, 61) - .5) * 80, z = 6 - hash2(i, 62) * 50; if (Math.abs(x) < 9 && z > -8) continue; trees.put(n++, [x, .5, z], .6 + .8 * hash2(i, 63)); }
  const barn = addGroup(THREE, scene, 'Barn below', 9, 0, -9, -.4); mesh(box, matte(0xb8483a), 0, .7, 0, 2.6, 1.4, 1.8, barn); mesh(new THREE.ConeGeometry(1.8, .9, 4).rotateY(Math.PI / 4), matte(0x5a5250), 0, 1.85, 0, 1.05, 1, .75, barn);
  const hangar = addGroup(THREE, scene, 'Hangar below', -8.5, 0, -10, .5); mesh(box, matte(0xc8a474), 0, .65, 0, 3, 1.3, 2, hangar); mesh(box, matte(0x6a5a4e), 0, 1.38, 0, 3.3, .16, 2.3, hangar); mesh(box, matte(0x3a2e28), 0, .55, 1.02, 2.2, 1.1, .04, hangar);
  for (const [x, z, yaw] of [[6, -5, 1], [7.4, -3.4, -2], [-7, -5.6, 2.4]]) { const cow = addGroup(THREE, scene, 'Cow below', x + .011, 0, z, yaw); mesh(round, matte(0xfaf6ea), 0, .42, 0, .22, .22, .4, cow); mesh(round, matte(0x3a3034), .06, .52, .08, .17, .15, .18, cow); mesh(round, matte(0xfaf6ea), 0, .5, .45, .12, .13, .15, cow); for (const a of [-.12, .12]) for (const b of [-.22, .22]) mesh(drum(.04, .035, .32, 5), matte(0x6a5a4a), a, .16, b, 1, 1, 1, cow); }
  // Three soft clouds near enough to touch: they puff up and giggle.
  let time = 0;
  const clouds = CLOUDS.map(([x, y, z], i) => {
    const object = addGroup(THREE, scene, 'Cloud', x, y, z), puff = addGroup(THREE, object, 'Cloud puffs'), soft = new THREE.MeshLambertMaterial({ color: 0xfff0ea, emissive: 0xa8707a, flatShading: true });
    for (const [px, py, r] of [[0, 0, 1], [.95, -.15, .7], [-.95, -.2, .75], [.35, .45, .65], [-.4, .35, .6]]) mesh(new THREE.IcosahedronGeometry(1, 1), soft, px, py, 0, r, r * .72, r * .8, puff);
    const hit = createHitBox(THREE, object, { y: 0, radius: 1.5, name: 'Cloud hit area' }), react = createReaction(() => sound('breeze'));
    return { id: i ? `cloud-${i + 1}` : 'cloud', object, hit, onTap: react.onTap, update(dt) { const tapped = react.step(dt); puff.scale.setScalar(1 + .25 * tapped * (.8 + .2 * Math.sin(time * 5))); object.position.set(x + .6 * Math.sin(time * .15 + i * 2), y + .15 * Math.sin(time * .5 + i), z); }, reset() { react.reset(); } };
  });
  const move = dt => { drift(time); for (const cloud of clouds) cloud.update(dt); };
  move(0);
  return { targets: clouds, update(dt) { time += dt; move(dt); }, reset() { time = 0; for (const cloud of clouds) cloud.reset(); move(0); } };
}
