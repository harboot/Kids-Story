import { createPatternGround, distanceToPath, hash2, pickTone, waves } from '../../core/terrain.js';

export { createPatternGround, distanceToPath, hash2, waves };

// Tints for the Monkey King's patterned floors (user, 2026-12-20: "dasar ... jangan terlalu
// polos 1 warna, berikan motif"). The builder, createPatternGround, is in core/terrain.js
// (shared with The Ugly Duckling): one flat mesh, every triangle coloured by a `tint`.

const pick = pickTone;

/**
 * Grass of Flower Fruit Mountain: patches of four greens, light clover speckles, darker
 * wet grass along the river and round the pool, a worn path up to the magic stone, and
 * an olive fringe under the cliffs.
 */
export function mountainGrassTint(layout) {
  const greens = [0x6fa84c, 0x7cb455, 0x86bf5c, 0x93c766];
  const pool = layout.pool;
  return (x, z, h) => {
    const r = Math.hypot(x, z);
    const wet = Math.min(distanceToPath(layout.river, x, z), Math.hypot(x - pool.x, z - pool.z) - pool.r + .4);
    if (wet < 1.25) return h < .5 ? 0x5a9044 : 0x649a4a;
    if (wet < 2) return h < .35 ? 0x5f9646 : pick(greens, waves(x, z) * .6);
    if (Math.abs(x) < .9 + .3 * Math.sin(z) && z > 1.2 && z < 7.6 && h < .75) return h < .3 ? 0xa4ad6e : 0x98a866;
    if (r > 17) return h < .5 ? 0x6e9a50 : 0x76a252;
    if (h < .045) return 0xb6d87a;
    if (h < .075) return 0xa2cc6a;
    return pick(greens, waves(x, z) + (h - .5) * .35);
  };
}

/**
 * The cave floor: rough flagstones round the throne, sandy rock patches elsewhere, moss
 * along the stream, wet stone by the curtain, darker toward the walls and a bright
 * pool of skylight in the middle.
 */
export function caveFloorTint(layout) {
  const sand = [0xab9f88, 0xb3a790, 0xb9ae98, 0xc2b8a2];
  const flags = [0xbfb49c, 0xcbc1aa, 0xb3a790];
  return (x, z, h) => {
    const r = Math.hypot(x, z);
    const stream = distanceToPath(layout.stream, x, z);
    if (stream < 1.3) return h < .55 ? 0x8f9a6c : 0x9aa476;
    const cu = layout.curtain;
    if (Math.abs(x - cu.x) < cu.width / 2 + 1 && z < cu.z + 2.4) return h < .5 ? 0x949c98 : 0x9ea6a0;
    if (r > 13.5) return h < .5 ? 0x8e8472 : 0x988e7a;
    // Flagstones in a ring round the throne: cells with darker grout between them.
    const tx = x - layout.throne.x, tz = z - layout.throne.z;
    if (Math.hypot(tx, tz * 1.2) < 5.4) {
      const u = (tx + .25 * Math.sin(tz * 1.3)) / 1.25, v = (tz + .25 * Math.sin(tx * 1.1)) / 1.25;
      const fu = u - Math.floor(u), fv = v - Math.floor(v);
      if (fu < .16 || fv < .16) return 0x857a66;
      return pick(flags, hash2(Math.floor(u), Math.floor(v)));
    }
    if (r < 5 && h < .4) return 0xcac0a8;
    if (h < .05) return 0x8a8070;
    return pick(sand, waves(x * 1.4, z * 1.4) + (h - .5) * .3);
  };
}
