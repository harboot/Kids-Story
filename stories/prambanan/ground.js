import { createPatternGround, pickTone as pick, waves } from '../../core/terrain.js';

// Patterned ground for Prambanan's sets (user, 2026-12-20: "Beri motif juga untuk
// prambanan", as in The Ugly Duckling). Each set has one floor mesh from CORE's
// createPatternGround: every triangle takes its colour from the set's tint below (grass
// of several greens, flowers, gravel and sand paths, packed earth, work sites with stone
// chips, rice-field strips with their dikes, river banks, fallen frangipani). Paths, yards
// and fields are colours in that one surface, never flat slabs laid on top, so nothing
// z-fights. The floor sits a little below y = 0, under the props that stand on it.

export const GROUND_Y = -.015;

/** One patterned floor centred on (x, z), `size` wide, cells about .85 wide (at most 170 a side). */
export function createSetGround(THREE, parent, { size, tint, x = 0, z = 0, name = 'Ground' }) {
  const ground = createPatternGround(THREE, {
    size, segments: Math.min(170, Math.round(size / .85)), y: GROUND_Y, name,
    tint: (gx, gz, h) => tint(gx + x, gz + z, h),
  });
  ground.position.set(x, 0, z);
  parent.add(ground);
  return ground;
}

/** A soft, wavy edge in [-1, 1] so borders are not ruler-straight. */
const wobble = (x, z) => Math.sin(x * 1.3 + z * .7) * .5 + Math.sin(z * 1.9 - x * .4) * .5;
const inRect = (x, z, cx, cz, w, d, soft = 0) => Math.abs(x - cx) < w / 2 + soft && Math.abs(z - cz) < d / 2 + soft;

/** Grass of `tones`, with light flower speckles (`flowers`, rarest first) and slow patches. */
function grass(tones, flowers = []) {
  return (x, z, h) => {
    for (let i = 0; i < flowers.length; i++) if (h < .009 * (i + 1)) return flowers[i];
    return pick(tones, waves(x, z) + (h - .5) * .35);
  };
}

/** Earth of `tones`, with darker scuffs and light stone chips. */
const earth = (tones, scuff, chip) => (x, z, h) => h < .05 ? chip : h < .14 ? scuff : pick(tones, waves(x * 1.4, z * 1.4) + (h - .5) * .4);

/** Scene 1, the palace garden in the morning: fresh grass, the round dance floor, the path to the gate. */
export function morningTint(G) {
  const lawn = grass([0x7ba25a, 0x83aa61, 0x8bb268, 0x94ba70], [0xfbf4e2, 0xf2cf5e, 0xeaa2b4]);
  const sand = earth([0xd2bd92, 0xd9c59b, 0xe0cda5], 0xc3ac82, 0xeee0c2);
  const P = G.pool, F = G.floor;
  return (x, z, h) => {
    if (Math.hypot(x - F.x, z - F.z) < F.radius + .15 * wobble(x, z)) return sand(x, z, h);
    if (z < F.z && Math.abs(x - G.gate.x) < 1.35 + .1 * wobble(x, z)) return sand(x, z, h);
    if (inRect(x, z, P.x, P.z, P.width + 1.6, P.depth + 1.6, .2 * wobble(x, z))) return h < .5 ? 0x719750 : 0x7a9f57;
    if (G.trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 1.9) && h < .22) return h < .12 ? 0xfbf4e2 : 0xf2ccd2;
    return lawn(x, z, h);
  };
}

/** Scene 2, the palace courtyard on a warm day: the gravel court before the pendopo. */
export function proposalTint() {
  const lawn = grass([0x748c5a, 0x7b9360, 0x839a66, 0x8ba26c], [0xf3e9c8, 0xe9c84e]);
  const gravel = earth([0xbea47c, 0xc8ae86, 0xd0b690], 0xb0966f, 0xe0cca8);
  return (x, z, h) => inRect(x, z, 0, .2, 9.4, 12.4) ? gravel(x, z, h) : lawn(x, z, h);
}

/** Scene 3, the palace garden at dusk: sand paths, damp grass by the pool, fallen frangipani. */
export function gardenTint(G) {
  const lawn = grass([0x789256, 0x7f9a5d, 0x87a262, 0x8fa868], [0xf6efe0, 0xe8d070]);
  const sand = earth([0xc2aa82, 0xc9b28b, 0xd0ba94], 0xb49c76, 0xe2d2b0);
  const P = G.pool;
  return (x, z, h) => {
    if (inRect(x, z, 0, 1.9, 9, 2.2) || inRect(x, z, 0, -4.6, 2.2, 2.4)) return sand(x, z, h);
    if (inRect(x, z, P.x, P.z, P.width + 1.6, P.depth + 1.6, .2 * wobble(x, z))) return h < .5 ? 0x6e8a50 : 0x769254;
    if (G.trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 1.9) && h < .22) return h < .12 ? 0xf6efe0 : 0xf0c6cc;
    return lawn(x, z, h);
  };
}

/** Scene 4, the rocky hill at night: dark grass, moss and grey grit round the rocks. */
export function summonTint() {
  const lawn = grass([0x485846, 0x4f5f4c, 0x566650, 0x5c6c55], [0x8a9478]);
  return (x, z, h) => {
    const r = Math.hypot(x, (z + 1) * 1.2);
    if (r < 8 + wobble(x, z) && h < .16) return h < .08 ? 0x6a6e70 : 0x5e6264;
    if (h > .9) return 0x3f5040;
    return lawn(x, z, h);
  };
}

