// The child's bedroom (still scenery), the four boxes with their signs, and the puppy.
import { buildSign } from './toys.js';

const TAU = Math.PI * 2, BACK = -4.7, SIDE = 13, FRONT = 20, HIGH = 15;

export function buildRoom(THREE, make, parent) {
  const { box, tube, ball, ring, lathe, add } = make, flat = (...a) => { const m = box(...a); m.castShadow = false; return m; };
  // Floorboards, walls with a wainscot, and a round rug.
  const wood = [0xe9bf8b, 0xe4b67f, 0xedc695, 0xdfae76];
  for (let i = 0; i < 25; i++) flat(1.07, .3, FRONT - BACK + .4, -SIDE + .55 + i * 1.04, -.15, (FRONT + BACK) / 2, wood[(i * 7 + (i >> 1)) % 4], parent);
  flat(SIDE * 2 + .6, HIGH, .4, 0, HIGH / 2, BACK - .2, 0xbfe3ee, parent);
  for (const s of [-1, 1]) { flat(.4, HIGH, FRONT - BACK, s * (SIDE + .2), HIGH / 2, (FRONT + BACK) / 2, 0xb2dae8, parent); flat(.12, 1.5, FRONT - BACK, s * (SIDE - .05), .75, (FRONT + BACK) / 2, 0xfff6e6, parent); flat(.2, .14, FRONT - BACK, s * (SIDE - .08), 1.55, (FRONT + BACK) / 2, 0xffffff, parent); }
  flat(SIDE * 2, 1.5, .12, 0, .75, BACK + .05, 0xfff6e6, parent); flat(SIDE * 2, .14, .2, 0, 1.55, BACK + .08, 0xffffff, parent);
  for (let x = -12; x <= 12; x += 1.5) flat(.05, 1.3, .04, x, .76, BACK + .12, 0xe9dcc4, parent);
  // Little stars on the wallpaper.
  for (let i = 0; i < 46; i++) { const x = -12.2 + (i * 5.3) % 24.4, y = 2.4 + (i * 2.17) % 8.4; if (Math.abs(x) < 2.6 && y > 3.9 && y < 8.9) continue; const dot = flat(.17, .17, .02, x, y, BACK + .01, i % 3 ? 0xe2f4f8 : 0xffe9a8, parent); dot.rotation.z = Math.PI / 4; }
  for (const [r, y, tint] of [[6.9, .02, 0x8fb9e8], [6.5, .035, 0xfff3dc], [5.9, .05, 0xa9cdf0], [3.4, .065, 0xfff3dc], [3, .08, 0xf9c9d2]]) { const rug = tube(r, .03, 0, y, 3.4, tint, parent); rug.castShadow = false; }

  // The window: a sunny garden behind it, curtains beside it.
  const view = (w, h, x, y, color, z = .03) => flat(w, h, .05, x, y, BACK + z, color, parent);
  view(3.9, 3.9, 0, 6.3, 0x9fdcf7);
  const hill = (x, r, color, z) => { const m = add(new THREE.CircleGeometry(r, 28, 0, Math.PI), color, x, 4.35, BACK + z, parent, false); m.scale.y = .6; return m; };
  hill(-.55, 1.35, 0x8ccf73, .07); hill(.65, 1.25, 0x74bf62, .08);
  const sunny = ball(.42, .42, .03, 1.05, 7.35, BACK + .07, 0xffe27a, parent); sunny.castShadow = false;
  for (const [x, y, r] of [[-1.1, 7.1, .3], [-.75, 7.25, .38], [-.35, 7.08, .28]]) ball(r, r * .7, .03, x, y, BACK + .07, 0xffffff, parent).castShadow = false;
  for (const s of [-1, 1]) { box(.24, 4.3, .24, s * 2.05, 6.3, BACK + .1, 0xffffff, parent); box(4.3, .24, .24, 0, 6.3 + s * 2.05, BACK + .1, 0xffffff, parent); }
  box(.13, 4, .14, 0, 6.3, BACK + .1, 0xffffff, parent); box(4, .13, .14, 0, 6.3, BACK + .1, 0xffffff, parent); box(4.8, .2, .55, 0, 4.15, BACK + .3, 0xffffff, parent);
  const rod = tube(.07, 6.4, 0, 8.85, BACK + .45, 0xc98d55, parent); rod.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { ball(.15, .15, .15, s * 3.25, 8.85, BACK + .45, 0xc98d55, parent); for (let k = 0; k < 4; k++) { const fold = tube(.2, 4.6, s * (2.15 + k * .3), 6.45, BACK + .42 + (k % 2) * .08, k % 2 ? 0xffcf70 : 0xffbf4d, parent); fold.scale.z = .16; } box(1.35, .18, .5, s * 2.6, 5.5, BACK + .45, 0xf27776, parent); }
  // Bunting, pictures and a shelf.
  for (let i = 0; i < 17; i++) { const x = -12 + i * 1.5, y = 10.2 - .5 * Math.cos((i % 4) / 4 * TAU), flag = add(new THREE.ConeGeometry(.5, .85, 3), [0xf27776, 0xffc94f, 0x63bca1, 0x6fa8e6, 0xb58cf0][i % 5], x, y, BACK + .2, parent); flag.rotation.set(Math.PI, 0, 0); flag.scale.z = .1; }
  const picture = (x, y, w, h, frame, paper) => { box(w, h, .12, x, y, BACK + .06, frame, parent); flat(w - .3, h - .3, .05, x, y, BACK + .12, paper, parent); };
  picture(-4.5, 6.9, 1.5, 1.8, 0xf27776, 0xfff6e0); for (const s of [-1, 1]) ball(.22, .3, .03, -4.5 + s * .22, 7.05, BACK + .17, 0xb58cf0, parent); tube(.04, .7, -4.5, 6.8, BACK + .17, 0x3b3140, parent);
  picture(4.6, 6.8, 1.6, 1.6, 0x63bca1, 0xe8f6ff); const boat = add(new THREE.CircleGeometry(.45, 16, Math.PI, Math.PI), 0xef4b45, 4.6, 6.65, BACK + .17, parent, false); boat.scale.y = .7; flat(.05, .7, .03, 4.6, 6.95, BACK + .17, 0x8a5a3a, parent); flat(.4, .4, .02, 4.82, 7, BACK + .17, 0xffffff, parent);
  // Height chart.
  flat(.9, 5.2, .08, 7.1, 4.3, BACK + .06, 0xfff0b8, parent); for (let i = 0; i < 11; i++) flat(i % 2 ? .25 : .45, .05, .03, 6.85, 2 + i * .46, BACK + .12, 0xe08a5a, parent);

  // Left: the bed with a quilt, and a bedside table with a lamp.
  const bed = new THREE.Group(); bed.position.set(-10.6, 0, -.9); parent.add(bed);
  box(4, .5, 6.6, 0, .75, 0, 0xc98d55, bed); box(3.7, .55, 6.3, 0, 1.2, 0, 0xffffff, bed); box(4.3, 3.2, .35, 0, 1.6, -3.45, 0xd9a066, bed); box(4.3, 1.9, .35, 0, .95, 3.4, 0xd9a066, bed);
  for (const s of [-1, 1]) for (const z of [-3.45, 3.4]) ball(.28, .28, .28, s * 2.05, z < 0 ? 3.3 : 2, z, 0xf0bd83, bed);
  ball(1.45, .38, .75, 0, 1.68, -2.3, 0xfff3dc, bed);
  const quilt = [0x6fa8e6, 0xffc94f, 0xf27776, 0x63bca1];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) box(1, .22, 1.08, -1.5 + i, 1.55, -.9 + j * 1.08, quilt[(i + j * 3) % 4], bed);
  for (let j = 0; j < 4; j++) box(.16, .9, 1.08, 2, 1.15, -.9 + j * 1.08, quilt[(j * 3 + 1) % 4], bed);
  box(1.5, 1.7, 1.4, -7.6, .85, -3.7, 0xf0bd83, parent); box(1.65, .14, 1.55, -7.6, 1.76, -3.7, 0xffffff, parent); for (const y of [.55, 1.2]) { box(1.2, .5, .08, -7.6, y, -2.98, 0xfff0d2, parent); ball(.08, .08, .08, -7.6, y, -2.9, 0xf27776, parent); }
  lathe([[0, 0], [.35, 0], [.3, .12], [.08, .2], [.08, .75], [0, .75]], -7.6, 1.83, -3.7, 0x6fa8e6, parent); lathe([[.3, .95], [.58, .2], [.53, .2], [.26, .95]].reverse(), -7.6, 2.4, -3.7, 0xffe08a, parent);
  // Right: a bookshelf, a desk with a chair, and a globe.
  const shelf = new THREE.Group(); shelf.position.set(9.9, 0, -3.8); parent.add(shelf);
  for (const s of [-1, 1]) box(.2, 5.6, 1.4, s * 1.9, 2.8, 0, 0xd9a066, shelf); box(3.6, 5.6, .15, 0, 2.8, -.65, 0xc98d55, shelf);
  for (let k = 0; k < 4; k++) { box(3.58, .2, 1.1, 0, .2 + k * 1.77, 0, 0xe3b07a, shelf); if (k < 3) for (let i = 0; i < 7; i++) { const h = .95 + ((i * 5 + k * 3) % 4) * .12; if (k === 1 && i > 3) break; box(.3, h, .95, -1.45 + i * .36 + (k % 2) * .1, .3 + k * 1.8 + h / 2, 0, [0xf27776, 0x6fa8e6, 0xffc94f, 0x63bca1, 0xb58cf0][(i + k * 2) % 5], shelf); } }
  ball(.55, .55, .55, 1, 2.85, .1, 0x6fb7ea, shelf); ball(.4, .3, .1, .9, 2.95, .56, 0x7cc46c, shelf); tube(.3, .12, 1, 2.2, .1, 0xc98d55, shelf); ring(.62, .05, 1, 2.85, .1, 0xffc94f, shelf).rotation.y = Math.PI / 2;
  const desk = new THREE.Group(); desk.position.set(11.2, 0, 2.6); desk.rotation.y = -Math.PI / 2; parent.add(desk);
  box(4.4, .2, 2.4, 0, 2.3, 0, 0xf0bd83, desk); for (const s of [-1, 1]) for (const z of [-.95, .95]) tube(.13, 2.2, s * 1.95, 1.1, z, 0xffffff, desk);
  flat(1, .03, .8, -.5, 2.42, .2, 0xffffff, desk).rotation.y = .2; const star = add(new THREE.ConeGeometry(.2, .02, 5), 0xffc94f, -.5, 2.45, .2, desk, false); star.castShadow = false;
  lathe([[0, 0], [.25, 0], [.25, .55], [.2, .55], [.2, .08], [0, .08]], 1.2, 2.4, -.5, 0x63bca1, desk); for (let k = 0; k < 4; k++) { const pen = tube(.045, .75, 1.13 + k * .05, 2.95, -.55 + (k % 2) * .1, [0xef4b45, 0xffc42e, 0x3a8fe8, 0x8f63d8][k], desk); pen.rotation.z = (k - 1.5) * .18; }
  box(1.5, .18, 1.4, 0, 1.35, 2.2, 0xf27776, desk); box(1.5, 1.5, .18, 0, 2.15, 2.85, 0xf27776, desk); for (const s of [-1, 1]) for (const z of [1.65, 2.75]) tube(.09, 1.3, s * .6, .65, z, 0xfff0d2, desk);
  // A toy tent in the front right corner, slippers by the bed.
  for (const s of [-1, 1]) { const slipper = ball(.26, .14, .42, -7.9 + s * .3, .15, 3.6, 0xf6a6b8, parent); slipper.rotation.y = s * .15; ball(.16, .1, .16, -7.9 + s * .3, .25, 3.45, 0xffffff, parent); }
}

