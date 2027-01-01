import { paintCanvasTexture } from '../../core/geometry.js';
import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';

// The patterned floors of the garden (scenes 1 and 10), the tower clearing (2, 4 and 8)
// and the wood (3), like the valley's (valley-land.js): one mesh whose triangles each have
// their own colour. Paths, soil, moss and sun patches are part of the pattern, so nothing
// flat lies on top of the grass.
const TOP = -.015; // just under the characters' feet and the thin things lying on the ground
const wobble = (x, z) => Math.sin(x * 1.3 + z * .7) * .5 + Math.sin(z * 1.9 - x * .4) * .5;
/** A colour made `k` times as bright. */
const shade = (hex, k) => [16, 8, 0].reduce((sum, bit) => sum + (Math.min(255, Math.round((hex >> bit & 255) * k)) << bit), 0);

/** Fine light and dark strokes over the painted triangles, so the ground holds up close by (null without a canvas). */
function groundGrain(THREE, repeat) {
  const texture = paintCanvasTexture(THREE, globalThis.document, 128, 128, (ink, w, h) => {
    ink.fillStyle = '#f4f4f0';
    ink.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const x = hash2(i, 1) * w, y = hash2(2, i) * h, long = 2 + hash2(i, 5) * 5, dark = hash2(i, 9) < .6;
      ink.strokeStyle = dark ? `rgba(120,118,96,${.1 + hash2(i, 3) * .16})` : 'rgba(255,255,255,.5)';
      // Drawn again across the edges, so the tile repeats without a seam.
      for (const ox of [0, -w, w]) for (const oy of [0, -h, h]) {
        ink.beginPath();
        ink.moveTo(x + ox, y + oy);
        ink.lineTo(x + ox + (hash2(i, 7) - .5) * 3, y + oy - long);
        ink.stroke();
      }
    }
  });
  if (!texture) return null;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  return texture;
}

/** Builds a floor from `tint`; `size` and `segments` as in createPatternGround. */
function floor(THREE, parent, name, tint, size, segments, height) {
  const ground = createPatternGround(THREE, { size, segments, tint, height, y: TOP, name });
  ground.material.map = groundGrain(THREE, size / 2.4);
  ground.receiveShadow = true;
  parent.add(ground);
  return ground;
}

/** Grass in broad drifts of `greens`, with a few daisies and clover leaves near the middle. */
function meadow(greens, daisy, clover) {
  return (x, z, h) => {
    if (Math.hypot(x, z) < 20) {
      if (h < .025) return daisy;
      if (h < .055) return clover;
    }
    return pickTone(greens, waves(x * 1.5, z * 1.5) + (h - .5) * .5);
  };
}

//   x, z, half-width, height, half-depth, middle colour
const HILLS = [[-24, -22, 16, 6, 10, 0x7f9668], [2, -30, 22, 8, 12, 0x738c62], [26, -18, 14, 6.5, 10, 0x86986a],
  [30, 10, 14, 5, 12, 0x7b9265], [6, 30, 20, 6, 10, 0x87996b], [-26, 18, 16, 6, 12, 0x7c9366]];
/** The garden's rolling hill over (x, z): its height above the floor and its colour. */
export function hillAt(x, z) {
  let best = { height: 0, tone: 0 };
  for (const [hx, hz, w, h, d, tone] of HILLS) {
    const q = ((x - hx) / w) ** 2 + ((z - hz) / d) ** 2;
    const height = q < 1 ? h * Math.sqrt(1 - q) - 1.2 : 0;
    if (height > best.height) best = { height, tone };
  }
  return best;
}

/** The cottage's yard, its lane, the soil inside the witch's `wall`, and hills all round. */
export function addGardenGround(THREE, parent, { wall, cottage, lane }) {
  const grass = meadow([0x688150, 0x728b56, 0x7d965c, 0x8aa163], 0xe6dcc0, 0x9bb46c);
  return floor(THREE, parent, 'Garden ground', (x, z, h) => {
    if (x > wall.left && x < wall.right && z < wall.front && z > wall.back) {
      if (h < .07) return 0x7b8450; // weeds between the beds
      return pickTone([0x5f503c, 0x6a5a44, 0x74634b, 0x7d6b50], waves(x * 3, z * 3) + (h - .5) * .6);
    }
    const way = distanceToPath(lane, x, z) + .14 * wobble(x, z);
    if (way < .75) return pickTone([0xa88f69, 0xb39a72, 0xbda67e], h);
    if (way < 1.15 && h < .45) return 0x98946a;
    const hill = hillAt(x, z);
    if (hill.height > 0) return shade(hill.tone, .88 + .2 * waves(x * 1.6, z * 1.6) + (h - .5) * .14);
    if (Math.hypot(x - cottage.x, z - cottage.z) < 2.9 + .3 * wobble(x, z)) return h < .45 ? 0x958f64 : 0x868f5c; // trodden
    return grass(x, z, h);
  }, 96, 144, (x, z) => hillAt(x, z).height);
}

