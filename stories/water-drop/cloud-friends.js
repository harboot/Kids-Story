import { smooth } from '../../core/story-timeline.js';
import { createLittleDrops } from './drop.js';
import { TAU, arc, chance, createInstances, lerp } from './props.js';

// The cloud of scene 3: a soft floor of puffs round Plip, two rings of little drops that
// hold hands on it, and the many drops too small for a face.
export const CLOUD = Object.freeze({ floor: .06, radius: 4.9, inner: Object.freeze({ count: 12, radius: 3.25, size: .42 }), outer: Object.freeze({ count: 17, radius: 4.35, size: .4 }) });
const clamp = v => Math.max(0, Math.min(1, v)), TINTS = [0xffffff, 0xffdcec, 0xdcffe8, 0xfff0cc, 0xe4e0ff];

/** The floor. `grow` 0..1 lets it swell puff by puff; `dip` presses its middle down like a trampoline. */
export function createCloudFloor(THREE, scene) {
  const count = 84, puffs = createInstances(THREE, scene, 'Cloud floor', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6c7480, flatShading: true }), count);
  const spots = Array.from({ length: count }, (_, i) => { // the first ones carry the drops, the rest hang below
    const top = i < 56, u = top ? (i + .5) / 56 : (i - 55.5) / 28, a = i * 2.39996, r = (top ? CLOUD.radius - .35 : 3.9) * Math.sqrt(u), size = top ? .95 + .25 * chance(i) : 1.3 + .5 * chance(i);
    puffs.color(i, top ? [0xffffff, 0xf4faff, 0xfff8fb][i % 3] : [0xd4e2f0, 0xc8d8ea][i % 2]);
    return { x: Math.sin(a) * r, z: Math.cos(a) * r, y: top ? .1 - size * .62 : -1.5 - .5 * chance(i + 9), size, wait: .5 * u };
  });
  let time = 0;
  const floor = { grow: 0, dip: 0,
    /** How far the floor is pressed down at (x, z). */
    press: (x, z) => floor.dip * Math.exp(-(x * x + z * z) / 2.6),
    update(dt) { time += dt; puffs.mesh.visible = floor.grow > .01; spots.forEach(({ x, z, y, size, wait }, i) => { const s = Math.max(.0001, smooth(clamp((floor.grow - wait) / .5)) * size * (1 + .025 * Math.sin(time * .9 + i))); puffs.put(i, [x, y - floor.press(x, z), z], [s, s * .62, s]); }); },
    reset() { time = 0; floor.grow = floor.dip = 0; } };
  return floor;
}

/**
 * Two rings of little drops; the inner ring looks out, the outer ring looks in. State:
 * `arrive` 0..1 brings them down from the sky, `join` 0..1 takes hands, `turn` (radians)
 * walks the rings round, opposite ways, `jump` 0..1 lets them hop by turns (`beat` counts).
 */
export function createRings(THREE, scene, floor) {
  const all = [CLOUD.inner, CLOUD.outer].flatMap(({ count, radius, size }, ring) => Array.from({ length: count }, (_, i) => ({ ring, i, count, radius, size }))), many = all.length;
  const drops = createLittleDrops(THREE, scene, { count: many, tints: TINTS }), skin = new THREE.MeshPhongMaterial({ color: 0x5cbcf6, specular: 0xa8dcf4, shininess: 60 });
  const arms = createInstances(THREE, scene, 'Little arms', new THREE.CylinderGeometry(.05, .06, 1, 7).rotateX(Math.PI / 2).translate(0, 0, .5), skin, many * 2), hands = createInstances(THREE, scene, 'Little hands', new THREE.IcosahedronGeometry(.075, 1), skin, many * 2);
  let time = 0; const places = all.map(() => ({ at: [0, 0, 0], yaw: 0, size: .0001 }));
  const rings = { arrive: 0, join: 0, turn: 0, jump: 0, beat: 0,
    update(dt) {
      time += dt; const shown = rings.arrive > .01; arms.mesh.visible = hands.mesh.visible = shown; if (!shown) { drops.hide(); return; }
      all.forEach(({ ring, i, count, radius, size }, n) => {
        const u = smooth(clamp((rings.arrive - .5 * chance(n)) / .5)), a = i / count * TAU + (ring ? -1 : 1) * rings.turn + (1 - u) * (ring ? -1.6 : 1.6), r = lerp(radius + 5, radius, u), x = Math.sin(a) * r, z = Math.cos(a) * r;
        const hop = rings.jump * Math.max(0, Math.sin(rings.beat - (ring ? -1 : 1) * i / count * TAU * 2)) ** 2, place = places[n];
        place.at = [x, lerp(6 + 3 * chance(n + 40), CLOUD.floor - .04 + .02 * Math.sin(time * 1.4 + n), u) + .62 * hop - floor.press(x, z), z]; place.yaw = a + (ring ? Math.PI : 0) + .12 * Math.sin(time * .9 + n); place.size = size * Math.min(1, u * 4) + .0001;
      });
      drops.show(n => [places[n].at, places[n].size, places[n].yaw]);
      all.forEach(({ ring, i, count }, n) => { for (const side of [0, 1]) { // each arm reaches for the hand half way to its neighbour
        const other = places[(ring ? CLOUD.inner.count : 0) + (i + (side ? 1 : count - 1)) % count], { at, yaw, size } = places[n], s = side === (ring ? 1 : 0) ? -1 : 1, k = Math.min(1, size / .4), sx = Math.cos(yaw) * s, sz = -Math.sin(yaw) * s;
        const from = [at[0] + sx * .7 * size, at[1] + .8 * size, at[2] + sz * .7 * size], free = [at[0] + sx * 1.25 * size, at[1] + (.75 + .25 * Math.sin(time * 2 + n)) * size, at[2] + sz * 1.25 * size], to = free.map((v, axis) => lerp(v, (at[axis] + other.at[axis]) / 2 + (axis === 1 ? .95 * size : 0), rings.join)), [dx, dy, dz] = to.map((v, axis) => v - from[axis]), flat = Math.hypot(dx, dz);
        arms.put(n * 2 + side, from, [k, k, Math.hypot(flat, dy)], [-Math.atan2(dy, flat), Math.atan2(dx, dz), 0]); hands.put(n * 2 + side, to, k);
      } });
    },
    reset() { time = 0; Object.assign(rings, { arrive: 0, join: 0, turn: 0, jump: 0, beat: 0 }); } };
  return rings;
}

