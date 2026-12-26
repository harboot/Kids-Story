import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction } from './props.js';

// A reef manta ray: a thick, smooth body running out into wide pointed wings that beat in a
// wave from shoulder to tip, black above with pale shoulder patches, white and spotted below,
// a broad mouth between two curled head fins, eyes on the sides, gill slits, a little back fin,
// a long thin harmless tail and two remoras riding along. It swims toward +z (user,
// 2026-12-27: more detail).
const SPAN = 2.35; // from the middle to a wing tip
/** Front and back edge of the wing, and its half thickness, `u` 0 at the spine to 1 at the tip. */
const lead = u => .9 - 1.25 * u ** 1.7;
const trail = u => -.82 + .42 * u ** 1.3 + .05 * Math.sin(u * Math.PI * 3) * (1 - u);
const thick = u => .2 * (1 - u) ** 1.6 + .012;
/** A point of the skin: `v` 0 at the front edge to 1 at the back, `top` 1 the back, -1 the belly. */
const skinY = (u, v, top) => top * thick(u) * Math.sin(Math.PI * v) ** .65 * (top > 0 ? 1 : .7);
const skinZ = (u, v) => lead(u) + (Math.min(lead(u), trail(u)) - lead(u)) * v;

export function createManta(THREE, scene, kit, { id, name, x, y, z, yaw = 0, size = 1, sound = () => {} }) {
  const { mesh, round, box, matte } = kit, both = color => { const skin = matte(color).clone(); skin.side = THREE.DoubleSide; return skin; };
  const dark = both(0x1e2c44), deep = both(0x131d30), pale = both(0xf4f8fa), grey = both(0x8aa0c0), eye = matte(0x101418), shine = matte(0xffffff), lip = both(0x5a6a80);
  const object = addGroup(THREE, scene, name, x, y, z, yaw); object.scale.setScalar(size); object.rotation.order = 'YXZ';
  const ball = new THREE.IcosahedronGeometry(1, 2), dot = new THREE.IcosahedronGeometry(1, 1);
  /** One side's skin between spans `from` and `to`, with x measured from `from`. */
  const sheet = (s, from, to, top, material, parent, across = 10, along = 18) => {
    const points = [], at = (i, j) => { const u = from + (to - from) * i / across, v = j / along; return [s * (u - from) * SPAN, skinY(u, v, top), skinZ(u, v)]; };
    for (let i = 0; i < across; i++) for (let j = 0; j < along; j++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); points.push(...a, ...b, ...c, ...a, ...c, ...d); }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.computeVertexNormals();
    return mesh(geometry, material, 0, 0, 0, 1, 1, 1, parent);
  };
  /** A small patch lying on the skin of a wing part that starts at span `from`. */
  const spot = (parent, s, from, u, v, top, material, sx, sz, turn = 0) => { mesh(dot, material, s * (u - from) * SPAN, skinY(u, v, top) + top * .004, skinZ(u, v), sx, .012, sz, parent).rotation.y = s * turn; };
  const CUTS = [0, .36, .68, 1];
  const wings = [-1, 1].map(s => {
    let parent = object;
    const parts = [0, 1, 2].map(i => {
      const from = CUTS[i], part = addGroup(THREE, parent, `${name} wing ${i}`, i ? s * (from - CUTS[i - 1]) * SPAN : 0, 0, 0);
      sheet(s, from, CUTS[i + 1], 1, dark, part); sheet(s, from, CUTS[i + 1], -1, pale, part);
      parent = part; return part;
    });
    const [inner, middle, tip] = parts;
    // The shoulder patch, pale in the middle, and a faint edge of it further out.
    for (let k = 0; k < 7; k++) spot(inner, s, 0, .1 + k * .034, .2 + .022 * k, 1, k < 4 ? pale : grey, .11 - k * .009, .075 - k * .005, .5);
    for (let k = 0; k < 4; k++) spot(inner, s, 0, .12 + k * .05, .34 + .02 * k, 1, grey, .06, .04, .4);
    // Belly spots, different on every manta, and dark shading to the wing tips.
    for (let k = 0; k < 9; k++) spot(inner, s, 0, .06 + (k * 7 % 9) * .03, .52 + (k * 5 % 9) * .04, -1, deep, .03 + (k % 3) * .012, .025 + (k % 2) * .014);
    for (let k = 0; k < 8; k++) spot(tip, s, CUTS[2], .72 + k * .03, .72, -1, grey, .075 - k * .007, .06 - k * .005, .9);
    // Five gill slits under each side of the chest.
    for (let k = 0; k < 5; k++) { mesh(box, deep, s * (.19 + k * .012), skinY(.1, .3 + k * .075, -1) - .008, .42 - k * .12, .2 - k * .012, .014, .022, inner).rotation.y = -s * .25; }
    return { parts, s };
  });
  // The thick middle of the body, back above and white below.
  mesh(ball, dark, 0, .05, .06, .42, .18, .82, object); mesh(ball, pale, 0, -.06, .08, .4, .13, .76, object);
  // A broad flat head, the open mouth, eyes out on the sides and the two curled head fins.
  mesh(ball, dark, 0, .04, .76, .42, .12, .24, object); mesh(ball, pale, 0, -.05, .76, .39, .085, .22, object);
  mesh(ball, deep, 0, -.005, .965, .3, .05, .045, object); mesh(new THREE.TorusGeometry(.3, .018, 6, 24), lip, 0, -.005, .97, 1, .2, 1, object);
  for (const s of [-1, 1]) {
    mesh(ball, dark, s * .43, .03, .73, .09, .08, .11, object); mesh(ball, eye, s * .505, .035, .75, .042, .048, .055, object); mesh(dot, shine, s * .545, .055, .77, .01, .012, .012, object);
    let fin = object;
    for (let i = 0; i < 4; i++) {
      fin = addGroup(THREE, fin, `${name} head fin`, i ? 0 : s * .34, i ? 0 : -.02, i ? .13 : .9, i ? -s * .2 : s * .16); if (i) fin.rotation.x = .16;
      mesh(ball, i % 2 ? dark : lip, 0, 0, .075, .075 - i * .011, .045 - i * .006, .11, fin);
    }
  }
  // A small fin on the back where the long tail begins.
  mesh(new THREE.ConeGeometry(.1, .24, 8), dark, 0, .2, -.66, .5, 1, 1.4, object).rotation.x = -.7;
  const tail = []; let joint = object;
  for (let i = 0; i < 7; i++) {
    joint = addGroup(THREE, joint, `${name} tail`, 0, 0, i ? -.27 : -.7); tail.push(joint);
    mesh(new THREE.CylinderGeometry(.052 - i * .007, .058 - i * .007, .29, 8).rotateX(Math.PI / 2), dark, 0, 0, -.135, 1, 1, 1, joint);
  }
  // Two remoras hitch a ride.
  for (const [px, py, pz] of [[.26, -.2, .12], [-.34, .2, -.2]]) {
    mesh(dot, grey, px, py, pz, .05, .045, .19, object); mesh(box, deep, px, py, pz, .104, .014, .3, object);
    mesh(new THREE.ConeGeometry(.06, .12, 4).rotateX(Math.PI / 2), grey, px, py, pz - .22, 1, .35, 1, object);
  }
  const react = createReaction(() => sound('bubbles'), { duration: 2.8 }), hit = createHitBox(THREE, object, { y: 0, radius: 1.4, name: `${name} hit area` });
  let time = x + z, beat = 0;
  const manta = {
    id, object, hit, onTap: react.onTap, amount: 0,
    update(dt) {
      time += dt; const amount = manta.amount = react.step(dt); beat += dt * (2.2 + 2.6 * amount);
      for (const { parts, s } of wings) parts.forEach((part, i) => { part.rotation.z = s * (.17 + .04 * i) * Math.sin(beat - i * .75); });
      tail.forEach((part, i) => { part.rotation.y = .05 * Math.sin(beat * .7 - i * .6); part.rotation.x = .035 * Math.sin(beat - i * .5); });
    },
    reset() { react.reset(); time = x + z; beat = manta.amount = 0; object.position.set(x, y, z); object.rotation.set(0, yaw, 0); manta.update(0); },
  };
  manta.update(0);
  return manta;
}
