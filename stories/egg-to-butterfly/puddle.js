import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { CLEAR, createFar, groundAt } from './garden.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The garden in the rain, round a puddle as wide as a lake. A mossy branch lies over the
// water from stone to stone, and a round nasturtium leaf stands over it like an umbrella.
export const LEAF = Object.freeze({ x: 1.1, y: 6.75, z: -.2, radius: 2.75, stem: -.85 });
export const BRANCH = Object.freeze({ r: .22, half: 3.6 });
/** Height of the branch's middle line at x. */
export const branchAt = x => 3.2 + .1 * Math.sin(x * .9 + .4);
export const PERCH = Object.freeze([.15, 1.75, -5.7]); // the stone the bird lands on
export const POT = Object.freeze([-8.6, 4.1, -9.6]); // the flowerpot it rests on afterwards: x, height, z
export const SPOTS = Object.freeze({ boots: [10.6, -7.2], umbrella: [12.6, 5], nasturtiums: [-11.6, 3.8], frog: [4.5, -3.3], otto: [-3, 2.9] });
const TULIPS = Object.freeze([[-5.4, -10.6], [-13, -5.4], [4.6, -11], [15.4, -3], [8.6, 10.4], [2.6, 14], [-5, 13], [-9.4, 9.4], [-15.6, 9.4], [16.4, 11.4], [-1.4, -14.6], [8.8, -14.4], [-14.4, -14], [19, -11], [-20, -1], [5.4, 17.6], [-8, 17]]);
const PARASOLS = Object.freeze([[-10.4, -1.6, 5.6, 1.9], [7.2, -9.8, 6.4, 2.2], [10.2, .6, 5, 1.7], [-7.4, 7.4, 4.6, 1.8], [5.8, 9.2, 5.4, 2], [-13.4, 7.6, 7, 2.4], [-3.4, -11.6, 7.2, 2.4], [15, -12, 8, 2.8]]);
const WATER = 0;
const shore = (x, z) => { const a = Math.atan2(x, z); return 6 + .5 * Math.sin(a * 3 + 1) + .35 * Math.sin(a * 5); };
/** Height of the ground: the garden's soft bumps, hollowed out under the puddle. */
export const wetAt = (x, z) => { const k = smooth((Math.hypot(x, z) - shore(x, z) + 1.2) / 2.4); return -.55 + (groundAt(x, z) + .97) * k; };
/** What the camera must clear. */
export const rainGround = (x, z) => (Math.hypot(x, z) > CLEAR ? [...TULIPS, ...PARASOLS, ...Object.values(SPOTS), [POT[0], POT[2]]].some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 3.4) ? 11 : 5 : 2.7);

/** One round leaf of radius 1: upper side, under side and its rays. */
function roundLeaf(THREE) {
  const rise = (r, a) => -.2 * r * r + .035 * Math.sin(a * 7) * r, at = (r, a, up = 0) => [Math.sin(a) * r, rise(r, a) + up, Math.cos(a) * r], top = [], under = [], rays = [], n = 28;
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU, r = k / 4, R = (k + 1) / 4;
    for (const [list, up, flip] of [[top, .014, false], [under, -.014, true]]) for (const face of k ? [[at(r, a, up), at(R, a, up), at(R, b, up)], [at(r, a, up), at(R, b, up), at(r, b, up)]] : [[at(0, a, up), at(R, a, up), at(R, b, up)]]) list.push(...(flip ? [face[0], face[2], face[1]] : face));
  }
  for (let i = 0; i < 9; i++) for (const up of [.026, -.026]) for (let k = 0; k < 4; k++) { const a = i / 9 * TAU, r = .02 + k * .23, R = r + .23, w = q => .022 * (1.1 - q) / Math.max(.12, q), p = [at(r, a - w(r), up), at(r, a + w(r), up), at(R, a + w(R), up), at(R, a - w(R), up)]; rays.push(p[0], p[1], p[2], p[0], p[2], p[3]); }
  return { top: shapeOf(THREE, top), under: shapeOf(THREE, under), rays: shapeOf(THREE, rays) };
}

