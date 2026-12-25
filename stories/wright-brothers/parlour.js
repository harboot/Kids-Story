import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The Wright family's parlour in Cedar Rapids, Iowa, on an evening in 1878: a doll's house
// open at the front (z = PARLOUR.front), with an open window on the night and a door to the hall.
export const PARLOUR = Object.freeze({
  half: 5.6, back: -4.2, front: 4.6, height: 5,
  window: Object.freeze({ x: -1.7, y: 2.95, width: 2.2, tall: 1.9 }), door: Object.freeze({ x: 2.9, width: 1.5, tall: 3 }),
  hearth: Object.freeze([-5, -.9]), organ: Object.freeze([5, .4]), clock: Object.freeze([1.25, -3.85]), books: Object.freeze([-4.3, -3.8]),
  globe: Object.freeze([4.6, -3.2]), lamp: Object.freeze([4.6, -1.6]), table: Object.freeze([0, .9]), horse: Object.freeze([4, 3]), cat: Object.freeze([-3.7, 2.1]), train: Object.freeze([-.3, 2.75]),
});
const P = PARLOUR;
/** Height of the little round table that the toy stands on, and of the window sill. */
export const TABLE_TOP = .82, SILL = P.window.y - P.window.tall / 2 + .02;

/** What the camera must clear at (x, z): walls and furniture. */
export function parlourGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < P.front + .4 && (Math.abs(x) > P.half - .4 || z < P.back + .4)) return 9;
  if (near(P.hearth, 1.5)) return 3.4;
  if (near(P.organ, 1.3)) return 3;
  if (near(P.clock, .7)) return 3.8;
  if (near(P.books, 1.2)) return 3.8;
  if (near(P.lamp, .7)) return 2;
  if (near(P.globe, .7)) return 1.8;
  if (near(P.horse, 1)) return 1.4;
  return near(P.table, .7) ? 1.5 : 0;
}

/** The night outside: a dome of sky with stars, a moon, a street of houses, trees and a fence. */
export function createEvening(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0x6a5a94), high = new THREE.Color(0x141a40), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky'; dome.renderOrder = -2; scene.add(dome);
  const glow = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(1, 0), glow(0xfff6cc), 90);
  const twinkle = time => { for (let i = 0; i < 90; i++) { const a = hash2(i, 1) * TAU, h = .08 + .7 * hash2(i, 2), r = 82; stars.put(i, [Math.sin(a) * r * Math.cos(h), r * Math.sin(h), Math.cos(a) * r * Math.cos(h)], (.2 + .26 * hash2(i, 3)) * (1 + .25 * Math.sin(time * 1.6 + i))); } };
  twinkle(0);
  mesh(new THREE.CircleGeometry(.6, 24), glow(0xfff2c4), -2.4, 4.1, P.back - 8);

  scene.add(createPatternGround(THREE, { size: 46, segments: 92, jitter: .3, name: 'Parlour floor',
    tint(x, z, h) {
      if (Math.abs(x) < P.half + .3 && z > P.back - 2.4 && z < P.front) return pickTone([0xa8713f, 0x9a6436, 0xb57d49, 0x8d5a30], hash2(Math.floor(x / .5), Math.floor((z + 9) / 2.6)) * .85 + h * .15);
      if (Math.abs(x) < 1.2 && z >= P.front) return pickTone([0x9a92a0, 0x8c8494, 0xa8a0ac], hash2(Math.floor(x / .6), Math.floor(z / .7)));
      return pickTone([0x3f6a56, 0x487560, 0x37604e, 0x528068], h);
    } }));
  // Neighbours' houses with lit windows, trees, a picket fence and a street lamp.
  const roof = matte(0x4a3a50), wood = matte(0x5a4034), white = matte(0xd8d4e4), pane = glow(0xffd884);
  for (const [x, z, w, h, tint] of [[-5, -13, 4, 3, 0x8a7a9a], [.5, -14, 3.6, 3.8, 0x9a8494], [6, -13, 4.2, 3, 0x7a7e9a], [-14, -5, 3.6, 3.2, 0x927a8a], [14.5, -4, 3.8, 3.4, 0x80809c]]) {
    mesh(box, matte(tint), x, h / 2, z, w, h, 3); const top = mesh(new THREE.CylinderGeometry(.02, 1, 1, 4).rotateY(Math.PI / 4), roof, x, h + .75, z, w * .8, 1.5, 2.6); top.name = 'Neighbour roof';
    mesh(box, wood, x + w * .3, h + 1.2, z, .4, 1.4, .4);
    for (const s of [-1, 1]) for (const y of h > 3.1 ? [.32, .74] : [.5]) mesh(box, pane, x + s * w * .24, h * y, z + 1.52, .55, .75, .04);
  }
  for (const [x, z, h] of [[-9, -8, 4.6], [-10.5, 1, 4], [-8.4, 6.5, 3], [9.4, -8, 4.4], [10.6, 1.6, 4.2], [8.6, 7, 3], [-2.6, -9.6, 3.4], [3.6, -10.4, 4]]) {
    mesh(new THREE.CylinderGeometry(.14, .22, h * .5, 7), wood, x, h * .25, z);
    for (const [dx, dy, dz, r] of [[0, .72, 0, .3], [-.2, .56, .1, .23], [.21, .58, -.06, .24], [.04, .88, .04, .2]]) mesh(round, matte(dx > 0 ? 0x3f7a5c : 0x356b52), x + dx * h, dy * h, z + dz * h, r * h, r * h * .85, r * h);
  }
  for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const x = s * (1.8 + i * .75); mesh(box, white, x, .5, 9.2, .16, 1, .06); mesh(new THREE.ConeGeometry(.11, .16, 4), white, x, 1.08, 9.2); } for (const y of [.35, .75]) mesh(box, white, s * 5.9, y, 9.24, 8.6, .09, .05); }
  mesh(new THREE.CylinderGeometry(.06, .1, 3.4, 8), matte(0x2c2a3a), 6.9, 1.7, 7.6); mesh(box, glow(0xffdf90), 6.9, 3.6, 7.6, .34, .45, .34); mesh(new THREE.ConeGeometry(.34, .3, 4), matte(0x2c2a3a), 6.9, 3.98, 7.6);
  // Fireflies over the garden.
  const flies = createInstances(THREE, scene, 'Fireflies', new THREE.OctahedronGeometry(1, 0), glow(0xf6ff9a), 26);
  let time = 0;
  const drift = () => { for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; flies.put(i, [s * (6.6 + 4 * hash2(i, 11)) + .5 * Math.sin(time * .5 + i), .6 + 1.8 * hash2(i, 12) + .25 * Math.sin(time * .8 + i * 2), -7 + 14 * hash2(i, 13) + .5 * Math.cos(time * .4 + i)], .05 * Math.max(.05, Math.sin(time * 1.5 + i * 1.7))); } };
  drift();
  return { update(dt) { time += dt; drift(); twinkle(time); }, reset() { time = 0; drift(); twinkle(0); } };
}

