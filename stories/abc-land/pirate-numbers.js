import { addGroup } from '../../core/geometry.js';
import { around } from './layout.js';
import { arc, segments } from './letter-objects.js';
import { HULL } from './pirate-set.js';

// The five number look-alikes of scene 7 (the pirate sea, user 2026-12-19): numbers 1
// to 5, found like the letters (badge "3 found!", the voice says "three"). Same rules:
// each is built in its own plane facing the camera (+z towards the child, the number's
// left on local -x, never mirrored) and `strokes` trace it for the glowing outline.
// They stand on the deck close to the child, all well under 30° up.
export const PIRATE_NUMBERS = Object.freeze({
  1: around(18, 6),
  2: around(95, 3.5, HULL.rail + .05),
  3: around(150, 4.2),
  4: around(210, 7.6, HULL.poopHeight),
  5: around(285, 3.6),
});

/** A rounded bar from (x1, y1) to (x2, y2) in the number's plane. */
function bar(THREE, kit, parent, [x1, y1], [x2, y2], radius, material, z = 0, sides = 6) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const piece = kit.mesh(new THREE.CylinderGeometry(radius, radius, length + radius, sides), material, (x1 + x2) / 2, (y1 + y2) / 2, z, 1, 1, 1, parent);
  piece.rotation.z = Math.atan2(-(x2 - x1), y2 - y1);
  return piece;
}
/** Bars along a list of points. */
const path = (THREE, kit, parent, points, radius, material, z = 0) => segments(points).forEach(s => bar(THREE, kit, parent, [s[0], s[1]], [s[2], s[3]], radius, material, z));

/** 1: a deck mop stood head up in its bucket; the wet strands flop down to the left. */
function build1(THREE, kit, group) {
  const { mesh, matte, round } = kit;
  const wood = matte(0x9a6234);
  mesh(new THREE.CylinderGeometry(.36, .3, .45, 12), wood, 0, .225, 0, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.37, .37, .05, 12, 1, true), matte(0x4a4a52), 0, .36, 0, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.31, .31, .03, 12), matte(0x7ac8e8), 0, .43, 0, 1, 1, 1, group);
  const mop = addGroup(THREE, group, 'Mop', 0, .3, 0);
  mesh(new THREE.CylinderGeometry(.06, .06, 1.45, 6), matte(0xc89a5a), 0, .72, 0, 1, 1, 1, mop);
  const head = addGroup(THREE, mop, 'Mop head', 0, 1.42, 0);
  const strand = matte(0xe8e0c8);
  mesh(round, strand, 0, .02, 0, .1, .08, .1, head);
  for (let k = 0; k < 7; k++) {
    const piece = mesh(new THREE.CylinderGeometry(.075, .04, .62, 5), strand, -.25, -.14 + (k % 3) * .035, (k - 3) * .025, 1, 1, 1, head);
    piece.rotation.z = 1.0 + (k % 3) * .07;
  }
  const bubbles = [0, 1, 2, 3, 4].map(i => {
    const bubble = mesh(round, new THREE.MeshLambertMaterial({ color: 0xe8f8ff, emissive: 0x4a6a7a, flatShading: true }), 0, .5, 0, .09 + i * .015, .09 + i * .015, .09 + i * .015, group);
    bubble.name = `Soap bubble ${i + 1}`;
    bubble.visible = false;
    return bubble;
  });
  return {
    mop, head, bubbles,
    strokes: [[0, .1, 0, 1.75], [0, 1.75, -.5, 1.3], [-.4, .05, .4, .05]],
    front: .4, center: [0, .9], hitRadius: 1,
  };
}

/** 2: a parrot's perch on the rail: a curled branch, a slanting stem and a flat foot. */
function build2(THREE, kit, group) {
  const { mesh, matte, round, box } = kit;
  const branch = matte(0x7a4a26);
  const curl = arc(0, 1.05, .42, .38, Math.PI * .95, -Math.PI * .2, 8);
  path(THREE, kit, group, curl, .06, branch);
  const bend = curl.at(-1);
  bar(THREE, kit, group, bend, [-.45, .08], .06, branch);
  mesh(box, branch, 0, .05, 0, .95, .1, .3, group);
  // The parrot sits on top of the curl.
  const parrot = addGroup(THREE, group, 'Parrot', 0, 1.47, .05);
  const red = matte(0xe8343a), green = matte(0x3ac85a), blue = matte(0x3a7ef0);
  mesh(round, red, 0, .16, 0, .12, .18, .12, parrot);
  mesh(round, red, 0, .38, .02, .1, .1, .1, parrot);
  mesh(new THREE.ConeGeometry(.05, .12, 4), matte(0xffc83a), 0, .36, .13, 1, 1, 1, parrot).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) mesh(round, matte(0xffffff), side * .05, .41, .08, .03, .03, .02, parrot);
  mesh(box, blue, 0, -.05, -.06, .08, .3, .03, parrot).rotation.x = .4;
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, parrot, side < 0 ? 'Parrot left wing' : 'Parrot right wing', side * .11, .24, 0);
    mesh(round, green, side * .04, -.08, 0, .05, .15, .09, wing);
    return wing;
  });
  return {
    parrot, wings,
    strokes: [...segments(curl), [bend[0], bend[1], -.45, .08], [-.45, .05, .47, .05]],
    front: .2, center: [0, .75], hitRadius: 1,
  };
}

