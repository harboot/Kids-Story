import { bodyRows, cloth, drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';
import { createFace } from './face.js';
import { TAU } from './props.js';

// The clothes of the cast (cast.js) as real cloth over the Universal Humanoid. Every piece
// sits on a joint, in the sizes of a grown-up 1.82 tall; what swings is a named group. All
// original designs after the old tale, not a film.

/** Drawing helpers on joint (or group) `parent`; `s` is the scale of the body or the head. */
export function brushes({ THREE, kit }, parent, s) {
  const { mesh, box, round } = kit, sized = rings => rings.map(ring => ring.map(v => v * s));
  return {
    ball: (material, x, y, z, a, b = a, c = a) => mesh(round, material, x * s, y * s, z * s, a * s, b * s, c * s, parent),
    slab: (material, x, y, z, w, h, d) => mesh(box, material, x * s, y * s, z * s, w * s, h * s, d * s, parent),
    ring: (material, y, r, thick, deep = 1) => mesh(new THREE.TorusGeometry(r * s, thick * s, 6, 20).rotateX(Math.PI / 2), material, 0, y * s, 0, 1, 1, deep, parent),
    /** Cloth through `rings` ([y, half width, half depth, z]), falling in folds (core/cloth.js). */
    wrap: (rings, color, { off = 0, ...options } = {}) => mesh(drape(THREE, sized(rings), { off: off * s, ...options }), cloth(THREE, kit, color), 0, 0, 0, 1, 1, 1, parent),
  };
}
/** The rings of `rows` between two heights. */
const slice = (rows, low, high) => {
  const at = y => { let i = 1; while (i < rows.length - 1 && rows[i][0] < y) i++; const a = rows[i - 1], b = rows[i], u = (y - a[0]) / (b[0] - a[0]); return a.map((v, n) => v + (b[n] - v) * u); };
  return [at(low), ...rows.filter(([y]) => y > low && y < high), at(high)];
};
/** Cloth over a part of the body itself (`joint` › `part`), `grow` wider. */
const fit = ({ THREE, kit, joint }, name, part, color, { grow = .012, low, high, ...options } = {}) => {
  const source = joint(name).children.find(child => child.name === part);
  return kit.mesh(drape(THREE, bodyRows(source, { grow, from: low, to: high }), options), cloth(THREE, kit, color), 0, 0, 0, 1, 1, 1, joint(name));
};

/** What swings on a figure as it walks, sits and breathes; `more(walk, phase, sit)` adds to it. */
function living(face, { skirt, cloak, long = false } = {}, more = () => {}) {
  let phase = 0;
  const show = (walk, sit, time) => {
    const sway = Math.sin(phase);
    if (skirt) {
      skirt.rotation.set((long ? -.85 : -.5) * sit - .03 * walk, .06 * walk * sway, .035 * walk * sway + .006 * Math.sin(time * 1.1));
      skirt.scale.set(1 + .04 * walk, 1 - (long ? .25 : .35) * sit, 1 + (long ? .16 : .34) * walk + .5 * sit);
    }
    if (cloak) { cloak.rotation.set(.16 * walk + .02 * Math.sin(time * 1.3) + .05 * walk * Math.sin(phase * 2), .05 * walk * sway, 0); cloak.scale.y = 1 - .5 * sit; }
    more(walk, phase, sit, time);
  };
  return {
    face,
    update(dt, person) { const walk = Math.min(1, Math.max(person.pose('walk'), .6 * person.pose('cheer'))); phase += dt * (2 + 5 * walk); show(walk, Math.max(person.pose('sit'), .8 * person.pose('crouch')), person.time); },
    reset() { phase = 0; show(0, 0, 0); },
  };
}

const TUNIC = [[-.4, .262, .224], [-.3, .246, .204], [-.18, .22, .172], [-.06, .194, .138], [.04, .172, .116], [.09, .16, .108]];
export function dressAladdin(tools) {
  const { THREE, kit, joint, k, head } = tools, { matte } = kit;
  const orange = 0xf08a2c, teal = 0x1f9a9a, plum = 0x8a3f8f, cream = matte(0xfff0d0), gold = matte(0xffc93c), curl = matte(0x2c1c1a), curlLight = matte(0x4a3026);
  const chest = brushes(tools, joint('chest'), k), hips = brushes(tools, joint('hips'), k), top = brushes(tools, joint('head'), head);
  // The long tunic falls in folds to his knees: a teal hem with gold dots, open at the collar.
  const skirt = addGroup(THREE, joint('hips'), 'Tunic skirt'), low = brushes(tools, skirt, k), folds = { folds: 9, amp: .065, segments: 36 };
  low.wrap(TUNIC, orange, folds); low.wrap(slice(TUNIC, -.398, -.335), teal, { ...folds, off: .006, taper: false, amp: .06 }); low.wrap(slice(TUNIC, -.325, -.312), 0xffc93c, { ...folds, off: .007, taper: false, amp: .056 });
  for (let i = 0; i < 18; i++) { const a = (i + .5) / 18 * TAU, out = 1 + .062 * Math.cos(a * 9); low.ball(gold, Math.sin(a) * .264 * out, -.365, Math.cos(a) * .226 * out, .011); }
  // The front of the tunic: a cream panel between two teal bands, a soft collar, loose sleeves.
  fit(tools, 'chest', 'top', 0xfff0d0, { grow: .006 * k, from: -.3, to: .3, segments: 8 });
  for (const s of [-1, 1]) for (const [name, part] of [['chest', 'top'], ['spine', 'waist']]) fit(tools, name, part, teal, { grow: .01 * k, from: s * .38 - .1, to: s * .38 + .1, segments: 4 });
  for (const y of [.1, .03, -.04]) chest.ball(gold, 0, y, .121 - .04 * Math.abs(y - .05), .012, .012, .008);
  chest.wrap([[.178, .136, .09], [.208, .098, .084], [.238, .074, .07]], teal, { folds: 6, amp: .03, taper: false, segments: 20 });
  // Patches, each with four stitches.
  const patch = (on, color, x, y, z, size, tilt, yaw) => {
    const stitched = addGroup(THREE, on, 'Patch', x * k, y * k, z * k); stitched.rotation.set(0, yaw, tilt, 'YXZ');
    const p = brushes(tools, stitched, k); p.slab(matte(color), 0, 0, 0, size, size, .016);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, thread = p.slab(cream, Math.sin(a) * size * .5, Math.cos(a) * size * .5, .009, .007, size * .3, .006); thread.rotation.z = -a; }
  };
  patch(joint('chest'), 0x4a9ae0, .102, .05, .1, .07, .15, .6); patch(joint('chest'), 0x7cc458, -.08, .06, -.109, .08, -.1, Math.PI);
  patch(skirt, 0xe8506a, -.13, -.17, .156, .085, -.12, -.6); patch(skirt, 0xffd84a, .2, -.21, .1, .075, .1, 1.1); patch(skirt, 0x4a9ae0, .08, -.2, -.184, .085, .15, Math.PI - .35);
  // A plum sash, wound twice and knotted at the side; its two ends swing when he runs.
  hips.wrap([[.035, .184, .126], [.07, .176, .12], [.1, .17, .117]], plum, { folds: 5, amp: .02, taper: false }); hips.wrap([[.075, .18, .124], [.108, .17, .118], [.128, .16, .112]], 0x9c52a2, { folds: 7, amp: .018, taper: false });
  hips.ball(matte(plum), .135, .075, .1, .036, .032, .028);
  const ends = [0, 1].map(i => { const end = addGroup(THREE, joint('hips'), 'Sash end', (.125 + i * .035) * k, .06 * k, .118 * k), b = brushes(tools, end, k); b.slab(matte(plum), 0, -.08, .004, .04, .16, .014); b.slab(matte(0x9c52a2), .004, -.2, .01, .05, .12, .012).rotation.x = -.1; b.slab(gold, .004, -.262, .016, .052, .018, .016); return end; });
  // Baggy trousers, gathered at the ankle, and slippers with a curled toe.
  for (const side of ['left', 'right']) {
    const thigh = brushes(tools, joint(`${side}Hip`), k), knee = brushes(tools, joint(`${side}Knee`), k), foot = brushes(tools, joint(`${side}Ankle`), k), arm = brushes(tools, joint(`${side}Elbow`), k), loose = { folds: 7, amp: .05, taper: false, segments: 22 };
    thigh.wrap([[-.42, .09, .092], [-.32, .1, .102], [-.2, .092, .094], [-.1, .08, .084]], 0xfff0d0, loose);
    knee.wrap([[-.335, .05, .052], [-.31, .09, .09, -.004], [-.235, .112, .11, -.006], [-.12, .11, .106, -.004], [-.01, .094, .094], [.05, .076, .078]], 0xfff0d0, loose);
    knee.wrap([[-.368, .056, .058], [-.348, .059, .061], [-.326, .056, .058]], teal);
    foot.ball(matte(plum), 0, -.03, .15, .036, .03, .05); foot.ball(matte(plum), 0, .005, .19, .021, .028, .021); foot.ball(matte(plum), 0, .03, .178, .014, .018, .016); foot.ball(gold, 0, .05, .168, .014); foot.ring(gold, .035, .05, .008, 1.15);
    arm.wrap([[-.222, .07, .07], [-.19, .076, .076], [-.09, .073, .074], [.02, .066, .068]], orange, { folds: 6, amp: .05, segments: 20 }); arm.wrap([[-.226, .075, .075], [-.196, .079, .079]], teal, { folds: 6, amp: .05, taper: false, segments: 20 });
  }
  // Curls all round, a few that fall over his brow, and a round teal cap with golden stitching.
  for (let i = 0; i < 17; i++) { const a = (i / 17) * TAU; if (Math.cos(a) < .62) { const r = 1 + .05 * (i % 3); top.ball(i % 3 ? curl : curlLight, Math.sin(a) * .128 * r, .15 - .034 * (i % 2), Math.cos(a) * .112 * r - .012, .036, .04, .036); if (i % 2) top.ball(curl, Math.sin(a) * .118, .088, Math.cos(a) * .104 - .016, .026, .03, .026); } }
  for (const [x, y, size, roll] of [[-.095, .168, .028, .5], [-.055, .186, .032, .35], [-.008, .184, .034, -.2], [.042, .19, .03, -.4], [.088, .172, .028, -.6]]) top.ball(Math.abs(x) < .02 || x > .05 ? curlLight : curl, x, y, .106 - Math.abs(x) * .27, size, size * 1.15, size * .8).rotation.z = roll;
  const lock = top.ball(curl, .012, .158, .118, .013, .024, .012); lock.rotation.z = .5;
  const cap = addGroup(THREE, joint('head'), 'Stitched cap', 0, .245 * head, -.012 * head); cap.rotation.set(-.08, 0, .08);
  const c = brushes(tools, cap, head); c.wrap([[-.044, .141, .141], [0, .139, .139], [.034, .128, .128], [.06, .1, .1], [.074, .05, .05], [.078, .002, .002]], teal, { segments: 24 }); c.wrap([[-.046, .145, .145], [-.03, .1445, .1445]], 0xffc93c, { segments: 24 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const stitch = c.slab(i % 2 ? gold : cream, Math.sin(a) * .138, .006, Math.cos(a) * .138, .026, .026, .008); stitch.rotation.set(-.17, a, Math.PI / 4, 'YXZ'); }
  c.ball(gold, 0, .084, 0, .018);
  return living(createFace(tools), { skirt }, (walk, phase) => ends.forEach((end, i) => end.rotation.set(-.12 - .4 * walk - .14 * walk * Math.sin(phase + i), 0, (.05 + .1 * walk) * Math.sin(phase * .6 + i * .8))));
}

/** A cloth round the head, open at the face, with folds over the shoulders and a tail down the back. */
function headscarf(tools, color, edge) {
  const { THREE, kit, joint, k, head } = tools, { mesh } = kit, scarf = cloth(THREE, kit, color), trim = kit.matte(edge), open = .98;
  const top = joint('head'), chest = brushes(tools, joint('chest'), k), h = brushes(tools, top, head);
  mesh(new THREE.SphereGeometry(1, 26, 14, Math.PI / 2 + open, TAU - open * 2, 0, Math.PI * .84), scarf, 0, .125 * head, -.022 * head, .163 * head, .176 * head, .16 * head, top);
  mesh(new THREE.SphereGeometry(1, 26, 5, 0, TAU, 0, Math.PI * .27), scarf, 0, .125 * head, -.018 * head, .165 * head, .178 * head, .164 * head, top);
  const band = mesh(new THREE.TorusGeometry(.136 * head, .011 * head, 6, 22, Math.PI * .8), trim, 0, .118 * head, .052 * head, 1, 1.06, 1, top); band.rotation.set(-.1, 0, Math.PI * .1);
  for (const s of [-1, 1]) h.ball(cloth(THREE, kit, color), s * .1, .0, .03, .05, .07, .07).rotation.z = s * .5; // the soft sides under the cheeks
  chest.wrap([[.05, .236, .19, .006], [.11, .226, .172, .008], [.17, .18, .136, .006], [.215, .118, .1], [.25, .086, .08]], color, { folds: 11, amp: .045, segments: 40, taper: false });
  chest.wrap([[.046, .242, .196, .006], [.066, .24, .192, .006]], edge, { folds: 11, amp: .045, segments: 40, taper: false });
  const tail = addGroup(THREE, joint('chest'), 'Scarf tail', 0, .1 * k, -.17 * k), t = brushes(tools, tail, k);
  t.wrap([[-.3, .085, .018], [-.14, .095, .026], [0, .07, .03]], color, { folds: 5, amp: .12, taper: false }); t.wrap([[-.305, .089, .021], [-.285, .089, .022]], edge, { folds: 5, amp: .12, taper: false });
  return tail;
}

const GOWN = [[-.79, .345, .31], [-.66, .32, .28], [-.48, .285, .236], [-.28, .256, .198], [-.1, .238, .164], [-.03, .228, .142], [.03, .214, .128], [.11, .19, .116]];
export function dressMother(tools) {
  const { THREE, kit, joint, k } = tools, { matte } = kit, wine = 0xb8406a, rose = 0xf6a8b8, gold = matte(0xffc93c), white = matte(0xfff8ea);
  const hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k), skirt = addGroup(THREE, joint('hips'), 'Mother’s skirt'), s = brushes(tools, skirt, k), folds = { folds: 11, amp: .05, segments: 44 };
  s.wrap(GOWN, wine, folds); s.wrap(slice(GOWN, -.788, -.755), 0xffc93c, { ...folds, off: .007, taper: false }); s.wrap(slice(GOWN, -.735, -.68), rose, { ...folds, off: .006, taper: false });
  // An apron with a pocket full of thread: three spools and a pair of wooden needles.
  const apron = (low, high, half, off, color) => s.wrap(slice(GOWN, low, high), color, { from: -half, to: half, segments: 14, folds: 11, amp: .03, off });
  apron(-.58, .05, .82, .014, 0xfff2dc); apron(-.58, -.54, .83, .018, rose); apron(-.3, -.15, .36, .022, rose);
  [0xffc93c, 0x4ab8d8, 0x7cc458].forEach((tint, i) => { const x = (i - 1) * .046; s.ball(matte(tint), x, -.13, .214, .022, .034, .018); s.slab(white, x, -.097, .214, .034, .008, .024); });
  for (const t of [-1, 1]) s.slab(matte(0xb87848), .075 + t * .006, -.1, .2, .007, .12, .007).rotation.z = t * .2;
  hips.wrap([[.04, .214, .132], [.075, .204, .126], [.105, .196, .122]], rose, { folds: 9, amp: .015, taper: false });
  for (const t of [-1, 1]) s.ball(matte(rose), t * .05, .06, -.145, .05, .03, .02).rotation.z = t * .4; // the bow at the back
  const tail = headscarf(tools, 0x2f9a6a, 0xffe08a);
  // A yellow measuring tape round her neck, puffed sleeves, a red pincushion on her wrist.
  for (const t of [-1, 1]) { const tape = chest.slab(gold, t * .075, -.01, .182, .026, .26, .008); tape.rotation.set(.1, 0, t * .06); for (let i = 0; i < 4; i++) chest.slab(matte(0x6a4a34), t * .075, -.1 + i * .055, .172 + i * .0055, .018, .006, .01); }
  for (const side of ['left', 'right']) { const arm = brushes(tools, joint(`${side}Elbow`), k); arm.wrap([[-.216, .056, .056], [-.19, .072, .072], [-.1, .078, .078], [.02, .066, .068]], wine, { folds: 7, amp: .04, taper: false, segments: 20 }); arm.wrap([[-.226, .066, .066], [-.2, .058, .058]], 0xfff2dc, { folds: 8, amp: .07, taper: false, segments: 20 }); }
  const wrist = brushes(tools, joint('rightElbow'), k); wrist.ball(matte(0xe8504a), 0, -.2, .066, .034, .034, .022); for (let i = 0; i < 5; i++) wrist.ball(white, Math.sin(i * 1.257) * .016, -.2 + Math.cos(i * 1.257) * .016, .089, .006);
  return living(createFace(tools, { iris: 0x4a6a3a, lashes: true }), { skirt, long: true }, (walk, phase, sit, time) => tail.rotation.set(.12 * walk, 0, .05 * Math.sin(time * 1.2) + .1 * walk * Math.sin(phase)));
}