export function createParlour(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const walnut = matte(0x6a4028), oak = matte(0x96612f), cream = matte(0xfaf0dc), white = matte(0xf6f0e4), iron = matte(0x35333e), black = matte(0x2a2228), red = matte(0xb8443c), blue = matte(0x4a76a8), green = matte(0x3f7a4e), mustard = matte(0xe0a83c);
  const brass = lambert(THREE, 0xe6b440, { emissive: 0x2a1a00 }), drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  shell(THREE, scene, kit);
  furnish(THREE, scene, kit);

  // The fireplace on the left wall: tiles, a draped mantel, vases and a mirror.
  const fireLight = new THREE.PointLight(0xff9a48, 13, 10, 1.6); fireLight.name = 'Firelight'; fireLight.position.set(P.hearth[0] + 1.3, 1.1, P.hearth[1]); scene.add(fireLight);
  prop('fire', 'Fireplace', P.hearth, Math.PI / 2, { y: 1.2, radius: 1.25 }, 'fire', object => {
    for (const s of [-1, 1]) { mesh(box, white, s * 1.15, 1.05, 0, .42, 2.1, .7, object); for (let i = 0; i < 5; i++) mesh(box, i % 2 ? blue : cream, s * .83, .25 + i * .36, .26, .22, .33, .12, object); }
    for (let i = 0; i < 5; i++) mesh(box, i % 2 ? cream : blue, -.72 + i * .36, 1.86, .26, .34, .2, .12, object);
    mesh(box, white, 0, 2.05, .02, 2.75, .3, .8, object); mesh(box, walnut, 0, 2.27, .06, 3, .12, .95, object); mesh(box, black, 0, .95, -.22, 1.5, 1.9, .1, object); mesh(box, matte(0x8a4a3a), 0, .05, .6, 2.8, .1, 1, object);
    for (let i = 0; i < 9; i++) { const x = -1.32 + i * .33; mesh(box, red, x, 2.16, .55, .32, .13, .03, object); mesh(round, mustard, x, 2.06, .55, .05, .06, .04, object); }
    mesh(box, brass, 0, 3.4, -.38, 1.7, 1.3, .08, object); mesh(box, matte(0xb8ccd8), 0, 3.4, -.33, 1.46, 1.08, .06, object);
    for (const [x, tint] of [[-1.2, 0x4a76a8], [1.2, 0x4a76a8]]) { mesh(round, matte(tint), x, 2.52, 0, .15, .19, .15, object); mesh(drum(.07, .1, .16), matte(tint), x, 2.74, 0, 1, 1, 1, object); for (let i = 0; i < 6; i++) mesh(round, i % 2 ? red : mustard, x + .12 * Math.cos(i), 2.94 + .05 * (i % 3), .12 * Math.sin(i), .07, .07, .07, object); }
    for (const x of [-.72, .72]) { mesh(drum(.03, .09, .3), brass, x, 2.48, .05, 1, 1, 1, object); mesh(drum(.035, .035, .26), cream, x, 2.75, .05, 1, 1, 1, object); }
    mesh(round, black, -.18, 2.42, .05, .11, .11, .16, object); mesh(round, black, -.18, 2.58, .16, .09, .09, .09, object); // a china dog
    for (const [x, z, r] of [[-.22, .1, .3], [.25, .14, -.3], [0, -.02, 1.5]]) mesh(drum(.09, .09, .85, 7).rotateZ(Math.PI / 2), oak, x, .22, z, 1, 1, 1, object).rotation.y = r;
    for (const x of [-.45, .45]) { mesh(drum(.03, .04, .45, 6), brass, x, .24, .4, 1, 1, 1, object); mesh(round, brass, x, .5, .4, .065, .065, .065, object); }
    const flame = addGroup(THREE, object, 'Fire flame', 0, .28, .08), hot = lambert(THREE, 0xff9a34, { emissive: 0xc04a00 }), core = lambert(THREE, 0xffe07a, { emissive: 0xd89a20 });
    for (const [x, z, h] of [[0, 0, .75], [-.28, .05, .5], [.28, .02, .55], [.1, .18, .4]]) mesh(new THREE.ConeGeometry(.17, h, 6), hot, x, h / 2, z, 1, 1, 1, flame); mesh(new THREE.ConeGeometry(.12, .42, 6), core, 0, .22, .2, 1, 1, 1, flame);
    return (amount, time) => { flame.scale.set(1 + .06 * Math.sin(time * 4.6) + .2 * amount, 1 + .13 * Math.sin(time * 5.7) + .5 * amount, 1); fireLight.intensity = 13 + 2 * Math.sin(time * 3.1) + 8 * amount; };
  });

  // An oil lamp with a painted globe on a side table.
  const lampLight = new THREE.PointLight(0xffd08a, 15, 12, 1.5); lampLight.name = 'Lamplight'; lampLight.position.set(P.lamp[0] - .7, 2.3, P.lamp[1] + .5); scene.add(lampLight);
  prop('lamp', 'Oil lamp', P.lamp, -.4, { y: 1.6, radius: .75 }, 'lamp', object => {
    mesh(drum(.62, .62, .08, 20), walnut, 0, 1, 0, 1, 1, 1, object); mesh(drum(.6, .66, .34, 20), white, 0, .88, 0, 1, 1, 1, object); mesh(drum(.07, .1, .8, 8), walnut, 0, .5, 0, 1, 1, 1, object);
    for (let i = 0; i < 3; i++) mesh(round, walnut, .3 * Math.sin(i * 2.1), .1, .3 * Math.cos(i * 2.1), .16, .08, .16, object);
    mesh(drum(.14, .2, .1), brass, 0, 1.09, 0, 1, 1, 1, object); mesh(round, matte(0x9a3a4a), 0, 1.27, 0, .2, .17, .2, object); mesh(drum(.09, .12, .1), brass, 0, 1.45, 0, 1, 1, 1, object); mesh(drum(.06, .08, .4), new THREE.MeshLambertMaterial({ color: 0xeaf4ff, transparent: true, opacity: .45, depthWrite: false }), 0, 2.05, 0, 1, 1, 1, object);
    const shade = lambert(THREE, 0xffe6b0, { emissive: 0xb07a30 }), bulb = addGroup(THREE, object, 'Lamp globe', 0, 1.74, 0); mesh(round, shade, 0, 0, 0, .28, .27, .28, bulb); for (let i = 0; i < 6; i++) mesh(round, red, .27 * Math.sin(i * 1.05), .02, .27 * Math.cos(i * 1.05), .05, .05, .05, bulb);
    return (amount, time) => { bulb.scale.setScalar(1 + .1 * amount + .01 * Math.sin(time * 5)); lampLight.intensity = 15 + .8 * Math.sin(time * 4.3) + 11 * amount; };
  });

  // The tall clock, with its pendulum behind a little door.
  prop('clock', 'Tall clock', P.clock, 0, { y: 1.9, radius: 1.05 }, 'clock', object => {
    mesh(box, walnut, 0, .3, 0, .95, .6, .55, object); mesh(box, walnut, 0, 1.55, -.12, .68, 2, .25, object); for (const s of [-1, 1]) mesh(box, walnut, s * .33, 1.55, .08, .08, 2, .3, object); mesh(box, walnut, 0, 3, 0, .9, .95, .52, object);
    mesh(box, black, 0, 1.55, .02, .56, 1.9, .03, object); for (const s of [-1, 1]) { const arch = mesh(box, walnut, s * .2, 3.56, 0, .5, .12, .5, object); arch.rotation.z = -s * .45; mesh(round, brass, s * .4, 3.55, .1, .07, .1, .07, object); } mesh(round, brass, 0, 3.74, .1, .08, .13, .08, object);
    mesh(drum(.34, .34, .05, 24).rotateX(Math.PI / 2), cream, 0, 3, .27, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.34, .03, 6, 24), brass, 0, 3, .29, 1, 1, 1, object); for (let i = 0; i < 12; i++) mesh(box, black, .27 * Math.sin(i * TAU / 12), 3 + .27 * Math.cos(i * TAU / 12), .3, .025, .025, .02, object);
    const hands = [[.17, .035, 'Hour hand'], [.25, .025, 'Minute hand']].map(([l, w, name]) => { const hand = addGroup(THREE, object, name, 0, 3, .32); mesh(box, black, 0, l / 2, 0, w, l, .015, hand); return hand; });
    const swing = addGroup(THREE, object, 'Pendulum', 0, 2.4, .1); mesh(box, brass, 0, -.6, 0, .03, 1.2, .02, swing); mesh(drum(.17, .17, .04, 18).rotateX(Math.PI / 2), brass, 0, -1.25, 0, 1, 1, 1, swing);
    return (amount, time) => { swing.rotation.z = (.11 + .07 * amount) * Math.sin(time * 3.1); hands[0].rotation.z = -TAU * 7.5 / 12 - .3 * amount; hands[1].rotation.z = -Math.PI - 1.6 * amount; };
  });

  // The parlour organ on the right wall, played by an unseen hand when tapped.
  prop('organ', 'Parlour organ', P.organ, -Math.PI / 2, { y: 1.5, radius: 1.3 }, 'organ', object => {
    mesh(box, walnut, 0, .75, -.05, 2.1, 1.5, .7, object); mesh(box, oak, 0, 2.2, -.2, 2.1, 1.4, .3, object); mesh(box, walnut, 0, 2.95, -.18, 2.3, .14, .42, object); mesh(box, walnut, 0, 1.16, .45, 2.05, .1, .5, object);
    for (const s of [-1, 1]) { mesh(drum(.05, .07, 1.1, 8), walnut, s * .95, .58, .6, 1, 1, 1, object); mesh(round, brass, s * 1, 3.1, -.18, .1, .12, .1, object); mesh(box, walnut, s * .3, .16, .5, .42, .06, .4, object).rotation.x = .35; mesh(drum(.04, .1, .14), brass, s * .85, 1.7, .05, 1, 1, 1, object); mesh(drum(.035, .035, .24), cream, s * .85, 1.88, .05, 1, 1, 1, object); }
    for (let i = 0; i < 9; i++) mesh(drum(.06, .06, .7 + .22 * Math.sin(i / 8 * Math.PI), 8), brass, -.68 + i * .17, 2.3, .02, 1, 1, 1, object);
    for (let i = 0; i < 8; i++) mesh(drum(.045, .045, .06, 8).rotateX(Math.PI / 2), i % 2 ? cream : red, -.7 + i * .2, 1.5, .33, 1, 1, 1, object); mesh(box, walnut, 0, 1.48, .27, 1.9, .2, .1, object);
    const keys = Array.from({ length: 14 }, (_, i) => { const key = mesh(box, cream, -.88 + i * .1354, 1.24, .48, .122, .05, .38, object); key.name = 'Organ key'; return key; }); for (let i = 0; i < 13; i++) if (![2, 6, 9].includes(i)) mesh(box, black, -.812 + i * .1354, 1.285, .4, .07, .05, .22, object);
    const sheet = mesh(box, white, 0, 1.86, .1, .62, .5, .02, object); sheet.rotation.x = -.18; sheet.name = 'Sheet music'; for (let i = 0; i < 4; i++) mesh(box, iron, 0, 1.72 + i * .09, .135 - i * .016, .5, .012, .012, object);
    mesh(drum(.36, .36, .12, 18), red, 0, .78, 1.35, 1, 1, 1, object); mesh(drum(.06, .09, .7, 8), walnut, 0, .38, 1.35, 1, 1, 1, object); mesh(drum(.26, .3, .06, 14), walnut, 0, .04, 1.35, 1, 1, 1, object);
    return (amount, time, phase) => { keys.forEach((key, i) => { key.position.y = 1.24 - .035 * amount * Math.max(0, Math.sin(phase * 1.2 - i * .9)); }); };
  });

  // Bookshelves (the family owned a great many books): one opens and floats out.
  prop('books', 'Bookcase', P.books, 0, { y: 1.9, radius: 1.3 }, 'page', object => {
    mesh(box, walnut, 0, 1.75, -.22, 2.1, 3.5, .08, object); for (const s of [-1, 1]) mesh(box, walnut, s * 1.02, 1.75, 0, .1, 3.5, .5, object); mesh(box, walnut, 0, 3.52, .02, 2.3, .14, .6, object); mesh(box, walnut, 0, .16, 0, 2.05, .32, .5, object);
    const covers = [red, blue, green, mustard, matte(0x7a4a7a), matte(0x8a5a3a)];
    for (let row = 0; row < 4; row++) { const y = .34 + row * .79; mesh(box, walnut, 0, y, 0, 2, .06, .48, object); for (let i = 0, x = -.94; x < .9; i++) { const w = .09 + .07 * hash2(i, row + 20), h = .45 + .2 * hash2(i, row + 30); if (!(row === 2 && i > 5 && i < 9)) { mesh(box, covers[Math.floor(hash2(i, row + 40) * 6)], x + w / 2, y + .03 + h / 2, .02, w * .92, h, .34, object); if (i % 3 === 0) mesh(box, brass, x + w / 2, y + h * .75, .195, w * .93, .03, .01, object); } x += w; } }
    const book = addGroup(THREE, object, 'Open book', 0, 2.2, .12), halves = [-1, 1].map(s => { const half = addGroup(THREE, book, 'Book half'); mesh(box, red, s * .16, 0, 0, .32, .44, .03, half); mesh(box, cream, s * .15, 0, .03, .28, .39, .035, half); for (let i = 0; i < 4; i++) mesh(box, iron, s * .15, .1 - i * .07, .05, .2, .012, .004, half); return { half, s }; });
    return (amount, time, phase) => { book.position.set(0, 2.2 + .06 * amount * Math.sin(phase * .5), .12 + .7 * amount); for (const { half, s } of halves) half.rotation.y = -s * (1.35 - 1.1 * amount + .12 * amount * Math.sin(phase * .6)); };
  });

  // A globe on a stand by the door.
  prop('globe', 'Globe', P.globe, -.5, { y: 1.05, radius: .7 }, 'globe', object => {
    for (let i = 0; i < 3; i++) { const leg = mesh(drum(.035, .05, .8, 7), walnut, .22 * Math.sin(i * 2.1), .38, .22 * Math.cos(i * 2.1), 1, 1, 1, object); leg.rotation.set(.3 * Math.cos(i * 2.1), 0, -.3 * Math.sin(i * 2.1)); }
    mesh(new THREE.TorusGeometry(.5, .035, 6, 26).rotateX(Math.PI / 2), walnut, 0, 1.12, 0, 1, 1, 1, object); mesh(drum(.06, .1, .14), brass, 0, .74, 0, 1, 1, 1, object);
    const ball = addGroup(THREE, object, 'Globe ball', 0, 1.18, 0); mesh(new THREE.IcosahedronGeometry(.42, 2), blue, 0, 0, 0, 1, 1, 1, ball); for (let i = 0; i < 11; i++) { const a = hash2(i, 61) * TAU, h = -.9 + 1.8 * hash2(i, 62), r = Math.sqrt(1 - h * h * .8); mesh(round, i % 2 ? green : mustard, .36 * r * Math.sin(a), .36 * h, .36 * r * Math.cos(a), .16, .12, .16, ball); }
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (.15 + 4.5 * amount); ball.rotation.y = turn; };
  });

  // Orville's rocking horse and a wooden train.
  prop('horse', 'Rocking horse', P.horse, -.7, { y: .85, radius: .85 }, 'horse', object => {
    const rock = addGroup(THREE, object, 'Horse on rockers'), coat = matte(0xd8b48a), mane = matte(0x5a3422);
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(1.5, .05, 6, 18, 1.15).rotateZ(-Math.PI / 2 - .575).rotateY(Math.PI / 2), red, s * .26, 1.55, 0, 1, 1, 1, rock);
    for (const s of [-1, 1]) for (const z of [-.38, .38]) mesh(drum(.055, .045, .55, 7), coat, s * .2, .4, z, 1, 1, 1, rock).rotation.x = -z * .7;
    mesh(round, coat, 0, .82, 0, .25, .26, .5, rock); mesh(round, coat, 0, 1.1, .42, .14, .3, .17, rock).rotation.x = .5; mesh(round, coat, 0, 1.36, .66, .13, .14, .24, rock); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.045, .14, 6), coat, s * .08, 1.52, .54, 1, 1, 1, rock); mesh(round, black, s * .115, 1.4, .68, .025, .032, .032, rock); }
    for (let i = 0; i < 5; i++) mesh(round, mane, 0, 1.46 - i * .12, .46 - i * .06, .06, .1, .1, rock); for (let i = 0; i < 4; i++) mesh(round, mane, 0, .85 - i * .1, -.5 - i * .05, .07, .1, .08, rock);
    mesh(box, blue, 0, 1.07, -.02, .36, .06, .36, rock); mesh(new THREE.TorusGeometry(.13, .02, 5, 14), red, 0, 1.36, .74, 1, 1.05, 1, rock);
    return (amount, time) => { rock.rotation.x = .02 * Math.sin(time * 1.4) + .2 * amount * Math.sin(time * 4.4); };
  });
  prop('train', 'Wooden train', P.train, .2, { y: .3, radius: .7 }, 'train', object => {
    const train = addGroup(THREE, object, 'Train'), wheels = [], wheel = (x, z, r) => { const one = addGroup(THREE, train, 'Train wheel', x, r, z); mesh(drum(r, r, .06, 12).rotateX(Math.PI / 2), black, 0, 0, 0, 1, 1, 1, one); mesh(box, mustard, 0, 0, 0, r * 1.5, .03, .07, one); wheels.push(one); };
    mesh(box, red, -.42, .22, 0, .62, .1, .28, train); mesh(drum(.13, .13, .4, 12).rotateZ(Math.PI / 2), green, -.5, .38, 0, 1, 1, 1, train); mesh(box, red, -.2, .45, 0, .2, .36, .28, train); mesh(box, black, -.2, .65, 0, .26, .05, .34, train); mesh(drum(.07, .045, .2, 10), black, -.62, .57, 0, 1, 1, 1, train);
    for (const [x, tint] of [[.26, blue], [.84, mustard]]) { mesh(box, tint, x, .25, 0, .46, .16, .28, train); mesh(box, iron, x - .29, .2, 0, .14, .03, .03, train); for (let i = 0; i < 3; i++) mesh(box, [red, cream, green][i], x - .13 + i * .13, .39, .02 * (i - 1), .11, .11, .11, train); }
    for (const x of [-.62, -.26, .12, .4, .7, .98]) for (const s of [-1, 1]) wheel(x, s * .17, .1);
    return (amount, time, phase) => { train.position.x = .15 * amount * Math.sin(phase * .5); for (const one of wheels) one.rotation.z = -train.position.x / .1; };
  });

  const cat = createCat(THREE, scene, kit, { x: P.cat[0], z: P.cat[1], yaw: .9, sound });
  return {
    targets: [...props.targets, cat],
    update(dt) { props.update(dt); cat.update(dt); },
    reset() { props.reset(); cat.reset(); },
  };
}

