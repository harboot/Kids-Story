import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createReaction } from './props.js';

// A Komodo dragon: a low, heavy lizard on sprawling legs with a long tail and a yellow forked
// tongue that tastes the air. It stands on y 0 facing +z. The young ones are spotted and climb.
export function createKomodo(THREE, scene, kit, { id, name, x, z, yaw = 0, size = 1, young = false, far = false, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, far ? Math.min(n, 10) : n, far ? 1 : 2);
  // The dragons seen only from afar carry plainer shapes and fewer scales.
  const hide = matte(young ? 0x7a8a4a : 0x7c7466), dim = matte(young ? 0x55662e : 0x5e574c), pale = matte(young ? 0xe8d860 : 0xa89c84), dark = matte(0x241c20), tongueSkin = matte(0xf2c030), claw = matte(0xd8cfc0);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw); object.scale.setScalar(size); object.rotation.order = 'YXZ';
  const body = addGroup(THREE, object, `${name} body`, 0, .58, 0);
  const ball = new THREE.IcosahedronGeometry(1, far ? 1 : 2), barrel = new THREE.IcosahedronGeometry(1, far ? 2 : 3), bead = far ? new THREE.TetrahedronGeometry(1.2, 0) : new THREE.DodecahedronGeometry(1, 0), deep = matte(young ? 0x3f4a22 : 0x4a443c), sandy = matte(young ? 0x9aa85a : 0x93887a);
  const put = (geometry, material, x, y, z, sx, sy, sz, parent) => mesh(geometry, material, x, y, z, sx, sy, sz, parent);
  /** Rows of raised scales over the top half of an oval of radii (rx, ry, rz). */
  const scales = (parent, rx, ry, rz, rows, around, size, cy = 0, cz = 0) => {
    for (let i = 0; i < rows; i++) for (let j = 0; j < around; j++) {
      const v = (i + .5) / rows * 1.7 - .85, a = (j + (i % 2) * .5) / around * 2.9 - 1.45, k = Math.sqrt(1 - v * v);
      put(bead, [hide, dim, sandy, hide, young ? pale : deep][(i * 3 + j * 2) % 5], Math.sin(a) * rx * k, cy + Math.cos(a) * ry * k, cz + v * rz, size, size * .55, size * 1.15, parent).rotation.z = -a;
    }
  };
  // A barrel of a body, high at the shoulders and hips.
  put(barrel, hide, 0, 0, 0, .5, .36, .95, body); put(barrel, pale, 0, -.13, .05, .42, .25, .82, body); put(barrel, hide, 0, .03, .5, .46, .35, .42, body); put(barrel, hide, 0, .02, -.52, .42, .32, .42, body);
  scales(body, .5, .37, .95, 22, 15, .037);
  for (let i = 0; i < 13; i++) put(new THREE.ConeGeometry(.035, .07, 4), deep, 0, .36 + .02 * Math.sin(i * 1.7), -.72 + i * .12, 1, 1, 1.4, body);
  const neck = addGroup(THREE, body, `${name} neck`, 0, .06, .82); put(drum(.2, .3, .62, 12), hide, 0, .1, .2, 1, 1, 1, neck).rotation.x = 1.2;
  // Loose folds and small scales along the neck.
  for (let i = 0; i < 5; i++) for (let j = -3; j <= 3; j++) { const a = j * .38, r = .27 - i * .021; put(bead, [hide, dim, sandy][(i + j + 6) % 3], Math.sin(a) * r, .02 + i * .045 + Math.cos(a) * r * .9, .02 + i * .115, .034, .022, .045, neck).rotation.z = -a; }
  put(ball, pale, 0, -.08, .2, .17, .14, .34, neck);
  const head = addGroup(THREE, neck, `${name} head`, 0, .22, .5);
  put(barrel, hide, 0, 0, .14, .24, .16, .35, head); put(ball, hide, 0, 0, .42, .17, .115, .24, head); put(ball, sandy, 0, -.01, .6, .11, .075, .1, head); put(ball, pale, 0, -.095, .26, .19, .075, .38, head); put(box, dim, 0, .14, .34, .13, .03, .34, head);
  scales(head, .25, .17, .34, 9, 10, .02, 0, .14);
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) put(new THREE.ConeGeometry(.012, .035, 5).rotateX(Math.PI), claw, s * (.155 - i * .009), -.07, .28 + i * .048, 1, 1, 1, head);
  for (const s of [-1, 1]) {
    put(ball, sandy, s * .2, .075, .2, .075, .07, .09, head); put(ball, tongueSkin, s * .245, .08, .225, .034, .042, .046, head); put(ball, dark, s * .272, .08, .232, .014, .033, .02, head);
    put(ball, deep, s * .185, .15, .19, .095, .038, .15, head).rotation.z = -s * .35; put(ball, dark, s * .065, .045, .655, .03, .022, .03, head); put(ball, deep, s * .24, .015, -.03, .03, .055, .04, head);
    put(box, dark, s * .168, -.055, .34, .018, .016, .34, head).rotation.y = -s * .2; put(box, dark, s * .095, -.05, .57, .018, .016, .2, head).rotation.y = -s * .5;
  }
  const tongue = addGroup(THREE, head, `${name} tongue`, 0, -.07, .66); put(box, tongueSkin, 0, 0, .18, .05, .025, .38, tongue); for (const s of [-1, 1]) put(box, tongueSkin, s * .045, 0, .45, .032, .02, .22, tongue).rotation.y = s * .38;
  const tail = []; let parent = addGroup(THREE, body, `${name} tail`, 0, -.02, -.82);
  for (let i = 0; i < 6; i++) {
    const seg = addGroup(THREE, parent, `${name} tail ${i}`, 0, i ? -.055 : 0, i ? -.34 : 0), r = .28 - i * .04;
    put(drum(r - .042, r, .4, 18), i % 2 ? dim : hide, 0, 0, -.18, 1, 1, 1, seg).rotation.x = -Math.PI / 2; put(ball, i % 2 ? dim : hide, 0, 0, .01, r * .99, r * .99, r * .9, seg);
    for (let k = 0; k < 4; k++) for (let j = -2; j <= 2; j++) { const a = j * .5, rr = r - .01 - k * .01; put(bead, (j + k) % 2 ? sandy : deep, Math.sin(a) * rr, Math.cos(a) * rr, -.04 - k * .095, .026, .015, .036, seg).rotation.z = -a; }
    for (let k = 0; k < 4; k++) { put(new THREE.ConeGeometry(.028, .07, 4), deep, 0, r * .95 - k * .01, -.03 - k * .1, 1, 1, 1.4, seg); for (const s of [-1, 1]) put(bead, k % 2 ? sandy : deep, s * r * .72, r * .6 - k * .008, -.05 - k * .1, .032, .02, .045, seg); }
    tail.push(seg); parent = seg;
  }
  const legs = [[-1, .55], [1, .55], [-1, -.55], [1, -.55]].map(([s, pz], i) => {
    const hip = addGroup(THREE, body, `${name} leg ${i}`, s * .4, -.06, pz);
    put(ball, hide, s * .03, 0, 0, .19, .18, .22, hip); put(drum(.17, .12, .48, 9), hide, s * .19, -.05, 0, 1, 1, 1, hip).rotation.z = s * 1.2;
    put(ball, hide, s * .39, -.12, .01, .13, .12, .13, hip); put(drum(.12, .08, .36, 9), dim, s * .41, -.28, .03, 1, 1, 1, hip); put(ball, dim, s * .43, -.46, .11, .13, .06, .15, hip);
    for (let k = 0; k < 6; k++) put(bead, k % 2 ? deep : sandy, s * (.1 + k * .058), .1 - k * .032, (k % 3 - 1) * .06, .045, .028, .05, hip);
    for (let k = -2; k <= 2; k++) {
      const x = s * .43 + k * .058, reach = .25 - Math.abs(k) * .025;
      put(drum(.022, .03, .16, 6), dim, x, -.485, reach - .03, 1, 1, 1, hip).rotation.set(Math.PI / 2, 0, -k * .2, 'YXZ');
      put(new THREE.ConeGeometry(.024, .13, 5), claw, x + k * .012, -.515, reach + .09, 1, 1, 1, hip).rotation.x = Math.PI * .62;
    }
    return { hip, s, phase: i === 0 || i === 3 ? 0 : Math.PI };
  });
  const react = createReaction(() => sound('hiss'), { duration: 2.6 }), hit = createHitBox(THREE, object, { y: .7, radius: 1.15, name: `${name} hit area` });
  let time = x + z, stride = 0, walked = 0, lifted = 0;
  const dragon = {
    id, object, hit, size, onTap: react.onTap,
    /** `walk` 0..1 the gait, `look` 0..1 raises the head and tastes the air. */
    walk: 0, look: 0,
    update(dt) {
      time += dt; const amount = react.step(dt); walked = approach(walked, dragon.walk, dt * 2.5); lifted = approach(lifted, Math.max(amount, dragon.look), dt * 1.8); stride += dt * 5.2 * walked;
      for (const { hip, s, phase } of legs) { const swing = Math.sin(stride + phase); hip.rotation.y = -s * .5 * swing * walked; hip.rotation.z = s * .26 * Math.max(0, Math.cos(stride + phase)) * walked; }
      body.rotation.y = .09 * Math.sin(stride) * walked; body.position.y = .58 + .012 * Math.sin(time * 2) + .06 * lifted;
      neck.rotation.x = -.62 * lifted; neck.rotation.y = -.14 * Math.sin(stride) * walked + .25 * Math.sin(time * .7) * (1 - walked); head.rotation.x = .45 * lifted; head.rotation.y = .3 * Math.sin(time * 1.1) * lifted;
      tail.forEach((seg, i) => { seg.rotation.y = (.07 + .12 * walked) * Math.sin(stride - i * .9 + 1) + .05 * Math.sin(time * 1.3 - i * .7) + .16 * amount * Math.sin(time * 4 - i * .8); });
      const flick = Math.max(0, Math.sin(time * (2 + 3 * lifted))), long = flick * flick * (.35 + .65 * Math.max(lifted, walked)); tongue.visible = long > .03; tongue.scale.set(1, 1, Math.max(.03, long));
    },
    reset() { react.reset(); time = x + z; stride = walked = lifted = 0; dragon.walk = dragon.look = 0; object.position.set(x, 0, z); object.rotation.set(0, yaw, 0); dragon.update(0); },
  };
  dragon.update(0);
  return dragon;
}
