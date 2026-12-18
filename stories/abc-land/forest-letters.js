import { addGroup } from '../../core/geometry.js';
import { around } from './layout.js';
import { arc, segments } from './letter-objects.js';

// The five letter look-alikes of scene 2 (the magic forest). Same rules as scene 1:
// each is built in its own plane facing the camera (+z towards the child, the
// letter's left on local -x) and `strokes` trace the letter for the glowing outline.
export const FOREST_LETTERS = Object.freeze({
  F: around(30, 9),
  G: around(100, 11),
  H: around(170, 13),
  I: around(240, 10),
  J: around(310, 9.6),
});

const WOOD = 0x9a6a42, WOOD_DARK = 0x6e4a2e, BARK = 0x6b4a3a, MOSS = 0x5f8f48;
const glowing = (THREE, color, emissive) => new THREE.MeshLambertMaterial({ color, emissive, flatShading: true });

/** F: a wooden signpost. The post is the stem, two arrow boards point right. */
function buildF(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  const wood = matte(WOOD), dark = matte(WOOD_DARK);
  mesh(box, dark, -.6, 1.62, 0, .28, 3.25, .28, group);
  mesh(new THREE.ConeGeometry(.24, .28, 4), dark, -.6, 3.38, 0, 1, 1, 1, group).rotation.y = Math.PI / 4;
  mesh(kit.facet, matte(MOSS), -.6, .1, 0, .45, .18, .4, group);
  const board = (name, y, width) => {
    const pivot = addGroup(THREE, group, name, -.6, y, 0);
    mesh(box, wood, .12 + width / 2, 0, 0, width, .5, .1, pivot);
    mesh(box, wood, .12 + width, 0, 0, .36, .36, .1, pivot).rotation.z = Math.PI / 4;
    mesh(box, dark, .12 + width / 2, -.21, .055, width, .05, .02, pivot);
    return pivot;
  };
  const top = board('F top board', 2.95, 1.35), middle = board('F middle board', 1.9, .85);
  // Painted pictures, no words: a mushroom on the top board, a star on the middle one.
  mesh(round, matte(0xe0503c), .75, .05, .07, .16, .1, .03, top);
  mesh(box, matte(0xf6ecd8), .75, -.08, .065, .07, .14, .02, top);
  mesh(new THREE.OctahedronGeometry(.13, 0), matte(0xffd24a), .55, 0, .07, 1, 1, .3, middle);
  return {
    boards: [top, middle],
    strokes: [[-.6, 0, -.6, 3.25], [-.6, 2.95, 1.6, 2.95], [-.6, 1.9, 1.1, 1.9]],
    front: .3, center: [.2, 1.7],
  };
}

/** G: a giant tree root arching out of the ground, curling round with a bar inside. */
function buildG(THREE, kit, group) {
  const { mesh, matte, round, facet } = kit;
  const cx = 0, cy = 1.75, R = 1.45, from = 40 * Math.PI / 180, to = 340 * Math.PI / 180;
  const points = arc(cx, cy, R, R, from, to, 24).map(([x, y]) => new THREE.Vector3(x, y, 0));
  points.push(new THREE.Vector3(1.42, 1.55, 0), new THREE.Vector3(1.3, 1.75, 0), new THREE.Vector3(.8, 1.78, 0), new THREE.Vector3(.35, 1.75, 0));
  const curve = new THREE.CatmullRomCurve3(points);
  mesh(new THREE.TubeGeometry(curve, 72, .3, 7, false), matte(BARK), 0, 0, 0, 1, 1, 1, group);
  mesh(new THREE.SphereGeometry(.3, 7, 5), matte(BARK), .35, 1.75, 0, 1, 1, 1, group);
  mesh(new THREE.SphereGeometry(.3, 7, 5), matte(BARK), points[0].x, points[0].y, 0, 1, 1, 1, group);
  // Where it dives into the ground, and moss along its top.
  for (const x of [-.4, .4]) mesh(facet, matte(0x5a3f31), x, .12, 0, .5, .2, .4, group);
  for (const a of [70, 100, 130, 160, 200]) {
    const r = a * Math.PI / 180;
    mesh(facet, matte(MOSS), cx + Math.cos(r) * R, cy + Math.sin(r) * R + .22, .05, .3, .12, .3, group);
  }
  // Little flowers that bloom when it is found.
  const petal = matte(0xd78cff), heart = matte(0xfff0a8);
  const flowers = [65, 95, 125, 155, 190, 225].map((a, i) => {
    const r = a * Math.PI / 180;
    const flower = addGroup(THREE, group, `G flower ${i + 1}`, cx + Math.cos(r) * (R + .27), cy + Math.sin(r) * (R + .27), .18);
    for (let k = 0; k < 5; k++) {
      const b = k / 5 * Math.PI * 2;
      mesh(round, petal, Math.cos(b) * .1, Math.sin(b) * .1, 0, .08, .08, .03, flower);
    }
    mesh(round, heart, 0, 0, .02, .05, .05, .03, flower);
    return flower;
  });
  const petals = new THREE.MeshLambertMaterial({ color: 0xe6a8ff, flatShading: true });
  const flying = Array.from({ length: 8 }, (_, i) => {
    const p = mesh(round, petals, 0, 0, 0, .07, .07, .02, group);
    p.name = `G petal ${i + 1}`;
    p.visible = false;
    return p;
  });
  return {
    flowers, flying,
    strokes: [...segments(arc(cx, cy, R, R, from, to, 18)), [R * Math.cos(to), cy + R * Math.sin(to), 1.38, 1.75], [1.38, 1.75, .35, 1.75]],
    front: .45, center: [0, 1.75],
  };
}

