import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createLamp } from './lamp.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// What happens in front of the stone door (scene 2): the magician's sparks, his thought of
// the lamp, and the three surprises when Aladdin is tapped.

/** Sparks that wind from the magician's hands to the door: `show(amount, time, from, to)`. */
export function createSpell(THREE, scene) {
  const many = 90, sparks = createInstances(THREE, scene, 'Magic sparks', new THREE.OctahedronGeometry(.085, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), many); for (let i = 0; i < many; i++) sparks.color(i, [0xb48aff, 0xffe07a, 0x7af0c8][i % 3]);
  return { show(amount, time, from, to) {
    sparks.mesh.visible = amount > .004; if (!sparks.mesh.visible) return;
    for (let i = 0; i < many; i++) { const u = (time * .55 + i / many) % 1, a = u * TAU * 3 + i % 3 * TAU / 3 + time * 2, r = .16 + 1.15 * Math.sin(Math.PI * u * .85); sparks.put(i, [from[0] + (to[0] - from[0]) * u + Math.cos(a) * r, from[1] + (to[1] - from[1]) * u + Math.sin(a) * r, from[2] + (to[2] - from[2]) * u], Math.max(.0001, amount * Math.min(1, 6 * u * (1 - u))), [a, a, 0]); }
  } };
}

/** A white thought with the old lamp in it, next to (x, y, z) and facing the camera: `show(amount, time)`. */
export function createThought(THREE, scene, kit, [x, y, z]) {
  const thought = addGroup(THREE, scene, 'Thought of the lamp', x, y, z, .1), cloud = addGroup(THREE, thought, 'Thought cloud', .95, .5, 0), white = lambert(THREE, 0xffffff, { emissive: 0x60646c });
  for (const [px, py, r] of [[0, 0, .62], [-.55, -.05, .42], [.56, -.04, .44], [-.3, .32, .42], [.3, .34, .42], [-.28, -.32, .38], [.32, -.3, .38]]) kit.mesh(new THREE.SphereGeometry(r, 14, 10), white, px, py, -.1, 1, 1, .35, cloud);
  const lamp = createLamp(THREE, cloud, kit, { name: 'Dreamed lamp' }), dots = [[.02, -.35, .08], [.22, -.13, .13]].map(([px, py, r], i) => { const dot = addGroup(THREE, thought, `Thought dot ${i}`, px, py, 0); kit.mesh(kit.round, white, 0, 0, 0, r, r, r * .5, dot); return dot; });
  lamp.position.set(-.1, -.28, .22);
  return { show(amount, time) { if (time !== undefined) lamp.rotation.set(0, .3 * Math.sin(time * 1.5), .1 * Math.sin(time * 2)); thought.visible = amount > .004; if (!thought.visible) return; dots.forEach((dot, i) => dot.scale.setScalar(Math.max(.001, smooth(amount * 3 - i * .7)))); cloud.scale.setScalar(Math.max(.001, smooth(amount * 1.7 - .7))); } };
}

/** His echo: rings that fly from his mouth into the door and come back bigger. `show(out, back)`, both 0..1. */
export function createEcho(THREE, scene) {
  const many = 4, rings = createInstances(THREE, scene, 'Echo rings', new THREE.TorusGeometry(1, .07, 7, 30), new THREE.MeshBasicMaterial({ color: 0xffffff }), many * 2); for (let i = 0; i < many * 2; i++) rings.color(i, [0xffe07a, 0xff9ab8, 0x8ae0f0, 0xb8f08a][i % 4]);
  return { show(out, back, mouth, far) {
    const live = (out > 0 && out < 1) || (back > 0 && back < 1); rings.mesh.visible = live; if (!live) return;
    for (let n = 0; n < 2; n++) for (let i = 0; i < many; i++) { const u = Math.max(0, Math.min(1, (n ? back : out) * 1.5 - i * .15)), k = n ? 1 - u : u, size = (n ? .32 + 1.15 * Math.sin(Math.PI * Math.min(1, u * .8)) : .12 + .55 * u) * Math.min(1, 9 * u * (1 - u)); rings.put(n * many + i, mouth.map((v, m) => v + (far[m] - v) * k), Math.max(.0001, size)); }
  } };
}

