import { addGroup } from '../../core/geometry.js';
import { createPerson } from './people.js';
import { TAU, lambert } from './props.js';

// Who is who in "Aladdin and the Magic Lamp": looks for createPerson (people.js). All
// original designs after the old tale, not a film: Aladdin wears a stitched round cap and an
// orange tunic full of patches his mother sewed on.

/** Drawing helpers in a joint's own space; `s` is the scale of the body or the head. */
function brushes({ THREE, kit }, parent, s) {
  const { mesh, box, round } = kit;
  return {
    ball: (material, x, y, z, a, b = a, c = a) => mesh(round, material, x * s, y * s, z * s, a * s, b * s, c * s, parent),
    slab: (material, x, y, z, w, h, d) => mesh(box, material, x * s, y * s, z * s, w * s, h * s, d * s, parent),
    /** An open tube of cloth from radius `low` to `high`, flattened by `deep`. */
    tube: (material, y, high, low, h, deep = 1, sides = 18) => mesh(new THREE.CylinderGeometry(high * s, low * s, h * s, sides, 1, true), material, 0, y * s, 0, 1, 1, deep, parent),
    ring: (material, y, r, thick, deep = 1) => mesh(new THREE.TorusGeometry(r * s, thick * s, 6, 20).rotateX(Math.PI / 2), material, 0, y * s, 0, 1, 1, deep, parent),
  };
}
const cloth = (THREE, color) => lambert(THREE, color, { side: THREE.DoubleSide });

/** Big shiny eyes and rosy cheeks in place of the plain face's eyes. Returns the two eyes (they blink). */
function brightFace(tools, { iris = 0x5a3420, lashes = false } = {}) {
  const { THREE, kit, joint, head: s } = tools, { mesh, round, matte } = kit, face = addGroup(THREE, joint('head'), 'Bright face');
  face.scale.setScalar(s);
  for (const part of joint('head').children) if (part.isMesh && ['eye', 'iris', 'cream'].includes(part.name)) part.visible = false;
  const eyes = [-1, 1].map(side => {
    const eye = addGroup(THREE, face, 'Bright eye', side * .051, .112, .1, side * .3), put = (material, x, y, z, a, b, c) => mesh(round, material, x, y, z, a, b, c, eye);
    mesh(new THREE.SphereGeometry(1, 14, 10), matte(0xfffdf8), 0, 0, 0, .027, .028, .012, eye);
    mesh(new THREE.SphereGeometry(1, 14, 10), matte(iris), -side * .002, -.001, .006, .02, .0235, .011, eye);
    mesh(new THREE.SphereGeometry(1, 12, 8), matte(0x1a1214), -side * .002, 0, .012, .0125, .0165, .0085, eye);
    put(new THREE.MeshBasicMaterial({ color: 0xffffff }), .005, .0085, .02, .006, .007, .003);
    const lid = mesh(new THREE.TorusGeometry(.027, .0034, 5, 12, Math.PI * .84), matte(0x2a1c1a), 0, .001, .007, 1, 1.04, 1, eye); lid.rotation.z = Math.PI * .08;
    if (lashes) for (const turn of [.5, .95]) mesh(round, matte(0x2a1c1a), side * .029, .028 * Math.sin(turn), .006, .008, .0026, .0026, eye).rotation.z = side * turn;
    return eye;
  });
  for (const side of [-1, 1]) mesh(round, matte(0xe08468), side * .082, .068, .077, .019, .012, .008, face).rotation.y = side * .75;
  return eyes;
}

/** Blinking, and whatever else swings after the steps (`swing(walk, phase)`). */
function living(eyes, swing = () => {}) {
  let time = 1, phase = 0, asleep = 0;
  const show = walk => { const u = time % 3.7, blink = u < .18 ? Math.sin(u / .18 * Math.PI) : 0; for (const eye of eyes) eye.scale.y = 1 - .92 * Math.max(blink, asleep); swing(walk, phase); };
  return {
    update(dt, person) { const walk = Math.max(person.pose('walk'), person.pose('cheer')); asleep = person.pose('sleep'); time += dt; phase += dt * (2 + 5 * walk); show(walk); },
    reset() { time = 1; phase = asleep = 0; show(0); },
  };
}

