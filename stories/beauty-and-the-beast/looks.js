import { addGroup } from '../../core/geometry.js';
import { bow, cape, plait, skirt, strand, tailor, taper } from './wardrobe.js';

// Who is who in "Beauty and the Beast": the bodies, faces and clothes of createVillagePerson
// (characters.js). Original designs, not a film's look. Faces stay clean (user, 2027-01-02): no
// freckles, blush or smudges; only hair, hats and glasses are added to the builder's own face.
const TAU = Math.PI * 2, CREAM = 0xfaf0dc, GOLD = 0xd9ad5c;
const AUBURN = 0x80442c, COPPER = 0x9a5836;

/** The middle of the head, between the ears (the head joint is at the neck). */
export const headdress = (THREE, joint, s) => addGroup(THREE, joint('head'), 'Headdress', 0, .098 * s, 0);
const put = (points, s) => points.map(p => p.map(n => n * s));

/** Belle's clothes by chapter: her green and rose stay, the cut and the cloak change. */
export const BELLE_COSTUMES = Object.freeze({
  village: { skirt: 0x3f8270, hem: 0x2d5f54, bodice: 0x2f6558, blouse: '#dc8f92', apron: 0xf6e9cf },
  travel: { skirt: 0x3f8270, hem: 0x2d5f54, bodice: 0x2f6558, blouse: '#dc8f92', cape: { color: 0xc98d3f, lining: 0x8a4a4e, edge: 0xf1d08a, collar: 0xd9a050 } },
  castle: { skirt: 0xc06673, hem: 0x8c4056, bodice: 0x2f6558, blouse: '#f6e6d2', over: { color: 0xe9a9a4, trim: GOLD } },
  winter: { skirt: 0x8d4660, hem: 0x64304a, bodice: 0x2f6558, blouse: '#dc8f92', cape: { color: 0x3c7c78, lining: 0xf2ece2, edge: 0xfbf8f2, collar: 0xfbf8f2 }, mittens: 0xe8b0a0 },
  ball: { skirt: 0xfff1e2, hem: GOLD, bodice: 0xd9707e, blouse: '#fff3e6', over: { color: 0xe38a92, trim: GOLD }, wide: .5, gown: true },
  garden: { skirt: 0xfff1e2, hem: 0x6fa886, bodice: 0x4f9078, blouse: '#f4c2bc', over: { color: 0x86bd9a, trim: 0xfff6e4 }, wide: .44, crown: true },
});

