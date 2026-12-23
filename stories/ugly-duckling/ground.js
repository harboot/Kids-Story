import { createPatternGround, distanceToPath, hash2, pickTone as pick, waves } from '../../core/terrain.js';

// Patterned ground for The Ugly Duckling's outdoor sets (user, 2026-12-20: "tanah rumput
// warnanya dibuat beragam, berpola ... per segitiga dalam satu mesh"). Every set has one
// floor mesh from CORE's createPatternGround: each triangle takes its colour from the
// set's tint below (grass of several greens, clover and flower speckles, worn paths,
// dirt, mud rims and wet banks, fallen leaves, snow drifts). Patches, paths and rims are
// colours in that one surface, never flat pieces laid on top, so nothing z-fights.
// The floor sits a little below y = 0 (where the old base box's top was), under water
// pieces and the small props that stand on it.

export const GROUND_Y = -.015;
const ellipse = (x, z, cx, cz, rx, rz) => Math.hypot((x - cx) / rx, (z - cz) / rz);

/** One patterned floor for a set: `size` wide, cells about .85 wide. */
export function createSetGround(THREE, parent, { size, tint, height, hole, y = GROUND_Y, name = 'Ground' }) {
  const ground = createPatternGround(THREE, { size, segments: Math.round(size / .85), tint, height, hole, y, name });
  parent.add(ground);
  return ground;
}

/** A soft, wavy edge in [-1, 1] so patch borders are not perfect circles. */
const wobble = (x, z) => Math.sin(x * 1.3 + z * .7) * .5 + Math.sin(z * 1.9 - x * .4) * .5;

/** Scenes 1 and 2, the moat bank on an early summer morning. */
export function moatTint(M, moatEdge) {
  const greens = [0x7aa452, 0x83ac58, 0x8cb45e, 0x96bc64];
  return (x, z, h) => {
    const edge = moatEdge(z), bank = x - edge;
    if (x < edge - M.water.width - .4) return h < .5 ? 0x6e9a4c : 0x76a050; // the far bank
    if (bank < .3) return h < .5 ? 0x5e7a5a : 0x667f5e; // the moat's bed under the water
    if (bank < 1.1) return h < .45 ? 0x6a9448 : 0x729c4c; // wet grass along the bank
    const nest = Math.hypot(x - M.nest.x, z - M.nest.z);
    if (nest < M.nest.r + .7 + .2 * wobble(x, z)) return h < .5 ? 0xa8a46a : 0x9ea062; // trodden round the nest
    // The worn path from the nest down to the water.
    if (distanceToPath([[-1, .85], [-3.6, 1.5]], x, z) < .35 + .12 * wobble(x, z) && h < .8) return h < .4 ? 0xb9a77c : 0xaf9e74;
    if (Math.hypot(x, z) > 20) return pick([0x76a050, 0x7ea652, 0x86a858], waves(x, z) + (h - .5) * .3);
    if (h < .03) return 0xf2f0e6; // daisies
    if (h < .05) return 0xb4d47e; // clover
    return pick(greens, waves(x, z) + (h - .5) * .35);
  };
}

/** Scene 3, the farmyard at hot midday: trodden dirt in the middle, grass round it. */
export function yardTint(Y) {
  const grass = [0x86a852, 0x8fb058, 0x98b862, 0xa2c06a];
  const dirt = [0xbe9f6e, 0xc6aa78, 0xceb482, 0xd6be8c];
  const P = Y.pond;
  return (x, z, h) => {
    const pond = ellipse(x, z, P.x, P.z, P.rx + .35, P.rz + .35);
    if (pond < 1) return h < .5 ? 0x7a6a4a : 0x726244; // muddy pond bed and rim
    if (pond < 1.18) return h < .5 ? 0x7c9a4c : 0x86a052; // lush grass by the pond
    const pen = Math.hypot(x - Y.pen.x, z - Y.pen.z);
    if (pen < 2 + .15 * wobble(x, z)) return h < .35 ? 0x7a5a3e : pick([0x8a6a4a, 0x92724e], h); // the pig pen's mud
    // The sunny path in from the gate.
    if (distanceToPath([Y.gate, [Y.gate[0] * .45, Y.gate[1] * .45]], x, z) < .55 + .15 * wobble(x, z)) return h < .5 ? 0xdcc8a0 : 0xd2bf96;
    const r = Math.hypot(x, z), rim = 8.6 + .6 * wobble(x, z);
    if (r < rim - .8) {
      if (h < .025) return 0xf0d890; // spilled grain
      if (h < .1) return 0xb89c6a; // darker scuffs
      return pick(dirt, waves(x * 1.3, z * 1.3) + (h - .5) * .4);
    }
    if (r < rim + .6) return h < .5 ? pick(dirt, h * 2) : 0x9eaa62; // dirt fading into the grass
    if (Math.abs(r - Y.fence) < .5) return h < .5 ? 0x7c9c4c : 0x84a252; // long grass along the fence
    if (h < .03) return 0xf2e070; // dandelions
    return pick(grass, waves(x, z) + (h - .5) * .35);
  };
}