/** Walls with striped, flowered paper, panels, the window, the door to the hall, ceiling and roof. */
function shell(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, W = P.window, D = P.door, H = P.half, depth = P.front - P.back, mid = (P.front + P.back) / 2, T = P.height;
  const paper = matte(0xcfd9b8), stripe = matte(0xc0cca6), panel = matte(0x8a5a38), rail = matte(0x5e3a24), white = matte(0xf6f0e4), board = matte(0xe8e0d0), slate = matte(0x5a4a62);
  const wx0 = W.x - W.width / 2, wx1 = W.x + W.width / 2, wy0 = W.y - W.tall / 2, wy1 = W.y + W.tall / 2, dx0 = D.x - D.width / 2, dx1 = D.x + D.width / 2;
  const wall = (x0, x1, y0, y1) => mesh(box, paper, (x0 + x1) / 2, (y0 + y1) / 2, P.back - .15, x1 - x0, y1 - y0, .3);
  wall(-H, wx0, 0, T); wall(wx0, wx1, 0, wy0); wall(wx0, wx1, wy1, T); wall(wx1, dx0, 0, T); wall(dx0, dx1, D.tall, T); wall(dx1, H, 0, T);
  for (const s of [-1, 1]) { mesh(box, paper, s * (H + .15), T / 2, mid, .3, T, depth); mesh(box, board, s * (H + .34), T / 2, mid, .08, T, depth); for (let i = 0; i < 16; i++) mesh(box, white, s * (H + .39), .2 + i * .31, mid, .04, .03, depth); }
  // Paper stripes above the rail, with a small flower between them.
  const free = (x, y) => !(x > wx0 - .3 && x < wx1 + .3 && y > wy0 - .3 && y < wy1 + .35) && !(x > dx0 - .3 && x < dx1 + .3 && y < D.tall + .35);
  for (let i = 0; i < 18; i++) { const x = -H + .35 + i * .64; for (const [y0, y1] of [[1.2, wy0 - .1], [wy0 - .1, D.tall + .3], [D.tall + .3, wy1 + .3], [wy1 + .3, T]]) if (free(x, (y0 + y1) / 2)) mesh(box, stripe, x, (y0 + y1) / 2, P.back + .005, .3, y1 - y0, .02); }
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) mesh(box, stripe, s * (H - .005), (T + 1.2) / 2, P.back + .4 + i * .64, .02, T - 1.2, .3);
  const spots = [];
  for (let row = 0; row < 7; row++) for (let i = 0; i < 17; i++) { const x = -H + .67 + i * .64, y = 1.5 + row * .5 + (i % 2) * .25; if (y < T - .2 && free(x, y)) spots.push([x, y, P.back + .02, 0]); }
  for (const s of [-1, 1]) for (let row = 0; row < 7; row++) for (let i = 0; i < 13; i++) { const y = 1.5 + row * .5 + (i % 2) * .25; if (y < T - .2) spots.push([s * (H - .02), y, P.back + .72 + i * .64, Math.PI / 2]); }
  const petals = createInstances(THREE, scene, 'Paper flowers', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xc8706a), spots.length), leaves = createInstances(THREE, scene, 'Paper leaves', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0x6a8a5a), spots.length);
  spots.forEach(([x, y, z, yaw], i) => { petals.put(i, [x, y, z], [.07, .07, .012], [0, yaw, 0]); leaves.put(i, [x, y - .1, z], [.09, .03, .01], [0, yaw, 0]); });
  // Wooden panels, chair rail, skirting and a cornice.
  for (const [x0, x1] of [[-H, dx0 - .12], [dx1 + .12, H]]) { const w = x1 - x0, x = (x0 + x1) / 2; mesh(box, panel, x, .6, P.back + .03, w, 1.2, .06); mesh(box, rail, x, 1.2, P.back + .07, w, .1, .14); mesh(box, rail, x, .1, P.back + .07, w, .2, .12); }
  for (let i = 0; i < 11; i++) { const x = -H + .5 + i * .72; if (x < dx0 - .5) mesh(box, rail, x, .65, P.back + .065, .04, .85, .03); }
  for (const s of [-1, 1]) { mesh(box, panel, s * (H - .03), .6, mid, .06, 1.2, depth); mesh(box, rail, s * (H - .07), 1.2, mid, .14, .1, depth); mesh(box, rail, s * (H - .07), .1, mid, .12, .2, depth); for (let i = 0; i < 12; i++) mesh(box, rail, s * (H - .065), .65, P.back + .5 + i * .72, .03, .85, .04); mesh(box, white, s * (H - .08), T - .1, mid, .18, .2, depth); }
  mesh(box, white, 0, T - .1, P.back + .08, H * 2, .2, .18);

  // The window: open below, crossbars above, a sill, lace and long curtains.
  mesh(box, white, W.x, wy0 - .06, P.back + .12, W.width + .5, .12, .6); mesh(box, white, W.x, wy1 + .08, P.back + .05, W.width + .4, .2, .2); for (const s of [-1, 1]) mesh(box, white, W.x + s * (W.width / 2 + .08), W.y, P.back + .05, .18, W.tall + .1, .2);
  mesh(box, white, W.x, W.y + .12, P.back - .12, W.width, .09, .08); mesh(box, white, W.x, W.y + .55, P.back - .12, .06, .85, .06);
  for (let i = 0; i < 9; i++) mesh(round, white, W.x - 1 + i * .25, wy1 - .06, P.back + .16, .15, .16, .03);
  mesh(new THREE.CylinderGeometry(.045, .045, W.width + 1.2, 8).rotateZ(Math.PI / 2), rail, W.x, wy1 + .36, P.back + .28);
  for (const s of [-1, 1]) { const curtain = matte(0x9a3a4a), x = W.x + s * (W.width / 2 + .3); mesh(round, rail, W.x + s * (W.width / 2 + .62), wy1 + .36, P.back + .28, .09, .09, .09); for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.09, .12, 2.9, 7), i % 2 ? curtain : matte(0xac4656), x - s * i * .12 + s * .15, wy1 - 1.1, P.back + .28, 1, 1, .7); mesh(box, matte(0xe0a83c), x, W.y - .5, P.back + .33, .52, .07, .2); }

  // The door stands open on a small lit hall with a coat and an umbrella stand.
  for (const s of [-1, 1]) mesh(box, white, D.x + s * (D.width / 2 + .08), D.tall / 2, P.back + .05, .2, D.tall, .2); mesh(box, white, D.x, D.tall + .1, P.back + .05, D.width + .5, .24, .22);
  const leaf = addGroup(THREE, scene, 'Open door', dx1, 0, P.back - .3, -1.35); mesh(box, panel, -.72, 1.48, 0, 1.44, 2.95, .1, leaf); for (const y of [.75, 2.1]) for (const x of [-1.05, -.4]) mesh(box, rail, x, y, .06, .46, 1, .03, leaf); mesh(round, matte(0xe6b440), -1.3, 1.4, .1, .07, .07, .07, leaf);
  mesh(box, matte(0xd8c090), D.x, T / 2, P.back - 2.4, 4, T, .15); for (const s of [-1, 1]) mesh(box, matte(0xc8ae80), D.x + s * 1.95, T / 2, P.back - 1.35, .15, T, 2.1);
  mesh(box, rail, D.x - .5, 2.3, P.back - 2.28, 1.3, .1, .08); mesh(round, matte(0x3f5a78), D.x - .8, 1.75, P.back - 2.15, .25, .55, .14); mesh(round, matte(0x8a4a3a), D.x - .2, 1.8, P.back - 2.15, .22, .5, .14);
  // Ceiling, beams' plaster rose and the shingled roof with its gable over the open front.
  mesh(box, white, 0, T + .1, mid, H * 2 + .6, .2, depth + .3); mesh(new THREE.CylinderGeometry(.75, .75, .05, 20), board, 0, T - .02, .3); mesh(new THREE.TorusGeometry(.55, .04, 6, 22).rotateX(Math.PI / 2), white, 0, T - .05, .3);
  for (const s of [-1, 1]) { mesh(box, white, s * (H + .2), T / 2, P.front + .05, .42, T + .1, .3); mesh(box, slate, s * 3.2, T + 2.05, mid + .1, 7.4, .24, depth + .9).rotation.z = -s * .5; for (let i = 0; i < 8; i++) mesh(box, matte(i % 2 ? 0x6a5872 : 0x4e4058), s * (.55 + i * .82), T + 3.63 - i * .447, P.front + .52, .8, .16, .1).rotation.z = -s * .5; }
  mesh(box, white, 0, T + .22, P.front + .05, H * 2 + 1, .34, .32);
  const gable = new THREE.Shape(); gable.moveTo(-5.9, 0); gable.lineTo(5.9, 0); gable.lineTo(0, 3.1); gable.closePath();
  mesh(new THREE.ShapeGeometry(gable), lambert(THREE, 0xe8e0d0, { side: THREE.DoubleSide }), 0, T + .35, P.front, 1, 1, 1); mesh(new THREE.CircleGeometry(.6, 20), new THREE.MeshBasicMaterial({ color: 0xffdc90 }), 0, T + 1.5, P.front + .04); mesh(new THREE.TorusGeometry(.62, .07, 6, 22), white, 0, T + 1.5, P.front + .06); for (const w of [0, 1]) mesh(box, white, 0, T + 1.5, P.front + .07, w ? 1.2 : .06, w ? .06 : 1.2, .04);
  mesh(box, matte(0x9a5244), -3.4, T + 3, -1, .9, 2.4, .9); mesh(box, slate, -3.4, T + 4.25, -1, 1.1, .16, 1.1);
}

