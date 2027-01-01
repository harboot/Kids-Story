import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createFigureHead } from './figure-head.js';
import { TAU, blend, darker, ellipsoid, join, lighter, outline, rgb, rounded, surface, sweep, unit } from './sculpt.js';
import * as THREE from '../../vendor/three.module.min.js';

// Everyone in The Little Mermaid (user, 2026-12-23: "make the NPCs better"): the Universal
// Humanoid's rig, proportions and poses with sculpted bodies, faces, hair and clothes of the
// story's own. One mesh per joint and part, coloured at every point, so a dressed person
// costs about 20 draws instead of 70. `fine` builds the same person smooth, for AR.
// Shapes are written for the canonical 1.82 m humanoid, in the space of the joint named,
// and scaled to the character as core/humanoid/character-builder.js scales its own parts.

/** Scales of the canonical parts for one character (as in the character builder). */
function partScales({ body, face }, dimensions) {
  const height = dimensions.height / 1.82, hip = dimensions.hipWidth / .206, feet = dimensions.footLength / .25;
  const arm = body.armThickness * height, leg = body.legThickness * height, hand = body.handSize * height, head = body.headSize * height, deep = body.chestDepth * height;
  return {
    hips: [hip, height, deep], spine: [body.waistWidth * height, height, deep], chest: [body.chestScale * height, height, deep],
    neck: [body.neckThickness * height, height, body.neckThickness * height], head: [face.headWidth * head, head, face.headDepth * head],
    Shoulder: [arm, dimensions.upperArmLength / .285, arm], Elbow: [arm, dimensions.forearmLength / .248, arm], Wrist: [hand, hand, hand],
    Hip: [leg, dimensions.thighLength / .389, leg], Knee: [leg, dimensions.shinLength / .388, leg], Ankle: [feet, body.footHeight * height, feet],
  };
}

// Outlines of the trunk: [y, half-width, half-depth, forward].
const TRUNK = {
  female: {
    hips: [[-.13, .12, .08], [-.07, .17, .104], [.01, .165, .11], [.08, .136, .1], [.13, .118, .093], [.18, .109, .09]],
    spine: [[-.06, .164, .092], [.04, .158, .09], [.12, .17, .098], [.216, .19, .112]],
    chest: [[-.1, .156, .1, .002], [-.03, .168, .113, .012], [.04, .184, .124, .024], [.09, .194, .122, .02], [.14, .196, .106, .004], [.19, .14, .076, -.002], [.22, .078, .06, 0], [.25, .056, .052, 0]],
  },
  male: {
    hips: [[-.12, .13, .08], [-.061, .18, .106], [.02, .176, .112], [.1, .166, .108], [.18, .16, .107]],
    spine: [[-.06, .162, .108], [.045, .162, .112], [.13, .174, .12], [.216, .186, .121]],
    chest: [[-.09, .177, .116], [-.02, .188, .126, .002], [.09, .216, .132, .004], [.15, .216, .114], [.2, .134, .08], [.225, .078, .066], [.25, .058, .056]],
  },
};
const PLEATS = 13;
/** A gown from the waist to the ground, at the hips. */
const GOWN = [[-.76, .275, .33], [-.55, .225, .275], [-.3, .175, .21], [-.1, .162, .155], [.02, .142, .124], [.1, .122, .103], [.18, .111, .096]];
const TUNIC = [[-.27, .188, .18], [-.15, .18, .152], [-.05, .17, .126], [.05, .146, .11], [.12, .128, .1], [.18, .113, .096]];
const pleated = (rows, depth = .07) => {
  const low = rows[0][0], high = rows.at(-1)[0];
  return outline(rows, (a, y) => 1 + depth * Math.min(1, Math.max(0, (high - .06 - y) / (high - low))) * Math.cos(PLEATS * a));
};

/**
 * A dress skirt as a mesh geometry of its own (the scene may flare it): `rows` as above,
 * pleats that deepen toward the hem, a soft change of colour, a band and little shells.
 */