export const BOX = { w: 1.74, d: 1.45, h: 1.1, floor: .3 }, SIGN_TOP = 3.05;
const COLORS = [[0x4a9be8, 0x2f79c4], [0xffc94f, 0xe8a722], [0xf58bb0, 0xdb6690], [0x67c587, 0x45a568]];
/** An open box with its sign standing behind it. */
export function createBox(THREE, make, scene, kind) {
  const { box, tube, ring } = make, [light, dark] = COLORS[kind], { w, d, h, floor } = BOX, root = new THREE.Group(); root.name = 'Box ' + (kind + 1); scene.add(root);
  box(w - .1, floor, d - .1, 0, floor / 2, 0, dark, root);
  for (const s of [-1, 1]) { box(w, h, .12, 0, h / 2, s * (d / 2 - .06), light, root); box(.12, h, d - .2, s * (w / 2 - .06), h / 2, 0, light, root); box(w + .12, .15, .2, 0, h, s * (d / 2 - .05), 0xfff6e6, root); box(.2, .15, d - .3, s * (w / 2 - .05), h, 0, 0xfff6e6, root); }
  box(w + .02, .16, .03, 0, .2, d / 2, dark, root); const grip = ring(.2, .05, 0, .62, d / 2 + .03, 0xfff6e6, root, Math.PI); grip.rotation.z = Math.PI;
  for (const s of [-1, 1]) tube(.07, 1.9, s * .55, .95, -d / 2 - .1, 0xfff6e6, root);
  const sign = new THREE.Group(); sign.position.set(0, 2.25, -d / 2 - .1); sign.rotation.x = -.55; root.add(sign);
  box(1.84, 1.66, .12, 0, 0, 0, dark, sign); box(1.66, 1.48, .1, 0, 0, .04, 0xfffaf0, sign);
  const picture = new THREE.Group(); picture.position.set(0, 0, .1); sign.add(picture); buildSign(THREE, make, picture, kind);
  return root;
}

