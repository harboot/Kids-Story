import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, chance, createInstances, lambert } from './props.js';

// What Aladdin does while he looks for the lamp (scene 8), and the sleepy Z's over his head.

/** Golden Z's that float up from [x, y, z]: `show(amount, time)`. */
export function createSnore(THREE, scene, [x, y, z]) {
  const s = new THREE.Shape(); [[-.5, .5], [.5, .5], [.5, .28], [-.12, -.28], [.5, -.28], [.5, -.5], [-.5, -.5], [-.5, -.28], [.12, .28], [-.5, .28]].forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a, b)); const n = 4, letters = createInstances(THREE, scene, 'Sleepy letters', new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: 0xffe48a }), n);
  return { show(amount, time) { letters.mesh.visible = amount > .004; if (!letters.mesh.visible) return; for (let i = 0; i < n; i++) { const u = (time * .3 + i / n) % 1; letters.put(i, [x + .75 * u + .1 * Math.sin(time * 2 + i), y + 1.25 * u, z], Math.max(.0001, amount * (.14 + .24 * u) * Math.min(1, 7 * u, 4 * (1 - u))), [0, 0, .25 * Math.sin(time * 1.5 + i)]); } } };
}

/** Glowing footprints along `path` (a path mover): `show(from, to, time)`, both 0..1 along the way. */
export function createFootprints(THREE, scene, path) {
  const s = new THREE.Shape(); s.absellipse(0, .06, .1, .15, 0, TAU); const heel = new THREE.Shape(); heel.absellipse(0, -.17, .07, .075, 0, TAU); const n = 26, prints = createInstances(THREE, scene, 'Footprints', new THREE.ExtrudeGeometry([s, heel], { depth: .02, bevelEnabled: false, curveSegments: 8 }).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), n), places = Array.from({ length: n }, (_, i) => { const { position: [x, , z], yaw } = path.progress((i + .5) / n), side = i % 2 ? .17 : -.17; return [x + Math.cos(yaw) * side, z - Math.sin(yaw) * side, yaw]; }); for (let i = 0; i < n; i++) prints.color(i, i % 2 ? 0xffe07a : 0xd8a0ff);
  return { show(from, to, time) { prints.mesh.visible = to > from + .002; if (!prints.mesh.visible) return; places.forEach(([x, z, yaw], i) => { const u = (i + .5) / n, on = Math.max(0, Math.min(1, (to - u) * 12 + .3)) * Math.max(0, Math.min(1, (u - from) * 12 + .3)); prints.put(i, [x, .06 + .14 * on * Math.max(0, Math.sin(time * 5 - i * .6)), z], Math.max(.0001, on * 1.6), [0, yaw + Math.PI, 0]); }); } };
}

