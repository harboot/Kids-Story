import { addGroup } from '../../core/geometry.js';
import { around } from './layout.js';
import { arc, segments } from './letter-objects.js';

// The four letter look-alikes of scene 5 (the alien's home planet). Same rules as the
// other scenes: each is built in its own plane facing the camera (+z towards the child,
// the letter's left on local -x) and `strokes` trace the letter for the glowing outline.
export const PLANET_LETTERS = Object.freeze({
  S: around(45, 9),
  T: around(135, 9),
  U: around(225, 8),
  V: around(315, 9),
});

const deg = d => d * Math.PI / 180;
// The S: an upper bowl turning left, then a lower bowl turning right.
const S_PATH = [...arc(0, 3, .8, .8, deg(15), deg(270), 14), ...arc(0, 1.4, .8, .8, deg(90), deg(-160), 14).slice(1)];

/** A rounded bar from (x1, y1) to (x2, y2) in the letter plane. */
function bar(THREE, kit, parent, [x1, y1], [x2, y2], radius, material, z = 0, sides = 7) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const piece = kit.mesh(new THREE.CylinderGeometry(radius, radius, length, sides), material, (x1 + x2) / 2, (y1 + y2) / 2, z, 1, 1, 1, parent);
  piece.rotation.z = Math.atan2(-(x2 - x1), y2 - y1);
  return piece;
}

/** S: a friendly bead worm hanging from a curly alien tree branch, its body curving in an S. */
function buildS(THREE, kit, group) {
  const { mesh, matte, round, facet } = kit;
  const bark = matte(0x8a5ab8);
  mesh(new THREE.CylinderGeometry(.25, .35, 4.6, 7), bark, -1.9, 2.3, -.4, 1, 1, 1, group);
  bar(THREE, kit, group, [-1.9, 3.9], [.9, 3.95], .14, bark, -.2);
  for (const [x, y, r, color] of [[-1.9, 4.9, 1.2, 0x5ad0b0], [-1.1, 4.5, .8, 0xff8ad8], [-2.6, 4.4, .8, 0x7af0e0]]) mesh(facet, matte(color), x, y, -.5, r, r * .8, r, group);
  mesh(new THREE.CylinderGeometry(.02, .02, .6, 4), matte(0x3aa08a), S_PATH[0][0], 3.65, 0, 1, 1, 1, group);
  // The beads, from the tail at the branch to the head at the bottom.
  const colors = [matte(0xf5d23a), matte(0xa8e83a)];
  const beads = S_PATH.map(([x, y], i) => {
    const r = .2 + .06 * (i / S_PATH.length);
    const bead = mesh(round, colors[i % 2], x, y, 0, r, r, r, group);
    bead.name = `S bead ${i + 1}`;
    return bead;
  });
  const [hx, hy] = S_PATH.at(-1);
  const head = addGroup(THREE, group, 'S head', hx, hy, .05);
  mesh(round, matte(0xf5d23a), 0, 0, 0, .34, .32, .3, head);
  for (const side of [-1, 1]) {
    mesh(round, matte(0xffffff), side * .12, .08, .24, .09, .09, .05, head);
    mesh(round, matte(0x1c2030), side * .12, .08, .29, .045, .045, .02, head);
    mesh(new THREE.CylinderGeometry(.015, .015, .3, 4), matte(0x3a3a50), side * .1, .38, 0, 1, 1, 1, head).rotation.z = -side * .3;
    mesh(round, matte(0xff8ad8), side * .15, .52, 0, .05, .05, .05, head);
  }
  mesh(new THREE.TorusGeometry(.09, .02, 3, 8, Math.PI), matte(0x8a3a3a), 0, -.06, .27, 1, 1, 1, head).rotation.z = Math.PI;
  return {
    beads, head, base: S_PATH.map(([x, y]) => [x, y]),
    strokes: segments(S_PATH),
    front: .45, center: [0, 2.2],
  };
}

