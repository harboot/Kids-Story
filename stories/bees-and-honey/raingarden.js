import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';
import { addBushes, addFerns, addForest, addMountains, limbShape } from './woods.js';

// The garden in the rain (scene 6): a pond with a mossy rock in the middle, a giant leaf that
// makes a roof over the rock, a jungle on the banks, and mountains in the mist. Everything
// tall stays outside CLEAR; what floats on the pond stays lower than the rock.
export const CLEAR = 9.4;
export const POND = Object.freeze({ radius: 9.6, level: .15 });
/** The top of the rock where Bibi waits, and the leaf over it. */
export const ROCK = Object.freeze({ top: 2.2, radius: 3.5 });
export const LEAF = Object.freeze({ at: Object.freeze([0, ROCK.top + 3.35, -.5]), radius: 2.9, tilt: -.15 });
export const HOMES = Object.freeze({ snail: [8.8, 7.2], hedgehog: [-9.4, 6.8], ants: [3.6, 11.4], bamboo: [-11.6, -2], butterfly: [11.8, -3.4], reeds: [-3.6, -12.4] });

const bank = r => smooth((r - 8.6) / 2.6);
export const gardenAt = (x, z) => { const r = Math.hypot(x, z), far = smooth((r - 24) / 42); return -.7 + bank(r) * (1.25 + .25 * Math.sin(x * .3 + 1) * Math.cos(z * .27)) + far * (6 + 3 * Math.sin(x * .08 + 2) * Math.cos(z * .07)); };
/** What the camera must clear at (x, z). */
export const rainGround = (x, z) => (Math.hypot(x, z) < CLEAR ? 2.6 : 8);
const freeAt = (x, z, gap = 0) => Math.hypot(x, z) > 11 + gap && Object.values(HOMES).every(([hx, hz]) => Math.hypot(x - hx, z - hz) > 2.2 + gap);
const DROPS = 460, RINGS = 54, DRIPS = 14;

/**
 * The garden and its weather. `rain` 0..1 is how hard it rains, `clear` 0..1 brings the sun
 * and the rainbow. `leaf` is the group of the big leaf; `press` 0..1 bends it down.
 */