/** A turban wound from bands that cross in front, with a jewel. */
function turban(tools, color, light, jewel) {
  const { THREE, kit, joint, head } = tools, wrap = addGroup(THREE, joint('head'), 'Turban', 0, .215 * head, -.012 * head), b = brushes(tools, wrap, head), base = kit.matte(color), fold = kit.matte(light);
  b.ball(base, 0, .05, 0, .13, .1, .13);
  [[-.004, .14, .03, .1, .16], [.018, .139, .03, -.14, -.2], [.044, .134, .03, .1, .24], [.07, .122, .029, -.12, -.2], [.096, .1, .028, .1, .16]].forEach(([y, r, thick, tilt, roll], i) => { b.ring(i % 2 ? fold : base, y, r, thick).rotation.set(tilt, 0, roll); });
  if (jewel) { b.ball(kit.matte(0xffc93c), 0, .05, .168, .03, .036, .014); b.ball(kit.matte(jewel), 0, .05, .181, .018, .023, .012); for (let i = 0; i < 3; i++) b.ball(kit.matte(i % 2 ? 0xfff6ea : light), (i - 1) * .012, .105 + .012 * (i % 2), .158, .009, .03, .007).rotation.z = -(i - 1) * .4; }
}

/** The magician: a thin man in a long striped robe and a dark cloak, with a curled beard and a tall crooked hat. Sly, but silly. */
export function dressMagician(tools) {
  const { THREE, kit, joint, k, head } = tools, { matte } = kit, grey = 0x6d6a86, yellow = 0xf2c230, dark = 0x3c3850, hairs = matte(0x2a2632), gold = matte(yellow), hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k), top = brushes(tools, joint('head'), head);
  const ROBE = [[-.79, .31, .27], [-.6, .28, .238], [-.4, .246, .2], [-.2, .212, .158], [-.05, .19, .124], [.06, .17, .108], [.1, .16, .104]], folds = { folds: 10, amp: .05, segments: 40 };
  const skirt = addGroup(THREE, joint('hips'), 'Magician’s robe'), r = brushes(tools, skirt, k); r.wrap(ROBE, grey, folds); r.wrap(slice(ROBE, -.788, -.735), dark, { ...folds, off: .006, taper: false });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; r.wrap(slice(ROBE, -.735, .05), yellow, { from: a - .075, to: a + .075, segments: 2, folds: 10, amp: .05, off: .005 }); }
  for (const a of [-.62, -.2, .2, .62]) { fit(tools, 'chest', 'top', yellow, { grow: .006 * k, high: .19 * k, from: a - .055, to: a + .055, segments: 2 }); fit(tools, 'spine', 'waist', yellow, { grow: .006 * k, from: a - .055, to: a + .055, segments: 2 }); }
  hips.wrap([[.03, .186, .124], [.07, .178, .12], [.105, .17, .114]], dark, { folds: 7, amp: .02, taper: false }); hips.ball(gold, 0, .07, .122, .042, .042, .014); hips.ball(matte(0x7a4ab8), 0, .07, .134, .022, .022, .008); hips.ball(matte(0x9a4a3c), -.17, -.03, .1, .055, .075, .05); hips.ring(gold, .02, .03, .008).position.set(-.17 * k, .03 * k, .1 * k); // belt and pouch
  // The cloak: a stiff collar, and cloth down his back that swings.
  const cloak = addGroup(THREE, joint('chest'), 'Cloak', 0, .18 * k, -.03 * k), b = brushes(tools, cloak, k), behind = { from: 1.75, to: TAU - 1.75, segments: 24, folds: 9, amp: .05 };
  const BACK = [[-1.2, .36, .25, -.02], [-.8, .31, .21, -.02], [-.4, .262, .165], [-.12, .225, .125], [0, .15, .08]]; b.wrap(BACK, 0x4a3f74, behind); b.wrap(slice(BACK, -1.2, -1.14), yellow, { ...behind, off: .005, taper: false });
  chest.wrap([[.15, .19, .135], [.2, .14, .108], [.235, .1, .094], [.3, .14, .13, -.01]], 0x4a3f74, { from: .5, to: TAU - .5, segments: 26 }); chest.wrap([[.29, .135, .126, -.009], [.305, .144, .134, -.011]], yellow, { from: .5, to: TAU - .5, segments: 26 }); for (const s of [-1, 1]) chest.ball(gold, s * .092, .18, .112, .02, .02, .012);
  for (const side of ['left', 'right']) { const arm = brushes(tools, joint(`${side}Elbow`), k); arm.wrap([[-.24, .125, .12], [-.16, .098, .095], [-.05, .074, .074], [.02, .064, .066]], grey, { folds: 7, amp: .07, segments: 22 }); arm.wrap([[-.244, .13, .125], [-.222, .123, .118]], yellow, { folds: 7, amp: .07, taper: false, segments: 22 }); }
  // The beard grows down from his chin and curls up at its end; the moustache curls too.
  const curl = (points, r0, r1) => points.forEach(([x, y, z], i) => { const size = r0 + (r1 - r0) * i / (points.length - 1); top.ball(hairs, x, y, z, size); });
  curl(Array.from({ length: 9 }, (_, i) => [0, .002 - i * .026, .088 + i * .004]), .034, .02);
  curl(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU * .9; return [0, -.215 - .036 * Math.sin(a), .165 - .042 * Math.cos(a)]; }), .02, .011);
  for (const s of [-1, 1]) curl(Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [s * (.018 + .1 * u), .068 - .03 * Math.sin(u * 3) + .05 * u * u, .112 - .03 * u * u]; }), .012, .008);
  // The hat: wound cloth that gets thinner and leans over, with a golden star at the tip.
  const hat = addGroup(THREE, joint('head'), 'Crooked hat', 0, .2 * head, -.012 * head), h = brushes(tools, hat, head);
  for (let i = 0; i < 9; i++) { const u = i / 8, lean = .11 * u * u, one = kit.mesh(new THREE.TorusGeometry((.128 - .088 * u) * head, .032 * head, 6, 18).rotateX(Math.PI / 2), i % 2 ? gold : i % 4 ? matte(dark) : matte(grey), lean * head, (.012 + i * .043) * head, 0, 1, 1, 1, hat); one.rotation.z = -.5 * u; h.ball(matte(grey), lean, .012 + i * .043, 0, .128 - .088 * u, .04, .128 - .088 * u); }
  for (const turn of [0, Math.PI / 4]) h.slab(gold, .15, .4, 0, .062, .062, .03).rotation.z = turn;
  h.ball(gold, 0, .035, .155, .03, .034, .014); h.ball(matte(0x7a4ab8), 0, .035, .167, .018, .021, .01);
  return living(createFace(tools, { iris: 0x4f8a3a, cheeks: 0xb8806a }), { skirt, cloak, long: true });
}

