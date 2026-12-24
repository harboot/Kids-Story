import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, chance, createInstances, lambert } from './props.js';

// The surprises of scene 9, and the blanket the genie tucks round the magician.

/** Soap bubbles from the magician's snoring, and one that is big enough for Aladdin: `show(small, big, time, from, y)`. */
export function createBubbleRide(THREE, scene) {
  const n = 22, small = createInstances(THREE, scene, 'Snore bubbles', new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x4a6a90, transparent: true, opacity: .55, depthWrite: false }), n); for (let i = 0; i < n; i++) small.color(i, [0xb0f0ff, 0xffc0e8, 0xd8c8ff][i % 3]);
  const big = addGroup(THREE, scene, 'Big bubble'), skin = new THREE.Mesh(new THREE.SphereGeometry(1.42, 28, 20), new THREE.MeshLambertMaterial({ color: 0xb8ecff, emissive: 0x305a80, transparent: true, opacity: .22, depthWrite: false })); skin.name = 'Bubble skin'; big.add(skin); for (const [a, b, r, w] of [[-.7, .75, .2, .32], [.85, -.5, .09, .16]]) { const shine = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75, depthWrite: false })); shine.name = 'Bubble shine'; shine.scale.set(r, w, .05); shine.position.set(a, b, Math.sqrt(1.36 ** 2 - a * a - b * b)); big.add(shine); }
  return { show(amount, grown, time, [x, y, z], high) {
    small.mesh.visible = amount > .004; if (small.mesh.visible) for (let i = 0; i < n; i++) { const u = (time * .16 + i / n) % 1, s = .07 + .13 * chance(i); small.put(i, [x - 2.6 * u * chance(i + 3) + .25 * Math.sin(time * 1.5 + i), y + 2.6 * u, z + 1.4 * u * (chance(i + 7) - .3)], Math.max(.0001, amount * s * Math.min(1, 7 * u, 8 * (1 - u)))); }
    big.visible = grown > .004; if (big.visible) { const k = smooth(grown); big.position.set(0, high + 1.22, 0); big.scale.set(k * (1 + .03 * Math.sin(time * 3)), k * (1 - .03 * Math.sin(time * 3)), k); }
  } };
}

/** Nine spell books that flap like birds round him: `show(amount, time)`. */
export function createBookFlock(THREE, scene) {
  const n = 9, part = (name, geometry, material) => createInstances(THREE, scene, name, geometry, material, n * 2), covers = part('Flying books', new THREE.BoxGeometry(.4, .035, .56).translate(.2, 0, 0), lambert(THREE, 0xffffff, { emissive: 0x201020 })), pages = part('Flying pages', new THREE.BoxGeometry(.35, .05, .5).translate(.19, .035, 0), lambert(THREE, 0xfff4dc, { emissive: 0x504838 })), dust = createInstances(THREE, scene, 'Book dust', new THREE.OctahedronGeometry(.06, 0), new THREE.MeshBasicMaterial({ color: 0xffe07a }), 40); for (let i = 0; i < n * 2; i++) covers.color(i, [0xe0486e, 0x2aa8a8, 0xffb03c, 0x8a5ad8, 0x4a90e0][Math.floor(i / 2) % 5]);
  return { show(amount, time) { for (const one of [covers, pages, dust]) one.mesh.visible = amount > .004; if (!covers.mesh.visible) return; const k = smooth(amount);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + time * 1.1, r = 1.75 + .3 * Math.sin(time + i * 2) + 5 * (1 - k), y = 1.1 + .75 * (i % 3) + .22 * Math.sin(time * 2.2 + i) + 2 * (1 - k), flap = .25 + .6 * Math.sin(time * 7 + i); for (const m of [0, 1]) for (const one of [covers, pages]) one.put(i * 2 + m, [Math.sin(a) * r, y, Math.cos(a) * r], [Math.max(.0001, Math.min(1, k * 3)), 1, 1], [0, a + (m ? Math.PI : 0), flap]); }
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + time * .8, u = (time * .3 + chance(i)) % 1; dust.put(i, [Math.sin(a) * 1.8, .3 + 2.8 * u, Math.cos(a) * 1.8], Math.max(.0001, k * Math.min(1, 6 * u, 5 * (1 - u)))); } } };
}