function dressBelle(tools, costume) {
  const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, { on, part } = tailor(tools), c = BELLE_COSTUMES[costume] ?? BELLE_COSTUMES.village;
  const head = headdress(THREE, joint, s), chest = joint('chest'), top = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem');
  const layers = [[CREAM, .735, .79, -.012]];
  if (c.over) layers.push([c.over.color, 0, c.gown ? .6 : .56, .035, .5, .07], [c.over.trim, c.gown ? .56 : .52, c.gown ? .615 : .575, .041, .5, .07]);
  const worn = skirt(tools, { color: c.skirt, hem: c.hem, wide: c.wide ?? .38, pleats: 12, curve: c.gown ? .62 : .8, layers }), { spot } = worn;
  if (c.apron) {
    const sheet = (from, to, half, out, tint) => { const rows = []; for (let i = 0; i <= 5; i++) { const [, y, z] = spot(to + (from - to) * i / 5, 0, 0), r = z / .88; rows.push([y / k, r / k, r * .88 / k]); } return on(worn.skirt, rows, tint, { from: -half, to: half, segments: 16, folds: 12, amp: .02, off: out }); };
    sheet(0, .58, .76, .022, c.apron); sheet(.525, .58, .78, .027, 0xe6a5a2); sheet(.2, .38, .3, .029, 0xeed9b4); sheet(.2, .222, .32, .033, 0xe6a5a2);
    bow(tools, joint('hips'), [0, .09 * k, -.155 * k], .07 * k, c.apron, { yaw: Math.PI, tails: 1.5 });
  } else bow(tools, joint('hips'), [0, .09 * k, -.155 * k], .08 * k, c.over?.trim ?? c.hem, { yaw: Math.PI, tails: 1.3 });
  on('hips', [hips.ring(.07, .02), hips.ring(.125, .018)], c.apron ? 0xe6a5a2 : c.over?.trim ?? GOLD, { taper: false });
  // A laced bodice, open over the blouse; a wide frilled collar.
  const open = { from: .34, to: TAU - .34 }; waist.fit(c.bodice, { grow: .012, ...open }); top.fit(c.bodice, { grow: .013, high: .09, ...open });
  for (const [source, name, y] of [[waist, 'spine', .04], [waist, 'spine', .115], [waist, 'spine', .19], [top, 'chest', -.03], [top, 'chest', .04]]) for (const side of [-1, 1]) { const [, h, z] = source.spot(y, 0, .017); mesh(box, matte(GOLD), 0, h, z, .12 * k, .011 * k, .009 * k, joint(name)).rotation.z = side * .42; }
  on('chest', [top.ring(.1, .026), top.ring(.145, .024), [.2, .135, .1], [.226, .092, .084]], c.gown ? 0xfff3e6 : CREAM, { folds: 15, amp: .045, segments: 60 });
  const [, brooch, front] = top.spot(.125, 0, .034); mesh(round, matte(0xb13f5c), 0, brooch, front, .024 * k, .024 * k, .014 * k, chest);
  for (const side of ['left', 'right']) {
    const sleeve = Number.parseInt(c.blouse.slice(1), 16);
    on(`${side}Shoulder`, [[-.19, .076, .08], [-.11, .108, .106], [-.02, .106, .1], [.055, .062, .062]], sleeve, { folds: 8, amp: .06 });
    on(`${side}Elbow`, [[-.215, .064, .064], [-.185, .078, .078], [-.155, .066, .068]], c.gown ? GOLD : CREAM, { folds: 7, amp: .05, taper: false });
    if (c.mittens) mesh(round, matte(c.mittens), 0, -.06 * k, .01 * k, .062 * k, .078 * k, .046 * k, joint(`${side}Wrist`));
  }
  const cloak = c.cape ? cape(tools, c.cape).group : null;
  // Auburn hair: a side parting, soft strands round the face and a long loose tail with a leaf-green ribbon.
  const hair = matte(AUBURN), light = matte(COPPER);
  for (const side of [-1, 1]) {
    strand(tools, head, put([[side * .02, .122, .084], [side * .085, .096, .088], [side * .124, .035, .05], [side * .118, -.04, .03]], s), .017 * s, side < 0 ? light : hair);
    strand(tools, head, put([[side * .01, .148, .05], [side * .085, .128, .05], [side * .13, .06, .0], [side * .085, -.01, -.09]], s), .021 * s, side < 0 ? hair : light);
  }
  mesh(round, hair, 0, .0, -.09 * s, .078 * s, .07 * s, .05 * s, head);
  const tail = addGroup(THREE, head, 'Ponytail', 0, -.02 * s, -.125 * s);
  if (c.gown) { // up in a knot with roses for the dance
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(round, i % 2 ? hair : light, Math.sin(a) * .055 * s, (.13 + .01 * Math.cos(a)) * s, (.045 + Math.cos(a) * .055) * s, .042 * s, .05 * s, .042 * s, tail); }
    for (const [x, y, z] of [[-.075, .16, .085], [0, .185, .1], [.075, .16, .085]]) { mesh(round, matte(0xe8909a), x * s, y * s, z * s, .032 * s, .026 * s, .03 * s, tail); mesh(round, matte(0xc24a66), x * s, (y + .014) * s, (z + .012) * s, .018 * s, .016 * s, .018 * s, tail); }
  } else {
    for (let i = 0; i < 5; i++) { const x = (i - 2) * .022; strand(tools, tail, put([[x * .4, .02, .01], [x * 1.5, -.05, -.045], [x * 2.2, -.16, -.055], [x * 1.7, -.27, -.035], [x * .6, -.35, -.05]], s), .03 * s, i % 2 ? light : hair); }
    mesh(round, matte(0x7fa66a), 0, .0, -.012 * s, .046 * s, .03 * s, .042 * s, tail); bow(tools, tail, [0, .012 * s, -.05 * s], .034 * s, 0x8fb878, { knot: 0x6d9458, yaw: Math.PI, tails: 1.2 });
  }
  if (c.crown) for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, x = Math.sin(a) * .128 * s, z = Math.cos(a) * .116 * s; mesh(round, matte(i % 3 ? 0xf2a0a8 : 0xfff2cf), x, .088 * s, z, .026 * s, .022 * s, .024 * s, head); mesh(round, matte(0x6fa05c), x * 1.01, .072 * s, z * 1.01, .024 * s, .01 * s, .02 * s, head); }
  const swing = { time: 0 };
  return { ...worn, cloak, update(time, walk, lively, phase) {
    swing.time = time; tail.rotation.x = .05 + .03 * Math.sin(time * 1.1) + .16 * walk + .12 * lively; tail.rotation.z = .035 * Math.sin(time * 1.4) + .07 * walk * Math.sin(phase) + .09 * lively * Math.sin(time * 4);
    if (cloak) { cloak.rotation.x = .02 + .17 * walk + .1 * lively + .012 * Math.sin(time * 1.2); cloak.rotation.z = .025 * walk * Math.sin(phase); }
  } };
}