/** Princess Badra: a ruby gown with golden stars, a thick braid over her shoulder, and a crown with a moonstone. */
export function dressBadra(tools) {
  const { THREE, kit, joint, k, head } = tools, { mesh, matte } = kit, ruby = 0xe0305a, deep = 0xb81e4c, gold = matte(0xffc93c), pearl = matte(0xfff6ea), hair = matte(0x3a1e28), lightHair = matte(0x5a3040), hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k), top = brushes(tools, joint('head'), head);
  const WIDE = [[-.79, .39, .36], [-.64, .36, .325], [-.46, .318, .276], [-.26, .272, .218], [-.1, .242, .168], [-.03, .229, .144], [.03, .214, .128], [.11, .19, .116]], folds = { folds: 12, amp: .05, segments: 48 };
  const skirt = addGroup(THREE, joint('hips'), 'Badra’s gown'), s = brushes(tools, skirt, k); s.wrap(WIDE, 0xfff6ea, { ...folds, from: -.5, to: .5, segments: 16, off: -.004 }); s.wrap(WIDE, ruby, { ...folds, from: .42, to: TAU - .42, off: .006 });
  s.wrap(slice(WIDE, -.788, -.75), 0xffc93c, { ...folds, off: .012, taper: false }); s.wrap(slice(WIDE, -.73, -.66), deep, { ...folds, from: .42, to: TAU - .42, off: .011, taper: false });
  for (const t of [-1, 1]) s.wrap(WIDE, 0xffc93c, { ...folds, from: t * .44 - .035, to: t * .44 + .035, segments: 2, off: .01 });
  for (let i = 0; i < 24; i++) { const row = i % 3, a = .7 + (i + row * .33) / 24 * (TAU - 1.4), y = -.18 - row * .17, [, w, d] = slice(WIDE, y, .1)[0], out = 1.03 + .05 * (1 - (y + .79) / .9) * Math.cos(a * 12); s.ball(gold, Math.sin(a) * w * out, y, Math.cos(a) * d * out, .014); }
  hips.wrap([[.035, .214, .134], [.07, .206, .128], [.1, .196, .122]], 0xffc93c, { taper: false }); hips.ball(matte(0x3ac8c0), 0, .068, .134, .035, .035, .014);
  // A bodice with a wide golden collar of pearls, and trumpet sleeves.
  chest.wrap([[.13, .222, .16, .016], [.17, .176, .124, .01], [.2, .134, .098], [.222, .092, .084]], 0xffc93c, { segments: 30 }); chest.wrap([[.124, .228, .166, .016], [.142, .218, .156, .014]], deep, { segments: 30 });
  for (let i = 0; i < 11; i++) { const a = (i - 5) * .27; chest.ball(i % 2 ? pearl : matte(0x3ac8c0), Math.sin(a) * .176, .172, .012 + Math.cos(a) * .134, .013); }
  for (const side of ['left', 'right']) { const arm = brushes(tools, joint(`${side}Elbow`), k); arm.wrap([[-.235, .126, .12], [-.15, .096, .094], [-.05, .072, .072], [.02, .062, .064]], deep, { folds: 7, amp: .07, segments: 22 }); arm.wrap([[-.24, .131, .125], [-.218, .123, .118]], 0xffc93c, { folds: 7, amp: .07, taper: false, segments: 22 }); }
  // Her hair: a smooth cap open at the face, a parting, and the braid with golden beads.
  const open = 1.02; mesh(new THREE.SphereGeometry(1, 26, 14, Math.PI / 2 + open, TAU - open * 2, 0, Math.PI * .74), cloth(THREE, kit, 0x3a1e28), 0, .125 * head, -.016 * head, .152 * head, .164 * head, .15 * head, joint('head')); mesh(new THREE.SphereGeometry(1, 26, 5, 0, TAU, 0, Math.PI * .25), hair, 0, .125 * head, -.014 * head, .154 * head, .166 * head, .152 * head, joint('head'));
  for (const t of [-1, 1]) { for (let i = 0; i < 4; i++) top.ball(i % 2 ? lightHair : hair, t * (.03 + .03 * i), .228 - .02 * i * i * .55, .112 - .012 * i, .03, .024, .02); top.ball(gold, t * .136, .036, .02, .014, .02, .014); top.ball(matte(0x3ac8c0), t * .137, .012, .02, .01, .014, .01); }
  const braid = addGroup(THREE, joint('head'), 'Braid', .105 * head, .03 * head, -.05 * head), b = brushes(tools, braid, head); braid.rotation.set(-.3, 0, .16);
  for (let i = 0; i < 11; i++) { const r = .046 - .0016 * i; b.ball(i % 2 ? lightHair : hair, (i % 2 ? .012 : -.012), -.02 - i * .046, .035 + .012 * Math.min(i, 5), r, r * .8, r); if (i % 4 === 3) b.ball(gold, 0, -.04 - i * .046, .075 + .012 * Math.min(i, 5), .02); } b.ball(gold, 0, -.52, .095, .034, .028, .034); b.ball(hair, 0, -.565, .095, .026, .045, .026);
  // The crown: a golden band with five points, and a moonstone in front.
  const crown = addGroup(THREE, joint('head'), 'Crown', 0, .225 * head, 0), c = brushes(tools, crown, head); crown.rotation.x = -.16; c.wrap([[-.008, .138, .138], [.028, .143, .143]], 0xffc93c, { segments: 26 }); for (let i = 0; i < 5; i++) { const a = (i - 2) * .42, high = .085 - .014 * Math.abs(i - 2), spike = mesh(new THREE.ConeGeometry(.02 * head, high * head, 5), gold, Math.sin(a) * .138 * head, (.025 + high / 2) * head, Math.cos(a) * .138 * head, 1, 1, 1, crown); spike.rotation.y = a; c.ball(i % 2 ? matte(0x3ac8c0) : pearl, Math.sin(a) * .138, .03 + high, Math.cos(a) * .138, .013); } c.ball(matte(0xd8f4ff), 0, .014, .148, .024, .026, .012);
  return living(createFace(tools, { iris: 0x2f8a78, lashes: true }), { skirt, long: true }, (walk, phase, sit, time) => { braid.rotation.z = .16 + (.03 + .08 * walk) * Math.sin(phase * .5) + .012 * Math.sin(time); });
}