/** Scene 4, the reed marsh in golden late afternoon. */
export function marshTint(M) {
  const greens = [0x84a056, 0x8ca85c, 0x96ae62, 0xa0b468];
  return (x, z, h) => {
    let pool = Infinity;
    for (const [px, pz, rx, rz] of M.pools) pool = Math.min(pool, ellipse(x, z, px, pz, rx + .35, rz + .35));
    if (pool < 1) return h < .5 ? 0x6a5e44 : 0x73664a; // muddy rims and beds
    const soft = .12 * wobble(x, z) + (h - .5) * .2; // ragged, not stepped, borders
    if (pool + soft < 1.22) return h < .5 ? 0x748c4a : 0x7c924e; // wet ground by the water
    for (const [cx, cz] of M.clumps) if (Math.hypot(x - cx, z - cz) < .8 + .3 * wobble(x, z) && h < .55) return h < .28 ? 0x76844a : 0x7e8c4e; // damp under the reeds
    if (Math.hypot(x, z) > 20) return pick([0x7c9050, 0x849654, 0x8c9a58], waves(x, z) + (h - .5) * .3);
    if (h < .05) return 0xb4ae66; // sun-dried sedge
    if (h < .07) return 0xa8b46a;
    return pick(greens, waves(x * 1.1, z * 1.1) + (h - .5) * .35);
  };
}

/** Scenes 6 and 7, the lake shore: autumn leaves, or winter snow. */
export function lakeTint(L, winter) {
  const [cx, cz] = L.center, [rx, rz] = L.radius;
  const trees = [...L.willows, ...L.alders];
  const nearTree = (x, z) => trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 3.2);
  if (winter) {
    const snow = [0xe8eef6, 0xeff3f9, 0xf5f8fc, 0xfbfcff];
    return (x, z, h) => {
      const lake = ellipse(x, z, cx, cz, rx + .6, rz + .6);
      if (lake < 1) return h < .5 ? 0xd6dee8 : 0xdce3ec; // frozen rim and ice bed
      if (lake < 1.08 && h < .12) return 0xa8a284; // dry grass poking through at the edge
      if (nearTree(x, z)) return h < .4 ? 0xd8e0ec : pick(snow, h); // blue shade under the trees
      if (h < .1) return 0xdde5f0; // drift shadows
      return pick(snow, waves(x * .8, z * .8) + (h - .5) * .4);
    };
  }
  const grass = [0x84844c, 0x8c8a52, 0x949058, 0x9c965c];
  const leaves = [0xc8862e, 0xa8a04a, 0xb8602a, 0xd29a3a];
  return (x, z, h) => {
    const lake = ellipse(x, z, cx, cz, rx + .6, rz + .6);
    if (lake < 1) return h < .5 ? 0x6e6044 : 0x76684a; // muddy, stony rim
    if (lake < 1.1) return h < .5 ? 0x7a7a46 : 0x84804a; // damp grass at the water
    const fall = nearTree(x, z) ? .3 : .05 + .2 * Math.max(0, waves(x * 1.6, z * 1.6) - .55);
    if (h < fall) return leaves[Math.floor(hash2(x * 3.1, z * 2.3) * leaves.length)];
    return pick(grass, waves(x, z) + (h - .5) * .35);
  };
}

/** Scene 8, the spring meadow: fresh greens, flowers, petals under the apple trees. */
export function orchardTint(O, brook) {
  const greens = [0x84bc56, 0x8cc45c, 0x96cc62, 0x9fd068];
  const P = O.lake, K = O.knoll, B = O.barn;
  const trees = [...O.trees, [O.shaker.x, O.shaker.z]];
  return (x, z, h) => {
    const lake = ellipse(x, z, P.x, P.z, P.rx + .6, P.rz + .6);
    if (lake < 1) return h < .5 ? 0x7a8a54 : 0x72824e; // the lake's grassy mud rim
    if (lake < 1.12 || distanceToPath(brook, x, z) < .75) return h < .5 ? 0x74aa4c : 0x7cb250; // lush banks
    // Trodden straw and earth before the barn's open doors (east).
    if (Math.abs(z - B.z) < 1.5 + .3 * wobble(x, z) && x > B.x + 1.6 && x < B.x + 4.2) return h < .5 ? 0xc4b47a : 0xb8a870;
    if (trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 2) && h < .3) return h < .15 ? 0xf6d4de : 0xeec2d0; // fallen blossom
    const knoll = Math.hypot(x - K.x, z - K.z) < K.r;
    if (h < .025) return 0xf6f2e2; // daisies
    if (h < .045) return 0xeee070; // buttercups
    return pick(knoll ? greens.slice(1) : greens, waves(x, z) + (h - .5) * .35);
  };
}

/** Scenes 9 and 10, the park lawn: mown stripes, clover, a damp edge round the lake. */
export function parkTint(PK, brook) {
  const [cx, cz] = PK.center, [rx, rz] = PK.radius;
  return (x, z, h) => {
    if (Math.abs(x - brook.x) < brook.w / 2 + .1 && Math.abs(z - brook.z) < brook.d / 2 + .1) return 0x4a7a6a; // the brook's bed
    if (ellipse(x, z, cx, cz, rx + .5, rz + .5) < 1.12) return h < .5 ? 0x78b04e : 0x80b852; // damp grass at the water
    if (Math.hypot(x - PK.bench.x, z - PK.bench.z) < 1.5 + .2 * wobble(x, z)) return h < .5 ? 0xc8b88a : 0xbeae80; // worn by the bench
    if (h < .02) return 0xf8f4e8; // daisies
    if (h < .04) return 0xb2de7e; // clover
    const stripe = Math.floor((x + .3 * Math.sin(z * .15)) / 2.2) & 1;
    const tones = stripe ? [0x88c858, 0x8ecc5c, 0x94d060] : [0x7ebe52, 0x84c256, 0x8ac65a];
    return pick(tones, waves(x * 1.2, z * 1.2) + (h - .5) * .3);
  };
}