/** A man's coat, open in front over a waistcoat, with tails, lapels, a cravat and cuffs. */
function frockCoat(tools, { coat, vest, cravat = CREAM, button = GOLD, tails = .42, cuff = null }) {
  const { kit, joint, k } = tools, { mesh, round, box, matte } = kit, { on, part } = tailor(tools), top = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem'), open = { from: .5, to: TAU - .5 };
  waist.fit(vest, { grow: .01 }); top.fit(vest, { grow: .01, high: .16 }); hips.fit(vest, { grow: .014 });
  waist.fit(coat, { grow: .022, ...open }); top.fit(coat, { grow: .023, high: .19, ...open });
  const a = hips.ring(.16, .024), b = hips.ring(.08, .034); on('hips', [[-tails, b[1] * 1.3, b[2] * 1.42], [-tails * .45, b[1] * 1.15, b[2] * 1.25], b, a], coat, { ...open, from: .62, to: TAU - .62, folds: 9, amp: .035, segments: 40 });
  for (const side of [-1, 1]) for (const [y, tilt] of [[.02, -.3], [.11, -.5]]) { const [x, h, z] = top.spot(y, side * (.36 + y * 1.6), .03); mesh(box, matte(coat), x, h, z, .055 * k, .12 * k, .018 * k, joint('chest')).rotation.set(0, side * .5, side * tilt); }
  for (const [source, name, y] of [[waist, 'spine', .03], [waist, 'spine', .12], [top, 'chest', -.06], [top, 'chest', .03]]) { const [, h, z] = source.spot(y, 0, .014); mesh(round, matte(button), 0, h, z, .014 * k, .014 * k, .009 * k, joint(name)); }
  const [, high, front] = top.spot(.15, 0, .02); on('chest', [[.185, .11, .09], [.235, .084, .08]], cravat, { taper: false }); for (const side of [-1, 1]) mesh(round, matte(cravat), side * .03 * k, high + .012 * k, front + .004 * k, .034 * k, .03 * k, .022 * k, joint('chest')).rotation.z = side * .4; mesh(round, matte(cravat), 0, high - .035 * k, front + .004 * k, .032 * k, .05 * k, .018 * k, joint('chest'));
  if (cuff !== null) for (const side of ['left', 'right']) on(`${side}Elbow`, [[-.225, .066, .066], [-.15, .078, .08]], cuff, { taper: false });
}