/** The customer: a long blue robe with a golden front, a white belt, a tall red and gold turban. */
export function dressCustomer(tools) {
  const { THREE, kit, joint, k } = tools, { matte } = kit, hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k), blue = 0x3f74c8, gold = 0xffc93c;
  const ROBE = [[-.72, .305, .26], [-.5, .268, .222], [-.28, .242, .184], [-.08, .22, .148], [.04, .2, .128], [.1, .184, .12]], skirt = addGroup(THREE, joint('hips'), 'Customer’s robe'), s = brushes(tools, skirt, k), folds = { folds: 9, amp: .055, segments: 36 };
  s.wrap(ROBE, blue, folds); s.wrap(slice(ROBE, -.718, -.675), gold, { ...folds, off: .007, taper: false }); s.wrap(ROBE, gold, { ...folds, from: -.1, to: .1, segments: 4, off: .006 }); s.wrap(slice(ROBE, -.66, -.645), 0x8ab4f0, { ...folds, off: .006, taper: false });
  fit(tools, 'chest', 'top', gold, { grow: .007 * k, high: .19 * k, from: -.16, to: .16, segments: 4 }); fit(tools, 'spine', 'waist', gold, { grow: .007 * k, from: -.16, to: .16, segments: 4 }); for (const y of [.14, .06, -.02]) chest.ball(matte(0xe8504a), 0, y, .136, .014);
  hips.wrap([[.03, .21, .136], [.065, .2, .13], [.105, .19, .126]], 0xfff2dc, { folds: 7, amp: .02, taper: false }); hips.ball(matte(0x9a5a34), .17, -.01, .09, .055, .07, .045); hips.ball(matte(gold), .18, .012, .13, .018, .018, .01); // his purse
  for (const side of ['left', 'right']) { const arm = brushes(tools, joint(`${side}Elbow`), k); arm.wrap([[-.225, .096, .094], [-.12, .08, .08], [.02, .066, .068]], blue, { folds: 7, amp: .05, segments: 20 }); arm.wrap([[-.23, .101, .099], [-.205, .096, .094]], gold, { folds: 7, amp: .05, taper: false, segments: 20 }); }
  turban(tools, 0xe05a3c, 0xffb84a, 0x3fc8b8);
  return living(createFace(tools, { iris: 0x4a3020 }), { skirt, long: true });
}

