// The fine ship of the story, as old paintings show the Santa María: a round hull in coloured
// bands, high castles, three masts, billowing sails with red crosses and red pennants. The AR
// model and the three ships of the voyage (Niña, Pinta, Santa María) are all built from it.
// The bow points along +x, the waterline is at about y 0, and she is about 6.4 long at size 1.
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { lambert, shapeOf, shapesOf } from './props.js';

const WOOD = 0x8a5630, DARK = 0x5a3620, PALE = 0xc8945a, CANVAS = 0xfff2d8, RED = 0xd8362a, GOLD = 0xf0c860;
/** Stations of the hull: [x, half width, keel height, deck height]. */
const HULL = [[-2.45, .5, -.05, 1.3], [-1.9, .78, -.42, 1.12], [-.9, .9, -.55, .86], [.3, .9, -.55, .82], [1.4, .72, -.48, .94], [2.1, .42, -.3, 1.14], [2.55, .06, .1, 1.34]];

/** A point of the hull's round side at station [x, half width, keel, deck], k from keel to deck. */
const point = ([x, w, low, high], k, s) => [x, low + (high - low) * k, s * w * Math.sin((.25 + .75 * k) * Math.PI / 2) ** .7];

/** The flat end of a band at a station, so that no sea shows through the stern or the bow. */
function transom(THREE, station, from, to) {
  const corners = [];
  for (let i = 0; i < 3; i++) {
    const k = from + (to - from) * i / 3, j = from + (to - from) * (i + 1) / 3;
    const a = point(station, k, -1), b = point(station, k, 1), c = point(station, j, 1), d = point(station, j, -1);
    corners.push(a, b, c, a, c, d);
  }
  return shapeOf(THREE, corners);
}

/** A band of the hull between two heights (0 the keel, 1 the deck) on both sides. */
function strake(THREE, from, to) {
  const corners = [];
  for (let i = 1; i < HULL.length; i++) for (const s of [-1, 1]) {
    const a = point(HULL[i - 1], from, s), b = point(HULL[i], from, s), c = point(HULL[i], to, s), d = point(HULL[i - 1], to, s);
    corners.push(a, b, c, a, c, d);
  }
  return shapeOf(THREE, corners);
}

