import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction } from './props.js';

// The Magic Door, our own design: an open pink gate with no leaf (user's picture, 2026-12-26):
// carved swirls on two posts, lilac clouds, a sun or a moon, and a roof with upturned ends.
// The opening is see-through like a portal, with a glow round its edges; whoever crosses it
// is gone (`inGate`). Ten medallions, one for each province: `lit` of them shine.
export const DOOR = Object.freeze({ width: 1.36, height: 2.5, depth: .34, top: 3.9, medallions: 10 });
/** The point `far` in front of a door ({ x, z, yaw }); below 0 it is behind. */
export const doorPoint = ({ x, z, yaw }, far, side = 0) => [x + Math.sin(yaw) * far + Math.cos(yaw) * side, 0, z + Math.cos(yaw) * far - Math.sin(yaw) * side];
/** True just behind the opening of `door`: someone there has gone through the portal. */
export function inGate({ x, z, yaw }, px, pz) {
  const far = (px - x) * Math.sin(yaw) + (pz - z) * Math.cos(yaw), side = (px - x) * Math.cos(yaw) - (pz - z) * Math.sin(yaw);
  return far < -.02 && far > -.9 && Math.abs(side) < DOOR.width / 2 + .3;
}

/**
 * `sign`: 'sun' or 'moon' under the roof.
 * A scene sets `door.open`, `door.grow` and `door.fresh` (the size of the newest medallion),
 * each 0..1; a tap opens it on a glimpse of one of three far places, unless `door.open` is
 * in use.
 */