/** The musician: a red waistcoat with golden braid, a violet turban, and his lute. */
export function dressMusician(tools) {
  const { THREE, kit, joint, k } = tools, { matte } = kit, hips = brushes(tools, joint('hips'), k), red = 0xc8443c, gold = 0xffc93c, open = { from: .34, to: TAU - .34 };
  for (const [name, part] of [['chest', 'top'], ['spine', 'waist']]) { fit(tools, name, part, red, { grow: .012 * k, high: .17 * k, ...open }); for (const s of [-1, 1]) fit(tools, name, part, gold, { grow: .016 * k, high: .17 * k, from: s * .38 - .05, to: s * .38 + .05, segments: 2 }); }
  hips.wrap([[.0, .19, .13], [.05, .18, .12], [.1, .172, .116]], red, { ...open, folds: 7, amp: .04 }); hips.wrap([[.04, .186, .122], [.1, .176, .118]], gold, { folds: 6, amp: .02, taper: false });
  for (const side of ['left', 'right']) { const knee = brushes(tools, joint(`${side}Knee`), k); knee.wrap([[-.335, .05, .052], [-.3, .092, .092], [-.15, .1, .1], [.03, .08, .08]], 0x7a5aa8, { folds: 7, amp: .05, taper: false, segments: 20 }); }
  turban(tools, 0x7a5ac8, 0xa88af0, 0xffe08a);
  const lute = addGroup(THREE, joint('chest'), 'Lute', -.03 * k, -.12 * k, .3 * k); lute.rotation.set(-.15, 0, -1.12); // the neck points up to his left hand
  const b = brushes(tools, lute, k), wood = matte(0xb06a34), light = matte(0xf0c888), dark = matte(0x5a3420);
  b.ball(wood, 0, -.02, -.02, .17, .22, .1); b.ball(light, 0, -.02, .012, .158, .208, .076); b.ball(dark, 0, .02, .083, .042, .042, .01); b.ring(matte(0xe8b060), 0, .05, .006).position.set(0, .02 * k, .088 * k); b.slab(dark, 0, -.13, .078, .1, .018, .018);
  b.slab(dark, 0, .33, .035, .042, .36, .03); b.slab(wood, 0, .53, 0, .05, .12, .03).rotation.x = -.9; for (const s of [-1, 1]) for (const y of [.5, .545]) b.ball(light, s * .036, y, -.01, .016, .008, .008); for (const x of [-.012, -.004, .004, .012]) b.slab(matte(0xfff8ea), x, .17, .094, .003, .62, .003).rotation.x = -.06;
  return living(createFace(tools, { iris: 0x5a4a6a }));
}

