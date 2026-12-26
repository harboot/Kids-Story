import { addGroup } from '../../core/geometry.js';
import { createPatternGround, pickTone, waves } from '../../core/terrain.js';
import { TAU, chance, createInstances, lambert, shapesOf } from './props.js';

// The Florida shore on the morning of 16 July 1969: a sandy beach full of watchers, a strip of
// sea and, across it, the launch pad with its red tower and the tall white rocket (our own simple
// design, without flags or names).
export const CAPE = Object.freeze({ pad: Object.freeze([13, -44]), shore: -15, island: -34 });
/** The beach is low; only the palms and the cars stand up. */
export const capeGround = (x, z) => (z < -36 ? 30 : 0);

export function createRocket(THREE, parent, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, parent, 'Moon rocket'), body = addGroup(THREE, object, 'Moon rocket body'), { pipe, box, cone, ball } = shapesOf(THREE, kit)(body), W = 0xf4f6fa, K = 0x2a2e38;
  const stage = (tint, y, top, bottom, h) => pipe(tint, 0, y + h / 2, 0, top, bottom, h, 22);
  stage(W, 0, 1.25, 1.25, 5); stage(K, 5, 1.22, 1.26, .6); stage(W, 5.6, 1.2, 1.2, 3.4); stage(K, 9, .9, 1.2, .9); stage(W, 9.9, .9, .9, 2.4); stage(K, 12.3, .62, .9, .7); stage(0xd4dce4, 13, .62, .62, 1.1); stage(W, 14.1, .12, .62, 1.3); stage(0xd8452e, 15.4, .05, .05, 1.2);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + Math.PI / 4, fin = box(W, Math.sin(a) * 1.45, .9, Math.cos(a) * 1.45, .14, 1.8, 1); fin.rotation.y = a; box(K, Math.sin(a) * 1.25, 3.4, Math.cos(a) * 1.25, .5, 3, .05).rotation.y = a; }
  for (const [x, z] of [[0, 0], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) pipe(0x8a96a2, x, -.35, z, .25, .42, .7, 12);
  const fire = addGroup(THREE, object, 'Rocket flames', 0, -.7, 0), flames = [[0xffffff, .7, 2.6], [0xffd23a, 1.1, 4.4], [0xff7a2e, 1.5, 6]].map(([tint, r, len]) => { const one = mesh(new THREE.ConeGeometry(r, len, 14, 1, true).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false, fog: false }), 0, -len / 2, 0, 1, 1, 1, fire); one.name = 'Rocket flame'; return one; });
  let time = 0;
  const rocket = {
    object, fire: 0, update(dt) { time += dt; fire.visible = rocket.fire > .03; fire.scale.set(rocket.fire, rocket.fire * (1 + .12 * Math.sin(time * 29)), rocket.fire); flames.forEach((one, i) => { one.scale.y = 1 + .2 * Math.sin(time * (19 + 6 * i) + i); }); }, reset() { time = 0; rocket.fire = 0; rocket.update(0); },
  };
  rocket.reset();
  return rocket;
}

