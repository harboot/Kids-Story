// The farm of the egg game. buildFarm makes the scenery that stands still, buildHenhouse the
// house on posts (its upper part moves with the screen's shape), createHen a hen in her nest.
import { scatter, treeGeometry } from '../../core/greenery.js';
import { addSkyDome } from '../../core/sky-dome.js';
import { henX, HENS } from './game.js';

const TAU = Math.PI * 2;
export const COLORS = Object.freeze([0xf27776, 0xf2be52, 0x63bca1, 0x619de0]);

export function buildFarm(THREE, make, scene, parent) {
  const { box, tube, ball, lathe, add } = make;
  addSkyDome(THREE, scene, { top: 0x5fb8ee, horizon: 0xdff4fb, radius: 190, sun: { direction: [-.55, .42, -1], color: 0xfff3c4, glow: 0xffe9a8, size: 8 } });
  // Meadow, a mown yard under the henhouse, and striped fields up to the hills.
  const disk = (r, x, y, z, color, sx = 1, sz = 1) => { const m = add(new THREE.CircleGeometry(r, 48), color, x, y, z, parent, false); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); return m; };
  disk(190, 0, 0, 0, 0x86bf57);
  disk(1, 0, .03, 1.2, 0xa9d36c, 10.5, 5.2);
  disk(1, 0, .05, .6, 0xe7cf95, 7.6, 2.5);
  for (const [x, z, w, d, turn, one, two] of [[-27, -34, 24, 22, .12, 0xe3c65a, 0xd3b048], [3, -42, 26, 26, -.05, 0x6fae49, 0x83c05a], [34, -36, 26, 22, -.16, 0xb5cf62, 0x9fbd4f]]) {
    const field = new THREE.Group(); field.position.set(x, .07, z); field.rotation.y = turn; parent.add(field);
    for (let i = 0; i < 9; i++) box(w / 9, .1, d, (i - 4) * w / 9, 0, 0, i % 2 ? one : two, field, false);
  }
  for (const [x, z, r, h, color] of [[-62, -96, 46, 17, 0x8cc08a], [-8, -112, 52, 20, 0x9ccaa4], [54, -100, 50, 18, 0x86bb86], [-105, -70, 40, 15, 0x9ccaa4], [108, -66, 42, 15, 0x93c495], [20, -84, 30, 9, 0x78b36c], [-36, -82, 28, 8, 0x7cb570]])
    ball(r, h, r * .6, x, -1, z, color, parent).castShadow = false;
  for (const [x, y, z, s] of [[-34, 42, -120, 6], [26, 50, -125, 7], [66, 36, -120, 5], [-78, 34, -110, 5], [2, 31, -126, 4.4]])
    for (const [dx, dy, r] of [[-1.3, -.1, .8], [-.4, .25, 1.05], [.6, .1, .95], [1.5, -.15, .65]]) ball(s * r, s * r * .62, s * .5, x + dx * s, y + dy * s, z, 0xffffff, parent).castShadow = false;

  // A red barn on the left and a windmill on the right.
  const barn = new THREE.Group(); barn.position.set(-15.5, 0, -17); barn.rotation.y = .38; parent.add(barn);
  box(9, 6, 8, 0, 3, 0, 0xd9574a, barn);
  const gable = new THREE.Shape([[-4.5, 0], [4.5, 0], [3.2, 2.5], [0, 4], [-3.2, 2.5]].map(p => new THREE.Vector2(...p)));
  add(new THREE.ExtrudeGeometry(gable, { depth: 8, bevelEnabled: false }), 0xd9574a, 0, 6, -4, barn);
  for (const side of [-1, 1]) {
    const low = box(3.1, .28, 8.9, side * 4, 7.25, 0, 0x6a5148, barn); low.rotation.z = -side * 1.09;
    const high = box(3.8, .28, 8.9, side * 1.68, 9.32, 0, 0x7a5f54, barn); high.rotation.z = -side * .438;
    box(.3, 6, .2, side * 4.4, 3, 4.05, 0xfff3df, barn);
    box(1.75, 3.9, .12, side * .92, 1.95, 4.06, 0xc24a3f, barn);
    for (const turn of [-1, 1]) box(.17, 4.1, .08, side * .92, 1.95, 4.15, 0xfff3df, barn).rotation.z = turn * .4;
  }
  box(4, .24, .16, 0, 4, 4.1, 0xfff3df, barn); box(1.5, 1.6, .12, 0, 7.5, 4.05, 0xfff3df, barn); box(1.1, 1.2, .1, 0, 7.5, 4.12, 0x6a5148, barn);
  const mill = new THREE.Group(); mill.position.set(16.5, 0, -19); mill.rotation.y = -.35; parent.add(mill);
  lathe([[2.5, 0], [1.6, 8], [0, 8]], 0, 0, 0, 0xfff3df, mill); lathe([[2, 7.9], [1.5, 9], [0, 10.2]], 0, 0, 0, 0x4f93c9, mill);
  box(1.2, 2.2, .3, 0, 1.1, 2.35, 0x8a5f3c, mill); ball(.5, .5, .12, 0, 5, 1.92, 0x9adcf6, mill); ball(.42, .42, .5, 0, 8.3, 1.95, 0xf2be52, mill);
  for (let i = 0; i < 4; i++) {
    const sail = new THREE.Group(); sail.position.set(0, 8.3, 2.3); sail.rotation.z = .35 + i * Math.PI / 2; mill.add(sail);
    box(.18, 5.2, .12, 0, 2.6, 0, 0x8a5f3c, sail); box(1.05, 3.9, .07, .52, 3.1, -.02, 0xffffff, sail);
    for (let j = 0; j < 4; j++) box(1.05, .07, .09, .52, 1.6 + j, .02, 0xf27776, sail);
  }

  // Fence behind the yard, hay, pumpkins, a trough and a watering can beside the play area.
  for (let x = -38; x <= 38; x += 2) {
    box(.26, 1.7, .22, x, .85, -7, 0xfffaf0, parent); add(new THREE.ConeGeometry(.19, .22, 4), 0xfffaf0, x, 1.8, -7, parent).rotation.y = Math.PI / 4;
  }
  for (const y of [.65, 1.25]) box(77, .18, .12, 0, y, -6.95, 0xf4ead6, parent);
  for (const [x, z, y] of [[-8.4, -3.4, .9], [-10.7, -3.7, .9], [-9.5, -3.5, 2.6]]) {
    const bale = tube(.92, 2, x, y, z, 0xe9c65d, parent); bale.rotation.x = Math.PI / 2; bale.scale.y = 1.9;
    for (const r of [.68, .4]) make.ring(r, .045, x, y, z + .96, 0xc99f3e, parent);
  }
  for (const [x, z, r] of [[8.3, -2.6, .85], [9.9, -2, .62], [9.3, -.9, .45]]) {
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ball(r * .52, r * .74, r * .52, x + Math.cos(a) * r * .5, r * .7, z + Math.sin(a) * r * .5, i % 2 ? 0xf08a3c : 0xf59b4a, parent); }
    tube(r * .12, r * .5, x, r * 1.5, z, 0x5f9a45, parent).rotation.z = .2;
  }
  box(3, .5, 1, 11.6, .55, -4.4, 0xa9744a, parent); box(2.7, .06, .76, 11.6, .8, -4.4, 0x7fd6ec, parent);
  for (const x of [10.5, 12.7]) box(.24, .4, 1.1, x, .2, -4.4, 0x8a5f3c, parent);

  // Trees, bushes, grass and flowers; the front stays low so the basket is always free.
  const trees = [[-24, -12, 8], [-29, -20, 10], [-21, -27, 9], [-9, -25, 7.5], [-4, -29, 8.5], [6, -27, 8], [11, -31, 9.5], [23, -12, 8.5], [27, -21, 10], [32, -14, 9], [-36, -14, 9], [-44, -24, 11], [42, -22, 11], [50, -30, 12], [-54, -30, 12], [22, -30, 8]];
  scatter(THREE, parent, treeGeometry(THREE, 'round'), 'Trees', trees.map(([x, z, s], i) => [x, 0, z, s, s, s, i * 1.3, [0xffffff, 0xf0f4d4, 0xe2efd2][i % 3]]), { painted: true });
  const far = Array.from({ length: 46 }, (_, i) => { const x = (i - 22.5) * 4.1 + 1.6 * Math.sin(i * 7), s = 6 + 2.5 * Math.sin(i * 3.1); return [x, 0, -60 - 6 * Math.sin(i * 1.7), s, s, s, i, i % 2 ? 0xe2efd2 : 0xd4e4c8]; });
  scatter(THREE, parent, treeGeometry(THREE, 'poplar'), 'Far trees', far, { painted: true });
  const clear = (x, z) => Math.hypot(x / 8.4, (z - .7) / 3.3) < 1;
  const around = (count, seed) => Array.from({ length: count }, (_, i) => [34 * Math.sin(i * 12.9898 + seed), 7.5 - 12.5 * Math.cos(i * 4.137 + seed)]).filter(([x, z]) => !clear(x, z));
  scatter(THREE, parent, new THREE.ConeGeometry(.09, .55, 3).translate(0, .27, 0), 'Grass', around(620, 1).map(([x, z], i) => [x, 0, z, 1.2, .7 + .5 * Math.abs(Math.sin(i)), 1.2, i, [0x6ea544, 0x7cb44c, 0x94c65c][i % 3]]), { sway: .18 });
  const blooms = around(130, 2);
  scatter(THREE, parent, new THREE.CylinderGeometry(.03, .03, .42, 4).translate(0, .21, 0), 'Stems', blooms.map(([x, z]) => [x, 0, z, 1, 1, 1, 0, 0x5f9a45]));
  scatter(THREE, parent, new THREE.IcosahedronGeometry(.17, 0), 'Flowers', blooms.map(([x, z], i) => [x, .46, z, 1, .6, 1, i, [0xffffff, 0xf6cf62, 0xf3a6b4, 0xc9a2e0, 0xef8a6a][i % 5]]));
}

