import { addGroup } from '../../core/geometry.js';
import { around } from './layout.js';
import { arc, segments } from './letter-objects.js';
import { addSugarCube } from './bakery-set.js';

// The five number look-alikes of scene 8 (the giant cake table, user 2026-12-19): numbers
// 6 to 10, found like the letters (badge "6 found!", the voice says "six"). Same rules:
// each is built in its own plane facing the camera (+z towards the child, the number's
// left on local -x, never mirrored) and `strokes` trace it for the glowing outline.
// They stand on the table close to the child, all well under 30° up.
export const BAKERY_NUMBERS = Object.freeze({
  6: around(20, 6),
  7: around(90, 5),
  8: around(150, 6),
  9: around(215, 5.5),
  10: around(278, 6),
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
/** A ring in the number's plane (a torus facing the camera). */
const ring = (THREE, kit, parent, x, y, r, tube, material, z = 0, sides = 24) => kit.mesh(new THREE.TorusGeometry(r, tube, 6, sides), material, x, y, z, 1, 1, 1, parent);

/** 6: a cinnamon roll stood on its edge; the end of its dough strip curls up and over to the right. */
function build6(THREE, kit, group) {
  const { mesh, matte } = kit;
  const dough = matte(0xd89a58), cinnamon = matte(0x8a4a22), icing = matte(0xfff8ee);
  const roll = addGroup(THREE, group, 'Cinnamon roll', 0, .78, 0);
  // The roll: a thick disc with a cinnamon swirl and white icing on its face.
  mesh(new THREE.CylinderGeometry(.78, .78, .7, 20), dough, 0, 0, 0, 1, 1, 1, roll).rotation.x = Math.PI / 2;
  for (const [r, m] of [[.6, cinnamon], [.42, dough], [.26, cinnamon]]) ring(THREE, kit, roll, 0, 0, r, .06, m, .36, 18);
  const drizzle = arc(0, 0, .5, .5, Math.PI * .1, Math.PI * 1.6, 8);
  path(THREE, kit, roll, drizzle, .04, icing, .4);
  const swirl = mesh(kit.round, icing, 0, 0, .38, .14, .14, .06, roll);
  swirl.name = 'Roll icing';
  // The loose end of the strip: up from the roll's left side, over to the top right.
  const tail = arc(.05, 1.25, .78, .95, Math.PI, Math.PI * .28, 9);
  path(THREE, kit, group, tail, .17, dough, 0);
  path(THREE, kit, group, tail, .06, cinnamon, .14);
  return {
    roll, swirl,
    strokes: [...segments(arc(0, .78, .78, .78, 0, Math.PI * 2, 16)), ...segments(tail)],
    front: .4, center: [0, 1.1], hitRadius: 1.2,
  };
}

/** 7: two wafer sticks: one level on top of a sugar cube tower, one leaning down to the left. */
function build7(THREE, kit, group) {
  const wafer = kit.matte(0xe8b868), stripe = kit.matte(0xb87a3a);
  // The tower of sugar cubes holding the top stick up on the right (behind it).
  const cubes = [0, 1, 2, 3, 4, 5].map(k => {
    const cube = addSugarCube(THREE, kit, group, .62 + (k % 2) * .04, k * .34, -.3, k * .3, .34);
    cube.name = `Sugar cube ${k + 1}`;
    return cube;
  });
  const sticks = addGroup(THREE, group, 'Wafer sticks', .62, 2.1, 0);
  const top = [[-1.32, 0], [.15, 0]], lean = [[.05, -.02], [-.95, -2.05]];
  for (const [a, b] of [top, lean]) {
    bar(THREE, kit, sticks, a, b, .13, wafer, 0, 8);
    const n = 6;
    for (let k = 1; k < n; k++) {
      const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
      const band = kit.mesh(new THREE.CylinderGeometry(.14, .14, .05, 8), stripe, x, y, 0, 1, 1, 1, sticks);
      band.rotation.z = Math.atan2(-(b[0] - a[0]), b[1] - a[1]);
    }
  }
  return {
    sticks, cubes,
    strokes: [[-.7, 2.1, .77, 2.1], [.67, 2.08, -.33, .05]],
    front: .25, center: [0, 1.1], hitRadius: 1.2,
  };
}

/** 8: a giant salted pretzel stood up against the teapot: two loops, the top one smaller. */
function build8(THREE, kit, group) {
  const brown = kit.matte(0xb8682a), dark = kit.matte(0x8a4a1e), salt = kit.matte(0xffffff);
  const pretzel = addGroup(THREE, group, 'Pretzel', 0, 0, 0);
  pretzel.rotation.x = -.12;
  ring(THREE, kit, pretzel, 0, .8, .62, .17, brown);
  ring(THREE, kit, pretzel, 0, 1.92, .5, .16, brown);
  kit.mesh(kit.round, dark, 0, 1.4, .08, .2, .16, .14, pretzel);
  for (let k = 0; k < 14; k++) {
    const a = k * 2.4, big = k % 2 === 0, r = big ? .62 : .5, cy = big ? .8 : 1.92;
    kit.mesh(kit.box, salt, Math.cos(a) * r, cy + Math.sin(a) * r, .16, .07, .07, .05, pretzel).rotation.z = a;
  }
  const grains = [0, 1, 2, 3, 4, 5].map(i => {
    const grain = kit.mesh(kit.box, salt, 0, 0, .25, .08, .08, .06, group);
    grain.name = `Salt grain ${i + 1}`;
    grain.visible = false;
    return grain;
  });
  return {
    pretzel, grains,
    strokes: [...segments(arc(0, .8, .62, .62, Math.PI / 2, Math.PI * 2.5, 16)), ...segments(arc(0, 1.92, .5, .5, -Math.PI / 2, Math.PI * 1.5, 14))],
    front: .3, center: [0, 1.25], hitRadius: 1.25,
  };
}

/** 9: a teaspoon stood up: its round bowl at the top, the handle down from its right and curling left. */
function build9(THREE, kit, group) {
  const silver = kit.matte(0xd8dce6), shine = kit.matte(0xf4f6fa), shadow = kit.matte(0xa8aebb);
  const spoon = addGroup(THREE, group, 'Teaspoon', 0, 0, 0);
  kit.mesh(new THREE.SphereGeometry(1, 16, 10), silver, 0, 1.62, 0, .5, .55, .12, spoon);
  kit.mesh(new THREE.SphereGeometry(1, 16, 10), shadow, 0, 1.6, .05, .38, .42, .08, spoon);
  kit.mesh(kit.round, shine, -.15, 1.8, .13, .08, .12, .02, spoon);
  const handle = [[.42, 1.4], [.47, 1.0], [.42, .55], [.25, .2], [-.05, .05], [-.3, .08]];
  path(THREE, kit, spoon, handle, .09, silver);
  const drop = kit.mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ color: 0xf8b830, emissive: 0x5a3a00, flatShading: true }), .1, 1.2, .1, .1, .14, .1, group);
  drop.name = 'Honey drop';
  drop.visible = false;
  return {
    spoon, drop,
    strokes: [...segments(arc(0, 1.62, .5, .55, 0, Math.PI * 2, 16)), ...segments(handle)],
    front: .2, center: [0, 1.1], hitRadius: 1.15,
  };
}

