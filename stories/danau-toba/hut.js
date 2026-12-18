import { addGroup } from '../../core/geometry.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { addRiverForest } from './river-terrain.js';

// Toba's small field hut at dusk (Scene 2): a bamboo hut on short stilts with a dark
// thatch roof, a clay water jar in the yard, an oil lamp on a post, cassava and corn
// plants, a woven fence and the forest all round.
export const HUT = Object.freeze({ x: 0, z: -3.5, width: 2.8, depth: 2.3, roof: 3.5 });
export const JAR = Object.freeze({ x: 0, z: -.5, water: .6 });
export const LAMP = Object.freeze({ x: 1.75, z: -1.7, height: 1.5 });

/** Height the camera must clear at (x, z): the hut and its roof, otherwise the yard. */
export function hutGround(x, z) {
  if (Math.abs(x - HUT.x) < HUT.width / 2 + .6 && Math.abs(z - HUT.z) < HUT.depth / 2 + .7) return HUT.roof;
  return 0;
}

export function createHutYard(THREE, scene, kit) {
  const { mesh, round, box, facet, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xe3a582, fog: [12, 46], fogColor: 0xd9a08a,
    hemisphere: [0xffc9a0, 0x5d5a6e, 1.45],
    sun: { color: 0xffa865, intensity: 1.55, position: [-9, 4.5, -6] },
  });
  mesh(new THREE.CylinderGeometry(48, 48, .2, 40), matte(0x8a8a52), 0, -.1, 0, 1, 1, 1).name = 'Field ground';
  mesh(new THREE.CylinderGeometry(3.4, 3.6, .02, 24), matte(0xa98d5f), 0, .01, -1.4, 1, 1, .8);

  // The hut.
  const hut = addGroup(THREE, scene, 'Toba’s hut', HUT.x, 0, HUT.z);
  const wood = matte(0x6f4c34), bamboo = [0xc2a36b, 0xb3935e].map(matte), thatch = [0x4a3b2c, 0x57452f].map(matte);
  for (const px of [-1.25, 1.25]) for (const pz of [-1, 1]) mesh(box, wood, px, .3, pz, .16, .6, .16, hut);
  mesh(box, wood, 0, .64, 0, HUT.width, .1, HUT.depth, hut);
  for (let i = 0; i < 12; i++) {
    const x = -1.3 + i * .236;
    mesh(box, bamboo[i % 2], x, 1.45, -1.08, .2, 1.5, .08, hut);
    if (Math.abs(x) > .45) mesh(box, bamboo[(i + 1) % 2], x, 1.45, 1.08, .2, 1.5, .08, hut);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 10; i++) mesh(box, bamboo[i % 2], side * 1.33, 1.45, -1 + i * .222, .08, 1.5, .2, hut);
  mesh(box, matte(0x2e231c), 0, 1.3, 1.06, .86, 1.25, .04, hut);
  mesh(box, bamboo[0], 0, 2.15, 1.1, 1.0, .08, .1, hut);
  for (const side of [-1, 1]) {
    const roof = mesh(box, thatch[side > 0 ? 0 : 1], side * .85, 2.75, 0, 1.95, .14, 3.0, hut);
    roof.rotation.z = -side * .62;
    for (let course = 0; course < 3; course++) {
      const edge = mesh(box, thatch[(course + 1) % 2], side * (.45 + course * .45), 3.04 - course * .3, 0, .5, .05, 3.04, hut);
      edge.rotation.z = -side * .62;
    }
  }
  mesh(box, thatch[0], 0, 3.33, 0, .26, .16, 3.1, hut);
  for (let i = 0; i < 4; i++) mesh(box, wood, 0, .14 + i * .14, 1.3 + .14 * (3 - i), .7, .06, .18, hut);

  // The clay jar the fish was kept in.
  const jar = addGroup(THREE, scene, 'Clay water jar', JAR.x, 0, JAR.z);
  const clay = matte(0xa5583a);
  mesh(round, clay, 0, .33, 0, .36, .34, .36, jar);
  mesh(new THREE.CylinderGeometry(.24, .3, .14, 14), clay, 0, .62, 0, 1, 1, 1, jar);
  mesh(new THREE.TorusGeometry(.24, .04, 5, 16), matte(0xb9694a), 0, .69, 0, 1, 1, 1, jar).rotation.x = Math.PI / 2;
  const water = mesh(new THREE.CylinderGeometry(.22, .22, .02, 16), new THREE.MeshBasicMaterial({ color: 0x4f8f97 }), 0, JAR.water, 0, 1, 1, 1, jar);
  water.name = 'Jar water';
  mesh(box, wood, -.6, .06, .2, .5, .12, .3).rotation.y = .3;
  mesh(new THREE.CylinderGeometry(.06, .05, .28, 8), matte(0x8e6a45), -.55, .26, .2, 1, 1, 1);

  // The oil lamp on its post.
  const lamp = addGroup(THREE, scene, 'Oil lamp post', LAMP.x, 0, LAMP.z);
  mesh(box, wood, 0, LAMP.height / 2, 0, .1, LAMP.height, .1, lamp);
  mesh(new THREE.CylinderGeometry(.16, .08, .08, 10), matte(0x8c6b3e), 0, LAMP.height + .04, 0, 1, 1, 1, lamp);
  const flame = mesh(facet, new THREE.MeshBasicMaterial({ color: 0xffc35a }), 0, LAMP.height + .17, 0, .07, .16, .07, lamp);
  flame.name = 'Lamp flame';
  const glow = mesh(round, new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .25, depthWrite: false }), 0, LAMP.height + .17, 0, .38, .38, .38, lamp);
  glow.name = 'Lamp glow';

  // Cassava and corn rows, a woven fence, and the forest.
  const leaf = [0x5c7f42, 0x6b8f48, 0x4f7038].map(matte), stalk = matte(0x8a7a4a);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
    const x = -6.5 + col * 1.1 + (row % 2) * .4, z = 1.5 + row * 1.2;
    if (x > -3.2) continue;
    mesh(box, stalk, x, .45, z, .05, .9, .05);
    for (let k = 0; k < 3; k++) mesh(facet, leaf[(row + col + k) % 3], x + .18 * Math.cos(k * 2.1), .7 + k * .12, z + .18 * Math.sin(k * 2.1), .2, .05, .1).rotation.y = k * 2.1;
  }
  for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) {
    const x = 3.4 + col * .9, z = .5 + row * 1.3;
    mesh(box, stalk, x, .7, z, .06, 1.4, .06);
    mesh(facet, leaf[(row + col) % 3], x + .12, .9, z, .34, .05, .1).rotation.z = -.5;
    mesh(facet, leaf[(row + col + 1) % 3], x - .12, 1.15, z, .34, .05, .1).rotation.z = .5;
    mesh(round, matte(0xd9b45a), x + .05, 1.25, z + .05, .05, .12, .05);
  }
  for (let i = 0; i < 26; i++) {
    const angle = Math.PI * .1 + i * Math.PI * 1.8 / 25;
    const x = Math.cos(angle) * 7.5, z = -1 + Math.sin(angle) * 7.5;
    mesh(box, wood, x, .45, z, .07, .9, .07);
    if (i) mesh(box, bamboo[i % 2], x, .55, z, .06, .06, .95).rotation.y = -angle;
  }
  addRiverForest(kit, () => 0, (x, z) => Math.hypot(x, z + 1) < 10, [[-24, -26, 9, 3], [-24, 12, 9, 2], [-26, -14, 2, 9], [17, -14, 3, 9]]);
  for (let i = 0; i < 8; i++) mesh(round, matte(i % 2 ? 0x6e6a82 : 0x7a7590), -35 + i * 10, -.1, -40 - i % 3 * 4, 12, 9 + i % 3 * 3, 10);
  for (let i = 0; i < 18; i++) {
    const angle = i * 2.4, radius = 3.5 + (i * 7 % 5) * .6;
    mesh(facet, leaf[i % 3], Math.cos(angle) * radius, .1, -1 + Math.sin(angle) * radius * .8, .18, .2, .14).rotation.y = i;
  }
  return { ...lights, flame, glow, water, jar, lamp };
}
