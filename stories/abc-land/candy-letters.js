import { addGroup } from '../../core/geometry.js';
import { around } from './layout.js';
import { segments } from './letter-objects.js';
import { addLollipop, addPeppermint } from './candy-set.js';

// The four letter look-alikes of scene 6 (Candy Land). Same rules as the other scenes:
// each is built in its own plane facing the camera (+z towards the child, the letter's
// left on local -x) and `strokes` trace the letter for the glowing outline.
export const CANDY_LETTERS = Object.freeze({
  Z: around(35, 13),
  W: around(120, 10),
  X: around(205, 9),
  Y: around(290, 9.5),
});

/** A rounded bar from (x1, y1) to (x2, y2) in the letter plane. */
function bar(THREE, kit, parent, [x1, y1], [x2, y2], radius, material, z = 0, sides = 7) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const piece = kit.mesh(new THREE.CylinderGeometry(radius, radius, length, sides), material, (x1 + x2) / 2, (y1 + y2) / 2, z, 1, 1, 1, parent);
  piece.rotation.z = Math.atan2(-(x2 - x1), y2 - y1);
  return piece;
}

/** A gummy bear of jelly in the given colour, sitting or standing, about .8 tall. */
export function addGummyBear(THREE, kit, parent, name, color, x, y, z) {
  const { mesh, round, matte } = kit;
  const skin = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.25), flatShading: true });
  const bear = addGroup(THREE, parent, name, x, y, z);
  mesh(round, skin, 0, .28, 0, .26, .3, .22, bear);
  mesh(round, skin, 0, .66, 0, .22, .2, .19, bear);
  for (const side of [-1, 1]) {
    mesh(round, skin, side * .15, .84, 0, .07, .07, .05, bear);
    mesh(round, skin, side * .24, .4, .04, .08, .13, .08, bear);
    mesh(round, skin, side * .13, .05, .06, .1, .08, .12, bear);
    mesh(round, matte(0x2a1a1a), side * .07, .7, .17, .025, .025, .015, bear);
  }
  mesh(round, skin, 0, .62, .17, .08, .06, .05, bear);
  return bear;
}

/** W: a red licorice fence zig-zagging between two tall candy posts, a short one and two gumdrops. */
function buildW(THREE, kit, group) {
  const { mesh, matte, round } = kit;
  const corners = [[-1.8, 3.1], [-.9, .45], [0, 2.3], [.9, .45], [1.8, 3.1]];
  const licorice = matte(0xd8202a);
  for (let k = 0; k < corners.length - 1; k++) bar(THREE, kit, group, corners[k], corners[k + 1], .17, licorice, 0, 8);
  for (const [x, y] of corners) mesh(round, licorice, x, y, 0, .17, .17, .17, group);
  // Posts behind the tops, gumdrops at the dips, mint balls on the posts.
  const caps = [];
  for (const [x, top] of [[-1.8, 3.1], [0, 2.3], [1.8, 3.1]]) {
    addPeppermint(THREE, kit, addGroup(THREE, group, 'W post', x, 0, -.25), top, .1, 6);
    const cap = mesh(round, matte(0x6ae0b0), x, top + .22, -.25, .2, .2, .2, group);
    cap.name = `W mint ${caps.length + 1}`;
    caps.push(cap);
  }
  const drop = [0xffd23a, 0x5ab8ff].map(color => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.2), flatShading: true }));
  const drops = [-.9, .9].map((x, i) => {
    const gum = mesh(new THREE.SphereGeometry(.42, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), drop[i], x, 0, .05, 1, 1.1, 1, group);
    gum.name = `W gumdrop ${i + 1}`;
    return gum;
  });
  return {
    caps, drops, capY: caps.map(cap => cap.position.y),
    strokes: segments(corners),
    front: .4, center: [0, 1.7],
  };
}