export function createDoor(THREE, scene, kit, { id, name, x, z, yaw = 0, sign = 'sun', lit = 1, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, { width: W, height: H } = DOOR;
  const pink = matte(0xf0809c), rose = matte(0xd0587c), blush = matte(0xffa8bc), cream = matte(0xffe4ea), gold = matte(0xf2c03a), dim = matte(0xe894b0), lilac = matte(0xa88ad8), stone = matte(0xa8728c);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw), basic = color => new THREE.MeshBasicMaterial({ color });
  const disc = (r, h = .05, n = 18) => new THREE.CylinderGeometry(r, r, h, n).rotateX(-Math.PI / 2);
  // Two posts on stone feet, carved with swirls that curl outwards, under a beam.
  for (const s of [-1, 1]) {
    mesh(box, stone, s * (W / 2 + .25), .13, 0, .56, .26, .52, object);
    mesh(box, rose, s * (W / 2 + .22), H / 2 + .1, 0, .42, H - .1, .28, object);
    mesh(box, pink, s * (W / 2 + .02), H / 2 + .1, .02, .05, H - .1, .3, object);
    for (const [out, y, r] of [[.43, .52, .22], [.4, .98, .15], [.42, 1.42, .17], [.39, 1.86, .12]]) curl(object, s * (W / 2 + out), y, .15, r, s, blush);
    cloud(object, s * (W / 2 + .3), H - .12, .19, .72);
  }
  mesh(box, rose, 0, H + .16, 0, W + .94, .28, .34, object); mesh(box, pink, 0, H + .02, 0, W + .72, .06, .36, object);
  mesh(box, stone, 0, .025, 0, W + .1, .05, .42, object);
  // The roof: a gable in the middle and two long eaves that lift at their ends.
  const roof = addGroup(THREE, object, 'Door roof', 0, H + .3, 0), EAVE = [[0, .86], [.42, .56], [.9, .4], [1.34, .44], [1.66, .62], [1.86, .9]];
  for (const s of [-1, 1]) EAVE.slice(1).forEach(([bx, by], i) => {
    const [ax, ay] = EAVE[i], long = Math.hypot(bx - ax, by - ay) + .09, thick = .24 - .035 * i, tilt = s * Math.atan2(by - ay, bx - ax);
    mesh(box, pink, s * (ax + bx) / 2, (ay + by) / 2, 0, long, thick, .46 - .03 * i, roof).rotation.z = tilt;
    mesh(box, rose, s * (ax + bx) / 2, (ay + by) / 2 - thick * .6, 0, long - .04, .06, .4 - .03 * i, roof).rotation.z = tilt;
  });
  mesh(new THREE.CylinderGeometry(.52, .52, .24, 3).rotateX(-Math.PI / 2), rose, 0, .27, 0, 1.25, .95, 1, roof);
  mesh(round, gold, 0, .97, 0, .15, .08, .15, roof); mesh(new THREE.ConeGeometry(.09, .26, 4), gold, 0, 1.14, 0, 1, 1, 1, roof);
  const crest = addGroup(THREE, roof, 'Door sign', 0, .34, .16);
  if (sign === 'sun') { mesh(round, gold, 0, 0, 0, .14, .14, .07, crest); for (let i = 0; i < 10; i++) mesh(new THREE.ConeGeometry(.034, .11, 4), gold, Math.sin(i / 10 * TAU) * .2, Math.cos(i / 10 * TAU) * .2, 0, 1, 1, 1, crest).rotation.z = -i / 10 * TAU; }
  else mesh(new THREE.TorusGeometry(.14, .055, 6, 16, Math.PI * 1.25), matte(0xa8d4f4), 0, 0, 0, 1, 1, 1, crest).rotation.z = .9;
  for (const s of [-1, 1]) cloud(object, s * .66, H + .34, .25, 1);
  // Each province has its own medallion: a cloud of West Java, the woven diamonds of Gayo, the Rafflesia of Bengkulu,
  // the sunrise over Bromo, the tree of life (batang garing) of the Dayak Ngaju, the black and white poleng of Bali, a pinisi sail of South Sulawesi, a little Komodo dragon of East Nusa Tenggara, a nutmeg of Maluku, a manta ray of Southwest Papua.
  const MOTIFS = [
    [0x3f7ac8, spot => { for (const [a, b, r] of [[-.022, -.008, .024], [.022, -.008, .024], [0, .014, .028]]) mesh(round, cream, a, b, .047, r, r, .012, spot); }],
    [0x2a262e, spot => { for (const [a, tint] of [[-.028, 0xd8302e], [0, 0xf2c03a], [.028, 0x3f9a50]]) mesh(box, matte(tint), a, 0, .042, .028, .028, .014, spot).rotation.z = Math.PI / 4; }],
    [0x2f7a50, spot => { for (let i = 0; i < 5; i++) mesh(round, matte(0xd8402e), Math.sin(i / 5 * TAU) * .032, Math.cos(i / 5 * TAU) * .032, .045, .022, .022, .012, spot); mesh(round, matte(0xffd890), 0, 0, .052, .017, .017, .012, spot); }],
    [0x6a90c8, spot => { mesh(round, gold, 0, .014, .044, .026, .026, .012, spot); mesh(new THREE.ConeGeometry(.052, .055, 3), matte(0x7a5a48), 0, -.018, .052, 1, 1, .25, spot); }],
    [0xd8402e, spot => { mesh(box, gold, 0, -.008, .048, .01, .075, .01, spot); for (const [a, b] of [[-.025, -.012], [.025, -.012], [-.018, .016], [.018, .016], [0, .038]]) mesh(round, matte(0x3f9a50), a, b, .052, .017, .011, .01, spot); }],
    [0xf4f0e8, spot => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a + b) % 2 === 0) mesh(box, matte(0x26242c), a * .026, b * .026, .046, .025, .025, .01, spot); }],
    [0x2aa8c0, spot => { mesh(box, matte(0xa86a3a), 0, -.04, .046, .09, .024, .012, spot); mesh(box, matte(0x7a4a2a), 0, .008, .046, .009, .08, .01, spot); for (const s of [-1, 1]) mesh(box, matte(0xfff2d4), s * .022, .004, .047, .028, .05 - s * .008, .01, spot); }],
    [0xd8b850, spot => { const hide = matte(0x5e574c); mesh(round, hide, 0, -.002, .048, .02, .045, .01, spot); mesh(round, hide, .004, .052, .048, .016, .022, .01, spot); mesh(box, hide, -.01, -.055, .046, .012, .045, .01, spot).rotation.z = -.5; for (const s of [-1, 1]) for (const y of [.022, -.026]) mesh(box, hide, s * .03, y, .046, .034, .01, .01, spot).rotation.z = s * (y > 0 ? .5 : -.5); mesh(box, matte(0xf2c030), .004, .08, .046, .006, .022, .006, spot); }],
    [0x3f8a48, spot => { mesh(round, matte(0xf0c850), 0, 0, .044, .062, .068, .008, spot); mesh(round, matte(0x6a4028), 0, -.004, .052, .032, .042, .008, spot); for (const a of [-.6, 0, .6]) mesh(box, matte(0xe8302a), Math.sin(a) * .018, -.004, .061, .007, .084, .004, spot).rotation.z = a * .5; }],
    [0x2aa0c8, spot => { const dark = matte(0x26344a); mesh(round, dark, 0, 0, .048, .024, .04, .009, spot); for (const s of [-1, 1]) { mesh(round, dark, s * .032, .002, .047, .036, .018, .008, spot).rotation.z = -s * .35; mesh(box, dark, s * .012, .046, .048, .008, .022, .006, spot); } mesh(box, dark, 0, -.055, .046, .006, .042, .006, spot); }],
  ];
  let newest = null;
  // The medallions: four on each post, two on the lintel.
  for (let i = 0; i < DOOR.medallions; i++) {
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), px = row < 4 ? side * (W / 2 + .15) : side * .26, py = row < 4 ? 2.02 - row * .45 : H + .14, shines = i < lit;
    const spot = addGroup(THREE, object, 'Medallion', px, py, .185); mesh(disc(.092), shines ? gold : dim, 0, 0, 0, 1, 1, 1, spot); mesh(disc(.066), shines ? matte(MOTIFS[i][0]) : blush, 0, 0, .02, 1, 1, 1, spot);
    if (shines) MOTIFS[i][1](spot);
    if (i === lit - 1) newest = spot;
  }
  // The portal: nothing in the middle, so the world shows through; a warm glow round the edges
  // and a few faint arcs that turn slowly.
  const sheet = new THREE.PlaneGeometry(W, H, 12, 20), at = sheet.attributes.position, colors = [], c = new THREE.Color(), warm = new THREE.Color(0xffc870);
  for (let i = 0; i < at.count; i++) {
    const far = Math.max(Math.abs(at.getX(i)) / (W / 2), Math.abs(at.getY(i)) / (H / 2)), k = Math.max(0, (far - .45) / .55);
    c.setHex(0xfff6c8).lerp(warm, k); colors.push(c.r, c.g, c.b, .04 + .85 * k * k);
  }
  sheet.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  const see = opacity => ({ transparent: true, opacity, depthWrite: false });
  const light = new THREE.Mesh(sheet, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...see(.75) })); light.name = 'Door light'; light.position.set(0, H / 2 + .05, 0); object.add(light);
  const edge = new THREE.MeshBasicMaterial({ color: 0xffec9a });
  for (const s of [-1, 1]) mesh(box, edge, s * (W / 2 - .012), H / 2 + .02, .1, .035, H - .06, .06, object);
  mesh(box, edge, 0, H - .03, .1, W, .035, .06, object);
  const rings = [[.3, 0xfff6c0], [.45, 0xffd0e8], [.58, 0xd8b4ff]].map(([r, color], i) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .016, 5, 22, TAU * .6), new THREE.MeshBasicMaterial({ color, ...see(.22) })); ring.name = 'Door ring'; ring.position.set(0, H / 2 + .05, -.01 + i * .004); object.add(ring); return ring; });
  const views = [volcano, sea, forest].map((draw, i) => { const view = addGroup(THREE, object, `Glimpse ${i + 1}`, 0, .06, 0); draw(view); view.visible = false; return view; });

  /** A carved spiral: two arcs, the inner one tighter. */
  function curl(parent, cx, cy, cz, r, side, tint) {
    mesh(new THREE.TorusGeometry(r, r * .24, 5, 16, Math.PI * 1.55), tint, cx, cy, cz, 1, 1, .6, parent).rotation.z = side > 0 ? -2.2 : .45;
    mesh(new THREE.TorusGeometry(r * .46, r * .18, 5, 12, Math.PI * 1.5), tint, cx, cy, cz, 1, 1, .7, parent).rotation.z = side > 0 ? .9 : -2.6;
  }
  /** A lilac cloud with a pale rim and two curls. */
  function cloud(parent, cx, cy, cz, size) {
    [[1, cream], [.72, lilac]].forEach(([k, tint], i) => { for (const [a, b, r] of [[-.24, -.04, .14], [.22, -.05, .13], [0, .04, .2], [.4, -.07, .08], [-.42, -.07, .08]]) mesh(disc(1, 1, 14), tint, cx + a * size, cy + b * size, cz + .012 * i, r * size * k, r * size * k, .02, parent); });
    for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.065 * size, .014 * size, 4, 12, Math.PI * 1.5), cream, cx + s * .1 * size, cy, cz + .03, 1, 1, 1, parent).rotation.z = s > 0 ? -1 : 2.4;
  }
  function volcano(view) {
    mesh(box, basic(0xffc890), 0, H / 2, 0, W - .06, H - .08, .01, view); mesh(disc(.3, .01), basic(0xfff0a8), .24, 1.55, .012, 1, 1, 1, view);
    mesh(new THREE.CylinderGeometry(.14, .62, 1.1, 3), basic(0x8a6ab0), -.02, .78, .02, 1, 1, .02, view); mesh(new THREE.CylinderGeometry(.13, .2, .16, 3), basic(0xffe4d0), -.02, 1.27, .034, 1, 1, .02, view); mesh(box, basic(0xe0a870), 0, .16, .036, W - .06, .3, .01, view);
  }
  function sea(view) {
    mesh(box, basic(0xa8e4f8), 0, H / 2, 0, W - .06, H - .08, .01, view); mesh(box, basic(0x2a9ac8), 0, .55, .012, W - .06, 1.05, .01, view); mesh(box, basic(0x7ad4e4), 0, .2, .022, W - .06, .36, .01, view);
    mesh(box, basic(0x8a4a2e), 0, 1.02, .032, .62, .13, .01, view); mesh(disc(.36, .01, 3), basic(0xfff8ea), -.04, 1.36, .034, 1, 1, 1, view); mesh(disc(.15, .01), basic(0xfff0a0), .4, 2.1, .02, 1, 1, 1, view);
  }
  function forest(view) {
    mesh(box, basic(0x9ad8a0), 0, H / 2, 0, W - .06, H - .08, .01, view); [[-.4, 0x3f8a58, 1.5], [.4, 0x4a9a5c, 1.7], [0, 0x2f7a50, 1.15]].forEach(([px, tint, h], i) => mesh(disc(.42, .01, 7), basic(tint), px, h, .012 + i * .006, .7, 1.4, 1, view)); mesh(box, basic(0x4a6a3a), 0, .2, .034, W - .06, .36, .01, view);
    for (let i = 0; i < 5; i++) mesh(disc(.15, .008, 10), basic(0xd8503e), Math.sin(i / 5 * TAU) * .19, .58 + Math.cos(i / 5 * TAU) * .19, .04, 1, 1, 1, view); mesh(disc(.13, .008, 10), basic(0xffd890), 0, .58, .05, 1, 1, 1, view);
  }

  const react = createReaction(() => { sound('door'); sound('shimmer'); }, { duration: 2.6, variations: 3 }), hit = createHitBox(THREE, object, { y: 1.5, radius: 1.35, name: `${name} hit area` });
  let time = 0, swung = 0;
  const door = {
    id, object, hit, open: 0, grow: 1, fresh: 1,
    onTap: react.onTap,
    update(dt) {
      time += dt;
      const peek = react.step(dt), wide = Math.max(door.open, peek);
      swung = approach(swung, wide, dt * 3); // the glow rises, it never jumps
      light.material.opacity = .65 + .35 * swung;
      object.scale.setScalar(Math.max(.001, door.grow)); object.visible = door.grow > .002;
      rings.forEach((ring, i) => { ring.material.opacity = .16 + .34 * swung; ring.rotation.z = (i % 2 ? -1 : 1) * time * (1.5 - i * .25); ring.scale.setScalar(1 + .06 * Math.sin(time * 2 + i)); });
      crest.rotation.z = .2 * Math.sin(time * .9); crest.position.y = .34 + .015 * Math.sin(time * 1.7);
      if (newest) newest.scale.setScalar(Math.max(.01, door.fresh));
      const show = door.open > .02 ? 0 : peek;
      views.forEach((view, i) => { view.visible = i === react.variation && show > .02; });
    },
    reset() { react.reset(); time = swung = 0; door.open = 0; door.grow = door.fresh = 1; door.update(0); },
  };
  door.update(0);
  return door;
}
