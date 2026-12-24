import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// Aladdin's gift to the princess (scene 6) and what it does when he is tapped.

/** The jewel: rose red, with a ring of light round it. `object` is placed by the scene. */
export function createGift(THREE, scene, kit) {
  const object = addGroup(THREE, scene, 'Gift jewel'), red = lambert(THREE, 0xff4a78, { emissive: 0xc01048, emissiveIntensity: .5 }), cut = new THREE.CylinderGeometry(.1, .17, .07, 8).translate(0, .035, 0), point = new THREE.ConeGeometry(.17, .22, 8).rotateX(Math.PI).translate(0, -.11, 0); kit.mesh(cut, red, 0, 0, 0, 1, 1, 1, object); kit.mesh(point, red, 0, 0, 0, 1, 1, 1, object);
  const n = 10, rays = createInstances(THREE, object, 'Jewel light', new THREE.ConeGeometry(.035, .3, 4).translate(0, .4, 0), new THREE.MeshBasicMaterial({ color: 0xfff0a8 }), n);
  return { object, shine(k, time) { rays.mesh.visible = k > .01; if (k > .01) for (let i = 0; i < n; i++) rays.put(i, [0, 0, 0], k * (.8 + .3 * Math.sin(time * 5 + i * 2)), [0, 0, i / n * TAU + time * .8]); } };
}

/** A lotus as big as a table that lifts whoever stands on it: `show(grow, open, time)`; `top` is where his feet are. */
export function createGiantFlower(THREE, scene, kit) {
  const flower = addGroup(THREE, scene, 'Giant flower'), heart = addGroup(THREE, flower, 'Flower heart'), { mesh, matte } = kit; mesh(new THREE.CylinderGeometry(.55, .42, .22, 16), matte(0xffd84a), 0, -.11, 0, 1, 1, 1, heart); for (let i = 0; i < 14; i++) mesh(kit.round, matte(0xffa83c), Math.sin(i / 14 * TAU) * .52, .02, Math.cos(i / 14 * TAU) * .52, .06, .06, .06, heart);
  const stem = createInstances(THREE, flower, 'Flower stem', new THREE.CylinderGeometry(.13, .2, 1, 10).translate(0, .5, 0), matte(0x6cc04c), 1), n = 24, petals = createInstances(THREE, flower, 'Flower petals', new THREE.SphereGeometry(1, 10, 8).scale(.27, .55, .07).translate(0, .5, 0), lambert(THREE, 0xffffff, { emissive: 0x481830 }), n), leaves = createInstances(THREE, flower, 'Flower leaves', new THREE.SphereGeometry(1, 8, 6).scale(.24, .6, .05).translate(0, .58, 0), matte(0x8ad05c), 5); for (let i = 0; i < n; i++) petals.color(i, i < 8 ? 0xfff0f6 : i < 16 ? 0xffb0d0 : 0xff78a8);
  return { top: 0, show(grow, open, time) {
    const k = smooth(grow); this.top = 1.15 * k; flower.visible = grow > .004; if (!flower.visible) return; heart.position.y = this.top; heart.scale.setScalar(Math.max(.001, Math.min(1, k * 2.4))); stem.put(0, [0, -.05, 0], [Math.min(1, k * 2), Math.max(.001, this.top), Math.min(1, k * 2)]);
    for (let i = 0; i < n; i++) { const ring = Math.floor(i / 8), a = (i % 8 + ring * .5) / 8 * TAU, lean = 1.15 + ring * .24 + open * (.3 + .1 * ring) + .04 * Math.sin(time * 2 + i); petals.put(i, [Math.sin(a) * .42 * k, this.top - .1 - ring * .05, Math.cos(a) * .42 * k], Math.max(.001, k * (1 + ring * .16)), [lean, a, 0]); }
    for (let i = 0; i < 5; i++) leaves.put(i, [0, .05, 0], Math.max(.001, k), [1.15 + .05 * Math.sin(time * 1.5 + i), i / 5 * TAU, 0]);
  } };
}

/** Rose petals that swirl round the two dancers at (x, z): `show(amount, time)`. */
export function createPetalSwirl(THREE, scene, [cx, cz]) {
  const n = 80, petals = createInstances(THREE, scene, 'Petal swirl', new THREE.SphereGeometry(1, 6, 4).scale(.09, .02, .12), lambert(THREE, 0xffffff, { emissive: 0x502030, side: THREE.DoubleSide }), n); for (let i = 0; i < n; i++) petals.color(i, [0xff5a80, 0xffb0c8, 0xfff0f4, 0xffd070][i % 4]);
  return { show(amount, time) { petals.mesh.visible = amount > .004; if (!petals.mesh.visible) return; for (let i = 0; i < n; i++) { const u = (chance(i) + time * .13) % 1, a = i * 2.4 + time * 1.5 + u * 3, r = 1.45 + .8 * chance(i + 5) + .3 * Math.sin(u * TAU); petals.put(i, [cx + Math.sin(a) * r, .1 + 3.3 * u, cz + Math.cos(a) * r], Math.max(.0001, amount * Math.min(1.2, 8 * u * (1 - u)) * 1.2), [time * 2 + i, a, i]); } } };
}

/** A rainbow that the flying jewel paints over them from left to right: `show(from, to)`, both 0..1; `tip(u)` is where the jewel is. */
export function createRainbow(THREE, scene) {
  const bands = [0xff4a5a, 0xff9a3c, 0xffe04a, 0x5ad06a, 0x4aa8ff, 0xa070f0], steps = 44, z = -1.25, all = createInstances(THREE, scene, 'Rainbow', new THREE.BoxGeometry(1, .125, .12), lambert(THREE, 0xffffff, { emissive: 0xffffff, emissiveIntensity: .2 }), bands.length * steps), clouds = createInstances(THREE, scene, 'Rainbow clouds', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x707888 }), 10); bands.forEach((tint, b) => { for (let i = 0; i < steps; i++) all.color(b * steps + i, tint); });
  const at = (u, r) => { const a = Math.PI * (1 - u); return [-.4 + Math.cos(a) * r, .1 + Math.sin(a) * r, z]; };
  return { tip: u => { const [x, y] = at(u, 3.05); return [x, y, z + .2]; }, show(from, to) {
    all.mesh.visible = clouds.mesh.visible = to > from + .002; if (!all.mesh.visible) return;
    bands.forEach((_, b) => { const r = 3.35 - b * .125; for (let i = 0; i < steps; i++) { const u = (i + .5) / steps, on = Math.max(0, Math.min(1, (to - u) * 14 + .5)) * Math.max(0, Math.min(1, (u - from) * 14 + .5)); all.put(b * steps + i, at(u, r), [Math.PI * r / steps * 1.06, Math.max(.0001, on), Math.max(.0001, on)], [0, 0, Math.PI / 2 - Math.PI * u]); } });
    for (let i = 0; i < 10; i++) { const right = i > 4, m = i % 5, on = Math.max(0, Math.min(1, right ? (to - .86) * 8 : to * 8)) * Math.max(0, Math.min(1, right ? (1 - from) * 8 : 1 - from * 8)), [x] = at(right ? 1 : 0, 3.05); clouds.put(i, [x + (m - 2) * .3, .22 + .16 * (m % 2), z + .1 * (m % 3)], Math.max(.0001, on * (.42 - .06 * Math.abs(m - 2)))); }
  } };
}
