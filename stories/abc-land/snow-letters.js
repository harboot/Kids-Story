import { addGroup } from '../../core/geometry.js';
import { around } from './layout.js';
import { arc, segments } from './letter-objects.js';

// The four letter look-alikes of scene 4 (the snowy village). Same rules as the other
// scenes: each is built in its own plane facing the camera (+z towards the child, the
// letter's left on local -x) and `strokes` trace the letter for the glowing outline.
export const SNOW_LETTERS = Object.freeze({
  Q: around(32, 10),
  O: around(110, 9),
  P: around(200, 8),
  R: around(290, 10),
});

const SNOW = 0xf4f8fc, WOOD = 0x8a5a3a, WOOD_DARK = 0x6a4430;

/** A rounded bar from (x1, y1) to (x2, y2) in the letter plane. */
function bar(THREE, kit, parent, [x1, y1], [x2, y2], radius, material, z = 0) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const piece = kit.mesh(new THREE.CylinderGeometry(radius, radius, length, 7), material, (x1 + x2) / 2, (y1 + y2) / 2, z, 1, 1, 1, parent);
  piece.rotation.z = Math.atan2(-(x2 - x1), y2 - y1);
  return piece;
}

/** Q: a ring of ice blocks standing on a snow mound, one long block sticking out as the tail. */
function buildQ(THREE, kit, group) {
  const { mesh, matte, box } = kit;
  const cx = 0, cy = 1.75, R = 1.15;
  mesh(new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), matte(SNOW), 0, 0, 0, 1.6, .55, .9, group);
  // Each block glows on its own when the letter is found, one after another.
  const blocks = Array.from({ length: 12 }, (_, i) => {
    const a = i / 12 * Math.PI * 2;
    const glow = new THREE.MeshLambertMaterial({ color: 0x8fd4f5, emissive: 0x1a4a6a, flatShading: true });
    const block = mesh(box, glow, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 0, .62, .46, .55, group);
    block.rotation.z = a + Math.PI / 2;
    block.name = `Q ice block ${i + 1}`;
    return glow;
  });
  const tail = new THREE.MeshLambertMaterial({ color: 0x8fd4f5, emissive: 0x1a4a6a, flatShading: true });
  const end = mesh(box, tail, .95, .62, .05, 1.15, .4, .5, group);
  end.rotation.z = -Math.PI / 4;
  end.name = 'Q ice tail';
  blocks.push(tail);
  // A soft blue light in the middle of the ring.
  const light = new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: 0, depthWrite: false });
  const core = mesh(new THREE.CircleGeometry(.8, 16), light, cx, cy, 0, 1, 1, 1, group);
  core.name = 'Q light';
  return {
    blocks, light,
    strokes: [...segments(arc(cx, cy, R, R, 0, Math.PI * 2, 20)), [.45, 1.05, 1.4, .2]],
    front: .4, center: [0, 1.6],
  };
}

/** O: an old tyre hanging upright from a big snowy branch on two ropes. */
function buildO(THREE, kit, group) {
  const { mesh, matte, facet } = kit;
  const bark = matte(0x6a4a34), snow = matte(SNOW);
  mesh(new THREE.CylinderGeometry(.35, .5, 5.6, 8), bark, -2.2, 2.8, -.3, 1, 1, 1, group);
  bar(THREE, kit, group, [-2.2, 4], [1, 4.4], .17, bark, -.3);
  bar(THREE, kit, group, [-2.1, 4.08], [1, 4.48], .12, snow, -.3).position.y += .14;
  for (const [x, y, r, color] of [[-2.2, 6.2, 1.5, 0x2e6a4e], [-1.3, 5.6, 1.1, 0x37755a], [-3, 5.4, 1.1, 0x2e6a4e]]) {
    mesh(facet, matte(color), x, y, -.6, r, r * .8, r, group);
    mesh(facet, snow, x, y + r * .55, -.6, r * .7, r * .3, r * .7, group);
  }
  const swing = addGroup(THREE, group, 'O swing', 0, 4.4, -.3);
  for (const x of [-.25, .25]) mesh(new THREE.CylinderGeometry(.025, .025, 2.1, 4), matte(0xc8b080), x, -1.05, .3, 1, 1, 1, swing);
  mesh(new THREE.TorusGeometry(.72, .24, 8, 18), matte(0x2a2a30), 0, -2.8, .3, 1, 1, 1, swing);
  const cap = addGroup(THREE, swing, 'O snow cap', 0, -1.86, .3);
  mesh(new THREE.SphereGeometry(.3, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), snow, 0, 0, 0, 1.3, .5, .9, cap);
  return {
    swing, cap,
    strokes: segments(arc(0, 1.6, .72, .72, 0, Math.PI * 2, 18)),
    front: .62, center: [0, 1.6],
  };
}

