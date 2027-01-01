import { cloth, drape } from '../../core/cloth.js';
import { addGroup } from '../../core/geometry.js';

// Winter clothes for the farmer and his child (scene 7): warm coats with fleece at the edges,
// mittens, and hats. Sizes are for a rig of height 1.82 and scaled with the wearer's.
const TAU = Math.PI * 2;
const LOOK = {
  farmer: { coat: 0x5f6f8e, trim: 0xe9dcc4, hat: 0x7a5a3e, mitten: 0x8a4a3a, button: 0xd8b878, hem: -.4 },
  child: { coat: 0x3f86bf, trim: 0xfdf6ea, hat: 0xc83a32, mitten: 0xc83a32, button: 0xf6e2b0, hem: -.27 },
};

/** Dresses a rig; returns { scarf }, the red scarf round the wearer's neck (the farmer gives his away). */
export function dressForWinter(THREE, kit, id, joints, s) {
  const look = LOOK[id], coat = cloth(THREE, kit, look.coat), trim = cloth(THREE, kit, look.trim), red = cloth(THREE, kit, 0xc83a32), dark = cloth(THREE, kit, 0xa52c28);
  const wide = id === 'child' ? 1.06 : 1, [hips, chest, head] = ['hips', 'chest', 'head'].map(name => joints.get(name));
  const rows = list => list.map(([y, w, d, z = 0]) => [y * s, w * s * wide, d * s * wide, z * s]);
  const put = (parent, list, material, options) => kit.mesh(drape(THREE, rows(list), { segments: 26, ...options }), material, 0, 0, 0, 1, 1, 1, parent);
  // The coat: a skirt that opens in front for his stride, a belt, a full chest with a seam and buttons.
  const open = { from: .2, to: TAU - .2, folds: 7, amp: .035 }, H = look.hem;
  const tails = addGroup(THREE, hips, 'Coat tails');
  put(tails, [[H, .262, .212], [H * .55, .235, .18], [0, .198, .142], [.16, .182, .126]], coat, open);
  put(tails, [[H - .012, .272, .222], [H + .045, .268, .218]], trim, { ...open, taper: false });
  put(hips, [[.09, .192, .136], [.15, .188, .133]], cloth(THREE, kit, 0x5a4030));
  kit.mesh(kit.box, kit.matte(look.button), 0, .12 * s, .137 * s * wide, .05 * s, .05 * s, .014, hips);
  put(chest, [[-.15, .182, .135], [0, .196, .142], [.1, .218, .147], [.17, .212, .136], [.22, .15, .1]], coat);
  put(chest, [[-.15, .186, .14], [0, .2, .147], [.1, .222, .152], [.17, .216, .14]], trim, { from: -.11, to: .11, segments: 3 });
  for (const y of [-.1, 0, .1]) kit.mesh(kit.round, kit.matte(look.button), .03 * s, y * s, (.15 + .005 * y) * s * wide, .017 * s, .017 * s, .01, chest);
  put(chest, [[.17, .2, .15], [.215, .17, .13], [.262, .115, .105], [.25, .1, .09]], trim, { folds: 13, amp: .03, taper: false });
  // Mittens with fleece cuffs.
  for (const side of ['left', 'right']) {
    const wrist = joints.get(`${side}Wrist`), mitten = kit.matte(look.mitten), k = side === 'left' ? 1 : -1;
    kit.mesh(kit.round, kit.matte(look.trim), 0, .005 * s, 0, .058 * s, .034 * s, .058 * s, wrist);
    kit.mesh(kit.round, mitten, 0, -.085 * s, .008, .052 * s, .085 * s, .046 * s, wrist);
    kit.mesh(kit.round, mitten, k * -.045 * s, -.06 * s, .025 * s, .022 * s, .042 * s, .022 * s, wrist).rotation.z = k * -.5;
  }
  // The red scarf: a thick roll round the neck, with two fringed ends in front.
  const scarf = addGroup(THREE, chest, id === 'farmer' ? 'Farmer’s scarf' : 'Small scarf', 0, .235 * s, .005);
  const roll = new THREE.TorusGeometry(.112 * s, .046 * s, 6, 14);
  kit.mesh(roll, red, 0, 0, 0, 1, 1, 1, scarf).rotation.x = Math.PI / 2 + .12;
  kit.mesh(roll, dark, 0, .035 * s, -.01 * s, .9, .9, .8, scarf).rotation.x = Math.PI / 2 - .1;
  for (const [x, h, turn, paint] of [[.05, .28, .12, red], [-.015, .2, -.1, dark]]) {
    const end = addGroup(THREE, scarf, 'Scarf end', x * s, -.03 * s, .145 * s);
    end.rotation.set(-.12, 0, turn);
    kit.mesh(kit.box, paint, 0, -h * s / 2, 0, .08 * s, h * s, .026 * s, end);
    kit.mesh(kit.box, trim, 0, -h * s * .78, .002, .082 * s, .022 * s, .028 * s, end);
    for (const f of [-1, 0, 1]) kit.mesh(kit.box, paint, f * .026 * s, -(h + .02) * s, 0, .014 * s, .05 * s, .016 * s, end);
  }
  const big = id === 'child' ? .93 : 1.14, hat = addGroup(THREE, head, 'Warm hat', 0, .155 * big, -.012), wool = cloth(THREE, kit, look.hat);
  const on = (list, material, options) => kit.mesh(drape(THREE, list.map(([y, w, d]) => [y * big, w * big, d * big]), { segments: 24, ...options }), material, 0, 0, 0, 1, 1, 1, hat);
  hat.rotation.x = -.14;
  if (id === 'farmer') {
    // A fleece cap with flaps over the ears.
    on([[-.01, .156, .158], [.06, .158, .16], [.12, .13, .135], [.15, .07, .075], [.156, .002, .002]], wool);
    on([[-.012, .168, .168], [.055, .172, .172]], trim, { folds: 15, amp: .025, taper: false });
    for (const side of [-1, 1]) { kit.mesh(kit.round, trim, side * .152 * big, -.065 * big, -.005, .03 * big, .085 * big, .062 * big, hat); kit.mesh(kit.round, wool, side * .166 * big, -.06 * big, -.005, .022 * big, .072 * big, .05 * big, hat); }
  } else {
    // A knitted cap with a turned-up rim and a bobble.
    on([[-.01, .15, .152], [.07, .152, .155], [.14, .12, .125], [.185, .06, .065], [.196, .002, .002]], wool, { folds: 16, amp: .03, taper: false });
    on([[-.02, .164, .166], [.045, .164, .166]], trim, { folds: 20, amp: .03, taper: false });
    kit.mesh(kit.round, trim, 0, .215 * big, -.01, .058, .055, .058, hat);
  }
  return { scarf };
}
