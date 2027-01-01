import { addGroup } from '../../core/geometry.js';
import { hash2, pickTone, waves } from '../../core/terrain.js';
import { hillHeight } from './flora.js';
import { join, leafShape } from './leaves.js';

// What lies round the places of this story up to the horizon, in every season: woods on the
// hills, a far blue ridge, clouds that drift, and the grass and wild flowers of the meadow.
// Everything repeated many times is instanced, so each layer is one or two draw calls.

/** Instances of one geometry at `list` of [x, y, z, sx, sy, sz, yaw, colour]. */
export function scatter(THREE, parent, geometry, name, list) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), list.length);
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), color = new THREE.Color();
  list.forEach(([x, y, z, sx, sy, sz, yaw, tone], i) => {
    mesh.setMatrixAt(i, matrix.compose(at.set(x, y, z), turn.setFromAxisAngle(up, yaw), size.set(sx, sy, sz)));
    mesh.setColorAt(i, color.set(tone));
  });
  mesh.name = name;
  mesh.computeBoundingSphere();
  parent.add(mesh);
  return mesh;
}

/** Colours per season: round crowns, pointed firs, the far ridge, clouds (with their glow), grass and flowers. */
export const SEASONS = Object.freeze({
  summer: { crowns: [0x5d8a42, 0x6f9a4a, 0x7fae52, 0x8ab65a], firs: [0x45703f, 0x527c48], ridge: [0x8fb0b8, 0xa9c6cf], cloud: 0xffffff, glow: 0x6a7480, grass: [0x6f9a48, 0x7fac52, 0x90bb5c], blooms: [0xf6d24a, 0xffffff, 0xd0a0e8, 0xf29ab0] },
  golden: { crowns: [0x748c44, 0x86984c, 0x98a452, 0xa8a252], firs: [0x566e42, 0x637a48], ridge: [0xb0a48c, 0xc8b898], cloud: 0xffe6c4, glow: 0x6e5436, grass: [0x86964c, 0x98a656, 0xb0b262], blooms: [0xf6d24a, 0xfff0d0, 0xe8a04a] },
  autumn: { crowns: [0xc9782e, 0xd89a3a, 0xb8562a, 0xa8943e], firs: [0x4f6a42, 0x5c744a], ridge: [0x9a86a0, 0xb89aa8], cloud: 0xf6bfa0, glow: 0x7a4440, grass: [0x8c8a4c, 0xa09650, 0xb4a258], blooms: [0xd88a3a, 0xc86a3a, 0xe8c04a] },
  winter: { crowns: [0xdfe8f2, 0xeef3fa, 0xd2dce8, 0xf8fbff], firs: [0x54726a, 0x627f76], ridge: [0xb4c2d6, 0xcbd6e4], cloud: 0xf2f5fa, glow: 0x6e7888, grass: [0xb8b08c, 0xc8c0a0, 0xa8a080], blooms: [0xffffff] },
  spring: { crowns: [0x7ab452, 0x8cc45c, 0x9fd068, 0xf3c6d6, 0xfaeaf0], firs: [0x52864a, 0x609456], ridge: [0x94bcc8, 0xb0d2dc], cloud: 0xffffff, glow: 0x74808a, grass: [0x74b04a, 0x86c056, 0x9ace64], blooms: [0xffffff, 0xf6d24a, 0xf4a0c8, 0xa8a0f0] },
});

/**
 * Adds the surroundings. `hills` is the set's own list (flora.js addHills): the woods stand on
 * it. `open(x, z)` says where grass and flowers may grow and `woods(x, z)` where trees may
 * stand (default: everywhere beyond `from`); `sun` ([x, z]) keeps a gap before a low sun.
 * Returns `update(dt)`, which lets the clouds drift, and `reset()`.
 */