/** H: two straight twin trees joined half way up by a plank bridge with a lantern. */
function buildH(THREE, kit, group) {
  const { mesh, matte, box, facet } = kit;
  const bark = matte(0x8a6248); // a little lighter than the forest's other trunks
  for (const x of [-1.5, 1.5]) {
    mesh(new THREE.CylinderGeometry(.36, .46, 6.4, 8), bark, x, 3.2, 0, 1, 1, 1, group);
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * Math.PI * 2 + .4;
      mesh(facet, matte(0x5a3f31), x + Math.cos(a) * .45, .15, Math.sin(a) * .45, .4, .25, .2, group).rotation.y = -a;
    }
    for (const [dx, dy, r, color] of [[0, 6.9, 1, 0x3a7d63], [x * .25, 6.5, .75, 0x2f6b5a], [-x * .2, 6.6, .7, 0x46708a]])
      mesh(facet, matte(color), x + dx, dy, 0, r, r * .8, r, group);
  }
  const bridge = addGroup(THREE, group, 'H bridge', 0, 3.2, 0);
  for (let k = 0; k < 10; k++) mesh(box, matte(k % 2 ? WOOD : 0xa8774a), -1.1 + k * .245, 0, 0, .2, .08, .9, bridge);
  const rope = matte(0xcfb07a);
  for (const z of [-.42, .42]) {
    mesh(box, rope, 0, .55, z, 2.3, .04, .04, bridge);
    for (let k = 0; k < 5; k++) mesh(box, rope, -1 + k * .5, .28, z, .03, .55, .03, bridge);
  }
  const glass = glowing(THREE, 0xffe6a0, 0x2a1a08);
  const lantern = addGroup(THREE, bridge, 'H lantern', 0, -.1, .2);
  mesh(box, rope, 0, -.2, 0, .02, .4, .02, lantern);
  mesh(new THREE.CylinderGeometry(.13, .13, .26, 6), glass, 0, -.5, 0, 1, 1, 1, lantern);
  mesh(new THREE.ConeGeometry(.17, .14, 6), matte(WOOD_DARK), 0, -.32, 0, 1, 1, 1, lantern);
  mesh(new THREE.CylinderGeometry(.15, .15, .04, 6), matte(WOOD_DARK), 0, -.65, 0, 1, 1, 1, lantern);
  return {
    bridge, lantern, glass,
    strokes: [[-1.5, 0, -1.5, 6.4], [1.5, 0, 1.5, 6.4], [-1.5, 3.2, 1.5, 3.2]],
    front: .65, center: [0, 3.2], hitRadius: 3.8,
  };
}

