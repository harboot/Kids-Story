import { addGroup } from '../../core/geometry.js';
import { around } from './layout.js';
import { farmGround } from './farm-set.js';

// The four letter look-alikes of scene 3 (the farm). Same rules as the other scenes:
// each is built in its own plane facing the camera (+z towards the child, the
// letter's left on local -x) and `strokes` trace the letter for the glowing outline.
const M_SPOT = around(220, 45);
export const FARM_LETTERS = Object.freeze({
  K: around(40, 10),
  L: around(130, 9),
  M: { ...M_SPOT, y: farmGround(M_SPOT.x, M_SPOT.z) },
  N: around(300, 9),
});

/** A rounded bar from (x1, y1) to (x2, y2) in the letter plane. */
function bar(THREE, kit, parent, [x1, y1], [x2, y2], radius, material, z = 0) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const piece = kit.mesh(new THREE.CylinderGeometry(radius, radius, length, 7), material, (x1 + x2) / 2, (y1 + y2) / 2, z, 1, 1, 1, parent);
  piece.rotation.z = Math.atan2(-(x2 - x1), y2 - y1);
  return piece;
}

/** K: a scarecrow. Its post is the stem; one stuffed sleeve reaches up right, one down right. */
function buildK(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  const wood = matte(0x8a5a3a), shirt = matte(0x4a7ac8), patch = matte(0xe8a040), straw = matte(0xe8c860);
  mesh(box, wood, -.5, 1.6, 0, .18, 3.2, .18, group);
  // The shirt round the post where the sleeves meet, with a patch.
  mesh(box, shirt, -.4, 1.75, 0, .7, .9, .4, group);
  mesh(box, patch, -.55, 1.6, .21, .2, .2, .02, group);
  const arm = (name, to) => {
    const pivot = addGroup(THREE, group, name, -.4, 1.75, 0);
    const end = [to[0] + .4, to[1] - 1.75];
    bar(THREE, kit, pivot, [0, 0], end, .15, shirt);
    const tuft = mesh(new THREE.ConeGeometry(.16, .3, 6), straw, end[0], end[1], 0, 1, 1, 1, pivot);
    tuft.rotation.z = Math.atan2(-end[0], end[1]) + Math.PI;
    return pivot;
  };
  const upper = arm('K upper arm', [1.05, 3]), lower = arm('K lower arm', [1.05, .45]);
  // A smiling sack head on top of the post and a straw hat that lifts.
  mesh(round, matte(0xd8c08a), -.5, 3.25, 0, .3, .32, .28, group);
  for (const x of [-.6, -.4]) mesh(round, matte(0x3a2a22), x, 3.32, .26, .04, .04, .02, group);
  mesh(new THREE.TorusGeometry(.1, .02, 3, 8, Math.PI), matte(0x8a3a2a), -.5, 3.2, .26, 1, 1, 1, group).rotation.z = Math.PI;
  const hat = addGroup(THREE, group, 'K hat', -.5, 3.48, 0);
  mesh(new THREE.CylinderGeometry(.45, .45, .04, 12), straw, 0, 0, 0, 1, 1, 1, hat);
  mesh(new THREE.CylinderGeometry(.22, .26, .22, 10), straw, 0, .12, 0, 1, 1, 1, hat);
  mesh(new THREE.CylinderGeometry(.265, .265, .05, 10), matte(0xc8423a), 0, .05, 0, 1, 1, 1, hat);
  // Two crows in the garden that fly off when the scarecrow waves.
  const crows = [[1.6, .05, .8], [-1.6, .05, 1.1]].map(([x, y, z], i) => {
    const crow = addGroup(THREE, group, `K crow ${i + 1}`, x, y, z);
    mesh(round, matte(0x2a2a34), 0, .2, 0, .14, .14, .2, crow);
    mesh(round, matte(0x2a2a34), 0, .36, .12, .09, .09, .09, crow);
    mesh(new THREE.ConeGeometry(.03, .1, 4), matte(0xe8a030), 0, .36, .24, 1, 1, 1, crow).rotation.x = Math.PI / 2;
    return crow;
  });
  return {
    arms: [upper, lower], hat, crows,
    strokes: [[-.5, 0, -.5, 3.15], [-.45, 1.75, 1.05, 3], [-.45, 1.75, 1.05, .45]],
    front: .35, center: [.2, 1.7],
  };
}