/** The still things: rugs, chair, tables, pictures, plants and toys. */
function furnish(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  const walnut = matte(0x6a4028), oak = matte(0x96612f), cream = matte(0xfaf0dc), red = matte(0xb8443c), blue = matte(0x4a76a8), green = matte(0x3f7a4e), leaf = matte(0x5a9a56), mustard = matte(0xe0a83c), gilt = matte(0xd8a848), clay = matte(0xb8643c);
  // A braided rug under the brothers, and a small one before the fire.
  [[3, 0x7a3440], [2.7, 0xd8a848], [2.45, 0x3f6478], [1.95, 0xe8d8b0], [1.6, 0xa8483f], [1, 0xd8a848], [.7, 0x3f6478]].forEach(([r, tint], i) => mesh(drum(r, r + .03, .02, 30), matte(tint), 0, .012 + i * .012, 1, 1, 1, .72));
  [[1.1, 0x4a5a40], [.85, 0xe0c890]].forEach(([r, tint], i) => mesh(drum(r, r + .03, .02, 22), matte(tint), P.cat[0], .012 + i * .012, P.cat[1], 1, 1, .8));
  // The little round table the toy stands on, with a lace cloth.
  const [tx, tz] = P.table;
  mesh(drum(.62, .62, .06, 22), walnut, tx, TABLE_TOP - .04, tz); mesh(drum(.5, .5, .012, 20), cream, tx, TABLE_TOP - .004, tz); mesh(drum(.06, .09, TABLE_TOP - .14, 8), walnut, tx, TABLE_TOP / 2, tz); for (let i = 0; i < 4; i++) mesh(round, walnut, tx + .24 * Math.sin(i * TAU / 4), .1, tz + .24 * Math.cos(i * TAU / 4), .16, .07, .16);
  // Pictures: a house, a ship, hills, and small oval frames.
  const picture = (x, y, z, w, h, turn, paint) => { const frame = addGroup(THREE, scene, 'Picture', x, y, z, turn); mesh(box, gilt, 0, 0, 0, w + .16, h + .16, .06, frame); mesh(box, matte(0xb8d8e4), 0, 0, .03, w, h, .03, frame); paint(frame, w, h); };
  picture(.1, 3.1, P.back + .06, .95, .75, 0, (f, w) => { mesh(box, leaf, 0, -.25, .05, w, .25, .02, f); mesh(box, red, -.08, -.06, .06, .3, .24, .02, f); mesh(new THREE.ConeGeometry(.24, .18, 4), walnut, -.08, .14, .06, 1, 1, .1, f); mesh(round, green, .28, 0, .06, .13, .17, .02, f); });
  picture(-P.half + .06, 3.35, 2.4, 1.2, .85, Math.PI / 2, (f, w) => { mesh(box, blue, 0, -.26, .05, w, .32, .02, f); mesh(box, walnut, 0, -.1, .07, .46, .1, .02, f); mesh(box, cream, .04, .12, .07, .3, .32, .02, f); mesh(round, mustard, .42, .25, .05, .08, .08, .02, f); });
  picture(P.half - .06, 3.4, 2.7, 1.3, .8, -Math.PI / 2, (f, w) => { mesh(round, green, -.3, -.3, .05, .4, .3, .02, f); mesh(round, leaf, .3, -.32, .055, .42, .26, .02, f); mesh(box, matte(0x8ac0d8), 0, -.35, .07, w, .1, .02, f); });
  picture(P.half - .06, 3.3, -2.5, .8, 1, -Math.PI / 2, f => { mesh(round, matte(0x3a3440), 0, .1, .05, .16, .2, .02, f); mesh(round, matte(0x3a3440), 0, -.32, .05, .28, .2, .02, f); });
  for (const [x, y] of [[-.25, 2.2], [.35, 2.2]]) { mesh(drum(.22, .22, .06, 18).rotateX(Math.PI / 2), gilt, x, y, P.back + .06, .85, 1.1, 1); mesh(drum(.17, .17, .07, 18).rotateX(Math.PI / 2), cream, x, y, P.back + .065, .85, 1.1, 1); mesh(round, walnut, x, y + .03, P.back + .1, .06, .08, .02); mesh(round, walnut, x, y - .1, P.back + .1, .1, .05, .02); }
  // A fern on a stand under the picture, another by the open front, an umbrella stand by the door.
  for (const [x, z, h] of [[.05, -3.65, .95], [-4.95, 3.7, .7]]) {
    mesh(drum(.3, .3, .06), walnut, x, h, z); mesh(drum(.05, .08, h, 8), walnut, x, h / 2, z); mesh(drum(.26, .22, .06), walnut, x, .04, z); mesh(drum(.24, .17, .34), clay, x, h + .2, z);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, out = .18 + .22 * (i % 3) / 2; mesh(round, i % 2 ? green : leaf, x + out * Math.sin(a), h + .62 - .1 * (i % 3), z + out * Math.cos(a) * .8, .22, .05, .07).rotation.set(0, a - Math.PI / 2, .5 - .35 * (i % 3)); }
  }
  mesh(drum(.2, .17, .7), blue, 1.95, .35, -3.75); for (const [dx, tint] of [[-.06, red], [.07, matte(0x2e3040)]]) { mesh(drum(.05, .02, .9, 7), tint, 1.95 + dx, .85, -3.75).rotation.z = -dx; mesh(new THREE.TorusGeometry(.07, .018, 5, 12, Math.PI), oak, 1.95 + dx * 1.7, 1.32, -3.75); }
  // Alphabet blocks, a ball, a spinning top and a drum on the floor.
  [[-1.75, .13, 2.35, red, .2], [-1.45, .13, 2.5, blue, .6], [-1.6, .39, 2.42, mustard, .1], [-2, .13, 2.6, green, .9]].forEach(([x, y, z, tint, yaw]) => { const block = addGroup(THREE, scene, 'Block', x, y, z, yaw); mesh(box, tint, 0, 0, 0, .25, .25, .25, block); mesh(box, cream, 0, 0, .127, .17, .17, .01, block); mesh(box, tint, 0, 0, .134, .05, .12, .01, block); });
  mesh(round, red, 1.75, .19, 2.75, .19, .19, .19); mesh(new THREE.TorusGeometry(.185, .025, 5, 18), cream, 1.75, .19, 2.75).rotation.y = .5;
  mesh(drum(.26, .26, .3, 16), blue, 2.55, .17, 2.7); for (const y of [.03, .32]) mesh(drum(.275, .275, .05, 16), mustard, 2.55, y, 2.7); mesh(drum(.24, .24, .02, 16), cream, 2.55, .35, 2.7); for (const s of [-1, 1]) mesh(drum(.016, .016, .46, 5).rotateZ(Math.PI / 2), oak, 2.55, .4, 2.7 + s * .05).rotation.y = s * .4;
  // Mother's knitting basket and the wood box by the fire.
  mesh(drum(.32, .25, .28), oak, -4, .15, .95); for (const [dx, dz, tint] of [[-.1, 0, red], [.12, .08, mustard], [.02, -.12, blue]]) mesh(round, tint, -4 + dx, .34, .95 + dz, .13, .13, .13); mesh(drum(.012, .012, .5, 5), walnut, -3.95, .52, .95).rotation.z = .5;
  mesh(box, walnut, -5.05, .22, -2.75, .8, .44, .7); for (let i = 0; i < 4; i++) mesh(drum(.1, .1, .75, 8).rotateX(Math.PI / 2), oak, -5.3 + i * .17, .48 + .06 * (i % 2), -2.75);
}