/** Scene 5, the midnight work site: trodden earth with stone chips in the wooded field. */
export function buildersTint() {
  const lawn = grass([0x63735a, 0x6b7b61, 0x738366, 0x7a8a6b], [0x9aa48a]);
  const site = earth([0x948a72, 0x9c927a, 0xa49a82], 0x857c66, 0xb4b0a8);
  return (x, z, h) => inRect(x, z, 2.85, -3.6, 20, 13.3, .35 * wobble(x, z)) ? site(x, z, h) : lawn(x, z, h);
}

/** Rice-field strips from x0 eastward, `width` wide, between z0 and z1, with dikes between them. */
function riceFields(x0, count, width, z0, z1, tones, dike) {
  return (x, z, h) => {
    const u = (x - x0) / width;
    if (u < 0 || u >= count || z < z0 || z > z1) return null;
    const f = u - Math.floor(u);
    if (f < .1 || z < z0 + .3 || z > z1 - .3) return dike;
    const row = tones[Math.floor(u) % tones.length];
    return h < .5 ? row[0] : row[1];
  };
}

/** Scene 6, the village at night: packed earth before the porch, rice fields to the east. */
export function worryTint(L) {
  const lawn = grass([0x475742, 0x4d5d48, 0x536350], [0x7a8670]);
  const fields = riceFields(8.8, 8, 2.6, -20, 20, [[0x56684c, 0x5a6c50], [0x4a5b43, 0x4e5f46]], 0x5e5a44);
  return (x, z, h) => {
    const field = fields(x, z, h);
    if (field) return field;
    if (Math.hypot(x - L.house.x, (z - L.house.z - 2.4) * 1.3) < 3.2 + .3 * wobble(x, z)) return h < .5 ? 0x5a5446 : 0x625b4c;
    return lawn(x, z, h);
  };
}

/** Scene 7, the village before dawn: the rice yard, the fields, scorched ground by the fires. */
export function dawnTint(L, yard) {
  const lawn = grass([0x58674c, 0x5f6e52, 0x667558], [0x8e9478]);
  const fields = riceFields(yard.x + 5, 6, 2.2, yard.z - 12, yard.z + 6, [[0x6a7a55, 0x6e7e58], [0x5d6d4c, 0x61714f]], 0x6e6650);
  const packed = earth([0xab9270, 0xb39a73, 0xbaa27c], 0x9a8466, 0xd8c79a);
  return (x, z, h) => {
    if (Math.hypot(x - L.fire.x, z - L.fire.z) < 2.6 + .4 * wobble(x, z)) return h < .45 ? 0x4e4a3e : 0x5a5444;
    const field = fields(x, z, h);
    if (field) return field;
    if (inRect(x, z, yard.x, yard.z, 4.2, 3, .3 * wobble(x, z))) return packed(x, z, h);
    return lawn(x, z, h);
  };
}

/** Scene 8, the temple field by the river: the work site and the river's grassy banks. */
export function fleeTint(L) {
  const lawn = grass([0x667254, 0x6d795c, 0x748062, 0x7a8668], [0xe8dcb8, 0xd8b84a]);
  const site = earth([0x928270, 0x9a8a74, 0xa2927c], 0x847462, 0xb6b0a8);
  return (x, z, h) => {
    const across = Math.abs(x - (L.river + 1.3 * Math.sin((z + 40) / 3.6 * .5)));
    if (across < 1.6) return h < .5 ? 0x4a6f74 : 0x527878; // the river bed
    if (across < 2.3 + .2 * wobble(x, z)) return h < .5 ? 0x76836a : 0x6e7b62; // the bank
    if (inRect(x, z, -1, -.6, 9, 8, .3 * wobble(x, z))) return site(x, z, h);
    return lawn(x, z, h);
  };
}

/** Scene 9, the Prambanan field at sunrise: dusty plazas before the temples, flowery grass. */
export function finaleTint() {
  const lawn = grass([0x7c885c, 0x849064, 0x8c986a, 0x94a070], [0xf4ecd0, 0xeac04a, 0xe8a0a8]);
  const dust = earth([0xa69379, 0xae9b81, 0xb6a389], 0x9a8870, 0xcabca4);
  const stone = earth([0x867c71, 0x8e8479, 0x968c81], 0x7a7066, 0xa8a096);
  return (x, z, h) => {
    if (inRect(x, z, 1.7, .9, 13.4, 10.2)) return dust(x, z, h);
    if (inRect(x, z, 4.42, -4.02, 17.8, 9.1)) return stone(x, z, h);
    return lawn(x, z, h);
  };
}

/** Scene 10, Prambanan today: tidy lawns, a pale stone path to the main temple and its plaza. */
export function todayTint(L) {
  const lawn = grass([0x86a05a, 0x8ea861, 0x97b069, 0xa0b871], [0xf6ecc8, 0xf0c54e]);
  const path = earth([0xc4b69a, 0xccbea2, 0xd4c6aa], 0xb4a68a, 0xe4dac4);
  const plaza = earth([0xa89c88, 0xb0a490, 0xb8ac98], 0x9a8e7c, 0xcac0ae);
  return (x, z, h) => {
    if (inRect(x, z, 0, L.main.z + .6, 25, 11.5)) return plaza(x, z, h);
    if (Math.hypot((x - .4) / 1.25, z + .3) < 3 + .12 * wobble(x, z)) return path(x, z, h);
    if (Math.abs(x) < 1.5 && z > L.main.z && z < 40) return path(x, z, h);
    return lawn(x, z, h);
  };
}