/** Builds her into the group `ride`. `accent` colours the stripe along the hull. */
export function createCaravel(THREE, kit, ride, { accent = PALE, forecastle = true } = {}) {
  const { mesh } = kit, both = color => lambert(THREE, color, { side: THREE.DoubleSide }), ship = shapesOf(THREE, kit)(ride), { box, pipe, ball } = ship;
  // The round hull in coloured bands, its deck and the flat stern.
  [[0, .34, DARK], [.34, .6, WOOD], [.6, .7, accent], [.7, .9, WOOD], [.9, 1, DARK]].forEach(([from, to, tint]) => {
    mesh(strake(THREE, from, to), both(tint), 0, 0, 0, 1, 1, 1, ride).name = 'Hull';
    for (const end of [HULL[0], HULL[HULL.length - 1]]) mesh(transom(THREE, end, from, to), both(tint), 0, 0, 0, 1, 1, 1, ride).name = 'Hull';
  });
  // The bottom, between the two sides along the keel.
  const keel = []; for (let i = 1; i < HULL.length; i++) { const a = point(HULL[i - 1], 0, -1), b = point(HULL[i], 0, -1), c = point(HULL[i], 0, 1), d = point(HULL[i - 1], 0, 1); keel.push(a, b, c, a, c, d); }
  mesh(shapeOf(THREE, keel), both(DARK), 0, 0, 0, 1, 1, 1, ride).name = 'Hull';
  const deck = []; for (let i = 1; i < HULL.length; i++) { const [a, wa, , ya] = HULL[i - 1], [b, wb, , yb] = HULL[i]; deck.push([a, ya - .1, wa], [b, yb - .1, wb], [b, yb - .1, -wb], [a, ya - .1, wa], [b, yb - .1, -wb], [a, ya - .1, -wa]); }
  mesh(shapeOf(THREE, deck), both(PALE), 0, 0, 0, 1, 1, 1, ride);
  // The high castle aft with its windows, and the small one over the bow.
  box(WOOD, -1.9, 1.27, 0, 1.15, .64, 1.36); box(PALE, -1.9, 1.62, 0, 1.3, .08, 1.5); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(GOLD, -2.25 + i * .36, 1.38, s * .69, .16, .18, .03);
  for (const z of [-.3, 0, .3]) box(GOLD, -2.5, 1.02, z, .03, .2, .18);
  if (forecastle) { box(WOOD, 1.75, 1.14, 0, .66, .36, .72); box(PALE, 1.75, 1.35, 0, .78, .07, .84); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = -2.3 + i * .55, z = i > 6 ? .6 - (i - 6) * .18 : .86, y = x < -1.3 ? 1.78 : x > 1.4 ? 1.48 : 1.02; pipe(DARK, x, y, s * (x < -1.3 ? .7 : x > 1.4 ? .38 : z - .04), .025, .025, .26, 5); }
  for (let i = 0; i < 7; i++) ball(i % 2 ? RED : GOLD, -1.1 + i * .36, .66, .9, .11, .11, .05);
  for (let i = 0; i < 7; i++) ball(i % 2 ? RED : GOLD, -1.1 + i * .36, .66, -.9, .11, .11, .05);
  pipe(DARK, 2.95, 1.55, 0, .05, .08, 1.7, 7).rotation.z = -1.15; // the bowsprit
  box(DARK, -2.55, .4, 0, .12, 1, .1); // the rudder

  // Masts, yards and billowing sails with red crosses.
  const pennants = [];
  const bulge = (u, v, w, h) => .3 * Math.cos(u / w * Math.PI) * Math.cos(v / h * Math.PI * .75);
  const cloth = (parent, tint, w, h, cw, ch, cu, cv, lift) => {
    const geometry = new THREE.PlaneGeometry(cw, ch, 8, 8), at = geometry.attributes.position;
    for (let i = 0; i < at.count; i++) { const u = at.getX(i) + cu, v = at.getY(i) + cv; at.setXYZ(i, u, v, bulge(u, v, w, h) + lift); }
    geometry.computeVertexNormals();
    return mesh(geometry, both(tint), 0, 0, 0, 1, 1, 1, parent);
  };
  // Each square sail hangs in a group from its upper yard, so that it can be furled.
  const sails = [], sail = (x, y, w, h, cross) => {
    const group = addGroup(THREE, ride, 'Sails', x + .1, y + h / 2, 0, Math.PI / 2), hung = -h / 2;
    sails.push(group);
    const at = (tint, cw, ch, cu, cv, lift) => { cloth(group, tint, w, h, cw, ch, cu, cv, lift).position.y = hung; };
    at(CANVAS, w, h, 0, 0, 0);
    if (cross) for (const face of [.02, -.02]) { at(RED, w * .13, h * .62, 0, 0, face); at(RED, w * .46, h * .14, 0, h * .06, face); at(RED, w * .2, h * .07, 0, h * .31, face); at(RED, w * .2, h * .07, 0, -h * .31, face); }
    for (const yard of [h / 2, -h / 2]) box(DARK, x + .08, y + yard, 0, .08, .08, w + .2);
  };
  const flag = (x, y, length, tint, wide = .16) => {
    const group = addGroup(THREE, ride, 'Pennant', x, y, 0), steps = 4, parts = [];
    let from = group;
    for (let i = 0; i < steps; i++) { const piece = addGroup(THREE, from, 'Pennant part', i ? -length / steps : 0, 0, 0), k = 1 - i / steps, j = 1 - (i + 1) / steps, l = length / steps;
      mesh(shapeOf(THREE, [[0, wide * k, 0], [0, -wide * k, 0], [-l, -wide * j, 0], [0, wide * k, 0], [-l, -wide * j, 0], [-l, wide * j, 0]]), both(tint), 0, 0, 0, 1, 1, 1, piece); parts.push(piece); from = piece; }
    pennants.push(parts);
  };
  const mast = (x, height) => { pipe(DARK, x, .7 + height / 2, 0, .06, .1, height, 8); ball(GOLD, x, .72 + height, 0, .09); };
  mast(.05, 4.5); mast(1.55, 3.4); mast(-1.6, 3.2);
  sail(.05, 2.45, 2.3, 1.8, true); sail(.05, 4.1, 1.45, 1.05, true); sail(1.55, 2.3, 1.55, 1.4, true); sail(1.55, 3.55, .9, .75, false); sail(2.95, 1.45, .95, .6, false);
  pipe(WOOD, .05, 4.72, 0, .3, .22, .2, 10); // the lookout
  // The three-cornered sail aft, on its long slanting yard.
  const lateen = [[-.55, 3.75, 0], [-2.7, 2.2, 0], [-1.4, 1.85, .34]];
  mesh(shapeOf(THREE, lateen), both(CANVAS), 0, 0, 0, 1, 1, 1, ride).name = 'Lateen sail';
  pipe(DARK, -1.62, 2.98, 0, .04, .04, 2.75, 6).rotation.z = -.945;
  flag(.02, 5.3, 1.1, RED, .24); flag(1.52, 4.22, .9, RED); flag(-1.63, 4.0, .8, RED);
  shapesOf(THREE, kit)(ride).box(GOLD, -2.45, 2.28, 0, .03, 1.1, .03); flag(-2.45, 2.75, .55, 0xfff2d8, .2);
  // Ropes from the masts to the rails.
  const ropes = [[[.05, 5, 0], [-.9, .9, .9]], [[.05, 5, 0], [-.9, .9, -.9]], [[1.55, 3.9, 0], [2.5, 1.35, 0]], [[1.55, 3.9, 0], [1, .95, .8]], [[1.55, 3.9, 0], [1, .95, -.8]], [[.05, 5.1, 0], [1.55, 4, 0]], [[.05, 5.1, 0], [-1.6, 3.9, 0]]]
    .flatMap(([a, b]) => [[a[0] - .012, a[1], a[2]], [b[0] - .012, b[1], b[2]], [b[0] + .012, b[1], b[2]], [a[0] - .012, a[1], a[2]], [b[0] + .012, b[1], b[2]], [a[0] + .012, a[1], a[2]]]);
  mesh(shapeOf(THREE, ropes), both(0x4a3324), 0, 0, 0, 1, 1, 1, ride);

  // One mesh for the many colours of a part keeps three ships light enough for a phone.
  mergeColoredParts(THREE, ride);
  return {
    sails,
    /** The pennants flutter; `strength` 0…1 makes them flap harder. */
    flutter(time, strength = 0) { pennants.forEach((parts, n) => parts.forEach((piece, i) => { piece.rotation.y = (.16 + .1 * strength) * Math.sin(time * 6 - i * 1.3 + n); })); },
  };
}