function dressAladdin(tools) {
  const { THREE, kit, joint, k, head } = tools, { matte } = kit;
  const orange = cloth(THREE, 0xf08a2c), cream = matte(0xfff0d0), teal = matte(0x1f9a9a), gold = matte(0xffc93c), plum = matte(0x8a3f8f), curl = matte(0x2c1c1a), curlLight = matte(0x4a3026);
  const chest = brushes(tools, joint('chest'), k), hips = brushes(tools, joint('hips'), k), top = brushes(tools, joint('head'), head);
  // The long tunic: skirt with a teal hem and gold dots, and an open collar.
  hips.tube(orange, -.13, .182, .278, .42, .82); hips.tube(teal, -.32, .281, .289, .05, .82); hips.tube(gold, -.285, .275, .277, .012, .82);
  for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU; hips.ball(gold, Math.sin(a) * .29, -.32, Math.cos(a) * .29 * .82, .011); }
  chest.ring(teal, .222, .083, .016, .9); chest.slab(cream, 0, .13, .132, .055, .15, .016); chest.slab(teal, -.034, .13, .136, .014, .16, .016); chest.slab(teal, .034, .13, .136, .014, .16, .016);
  // Patches, each with four stitches.
  const patch = (on, color, x, y, z, size, tilt, yaw) => {
    const stitched = addGroup(THREE, on, 'Patch', x * k, y * k, z * k); stitched.rotation.set(0, yaw, tilt, 'YXZ');
    const p = brushes(tools, stitched, k); p.slab(matte(color), 0, 0, 0, size, size, .012);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, thread = p.slab(cream, Math.sin(a) * size * .5, Math.cos(a) * size * .5, .008, .007, size * .3, .006); thread.rotation.z = -a; }
  };
  patch(joint('chest'), 0x4a9ae0, .092, -.02, .128, .075, .15, .25); patch(joint('chest'), 0x7cc458, -.1, .07, -.118, .08, -.1, Math.PI);
  patch(joint('hips'), 0xe8506a, -.115, -.13, .186, .085, -.12, -.36); patch(joint('hips'), 0xffd84a, .175, -.22, .128, .075, .1, .95); patch(joint('hips'), 0x4a9ae0, .08, -.2, -.208, .085, .15, Math.PI - .3);
  // A plum sash; its two ends swing when he runs.
  hips.tube(plum, .07, .19, .186, .075, .74); hips.ball(plum, .13, .065, .105, .036, .032, .026);
  const ends = [0, 1].map(i => { const end = addGroup(THREE, joint('hips'), 'Sash end', (.12 + i * .035) * k, .05 * k, .128 * k), b = brushes(tools, end, k); b.slab(plum, 0, -.13, 0, .042, .26, .012); b.slab(gold, 0, -.262, 0, .044, .018, .014); return end; });
  // Baggy trousers, gathered at the ankle, and slippers with a curled toe.
  for (const side of ['left', 'right']) {
    const knee = brushes(tools, joint(`${side}Knee`), k), foot = brushes(tools, joint(`${side}Ankle`), k), arm = brushes(tools, joint(`${side}Elbow`), k);
    knee.ball(cream, 0, -.17, -.005, .092, .15, .092); knee.tube(teal, -.315, .062, .06, .03);
    foot.ball(plum, 0, -.03, .15, .034, .028, .05); foot.ball(plum, 0, .005, .19, .02, .026, .02); foot.ball(gold, 0, .036, .185, .014);
    arm.tube(teal, -.19, .054, .057, .035);
  }
  // Curls all round, and a round teal cap with golden stitching.
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; if (Math.cos(a) < .62) top.ball(i % 3 ? curl : curlLight, Math.sin(a) * .128, .15 - .028 * (i % 2), Math.cos(a) * .112 - .012, .034, .036, .034); }
  for (const [x, y] of [[-.085, .172], [-.045, .186], [0, .181], [.045, .189], [.085, .171]]) top.ball(x ? curl : curlLight, x, y, .102 - Math.abs(x) * .25, .028, .025, .022);
  const cap = addGroup(THREE, joint('head'), 'Stitched cap', 0, .245 * head, -.012 * head); cap.rotation.set(-.08, 0, .08);
  const c = brushes(tools, cap, head); c.tube(teal, 0, .124, .139, .085); c.ball(teal, 0, .038, 0, .124, .036, .124); c.tube(gold, -.036, .1395, .1405, .014);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const stitch = c.slab(i % 2 ? gold : cream, Math.sin(a) * .134, .004, Math.cos(a) * .134, .026, .026, .008); stitch.rotation.set(-.17, a, Math.PI / 4, 'YXZ'); }
  c.ball(gold, 0, .078, 0, .018);
  return living(brightFace(tools), (walk, phase) => ends.forEach((end, i) => end.rotation.set(-.12 - .4 * walk - .14 * walk * Math.sin(phase + i), 0, (.05 + .1 * walk) * Math.sin(phase * .6 + i * .8))));
}