/** posts stand on the grass and are stretched to the height; top is everything above them. */
export function buildHenhouse(THREE, make, scene) {
  const { box, tube, ball, ring, add } = make;
  const posts = new THREE.Group(), top = new THREE.Group(); posts.name = 'Posts'; top.name = 'Henhouse'; scene.add(posts, top);
  for (const x of [-5.15, 5.15]) for (const z of [-1.15, .1]) tube(.2, 1, x, .5, z, 0xb07d4f, posts);
  // Floor, back wall of planks, walls between the hens, the roof.
  box(11.1, .3, 2, 0, -.15, -.45, 0xc99561, top); box(11.1, .14, .14, 0, -.14, .6, 0xa9744a, top);
  for (let i = 0; i < 20; i++) box(.547, 3.2, .12, (i - 9.5) * .545, 1.6, -1.38, i % 2 ? 0xe2b57e : 0xd9a86e, top);
  for (let i = 0; i <= HENS; i++) box(.16, 3, 1.5, henX(i) - 1.25, 1.5, -.65, 0xb9824f, top);
  for (let hen = 0; hen < HENS; hen++) {
    const x = henX(hen), color = COLORS[hen];
    // A nest of straw, and the chute in the hen's own colour that the egg comes out of.
    for (const [y, r, thick, straw] of [[.12, .72, .15, 0xd9ae4b], [.3, .78, .14, 0xeec765], [.46, .76, .11, 0xf5d680]]) { const nest = ring(r, thick, x, y, -.35, straw, top); nest.rotation.x = Math.PI / 2; nest.scale.y = .86; }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + hen, twig = box(.05, .05, .5, x + .8 * Math.cos(a), .42, -.35 + .68 * Math.sin(a), i % 2 ? 0xf5d680 : 0xd9ae4b, top); twig.rotation.set(.35 * Math.sin(i * 2), a, .3); }
    box(1.9, .22, .1, x, 2.72, .18, color, top);
    add(new THREE.CylinderGeometry(.62, .5, .55, 20, 1, true), color, x, -.5, 0, top); add(new THREE.CylinderGeometry(.47, .47, .5, 20, 1, true), DARK(THREE), x, -.52, 0, top);
    ring(.5, .07, x, -.78, 0, 0xfff3df, top).rotation.x = Math.PI / 2;
  }
  const slope = .5;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 16; i++) {
    const shingle = box(.74, .12, .86, (i - 7.5) * .755 + (row % 2 ? .18 : -.18), 3.02 + row * .66 * Math.sin(slope) + .07, .95 - row * .66 * Math.cos(slope), [0xe9776a, 0xdd6659, 0xf08a7c][(i * 2 + row) % 3], top);
    shingle.rotation.x = slope;
  }
  const back = box(12.2, .14, 1.9, 0, 3.96, -2.1, 0xc95c50, top); back.rotation.x = -.6;
  box(12.5, .22, .28, 0, 4.42, -1.45, 0xfff3df, top);
  // A weathercock of our own: a golden heart on the ridge.
  tube(.05, 1, 0, 4.95, -1.45, 0x8a5f3c, top);
  for (const side of [-1, 1]) ball(.3, .42, .14, side * .17, 5.72, -1.45, 0xf7c95c, top).rotation.z = -side * .55;
  return { posts, top };
}
const DARK = THREE => new THREE.MeshLambertMaterial({ color: 0x5c4030, side: THREE.BackSide });