/** Hundreds of tiny drops that rise from below and settle in the cloud; `gather` 0..1. */
export function createManyDrops(THREE, scene, floor) {
  const count = 180, bits = createInstances(THREE, scene, 'Many drops', new THREE.IcosahedronGeometry(.1, 1).scale(.85, 1.15, .85), new THREE.MeshPhongMaterial({ color: 0x8fd6ff, specular: 0xffffff, shininess: 90 }), count); let time = 0;
  const many = { gather: 0,
    update(dt) { time += dt; bits.mesh.visible = many.gather > .01; for (let i = 0; i < count; i++) { const u = smooth(clamp((many.gather - .55 * chance(i)) / .45)), a = i * 2.39996 + (1 - u) * 2.4, r = lerp(5.5, (CLOUD.radius - .1) * Math.sqrt((i + 1) / count), u), x = Math.sin(a) * r, z = Math.cos(a) * r; bits.put(i, [x, lerp(-9 - 3 * chance(i + 5), .12 + .1 * chance(i + 2) + .03 * Math.sin(time * 1.6 + i), u) + arc(u, .9) - floor.press(x, z), z], Math.max(.0001, Math.min(1, u * 6) * (.7 + .7 * chance(i + 8)))); } },
    reset() { time = 0; many.gather = 0; } };
  return many;
}

/** Ice crystals that turn slowly in the cold air; `whirl` 0..1 lets them dance round the middle. */
export function createCrystals(THREE, scene) {
  const count = 54, bar = new THREE.BoxGeometry(.03, .34, .02), arms = [0, 1, 2].map(i => bar.clone().rotateZ(i * Math.PI / 3)), joined = new THREE.BufferGeometry(), size = bar.attributes.position.count;
  for (const name of ['position', 'normal']) joined.setAttribute(name, new THREE.Float32BufferAttribute(arms.flatMap(one => [...one.attributes[name].array]), 3)); joined.setIndex(arms.flatMap((one, i) => [...one.index.array].map(n => n + i * size)));
  const flakes = createInstances(THREE, scene, 'Ice crystals', joined, new THREE.MeshBasicMaterial({ color: 0xf4fcff }), count); let time = 0, spin = 0;
  const crystals = { whirl: 0,
    update(dt) { time += dt; spin += dt * (.05 + .9 * crystals.whirl); for (let i = 0; i < count; i++) { const u = (time * .035 + chance(i)) % 1, a = i * 2.39996 + spin, r = 2.6 + 9 * chance(i + 30), y = 7.5 - 8 * u; flakes.put(i, [Math.sin(a) * r, y, Math.cos(a) * r], Math.min(1, 8 * Math.sin(Math.PI * u)) * (.5 + .5 * chance(i + 4)) + .0001, [time * .5 + i, time * .7 + i, 0]); } },
    reset() { time = spin = crystals.whirl = 0; } };
  return crystals;
}