/** A cloth round the head, open at the face, with folds over the shoulders. */
function headscarf(tools, color, edge) {
  const { THREE, joint, k, head } = tools, { mesh } = tools.kit, scarf = cloth(THREE, color), trim = tools.kit.matte(edge), open = .98;
  const top = joint('head'), chest = brushes(tools, joint('chest'), k);
  const hood = new THREE.SphereGeometry(1, 22, 12, Math.PI / 2 + open, TAU - open * 2, 0, Math.PI * .84);
  mesh(hood, scarf, 0, .125 * head, -.022 * head, .163 * head, .176 * head, .16 * head, top);
  mesh(new THREE.SphereGeometry(1, 22, 5, 0, TAU, 0, Math.PI * .27), scarf, 0, .125 * head, -.018 * head, .165 * head, .178 * head, .164 * head, top);
  const band = mesh(new THREE.TorusGeometry(.136 * head, .011 * head, 6, 22, Math.PI * .8), trim, 0, .118 * head, .052 * head, 1, 1.06, 1, top); band.rotation.set(-.1, 0, Math.PI * .1);
  chest.tube(scarf, .19, .1, .205, .13, .86); chest.tube(trim, .126, .204, .209, .014, .86); chest.ring(scarf, .245, .088, .034, .95);
}

function dressMother(tools) {
  const { THREE, kit, joint, k, head } = tools, { matte } = kit, wine = cloth(THREE, 0xb8406a), rose = matte(0xf6a8b8), gold = matte(0xffc93c), white = matte(0xfff8ea);
  const hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k);
  hips.tube(wine, -.33, .17, .33, .82, .88); hips.tube(gold, -.7, .322, .33, .03, .88); hips.tube(rose, -.64, .307, .313, .045, .88); hips.tube(rose, .06, .178, .178, .06, .8);
  // An apron with a pocket full of ribbons, and three spools of thread.
  const apron = kit.mesh(new THREE.CylinderGeometry(.182 * k, .3 * k, .5 * k, 14, 1, true, -.75, 1.5), cloth(THREE, 0xfff2dc), 0, -.2 * k, .012 * k, 1, 1, .88, joint('hips')); apron.rotation.x = 0;
  hips.slab(rose, 0, -.17, .245, .15, .1, .012); [0xffc93c, 0x4ab8d8, 0x7cc458].forEach((tint, i) => { hips.ball(matte(tint), (i - 1) * .045, -.115, .235, .022, .034, .016); hips.slab(white, (i - 1) * .045, -.08, .235, .03, .008, .02); });
  headscarf(tools, 0x2f9a6a, 0xffe08a);
  // A yellow measuring tape round her neck, a red pincushion on her wrist.
  for (const s of [-1, 1]) { const tape = chest.slab(gold, s * .07, .02, .152, .026, .26, .008); tape.rotation.set(-.1, 0, s * .06); for (let i = 0; i < 4; i++) chest.slab(matte(0x6a4a34), s * .07, -.07 + i * .055, .158 + i * .0055, .018, .006, .008); }
  const wrist = brushes(tools, joint('rightElbow'), k); wrist.ball(matte(0xe8504a), 0, -.2, .05, .034, .034, .022); for (let i = 0; i < 5; i++) wrist.ball(white, Math.sin(i * 1.257) * .016, -.2 + Math.cos(i * 1.257) * .016, .073, .006);
  return living(brightFace(tools, { iris: 0x4a6a3a, lashes: true }));
}

