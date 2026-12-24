import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The lights of the lantern party (scene 10): Aladdin's own lantern, hundreds in the sky, and three surprises.
const PAPER = [0xffd070, 0xff8a6a, 0xffb0c8, 0xffe8a0, 0x9ae0e8], paper = THREE => new THREE.CylinderGeometry(1, .72, 1.7, 10, 1).translate(0, .1, 0);

/** Aladdin's lantern, .9 high: `light(k)` makes it glow. The scene places `object`. */
export function createOwnLantern(THREE, scene, kit) {
  const object = addGroup(THREE, scene, 'Own lantern'), skin = lambert(THREE, 0xffc070, { emissive: 0xff8a20, emissiveIntensity: 0 }), gold = kit.matte(0xffc93c), shade = kit.mesh(paper(THREE), skin, 0, 0, 0, .3, .36, .3, object); shade.name = 'Lantern paper'; for (const [y, r] of [[-.27, .23], [.35, .31]]) kit.mesh(new THREE.TorusGeometry(r, .025, 6, 18).rotateX(Math.PI / 2), gold, 0, y, 0, 1, 1, 1, object); for (let i = 0; i < 5; i++) kit.mesh(new THREE.OctahedronGeometry(.07, 0), kit.matte(0xe0486e), Math.sin(i / 5 * TAU) * .28, .06, Math.cos(i / 5 * TAU) * .28, 1, 1, .5, object).rotation.y = i / 5 * TAU;
  return { object, light(k) { skin.emissiveIntensity = .95 * k; } };
}

/** Lanterns that go up from the city and the water, one after another with `rise` (0..1), and then keep floating. */
export function createSkyLanterns(THREE, scene) {
  const n = 190, all = createInstances(THREE, scene, 'Sky lanterns', paper(THREE), lambert(THREE, 0xffffff, { emissive: 0xff8a28, emissiveIntensity: .85, fog: false }), n), spots = Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = 13 + 34 * Math.sqrt(chance(i)); return [Math.sin(a) * r, 4.5 + r * .22 + 15 * chance(i + 40), Math.cos(a) * r, .3 + .2 * chance(i + 80)]; }); for (let i = 0; i < n; i++) all.color(i, PAPER[i % 5]);
  return { show(rise, time) { all.mesh.visible = rise > .002; if (!all.mesh.visible) return; spots.forEach(([x, y, z, s], i) => { const u = smooth(Math.max(0, Math.min(1, rise * 2 - chance(i + 9)))); all.put(i, [x + .8 * Math.sin(time * .22 + i), -1.5 + (y + 1.5) * u + .4 * Math.sin(time * .5 + i * 2), z + .8 * Math.cos(time * .2 + i)], Math.max(.0001, s * Math.min(1, u * 6)), [.06 * Math.sin(time + i), i, 0]); }); } };
}

/** A whale made of small lights that swims in the air over their heads: `show(amount, time)`. */
export function createLightWhale(THREE, scene) {
  const n = 170, lights = createInstances(THREE, scene, 'Light whale', new THREE.IcosahedronGeometry(.085, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), n), parts = Array.from({ length: n }, (_, i) => {
    if (i < 118) { const u = (i + .5) / 118, z = 1.35 - 2.6 * u, r = .62 * Math.sin(Math.PI * Math.min(1, (u + .1) * .92)) ** .7, a = i * 2.4; return [Math.sin(a) * r, Math.cos(a) * r * .82, z, Math.cos(a) < -.35 ? 0xfff4d0 : [0x7ac8ff, 0x9ab0ff, 0x7ae8f0][i % 3]]; }
    if (i < 142) { const m = i - 118, s = m % 2 ? 1 : -1, u = Math.floor(m / 2) / 11; return [s * (.1 + .75 * u), .1 + .1 * Math.sin(u * 3), -1.35 - .35 * Math.sin(u * 2.6), 0xffa8dc]; }
    if (i < 158) { const m = i - 142, s = m % 2 ? 1 : -1, u = Math.floor(m / 2) / 7; return [s * (.55 + .5 * u), -.3 - .1 * u, .45 - .35 * u, 0xffa8dc]; }
    if (i < 160) return [(i % 2 ? .5 : -.5), .1, .85, 0x2a2060]; const u = (i - 160) / 10; return [.3 * Math.sin(i * 2.4) * u, .55 + .6 * u, .5, 0xffffff]; }); parts.forEach((p, i) => lights.color(i, p[3]));
  return { show(amount, time) { lights.mesh.visible = amount > .004; if (!lights.mesh.visible) return; const k = smooth(amount), a = time * .85 - 1.2, cx = -.35, cz = -.2, r = 1.9, up = 3.95 + .3 * Math.sin(time * 1.3) - 2 * (1 - k), yaw = a + Math.PI / 2, c = Math.cos(yaw), s = Math.sin(yaw); parts.forEach(([x, y, z], i) => { const bend = .22 * Math.sin(time * 2.4 + z * 1.4) * (1 - z) * .5, px = x * k, py = (y + bend) * k, pz = z * k; lights.put(i, [cx + Math.sin(a) * r + px * c + pz * s, up + py, cz + Math.cos(a) * r - px * s + pz * c], Math.max(.0001, k * (i > 157 && i < 160 ? 1.5 : 1 + .25 * Math.sin(time * 4 + i)))); }); } };
}