/** Round glasses that frame the eyes without covering them. */
function glasses({ THREE, kit, head: s }, head, color) {
  const ring = new THREE.TorusGeometry(.034 * s, .0032 * s, 5, 18);
  for (const side of [-1, 1]) { kit.mesh(ring, kit.matte(color), side * .049 * s, .016 * s, .121 * s, 1, 1, 1, head); kit.mesh(kit.box, kit.matte(color), side * .104 * s, .02 * s, .075 * s, .004 * s, .005 * s, .09 * s, head).rotation.y = side * .32; }
  kit.mesh(kit.box, kit.matte(color), 0, .02 * s, .123 * s, .03 * s, .005 * s, .004 * s, head);
}
const apron = (tools, color, { bib = true, low = .46 } = {}) => {
  const { on, part } = tailor(tools), hips = part('hips', 'top hem'), h = hips.ring(.1, .03);
  on('hips', [[-low, h[1] * 1.24, h[2] * 1.5], [-.1, h[1] * 1.14, h[2] * 1.3], [.02, h[1] * 1.05, h[2] * 1.12], h], color, { from: -.95, to: .95, folds: 10, amp: .025, segments: 22 }); on('hips', [hips.ring(.1, .034), hips.ring(.14, .03)], color, { taper: false });
  if (bib) { part('spine', 'waist').fit(color, { grow: .02, from: -.62, to: .62, segments: 10 }); part('chest', 'top').fit(color, { grow: .02, high: .08, from: -.6, to: .6, segments: 10 }); }
};
const hatOf = ({ THREE, kit, head: s }, head, { brim = .2, crown = .13, tall = .12, y = .09, color, band, squash = 1 }) => {
  const { mesh, matte } = kit, hat = addGroup(THREE, head, 'Hat', 0, y * s, -.008 * s); hat.rotation.x = -.06;
  mesh(new THREE.CylinderGeometry(brim * s, brim * .97 * s, .014 * s, 22), matte(color), 0, 0, 0, 1, 1, .95, hat); mesh(new THREE.CylinderGeometry(crown * .84 * s, crown * s, tall * s, 18), matte(color), 0, tall / 2 * s, 0, 1, 1, squash, hat);
  mesh(new THREE.CylinderGeometry(crown * 1.02 * s, crown * 1.03 * s, .028 * s, 18), matte(band), 0, .022 * s, 0, 1, 1, squash, hat);
  return hat;
};