/** A wound turban with a jewel or a loose end. */
function turban(tools, color, light, jewel) {
  const { THREE, kit, joint, head } = tools, wrap = addGroup(THREE, joint('head'), 'Turban', 0, .215 * head, -.012 * head), b = brushes(tools, wrap, head), base = kit.matte(color), fold = kit.matte(light);
  b.ball(base, 0, .05, 0, .13, .1, .13);
  [[0, .142, .034, .1], [.04, .135, .034, -.12], [.082, .11, .032, .14]].forEach(([y, r, thick, tilt], i) => { b.ring(i % 2 ? fold : base, y, r, thick).rotation.set(tilt, 0, tilt * 1.4); });
  if (jewel) { b.ball(kit.matte(0xffc93c), 0, .05, .158, .03, .034, .014); b.ball(kit.matte(jewel), 0, .05, .17, .018, .022, .012); }
}

/** The magician: a thin man in a long striped robe, with a curled beard and a tall crooked hat. Sly, but silly. */
function dressMagician(tools) {
  const { THREE, kit, joint, k, head } = tools, { matte } = kit, grey = cloth(THREE, 0x6d6a86), yellow = matte(0xf2c230), dark = matte(0x3c3850), hairs = matte(0x2a2632), hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k), top = brushes(tools, joint('head'), head);
  hips.tube(grey, -.33, .16, .3, .84, .84); hips.tube(dark, -.725, .296, .302, .05, .84);
  for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU, stripe = hips.slab(yellow, Math.sin(a) * .238, -.33, Math.cos(a) * .238 * .84, .034, .76, .014); stripe.rotation.set(-.16, a, 0, 'YXZ'); }
  for (const x of [-.09, -.03, .03, .09]) chest.slab(yellow, x, .05, .132 - Math.abs(x) * .12, .018, .3, .012); // the stripes go on over his chest
  hips.tube(dark, .06, .182, .182, .07, .78); hips.ball(yellow, 0, .06, .148, .042, .042, .014); hips.ball(matte(0x9a4a3c), -.17, -.03, .07, .055, .075, .05); // belt and pouch
  chest.tube(dark, .205, .1, .19, .1, .86); chest.tube(yellow, .157, .189, .194, .014, .86); // a short collar
  for (const side of ['left', 'right']) { const arm = brushes(tools, joint(`${side}Elbow`), k); arm.tube(grey, -.13, .062, .125, .2); arm.tube(yellow, -.226, .124, .128, .016); }
  // The beard grows down from his chin and curls up at its end; the moustache curls too.
  const curl = (points, r0, r1) => points.forEach(([x, y, z], i) => { const r = r0 + (r1 - r0) * i / (points.length - 1); top.ball(hairs, x, y, z, r); });
  curl(Array.from({ length: 9 }, (_, i) => [0, .005 - i * .026, .088 + i * .004]), .036, .02);
  curl(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU * .9; return [0, -.215 - .036 * Math.sin(a), .165 - .042 * Math.cos(a)]; }), .02, .011);
  for (const s of [-1, 1]) curl(Array.from({ length: 11 }, (_, i) => { const u = i / 10; return [s * (.018 + .1 * u), .064 - .03 * Math.sin(u * 3) + .05 * u * u, .112 - .03 * u * u]; }), .013, .008);
  // The hat: wound cloth that gets thinner and leans over, with a golden star at the tip.
  const hat = addGroup(THREE, joint('head'), 'Crooked hat', 0, .2 * head, -.012 * head), h = brushes(tools, hat, head);
  for (let i = 0; i < 9; i++) { const u = i / 8, lean = .11 * u * u, one = kit.mesh(new THREE.TorusGeometry((.128 - .088 * u) * head, .032 * head, 6, 18).rotateX(Math.PI / 2), i % 2 ? yellow : i % 4 ? dark : matte(0x6d6a86), lean * head, (.012 + i * .043) * head, 0, 1, 1, 1, hat); one.rotation.z = -.5 * u; h.ball(matte(0x6d6a86), lean, .012 + i * .043, 0, .128 - .088 * u, .04, .128 - .088 * u); }
  for (const turn of [0, Math.PI / 4]) h.slab(yellow, .15, .4, 0, .062, .062, .03).rotation.z = turn;
  return living(brightFace(tools, { iris: 0x4f8a3a }));
}