/** Fireworks that draw a star, a heart and the lamp high over the bridge: `show([u, u, u])`, each 0..1. */
export function createFirePictures(THREE, scene, [x, y, z]) {
  const each = 84, pictures = [a => { const r = 1.15 + 1.35 * Math.abs(((a / TAU * 5) % 1) - .5) * 2; return [Math.sin(a) * r, Math.cos(a) * r]; }, a => [2.1 * Math.sin(a) ** 3, 1.75 * Math.cos(a) - .68 * Math.cos(2 * a) - .27 * Math.cos(3 * a) - .13 * Math.cos(4 * a)], (a, i) => (i % 3 === 0 ? [.62 * Math.sin(a * 3), 1.1 + .45 * Math.cos(a * 3)] : [2 * Math.sin(a) + (Math.sin(a) > .55 ? 1.1 * (Math.sin(a) - .55) : 0), .85 * Math.cos(a) - .3 + (Math.sin(a) > .55 ? 1.5 * (Math.sin(a) - .55) : 0)])], colors = [[0xffe04a, 0xfff4c0], [0xff5a8a, 0xffb0d0], [0xffb03c, 0x9af0e0]], sparks = createInstances(THREE, scene, 'Fire pictures', new THREE.OctahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), each * 3); for (let i = 0; i < each * 3; i++) sparks.color(i, colors[Math.floor(i / each)][i % 2]);
  return { show(list, time) { sparks.mesh.visible = list.some(u => u > 0 && u < 1); if (!sparks.mesh.visible) return; for (let i = 0; i < each * 3; i++) { const n = Math.floor(i / each), m = i % each, u = list[n], [px, py] = pictures[n](m / each * TAU, m), up = smooth(Math.min(1, u * 5)), out = smooth((u - .2) / .16), fade = smooth((u - .68) / .32); sparks.put(i, [x + (n - 1) * 1.1 * up + px * out + .05 * Math.sin(m) * (1 - out), y - 7 * (1 - up) + py * out - 1.6 * fade * fade, z], u <= 0 || u >= 1 ? .0001 : Math.max(.0001, (u < .2 ? .7 : 1.25 + .4 * Math.sin(time * 9 + m)) * (1 - fade)), [0, time * 3 + m, 0]); } } };
}

/** Two ribbons of light that wind round him: `show(amount, time)`. */
export function createLightRibbons(THREE, scene) {
  const n = 160, beads = createInstances(THREE, scene, 'Light ribbons', new THREE.BoxGeometry(.13, .2, .035), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); for (let i = 0; i < n; i++) beads.color(i, i % 2 ? [0xffe07a, 0xffb04a][Math.floor(i / 8) % 2] : [0xff8ac8, 0xc89aff][Math.floor(i / 8) % 2]);
  return { show(amount, time) { beads.mesh.visible = amount > .004; if (!beads.mesh.visible) return; const k = smooth(amount); for (let i = 0; i < n; i++) { const m = i % 2, u = Math.floor(i / 2) / (n / 2), on = Math.max(0, Math.min(1, (amount * 1.3 - u) * 8)), a = u * TAU * 2 + m * Math.PI + time * 2.1, r = .95 + .14 * Math.sin(u * 9 - time * 3); beads.put(i, [Math.sin(a) * r * (.5 + .5 * k), .15 + 2.75 * u + .08 * Math.sin(a * 2), Math.cos(a) * r * (.5 + .5 * k)], Math.max(.0001, on), [0, a + Math.PI / 2, .3]); } } };
}