/** P: a wooden post with a round birdhouse on its upper right side. */
function buildP(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  mesh(box, matte(WOOD), -.4, 1.55, 0, .2, 3.1, .2, group);
  mesh(box, matte(SNOW), -.4, 3.14, 0, .26, .08, .26, group);
  const house = matte(0xc8423a);
  mesh(new THREE.CylinderGeometry(.55, .55, .55, 16), house, .15, 2.45, 0, 1, 1, 1, group).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.55, .05, 4, 18), matte(0xf4f0e6), .15, 2.45, .28, 1, 1, 1, group);
  mesh(new THREE.CylinderGeometry(.13, .13, .02, 10), matte(0x2a1e18), .15, 2.5, .285, 1, 1, 1, group).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.02, .02, .2, 4), matte(WOOD_DARK), .15, 2.25, .35, 1, 1, 1, group).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(.4, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), matte(SNOW), .15, 2.98, 0, 1.2, .4, .8, group);
  mesh(box, matte(WOOD_DARK), -.12, 2.1, 0, .5, .08, .14, group);
  // The little bird that pops out of the hole.
  const bird = addGroup(THREE, group, 'P bird', .15, 2.5, .1);
  mesh(round, matte(0xe0403a), 0, 0, 0, .1, .09, .09, bird);
  mesh(round, matte(0xe0403a), 0, .09, .05, .07, .07, .07, bird);
  mesh(new THREE.ConeGeometry(.025, .07, 4), matte(0xe8a030), 0, .09, .13, 1, 1, 1, bird).rotation.x = Math.PI / 2;
  bird.visible = false;
  return {
    bird,
    strokes: [[-.4, 0, -.4, 3.05], ...segments(arc(.15, 2.45, .55, .55, Math.PI / 2, -Math.PI / 2, 10))],
    front: .35, center: [0, 1.8],
  };
}

/** R: a snow slide: a ladder up the left, a curved rail round the top, the slide running down right. */
function buildR(THREE, kit, group) {
  const { mesh, matte, box, round } = kit;
  const wood = matte(WOOD), rail = matte(0x3a7ef0), slide = matte(0x5ab4f0);
  for (const x of [-1.05, -.75]) mesh(box, wood, x, 1.5, 0, .1, 3, .1, group);
  for (let y = .3; y < 2.9; y += .38) mesh(box, matte(WOOD_DARK), -.9, y, .02, .32, .06, .08, group);
  mesh(box, wood, -.55, 1.7, 0, .9, .1, .7, group);
  mesh(box, matte(SNOW), -.55, 1.78, 0, .88, .06, .68, group);
  // The curved rail round the platform makes the bowl of the R.
  const points = arc(-.9, 2.35, .95, .65, Math.PI / 2, -Math.PI / 2, 16).map(([x, y]) => new THREE.Vector3(x, y, .3));
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, .07, 6, false), rail, 0, 0, 0, 1, 1, 1, group);
  // The slide board with its side lips.
  const board = bar(THREE, kit, group, [-.35, 1.7], [1.3, .1], .08, slide);
  board.scale.set(1, 1, 4);
  for (const z of [-.3, .3]) bar(THREE, kit, group, [-.35, 1.8], [1.3, .2], .05, rail, z);
  mesh(new THREE.SphereGeometry(.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), matte(SNOW), 1.45, 0, 0, 1.2, .4, 1, group);
  const ball = addGroup(THREE, group, 'R snowball', -.4, 1.95, 0);
  mesh(round, matte(SNOW), 0, 0, 0, .18, .18, .18, ball);
  return {
    ball,
    strokes: [[-.9, 0, -.9, 3], ...segments(arc(-.9, 2.35, .95, .65, Math.PI / 2, -Math.PI / 2, 12)), [-.35, 1.7, 1.3, .1]],
    front: .45, center: [0, 1.6],
  };
}

export const SNOW_BUILDERS = Object.freeze({ O: buildO, P: buildP, Q: buildQ, R: buildR });