/** 10: a striped birthday candle (1) beside a pink doughnut stood on its edge (0), on one plate. */
function build10(THREE, kit, group) {
  const { mesh, matte, round, box } = kit;
  mesh(new THREE.CylinderGeometry(1.75, 1.35, .14, 24), matte(0xffffff), 0, .07, 0, 1, 1, 1, group);
  mesh(new THREE.TorusGeometry(1.5, .05, 3, 24), matte(0x8ac8f0), 0, .15, 0, 1, 1, 1, group).rotation.x = Math.PI / 2;
  // The candle: stripes of pink and white with a wick and a little flame.
  const cx = -.9;
  mesh(new THREE.CylinderGeometry(.22, .22, .2, 10), matte(0xffd23a), cx, .24, 0, 1, 1, 1, group);
  for (let k = 0; k < 8; k++) mesh(new THREE.CylinderGeometry(.16, .16, .26, 8), matte(k % 2 ? 0xffffff : 0xff6aa0), cx, .47 + k * .26, 0, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.02, .02, .14, 4), matte(0x2a2a2a), cx, 2.5, 0, 1, 1, 1, group);
  const flame = addGroup(THREE, group, 'Candle flame', cx, 2.6, 0);
  const fire = new THREE.MeshLambertMaterial({ color: 0xffd04a, emissive: 0xff8a10, flatShading: true });
  mesh(new THREE.ConeGeometry(.11, .34, 8), fire, 0, .12, 0, 1, 1, 1, flame);
  mesh(round, fire, 0, 0, 0, .11, .1, .11, flame);
  // The doughnut: a ring of dough with pink icing and sprinkles on its face.
  const donut = addGroup(THREE, group, 'Doughnut', .55, 1.02, 0);
  mesh(new THREE.TorusGeometry(.6, .3, 8, 20), matte(0xd8a060), 0, 0, 0, 1, 1, 1, donut);
  mesh(new THREE.TorusGeometry(.6, .26, 6, 20), matte(0xff8ab8), 0, 0, .1, 1, 1, .9, donut);
  const bits = [0xffd23a, 0x5ab8ff, 0x6ae06a, 0xffffff];
  for (let k = 0; k < 14; k++) {
    const a = k / 14 * Math.PI * 2 + .2, r = .6 + ((k % 3) - 1) * .12;
    mesh(box, matte(bits[k % 4]), Math.cos(a) * r, Math.sin(a) * r, .36, .1, .03, .03, donut).rotation.z = a * 2.3;
  }
  return {
    flame, fire, donut,
    strokes: [[cx, .2, cx, 2.55], ...segments(arc(.55, 1.02, .78, .78, Math.PI / 2, Math.PI * 2.5, 18))],
    front: .3, center: [0, 1.25], hitRadius: 1.6,
  };
}

export const BAKERY_BUILDERS = Object.freeze({ 6: build6, 7: build7, 8: build8, 9: build9, 10: build10 });