/**
 * The place. `rain` 0..1 is how hard it rains, `weather` 0 dark .. 1 sunny colours the
 * water, `dip` pushes the umbrella leaf down, and `rainbow` 0..1 shows the bow in the sky.
 */
export function createPuddle(THREE, scene, kit) {
  const { mesh, round, matte } = kit, land = addGroup(THREE, scene, 'Rainy garden'), color = new THREE.Color();
  const greens = [0x35703a, 0x418040, 0x4c8c46, 0x2f663c].map(hex => new THREE.Color(hex)), mud = [0x7a5a42, 0x8a6a4c, 0x6a4e3a].map(hex => new THREE.Color(hex)), corners = [], colors = [];
  const tile = (x, z, cell) => [[[x, z], [x, z + cell], [x + cell, z + cell]], [[x, z], [x + cell, z + cell], [x + cell, z]]].forEach((face, n) => {
    const seed = Math.abs(Math.round((x + 80) * 91 + (z + 80) * 7)) + n, patch = .5 + .5 * Math.sin(x * .31 + 1.4 * Math.sin(z * .27)), wet = 1 - smooth((Math.hypot(x, z) - shore(x, z) - .6) / 2.6);
    const soil = Math.max(0, Math.min(1, (Math.sin(x * .5 + 2 * Math.sin(z * .23)) * Math.cos(z * .45 - x * .15) - .25) * 3));
    color.copy(greens[Math.min(3, Math.floor(patch * 2.6 + chance(seed) * 1.4))]).lerp(mud[seed % 3], Math.max(wet, soil * .9));
    for (const [px, pz] of face) { corners.push([px, wetAt(px, pz), pz]); colors.push(color.r, color.g, color.b); }
  });
  for (let x = -12; x < 12; x += 1) for (let z = -12; z < 12; z += 1) tile(x, z, 1);
  for (let x = -72; x < 72; x += 4) for (let z = -72; z < 72; z += 4) if (Math.hypot(x + 2, z + 2) < 72 && !(x >= -12 && x < 12 && z >= -12 && z < 12)) tile(x, z, 4);
  const lawn = shapeOf(THREE, corners); lawn.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(lawn, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, land).name = 'Wet lawn';
  createFar(THREE, land, kit);

  // The water, with rings where the drops fall.
  const dark = new THREE.Color(0x4a7890), bright = new THREE.Color(0x6cc4e8), ringLight = new THREE.Color(0xe4f6ff), waterLook = new THREE.MeshLambertMaterial({ color: dark.clone(), emissive: 0x16303c });
  mesh(new THREE.CircleGeometry(7.4, 40).rotateX(-Math.PI / 2), waterLook, 0, WATER, 0, 1, 1, 1, land).name = 'Puddle water';
  const RINGS = 30, rings = createInstances(THREE, land, 'Rain rings', new THREE.TorusGeometry(1, .035, 3, 22).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }), RINGS);
  for (let i = 0; i < RINGS; i++) rings.color(i, 0xffffff);

  // Grass, tulips closed against the rain, and more round leaves on tall stalks.
  const blade = [], width = n => .09 * (1 - n ** 2) + .004, bend = n => .34 * n * n;
  for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, p = [[-width(a), a, bend(a)], [width(a), a, bend(a)], [width(b), b, bend(b)], [-width(b), b, bend(b)]]; blade.push(p[0], p[1], p[2], p[0], p[2], p[3]); }
  const busy = [...Object.values(SPOTS).map(([x, z]) => [x, z, 3.2]), [POT[0], POT[2], 2.6], ...TULIPS.map(([x, z]) => [x, z, .6]), ...PARASOLS.map(([x, z]) => [x, z, .6])], grass = [];
  for (const [r0, r1, count, h0, h1, thick, seed] of [[7, CLEAR, 130, .3, 1, .8, 1], [CLEAR + .6, 16, 420, 1.5, 4.4, 2, 5001], [16, 34, 820, 3, 7, 3.2, 9001]]) for (let i = 0; i < count; i++) {
    const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * chance(seed + i)), a = i * 2.39996 + chance(seed + i * 3), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (!busy.some(([bx, bz, near]) => Math.hypot(x - bx, z - bz) < near)) grass.push([x, z, h0 + (h1 - h0) * chance(seed + i * 7), thick * (.8 + .5 * chance(seed + i * 11)), chance(seed + i * 13) * TAU]);
  }
  const blades = createInstances(THREE, land, 'Wet grass', shapeOf(THREE, blade), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), grass.length);
  grass.forEach(([x, z, h, thick, yaw], i) => { blades.put(i, [x, wetAt(x, z) - .05, z], [thick, h, h * .8], [0, yaw, 0]); blades.color(i, [0x3c8434, 0x4c943c, 0x307030, 0x5ca046][i % 4]); });
  const stalks = createInstances(THREE, land, 'Tulip stalks', new THREE.CylinderGeometry(.12, .17, 1, 7).translate(0, .5, 0), matte(0x5aa04c), TULIPS.length), cups = createInstances(THREE, land, 'Tulip petals', new THREE.SphereGeometry(1, 7, 6).scale(.5, 1, .3).translate(0, .75, .32), lambert(THREE, 0xffffff), TULIPS.length * 6), fans = createInstances(THREE, land, 'Tulip leaves', new THREE.IcosahedronGeometry(1, 1).translate(0, .9, 0), matte(0x4e9850), TULIPS.length * 2);
  TULIPS.forEach(([x, z], i) => { const base = wetAt(x, z), tints = [0xff6a7a, 0xffd04a, 0xc88cf4, 0xff9a4e][i % 4]; for (let n = 0; n < 6; n++) { color.set(tints).lerp(ringLight, n % 2 * .2); cups.color(i * 6 + n, color); } for (const s of [0, 1]) fans.put(i * 2 + s, [x, base, z], [.34, 1.5 + .4 * s, .08], [.22, i + s * 2.6, .1]); });
  const nod = time => TULIPS.forEach(([x, z], i) => { const base = wetAt(x, z), h = 4.6 + 2.6 * chance(i + 21), tilt = .05 * Math.sin(time * 1.1 + i * 1.7), size = 1 + .3 * chance(i + 5), top = [x - Math.sin(tilt) * h, base + h * Math.cos(tilt), z]; stalks.put(i, [x, base, z], [1, h, 1], [0, 0, tilt]); for (let n = 0; n < 6; n++) cups.put(i * 6 + n, top, size, [0, n / 6 * TAU, tilt]); });

  const shapes = roundLeaf(THREE), looks = { top: lambert(THREE, 0x58b070, { emissive: 0x0c2414 }), under: lambert(THREE, 0xa8dc90, { emissive: 0x3c5e2c }), rays: lambert(THREE, 0xe0f4c0, { side: THREE.DoubleSide, emissive: 0x3e4c28 }) };
  const parasol = (name, x, y, z, r, foot = z) => {
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x + .25, wetAt(x, foot) - .2, foot], [x + .1, y * .5, foot - .08], [x, y - .6, foot + (z - foot) * .3], [x, y - .02, z]].map(p => new THREE.Vector3(...p))), 18, .1 + r * .025, 7), matte(0x9ccc78), 0, 0, 0, 1, 1, 1, land);
    const leaf = addGroup(THREE, land, name, x, y, z), disc = addGroup(THREE, leaf, 'Round leaf'); disc.scale.setScalar(r); for (const key of ['top', 'under', 'rays']) mesh(shapes[key], looks[key], 0, 0, 0, 1, 1, 1, disc); return leaf;
  };
  const umbrella = parasol('Umbrella leaf', LEAF.x, LEAF.y, LEAF.z, LEAF.radius, LEAF.stem), others = PARASOLS.map(([x, z, h, r], i) => ({ leaf: parasol('Tall round leaf', x, h, z, r), i }));

  // The branch on its two stones, the bird's stone, pebbles, and the flowerpot.
  const bark = matte(0x8a6448), moss = matte(0x86b84c), stone = [0x9aa0ac, 0x868c9c, 0xb0b0b4], rock = (x, z, top, r, n) => { mesh(new THREE.IcosahedronGeometry(1, 1), matte(stone[n % 3]), x, top - r * .62, z, r, r * .62 + .02, r * .92, land).rotation.y = n; mesh(new THREE.CylinderGeometry(r * .8, r * 1.15, Math.max(.2, top - r * .5 + .7), 9), matte(stone[(n + 1) % 3]), x, (top - r * .5 - .7) / 2, z, 1, 1, .94, land); };
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * BRANCH.half; return new THREE.Vector3(x, branchAt(x), 0); })), 26, BRANCH.r, 8), bark, 0, 0, 0, 1, 1, 1, land); for (const s of [-1, 1]) mesh(round, matte(0xe0bc8c), s * BRANCH.half, branchAt(s * BRANCH.half), 0, .06, .21, .21, land);
  for (let i = 0; i < 9; i++) { const x = -3.2 + i * .8; mesh(round, moss, x, branchAt(x) - .02, .1 * (i % 2 ? 1 : -1), .3, .215, .19, land); }
  for (const [x, z, a, b] of [[-2.6, .1, .6, .5], [2.9, -.1, -.5, -.6]]) { const twig = mesh(new THREE.CylinderGeometry(.05, .09, .8, 6).translate(0, .4, 0), bark, x, branchAt(x) - .1, z, 1, 1, 1, land); twig.rotation.set(-1.7, a, 0); mesh(round, moss, x + b * .5, branchAt(x) - .1, z - .75, .22, .05, .14, land); }
  rock(-3.35, 0, 2.96, .95, 0); rock(3.35, 0, 3, .95, 1); rock(PERCH[0], PERCH[2], PERCH[1], 1.7, 2); rock(SPOTS.frog[0], SPOTS.frog[1], .75, 1.15, 0); for (const [x, z, r] of [[-4.6, -3.4, .8], [2.2, 4.9, .5], [-5.2, 1, .6], [5.6, 1.8, .7]]) mesh(new THREE.IcosahedronGeometry(1, 1), matte(stone[Math.round(r * 10) % 3]), x, .05, z, r, r * .6, r * .9, land);
  const clay = matte(0xd87a50), [px, ph, pz] = POT, floor = wetAt(px, pz); mesh(new THREE.CylinderGeometry(1.5, 2.1, ph - floor - .1, 16), clay, px, (ph + floor) / 2 - .05, pz, 1, 1, 1, land); mesh(new THREE.CylinderGeometry(2.3, 2.3, .8, 16), matte(0xe88c5e), px, floor + .4, pz, 1, 1, 1, land); mesh(new THREE.CylinderGeometry(1.45, 1.5, .1, 16), matte(0xb8603c), px, ph - .05, pz, 1, 1, 1, land);
  // A leaf that floats, for Otto.
  const [ox, oz] = SPOTS.otto, raft = addGroup(THREE, land, 'Floating leaf', ox, WATER + .3, oz); raft.scale.setScalar(1.25); for (const key of ['top', 'under', 'rays']) mesh(shapes[key], looks[key], 0, 0, 0, 1, 1, 1, raft);

  // The rain itself. No drops fall under the umbrella leaf.
  const DROPS = 260, wet = new THREE.MeshBasicMaterial({ color: 0xdcf0fc }), drops = createInstances(THREE, land, 'Rain', new THREE.OctahedronGeometry(1, 0).scale(.035, .34, .035), wet, DROPS), rim = createInstances(THREE, land, 'Leaf drips', new THREE.IcosahedronGeometry(.085, 1), wet, 12);

  // The rainbow stands behind the fence, where the rain has been.
  const bow = addGroup(THREE, scene, 'Rainbow', -29, -4, -43, .6), bands = [0xff6a6a, 0xffa04a, 0xffe45a, 0x6ad87a, 0x5ab4ff, 0xa88aff].map((tint, i) => { const look = new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0, fog: false, depthWrite: false }); mesh(new THREE.RingGeometry(30 - (i + 1) * 1.15, 30 - i * 1.15, 48, 1, 0, Math.PI), look, 0, 0, 0, 1, 1, 1, bow); return look; });

  let time = 0, fall = 0;
  const place = {
    object: land, umbrella, rain: 1, weather: 0, dip: 0, rainbow: 0,
    update(dt) {
      time += dt; fall += dt * 1.15; nod(time);
      umbrella.rotation.set(.02 * Math.sin(time * 1.3), 0, .02 * Math.sin(time * 1.1 + 1)); umbrella.position.y = LEAF.y - .28 * place.dip + .02 * Math.sin(time * 2.2) * place.rain;
      for (const { leaf, i } of others) leaf.rotation.set(.05 * Math.sin(time * 1.2 + i), 0, .06 * Math.sin(time * 1.5 + i * 2));
      raft.rotation.y = .1 * Math.sin(time * .4);
      waterLook.color.copy(dark).lerp(bright, place.weather);
      for (let i = 0; i < DROPS; i++) {
        const u = (fall * (.85 + .3 * chance(i)) + chance(i + 400)) % 1, turn = Math.floor(fall * (.85 + .3 * chance(i)) + chance(i + 400)), a = TAU * chance(i * 3 + turn * 7), r = 15 * Math.sqrt(chance(i * 5 + turn * 11)), x = Math.sin(a) * r, z = Math.cos(a) * r, y = 14 * (1 - u), covered = y < LEAF.y && Math.hypot(x - LEAF.x, z - LEAF.z) < LEAF.radius;
        drops.put(i, [x, y, z], covered || i >= DROPS * place.rain ? .001 : 1);
      }
      for (let i = 0; i < RINGS; i++) {
        const age = time * (.7 + .3 * chance(i + 70)) + chance(i + 80), u = age % 1, turn = Math.floor(age), a = TAU * chance(i * 3 + turn * 5), r = 5.2 * Math.sqrt(chance(i * 7 + turn * 3));
        rings.put(i, [Math.sin(a) * r, WATER + .02, Math.cos(a) * r], i < 3 + RINGS * place.rain ? [.08 + .75 * u, 1 - .8 * u, .08 + .75 * u] : .001); rings.color(i, color.copy(ringLight).lerp(waterLook.color, u));
      }
      rings.mesh.instanceColor.needsUpdate = true;
      for (let i = 0; i < 12; i++) { const u = (time * (.35 + .15 * chance(i)) + i / 12) % 1, a = i / 12 * TAU + .3, hang = Math.min(1, u * 2.5), down = Math.max(0, u - .4) / .6; rim.put(i, [LEAF.x + Math.sin(a) * LEAF.radius, umbrella.position.y - .62 - 6 * down * down, LEAF.z + Math.cos(a) * LEAF.radius], i < 3 + 9 * place.rain ? hang : .001); }
      bands.forEach((look, i) => { look.opacity = .72 * smooth(place.rainbow * 2 - i * .2); }); bow.visible = place.rainbow > 0;
    },
    reset() { time = fall = 0; Object.assign(place, { rain: 1, weather: 0, dip: 0, rainbow: 0 }); place.update(0); },
  };
  place.reset();
  return place;
}

