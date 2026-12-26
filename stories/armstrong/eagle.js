import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { lambert, shapesOf } from './props.js';

// The lander Eagle, after the NASA photographs the user sent: an eight-sided lower stage in
// crumpled gold foil on four wide legs, a porch and ladder on the front leg and, on top, the
// closed angular cabin with its triangle windows, round tank, aerials and dish. Its inside is
// never shown.
export const EAGLE = Object.freeze({ floor: 2, width: 7 });

export function createEagle(THREE, scene, kit) {
  const { mesh } = kit, object = addGroup(THREE, scene, 'Eagle'), body = addGroup(THREE, object, 'Eagle body'), { ball, box, pipe, cone } = shapesOf(THREE, kit)(body);
  const GOLD = 0xc8902a, FOIL = 0xf0bc48, DEEP = 0xa86c20, TIN = 0xd4dce4, WHITE = 0xeef0f2, GREY = 0x9aa0a8, DARK = 0x3a4048, BLACK = 0x22262e, F = EAGLE.floor;
  const up = new THREE.Vector3(0, 1, 0);
  /** A strut from `a` to `b`. */
  const rod = (tint, a, b, r) => { const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), one = pipe(tint, a[0] + way.x / 2, a[1] + way.y / 2, a[2] + way.z / 2, r, r, way.length(), 8); one.quaternion.setFromUnitVectors(up, way.normalize()); return one; };
  // Lower stage: eight faces, each patched with foil; the front one has its grey blanket.
  pipe(DEEP, 0, 1.35, 0, 1.75, 1.75, 1.05, 8).rotation.y = Math.PI / 8;
  for (let i = 0; i < 8; i++) {
    const face = addGroup(THREE, body, 'Foil face'); face.rotation.y = i * Math.PI / 4; const f = shapesOf(THREE, kit)(face);
    for (let k = 0; k < 6; k++) { const patch = f.box([GOLD, FOIL, DEEP][(i + k) % 3], -.42 + (k % 3) * .42, 1.12 + Math.floor(k / 3) * .48 + .04 * ((i + k) % 2), 1.63 + .012 * (k % 4), .46, .5, .04); patch.rotation.set(.14 * Math.sin(i * 3 + k), .14 * Math.cos(i + k * 2), .2 * Math.sin(k * 5 + i)); }
    if (i === 0) { f.box(GREY, 0, 1.45, 1.69, 1.15, .95, .04); mesh(new THREE.CircleGeometry(.27, 6), lambert(THREE, 0x6a7078), 0, 1.45, 1.72, 1, 1, 1, face); }
    if (i % 2) f.box(BLACK, 0, 1.92, 1.6, 1.25, .12, .1);
  }
  box(GREY, 0, 1.9, 0, 2.6, .1, 2.6);
  // Four legs: gold struts, braces and round footpads; the front leg carries the ladder.
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), at = (r, y, side = 0) => [s * r + c * side, y, c * r - s * side];
    rod(FOIL, at(1.55, 1.85), at(3.05, .18), .1); rod(TIN, at(1.9, 1.46), at(2.2, 1.13), .12);
    for (const side of [-.85, .85]) { rod(GOLD, at(1.55, .95, side), at(2.55, .74), .045); rod(TIN, at(1.5, 1.8, side), at(2.55, .74), .03); }
    pipe(FOIL, s * 3.1, .09, c * 3.1, .4, .48, .18, 14); pipe(DEEP, s * 3.1, .2, c * 3.1, .2, .26, .08, 12);
  }
  // The porch and the ladder.
  box(TIN, 0, F - .06, 1.7, 1.2, .08, .75); for (const s of [-1, 1]) { rod(TIN, [s * .55, F, 2.05], [s * .55, F + .5, 2.05], .025); rod(TIN, [s * .55, F + .5, 2.05], [s * .55, F + .5, 1.15], .025); rod(TIN, [s * .36, F - .1, 2.1], [s * .36, .35, 2.98], .04); }
  for (let i = 0; i < 6; i++) box(TIN, 0, .45 + i * .27, 2.93 - i * .149, .74, .05, .1);
  pipe(DARK, 0, .55, 0, .3, .62, .55, 14);
  // Upper stage: the cabin, with its slanted front.
  box(WHITE, 0, F + 1.05, -.15, 1.9, 1.95, 1.8); box(GREY, 0, F + .12, -.1, 2.3, .22, 2.1);
  const brow = box(WHITE, 0, F + 1.86, .82, 1.9, .5, .14); brow.rotation.x = -.5;
  box(GREY, 0, F + .62, .79, 1.3, 1.1, .1); box(DARK, 0, F + .55, .86, .8, .8, .05); box(TIN, .28, F + .55, .9, .06, .2, .04);
  for (const s of [-1, 1]) {
    const cheek = box(s < 0 ? GREY : WHITE, s * .72, F + 1.4, .72, .66, .78, .18); cheek.rotation.y = s * .38;
    const pane = mesh(new THREE.CircleGeometry(.3, 3), lambert(THREE, BLACK), s * .71, F + 1.42, .84, 1, 1, 1, body); pane.rotation.set(0, s * .38, -Math.PI / 2 - s * .15);
    box(BLACK, s * .98, F + 1.2, -.15, .06, 1.3, .9);
  }
  // Left: the round eight-sided tank; right: the big pale faceted one.
  pipe(GREY, -1.32, F + 1.25, .1, .72, .72, .85, 8).rotation.x = Math.PI / 2; cone(TIN, -1.32, F + 1.25, .64, .72, .24, 8).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) rod(BLACK, [-1.32, F + 1.25, .78], [-1.32 + .7 * Math.sin(i * Math.PI / 4 + Math.PI / 8), F + 1.25 + .7 * Math.cos(i * Math.PI / 4 + Math.PI / 8), .54], .016);
  mesh(new THREE.IcosahedronGeometry(1, 0), lambert(THREE, WHITE), 1.3, F + 1.2, -.15, .75, .85, .9, body);
  box(TIN, 1.25, F + 1.85, -.3, .9, .4, 1); box(BLACK, -.25, F + 2.1, -.5, 1.2, .18, .9);
  // The roof: docking drum, aerials, dish and the little corner jets.
  pipe(TIN, 0, F + 2.2, -.1, .42, .48, .35, 14); pipe(DARK, 0, F + 2.4, -.1, .24, .24, .06, 14);
  rod(TIN, [-.55, F + 2.1, 0], [-.6, F + 3.25, 0], .025); ball(WHITE, -.6, F + 3.27, 0, .05); rod(TIN, [-.8, F + 2.75, 0], [-.4, F + 2.75, 0], .018);
  rod(TIN, [.6, F + 2.05, .1], [.75, F + 2.55, .35], .05); cone(WHITE, .78, F + 2.68, .42, .42, .2, 16).rotation.x = -Math.PI / 2 - .35; ball(GOLD, .79, F + 2.7, .58, .07);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * 1.6, z = sz * .9 - .15, y = F + 1.95; rod(TIN, [sx * .95, y - .15, sz * .7 - .15], [x, y, z], .04); box(DARK, x, y, z, .2, .2, .2); cone(TIN, x, y + .22, z, .09, .22, 8).rotation.x = Math.PI; cone(TIN, x + sx * .22, y, z, .09, .22, 8).rotation.z = sx * Math.PI / 2; }
  const fire = addGroup(THREE, object, 'Eagle flames', 0, .3, 0);
  for (const [tint, r, len] of [[0xffffff, .22, .7], [0xffd23a, .36, 1.2], [0xff9a3e, .52, 1.6]]) { const one = mesh(new THREE.ConeGeometry(r, len, 12, 1, true).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .65, side: THREE.DoubleSide, depthWrite: false }), 0, -len / 2, 0, 1, 1, 1, fire); one.name = 'Eagle flame'; }
  let time = 0;
  const eagle = {
    object, body, hit: createHitBox(THREE, object, { y: 2.2, radius: 2.3, name: 'Eagle hit area' }), fire: 0,
    update(dt) { time += dt; fire.visible = eagle.fire > .03; fire.scale.set(eagle.fire, eagle.fire * (1 + .15 * Math.sin(time * 31)), eagle.fire); },
    reset() { time = 0; eagle.fire = 0; eagle.update(0); },
  };
  eagle.reset();
  return eagle;
}