/** Princess Badra: a ruby gown with golden stars, a thick braid over her shoulder, and a crown with a moonstone. */
function dressBadra(tools) {
  const { THREE, kit, joint, k, head } = tools, { mesh, matte } = kit, ruby = cloth(THREE, 0xe0305a), deep = cloth(THREE, 0xb81e4c), gold = matte(0xffc93c), pearl = matte(0xfff6ea), hair = matte(0x3a1e28), lightHair = matte(0x5a3040), hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k), top = brushes(tools, joint('head'), head);
  hips.tube(ruby, -.33, .165, .37, .82, .92); hips.tube(gold, -.715, .362, .37, .035, .92); hips.tube(deep, -.65, .342, .358, .07, .92); hips.tube(gold, .06, .172, .172, .055, .8); hips.ball(matte(0x3ac8c0), 0, .06, .145, .035, .035, .014);
  for (let i = 0; i < 18; i++) { const row = i % 3, a = (i + row * .33) / 18 * TAU, y = -.2 - row * .16, r = .165 + (.075 - y) * .25 + .008; hips.ball(gold, Math.sin(a) * r, y, Math.cos(a) * r * .92, .013); }
  for (const s of [-1, 1]) { const flap = hips.slab(pearl, s * .03, -.33, .27, .05, .74, .01); flap.rotation.set(-.245, 0, s * .06); }
  chest.ring(gold, .2, .1, .018, .9); for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; chest.ball(i % 2 ? pearl : gold, Math.sin(a) * .125, .19 - .055 * Math.cos(a), .02 + Math.cos(a) * .125, .014); }
  for (const side of ['left', 'right']) { const arm = brushes(tools, joint(`${side}Elbow`), k); arm.tube(deep, -.12, .06, .115, .2); arm.tube(gold, -.216, .114, .118, .016); }
  // Her hair: a smooth cap open at the face, a parting, and the braid with golden beads.
  const open = 1.02; mesh(new THREE.SphereGeometry(1, 22, 12, Math.PI / 2 + open, TAU - open * 2, 0, Math.PI * .74), cloth(THREE, 0x3a1e28), 0, .125 * head, -.016 * head, .152 * head, .164 * head, .15 * head, joint('head')); mesh(new THREE.SphereGeometry(1, 22, 5, 0, TAU, 0, Math.PI * .25), hair, 0, .125 * head, -.014 * head, .154 * head, .166 * head, .152 * head, joint('head'));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) top.ball(i % 2 ? lightHair : hair, s * (.03 + .03 * i), .228 - .02 * i * i * .55, .112 - .012 * i, .03, .024, .02);
  const braid = addGroup(THREE, joint('head'), 'Braid', .105 * head, .03 * head, -.05 * head), b = brushes(tools, braid, head); braid.rotation.set(-.3, 0, .16);
  for (let i = 0; i < 11; i++) { const r = .046 - .0016 * i; b.ball(i % 2 ? lightHair : hair, (i % 2 ? .012 : -.012), -.02 - i * .046, .035 + .012 * Math.min(i, 5), r, r * .8, r); if (i % 4 === 3) b.ball(gold, 0, -.04 - i * .046, .075 + .012 * Math.min(i, 5), .02); } b.ball(gold, 0, -.52, .095, .034, .028, .034); b.ball(hair, 0, -.565, .095, .026, .045, .026);
  // The crown: a golden band with five points, and a moonstone in front.
  const crown = addGroup(THREE, joint('head'), 'Crown', 0, .225 * head, 0), c = brushes(tools, crown, head); crown.rotation.x = -.16; c.tube(cloth(THREE, 0xffc93c), .01, .142, .138, .035); for (let i = 0; i < 5; i++) { const a = (i - 2) * .42, high = .085 - .014 * Math.abs(i - 2), spike = mesh(new THREE.ConeGeometry(.02 * head, high * head, 5), gold, Math.sin(a) * .138 * head, (.025 + high / 2) * head, Math.cos(a) * .138 * head, 1, 1, 1, crown); spike.rotation.y = a; c.ball(i % 2 ? matte(0x3ac8c0) : pearl, Math.sin(a) * .138, .03 + high, Math.cos(a) * .138, .013); } c.ball(matte(0xd8f4ff), 0, .014, .148, .024, .026, .012);
  return living(brightFace(tools, { iris: 0x2f8a78, lashes: true }), (walk, phase) => { braid.rotation.z = .16 + (.03 + .08 * walk) * Math.sin(phase * .7); });
}

