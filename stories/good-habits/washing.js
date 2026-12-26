import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { arc, createInstances, lerp, shapesOf } from './props.js';

// Things that move in the garden (scene 7): carrots, the water from the elephant's trunk, foam in
// the basin, a slice of melon and animals made of bubbles.

/** Two carrots; `show(i, u, from, to)`: in the soil at u = 0 (hidden), through the air, gone at 1. */
export function createCarrots(THREE, scene, kit) {
  const all = [1, 2].map(n => { const carrot = addGroup(THREE, scene, `Carrot ${n}`), { cone, ball } = shapesOf(THREE, kit)(carrot); cone(0xff8f2e, 0, -.05, 0, .15, .55, 10).rotation.x = Math.PI; for (let i = 0; i < 3; i++) ball(0x7a4a2c, .06 * (i - 1), .08 - i * .1, .1 - i * .025, .04, .03, .02); for (const [x, tilt] of [[-.07, .4], [0, 0], [.07, -.4]]) ball(0x5fb848, x, .36, 0, .045, .17, .045).rotation.z = tilt; return carrot; });
  return { show(i, u, from, to) { const carrot = all[i]; carrot.visible = u > .01 && u < .99; carrot.position.set(lerp(from[0], to[0], u), lerp(from[1], to[1], u) + arc(u, 2.2), lerp(from[2], to[2], u)); carrot.rotation.z = 5 * u; carrot.scale.setScalar(1.15); } };
}

/** A jet of drops from `from` in an arc to `to`; `show(amount, time)`. */
export function createJet(THREE, parent, from, to, count = 22) {
  const drops = createInstances(THREE, parent, 'Water jet', new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9ae4fc }), count); for (let i = 0; i < count; i++) drops.color(i, i % 3 ? 0xffffff : 0xc8f4ff);
  return { show(amount, time) { drops.mesh.visible = amount > .02; for (let i = 0; i < count; i++) { const u = (time * 1.9 + i / count) % 1, wide = .035 * Math.sin(i * 2.4); drops.put(i, [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + arc(u, .32) + wide, lerp(from[2], to[2], u) + wide], (.05 + .03 * (i % 3) / 2) * Math.max(.001, amount)); } } };
}

/** Foam that fills the basin; `show(amount, time)`. */
export function createFoam(THREE, scene, { x, z, width, depth, top }) {
  const count = 34, foam = createInstances(THREE, scene, 'Basin foam', new THREE.SphereGeometry(1, 9, 7), new THREE.MeshLambertMaterial({ color: 0xffffff }), count);
  return { show(amount, time) { foam.mesh.visible = amount > .02; for (let i = 0; i < count; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / count); foam.put(i, [x + Math.sin(a) * r * (width / 2 - .18), top + .02, z + Math.cos(a) * r * (depth / 2 - .15)], Math.max(.001, amount) * (.11 + .05 * (i % 4) / 3 + .008 * Math.sin(time * 3 + i))); } } };
}

/** A slice of melon that flies from the plate to Momo's mouth and gets smaller bite by bite. */
export function createMelon(THREE, scene, kit, from, to) {
  const slice = addGroup(THREE, scene, 'Melon slice'), half = (r, thick) => new THREE.CylinderGeometry(r, r, thick, 20, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2); const add = (tint, r, thick) => kit.mesh(half(r, thick), kit.matte(tint), 0, 0, 0, 1, 1, 1, slice); add(0x4fae4a, .34, .12); add(0xf4fae0, .305, .124); add(0xf0505a, .275, .13); for (let i = 0; i < 4; i++) shapesOf(THREE, kit)(slice).ball(0x33211c, -.15 + i * .1, -.09 - .06 * (i % 2), .066, .016, .026, .01);
  return { slice, show(fly, eaten) { const k = Math.ceil(eaten * 3 - .001) / 3, u = smooth(fly), size = smooth(fly * 6) * (1 - k); slice.visible = size > .02; slice.scale.setScalar(Math.max(.02, size)); slice.position.set(lerp(from[0], to[0], u), lerp(from[1], to[1], u) + arc(u, 1.1), lerp(from[2], to[2], u)); } };
}

/** A fish, a bunny and a little elephant, all blown from soap. */
export function createBubbleAnimals(THREE, scene) {
  const skin = [0xc8f0ff, 0xffd8ec, 0xe4dcff].map(color => new THREE.MeshPhongMaterial({ color, specular: 0xffffff, shininess: 90, transparent: true, opacity: .55, depthWrite: false })), ink = new THREE.MeshBasicMaterial({ color: 0x4a5a78 }), round = new THREE.SphereGeometry(1, 16, 12);
  const SHAPES = [[[0, 0, 0, .42, .3, .26], [-.5, .14, 0, .18, .13, .07], [-.5, -.14, 0, .18, .13, .07], [0, .32, 0, .16, .12, .05]], [[0, -.2, 0, .3, .32, .28], [0, .25, .05, .27, .25, .24], [-.12, .62, 0, .08, .25, .07], [.12, .62, 0, .08, .25, .07], [0, -.25, -.32, .1, .1, .1]], [[0, -.05, -.05, .36, .33, .32], [0, .22, .2, .26, .25, .22], [-.32, .25, .12, .2, .23, .06], [.32, .25, .12, .2, .23, .06], [0, .06, .45, .08, .15, .09], [0, -.1, .52, .07, .1, .08]]];
  const EYES = [[[.22, .08, .22], [.22, .08, -.22]], [[-.1, .3, .27], [.1, .3, .27]], [[-.1, .28, .4], [.1, .28, .4]]];
  const animals = SHAPES.map((parts, n) => { const animal = addGroup(THREE, scene, `Bubble animal ${n + 1}`), put = (material, [x, y, z, a, b, c]) => { const part = new THREE.Mesh(round, material); part.name = 'Bubble part'; part.position.set(x, y, z); part.scale.set(a, b, c); animal.add(part); }; for (const one of parts) put(skin[n], one); for (const [x, y, z] of EYES[n]) put(ink, [x, y, z, .035, .045, .03]); return animal; });
  return { animals, show(i, size, [x, y, z] = [0, 0, 0], time = 0) { const animal = animals[i]; animal.visible = size > .02; animal.position.set(x, y, z); animal.scale.setScalar(Math.max(.02, size)); animal.rotation.set(0, .35 * Math.sin(time * 1.3 + i), .14 * Math.sin(time * 1.9 + i)); } };
}