/** A ginger cat asleep on the small rug; a tap makes it stretch, look up and purr. */
function createCat(THREE, scene, kit, { x, z, yaw, sound }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Cat', x, 0, z, yaw), body = addGroup(THREE, object, 'Cat body', 0, .24, 0);
  const fur = matte(0xd88a42), stripe = matte(0xb0642a), cream = matte(0xf8ead6), pink = matte(0xe89a90), black = matte(0x2a2024);
  mesh(round, fur, 0, 0, 0, .48, .24, .36, body); for (const dx of [-.22, 0, .22]) mesh(round, stripe, dx, .13, -.02, .05, .12, .24, body); mesh(round, cream, .1, -.06, .24, .28, .13, .14, body);
  const head = addGroup(THREE, body, 'Cat head', .42, .1, .2); head.rotation.y = .5;
  mesh(round, fur, 0, 0, 0, .21, .18, .19, head); mesh(round, cream, 0, -.05, .14, .1, .075, .08, head); mesh(round, pink, 0, -.01, .215, .025, .018, .018, head);
  const lids = [-1, 1].map(s => { mesh(new THREE.ConeGeometry(.075, .15, 4), fur, s * .12, .19, 0, 1, 1, .6, head); mesh(round, stripe, s * .05, .14, .1, .02, .05, .05, head); const eye = addGroup(THREE, head, 'Cat eye', s * .085, .04, .165); mesh(round, black, 0, 0, 0, .03, .04, .02, eye); return eye; });
  const tail = addGroup(THREE, body, 'Cat tail', -.42, -.1, .05), curve = new THREE.CatmullRomCurve3([[0, 0, 0], [-.18, -.02, .14], [-.14, -.02, .36], [.1, 0, .44]].map(p => new THREE.Vector3(...p)));
  mesh(new THREE.TubeGeometry(curve, 18, .06, 7), fur, 0, 0, 0, 1, 1, 1, tail); mesh(round, cream, .12, 0, .44, .075, .07, .07, tail);
  const hit = createHitBox(THREE, object, { y: .35, radius: .7, name: 'Cat hit area' }), react = createReaction(() => sound('purr'));
  let time = 0;
  const cat = {
    id: 'cat', object, hit, onTap: react.onTap,
    update(dt) {
      const amount = react.step(dt); time += dt;
      body.scale.set(1 + .1 * amount, 1 + .04 * Math.sin(time * 1.7) + .08 * amount, 1);
      head.position.y = .1 + .16 * amount; head.rotation.x = .25 - .4 * amount; head.rotation.z = .12 * amount * Math.sin(time * 2.4);
      for (const eye of lids) eye.scale.y = .15 + .85 * amount;
      tail.rotation.y = .1 * Math.sin(time * 1.1) + .35 * amount * Math.sin(time * 3);
    },
    reset() { react.reset(); time = 0; cat.update(0); },
  };
  cat.update(0);
  return cat;
}