/** I: a tall magic mushroom: a slim stem, a flat wide cap and a wide rooted foot. */
function buildI(THREE, kit, group) {
  const { mesh, matte, round, facet } = kit;
  const cream = matte(0xf3e6d0);
  mesh(new THREE.CylinderGeometry(.34, .88, .5, 12), cream, 0, .25, 0, 1, 1, 1, group);
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2;
    mesh(facet, matte(0xd8c6a8), Math.cos(a) * .85, .06, Math.sin(a) * .85, .3, .1, .16, group).rotation.y = -a;
  }
  mesh(new THREE.CylinderGeometry(.24, .3, 2.7, 10), cream, 0, 1.85, 0, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.38, .3, .12, 10), matte(0xe6d4b8), 0, 2.6, 0, 1, 1, 1, group);
  const cap = addGroup(THREE, group, 'I cap', 0, 3.15, 0);
  mesh(new THREE.CylinderGeometry(.95, 1.02, .36, 14), matte(0x7a5cd6), 0, .15, 0, 1, 1, 1, cap);
  mesh(new THREE.CylinderGeometry(.7, .95, .14, 14), matte(0x8a6ce6), 0, .4, 0, 1, 1, 1, cap);
  mesh(new THREE.CylinderGeometry(.98, .98, .03, 14), matte(0xe8d8ff), 0, -.03, 0, 1, 1, 1, cap);
  const spots = glowing(THREE, 0xfaf3ff, 0x8a70c0);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2, r = k % 2 ? .45 : .85;
    mesh(round, spots, Math.cos(a) * r, k % 2 ? .48 : .3, Math.sin(a) * r, .09, .05, .09, cap);
  }
  return {
    cap, spots,
    strokes: [[0, .05, 0, 3.5], [-1, 3.5, 1, 3.5], [-.85, .05, .85, .05]],
    front: 1.05, center: [0, 1.8],
  };
}

/** J: a big golden hook hanging from a bamboo rod at the pond's edge. */
function buildJ(THREE, kit, group) {
  const { mesh, matte, round } = kit;
  const base = new THREE.Vector3(-1.3, 0, 1), tip = new THREE.Vector3(.55, 3.35, 0);
  const along = tip.clone().sub(base), length = along.length();
  const rod = addGroup(THREE, group, 'J rod', base.x, base.y, base.z);
  rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize());
  const bamboo = matte(0xb8c070), node = matte(0x8a9a50);
  mesh(new THREE.CylinderGeometry(.05, .08, length, 7), bamboo, 0, length / 2, 0, 1, 1, 1, rod);
  for (let k = 1; k < 6; k++) mesh(new THREE.CylinderGeometry(.075, .075, .05, 7), node, 0, k * length / 6, 0, 1 - k * .06, 1, 1 - k * .06, rod);
  const gold = glowing(THREE, 0xffc23a, 0x6a4a00);
  const hook = addGroup(THREE, group, 'J hook', tip.x, tip.y, tip.z);
  mesh(new THREE.CylinderGeometry(.012, .012, .62, 4), matte(0xeeeeee), 0, -.31, 0, 1, 1, 1, hook);
  mesh(new THREE.TorusGeometry(.08, .03, 5, 10), gold, 0, -.68, 0, 1, 1, 1, hook);
  mesh(new THREE.CylinderGeometry(.08, .08, 1.62, 8), gold, 0, -1.56, 0, 1, 1, 1, hook);
  mesh(new THREE.TorusGeometry(.5, .08, 6, 14, Math.PI), gold, -.5, -2.35, 0, 1, 1, 1, hook).rotation.z = Math.PI;
  mesh(new THREE.CylinderGeometry(.08, .08, .32, 8), gold, -1, -2.2, 0, 1, 1, 1, hook);
  mesh(new THREE.ConeGeometry(.14, .22, 6), gold, -1, -1.95, 0, 1, 1, 1, hook);
  // A little fish that jumps out of the pond when the hook is found.
  const fish = addGroup(THREE, group, 'J fish', 0, 0, -1.2);
  mesh(round, matte(0xff8a3a), 0, 0, 0, .28, .16, .1, fish);
  mesh(new THREE.ConeGeometry(.14, .22, 4), matte(0xff6a2a), -.32, 0, 0, 1, 1, .5, fish).rotation.z = Math.PI / 2;
  mesh(round, matte(0x1c2030), .18, .05, .07, .03, .03, .02, fish);
  fish.visible = false;
  // Reeds and spare bamboo canes beside it.
  for (let k = 0; k < 7; k++) {
    const h = .9 + (k % 3) * .35;
    mesh(new THREE.CylinderGeometry(.03, .04, h, 5), k % 2 ? matte(0x6c9a4a) : bamboo, -2 - k * .18, h / 2, 1.1 - (k % 2) * .3, 1, 1, 1, group);
  }
  return {
    hook, fish, gold,
    strokes: [[.55, 2.67, .55, 1], ...segments(arc(.05, 1, .5, .5, 0, -Math.PI, 10)), [-.45, 1, -.45, 1.4]],
    front: .2, center: [0, 1.8],
  };
}

export const FOREST_BUILDERS = Object.freeze({ F: buildF, G: buildG, H: buildH, I: buildI, J: buildJ });