/** A hen facing the camera: group > body, and head and wings that move on their own. */
export function createHen(THREE, make, scene, { name, feathers, wing, turn }) {
  const { ball, tube, add } = make;
  const hen = new THREE.Group(), head = new THREE.Group(), wings = [-1, 1].map(() => new THREE.Group());
  hen.name = name; scene.add(hen); hen.userData.turn = turn;
  ball(.6, .58, .68, 0, .62, 0, feathers, hen); ball(.5, .44, .42, 0, .56, .34, 0xfffaf0, hen);
  for (const [x, lean] of [[-.2, -.35], [0, 0], [.2, .35]]) { const feather = ball(.14, .46, .2, x, 1.06, -.66, x ? wing : feathers, hen); feather.rotation.set(-.55, 0, -lean); }
  for (const side of [-1, 1]) { tube(.05, .34, side * .22, .12, .08, 0xf2953c, hen); ball(.17, .05, .22, side * .22, .03, .17, 0xf2953c, hen); }
  head.position.set(0, 1.02, .3); hen.add(head);
  ball(.3, .38, .3, 0, -.02, -.02, feathers, head); ball(.35, .34, .33, 0, .3, .04, feathers, head);
  for (const [y, z, r] of [[.64, .16, .11], [.7, 0, .14], [.63, -.16, .11]]) ball(r * .6, r * 1.15, r, 0, y, z, 0xe4504a, head);
  const beak = add(new THREE.ConeGeometry(.12, .3, 8), 0xf6a632, 0, .26, .46, head); beak.rotation.x = Math.PI / 2; beak.scale.x = 1.15;
  for (const side of [-1, 1]) {
    ball(.055, .11, .05, side * .055, .08, .36, 0xe4504a, head);
    ball(.062, .08, .045, side * .155, .38, .325, 0x26343a, head); ball(.022, .028, .02, side * .145, .412, .365, 0xffffff, head);
    ball(.075, .05, .03, side * .235, .245, .275, 0xf7a08a, head);
  }
  wings.forEach((g, i) => {
    const side = i ? 1 : -1; g.position.set(side * .52, .84, -.04); hen.add(g);
    ball(.14, .36, .46, side * .06, -.22, -.04, wing, g); ball(.1, .24, .34, side * .13, -.34, -.2, feathers, g);
  });
  return Object.assign(hen, { head, wings });
}

/** A chick just out of its egg, with the shell still on its head. */
export function createChick(THREE, make, scene) {
  const { ball, tube, add } = make, chick = new THREE.Group(); chick.name = 'Chick'; scene.add(chick);
  ball(.32, .3, .32, 0, .36, 0, 0xffd84f, chick); ball(.27, .26, .26, 0, .72, .04, 0xffe06a, chick);
  for (const side of [-1, 1]) {
    ball(.07, .17, .18, side * .31, .38, 0, 0xf6c437, chick); ball(.045, .06, .035, side * .11, .77, .28, 0x26343a, chick);
    tube(.03, .14, side * .11, .07, .02, 0xf2953c, chick); ball(.09, .03, .12, side * .11, .02, .07, 0xf2953c, chick);
  }
  const beak = add(new THREE.ConeGeometry(.06, .15, 6), 0xf2953c, 0, .69, .34, chick); beak.rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(.27, 12, 6, 0, TAU, 0, Math.PI * .45), 0xfff1dc, .02, .82, 0, chick).rotation.z = -.16;
  return chick;
}