export function addNature(THREE, scene, kit, { season = 'summer', hills = [], open = () => true, woods = () => true, from = 17, trees = 420, grass = 1500, reach = 15, sun = null, cloudY = 26, tint = {} } = {}) {
  const tones = { ...SEASONS[season], ...tint }, nature = addGroup(THREE, scene, 'Far scenery'), update = { time: 0 };
  const sunny = sun && Math.atan2(sun[0], sun[1]);
  // Woods: crowns on trunks, pointed firs between them.
  const crowns = [], trunks = [], firs = [], snow = [];
  for (let i = 0; i < trees; i++) {
    const a = i * 2.39996, r = from + 27 * Math.sqrt((i + .5) / trees), x = Math.cos(a) * r, z = Math.sin(a) * r, h = hash2(x, z);
    if (waves(x * 2.3 + 3, z * 2.3) < .46 || Math.abs(x) > 48 || Math.abs(z) > 48 || !woods(x, z)) continue;
    if (sun && Math.abs(Math.atan2(Math.sin(Math.atan2(x, z) - sunny), Math.cos(Math.atan2(x, z) - sunny))) < .2) continue;
    const size = 1.15 + .9 * h, y = hillHeight(hills, x, z) - .25, tone = hash2(x + 3, z);
    if (hash2(z, x) < .68) {
      crowns.push([x, y + size * 1.75, z, size, size * 1.15, size, h * 6, pickTone(tones.crowns, tone)], [x + size * .55, y + size * 1.3, z + size * .3, size * .68, size * .7, size * .68, h * 9, pickTone(tones.crowns, (tone + .3) % 1)]);
      trunks.push([x, y + size * .5, z, .13 * size, size * 1.3, .13 * size, 0, 0x6a5846]);
    } else {
      firs.push([x, y + size * 1.1, z, size * .95, size * 1.9, size * .95, h * 6, pickTone(tones.firs, tone)], [x, y + size * 2.2, z, size * .65, size * 1.7, size * .65, h * 4, pickTone(tones.firs, 1 - tone)]);
      if (season === 'winter') snow.push([x, y + size * 2.5, z, size * .5, size * 1.2, size * .5, h * 4, 0xf8fbff]);
    }
  }
  const cone = new THREE.ConeGeometry(1, 1, 7);
  scatter(THREE, nature, leafShape(THREE, kit, 'lump'), 'Hill woods', crowns);
  scatter(THREE, nature, kit.trunk, 'Hill trunks', trunks);
  scatter(THREE, nature, cone, 'Hill firs', firs);
  if (snow.length) scatter(THREE, nature, cone, 'Snow on the firs', snow);

  // Two far ridges, paler behind, all round; they stand beyond the fog, already hazy.
  tones.ridge.forEach((tone, layer) => {
    const radius = 62 + layer * 12, out = [], count = 72;
    const top = k => { const a = (k % count) / count * Math.PI * 2; return 7 + layer * 4.5 + 3.4 * Math.sin(a * 5 + layer * 2) + 2.2 * Math.sin(a * 11 + 1.3) + 1.6 * hash2(k % count, layer * 9 + 1); };
    const at = (k, y) => [Math.sin(k / count * Math.PI * 2) * radius, y, Math.cos(k / count * Math.PI * 2) * radius];
    for (let k = 0; k < count; k++) { const a = at(k, -3), b = at(k + 1, -3), c = at(k, top(k)), d = at(k + 1, top(k + 1)); out.push(...a, ...c, ...b, ...b, ...c, ...d); }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    geometry.computeVertexNormals();
    const ridge = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: tone, fog: false }));
    ridge.name = 'Far ridge';
    nature.add(ridge);
  });

  // Clouds in heaps, lit from above.
  const puffs = [];
  for (let i = 0; i < 9; i++) {
    const a = i * .7 + .3, far = 56 + (i % 3) * 7, s = .8 + (i % 4) * .2, y = cloudY + (i * 5) % 11;
    if (sun && Math.abs(Math.atan2(Math.sin(a - sunny), Math.cos(a - sunny))) < .3) continue;
    for (const [px, py, r] of [[-5, -.4, 1.8], [-2.2, .4, 2.6], [1.2, .8, 3.1], [4.4, 0, 2.3], [7, -.5, 1.4]])
      puffs.push(new THREE.IcosahedronGeometry(r * s, 1).scale(1.3, .62, .9).translate(px * s, py * s, 0).rotateY(a).translate(Math.sin(a) * far, y, Math.cos(a) * far));
  }
  const clouds = new THREE.Mesh(join(THREE, puffs), new THREE.MeshLambertMaterial({ color: tones.cloud, emissive: tones.glow, fog: false, flatShading: true }));
  clouds.name = 'Clouds';
  scene.add(clouds);

  // Grass tufts and drifts of wild flowers near the story.
  const tufts = [], stems = [], heads = [], hearts = [];
  for (let i = 0; i < grass; i++) {
    const a = i * 2.39996, r = 1.6 + reach * Math.sqrt((i + .5) / grass), h = hash2(i, 7), x = Math.cos(a) * r + (h - .5) * .6, z = Math.sin(a) * r + (hash2(7, i) - .5) * .6;
    if (!open(x, z)) continue;
    const drift = waves(x * 3 + 4, z * 3);
    if (season !== 'winter' && drift > .6 && h < .42) {
      const height = .16 + .2 * h;
      stems.push([x, height / 2, z, .016, height, .016, 0, 0x587a42]);
      heads.push([x, height, z, .085, .07, .085, h * 6, pickTone(tones.blooms, (waves(x * 2 - 9, z * 2) - .2) * 1.7)]);
      hearts.push([x, height + .012, z, .024, .02, .024, 0, 0xe8b23a]);
    } else if (h < .55) tufts.push([x, -.02, z, 1, .6 + h, 1, h * 40, pickTone(tones.grass, hash2(x, z))]);
  }
  scatter(THREE, nature, leafShape(THREE, kit, 'tuft'), 'Grass tufts', tufts);
  if (heads.length) {
    scatter(THREE, nature, kit.box, 'Flower stems', stems);
    scatter(THREE, nature, leafShape(THREE, kit, 'bloom'), 'Wild flower heads', heads);
    scatter(THREE, nature, kit.facet, 'Flower hearts', hearts);
  }
  return {
    nature, clouds,
    update(dt) { update.time += dt; clouds.rotation.y = update.time * .0035; },
    reset() { update.time = 0; clouds.rotation.y = 0; },
  };
}