/** Eleven cushions that lie on the divan at (0, `z`) and storm round him: `show(amount, time)`; and a rain of feathers, `feathers(u)`. */
export function createCushions(THREE, scene, { z, seat }) {
  const n = 11, cushions = createInstances(THREE, scene, 'Cushions', new THREE.SphereGeometry(1, 10, 7).scale(.3, .3, .13), lambert(THREE, 0xffffff), n), rest = Array.from({ length: n }, (_, i) => (i < 5 ? [(i - 2) * .55, seat + .32, z - .29 + .02 * (i % 2)] : [[-1.02, seat + .27, z - .04], [1.02, seat + .27, z - .04], [-.95, seat + .2, z + .2], [.95, seat + .2, z + .2], [-.6, seat + .24, z + .02], [.6, seat + .24, z + .02]][i - 5])); for (let i = 0; i < n; i++) cushions.color(i, [0xffc040, 0x4ab8e0, 0xff7aa8, 0x8ad070, 0xa070e8][i % 5]);
  const many = 60, down = createInstances(THREE, scene, 'Feathers', new THREE.SphereGeometry(1, 6, 4).scale(.05, .012, .14), lambert(THREE, 0xffffff, { emissive: 0x606080 }), many);
  return { show(amount, time) { rest.forEach(([x, y, d], i) => { const u = smooth(Math.max(0, Math.min(1, amount * 1.7 - .7 * i / n))), a = i / n * TAU + time * 1.5, high = i % 3, r = 1.45 + .18 * high; cushions.put(i, [x + (Math.sin(a) * r - x) * u, y + (.75 + .75 * high + .2 * Math.sin(time * 3 + i) - y) * u + arc(u, .9), d + (Math.cos(a) * r - d) * u], 1 + .12 * u, [-.25 * (1 - u), a * u, .5 * u * Math.sin(time * 2 + i)]); }); },
    feathers(u) { down.mesh.visible = u > 0 && u < 1; if (!down.mesh.visible) return; for (let i = 0; i < many; i++) { const v = Math.max(0, Math.min(1, u * 1.4 - .4 * chance(i))), a = i * 2.4, r = 2.2 * Math.sqrt(chance(i + 8)), sway = .3 * Math.sin(v * 9 + i); down.put(i, [Math.sin(a) * r + sway, 4.2 - 4.05 * v, Math.cos(a) * r + .2 * Math.cos(v * 7 + i)], Math.max(.0001, 1.3 * Math.min(1, 9 * v, 9 * (1 - v))), [.4 * Math.sin(v * 9 + i), a + v * 4, .5 * Math.sin(v * 8 + i)]); } } };
}

/** A big moon of light behind him with shadow pictures: a rabbit, a bird and the lamp. `show(light, pictures)`; pictures = [0..1, 0..1, 0..1]. */
export function createShadowPlay(THREE, scene, [x, y, z]) {
  const object = addGroup(THREE, scene, 'Shadow play', x, y, z), light = (r, color, back) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); m.position.z = back; object.add(m); }; light(2.05, 0xffc860, 0); light(1.9, 0xfff4c8, .03); const dark = new THREE.MeshBasicMaterial({ color: 0x3a2a70, side: THREE.DoubleSide }), round = new THREE.CircleGeometry(1, 22), three = new THREE.CircleGeometry(1, 3);
  const picture = (name, bits) => { const group = addGroup(THREE, object, name, 0, 0, .06); bits.forEach(([a, b, w, h, turn = 0, shape = round], i) => { const m = new THREE.Mesh(shape, dark); m.position.set(a, b, i * .004); m.scale.set(w, h, 1); m.rotation.z = turn; group.add(m); }); return group; };
  const list = [picture('Shadow rabbit', [[0, -.45, .62, .55], [.5, .15, .36, .32], [.4, .72, .12, .42, .15], [.68, .7, .12, .42, -.2], [-.62, -.4, .18, .18], [.35, -.92, .34, .12]]), picture('Shadow bird', [[0, 0, .62, .26, .15], [.62, .2, .22, .2], [.92, .2, .16, .09, 0, three], [-.7, -.15, .36, .16, .3]]), picture('Shadow lamp', [[0, -.15, .7, .36], [0, .22, .28, .18], [0, .46, .09, .11], [0, -.6, .4, .1], [.85, .12, .42, .11, .6], [-.78, -.05, .3, .28]])];
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, list[1], 'Shadow wing', -.05, .1, .02), m = new THREE.Mesh(round, dark); m.scale.set(.24, .62, 1); m.position.y = .5; m.position.z = s * .004; wing.add(m); return { wing, s }; });
  return { show(on, pictures, time) { object.visible = on > .004; if (object.visible) object.scale.setScalar(Math.max(.001, smooth(on))); list.forEach((one, i) => { const k = smooth(pictures[i]); one.visible = k > .004; one.scale.setScalar(Math.max(.001, k)); one.position.y = (i === 0 ? .25 * Math.abs(Math.sin(time * 3)) : .1 * Math.sin(time * 2)) * k; one.rotation.z = .06 * Math.sin(time * 2.2 + i); }); for (const { wing, s } of wings) wing.rotation.z = s * .35 + .5 * Math.sin(time * 5) * s; } };
}