export function dressSkirt(rows, { color, low = color, trim, fine = false }) {
  const at = pleated(rows, .06), hem = rows[0][0], top = rows.at(-1)[0], nu = PLEATS * (fine ? 12 : 4), from = rgb(color), to = rgb(low), edge = rgb(trim);
  const angle = u => (u - .5) * TAU;
  const parts = [surface(nu, fine ? 26 : 9, (u, v) => at(angle(u), hem + (top - hem) * v), (u, v) => blend(blend(to, from, Math.min(1, v * 1.5)), [0, 0, 0], (1 - v) * .09 * (1 - Math.cos(PLEATS * angle(u))))),
    surface(nu, 1, (u, v) => at(angle(u), hem + .075 + .02 * v, .006), edge),
    surface(nu, fine ? 6 : 3, (u, v) => { const p = at(angle(u), hem, .012 * Math.cos(v * TAU)); return [p[0], p[1] + .016 * Math.sin(v * TAU), p[2]]; }, edge),
    surface(nu, fine ? 6 : 3, (u, v) => { const p = at(angle(u), top - .035, .01 + .012 * Math.cos(v * TAU)); return [p[0], p[1] + .024 * Math.sin(v * TAU), p[2]]; }, edge)];
  for (let i = 0; i < PLEATS; i++) {
    const a = i / PLEATS * TAU, out = [Math.sin(a), 0, Math.cos(a)];
    parts.push(ellipsoid(at(a, hem + .15, .006), [.022, .026, .01], lighter(edge, .4), { nu: fine ? 14 : 6, nv: fine ? 8 : 3, frame: [[out[2], 0, -out[0]], [0, 1, 0], out] }));
  }
  return join(parts);
}

/**
 * Builds a person. `config` is a Universal Humanoid config; `costume` adds what the config
 * cannot say (all optional): `mermaid` (shell top, pearls), `gown`, `tunic`, `skirt` (a skirt mesh is added by the caller),
 * `apron`, `sash`, `belt`, `coat` (tails, lapels), `buttons`, `epaulettes`, `crossBelts`,
 * `collar`, `bow`, `stripes`, `shawl`, `necklace`, `trim`; for the head: `hat`, `flower`,
 * `starfish`, `ribbon`, `crown`, `glasses`, `earrings`, `beard`. Colours are 0xrrggbb.
 * The character gets `life(dt)`: blinking and hair that swings a little.
 */