/** X: two peppermint sticks crossed and tied with a pink bow, stuck in a frosting mound. */
function buildX(THREE, kit, group) {
  const { mesh, matte, round } = kit;
  const sticks = addGroup(THREE, group, 'X sticks', 0, 1.7, 0);
  for (const side of [-1, 1]) {
    const stick = addGroup(THREE, sticks, 'X stick', 0, 0, side * .07);
    stick.rotation.z = side * .7;
    addPeppermint(THREE, kit, addGroup(THREE, stick, 'X stick body', 0, -2, 0), 4, .17, 10);
  }
  const bow = addGroup(THREE, sticks, 'X bow', 0, 0, .25);
  const pink = matte(0xff6ab0);
  mesh(round, pink, 0, 0, 0, .14, .14, .1, bow);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.22, .4, 5), pink, side * .25, 0, 0, 1, 1, .4, bow).rotation.z = side * Math.PI / 2;
  mesh(new THREE.SphereGeometry(.7, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xfff4fa), 0, 0, 0, 1, .4, .8, group);
  const end = 2 * Math.sin(.7), rise = 2 * Math.cos(.7);
  return {
    sticks, bow,
    strokes: [[-end, 1.7 + rise, end, 1.7 - rise], [-end, 1.7 - rise, end, 1.7 + rise]],
    front: .45, center: [0, 1.7],
  };
}

/** Y: a chocolate lollipop tree, its trunk forking into two branches with a swirl lollipop on each. */
function buildY(THREE, kit, group) {
  const { mesh, matte } = kit;
  const bark = matte(0x6a3a1e);
  bar(THREE, kit, group, [0, 0], [0, 1.75], .26, bark, 0, 8);
  const tips = [[-1.15, 3.05], [1.15, 3.05]];
  for (const tip of tips) bar(THREE, kit, group, [0, 1.6], tip, .17, bark, 0, 7);
  mesh(new THREE.SphereGeometry(.55, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), matte(0x8a4a24), 0, 0, 0, 1, .35, 1, group);
  const pops = tips.map(([x, y], i) => {
    const pop = addLollipop(THREE, kit, group, x, y - .35, .05, .8, i ? [0x5ab8ff, 0xffffff] : [0xff5a9a, 0xfff0f8]);
    pop.name = `Y lollipop ${i + 1}`;
    return pop;
  });
  return {
    pops,
    strokes: [[0, 0, 0, 1.7], [0, 1.7, -1.15, 3.05], [0, 1.7, 1.15, 3.05]],
    front: .45, center: [0, 1.6],
  };
}

/** Z: a green jelly slide from a wafer platform at the top to a wafer step at the bottom. */
function buildZ(THREE, kit, group) {
  const { mesh, matte, box } = kit;
  const wafer = matte(0xe8b060), cream = matte(0xfff4e0);
  for (const y of [3, .2]) {
    mesh(box, wafer, 0, y, 0, 2.9, .32, .9, group);
    mesh(box, cream, 0, y + .19, 0, 2.95, .06, .92, group);
  }
  const jelly = new THREE.MeshLambertMaterial({ color: 0x5ae05a, emissive: 0x1a6a1a, flatShading: true, transparent: true, opacity: .85 });
  bar(THREE, kit, group, [1.35, 2.95], [-1.35, .25], .3, jelly, 0, 8);
  // A chocolate tower behind the top right holds the platform up.
  mesh(new THREE.CylinderGeometry(.22, .28, 3, 8), matte(0x6a3a1e), 1.2, 1.5, -.6, 1, 1, 1, group);
  const bear = addGummyBear(THREE, kit, group, 'Z gummy bear', 0xff5a5a, 1.05, 3.2, .05);
  bear.scale.setScalar(.75);
  return {
    jelly, bear, bearHome: bear.position.clone(),
    strokes: [[-1.4, 3, 1.4, 3], [1.4, 3, -1.4, .2], [-1.4, .2, 1.4, .2]],
    front: .5, center: [0, 1.6],
  };
}

export const CANDY_BUILDERS = Object.freeze({ Z: buildZ, W: buildW, X: buildX, Y: buildY });