export const LOOKS = Object.freeze({
  belle: { name: 'Belle', height: 2.32, preset: 'female', skin: '#eabf9c', hair: 'side_parted', hairColor: '#80442c', coat: '#dc8f92', coats: Object.fromEntries(Object.entries(BELLE_COSTUMES).map(([name, { blouse }]) => [name, blouse])), trousers: '#e9d8bd', shoes: '#7a4b38', face: 'oval', eyeColor: '#6b4a2c', nose: 'button', eyes: 1.2, lady: true, reactions: ['wave', 'curtsy'], sounds: ['hello', 'curtsy'], dress: dressBelle },
  father: { name: 'Belle’s father', height: 1.92, preset: 'heavy', skin: '#deb391', hair: 'side_parted', hairColor: '#b0a69b', coat: '#a07c53', trousers: '#655c55', face: 'square', beard: 'mustache', reactions: ['wave', 'bend'], sounds: ['father', 'father'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, round, matte } = kit, { part } = tailor(tools), head = headdress(THREE, joint, s), top = part('chest', 'top');
      frockCoat(tools, { coat: 0xa0764a, vest: 0x5f7568, cravat: 0xf3e3c8, cuff: 0x7e5a38 });
      hatOf(tools, head, { brim: .2, color: 0x6b5140, band: 0xc98d3f });
      // His travelling bag on a strap over the shoulder, with a rolled blanket.
      const bag = addGroup(THREE, joint('hips'), 'Travelling bag', -.3 * k, -.07 * k, .02 * k); mesh(box, matte(0x7c4f33), 0, 0, 0, .13 * k, .24 * k, .26 * k, bag); mesh(box, matte(0x945f3c), -.012 * k, .07 * k, 0, .135 * k, .12 * k, .275 * k, bag); mesh(box, matte(GOLD), -.084 * k, .02 * k, 0, .012 * k, .045 * k, .04 * k, bag); mesh(new THREE.CylinderGeometry(.06 * k, .06 * k, .32 * k, 10), matte(0xa9574d), 0, .18 * k, 0, 1, 1, 1, bag).rotation.x = Math.PI / 2;
      for (let i = 0; i < 7; i++) { const u = i / 6, [x, y, z] = top.spot(.13 - .22 * u, .62 - 1.35 * u, .044); mesh(box, matte(0x6a4530), x, y, z, .075 * k, .045 * k, .02 * k, joint('chest')).rotation.set(0, .62 - 1.35 * u, .62); }
      return { update(time, walk, lively, phase) { bag.rotation.x = .1 * walk * Math.sin(phase); } };
    } },
  bookseller: { name: 'Bookseller', height: 1.72, preset: 'normal', skin: '#cf986e', hair: 'short', hairColor: '#4c3b32', coat: '#f1e4cc', trousers: '#6b5349', face: 'round', beard: 'goatee', reactions: ['show', 'wave'], sounds: ['book', 'greet'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, box, matte } = kit, head = headdress(THREE, joint, s);
      frockCoat(tools, { coat: 0x5d6f96, vest: 0xc98d3f, tails: .2 }); glasses(tools, head, 0xd9ad5c);
      const book = addGroup(THREE, joint('leftWrist'), 'Bookseller’s book', .015 * k, -.1 * k, .05 * k); mesh(box, matte(0xa9455a), 0, 0, 0, .05 * k, .2 * k, .15 * k, book); mesh(box, matte(CREAM), 0, 0, .006 * k, .036 * k, .186 * k, .15 * k, book);
      return {};
    } },
  baker: { name: 'Baker', height: 1.74, preset: 'heavy', skin: '#dcae8a', hair: 'short', hairColor: '#5c4639', coat: '#c8743f', trousers: '#826b58', face: 'round', beard: 'mustache', reactions: ['offer', 'wave'], sounds: ['market', 'greet'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, head = headdress(THREE, joint, s), white = matte(0xfffaf0); apron(tools, 0xfffaf0);
      const hat = addGroup(THREE, head, 'Hat', 0, .1 * s, -.01 * s); mesh(new THREE.CylinderGeometry(.126 * s, .122 * s, .06 * s, 18), white, 0, .0, 0, 1, 1, .94, hat); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(round, white, Math.sin(a) * .078 * s, .07 * s, Math.cos(a) * .074 * s, .072 * s, .062 * s, .072 * s, hat); } mesh(round, white, 0, .1 * s, 0, .09 * s, .05 * s, .09 * s, hat);
      const loaf = addGroup(THREE, joint('leftWrist'), 'Warm bun', 0, -.105 * k, .05 * k); mesh(round, matte(0xd9964c), 0, 0, 0, .075 * k, .05 * k, .09 * k, loaf); for (const z of [-.04, .0, .04]) mesh(round, matte(0xf6dca4), 0, .044 * k, z * k, .034 * k, .008 * k, .01 * k, loaf);
      return {};
    } },
  florist: { name: 'Florist', height: 1.70, preset: 'female', skin: '#c08a66', hair: 'bun', hairColor: '#45342e', coat: '#f3d9c6', trousers: '#d8c4a4', face: 'oval', lady: true, eyes: 1.15, reactions: ['curtsy', 'wave'], sounds: ['greet', 'market'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, matte } = kit, { part, on } = tailor(tools), head = headdress(THREE, joint, s);
      const worn = skirt(tools, { color: 0x8d6ea6, hem: 0xe9b65e, wide: .36, pleats: 10 }); part('spine', 'waist').fit(0x6f5388, { grow: .012 }); part('chest', 'top').fit(0x6f5388, { grow: .013, high: .09 });
      on('chest', [part('chest', 'top').ring(.1, .024), [.19, .14, .1], [.226, .09, .082]], CREAM, { folds: 11, amp: .05, segments: 44 });
      on(head, [[.07, .139, .127], [.105, .128, .12], [.14, .09, .09], [.157, .03, .03]].map(row => row.map(n => n * s / k)), 0xe07f6a, { folds: 0 }); // her kerchief
      for (let i = 0; i < 5; i++) { const a = -.9 + i * .45; mesh(round, matte([0xf7db8d, 0xe9a2aa, 0xfff6e4][i % 3]), ...worn.spot(.12, a, .03), .035 * k, .035 * k, .025 * k, worn.skirt); }
      return worn;
    } },
  walker: { name: 'Village walker', height: 1.69, preset: 'normal', skin: '#d3a17c', hair: 'short', hairColor: '#684b37', coat: '#f1e4cc', trousers: '#5f6a74', face: 'round', reactions: ['cheer', 'wave'], sounds: ['greet', 'greet'],
    dress(tools) {
      const { THREE, kit, joint, head: s } = tools, { mesh, round, matte } = kit, { part, on } = tailor(tools), head = headdress(THREE, joint, s), open = { from: .42, to: TAU - .42 };
      part('spine', 'waist').fit(0x4f8c8a, { grow: .014, ...open }); part('chest', 'top').fit(0x4f8c8a, { grow: .015, high: .17, ...open }); part('hips', 'top hem').fit(0x4f8c8a, { grow: .02, ...open });
      on('chest', [[.17, .15, .12], [.215, .115, .1], [.25, .085, .082]], 0xd9654f, { folds: 9, amp: .06, segments: 36, taper: false });
      const cap = addGroup(THREE, head, 'Hat', 0, .088 * s, 0); mesh(round, matte(0x87694d), 0, .022 * s, -.01 * s, .15 * s, .06 * s, .145 * s, cap); mesh(round, matte(0x6d523a), 0, .002 * s, .1 * s, .085 * s, .012 * s, .06 * s, cap);
      return {};
    } },
  prince: { name: 'Prince', height: 2.39, preset: 'normal', skin: '#d6a583', hair: 'side_parted', hairColor: '#5a3a34', coat: '#2d5661', trousers: '#3e3a4e', face: 'oval', eyeColor: '#67462b', nose: 'straight', reactions: ['bend', 'wave'], sounds: ['greet', 'hello'],
    dress(tools) {
      const { THREE, kit, joint, k, head: s } = tools, { mesh, round, facet, matte } = kit, head = headdress(THREE, joint, s), hair = matte(0x5a3a34), light = matte(0x74503f), { part } = tailor(tools);
      // The Beast's own coat, waistcoat and medallion, so that a child knows him again.
      frockCoat(tools, { coat: 0x2d5661, vest: 0x8c3350, button: GOLD, tails: .5, cuff: GOLD });
      const [, y, z] = part('chest', 'top').spot(.02, 0, .04); mesh(round, matte(GOLD), 0, y, z, .05 * k, .05 * k, .016 * k, joint('chest')); mesh(facet, matte(0x58b59f), 0, y, z + .014 * k, .03 * k, .034 * k, .014 * k, joint('chest'));
      for (const side of [-1, 1]) strand(tools, head, put([[side * .0, .14, .07], [side * .09, .115, .07], [side * .13, .03, .01], [side * .1, -.07, -.05]], s), .024 * s, side < 0 ? light : hair);
      const tail = addGroup(THREE, head, 'Ponytail', 0, -.03 * s, -.11 * s); for (const x of [-.02, .02]) strand(tools, tail, put([[x, .02, 0], [x * 1.6, -.05, -.03], [x, -.13, -.03]], s), .028 * s, x < 0 ? hair : light); mesh(round, matte(0x8c3350), 0, 0, -.01 * s, .034 * s, .022 * s, .032 * s, tail);
      return { update(time, walk, lively, phase) { tail.rotation.x = .05 + .12 * walk; tail.rotation.z = .05 * walk * Math.sin(phase); } };
    } },
});
export { frockCoat, plait, taper };