export function createRainGarden(THREE, scene, kit, rig) {
  const { mesh, round, matte } = kit, land = addGroup(THREE, scene, 'Rain garden'), color = new THREE.Color();
  // The ground, wet and dark: greens, brown mud round the pond, blue stones on its bed.
  const greens = [0x24583a, 0x2f6b3a, 0x3e7d3c, 0x4c8c44].map(hex => new THREE.Color(hex)), mud = [0x5e4436, 0x6f5240].map(hex => new THREE.Color(hex)), bed = new THREE.Color(0x3a6a78), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.round((x + 90) * 71 + (z + 90) * 11) + n, r = Math.hypot(x, z), patch = Math.max(0, Math.min(2.99, 1.5 + Math.sin(x * .24 + 1.5 * Math.sin(z * .19)) + .6 * (chance(seed) - .5))), low = Math.floor(patch);
    color.copy(greens[low]).lerp(greens[low + 1], patch - low).lerp(mud[seed % 2], Math.max(1 - smooth((r - 10) / 2), .8 * Math.max(0, Math.min(1, (Math.sin(x * .4 + 2 * Math.sin(z * .2)) * Math.cos(z * .37) - .3) * 3)))).lerp(bed, r < 9 ? .8 : 0);
    for (const [px, pz] of face) { corners.push([px, gardenAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -24; x < 24; x += 1.5) for (let z = -24; z < 24; z += 1.5) tile(x, z, 1.5);
  for (let x = -84; x < 84; x += 3) for (let z = -84; z < 84; z += 3) if (!(x >= -24 && x < 24 && z >= -24 && z < 24) && Math.hypot(x, z) < 84) tile(x, z, 3);
  const lawn = shapeOf(THREE, corners); lawn.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Garden ground';
  const water = mesh(new THREE.CircleGeometry(POND.radius + .5, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x4aa4b8, emissive: 0x0c3440, transparent: true, opacity: .82 }), 0, POND.level, 0, 1, 1, 1, land); water.name = 'Pond';
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + .1 * chance(i), r = 9.9 + .7 * chance(i + 9), s = .3 + .4 * chance(i + 20); mesh(round, matte([0x7a8890, 0x8f9ca0, 0x66747e][i % 3]), Math.sin(a) * r, .2, Math.cos(a) * r, s * 1.2, s * .7, s, land); }

  // The rock, with moss on top and small ferns at its foot.
  const K = ROCK; mesh(new THREE.CylinderGeometry(K.radius, K.radius + .9, K.top + .75, 11), matte(0x7a7484), 0, (K.top - .8) / 2 - .02, 0, 1, 1, 1, land); mesh(new THREE.CylinderGeometry(K.radius - .1, K.radius + .12, .24, 22), matte(0x5a9a48), 0, K.top - .12, 0, 1, 1, 1, land).name = 'Rock top';
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, d = .3 + .5 * chance(i); mesh(round, matte([0x6cae50, 0x4f8f42][i % 2]), Math.sin(a) * (K.radius + .05), K.top - .15 - d * .6, Math.cos(a) * (K.radius + .05), .42, d, .22, land).rotation.y = a; } for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, r = K.radius + 1.1; mesh(round, matte([0x8a8494, 0x6c6678][i % 2]), Math.sin(a) * r, .15, Math.cos(a) * r, .8, .55, .7, land); }

  // The leaf: one thick stalk behind Bibi, a wide heart-shaped blade with pale veins.
  const leaf = addGroup(THREE, land, 'Big leaf', ...LEAF.at), blade = [], tints = [], pale = new THREE.Color(0xb8e07a), deep = new THREE.Color(0x3f9a4a), light = new THREE.Color(0x6cc25a), ROUND = 40, OUT = 7;
  const at = (i, k) => { const a = i / ROUND * TAU, u = k / OUT, notch = 1 - .45 * Math.max(0, Math.cos(a - Math.PI)) ** 14, r = LEAF.radius * u * notch * (1 + .05 * Math.cos(a * 8)); return [Math.sin(a) * r, .1 - .42 * u * u + .05 * Math.cos(a * 8) * u, Math.cos(a) * r]; };
  for (let i = 0; i < ROUND; i++) for (let k = 0; k < OUT; k++) for (const face of [[[i, k], [i, k + 1], [i + 1, k + 1]], [[i, k], [i + 1, k + 1], [i + 1, k]]]) for (const [n, m] of face) { blade.push(at(n, m)); color.copy(deep).lerp(light, m / OUT).lerp(pale, n % 5 === 0 ? .75 : 0); tints.push(color.r, color.g, color.b); }
  const skin = shapeOf(THREE, blade); skin.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); mesh(skin, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: 0x0c2a10 }), 0, 0, 0, 1, 1, 1, leaf).name = 'Leaf blade'; for (let i = 0; i < 9; i++) { const a = i * 2.4 + .5, r = .9 + 1.4 * chance(i); mesh(round, matte(0xd8f4ff), Math.sin(a) * r, .14 - .05 * r * r, Math.cos(a) * r, .14, .07, .14, leaf); }
  mesh(limbShape(THREE, [[.5, .6, -3.6], [.3, 2.8, -3.3], [0, 4.6, -2.2], [0, LEAF.at[1] - .02, -.6]], .24, .13), matte(0x5aa84c), 0, 0, 0, 1, 1, 1, land);
  for (const [x, z, h, s, a] of [[-2.9, -3.6, 1.8, 1.2, -.7], [3.2, -3.4, 1.6, 1.1, .8]]) { mesh(limbShape(THREE, [[x * .8, .4, z * .9], [x, h * .6, z], [x * 1.1, h, z * 1.1]], .13, .07), matte(0x5aa84c), 0, 0, 0, 1, 1, 1, land); const small = addGroup(THREE, land, 'Small leaf', x * 1.15, h, z * 1.15, a); mesh(round, matte(0x4fa84e), 0, 0, 0, s * .8, .08, s, small).rotation.x = .35; }

  // The banks: tall taro leaves, reeds and drooping flowers, then bushes, forest, mountains.
  const TARO = 46, stalks = createInstances(THREE, land, 'Taro stalks', new THREE.CylinderGeometry(.09, .14, 1, 6).translate(0, .5, 0), matte(0x4f9a44), TARO), blades = createInstances(THREE, land, 'Taro leaves', new THREE.IcosahedronGeometry(1, 1).translate(0, 0, .5), lambert(THREE, 0xffffff), TARO), spots = []; for (let i = 0; spots.length < TARO && i < 400; i++) { const r = 11.4 + 13 * chance(i + 100), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r; if (freeAt(x, z, .5)) spots.push([x, z, 2.4 + 3.4 * chance(i + 200), a, i]); }
  spots.forEach(([x, z, h, a, n], i) => { const y = gardenAt(x, z); stalks.put(i, [x, y, z], [1, h, 1]); const s = 1.1 + .9 * chance(n + 300); blades.put(i, [x, y + h, z], [s, .1, s * 1.25], [.45, a + Math.PI + (chance(n) - .5), 0]); blades.color(i, [0x3f9a4a, 0x58b050, 0x2f8448, 0x78c45a][n % 4]); });
  const reeds = createInstances(THREE, land, 'Reeds', new THREE.ConeGeometry(.11, 1, 4).translate(0, .5, 0), lambert(THREE, 0xffffff), 900); for (let i = 0; i < 900; i++) { const r = i < 260 ? 9.9 + 1.3 * chance(i) : 11 + 24 * Math.sqrt(chance(i)), a = i * 2.39996 + chance(i + 5), x = Math.sin(a) * r, z = Math.cos(a) * r, h = i < 260 ? .8 + 1.1 * chance(i + 40) : .7 + 1.5 * chance(i + 40); reeds.put(i, [x, gardenAt(x, z) - .05, z], [1.3, h, 1.3], [.3 * (chance(i + 1) - .5), a, .3 * (chance(i + 2) - .5)]); reeds.color(i, [0x4f9e48, 0x66b050, 0x3b8a44][i % 3]); }
  const blooms = []; for (let i = 0; blooms.length < 90 && i < 500; i++) { const r = 10.8 + 18 * chance(i + 700), a = i * 2.39996 + 1, x = Math.sin(a) * r, z = Math.cos(a) * r; if (freeAt(x, z, .2)) blooms.push([x, z, 1.2 + 2 * chance(i + 800), i]); }
  const necks = createInstances(THREE, land, 'Flower stems', new THREE.CylinderGeometry(.05, .07, 1, 4).translate(0, .5, 0), matte(0x66b050), blooms.length), bells = createInstances(THREE, land, 'Rain flowers', new THREE.ConeGeometry(1, 1, 7, 1, true), lambert(THREE, 0xffffff, { side: THREE.DoubleSide }), blooms.length); blooms.forEach(([x, z, h, n], i) => { const y = gardenAt(x, z); necks.put(i, [x, y, z], [1, h, 1]); bells.put(i, [x, y + h - .1, z], [.42, .6, .42], [.35, n, 0]); bells.color(i, [0xff7ab4, 0xb48af4, 0xffffff, 0xffc84a, 0x7aa4ff][n % 5]); });
  addBushes(THREE, land, { groundAt: gardenAt, freeAt, clear: CLEAR }); addFerns(THREE, land, { groundAt: gardenAt, freeAt, clear: CLEAR, shade: [0, 0, 0] }); addForest(THREE, land, { matte }, { groundAt: gardenAt, freeAt }); addMountains(THREE, addGroup(THREE, land, 'Mountain range', 0, 0, 0, 5.1), kit);

  // The weather: drops, rings on the water, drips from the rim of the leaf, the rainbow.
  const streak = createInstances(THREE, scene, 'Raindrops', new THREE.CylinderGeometry(.018, .03, 1, 4), new THREE.MeshBasicMaterial({ color: 0xd4ecfa }), DROPS), rings = createInstances(THREE, scene, 'Rings on the pond', new THREE.TorusGeometry(1, .05, 4, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xc4ecf4 }), RINGS), drips = createInstances(THREE, scene, 'Leaf drips', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xc4ecff, { emissive: 0x3a6a80 }), DRIPS);
  const bow = addGroup(THREE, scene, 'Rainbow', 0, -3, -44); [0xff5a6a, 0xff9a3a, 0xffe04a, 0x6ad86a, 0x4ab8ff, 0x7a7af4, 0xb87af0].forEach((tint, i) => mesh(new THREE.TorusGeometry(31 - i * 1.15, .6, 5, 60, Math.PI), new THREE.MeshBasicMaterial({ color: tint, fog: false }), 0, 0, 0, 1, 1, 1, bow));
  const moods = { fog: [0x86a0ac, 0xd4eaf2], dome: [0x7f93a4, 0xffffff], cloud: [0x8c9aa8, 0xffffff] }, tone = (target, [a, b], k) => target.set(a).lerp(color.set(b), k), dome = scene.getObjectByName('Sky dome'), puffs = scene.getObjectByName('Cloud puffs');
  let time = 0;
  const garden = {
    object: land, leaf, rain: 1, clear: 0, press: 0,
    update(dt) {
      time += dt; const k = smooth(garden.clear), wet = garden.rain;
      tone(scene.fog.color, moods.fog, k); scene.background.copy(scene.fog.color); tone(dome.material.color, moods.dome, k); tone(puffs.material.color, moods.cloud, k); rig.hemisphere.intensity = 1.95 + .5 * k; rig.sun.intensity = .9 + 1.4 * k; scene.fog.near = 26 + 18 * k; scene.fog.far = 96 + 26 * k;
      bow.visible = k > .01; bow.scale.set(Math.max(.001, k), Math.max(.001, k), 1);
      leaf.rotation.set(LEAF.tilt + .02 * Math.sin(time * 1.3) + .12 * garden.press, 0, .02 * Math.sin(time * .9)); leaf.position.y = LEAF.at[1] - .12 * garden.press + .02 * wet * Math.sin(time * 11);
      for (let i = 0; i < DROPS; i++) { const a = i * 2.39996, r = 1 + 19 * Math.sqrt((i + .5) / DROPS), x = Math.sin(a) * r, z = Math.cos(a) * r, dry = Math.hypot(x, z + .5) < 3, low = dry ? LEAF.at[1] + .1 : POND.level, u = (time * (.95 + .3 * chance(i)) + chance(i + 500)) % 1, y = 17 - u * (17 - low); streak.put(i, [x + .5 * (1 - u), y, z], i < DROPS * wet ? [1, .8, 1] : .001, [0, 0, .03]); }
      for (let i = 0; i < RINGS; i++) { const life = time * (.8 + .4 * chance(i)) + chance(i + 60), u = life % 1, n = Math.floor(life) * 31 + i, a = chance(n) * TAU, r = 4.8 + 4.3 * chance(n + 9), s = .1 + .55 * u; rings.put(i, [Math.sin(a) * r, POND.level + .03, Math.cos(a) * r], i < RINGS * wet ? [s, 1 - u * .8, s] : .001); }
      for (let i = 0; i < DRIPS; i++) { const u = (time * (.55 + .2 * chance(i)) + chance(i + 90)) % 1, a = (i + .5) / DRIPS * TAU, r = LEAF.radius + .05, x = Math.sin(a) * r, z = LEAF.at[2] + Math.cos(a) * r, from = LEAF.at[1] - .4 + .15 * Math.cos(a) * r, fall = Math.max(0, (u - .4) / .6), s = .085 * Math.min(1, u / .3) * (fall > .97 ? 0 : 1) * Math.min(1, .4 + wet); drips.put(i, [x, from - (from - ROCK.top) * fall * fall, z], [Math.max(.001, s), Math.max(.001, s * (1 + .8 * fall)), Math.max(.001, s)]); }
    },
    reset() { time = 0; Object.assign(garden, { rain: 1, clear: 0, press: 0 }); garden.update(0); },
  };
  garden.reset();
  return garden;
}
