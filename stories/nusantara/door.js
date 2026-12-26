import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createReaction } from './props.js';

// The Magic Door, our own design: a pink wooden gate under a little winged roof, carved
// with clouds, with a gold handle. It is a shallow box closed at the back, so whoever
// steps through the glowing light is hidden from every side and can step out of another
// door. Ten medallions on the frame, one for each province: `lit` of them shine.
export const DOOR = Object.freeze({ width: 1.36, height: 2.5, depth: .72, top: 3.75, medallions: 10 });
/** The point `far` in front of a door ({ x, z, yaw }); below 0 it is inside. */
export const doorPoint = ({ x, z, yaw }, far, side = 0) => [x + Math.sin(yaw) * far + Math.cos(yaw) * side, 0, z + Math.cos(yaw) * far - Math.sin(yaw) * side];

/**
 * `hinge` -1 or 1: the side the leaf swings to. `sign`: 'sun' or 'moon' on the roof.
 * A scene sets `door.open`, `door.grow` and `door.fresh` (the size of the newest medallion),
 * each 0..1; a tap opens it on a glimpse of one of three far places, unless `door.open` is
 * in use.
 */
export function createDoor(THREE, scene, kit, { id, name, x, z, yaw = 0, hinge = -1, sign = 'sun', lit = 1, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, { width: W, height: H, depth: D } = DOOR;
  const pink = matte(0xf0709c), rose = matte(0xd84f82), blush = matte(0xffb3cb), cream = matte(0xfff0f2), gold = matte(0xf2c03a), dim = matte(0xe894b0);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw), basic = color => new THREE.MeshBasicMaterial({ color });
  const disc = (r, h = .05, n = 18) => new THREE.CylinderGeometry(r, r, h, n).rotateX(-Math.PI / 2);
  // The box: two deep posts, a lintel, a step and a carved back.
  for (const s of [-1, 1]) { mesh(box, rose, s * (W / 2 + .11), H / 2 + .05, -D / 2 + .06, .22, H + .1, D + .1, object); mesh(box, pink, s * (W / 2 + .11), H / 2, .13, .15, H - .1, .04, object); mesh(box, gold, s * (W / 2 + .11), .12, .02, .3, .24, .32, object); }
  mesh(box, rose, 0, H + .18, -D / 2 + .06, W + .56, .28, D + .16, object); mesh(box, gold, 0, H + .34, -D / 2 + .06, W + .66, .05, D + .24, object); mesh(box, gold, 0, .03, -D / 2 + .1, W + .2, .06, D + .3, object);
  mesh(box, pink, 0, H / 2, -D, W + .1, H, .06, object);
  for (const y of [.75, 1.8]) { mesh(box, blush, 0, y, -D - .035, W - .2, .82, .03, object); cloud(object, 0, y, -D - .06, -1, .8); }
  // A winged roof like the houses of West Java: steep in the middle, wings lifted at both ends.
  const roof = addGroup(THREE, object, 'Door roof', 0, H + .36, -D / 2 + .06);
  for (const s of [-1, 1]) { mesh(box, pink, s * .36, .36, 0, .95, .08, D + .34, roof).rotation.z = -s * .8; mesh(box, blush, s * .98, .1, 0, .72, .07, D + .3, roof).rotation.z = s * .22; mesh(round, gold, s * 1.33, .2, 0, .08, .08, .08, roof); }
  mesh(new THREE.CylinderGeometry(.62, .62, D + .1, 3).rotateX(-Math.PI / 2), cream, 0, .2, 0, .8, .62, 1, roof); mesh(box, gold, 0, .73, 0, .14, .1, D + .4, roof);
  const crest = addGroup(THREE, roof, 'Door sign', 0, .98, 0);
  if (sign === 'sun') { mesh(round, gold, 0, 0, 0, .17, .17, .1, crest); for (let i = 0; i < 8; i++) mesh(new THREE.ConeGeometry(.045, .13, 5), gold, Math.sin(i / 8 * TAU) * .25, Math.cos(i / 8 * TAU) * .25, 0, 1, 1, 1, crest).rotation.z = -i / 8 * TAU; }
  else mesh(new THREE.TorusGeometry(.17, .065, 6, 16, Math.PI * 1.25), matte(0xa8d4f4), 0, 0, 0, 1, 1, 1, crest).rotation.z = .9;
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
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), px = row < 4 ? side * (W / 2 + .11) : side * .34, py = row < 4 ? 2.2 - row * .5 : H + .18, shines = i < lit;
    const spot = addGroup(THREE, object, 'Medallion', px, py, .165); mesh(disc(.092), shines ? gold : dim, 0, 0, 0, 1, 1, 1, spot); mesh(disc(.066), shines ? matte(MOTIFS[i][0]) : blush, 0, 0, .02, 1, 1, 1, spot);
    if (shines) MOTIFS[i][1](spot);
    if (i === lit - 1) newest = spot;
  }
  // The light inside: a glowing sheet, and rings that turn slowly in front of it.
  const sheet = new THREE.PlaneGeometry(W, H, 6, 10), at = sheet.attributes.position, colors = [], c = new THREE.Color(), inner = new THREE.Color(0xfffbe0), outer = new THREE.Color(0x9a6ae0);
  for (let i = 0; i < at.count; i++) { c.copy(inner).lerp(outer, Math.min(1, Math.hypot(at.getX(i) / .75, at.getY(i) / 1.3))); colors.push(c.r, c.g, c.b); }
  sheet.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const light = new THREE.Mesh(sheet, new THREE.MeshBasicMaterial({ vertexColors: true })); light.name = 'Door light'; light.position.set(0, H / 2 + .05, -.03); object.add(light);
  const rings = [[.2, 0xfff6c0], [.34, 0xffd0e8], [.48, 0xd8b4ff], [.6, 0xb894f8]].map(([r, color], i) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .022, 5, 22, TAU * .7), basic(color)); ring.name = 'Door ring'; ring.position.set(0, H / 2 + .05, -.012 + i * .004); object.add(ring); return ring; });
  const views = [volcano, sea, forest].map((draw, i) => { const view = addGroup(THREE, object, `Glimpse ${i + 1}`, 0, .06, 0); draw(view); view.visible = false; return view; });
  // The leaf, with a cloud carved in it and a gold handle.
  const leaf = addGroup(THREE, object, 'Door leaf', hinge * W / 2, .06, .07), mid = -hinge * W / 2;
  mesh(box, pink, mid, H / 2, 0, W - .02, H - .02, .07, leaf); for (const s of [-1, 1]) for (const y of [.62, 1.78]) { mesh(box, blush, mid, y, s * .04, W - .3, .95, .02, leaf); cloud(leaf, mid, y, s * .055, s, .82); }
  for (const s of [-1, 1]) { mesh(round, gold, mid - hinge * (W / 2 - .13), 1.2, s * .1, .075, .075, .075, leaf); mesh(box, gold, mid - hinge * (W / 2 - .13), 1.2, s * .045, .09, .24, .02, leaf); }
  for (const y of [.4, 2.1]) mesh(new THREE.CylinderGeometry(.045, .045, .22, 8), gold, 0, y, .02, 1, 1, 1, leaf);

  /** A cloud in bands of colour, after the mega mendung batik of Cirebon. */
  function cloud(parent, cx, cy, cz, side, size) {
    [[1, 0x3f7ac8], [.76, 0x7ab4ea], [.5, 0xe4f2ff]].forEach(([k, tint], i) => { for (const [a, b, r] of [[-.24, -.05, .2], [.24, -.05, .2], [0, .08, .27], [0, -.1, .2]]) mesh(disc(1, 1, 14), matte(tint), cx + a * size * k, cy + b * size * k, cz + side * .008 * i, r * size * k, r * size * k, .014, parent); });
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
      swung = approach(swung, wide, dt * 3); // the leaf swings, it never jumps
      object.scale.setScalar(Math.max(.001, door.grow)); object.visible = door.grow > .002;
      leaf.rotation.y = hinge * 1.95 * swung;
      rings.forEach((ring, i) => { ring.rotation.z = (i % 2 ? -1 : 1) * time * (1.5 - i * .25); ring.scale.setScalar(1 + .06 * Math.sin(time * 2 + i)); });
      crest.rotation.y = .5 * Math.sin(time * .9); crest.position.y = .98 + .03 * Math.sin(time * 1.7);
      if (newest) newest.scale.setScalar(Math.max(.01, door.fresh));
      const show = door.open > .02 ? 0 : peek;
      views.forEach((view, i) => { view.visible = i === react.variation && show > .02; });
    },
    reset() { react.reset(); time = swung = 0; door.open = 0; door.grow = door.fresh = 1; door.update(0); },
  };
  door.update(0);
  return door;
}