export function createFigure(config, costume = {}, { fine = false, pilot = false } = {}) {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: pilot ? .68 : .78, flatShading: !fine && !pilot, side: THREE.DoubleSide });
  const n = (coarse, smooth) => fine ? smooth : pilot ? Math.min(smooth, Math.ceil(coarse * 1.25)) : coarse;
  const blob = (at, size, color, options) => ellipsoid(at, size, color, { nu: n(8, 20), nv: n(5, 12), ...options });
  const tube = (points, width, thick, color, options) => sweep(points, width, thick, color, { nu: n(5, 12), nv: n(6, 24), ...options });
  let scales, paint, head;
  const prepare = context => {
    if (scales) return;
    scales = partScales(context.config, context.rig.spec.dimensions);
    const { palette } = context;
    paint = Object.fromEntries(Object.entries(palette).map(([role, color]) => [role, rgb(color)]));
    paint.trim = rgb(costume.trim ?? palette.darkRust);
  };
  function put(context, joint, parts, name, position = [0, 0, 0]) {
    const scale = scales[joint.replace(/^(left|right)/, '')];
    return context.mesh(joint, join(parts), material, { name, scale, position: position.map((v, i) => v * scale[i]) });
  }
  /** A closed band of an outline between two heights. */
  const wrap = (at, low, high, color, { off = 0, nu = n(14, 56), nv = n(5, 20) } = {}) => surface(nu, nv, (u, v) => at((u - .5) * TAU, low + (high - low) * v, off), color);
  /** A rounded cord round an outline at the height `y(a)`. */
  const cord = (at, y, r, color, { off = 0, nu = n(16, 72) } = {}) => surface(nu, n(4, 8), (u, v) => {
    const a = (u - .5) * TAU, p = at(a, y(a), off + r * Math.cos(v * TAU));
    return [p[0], p[1] + r * Math.sin(v * TAU), p[2]];
  }, color);
  /** A round limb down the joint's -y: rows as the trunk's. */
  const limb = (rows, color, { nu = n(9, 28), nv = n(6, 22), off = 0, ruffle } = {}) => surface(nu, nv, (u, v) => outline(rows, ruffle)(u * TAU, rows[0][0] + (rows.at(-1)[0] - rows[0][0]) * v, off), color, { caps: true });
  const outward = a => { const out = [Math.sin(a), 0, Math.cos(a)]; return [[out[2], 0, -out[0]], [0, 1, 0], out]; };

  const female = config.body?.preset === 'female';
  const trunk = TRUNK[female ? 'female' : 'male'];
  const at = { hips: outline(trunk.hips), spine: outline(trunk.spine), chest: outline(trunk.chest) };
  const top = config.clothing?.top?.style ?? 'jacket', bottom = config.clothing?.bottom?.style ?? 'trousers', shoes = config.clothing?.footwear?.style ?? 'boots';
  const bare = top === 'sleeveless_vest' || top === 'bare';
  const skirtRows = costume.gown ? GOWN : costume.tunic ? TUNIC : null;

  function buildHips(context) {
    prepare(context);
    const parts = [], color = skirtRows ? rgb(costume.gown ?? costume.tunic) : null;
    if (!costume.mermaid && !costume.skirt) parts.push(surface(n(14, 48), n(5, 16), (u, v) => at.hips((u - .5) * TAU, -.12 + .24 * v), paint.pants, { caps: true }));
    parts.push(wrap(at.hips, costume.mermaid ? .02 : .06, .18, paint.rust, { off: .005 }));
    if (costume.mermaid) { // petals of her top lie over the first scales of the tail
      for (let row = 0; row < 2; row++) for (let i = 0; i < 14; i++) {
        const a = (i + row / 2) / 14 * TAU, frame = outward(a);
        parts.push(blob(at.hips(a, .035 - row * .055, .014 - row * .004), [.034, .052, .009], row ? paint.trim : lighter(paint.rust, .18), { frame, nu: n(6, 16), nv: n(4, 8) }));
      }
      parts.push(cord(at.hips, () => .075, .009, paint.gold, { off: .008 }));
    }
    if (color) {
      const skirt = pleated(skirtRows), low = skirtRows[0][0], shade = darker(color, .28), nu = PLEATS * n(3, 11);
      parts.push(surface(nu, n(6, 22), (u, v) => skirt((u - .5) * TAU, low + (.18 - low) * v, .004), (u, v) => blend(color, shade, (1 - v) * (.5 - .5 * Math.cos(PLEATS * (u - .5) * TAU)))));
      parts.push(wrap(skirt, low + .002, low + .045, paint.trim, { off: .008, nu, nv: 1 }));
      if (costume.apron) {
        const long = costume.gown ? -.5 : -.2, cloth = rgb(costume.apron);
        parts.push(surface(n(8, 30), n(5, 20), (u, v) => { const k = u * 2 - 1; return skirt(k * (.55 + .2 * v), .1 + (long - .1 + .06 * Math.abs(k) ** 4) * v, .014); }, cloth, { wrap: false }));
        parts.push(tube([-1, -.5, 0, .5, 1].map(k => skirt(k * .7, long + .035 + .05 * k ** 4, .016)), () => .007, () => .005, paint.trim, { centre: [0, long, 0] }));
      }
    } else if (costume.apron) {
      parts.push(surface(n(8, 30), n(5, 20), (u, v) => { const p = at.hips((u * 2 - 1) * .8, Math.max(-.1, .14 - .42 * v), .016); return [p[0], .14 - .42 * v, p[2] + .05 * v]; }, rgb(costume.apron), { wrap: false }));
    }
    if (costume.belt || costume.sash) {
      const color2 = rgb(costume.belt ?? costume.sash);
      parts.push(wrap(at.hips, .085, .135, color2, { off: .014, nv: 1 }));
      const [x, y, z] = at.hips(0, .11, .016);
      if (costume.belt) parts.push(blob([x, y, z], [.03, .026, .01], paint.gold));
      else for (const s of [-1, 1]) { // the sash's bow
        parts.push(blob([s * .045, y, z + .004], [.042, .024, .014], color2));
        parts.push(tube([[s * .01, y, z], [s * .035, y - .08, z + .02], [s * .05, y - .17, z + .024]], v => .01 + .012 * v, () => .005, color2));
      }
    }
    if (costume.coat) for (const s of [-1, 1]) // the coat's skirts, open in front
      parts.push(surface(n(8, 30), n(4, 14), (u, v) => {
        const a = s * (.42 + (Math.PI - .44) * u), p = at.hips(a, Math.max(-.07, .16 - .36 * v), .016 + .05 * v);
        return [p[0], .16 - .36 * v * (.8 + .2 * u), p[2]];
      }, (u, v) => v > .86 ? paint.trim : paint.rust, { wrap: false }));
    if (parts.length) put(context, 'hips', parts, 'hips');
  }

  function buildTorso(context) {
    prepare(context);
    const spine = [wrap(at.spine, -.06, .216, paint.rust)], chest = [];
    const neckline = a => costume.mermaid || costume.lowNeck ? .128 + .018 * Math.cos(a * 2) - .02 * Math.exp(-((a / .5) ** 2)) : .222;
    chest.push(wrap(at.chest, -.09, .25, paint.skin, { off: -.004 }));
    chest.push(surface(n(16, 60), n(8, 26), (u, v) => { const a = (u - .5) * TAU; return at.chest(a, -.1 + (neckline(a) + .1) * v, .003); }, (u, v) => {
      if (costume.stripes) return Math.floor(v * 7) % 2 ? rgb(costume.stripes) : paint.rust;
      return paint.rust;
    }));
    const front = (x, y, off) => at.chest(x / .19, y, off), low = (x, y, off) => at.spine(x / .165, y, off);
    if (costume.mermaid) {
      // Rows of shell petals over the top, a scalloped neckline, pearls and a starfish.
      for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) {
        const a = (i + row / 2) / 12 * TAU, frame = outward(a), tint = blend(paint.rust, paint.trim, row * .28);
        chest.push(blob(at.chest(a, .075 - row * .055, .006), [.05, .042, .009], lighter(tint, .08), { frame, nu: n(6, 18), nv: n(3, 9) }));
      }
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; chest.push(blob(at.chest(a, neckline(a), .005), [.02, .018, .009], paint.trim, { frame: outward(a), nu: n(5, 14), nv: n(3, 8) })); }
      for (const s of [-1, 1]) chest.push(tube([[s * .13, .12, .105], [s * .148, .165, .06], [s * .142, .178, 0], [s * .142, .165, -.055], [s * .13, .12, -.092]], () => .014, () => .006, paint.trim, { centre: [s * .12, .1, 0] }));
      chest.push(...star(at.chest(0, .1, .02), .036, rgb(0xffc46b)));
    }
    if (costume.necklace) for (let i = 0; i < 18; i++) { // pearls, lower in front
      const a = i / 18 * TAU, r = i ? .0095 : .014;
      chest.push(blob(at.chest(a, .19 - .028 * Math.cos(a), .008), [r, r, r], rgb(costume.necklace), { nu: n(6, 12), nv: n(4, 8) }));
    }
    if (costume.coat) { // lapels over a light shirt front
      chest.push(surface(n(5, 14), n(6, 20), (u, v) => { const y = -.08 + .3 * v; return front((u * 2 - 1) * (.012 + .05 * v), y, .007); }, rgb(costume.coat), { wrap: false }));
      for (const s of [-1, 1]) chest.push(tube([0, .33, .66, 1].map(v => front(s * (.02 + .055 * v), -.08 + .28 * v, .012)), v => .01 + .022 * Math.sin(Math.PI * v), () => .007, paint.trim, { centre: [0, .06, 0] }));
    }
    if (costume.buttons) for (const s of costume.coat || costume.oneRow ? [0] : [-1, 1]) {
      const color = rgb(costume.buttons), size = [.0125, .0125, .008];
      for (let i = 0; i < 4; i++) chest.push(blob(front(s * (.045 + i * .007), -.06 + i * .06, .011), size, color, { nu: n(6, 14), nv: n(3, 8) }));
      for (let i = 0; i < 2; i++) spine.push(blob(low(s * .042, .03 + i * .065, .008), size, color, { nu: n(6, 14), nv: n(3, 8) }));
    }
    if (costume.braidRows) for (let i = 0; i < 4; i++) // gold cords between the two rows of buttons
      chest.push(tube([-1, 0, 1].map(k => front(k * (.045 + i * .007), -.06 + i * .06 - .008 * (1 - k * k), .01)), () => .005, () => .004, paint.gold, { centre: [0, 0, 0], nv: n(3, 14) }));
    if (costume.epaulettes) for (const s of [-1, 1]) {
      const color = rgb(costume.epaulettes);
      chest.push(blob([s * .185, .182, 0], [.056, .013, .052], color, { frame: [unit([1, -.35 * s, 0]), unit([.35 * s, 1, 0]), [0, 0, 1]] }));
      for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.6; chest.push(tube([[s * (.19 + .052 * Math.cos(a)), .172, .052 * Math.sin(a)], [s * (.2 + .058 * Math.cos(a)), .13, .06 * Math.sin(a)]], () => .008, () => .008, lighter(color, .15), { nu: n(4, 8), nv: n(2, 8) })); }
    }
    const strap = (color, s, half) => { // a broad band from one shoulder to the other side of the waist, front and back
      for (const side of [0, Math.PI]) {
        const path = (v, k) => { const x = s * (1 - 2 * v) * .13, y = .165 - .26 * v + k * half; return at.chest(side ? Math.PI - x / .19 : x / .19, y, .012); };
        chest.push(surface(n(8, 26), n(1, 4), (u, v) => path(u, v * 2 - 1), color, { wrap: false }));
      }
    };
    if (costume.ribbonSash) strap(rgb(costume.ribbonSash), 1, .03);
    if (costume.crossBelts) for (const s of [-1, 1]) strap(rgb(costume.crossBelts), s, .02);
    if (costume.apron && costume.bib !== false) chest.push(surface(n(6, 20), n(4, 14), (u, v) => front((u * 2 - 1) * .1, -.1 + .2 * v, .013), rgb(costume.apron), { wrap: false }));
    if (costume.collar) { // a wide, scalloped collar
      const color = rgb(costume.collar);
      chest.push(surface(n(20, 90), n(3, 10), (u, v) => {
        const a = (u - .5) * TAU, y = .222 - (.062 + .012 * Math.cos(a * 10)) * v;
        return at.chest(a, y, .008 + .007 * v);
      }, color));
    }
    if (costume.bow) { // a bow at the neck
      const color = rgb(costume.bow), [, y, z] = at.chest(0, .195, .016);
      for (const s of [-1, 1]) chest.push(blob([s * .034, y, z], [.032, .022, .012], color));
      chest.push(blob([0, y, z + .006], [.012, .014, .011], darker(color, .2)));
    }
    if (costume.kerchief) { // a sailor's neckerchief
      const color = rgb(costume.kerchief);
      chest.push(cord(at.chest, a => .2 - .02 * Math.cos(a), .017, color, { off: .008 }));
      for (const s of [-1, 1]) chest.push(tube([front(s * .008, .175, .016), front(s * .022, .13, .02), front(s * .038, .08, .018)], v => .01 + .012 * v, () => .005, color));
    }
    if (costume.shawl) { // a soft shawl round the shoulders, crossed in front
      const color = rgb(costume.shawl), edge = lighter(color, .35);
      chest.push(surface(n(20, 80), n(4, 14), (u, v) => {
        const a = (u - .5) * TAU, drop = .15 + .035 * Math.cos(a * 9) * v + .05 * Math.max(0, -Math.cos(a)), y = .215 - drop * v;
        const [x, , z] = at.chest(a, Math.max(.02, y), .012 + .012 * v);
        return [x * (1 + .16 * v), y, z];
      }, (u, v) => v > .8 ? edge : color));
      chest.push(blob(at.chest(0, .15, .035), [.024, .024, .013], paint.gold));
    }
    put(context, 'spine', spine, 'waist');
    put(context, 'chest', chest, 'top');
  }

  /** A five-armed starfish facing front. */
  function star([x, y, z], size, color) {
    const parts = [blob([x, y, z], [size * .42, size * .42, size * .24], lighter(color, .3))];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + i / 5 * TAU, c = Math.cos(a), s = Math.sin(a);
      parts.push(blob([x + c * size * .55, y + s * size * .55, z], [size * .52, size * .2, size * .17], color, { frame: [[c, s, 0], [-s, c, 0], [0, 0, 1]], nu: n(6, 14), nv: n(4, 8) }));
    }
    return parts;
  }

  function buildNeck(context) {
    prepare(context);
    put(context, 'neck', [surface(n(10, 28), n(3, 12), (u, v) => { const a = u * TAU, r = .055 + .012 * (1 - v) ** 2 - .004 * Math.sin(Math.PI * v); return [r * Math.sin(a), -.06 + .17 * v, r * Math.cos(a)]; }, paint.skin)], 'neck');
  }

  function buildArm(context, _build, side) {
    const slim = female ? .84 : 1, m = rows => rows.map(([y, w, d, z = 0]) => [y, w * slim, d * slim, z]);
    const skinArm = m([[-.31, .052, .054], [-.24, .061, .064], [-.12, .07, .07], [-.03, .076, .075], [.03, .064, .066], [.065, .03, .032]]);
    const upper = [], lower = [], sleeve = paint.rust;
    if (bare || top === 't_shirt') {
      upper.push(limb(skinArm, paint.skin));
      if (!bare) {
        const cap = m([[-.15, .086, .086], [-.09, .09, .09], [-.02, .09, .087], [.03, .074, .071], [.066, .036, .038]]);
        upper.push(limb(cap, sleeve), limb(m([[-.165, .089, .089], [-.15, .091, .091], [-.135, .089, .089]]), costume.stripes ? rgb(costume.stripes) : paint.trim, { nv: 2 }));
      }
      lower.push(limb(m([[-.268, .032, .033], [-.21, .04, .042], [-.09, .059, .06], [-.01, .057, .058], [.035, .044, .046]]), paint.skin));
      if (costume.bangles) { // pearls on her wrist, a gold band on her arm
        for (let i = 0; i < n(8, 14); i++) { const a = i / n(8, 14) * TAU; lower.push(blob([Math.sin(a) * .04, -.222, Math.cos(a) * .041], [.0115, .0115, .0115], rgb(costume.bangles), { nu: n(5, 10), nv: n(3, 7) })); }
        upper.push(limb(m([[-.2, .073, .074], [-.187, .077, .078], [-.174, .074, .075]]), paint.gold, { nv: n(2, 6) }));
      }
    } else {
      const puff = costume.gown || costume.tunic ? 1.12 : 1;
      upper.push(limb(m([[-.312, .054, .058], [-.26, .06, .064], [-.15, .073, .076], [-.05, .088 * puff, .087 * puff], [.015, .082 * puff, .078 * puff], [.066, .038, .04]]), sleeve));
      lower.push(limb(m([[-.2, .049, .049], [-.13, .058, .06], [-.05, .063, .064], [.01, .06, .062], [.045, .044, .046]]), sleeve));
      lower.push(limb(m([[-.226, .05, .05], [-.21, .061, .061], [-.17, .063, .063], [-.158, .056, .056]]), paint.trim, { nv: n(3, 10) }));
      lower.push(limb(m([[-.27, .032, .033], [-.2, .038, .039]]), paint.skin, { nv: 2 }));
      if (costume.lace) lower.push(limb(m([[-.25, .056, .056], [-.222, .048, .048]]), rgb(costume.lace), { nu: n(14, 48), nv: n(1, 4), ruffle: a => 1 + .1 * Math.cos(a * 7) }));
      if (costume.buttons) lower.push(blob([(side === 'left' ? 1 : -1) * .054 * slim, -.185, .022], [.01, .01, .01], rgb(costume.buttons), { nu: 6, nv: 4 }));
    }
    put(context, `${side}Shoulder`, upper, 'upper arm');
    put(context, `${side}Elbow`, lower, 'forearm');
  }

  function buildHand(context, _build, side) {
    const s = side === 'left' ? 1 : -1, skin = costume.gloves ? rgb(costume.gloves) : paint.skin, tip = costume.gloves ? skin : blend(skin, paint.warm, .4);
    const parts = [blob([0, -.043, .003], [.037, .05, .021], skin), limb([[-.03, .028, .022], [.012, .031, .031]], skin, { nv: 2 })];
    // Four gently curled fingers and a thumb, bent toward the palm (+z).
    [[-.026, .044], [-.009, .052], [.009, .049], [.025, .038]].forEach(([x, long]) => parts.push(
      tube([[s * x, -.07, .003], [s * x * 1.1, -.082 - long * .5, .006], [s * x * 1.12, -.08 - long, .02]], rounded(.0098, .15, .3), rounded(.0095, .15, .3), (u, v) => v > .75 ? tip : skin, { nv: n(3, 14) })));
    parts.push(tube([[-s * .026, -.022, .007], [-s * .047, -.047, .017], [-s * .05, -.075, .027]], rounded(.0112, .15, .3), rounded(.0105, .15, .3), skin, { nv: n(3, 14) }));
    put(context, `${side}Wrist`, parts, 'hand');
  }

  function buildLeg(context, _build, side) {
    const shorts = bottom !== 'trousers', slim = female ? .92 : 1, m = rows => rows.map(([y, w, d, z = 0]) => [y, w * slim, d * slim, z]);
    const thigh = [], shin = [];
    if (shorts) {
      thigh.push(limb(m([[-.42, .052, .055, .006], [-.36, .061, .063, .007], [-.2, .076, .079], [-.05, .09, .094]]), paint.skin));
      thigh.push(limb(m([[-.24, .1, .102], [-.15, .098, .101], [-.03, .098, .101], [.03, .092, .096], [.07, .078, .082]]), paint.pants));
      thigh.push(limb(m([[-.247, .101, .103], [-.232, .105, .107], [-.217, .101, .103]]), paint.seam, { nv: 2 }));
      shin.push(limb(m([[-.4, .036, .038], [-.29, .047, .049, -.006], [-.16, .064, .064, -.013], [-.05, .058, .062, .003], [.05, .05, .054, .007]]), paint.skin));
    } else {
      thigh.push(limb(m([[-.41, .057, .063], [-.33, .067, .071], [-.19, .083, .087], [-.06, .095, .1], [.03, .088, .097], [.075, .072, .083]]), paint.pants));
      shin.push(limb(m([[-.375, .05, .053], [-.3, .054, .056], [-.17, .063, .066, -.007], [-.06, .067, .068], [.04, .054, .058]]), paint.pants));
      if (shoes !== 'boots') shin.push(limb(m([[-.384, .056, .058], [-.365, .06, .062], [-.345, .057, .059]]), paint.seam, { nv: 2 }));
      if (costume.stripe) for (const [part, low, high, x] of [[thigh, -.36, -.02, .084], [shin, -.33, -.02, .06]]) // a stripe down the outside
        part.push(tube([low, (low + high) / 2, high].map((y, i) => [(side === 'left' ? 1 : -1) * (x + [-.017, 0, .012][i]) * slim, y, 0]), () => .005, () => .014, rgb(costume.stripe)));
    }
    if (shoes === 'boots') {
      shin.push(limb(m([[-.4, .053, .057], [-.33, .058, .061, -.002], [-.23, .069, .071, -.006]]), paint.boot));
      shin.push(limb(m([[-.25, .07, .072, -.006], [-.235, .078, .08, -.006], [-.2, .08, .082, -.006], [-.185, .072, .075, -.006]]), rgb(costume.cuffs ?? '#6b4a34'), { nv: n(3, 10) }));
    } else if (shorts && shoes === 'shoes') shin.push(limb(m([[-.4, .042, .044], [-.31, .05, .052, -.006], [-.29, .055, .057, -.006], [-.275, .05, .052, -.006]]), rgb(0xfafafa), { nv: n(3, 10) })); // white socks
    put(context, `${side}Hip`, thigh, 'thigh');
    put(context, `${side}Knee`, shin, 'shin');
  }

  function buildFoot(context, _build, side) {
    const parts = [], shell = (rows, color, nv) => parts.push(surface(n(12, 32), nv ?? n(4, 14), (u, v) => outline(rows)(u * TAU, rows[0][0] + (rows.at(-1)[0] - rows[0][0]) * v), color, { caps: true }));
    if (shoes === 'boots' || shoes === 'shoes') {
      const low = shoes === 'boots' ? -.106 : -.095;
      shell([[low, .066, .122, .058], [low + .026, .07, .127, .058]], paint.sole, 1);
      shell([[low + .02, .068, .124, .058], [low + .05, .069, .118, .054], [-.02, .058, .085, .028], [.045, .05, .057, .002]], paint.boot);
      if (shoes === 'shoes') parts.push(blob([0, low + .068, .098], [.026, .012, .02], costume.buckles ? rgb(costume.buckles) : lighter(paint.boot, .25)));
      else parts.push(limb([[-.008, .058, .07, .014], [.002, .06, .072, .012], [.012, .057, .066, .008]], darker(paint.boot, .3), { nv: 2 }));
    } else {
      if (shoes === 'sandals') {
        shell([[-.055, .066, .124, .058], [-.04, .069, .128, .058]], paint.sole, 1);
        for (const [z, r] of [[.105, .06], [.03, .056]]) parts.push(tube([-1, -.5, 0, .5, 1].map(k => [k * r, -.03 + .05 * Math.sqrt(1 - .9 * k * k), z]), () => .013, () => .005, paint.boot, { centre: [0, -.04, z] }));
      }
      shell([[-.045, .055, .105, .045], [-.02, .056, .1, .044], [.008, .047, .075, .022], [.045, .04, .046]], paint.skin);
      for (let i = 0; i < 5; i++) parts.push(blob([(side === 'left' ? 1 : -1) * (i - 2) * .021, -.031, .148 - .011 * i], [i ? .011 : .014, .013, .018], blend(paint.skin, paint.warm, .3), { nu: n(5, 12), nv: n(3, 7) }));
    }
    put(context, `${side}Ankle`, parts, 'foot');
  }

  const sculpt = { material, n, blob, tube, put, star };
  const hide = { leg() {}, foot() {} };
  const character = createHumanoidCharacter(config, { hooks: { parts: {
    hips: buildHips, torso: buildTorso, neck: buildNeck,
    head(context) { prepare(context); head = createFigureHead(context, { costume, female, paint, fine, ...sculpt }); head.buildFace(); },
    hair() { head.buildHair(); },
    arm: buildArm, hand: buildHand, leg: buildLeg, foot: buildFoot,
    ...(costume.mermaid ? hide : {}),
  } } });
  character.life = (dt, asleep) => head.life(dt, asleep);
  return character;
}