/** Everybody round the puddle, each a tappable prop. */
export function addPuddleLife(THREE, set, kit) {
  const { mesh, box, round, matte } = kit, on = ([x, z], up = 0) => [x, wetAt(x, z) + up, z];
  const eye = (parent, x, y, z, r) => { mesh(round, matte(0xffffff), x, y, z, r, r * 1.15, r * .7, parent); mesh(round, matte(0x241c28), x * .96, y, z + r * .45, r * .6, r * .8, r * .4, parent); mesh(round, matte(0xffffff), x * .85, y + r * .35, z + r * .76, r * .2, r * .22, r * .14, parent); };

  set.prop('frog', 'Frog', [SPOTS.frog[0], .74, SPOTS.frog[1]], -.75, { y: .8, radius: 1.2 }, 'croak', object => {
    const frog = addGroup(THREE, object, 'Frog body'), green = matte(0x74c850), pale = matte(0xe4f4b0), legs = [];
    mesh(round, green, 0, .62, -.1, .72, .54, .8, frog); mesh(round, pale, 0, .5, .2, .58, .42, .6, frog); mesh(round, green, 0, .98, .32, .62, .4, .52, frog); const throat = addGroup(THREE, frog, 'Frog throat', 0, .62, .6); mesh(round, pale, 0, 0, 0, .36, .26, .26, throat);
    for (const s of [-1, 1]) { mesh(round, green, s * .34, 1.32, .4, .24, .24, .22, frog); eye(frog, s * .34, 1.36, .54, .17); mesh(round, matte(0xffa890), s * .46, .92, .7, .1, .06, .06, frog); const leg = addGroup(THREE, frog, 'Frog leg', s * .6, .34, -.3); mesh(round, green, s * .1, 0, 0, .26, .3, .5, leg); mesh(round, matte(0x5cb044), s * .16, -.26, .3, .16, .07, .34, leg); legs.push(leg); mesh(round, matte(0x5cb044), s * .42, .1, .6, .13, .07, .2, frog); }
    mesh(new THREE.TorusGeometry(.32, .03, 4, 12, Math.PI).rotateZ(Math.PI), matte(0x3a7a34), 0, .96, .78, 1, .5, 1, frog);
    return (k, time, phase) => { const hop = k * Math.sin(phase * .5) ** 2; frog.position.y = 1.1 * hop; frog.rotation.x = -.18 * hop; throat.scale.setScalar(1 + .12 * Math.sin(time * 3) + .45 * k * Math.sin(phase * .9) ** 2); for (const leg of legs) leg.rotation.x = .7 * hop; };
  });

  set.prop('strider', 'Water strider', [-2.2, .02, -2.7], .4, { y: .3, radius: 1 }, 'skate', object => {
    const bug = addGroup(THREE, object, 'Strider body'), dark = matte(0x5a4a78), leg = matte(0x7a6a98); mesh(round, dark, 0, .4, -.1, .15, .13, .55, bug); mesh(round, matte(0x9a86c4), 0, .46, -.15, .1, .1, .4, bug); mesh(round, dark, 0, .46, .48, .18, .17, .17, bug); for (const s of [-1, 1]) eye(bug, s * .1, .52, .6, .075);
    for (const s of [-1, 1]) for (const [z, far] of [[.35, .55], [0, .85], [-.35, .8]]) { mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * .08, .4, z * .6], [s * far * .5, .56, z], [s * far, .02, z * 1.9]].map(p => new THREE.Vector3(...p))), 8, .025, 4), leg, 0, 0, 0, 1, 1, 1, bug); mesh(round, matte(0xe4f6ff), s * far, .01, z * 1.9, .11, .015, .11, bug); }
    return (k, time, phase) => { bug.position.set(.55 * Math.sin(time * .5) + .7 * k * Math.sin(phase * .4), 0, .3 * Math.sin(time * .37)); bug.rotation.y = .3 * Math.sin(time * .5 + 1.2) + .7 * k * Math.sin(phase * .3); };
  });

  set.prop('boots', 'Rubber boots', on(SPOTS.boots), -.95, { y: 2.6, radius: 2.8 }, 'stomp', object => {
    const boots = [-1, 1].map(s => { const boot = addGroup(THREE, object, 'Rubber boot', s * 1.15, 0, s * .3), red = matte(0xf0504a), trim = matte(0xffd84a); mesh(new THREE.CylinderGeometry(.92, .84, 4.2, 14), red, 0, 2.6, -.3, 1, 1, 1, boot); mesh(new THREE.CylinderGeometry(.98, .98, .5, 14), trim, 0, 4.6, -.3, 1, 1, 1, boot); mesh(new THREE.CircleGeometry(.84, 14).rotateX(-Math.PI / 2), matte(0x7a2a2a), 0, 4.86, -.3, 1, 1, 1, boot); mesh(round, red, 0, .85, .75, .94, .8, 1.35, boot); mesh(box, matte(0x8a3030), 0, .16, .4, 1.7, .32, 3, boot); for (const y of [2, 3.2]) mesh(round, matte(0xffffff), s * .2, y, .56, .22, .22, .08, boot); return { boot, s }; });
    return (k, time, phase) => { for (const { boot, s } of boots) { const step = k * Math.max(0, Math.sin(phase * .7 + (s > 0 ? 0 : Math.PI))); boot.position.y = 1.1 * step; boot.rotation.x = -.16 * step + .008 * Math.sin(time); } };
  });

  set.prop('umbrella', 'Umbrella', on(SPOTS.umbrella, 2.2), -1.9, { y: .8, radius: 3.6 }, 'twirl', object => {
    const tip = addGroup(THREE, object, 'Umbrella tilt'), spin = addGroup(THREE, tip, 'Umbrella spin'); tip.rotation.x = -.62;
    for (let i = 0; i < 8; i++) { mesh(new THREE.SphereGeometry(3.7, 3, 6, i / 8 * TAU, TAU / 8, 0, 1.05), lambert(THREE, [0xff7ab0, 0xffffff, 0x5ac4e8, 0xffe06a][i % 4], { side: THREE.DoubleSide }), 0, -2, 0, 1, 1, 1, spin); }
    mesh(new THREE.CylinderGeometry(.07, .07, 5.2, 6), matte(0xc8a878), 0, -.7, 0, 1, 1, 1, spin); mesh(round, matte(0xffd84a), 0, 1.9, 0, .16, .26, .16, spin); mesh(new THREE.TorusGeometry(.4, .11, 6, 12, Math.PI).rotateX(Math.PI), matte(0xe85a5a), .4, -3.3, 0, 1, 1, 1, spin);
    return (k, time, phase) => { spin.rotation.y = .06 * Math.sin(time * .6) + 1.1 * k * Math.sin(phase * .24); tip.rotation.z = .02 * Math.sin(time * .9) + .06 * k * Math.sin(phase * .6); };
  });

  set.prop('nasturtiums', 'Nasturtiums', on(SPOTS.nasturtiums), 1.3, { y: 3.4, radius: 2.4 }, 'bells', object => {
    const flowers = [[-1.4, 0, 3.6, 1, 0xff8a2e], [.4, -.5, 5, 1.2, 0xffb42e], [1.7, .4, 3.2, .95, 0xff6440]].map(([x, z, h, s, tint], i) => { const one = addGroup(THREE, object, 'Nasturtium', x, 0, z), cup = addGroup(THREE, one, 'Nasturtium cup', 0, h, 0); mesh(new THREE.CylinderGeometry(.08, .12, h, 6), matte(0x7cbc5c), 0, h / 2, 0, 1, 1, 1, one); for (let n = 0; n < 5; n++) { const a = n / 5 * TAU; mesh(round, matte(tint), Math.sin(a) * .55 * s, .3 * s, Math.cos(a) * .55 * s, .46 * s, .1, .5 * s, cup).rotation.set(-.5, a, 0, 'YXZ'); } mesh(new THREE.ConeGeometry(.3 * s, .7 * s, 8).rotateX(Math.PI), matte(tint), 0, 0, 0, 1, 1, 1, cup); mesh(round, matte(0xa83a20), 0, .26 * s, 0, .2 * s, .1, .2 * s, cup); const pearl = mesh(round, new THREE.MeshLambertMaterial({ color: 0xd8f4ff, emissive: 0x3a7a98 }), 0, .5 * s, 0, .2 * s, .2 * s, .2 * s, cup); pearl.name = 'Rain pearl'; return { one, cup, i }; });
    return (k, time, phase) => { for (const { one, cup, i } of flowers) { one.rotation.z = .04 * Math.sin(time * .9 + i); cup.rotation.set(.35 + .08 * Math.sin(time * 1.3 + i) + .55 * k * Math.sin(phase * .5 + i) ** 2, 0, .08 * Math.sin(time * 1.1 + i)); } };
  });
}