/** Butterflies that flutter over `spots` of [x, z, colour]: `update(dt)` and `reset()`. */
export function addButterflies(THREE, scene, kit, spots) {
  const flies = spots.map(([x, z, color], i) => {
    const fly = addGroup(THREE, scene, 'Fluttering butterfly', x, .6, z);
    kit.mesh(kit.box, kit.matte(0x3a3030), 0, 0, 0, .02, .02, .14, fly);
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, fly, 'Small butterfly wing');
      kit.mesh(kit.round, kit.matte(color), side * .07, 0, .03, .07, .008, .06, wing);
      kit.mesh(kit.round, kit.matte(color), side * .055, 0, -.045, .05, .008, .045, wing);
      return wing;
    });
    return { fly, wings, x, z, i };
  });
  let time = 0, beat = 0;
  const show = () => flies.forEach(({ fly, wings, x, z, i }) => {
    // They wander, and every now and then rest on a flower with slow wings.
    const a = time * (.5 + i * .07) + i * 2.1, r = .6 + .25 * Math.sin(time * .31 + i);
    fly.position.set(x + Math.cos(a) * r, .62 + .22 * Math.sin(time * 1.1 + i * 1.7), z + Math.sin(a * 1.3) * r);
    fly.rotation.y = -a;
    wings.forEach((wing, k) => { wing.rotation.z = (k ? 1 : -1) * (.5 + .6 * Math.sin(beat + i)); });
  });
  return { update(dt) { time += dt; beat += dt * 9; show(); }, reset() { time = beat = 0; show(); } };
}

/** Swallows that sweep in wide figures of eight high over `center`: dark wings, a forked tail, a few beats and a long glide. */
export function addSwallows(THREE, scene, kit, { center = [0, 5.5, 0], reach = [9, 6], count = 3, color = 0x2f4a78, belly = 0xfff4e6 } = {}) {
  const blade = kit.swallowWing ??= (() => {
    const wing = new THREE.BufferGeometry();
    wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .07, .26, .02, .03, 0, 0, -.07, .26, .02, .03, .56, 0, -.2, 0, 0, -.07], 3));
    wing.computeVertexNormals();
    return wing;
  })();
  const paint = kit.swallowPaint ??= new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true });
  const birds = Array.from({ length: count }, (_, i) => {
    const bird = addGroup(THREE, scene, 'Swallow');
    kit.mesh(kit.round, paint, 0, 0, 0, .05, .045, .17, bird);
    kit.mesh(kit.round, kit.matte(belly), 0, -.018, .03, .042, .036, .12, bird);
    for (const side of [-1, 1]) kit.mesh(blade, paint, side * .01, 0, -.13, side * .28, 1, .9, bird).rotation.y = side * -.9;
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, bird, 'Swallow wing');
      kit.mesh(blade, paint, 0, .01, .02, side, 1, 1, wing);
      return { wing, side };
    });
    return { bird, wings, i };
  });
  const spot = a => [center[0] + reach[0] * Math.sin(a), center[1] + .9 * Math.sin(a * 1.7), center[2] + reach[1] * Math.sin(a * 2) * .6];
  let time = 0;
  const show = () => birds.forEach(({ bird, wings, i }) => {
    const a = time * (.3 + i * .025) + i * 2.3, here = spot(a), next = spot(a + .03);
    bird.position.set(...here);
    bird.rotation.set(0, Math.atan2(next[0] - here[0], next[2] - here[2]), .4 * Math.sin(a * 2), 'YXZ');
    const beating = Math.max(0, Math.sin(time * 1.1 + i * 2)) ** .5;
    for (const { wing, side } of wings) wing.rotation.z = side * (.12 + .55 * beating * Math.sin(time * 11 + i));
  });
  show();
  return { update(dt) { time += dt; show(); }, reset() { time = 0; show(); } };
}