/** A palace of sand, .9 high, that grows out of the ground at (x, z): `show(rise, whirl, time)`. */
export function createSandPalace(THREE, scene, kit, [x, z]) {
  const palace = addGroup(THREE, scene, 'Sand palace', x, 0, z), body = addGroup(THREE, palace, 'Sand palace walls'), { mesh, box, matte } = kit, sand = matte(0xf6cc88), light = matte(0xffe4b0), deep = matte(0xd89858), dome = new THREE.SphereGeometry(1, 14, 8);
  const tower = (tx, tz, r, h) => { mesh(new THREE.CylinderGeometry(r, r * 1.15, h, 10), sand, tx, h / 2, tz, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(r * 1.25, r * 1.25, .04, 10), light, tx, h, tz, 1, 1, 1, body); mesh(dome, light, tx, h + r * .5, tz, r, r * 1.2, r, body); mesh(new THREE.ConeGeometry(r * .18, r * 1.1, 6), deep, tx, h + r * 2, tz, 1, 1, 1, body); };
  mesh(new THREE.CylinderGeometry(.82, .95, .1, 20), deep, 0, .05, 0, 1, 1, 1, body); mesh(box, sand, 0, .28, 0, .9, .4, .7, body); mesh(box, light, 0, .49, 0, .96, .05, .76, body); mesh(box, deep, 0, .22, .36, .18, .26, .03, body); for (const s of [-1, 1]) { mesh(box, deep, s * .28, .32, .36, .09, .14, .03, body); tower(s * .5, .38, .11, .56); tower(s * .5, -.38, .11, .7); } tower(0, 0, .25, .72);
  const many = 90, grains = createInstances(THREE, palace, 'Palace grains', new THREE.IcosahedronGeometry(.045, 0), matte(0xffffff), many); for (let i = 0; i < many; i++) grains.color(i, [0xffe4b0, 0xf6cc88, 0xffd23a][i % 3]);
  return { show(rise, whirl, time) {
    body.visible = rise > .01; grains.mesh.visible = whirl > .004; const k = smooth(rise); body.scale.set(.75 + .25 * k, Math.max(.01, k), .75 + .25 * k);
    if (grains.mesh.visible) for (let i = 0; i < many; i++) { const u = (chance(i) + time * .3) % 1, a = i * 2.4 + time * 2.6, r = 1.05 - .35 * u; grains.put(i, [Math.sin(a) * r, .05 + 1.35 * u, Math.cos(a) * r], Math.max(.0001, whirl * Math.sin(Math.PI * u) * 1.3), [i, a, 0]); }
  } };
}

/** Eight golden beetles: `show(out, up, time)`. They creep out of the sand into a ring round (0, 0), then fly up and circle over his head. */
export function createBeetles(THREE, scene) {
  const n = 8, shine = color => lambert(THREE, color, { emissive: new THREE.Color(color).multiplyScalar(.3) }), ball = new THREE.IcosahedronGeometry(1, 1), bodies = createInstances(THREE, scene, 'Golden beetles', ball, shine(0x2aa89a), n), heads = createInstances(THREE, scene, 'Beetle heads', ball, shine(0xffc93c), n), shells = createInstances(THREE, scene, 'Beetle wings', new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2).translate(0, 0, -.6), shine(0xffb92c), n * 2), legs = createInstances(THREE, scene, 'Beetle legs', new THREE.BoxGeometry(.34, .02, .025), lambert(THREE, 0x5a3420), n * 3), eyes = createInstances(THREE, scene, 'Beetle eyes', ball, lambert(THREE, 0x201418), n * 2), all = [bodies, heads, shells, legs, eyes];
  return { show(out, up, time) {
    for (const one of all) one.mesh.visible = out > .004; if (out <= .004) return;
    const high = smooth(up), size = Math.min(1, out * 2.2);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + time * .75, r = 1.75 - .72 * high, y = -.16 * (1 - smooth(out * 1.6)) + .1 + high * (2.55 + .13 * Math.sin(time * 2.6 + i * 1.6)), x = Math.sin(a) * r, z = Math.cos(a) * r, yaw = a + Math.PI / 2, at = (px, py, pz) => [x + (px * Math.cos(yaw) + pz * Math.sin(yaw)) * size, y + py * size, z + (-px * Math.sin(yaw) + pz * Math.cos(yaw)) * size];
      bodies.put(i, [x, y, z], [.13 * size, .08 * size, .19 * size], [0, yaw, 0]); heads.put(i, at(0, .02, .2), .075 * size, [0, yaw, 0]);
      for (const m of [0, 1]) { const s = m * 2 - 1; eyes.put(i * 2 + m, at(s * .045, .05, .255), .022 * size); shells.put(i * 2 + m, at(s * .055, .025, .08), [.085 * size, .1 * size, .17 * size], [.15 + .5 * high + .3 * high * Math.sin(time * 14 + i), yaw - s * .75 * high, 0]); }
      for (let m = 0; m < 3; m++) legs.put(i * 3 + m, at(0, -.05, (m - 1) * .11), size, [0, yaw + .25 * (1 - high) * Math.sin(time * 11 + m * 2 + i), 0]);
    }
  } };
}
