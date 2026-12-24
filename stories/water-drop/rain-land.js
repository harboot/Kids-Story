import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, lerp } from './props.js';

// The mountain meadow of scene 5 and the rain that falls on it.
export const PUDDLE = Object.freeze({ radius: 4.5, height: .02 });
const REACH = 92, clamp = v => Math.max(0, Math.min(1, v)), pick = (list, n) => list[Math.floor(chance(n) * list.length)];
/** Height of the meadow: flat where the story plays, then hills up to the mountains. */
export const meadowAt = (x, z) => { const r = Math.hypot(x, z), k = smooth((r - 17) / 46); return k * (8 + 2.2 * Math.sin(x * .11) + 1.8 * Math.cos(z * .13 + 1)); };

/** Meadow, puddle, flowers, firs and mountains, all in one group that can sink out of sight. */
export function createMeadow(THREE, scene) {
  const world = addGroup(THREE, scene, 'Mountain meadow'), white = lambert(THREE, 0xffffff);
  const land = new THREE.RingGeometry(.01, REACH, 56, 32).rotateX(-Math.PI / 2), at = land.attributes.position;
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i), k = (Math.hypot(x, z) / REACH) ** .9; at.setXYZ(i, x * k, meadowAt(x * k, z * k), z * k); }
  const flat = land.toNonIndexed(), p = flat.attributes.position, colors = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) { const r = Math.hypot(p.getX(i), p.getZ(i)); c.set(pick(r < 5.6 ? [0x9a8458, 0xa89060] : r > 40 ? [0x5c9c60, 0x528f58, 0x68a868] : [0x74bc54, 0x82c85e, 0x6ab04e, 0x92d068], i)); for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b); }
  flat.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); flat.computeVertexNormals();
  const ground = new THREE.Mesh(flat, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); ground.name = 'Meadow'; world.add(ground);
  const edge = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = PUDDLE.radius + .22 * Math.sin(a * 3) + .14 * Math.sin(a * 5 + 1); edge[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const water = new THREE.Mesh(new THREE.ShapeGeometry(edge).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x62b4dc, specular: 0xd8f0ff, shininess: 90 })); water.name = 'Puddle'; water.position.y = PUDDLE.height; world.add(water);
  const round = (i, from, to, seed) => { const a = i * 2.39996 + seed, r = lerp(from, to, Math.sqrt(chance(i + seed * 31))), x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, meadowAt(x, z), z]; };
  const tufts = createInstances(THREE, world, 'Grass', new THREE.ConeGeometry(.1, .55, 4).translate(0, .25, 0), white, 260); for (let i = 0; i < 260; i++) { tufts.put(i, round(i, 5.4, 30, 1), .7 + .8 * chance(i), [.2 * chance(i + 3), i, .25]); tufts.color(i, pick([0x5aa844, 0x7cc858, 0x4c9840], i)); }
  const heads = createInstances(THREE, world, 'Flowers', new THREE.IcosahedronGeometry(.15, 0).scale(1, .6, 1).translate(0, .42, 0), white, 150), stems = createInstances(THREE, world, 'Flower stems', new THREE.CylinderGeometry(.02, .025, .42, 4).translate(0, .21, 0), lambert(THREE, 0x4c9840), 150);
  for (let i = 0; i < 150; i++) { const spot = round(i, 5.3, 26, 2), s = .8 + .6 * chance(i + 9); heads.put(i, spot, s); stems.put(i, spot, s); heads.color(i, pick([0xffffff, 0xffd84a, 0xff8fb8, 0xb48cf0, 0xff7a5c], i + 5)); }
  const stones = createInstances(THREE, world, 'Stones', new THREE.DodecahedronGeometry(.5, 0), white, 34); for (let i = 0; i < 34; i++) { stones.put(i, round(i, 5.6, 32, 3), [.5 + chance(i), .35 + .5 * chance(i + 2), .6 + .6 * chance(i + 4)], [0, i, 0]); stones.color(i, pick([0x9aa2ac, 0xb0b4b8, 0x868e9a], i)); }
  const trunks = createInstances(THREE, world, 'Fir trunks', new THREE.CylinderGeometry(.22, .3, 1.4, 6).translate(0, .7, 0), lambert(THREE, 0x7c5a3c), 90), firs = createInstances(THREE, world, 'Firs', new THREE.ConeGeometry(1.4, 2.6, 7), white, 180);
  for (let i = 0; i < 90; i++) { const [x, y, z] = round(i, 23, 56, 4), s = 1 + .9 * chance(i + 6); trunks.put(i, [x, y - .1, z], s); for (const k of [0, 1]) { firs.put(i * 2 + k, [x, y + (2.1 + 1.4 * k) * s, z], s * (1 - .3 * k), [0, i, 0]); firs.color(i * 2 + k, pick([0x2f7a50, 0x3a8a58, 0x286c48], i)); } }
  const peaks = createInstances(THREE, world, 'Peaks', new THREE.ConeGeometry(1, 1, 7), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x141c2c, flatShading: true }), 16), caps = createInstances(THREE, world, 'Snow caps', new THREE.ConeGeometry(.36, .345, 7), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x505868, flatShading: true }), 16);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, back = Math.cos(a) > .8, r = back ? 84 : 72 + 6 * chance(i), high = back ? 15 : 24 + 10 * chance(i + 20), wide = 15 + 4 * chance(i + 40), x = Math.sin(a) * r, z = Math.cos(a) * r; peaks.put(i, [x, high / 2 + 1, z], [wide, high, wide], [0, i * 1.3, 0]); peaks.color(i, pick([0x7488a8, 0x8094b4, 0x6a80a4], i)); caps.put(i, [x, high + 1 - high * .1725 + .2, z], [wide, high, wide], [0, i * 1.3, 0]); }
  return world;
}