/** The forest's ground rises gently outside the clearing. */
export function clearingHeight(x, z) {
  const k = Math.max(0, Math.min(1, (Math.hypot(x, z) - 25) / 20));
  return k * k * (3 - 2 * k) * (3.4 + 3 * waves(x * .5, z * .5));
}

/**
 * The tower's clearing. `grass` is the middle green of the time of day (dusk and night are
 * darker, and everything else follows it), `moss` the darker patches; `tower` stands on
 * worn earth, and `stream` (a polyline, or nothing) has damp banks. `height` shapes the floor.
 */
export function addClearingGround(THREE, parent, { grass, moss, tower, stream, height = clearingHeight }) {
  const day = (grass >> 8 & 255) / 0x9c;
  const lawn = meadow([.88, .96, 1.04, 1.13].map(k => shade(grass, k)), shade(0xe8e2c4, day), shade(0xa2bd78, day));
  const earth = [0x94835f, 0xa08e68, 0x8b8a5c].map(tone => shade(tone, day));
  const needles = [0x7d7a50, 0x6f7a4c, 0x87805a].map(tone => shade(tone, day));
  const mosses = [shade(moss, .94), shade(moss, 1.06)];
  return floor(THREE, parent, 'Clearing ground', (x, z, h) => {
    if (stream && distanceToPath(stream, x, z) < 1.5 + .2 * wobble(x, z)) return shade(moss, .82 + .2 * h);
    const foot = Math.hypot(x - tower.x, z - tower.z);
    // Bare earth at the foot, and a trodden way to the spot below the window.
    if (foot < 2.4 + .3 * wobble(x, z)) return pickTone(earth, h);
    if (z > tower.z && Math.hypot(x - tower.x, (z - tower.z - 3) * .7) < 1.5 + .3 * wobble(x, z) && h < .5) return pickTone(earth, h * 2);
    if (Math.hypot(x, z) > 16 + wobble(x, z) && h < .5) return pickTone(needles, h * 2); // under the pines
    if (waves(x * 4 + 9, z * 4) > .7) return pickTone(mosses, h);
    return lawn(x, z, h);
  }, 100, 144, height);
}

/** The forest floor: the `road` (polylines), the stream's banks, moss, old leaves and sunlit grass. */
export function addWoodsGround(THREE, parent, { road, streamZ, width, height }) {
  const grass = meadow([0x6b8b50, 0x759556, 0x809f5f, 0x8dab67], 0xeee8cc, 0xa3c274);
  return floor(THREE, parent, 'Forest floor', (x, z, h) => {
    const bank = Math.abs(z - streamZ(x)) - width / 2;
    if (bank < .45 + .15 * wobble(x, z)) return h < .5 ? 0x7d7a56 : 0x6d7450; // damp earth
    const way = Math.min(...road.map(line => distanceToPath(line, x, z))) + .12 * wobble(x, z);
    if (way < .8) return pickTone([0xb0976f, 0xbba27a, 0xc6af88], h);
    if (way < 1.2 && h < .45) return 0x9c9a68;
    if (bank < 1 + .2 * wobble(x, z)) return h < .5 ? 0x628449 : 0x6b8d4e; // lush grass at the water
    const light = waves(x * 4.4 - 5, z * 4.4 + 2);
    if (light > .72 && Math.hypot(x, z) < 13) return h < .5 ? 0xaac474 : 0xb4cc7e; // sun through the leaves
    if (light < .26) return pickTone([0x64804a, 0x5d7845, 0x86794f], hash2(z, x)); // moss and old leaves
    return grass(x, z, h);
  }, 100, 144, height);
}