/** T: a tall landing pad on one pole, with a little bubble scooter parked on top. */
function buildT(THREE, kit, group) {
  const { mesh, matte, round, box } = kit;
  mesh(new THREE.CylinderGeometry(.18, .28, 2.9, 8), matte(0xc8cce0), 0, 1.45, 0, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.6, .7, .2, 10), matte(0x9aa0c0), 0, .1, 0, 1, 1, 1, group);
  mesh(box, matte(0xd8dcf0), 0, 3, 0, 2.7, .26, 1.4, group);
  const rim = new THREE.MeshLambertMaterial({ color: 0xff8ad8, emissive: 0x6a1a5a, flatShading: true });
  for (let k = 0; k < 6; k++) mesh(round, rim, -1.15 + k * .46, 3, .72, .07, .07, .04, group);
  const scooter = addGroup(THREE, group, 'T scooter', .3, 3.13, 0);
  mesh(new THREE.SphereGeometry(.5, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xff8ad8), 0, .05, 0, 1, .55, .8, scooter);
  mesh(new THREE.SphereGeometry(.3, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xc8f4ff, emissive: 0x2a6a8a, flatShading: true }), 0, .25, 0, 1, 1, 1, scooter);
  for (const x of [-.3, .3]) mesh(round, matte(0x7af0e0), x, .03, .3, .06, .06, .04, scooter);
  return {
    scooter, rim,
    strokes: [[0, 0, 0, 2.95], [-1.35, 3, 1.35, 3]],
    front: .75, center: [0, 1.8],
  };
}

/** U: a giant red horseshoe magnet with silver tips, standing on a rock, little rocks floating near. */
function buildU(THREE, kit, group) {
  const { mesh, matte, box, facet } = kit;
  const red = matte(0xe8443a), silver = matte(0xe0e4ee);
  const points = [[-.85, 2.3], ...arc(0, 1.25, .85, .85, Math.PI, Math.PI * 2, 14), [.85, 2.3]].map(([x, y]) => new THREE.Vector3(x, y, 0));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, false, 'catmullrom', .1), 40, .26, 8, false), red, 0, 0, 0, 1, 1, 1, group);
  for (const x of [-.85, .85]) mesh(box, silver, x, 2.5, 0, .54, .42, .54, group);
  mesh(facet, matte(0x8a70b8), 0, .2, 0, .9, .4, .7, group);
  const rocks = [[-1.6, .3, .5], [1.7, .25, .4], [-1.3, .25, -.6], [1.4, .3, -.5]].map(([x, y, z], i) => {
    const rock = mesh(facet, matte(i % 2 ? 0x9a80c8 : 0x7a6ab0), x, y, z, .18, .15, .17, group);
    rock.name = `U rock ${i + 1}`;
    return rock;
  });
  return {
    rocks, home: rocks.map(rock => rock.position.clone()),
    strokes: [[-.85, 2.6, -.85, 1.25], ...segments(arc(0, 1.25, .85, .85, Math.PI, Math.PI * 2, 12)), [.85, 1.25, .85, 2.6]],
    front: .4, center: [0, 1.5],
  };
}

/** V: two big crystals growing out of one point and leaning apart. */
function buildV(THREE, kit, group) {
  const { mesh, matte } = kit;
  const glows = [0x7af0e0, 0xff9ae0].map((color, i) => new THREE.MeshLambertMaterial({ color, emissive: [0x1a7a70, 0x8a2a6a][i], flatShading: true }));
  [[-1.1, 3.1], [1.1, 3.1]].forEach(([x, y], i) => {
    const crystal = bar(THREE, kit, group, [0, .15], [x, y], .34, glows[i], 0, 6);
    crystal.name = `V crystal ${i + 1}`;
    const tip = mesh(new THREE.ConeGeometry(.34, .6, 6), glows[i], x * 1.09, y + .28, 0, 1, 1, 1, group);
    tip.rotation.z = Math.atan2(-x, y);
    tip.name = `V crystal tip ${i + 1}`;
  });
  mesh(kit.facet, matte(0x8a70b8), 0, .15, 0, .7, .35, .6, group);
  for (const [x, h, c] of [[-.6, .6, 0], [.55, .7, 1], [.9, .45, 0], [-.9, .5, 1]])
    mesh(new THREE.CylinderGeometry(0, .12, h, 6), glows[c], x, h / 2, .2, 1, 1, 1, group).rotation.z = -x * .3;
  return {
    glows,
    strokes: [[-1.1, 3.1, 0, .15], [0, .15, 1.1, 3.1]],
    front: .45, center: [0, 1.6],
  };
}

export const PLANET_BUILDERS = Object.freeze({ S: buildS, T: buildT, U: buildU, V: buildV });