/** The magician's hat, as big as a bucket, upside down over Aladdin's hands: `show(size, rabbit, fountain, time)`. */
export function createHatTrick(THREE, scene, kit) {
  const object = addGroup(THREE, scene, 'Magic hat', 0, 2.75, .1), { mesh, matte } = kit, cloth = lambert(THREE, 0x5a3a9a, { side: THREE.DoubleSide }); mesh(new THREE.CylinderGeometry(.56, .14, .85, 18, 1, true), cloth, 0, .42, 0, 1, 1, 1, object); mesh(new THREE.RingGeometry(.54, .92, 24).rotateX(-Math.PI / 2), cloth, 0, .85, 0, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(.57, .5, .14, 18, 1, true), lambert(THREE, 0xffc93c, { side: THREE.DoubleSide }), 0, .74, 0, 1.02, 1, 1.02, object); mesh(kit.round, matte(0xffc93c), 0, -.02, 0, .15, .1, .15, object); for (let i = 0; i < 7; i++) mesh(kit.round, matte(0xffe07a), Math.sin(i * 2.4) * (.24 + .04 * i), .2 + .07 * i, Math.cos(i * 2.4) * (.24 + .04 * i), .05, .05, .05, object);
  const rabbit = addGroup(THREE, object, 'Hat rabbit'), dot = (tint, x, y, z, a, b = a, c = a) => mesh(kit.round, matte(tint), x, y, z, a, b, c, rabbit); dot(0xffffff, 0, 0, 0, .27, .25, .24); dot(0xffffff, 0, -.32, 0, .24, .26, .22); for (const s of [-1, 1]) { dot(0xffffff, s * .11, .42, 0, .075, .27, .05); dot(0xffb8c8, s * .11, .42, .035, .045, .2, .025); dot(0x201418, s * .1, .05, .215, .035, .045, .02); dot(0xffc8d0, s * .16, -.05, .18, .06, .04, .03); dot(0xffffff, s * .24, -.24, .16, .09, .08, .09); } dot(0xff8aa8, 0, -.02, .245, .035, .025, .02);
  const n = 60, stars = createInstances(THREE, scene, 'Hat stars', new THREE.OctahedronGeometry(.1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); for (let i = 0; i < n; i++) stars.color(i, [0xffe04a, 0xff8ac8, 0x7ae8ff, 0xc8a0ff][i % 4]);
  return { show(size, up, fountain, time) {
    object.visible = size > .004; if (object.visible) { object.scale.setScalar(size); object.rotation.set(0, .3 * Math.sin(time * 1.1), .05 * Math.sin(time * 2.3)); rabbit.position.y = .3 + .9 * up; rabbit.rotation.z = .12 * Math.sin(time * 3) * up; }
    stars.mesh.visible = fountain > .004; if (!stars.mesh.visible) return; for (let i = 0; i < n; i++) { const u = (time * .55 + i / n) % 1, a = i * 2.4, r = 2 * u * (.5 + .5 * chance(i)); stars.put(i, [Math.sin(a) * r, 3.6 + arc(Math.min(.999, u * .8 + .001), 1.5) - 1.9 * u * u, .1 + Math.cos(a) * r], Math.max(.0001, fountain * Math.min(1, 8 * u, 4 * (1 - u))), [i, time * 3, 0]); }
  } };
}

/** A patchwork blanket on his knees and a small toy lamb: `show(k)`; `place(y)` lifts it. In the space of the chair. */
export function createBlanket(THREE, scene, kit, { x, z, yaw }) {
  const object = addGroup(THREE, scene, 'Blanket', x, 0, z, yaw), cloth = addGroup(THREE, object, 'Patches', 0, .82, .2), { mesh, matte } = kit, tints = [0xff8ab0, 0xffd070, 0x8ad8e8, 0xb8e08a, 0xc8a0f0]; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const v = j * .2, drop = j > 2 ? (j - 2) * .2 : 0; const patch = mesh(kit.box, matte(tints[(i * 2 + j) % 5]), (i - 2) * .2, -drop + (j > 2 ? .1 : 0), Math.min(v, .46) - .1 + (j > 2 ? .02 : 0), .2, j > 2 ? .2 : .06, j > 2 ? .06 : .2, cloth); patch.position.y += .012 * (i % 2); }
  const lamb = addGroup(THREE, object, 'Toy lamb', .3, .98, .22), dot = (tint, a, b, c, r, s = r, t = r) => mesh(kit.round, matte(tint), a, b, c, r, s, t, lamb); dot(0xfffaf0, 0, 0, 0, .15, .13, .13); dot(0xfffaf0, 0, .18, .04, .11, .1, .1); dot(0x6a5060, 0, .16, .12, .065, .07, .05); for (const s of [-1, 1]) dot(0x6a5060, s * .12, .2, .05, .05, .025, .03);
  return { place(y) { object.position.y = y; }, show(k) { object.visible = k > .004; if (!object.visible) return; const s = smooth(k); cloth.position.y = .82 + .9 * (1 - s); cloth.scale.set(Math.max(.001, Math.min(1, s * 1.8)), 1, Math.max(.001, Math.min(1, s * 1.4))); lamb.position.y = .98 + 1.6 * (1 - s); lamb.scale.setScalar(Math.max(.001, s)); } };
}