export function dressSpiceSeller(tools) {
  const { THREE, joint, k } = tools, skirt = addGroup(THREE, joint('hips'), 'Seller’s skirt'), s = brushes(tools, skirt, k), rows = GOWN.map(([y, w, d]) => [y * .92, w * .98, d]), folds = { folds: 10, amp: .05, segments: 40 };
  s.wrap(rows, 0xf0b030, folds); s.wrap(slice(rows, -.72, -.66), 0xd8553c, { ...folds, off: .007, taper: false }); s.wrap(slice(rows, -.64, -.62), 0xfff0d0, { ...folds, off: .007, taper: false });
  brushes(tools, joint('hips'), k).wrap([[.035, .212, .13], [.1, .194, .12]], 0xd8553c, { folds: 8, amp: .02, taper: false });
  for (const side of ['left', 'right']) brushes(tools, joint(`${side}Elbow`), k).wrap([[-.19, .092, .09], [-.1, .078, .078], [.02, .066, .068]], 0xf0b030, { folds: 7, amp: .06, segments: 20 });
  const tail = headscarf(tools, 0xd8553c, 0xffe08a);
  return living(createFace(tools, { iris: 0x4a2c1c, lashes: true }), { skirt, long: true }, (walk, phase, sit, time) => tail.rotation.set(0, 0, .05 * Math.sin(time * 1.2)));
}
