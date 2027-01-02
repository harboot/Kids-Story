import { addGroup } from '../../core/geometry.js';

// Things that several scenes share: the fish basket and the big water jar.

/** Toba's woven basket with two handles; `water` fills it for the fish. */
export function createFishBasket({ THREE, scene, kit }, x, z, { water = true } = {}) {
  const { mesh, matte } = kit, basket = addGroup(THREE, scene, 'Toba’s fish basket', x, 0, z), straw = [0xd0a262, 0xb07f46, 0xe0bb7c];
  mesh(new THREE.CylinderGeometry(.43, .33, .4, 16, 1, true), new THREE.MeshLambertMaterial({ color: straw[0], side: THREE.DoubleSide, flatShading: true }), 0, .21, 0, 1, 1, 1, basket); mesh(new THREE.CylinderGeometry(.33, .33, .03, 16), matte(straw[1]), 0, .02, 0, 1, 1, 1, basket); if (water) mesh(new THREE.CylinderGeometry(.385, .385, .02, 16), matte(0x6fb6bc), 0, .24, 0, 1, 1, 1, basket);
  for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.345 + i * .028, .022, 5, 18), matte(straw[i % 2 ? 1 : 2]), 0, .06 + i * .115, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rib = mesh(kit.box, matte(straw[1]), Math.sin(a) * .385, .21, Math.cos(a) * .385, .03, .4, .016, basket); rib.rotation.set(.25, a, 0, 'YXZ'); }
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.1, .018, 5, 10, Math.PI), matte(straw[1]), s * .43, .4, 0, 1, 1, 1, basket).rotation.y = Math.PI / 2;
  return basket;
}

/** A big clay jar with a painted band; `water` is its surface, `top` the height of the rim. */
export function createJar({ THREE, scene, kit }, x, z, size = 1, name = 'Clay water jar') {
  const { mesh, matte } = kit, jar = addGroup(THREE, scene, name, x, 0, z), profile = [[.2, 0], [.27, .04], [.4, .22], [.45, .42], [.4, .62], [.28, .76], [.27, .82], [.33, .88], [.31, .91], [.24, .86], [.23, .74]].map(([r, y]) => new THREE.Vector2(r, y)); jar.scale.setScalar(size);
  mesh(new THREE.LatheGeometry(profile, 20), new THREE.MeshLambertMaterial({ color: 0xb8633f, side: THREE.DoubleSide, flatShading: true }), 0, 0, 0, 1, 1, 1, jar);
  for (const [y, r, color] of [[.34, .44, 0x7e3b2c], [.52, .436, 0x7e3b2c]]) mesh(new THREE.TorusGeometry(r, .016, 4, 22), matte(color), 0, y, 0, 1, 1, 1, jar).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, mark = mesh(kit.box, matte(i % 2 ? 0xf3dfb4 : 0xe2a24c), Math.sin(a) * .447, .43, Math.cos(a) * .447, .07, .07, .012, jar); mark.rotation.set(0, a, Math.PI / 4, 'YXZ'); }
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.07, .02, 5, 9), matte(0x9c5033), s * .42, .6, 0, 1, 1, 1, jar);
  const water = mesh(new THREE.CylinderGeometry(.235, .235, .012, 18), new THREE.MeshBasicMaterial({ color: 0x5fa6ac }), 0, .78, 0, 1, 1, 1, jar); water.name = 'Jar water';
  return { object: jar, water, top: .88 * size, level: .78 * size };
}