/** A brown and white puppy with a red collar: sits, walks and hops. */
export function createPuppy(THREE, make, scene) {
  const { ball, ring } = make, fur = 0xd99a5b, dark = 0xa9693a, white = 0xfff6e8, ink = 0x3b2a2a;
  const root = new THREE.Group(); root.name = 'Puppy'; scene.add(root);
  const part = (name, x, y, z, parent = root) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; };
  const body = part('Puppy body', 0, .72, 0); ball(.42, .42, .66, 0, 0, 0, fur, body); ball(.34, .36, .3, 0, -.06, .42, white, body);
  const head = part('Puppy head', 0, 1.3, .52); ball(.46, .43, .42, 0, .1, 0, fur, head); ball(.13, .34, .1, 0, .2, .345, white, head); ball(.25, .18, .22, 0, -.06, .36, white, head); ball(.085, .065, .06, 0, .03, .56, ink, head);
  for (const s of [-1, 1]) { ball(.065, .08, .04, s * .19, .17, .375, ink, head); ball(.022, .025, .02, s * .19 - .02, .2, .41, 0xffffff, head); ball(.07, .045, .03, s * .31, .02, .29, 0xffa3a0, head); }
  const smile = ring(.08, .018, 0, -.1, .56, ink, head, Math.PI); smile.rotation.z = Math.PI; ball(.05, .06, .02, 0, -.18, .545, 0xff7f8a, head);
  const ears = [-1, 1].map(s => { const ear = part('Puppy ear', s * .38, .36, 0, head); ball(.12, .32, .2, s * .06, -.26, .02, dark, ear); return ear; });
  const collar = ring(.33, .06, 0, .36, .34, 0xef4b45, body); collar.rotation.x = Math.PI / 2 - .5; ball(.08, .08, .06, 0, .17, .7, 0xffd24a, body);
  const tail = part('Puppy tail', 0, .16, -.58, body); ball(.09, .3, .09, 0, .26, -.05, fur, tail); ball(.08, .12, .08, 0, .5, -.06, white, tail);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, z]) => { const leg = part('Puppy leg', s * .24, .56, z * .36); ball(.14, .3, .15, 0, -.24, 0, fur, leg); ball(.15, .11, .2, 0, -.46, .05, white, leg); return leg; });
  /** walk: 0 to 1 and its phase; sit, happy and sad: 0 to 1; look: where the head turns. */
  function pose(time, { walk = 0, phase = 0, sit = 0, happy = 0, sad = 0, look = 0 } = {}) {
    body.position.y = .72 + .05 * walk * Math.abs(Math.sin(phase)) - .1 * sit + .012 * Math.sin(time * 2); body.rotation.x = -.5 * sit;
    head.position.set(0, 1.3 + .05 * walk * Math.abs(Math.sin(phase + .4)) + .12 * sit - .16 * sad, .52 - .16 * sit); head.rotation.set(.3 * sad - .12 * happy, look, .14 * sad + .1 * happy * Math.sin(time * 4));
    ears.forEach((ear, i) => { ear.rotation.z = (i ? 1 : -1) * (.16 + .35 * happy * Math.abs(Math.sin(time * 6)) + .1 * walk * Math.abs(Math.sin(phase))); });
    tail.rotation.set(-.55 - .5 * sad, 0, (.5 + .35 * happy) * (1 - .85 * sad) * Math.sin(time * 7));
    legs.forEach((leg, i) => { const back = i > 1; leg.rotation.x = .6 * walk * Math.sin(phase + (i === 0 || i === 3 ? 0 : Math.PI)) + sit * (back ? -1.1 : .12); leg.position.y = .56 - (back ? .24 * sit : 0); leg.position.z = (back ? -.36 : .36) + (back ? .02 : 0) * sit; });
  }
  pose(0); return { root, pose };
}