export const LOOKS = Object.freeze({
  aladdin: { id: 'aladdin', name: 'Aladdin', young: true, height: 2.02, headSize: 1.32, preset: 'slim', skin: '#d29a6c', hair: { style: 'short', color: '#2c1c1a' }, face: { noseSize: .85, eyebrowShape: 'arched', eyebrowColor: '#2c1c1a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f08a2c' }, bottom: { style: 'trousers', color: '#fff0d0' }, footwear: { style: 'shoes', color: '#8a3f8f' } },
    reactions: ['wave', 'cheer'], dress: dressAladdin },
  mother: { id: 'mother', name: 'Mother', height: 1.7, headSize: 1.22, preset: 'female', skin: '#d8a276', hair: { style: 'bald', color: '#2c1c1a' }, face: { noseSize: .85, eyebrowShape: 'arched', eyebrowColor: '#3a2622' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#b8406a' }, bottom: { style: 'trousers', color: '#8a2f50' }, footwear: { style: 'shoes', color: '#6a3a5a' } },
    reactions: ['wave', 'clap'], dress: dressMother },
  magician: { id: 'magician', name: 'Magician', height: 2.12, headSize: 1.12, preset: 'slim', skin: '#c49a78', hair: { style: 'short', color: '#2a2632' }, face: { noseSize: 1.35, eyebrowShape: 'angled', eyebrowColor: '#2a2632' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#6d6a86' }, bottom: { style: 'trousers', color: '#3c3850' }, footwear: { style: 'shoes', color: '#f2c230' } },
    reactions: ['spell', 'laugh'], sounds: ['magic', 'chuckle'], dress: dressMagician },
  badra: { id: 'badra', name: 'Princess Badra', young: true, height: 1.74, headSize: 1.28, preset: 'female', skin: '#c98a60', hair: { style: 'bald', color: '#3a1e28' }, face: { noseSize: .8, eyebrowShape: 'arched', eyebrowColor: '#3a1e28' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#e0305a' }, bottom: { style: 'trousers', color: '#b81e4c' }, footwear: { style: 'shoes', color: '#ffc93c' } },
    reactions: ['wave', 'cheer'], dress: dressBadra },
  customer: { id: 'customer', name: 'Customer', height: 1.76, preset: 'normal', skin: '#a86c46', hair: { style: 'short', color: '#2a1e1c' }, face: { facialHair: 'mustache', facialHairColor: '#2a1e1c' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#3f74c8' }, bottom: { style: 'trousers', color: '#2f4f8a' }, footwear: { style: 'shoes', color: '#6a4630' } },
    reactions: ['nod', 'cheer'],
    dress(tools) { // a long blue robe with a golden front, a white belt, a tall red and gold turban
      const { THREE, kit, joint, k } = tools, { matte } = kit, hips = brushes(tools, joint('hips'), k), chest = brushes(tools, joint('chest'), k), gold = matte(0xffc93c);
      hips.tube(cloth(THREE, 0x3f74c8), -.31, .176, .3, .78, .84); hips.tube(gold, -.67, .293, .299, .04, .84); hips.tube(matte(0xfff2dc), .06, .186, .186, .08, .78);
      hips.slab(gold, 0, -.3, .2, .03, .7, .012).rotation.x = -.13; chest.slab(gold, 0, .05, .14, .035, .32, .014); for (const y of [.14, .06, -.02]) chest.ball(matte(0xe8504a), 0, y, .15, .014);
      turban(tools, 0xe05a3c, 0xffb84a, 0x3fc8b8);
    } },
  musician: { id: 'musician', name: 'Musician', height: 1.84, preset: 'slim', skin: '#b87e54', hair: { style: 'buzz_cut', color: '#e4e4e8' }, face: { facialHair: 'beard', facialHairColor: '#f0f0f2', eyebrowColor: '#dcdce0' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#fff6e4' }, bottom: { style: 'trousers', color: '#7a5aa8' }, footwear: { style: 'shoes', color: '#6a4630' } },
    reactions: ['strum'], sounds: ['oud'], idle: 'strum',
    dress(tools) { // a red waistcoat, a violet turban, and his lute
      const { THREE, kit, joint, k } = tools, { matte } = kit, chest = brushes(tools, joint('chest'), k), hips = brushes(tools, joint('hips'), k), red = matte(0xc8443c), gold = matte(0xffc93c);
      for (const s of [-1, 1]) { chest.slab(red, s * .1, .04, .128, .11, .34, .024); chest.slab(gold, s * .046, .04, .134, .012, .34, .022); } chest.slab(red, 0, .04, -.13, .3, .34, .024); hips.tube(gold, .06, .186, .186, .06, .76);
      turban(tools, 0x7a5ac8, 0xa88af0, 0xffe08a);
      const lute = addGroup(THREE, joint('chest'), 'Lute', -.03 * k, -.12 * k, .3 * k); lute.rotation.set(-.15, 0, -1.12); // the neck points up to his left hand
      const b = brushes(tools, lute, k), wood = matte(0xb06a34), light = matte(0xf0c888), dark = matte(0x5a3420);
      b.ball(wood, 0, -.02, -.02, .17, .22, .1); b.ball(light, 0, -.02, .012, .158, .208, .076); b.ball(dark, 0, .02, .083, .042, .042, .01); b.slab(dark, 0, -.13, .078, .1, .018, .018);
      b.slab(dark, 0, .33, .035, .042, .36, .03); b.slab(wood, 0, .53, 0, .05, .12, .03).rotation.x = -.9; for (const x of [-.012, -.004, .004, .012]) b.slab(matte(0xfff8ea), x, .17, .094, .003, .62, .003).rotation.x = -.06;
    } },
  'spice-seller': { id: 'spice-seller', name: 'Spice seller', height: 1.72, preset: 'female', skin: '#9a623e', hair: { style: 'bald', color: '#241818' }, face: { eyeSize: 1.25 },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#f0b030' }, bottom: { style: 'trousers', color: '#b87820' }, footwear: { style: 'sandals', color: '#6a4630' } },
    reactions: ['wave', 'cheer'],
    dress(tools) { const hips = brushes(tools, tools.joint('hips'), tools.k); hips.tube(cloth(tools.THREE, 0xf0b030), -.32, .172, .3, .8, .86); hips.tube(tools.kit.matte(0xd8553c), -.68, .294, .3, .04, .86); headscarf(tools, 0xd8553c, 0xffe08a); } },
});

export const createCharacter = (THREE, parent, kit, who, options) => createPerson(THREE, parent, kit, LOOKS[who], options);