/** 3: a rope hung on three pegs of a rack board, in two loops bulging to the right. */
function build3(THREE, kit, group) {
  const { mesh, matte } = kit;
  mesh(kit.box, matte(0x5a3420), 0, 1, -.12, 1.3, 2, .1, group);
  for (const x of [-.55, .55]) mesh(kit.box, matte(0x4a2a18), x, 1, -.05, .1, 2, .06, group);
  const pegs = [[-.32, 1.68], [-.05, 1.02], [-.36, .36]];
  for (const [x, y] of pegs) mesh(new THREE.CylinderGeometry(.05, .05, .25, 6), matte(0xc89a5a), x, y, 0, 1, 1, 1, group).rotation.x = Math.PI / 2;
  const loops = addGroup(THREE, group, 'Rope loops', 0, 1.68, .08);
  const top = arc(-.02, 1.35, .42, .33, Math.PI * .85, -Math.PI / 2, 10).map(([x, y]) => [x, y - 1.68]);
  const low = arc(-.02, .69, .46, .33, Math.PI / 2, -Math.PI * .85, 10).map(([x, y]) => [x, y - 1.68]);
  const rope = matte(0xd8b47a);
  path(THREE, kit, loops, top, .06, rope);
  path(THREE, kit, loops, low, .06, rope);
  const lift = ([x, y]) => [x, y + 1.68];
  return {
    loops,
    strokes: [...segments(top.map(lift)), ...segments(low.map(lift))],
    front: .2, center: [0, 1], hitRadius: 1.05,
  };
}

/** 4: the stern flag pole with a triangle pennant flying left and a spar under it. */
function build4(THREE, kit, group) {
  const { mesh, matte } = kit;
  const wood = matte(0x6a4226);
  mesh(new THREE.CylinderGeometry(.09, .11, 3.3, 6), wood, .3, 1.65, 0, 1, 1, 1, group);
  mesh(kit.round, matte(0xe8b83a), .3, 3.32, 0, .1, .1, .1, group);
  const flag = addGroup(THREE, group, 'Stern pennant', .3, 0, 0);
  const cloth = new THREE.Shape([new THREE.Vector2(0, 3.1), new THREE.Vector2(-1.3, 1.65), new THREE.Vector2(0, 1.65)]);
  const pennant = new THREE.Mesh(new THREE.ShapeGeometry(cloth), new THREE.MeshLambertMaterial({ color: 0xe84a4a, flatShading: true, side: THREE.DoubleSide }));
  pennant.name = 'Pennant cloth';
  flag.add(pennant);
  mesh(kit.round, matte(0xffd23a), -.42, 2.12, .02, .16, .16, .02, flag);
  bar(THREE, kit, group, [-1.0, 1.6], [.85, 1.6], .085, wood);
  // A lantern on a hook beside the pole; it lights up on a tap.
  const glow = new THREE.MeshLambertMaterial({ color: 0xffe8a0, emissive: 0x3a2a08, flatShading: true });
  mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 4), wood, 1.05, .6, -.1, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.16, .13, .32, 6), glow, 1.05, 1.32, -.1, 1, 1, 1, group);
  return {
    flag, glow,
    strokes: [[.3, 0, .3, 3.15], [.3, 3.1, -1.0, 1.6], [-1.0, 1.6, .85, 1.6]],
    front: .25, center: [0, 1.8], hitRadius: 1.6,
  };
}

/** 5: a hammock hung from a spar: the spar, a rope down the left, the hammock's round belly. */
function build5(THREE, kit, group) {
  const { mesh, matte, round } = kit;
  bar(THREE, kit, group, [-.38, 2], [.5, 2], .06, matte(0x6a4226));
  const swing = addGroup(THREE, group, 'Hammock swing', -.38, 2, 0);
  const rope = matte(0xd8b47a), canvas = matte(0xf0e4c8);
  bar(THREE, kit, swing, [0, 0], [0, -.72], .06, rope);
  const belly = arc(0, .8, .48, .45, Math.PI * .8, -Math.PI * .85, 12).map(([x, y]) => [x + .38, y - 2]);
  bar(THREE, kit, swing, [0, -.72], belly[0], .06, rope);
  path(THREE, kit, swing, belly, .09, canvas);
  for (let k = 2; k < belly.length - 2; k += 3) mesh(round, matte(0xe84a4a), belly[k][0], belly[k][1], .07, .05, .05, .02, swing);
  // A ship's cat naps in the hammock's belly.
  const cat = addGroup(THREE, swing, 'Ship cat', .42, -1.62, .02);
  const fur = matte(0xf09a3a);
  mesh(round, fur, 0, 0, 0, .2, .13, .14, cat);
  const head = addGroup(THREE, cat, 'Ship cat head', .17, .08, .04);
  mesh(round, fur, 0, 0, 0, .1, .09, .09, head);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.04, .07, 3), fur, side * .05, .09, 0, 1, 1, 1, head);
  const mouth = mesh(round, matte(0x6a2a2a), 0, -.03, .085, .03, .01, .01, head);
  mouth.name = 'Ship cat mouth';
  return {
    swing, head, mouth,
    strokes: [[-.38, 2, .5, 2], [-.38, 2, -.38, 1.28], ...segments(belly.map(([x, y]) => [x - .38, y + 2]))],
    front: .2, center: [0, 1.15], hitRadius: 1.05,
  };
}

export const PIRATE_BUILDERS = Object.freeze({ 1: build1, 2: build2, 3: build3, 4: build4, 5: build5 });