export function createCape(THREE, scene, kit, { keep = [] } = {}) {
  const { matte } = kit, world = addGroup(THREE, scene, 'Cape'), own = shapesOf(THREE, kit), all = own(world);
  const free = (x, z, r = 0) => keep.every(([px, pz, radius]) => Math.hypot(x - px, z - pz) > radius + r);
  scene.add(createPatternGround(THREE, { size: 200, segments: 150, jitter: .3, name: 'Cape ground', tint(x, z, h) {
    if (z < CAPE.shore && z > CAPE.island) return pickTone([0x3a9ad8, 0x4aa8e0, 0x2f8ac8], waves(x * .4, z * 1.2) * .6 + h * .4);
    if (z <= CAPE.island) return pickTone([0x86b85a, 0x92c062, 0x7aac52, 0xc8c8a0], h);
    if (z < CAPE.shore + 1.4) return pickTone([0xf4f8ff, 0xbfe8f8], h); // the surf
    return pickTone([0xf0d8a0, 0xe8cc90, 0xf4e0b0, 0xe0c488], waves(x, z) * .5 + h * .5);
  } }));
  // The pad: a concrete mound, the red tower with its arms and three lamps that count.
  const [px, pz] = CAPE.pad; all.box(0xc8c8cc, px - 1.5, .5, pz, 9, 1, 7); all.box(0x8a8e98, px - 1.5, 1.05, pz, 8, .12, 6);
  const tower = own(addGroup(THREE, world, 'Launch tower', px - 3.6, 1, pz)); for (const x of [-.7, .7]) for (const z of [-.7, .7]) tower.box(0xd8452e, x, 8, z, .16, 16, .16); for (let y = 1; y < 16; y += 1.5) { for (const s of [-1, 1]) { tower.box(0xd8452e, 0, y, s * .7, 1.5, .1, .1); tower.box(0xd8452e, s * .7, y, 0, .1, .1, 1.5); tower.box(0xe86a4a, 0, y + .75, s * .7, 2.05, .07, .07).rotation.z = .82 * (y % 3 < 1.5 ? 1 : -1); } } for (const y of [5, 10, 13.4]) tower.box(0xd8452e, 1.5, y, 0, 1.8, .18, .3); tower.pipe(0x8a96a2, 0, 16.8, 0, .06, .06, 1.6, 6);
  const lamps = [0, 1, 2].map(i => { const lamp = addGroup(THREE, world, 'Count lamp', px - 4.5, 7 + i * 2.2, pz + .9); own(lamp).ball(0xffd23a, 0, 0, 0, .55); return lamp; });
  // The big flat-roofed building where the rocket was put together, far off.
  const house = own(addGroup(THREE, world, 'Assembly building', -30, 0, -52)); house.box(0xd8dce4, 0, 8, 0, 13, 16, 8); house.box(0x46505c, 0, 6, 4.05, 3, 12, .1); for (const s of [-1, 1]) house.box(0xa8b4c4, s * 4.4, 8, 4.1, .2, 14, .1);
  // Palm trees, dune grass, umbrellas and towels.
  const palm = (x, z, lean, s = 1) => { const t = own(addGroup(THREE, world, 'Palm', x, 0, z, lean)); for (let i = 0; i < 6; i++) t.pipe(0xa87848, i * .09 * s, (i + .5) * .7 * s, 0, .15 * s - i * .012, .19 * s - i * .012, .74 * s, 7); const top = [.55 * s, 4.3 * s]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, leaf = t.ball(i % 2 ? 0x3f9a4a : 0x5fb85a, top[0] + Math.sin(a) * .95 * s, top[1] - .25, Math.cos(a) * .95 * s, 1.1 * s, .09, .28 * s); leaf.rotation.set(0, a + Math.PI / 2, -.35); } t.ball(0x8a5a30, top[0], top[1] - .2, .2, .17); t.ball(0x8a5a30, top[0] - .2, top[1] - .2, -.1, .17); };
  palm(-16, -8, .5); palm(-18.5, -3, 2.3, 1.15); palm(16.5, -9, -2.6); palm(19, -2, .9, .9); palm(-15, 12, -1); palm(15, 13, 2.4);
  for (const [x, z, a, b] of [[-11.5, 8, 0xd8452e, 0xffffff], [13.5, 9, 0x2f6ac4, 0xffd23a], [-4.6, -10.8, 0x3fa070, 0xffffff], [4.8, -11.4, 0xf0a030, 0xffffff]]) { all.pipe(0xf4f4f8, x, 1.1, z, .04, .04, 2.2, 6); for (let i = 0; i < 8; i++) kit.mesh(new THREE.ConeGeometry(1.2, .5, 2, 1, true, i * Math.PI / 4, Math.PI / 4), lambert(THREE, i % 2 ? b : a, { side: THREE.DoubleSide }), x, 2.3, z, 1, 1, 1, world); all.box(a, x + .7, .03, z + .5, 1.6, .03, .9); }
  const grass = createInstances(THREE, scene, 'Dune grass', new THREE.ConeGeometry(1, 1, 3), matte(0x7a9a4a), 260), shells = createInstances(THREE, scene, 'Shells', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xfff0e0, flatShading: true }), 140);
  for (let i = 0; i < 260; i++) { const x = -34 + 68 * chance(i + 2), z = CAPE.shore + 2.5 + 34 * chance(i + 40), ok = free(x, z) && Math.hypot(x, z) > 11.5; grass.put(i, [x, ok ? .2 : -3, z], [.07, .45, .07], [.3 * (chance(i) - .5), chance(i) * 6, .4 * (chance(i + 3) - .5)]); }
  for (let i = 0; i < 140; i++) { const a = chance(i + 20) * TAU, r = 3.4 + 12 * Math.sqrt(chance(i + 70)), x = Math.sin(a) * r, z = Math.cos(a) * r; shells.put(i, [x, free(x, z) && z > CAPE.shore + 2 ? .04 : -3, z], [.09, .05, .07], [0, a, 0]); }
  return { lamps };
}
