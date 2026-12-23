import { RAD, TAU, blend, curve, darker, ellipsoid, lighter, rgb, rounded, surface, sweep, unit } from './sculpt.js';

// Faces, hair and headwear for the people of figure.js, in the space of the head joint
// (canonical 1.82 m humanoid: the skull is about .27 high, its middle .125 above the joint).
const MID = [0, .125, 0];
const EYE = { x: .053, y: .115, yaw: .34 };
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Where the hair begins: elevation in degrees at each angle from the front.
const HAIRLINE = {
  long: curve([[0, 42], [30, 38], [55, 24], [80, 2], [100, -12], [130, -36], [180, -52]]),
  short: curve([[0, 40], [30, 37], [55, 27], [76, 6], [90, 0], [110, -16], [140, -34], [180, -40]]),
};

export function createFigureHead(context, { costume, female, paint, fine, n, blob, tube, put, star }) {
  const { config } = context, { style } = config.hair, { face } = config;
  const jaw = female ? .26 : .2, hair = paint.hair, light = blend(paint.hair, [1, 1, 1], .3), dark = darker(paint.hair, .32);
  const strand = k => blend(hair, k > 0 ? light : dark, Math.min(1, Math.abs(k)) * .8);
  /** The skin at angle `a` (0 in front, + to the character's left) and elevation `f`, `off` above it. */
  function headAt(a, f, off = 0) {
    const s = Math.sin(f), c = Math.cos(f), below = Math.max(0, -s);
    return [(.132 * (1 - jaw * below ** 1.3) + off) * c * Math.sin(a), MID[1] + (.137 + off) * s, (.12 * (1 - .1 * below) + off) * c * Math.cos(a) + .005 * below];
  }
  /** The point of the face at (x, y), `off` in front of the skin. */
  function faceAt(x, y, off = 0) {
    const f = Math.asin(Math.max(-1, Math.min(1, (y - MID[1]) / .137))), rim = headAt(Math.PI / 2, f)[0];
    const [, , z] = headAt(Math.asin(Math.max(-1, Math.min(1, x / rim))), f);
    return [x, y, z + off];
  }
  /** Directions on the head at (a, f): sideways, up and outward. */
  function headFrame(a, f) {
    const e = .01, side = unit(sub(headAt(a + e, f), headAt(a - e, f))), out = unit(cross(side, sub(headAt(a, f + e), headAt(a, f - e))));
    return [side, unit(cross(out, side)), out];
  }
  let eyes, mane, time = Math.random() * 4, open = 1;

  function buildFace() {
    const parts = [], blush = blend(paint.skin, rgb(0xf0766e), female ? .5 : .3);
    parts.push(surface(n(24, 72), n(16, 48), (u, v) => headAt((u - .5) * TAU, (v * .985 + .0075 - .5) * Math.PI), (u, v) => {
      const [x, y, z] = headAt((u - .5) * TAU, (v - .5) * Math.PI);
      return blend(paint.skin, blush, z > 0 ? Math.exp(-(((Math.abs(x) - .076) / .027) ** 2) - ((y - .075) / .021) ** 2) : 0);
    }, { caps: true }));
    const size = face.noseSize * (female ? 1 : 1.2);
    parts.push(blob(faceAt(0, .085, .005), [.0125 * size, .0105 * size, .013 * size], blend(paint.skin, paint.warm, .7)));
    parts.push(blob(faceAt(0, .104, 0), [.008 * size, .024, .008], paint.skin));
    for (const s of [-1, 1]) {
      parts.push(blob(headAt(s * 91 * RAD, -9 * RAD, .005), [.015, .033, .021], paint.skin));
      parts.push(blob(headAt(s * 85 * RAD, -9 * RAD, .015), [.006, .02, .011], blend(paint.skin, paint.innerEar, .5)));
      // Brows: soft arches, fuller on the men.
      const thick = female ? .0048 : .0072;
      parts.push(tube([[.029, .160], [.044, .168], [.062, .168], [.079, .158]].map(([x, y]) => faceAt(s * x, y, .004)), v => thick * Math.sqrt(Math.max(.05, 1 - v * .85)), () => .004, darker(paint.brow, .3), { centre: MID }));
      if (costume.earrings) parts.push(blob(headAt(s * 88 * RAD, -26 * RAD, .02), [.011, .013, .011], rgb(costume.earrings)));
    }
    // The mouth: a warm smile, or a small calm line.
    const smile = face.mouthShape === 'smile', half = smile ? .031 : .02, lift = smile ? .0135 : .002, lip = blend(paint.mouth, rgb(0xc8525a), .55);
    parts.push(tube([-1, -.6, -.2, .2, .6, 1].map(k => faceAt(half * k, .051 + lift * k * k, .0015)), rounded(.0044, .25, .25), rounded(.0042, .25, .25), lip, { centre: MID, nv: n(8, 28) }));
    if (smile) parts.push(blob(faceAt(0, .0435, .001), [.013, .0045, .004], blend(lip, paint.skin, .45)));
    if (config.face.facialHair !== 'none') {
      const beard = blend(rgb(config.face.facialHairColor ?? config.hair.color), [1, 1, 1], .06);
      for (const s of [-1, 1]) parts.push(tube([faceAt(s * .003, .067, .008), faceAt(s * .024, .066, .01), faceAt(s * .046, .056, .009)], rounded(.0115, .3, .8), rounded(.009, .3, .8), beard, { centre: MID }));
      if (config.face.facialHair === 'beard') for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
        const a = (i / 8 - .5) * 2.5 * (1 - row * .16);
        if (row === 0 && Math.abs(a) < .55) continue; // clear of the mouth
        parts.push(blob(headAt(a, (-34 - row * 17) * RAD, .006), [.026, .03, .017], row % 2 ? beard : lighter(beard, .12), { frame: headFrame(a, (-34 - row * 17) * RAD) }));
      }
    }
    if (costume.glasses) {
      const gold = rgb(costume.glasses);
      for (const s of [-1, 1]) {
        const [x, y, z] = faceAt(s * .053, .11, .022);
        parts.push(tube(Array.from({ length: 13 }, (_, i) => [x + .034 * Math.cos(i / 12 * TAU), y + .034 * Math.sin(i / 12 * TAU), z - .006 * Math.cos(i / 12 * TAU) * s]), () => .0032, () => .0032, gold, { nv: n(12, 40), nu: n(4, 8) }));
        parts.push(tube([[x + s * .034, y + .008, z - .006], headAt(s * 62 * RAD, -2 * RAD, .012), headAt(s * 88 * RAD, 2 * RAD, .012)], () => .003, () => .003, gold, { centre: MID, nu: 4 }));
      }
      parts.push(tube([faceAt(-.02, .112, .018), faceAt(0, .117, .024), faceAt(.02, .112, .018)], () => .003, () => .003, gold, { centre: MID, nu: 4 }));
    }
    put(context, 'head', parts, 'face');

    // Both eyes in one mesh whose origin is on their middle line, so scaling y blinks.
    const pair = [], iris = rgb(face.eyeColor), scale = face.eyeSize / 1.2, white = rgb(0xfffaf4), ink = rgb(0x2a1d1c);
    for (const s of [-1, 1]) {
      const [cx, , cz] = faceAt(s * EYE.x, EYE.y, 0), c = Math.cos(s * EYE.yaw), d = Math.sin(s * EYE.yaw), frame = [[c, 0, -d], [0, 1, 0], [d, 0, c]];
      const at = (x, y, z) => [cx + frame[0][0] * x * scale + frame[2][0] * z, y * scale, cz + frame[0][2] * x * scale + frame[2][2] * z];
      const ball = (x, y, z, w, h, t, color, nu = 10, nv = 6) => pair.push(ellipsoid(at(x, y, z), [w * scale, h * scale, t], color, { nu: n(nu, nu * 3), nv: n(nv, nv * 3), frame }));
      const look = -s * .0035; // a little toward each other: she looks at the reader
      ball(0, 0, 0, .0262, female ? .0295 : .0262, .0095, white);
      ball(look, 0, .0062, .0188, .0216, .0062, iris);
      ball(look, .003, .0084, .0138, .016, .0048, darker(iris, .3));
      ball(look, 0, .0116, .0098, .0122, .0038, ink);
      ball(look - .006, .0085, .0144, .0056, .006, .0022, [1, 1, 1], 6, 4);
      ball(look + .0062, -.0085, .0138, .0027, .003, .0016, [1, 1, 1], 5, 3);
      const lid = Array.from({ length: 7 }, (_, i) => { const a = (14 + i * 25.3) * RAD; return at(.0275 * Math.cos(a), (female ? .0305 : .0272) * Math.sin(a), .0068); });
      pair.push(tube(lid, rounded(.0036, .3, .3), rounded(.0036, .3, .3), female ? ink : darker(paint.brow, .3), { nu: n(4, 8), nv: n(8, 28) }));
      if (female) for (const [deg, long] of [[22, .0115], [44, .01], [64, .0075]]) {
        const a = deg * RAD, x = s * .0275 * Math.cos(a), y = .0305 * Math.sin(a);
        pair.push(tube([at(x, y, .007), at(x + s * long * .7, y + long * .5, .009), at(x + s * long, y + long, .009)], v => .0027 * (1 - v * .8), v => .0027 * (1 - v * .8), ink, { nu: n(3, 6), nv: n(2, 6) }));
      }
    }
    eyes = put(context, 'head', pair, 'eyes', [0, EYE.y, 0]);
  }

  function buildHair() {
    const parts = [], loose = [];
    const long = !['short', 'side_parted', 'buzz_cut', 'bald'].includes(style), line = long ? HAIRLINE.long : HAIRLINE.short;
    if (style !== 'bald') {
      const waves = fine ? 24 : 6, volume = style === 'buzz_cut' ? .35 : 1;
      parts.push(surface(n(24, 144), n(8, 28), (u, v) => {
        const a = (u - .5) * TAU, low = line(Math.abs(a) / RAD)[0] * RAD, f = Math.PI / 2 + (low - Math.PI / 2) * (.01 + .99 * v);
        const edge = smooth((1 - v) / .1), back = Math.max(0, -Math.cos(a)), comb = (fine ? .0024 : .0032) * Math.sin(a * waves + v * 4) * Math.min(1, v * 2.5);
        return headAt(a, f, -.003 + edge * volume * (.018 + .01 * (1 - v) + .014 * back * Math.sin(Math.PI * v) + comb));
      }, (u, v) => strand(Math.sin((u - .5) * TAU * waves + v * 4) * Math.min(1, v * 2.5) * .7), { caps: true }));
    }
    const taper = (wide, start = .3) => v => wide * Math.min(1, start + v * 3) * Math.sqrt(Math.max(.01, 1 - v ** 3));
    const lock = (points, wide, thick, list = parts, tint = 0) => list.push(tube(points, taper(wide), taper(thick), (u, v) => strand(tint + .8 * Math.cos(u * TAU * n(2, 6) + v * 5)), { nu: n(6, 24), nv: n(7, 36), centre: [0, .08, -.01], ridges: fine ? .1 : 0 }));
    const on = (s, list) => list.map(([a, f, off]) => headAt(s * a * RAD, f * RAD, off));
    if (long) for (const s of [-1, 1]) {
      // Locks sweep from the parting past the temples to behind the ears.
      lock([...on(s, [[4, 74, .018], [18, 58, .021], [37, 43, .021], [60, 24, .019], [79, 2, .019], [91, -24, .02]]), [s * .135, .02, -.005]], .026, .014, parts, .15);
      lock(on(s, [[9, 80, .016], [34, 64, .023], [62, 44, .024], [87, 20, .023], [105, -4, .022], [116, -30, .02]]), .03, .016);
      lock(on(s, [[12, 51, .012], [24, 40, .016], [40, 27, .015], [54, 12, .015], [62, -4, .018]]), .0095, .007, parts, .3);
    } else if (style === 'short' || style === 'side_parted') {
      const part = style === 'side_parted' ? -26 : -8; // a tuft of fringe, brushed to one side
      for (let i = 0; i < 6; i++) {
        const a = part + i * 13, tip = a + 26 + i * 3;
        lock(on(1, [[a - 6, 78, .012], [a, 62, .022], [a + 10, 47, .025], [tip, 35 - i * 1.5, .014]]), .021, .012, parts, (i % 2) * .4 - .1);
      }
      for (let i = 0; i < 3; i++) lock(on(1, [[part - 4 - i * 9, 72, .014], [part - 16 - i * 12, 54, .02], [part - 27 - i * 13, 37 - i * 6, .013]]), .02, .011, parts, .2);
      for (const s of [-1, 1]) lock(on(s, [[80, 24, .012], [82, 4, .011], [80, -14, .006]]), .014, .008); // in front of the ears
    }
    // `back` and `y` in the head's space; loose hair keeps outside the shoulders and back.
    if (style === 'long') {
      const count = n(9, 15), length = costume.mermaid ? 1 : .8;
      for (let i = 0; i < count; i++) {
        const k = i / (count - 1) * 2 - 1, a = Math.PI + k * 1.2, sx = Math.sin(a), wave = i % 2 ? 1 : -1, end = length * (1 - .12 * k * k);
        lock([...[[34, .012], [6, .018], [-24, .02]].map(([f, off]) => headAt(a, f * RAD, off)),
          [sx * .148, -.03, -.108 + .02 * k * k], [sx * .158 + wave * .012, -.13 * end, -.142], [sx * .178 - wave * .014, -.24 * end, -.166 - .01 * (i % 3)],
          [sx * .196 + wave * .016, -.34 * end, -.172 - .016 * (i % 3)], [sx * .22 + wave * .034, -.42 * end, -.15 - .02 * (i % 2)]], .034, .02, loose, wave * .15);
      }
      for (const s of [-1, 1]) lock([...on(s, [[82, 14, .02], [92, -14, .022]]), [s * .142, .015, .014], [s * .138, -.045, .052], [s * .117, -.1, .088], [s * .124, -.155, .112]], .021, .013, loose, .2);
    }
    if (style === 'ponytail') {
      const wave = costume.mermaid ? 1.25 : 1;
      for (let i = 0; i < n(5, 9); i++) {
        const k = i / (n(5, 9) - 1) * 2 - 1;
        lock([[k * .02, .15, -.13], [k * .05, .135, -.19], [k * .055 + .008, .05, -.225], [k * .05 - .012, -.06 * wave, -.215 - .012 * (i % 2)], [k * .04 + .014, -.15 * wave, -.2], [k * .02 + .03, -.22 * wave, -.212]], .032, .024, loose, i % 2 ? .25 : -.15);
      }
      const tie = rgb(costume.ribbon ?? costume.trim ?? 0xffd166);
      parts.push(tube(Array.from({ length: 9 }, (_, i) => [.04 * Math.sin(i / 8 * TAU), .148 + .04 * Math.cos(i / 8 * TAU), -.146]), () => .013, () => .013, tie, { nv: n(10, 32) }));
      if (costume.ribbon) for (const s of [-1, 1]) parts.push(blob([s * .05, .185, -.155], [.046, .03, .013], tie, { frame: [unit([s, .4, 0]), unit([-.4 * s, 1, 0]), [0, 0, 1]] }));
    }
    if (style === 'bun') {
      const y = costume.hat ? .1 : .225, z = costume.hat ? -.17 : -.115, turns = n(26, 90); // a coil of hair
      parts.push(blob([0, y, z], [.06, .058, .056], hair, { nu: n(10, 28), nv: n(7, 18) }));
      parts.push(tube(Array.from({ length: turns }, (_, i) => { const t = i / (turns - 1), a = t * TAU * 2.6, r = .067 * Math.cos(t * 1.25); return [r * Math.sin(a), y + .012 + r * Math.cos(a) * .9, z - .012 - .052 * Math.sin(t * 1.25)]; }), rounded(.017, .1, .1), rounded(.017, .1, .1), (u, v) => strand(Math.cos(u * TAU * 2 + v * 30) * .7), { nu: n(5, 12), nv: n(26, 90) }));
      const tie = costume.ribbon ?? (costume.mermaid ? costume.trim : null);
      if (tie) parts.push(tube(Array.from({ length: 9 }, (_, i) => [.062 * Math.sin(i / 8 * TAU), y - .02 - .01 * Math.cos(i / 8 * TAU), z + .02 + .062 * Math.cos(i / 8 * TAU)]), () => .011, () => .009, rgb(tie), { nv: n(10, 32) }));
    }
    buildHeadwear(parts);
    if (parts.length) put(context, 'head', parts, 'hair');
    if (loose.length) mane = put(context, 'head', loose, 'loose hair');
  }

  /** A turned shape round the head: `profile` rows of [radius, y], a little longer than wide. */
  const turned = (profile, color, { nu = n(16, 48), wavy = 0 } = {}) => surface(nu, profile.length - 1, (u, v) => {
    const [r, y] = profile[Math.round(v * (profile.length - 1))], a = (u - .5) * TAU, k = 1 + wavy * Math.cos(a * 8);
    return [r * k * Math.sin(a), y, r * k * .96 * Math.cos(a) - .004];
  }, color);

  function buildHeadwear(parts) {
    const { hat } = costume, color = hat && rgb(hat.color), band = hat && rgb(hat.band ?? 0xffffff);
    if (hat?.kind === 'straw') {
      parts.push(turned([[.002, .335], [.08, .33], [.128, .3], [.146, .25], [.15, .205], [.2, .192], [.262, .182], [.264, .175], [.2, .182], [.145, .192]], (u, v) => (Math.floor(u * 16) % 2 ? color : darker(color, .1))));
      parts.push(turned([[.152, .235], [.157, .228], [.157, .21], [.153, .204]], band));
    } else if (hat?.kind === 'baker') {
      parts.push(turned([[.002, .345], [.1, .342], [.158, .318], [.168, .29], [.146, .262], [.141, .255]], color, { wavy: .05 }));
      parts.push(turned([[.141, .262], [.144, .255], [.146, .2], [.142, .196]], band));
    } else if (hat?.kind === 'cap') { // a flat uniform cap with a peak and a badge
      parts.push(turned([[.002, .312], [.13, .314], [.166, .3], [.163, .282], [.144, .262]], color));
      parts.push(turned([[.143, .268], [.147, .264], [.148, .216], [.144, .21]], band));
      parts.push(surface(n(10, 32), n(2, 8), (u, v) => { const a = (u * 2 - 1) * 1.05; return [(.144 + .062 * v * Math.cos(a)) * Math.sin(a), .213 - .03 * v, (.138 + .062 * v * Math.cos(a)) * Math.cos(a)]; }, darker(color, .5), { wrap: false }));
      parts.push(...star([0, .245, .148], .018, rgb(0xf2c14e)));
    } else if (hat?.kind === 'sailor') {
      parts.push(turned([[.002, .3], [.09, .298], [.13, .28], [.143, .25], [.146, .22]], color));
      parts.push(turned([[.146, .215], [.154, .218], [.16, .262], [.154, .264], [.146, .24]], band));
    }
    if (costume.crown) { // branches of coral on a thin band
      const coral = rgb(costume.crown);
      parts.push(tube(Array.from({ length: 13 }, (_, i) => headAt((i / 12 - .5) * 3.4, (50 + 8 * Math.cos((i / 12 - .5) * 3)) * RAD, .032)), () => .008, () => .006, coral, { centre: MID, nv: n(12, 40) }));
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * .42, base = headAt(a, 57 * RAD, .03), [side, , out] = headFrame(a, 57 * RAD), high = .085 - .011 * Math.abs(i - 3);
        const reach = (x, y) => base.map((v, k) => v + side[k] * x + [0, 1, 0][k] * y + out[k] * y * .25);
        parts.push(tube([base, reach(.004, high * .5), reach(-.004, high)], v => .0085 * (1 - .45 * v), v => .0085 * (1 - .45 * v), coral));
        for (const s of [-1, 1]) parts.push(tube([reach(0, high * .45), reach(s * .016, high * .7), reach(s * .02, high * .86)], v => .006 * (1 - .4 * v), v => .006 * (1 - .4 * v), lighter(coral, .2), { nv: n(2, 10) }));
        parts.push(blob(reach(-.004, high + .004), [.0095, .0095, .0095], rgb(0xfff4e6)));
      }
    }
    if (costume.flower) { // a flower over one ear
      const a = 62 * RAD, f = 28 * RAD, at = headAt(a, f, .042), [side, up, out] = headFrame(a, f), petal = rgb(costume.flower);
      for (let i = 0; i < 5; i++) {
        const t = i / 5 * TAU, c = Math.cos(t), s = Math.sin(t);
        parts.push(blob(at.map((v, k) => v + (side[k] * c + up[k] * s) * .024), [.02, .0145, .006], petal, { frame: [side.map((v, k) => v * c + up[k] * s), up.map((v, k) => v * c - side[k] * s), out] }));
      }
      parts.push(blob(at.map((v, k) => v + out[k] * .005), [.0115, .0115, .008], rgb(0xffd166)));
    }
    if (costume.starfish) { // a starfish and pearls in her hair
      const a = 48 * RAD, f = 40 * RAD, at = headAt(a, f, .038), [side, up, out] = headFrame(a, f), color2 = rgb(costume.starfish);
      parts.push(blob(at, [.016, .016, .01], lighter(color2, .3), { frame: [side, up, out] }));
      for (let i = 0; i < 5; i++) {
        const t = i / 5 * TAU + .3, c = Math.cos(t), s = Math.sin(t);
        parts.push(blob(at.map((v, k) => v + (side[k] * c + up[k] * s) * .022), [.022, .0095, .008], color2, { frame: [side.map((v, k) => v * c + up[k] * s), up.map((v, k) => v * c - side[k] * s), out] }));
      }
    }
    if (costume.pearls) for (let i = 0; i < 9; i++) { // a string of pearls over the hair
      const a = (i / 8 - .5) * 2.3;
      parts.push(blob(headAt(a, (60 - 7 * Math.cos(a)) * RAD, .036), [.0095, .0095, .0095], rgb(costume.pearls), { nu: n(6, 14), nv: n(4, 8) }));
    }
  }

  return {
    buildFace, buildHair,
    /** Blinks now and then and lets loose hair swing; `asleep` keeps the eyes closed. */
    life(dt, asleep = false) {
      time += dt;
      const phase = time % 4.1, blink = phase < .22 ? 1 - .92 * Math.sin(Math.PI * phase / .22) : 1;
      open += ((asleep ? .1 : 1) - open) * Math.min(1, dt * 5);
      const full = eyes.userData.height ??= eyes.scale.y;
      eyes.scale.y = full * Math.min(blink, open);
      if (mane) mane.rotation.set(Math.sin(time * 1.1) * .035 + .02, 0, Math.sin(time * .8) * .035);
    },
  };
}