/** Falling rain. `amount` 0..1; `pace` 1 falls past us, 0 falls together with us; `wet` 0..1 makes rings on the puddle. */
export function createRain(THREE, scene, world) {
  const many = 280, rings = 44, streaks = createInstances(THREE, scene, 'Rain', new THREE.CylinderGeometry(.014, .02, .55, 4), new THREE.MeshBasicMaterial({ color: 0xd4ecfa, transparent: true, opacity: .75 }), many);
  const ripples = createInstances(THREE, world, 'Rain rings', new THREE.RingGeometry(.8, 1, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: .7, depthWrite: false }), rings);
  const crown = createInstances(THREE, world, 'Big ring', new THREE.RingGeometry(.9, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false }), 3);
  let time = 0, fallen = 0;
  const rain = { amount: 0, pace: 1, wet: 0, burst: 0, // burst 0..1: three big rings run out from the middle
    update(dt) {
      time += dt; fallen += dt * rain.pace; streaks.mesh.visible = rain.amount > .01; ripples.mesh.visible = rain.wet > .01; crown.mesh.visible = rain.burst > 0 && rain.burst < 1;
      for (let i = 0; i < many; i++) { const u = fallen * (.85 + .3 * chance(i)) + chance(i + 11), v = u - Math.floor(u), a = i * 2.39996, r = 1.6 + 14 * Math.sqrt(chance(i + 50)); streaks.put(i, [Math.sin(a) * r, 13 - 19 * v, Math.cos(a) * r], i < many * rain.amount ? 1 : .0001); }
      for (let i = 0; i < rings; i++) { const u = time * (.7 + .3 * chance(i)) + chance(i + 8), turn = Math.floor(u), v = u - turn, n = i * 7 + turn * 13, a = chance(n) * TAU, r = (PUDDLE.radius - .75) * Math.sqrt(chance(n + 3)), s = rain.wet * (.08 + .5 * v); ripples.put(i, [Math.sin(a) * r, PUDDLE.height + .02 + .0004 * i, Math.cos(a) * r], v > .92 || i >= rings * (.3 + .7 * rain.amount) ? .0001 : Math.max(.0001, s)); }
      for (let i = 0; i < 3; i++) { const v = clamp(rain.burst * 1.4 - i * .2); crown.put(i, [0, PUDDLE.height + .045 + i * .004, 0], v > 0 && v < 1 ? .3 + 3.6 * v : .0001); }
    },
    reset() { time = fallen = 0; Object.assign(rain, { amount: 0, pace: 1, wet: 0, burst: 0 }); } };
  return rain;
}