/** L: a giant yellow rubber boot used as a flower pot: the shaft up, the foot to the right. */
function buildL(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  const boot = addGroup(THREE, group, 'L boot', -.55, 0, 0);
  const rubber = matte(0xf2c230), sole = matte(0x5a4a3a);
  mesh(box, rubber, .45, 1.45, 0, .9, 2, .9, boot);
  mesh(box, rubber, 1.05, .38, 0, 2.1, .76, .9, boot);
  mesh(new THREE.CylinderGeometry(.45, .45, .9, 10, 1, false, 0, Math.PI), rubber, 2.1, .38, 0, 1, 1, 1, boot).rotation.x = Math.PI / 2;
  mesh(box, sole, 1.2, .05, 0, 2.6, .1, .94, boot);
  mesh(box, matte(0xe0a820), .45, 2.42, 0, 1, .12, 1, boot);
  mesh(box, matte(0x6a4a30), .45, 2.45, 0, .8, .06, .8, boot);
  // Flowers growing out of its top.
  const flowers = addGroup(THREE, group, 'L flowers', -.1, 2.45, 0);
  const colors = [0xff6a8a, 0xffffff, 0xff9a3a, 0xc87aff];
  for (let k = 0; k < 5; k++) {
    const x = -.3 + k * .15, h = .35 + (k % 2) * .25;
    mesh(new THREE.CylinderGeometry(.02, .02, h, 4), matte(0x5aa040), x, h / 2, (k % 2) * .15 - .07, 1, 1, 1, flowers);
    mesh(round, matte(colors[k % 4]), x, h + .05, (k % 2) * .15 - .07, .11, .11, .11, flowers);
    mesh(round, matte(0xffe04a), x, h + .05, (k % 2) * .15 + .03, .04, .04, .04, flowers);
  }
  return {
    boot, flowers,
    strokes: [[-.1, 2.5, -.1, .38], [-.1, .38, 1.95, .38]],
    front: .5, center: [.4, 1.2],
  };
}

/** M: a pair of steep twin hills on the horizon, with trees and sheep on their slopes. */
function buildM(THREE, kit, group) {
  const { mesh, matte, round, facet } = kit;
  const outline = [[-10.5, -3], [-8.6, 0], [-7, 11], [-5.8, 11.6], [0, 4.4], [5.8, 11.6], [7, 11], [8.6, 0], [10.5, -3]];
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const depth = 6;
  const hills = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .8, bevelThickness: .8, bevelSegments: 1 }).translate(0, 0, -depth / 2);
  mesh(hills, matte(0x58a048), 0, 0, 0, 1, 1, 1, group);
  // Lighter meadows on the front and little trees.
  for (const [x, y, s] of [[-7.4, 7.5, 1.4], [-6.3, 9.4, 1.1], [6.6, 8.2, 1.3], [5.6, 10.3, 1], [-3, 3.5, 1.2], [3.4, 3, 1.1], [0, 1.4, 1.3]]) {
    mesh(new THREE.CylinderGeometry(.15 * s, .2 * s, .9 * s, 5), matte(0x7a5a3a), x, y + .45 * s, depth / 2 + .9, 1, 1, 1, group);
    mesh(facet, matte(0x3e8a3a), x, y + 1.3 * s, depth / 2 + .9, .8 * s, .9 * s, .8 * s, group);
  }
  const wool = matte(0xf6f4ee), face = matte(0x3a3038);
  const sheep = [[-4.2, 6.8], [-2.4, 4.9], [2.6, 4.9], [4.4, 7.3]].map(([x, y], i) => {
    const one = addGroup(THREE, group, `M sheep ${i + 1}`, x, y, depth / 2 + 1);
    mesh(round, wool, 0, .45, 0, .55, .4, .38, one);
    mesh(round, face, .55, .55, 0, .18, .2, .16, one);
    return one;
  });
  return {
    sheep,
    strokes: [[-8.6, 0, -6.6, 11.3], [-6.6, 11.3, 0, 4.4], [0, 4.4, 6.6, 11.3], [6.6, 11.3, 8.6, 0]],
    front: depth / 2 + 1.2, center: [0, 6], hitRadius: 12, width: .8,
  };
}

/** N: a wooden farm gate: two posts and the diagonal brace from top left to bottom right. */
function buildN(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  const post = matte(0x7a4a2e), wood = matte(0xb88a52), brace = matte(0x8a5a36);
  for (const x of [-1.1, 1.1]) {
    mesh(box, post, x, 1.05, 0, .26, 2.1, .26, group);
    mesh(new THREE.ConeGeometry(.2, .2, 4), post, x, 2.2, 0, 1, 1, 1, group).rotation.y = Math.PI / 4;
  }
  // The gate swings on the left post: two thin rails and the thick brace.
  const gate = addGroup(THREE, group, 'N gate', -.97, 0, 0);
  for (const y of [.35, 1.75]) mesh(box, wood, 1.07, y, 0, 1.94, .1, .07, gate);
  bar(THREE, kit, gate, [.05, 1.92], [2.07, .18], .1, brace);
  mesh(round, matte(0x3a3a40), 1.95, 1.05, .08, .06, .06, .04, gate);
  return {
    gate,
    strokes: [[-1.1, 0, -1.1, 2.1], [-1.1, 2.05, 1.1, .1], [1.1, 0, 1.1, 2.1]],
    front: .25, center: [0, 1.05],
  };
}

export const FARM_BUILDERS = Object.freeze({ K: buildK, L: buildL, M: buildM, N: buildN });
