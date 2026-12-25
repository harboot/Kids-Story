import { addGroup } from '../../core/geometry.js';
import { TAU, shapeOf } from './props.js';

// Apple blossom: five round petals, white with a blush of pink.
/** One petal, 1 long, from the middle outward (+z), cupped a little. `blush` tints its rim. */
export function petalShape(THREE, blush = 0xff9cc0) {
  const LONG = 6, WIDE = 6, corners = [], colors = [], color = new THREE.Color(), white = new THREE.Color(0xfffafa), pink = new THREE.Color(blush), green = new THREE.Color(0xdcecb0);
  const at = (i, k) => { const u = i / LONG, v = k / WIDE * 2 - 1, wide = .56 * Math.sin(Math.PI * (.1 + .78 * u)) ** .75; return [v * wide, .2 * u * u + .13 * v * v * u, u * (1 - .1 * v * v) - (Math.abs(v) < .2 && i === LONG ? .05 : 0)]; };
  for (let i = 0; i < LONG; i++) for (let k = 0; k < WIDE; k++) for (const face of [[[i, k], [i + 1, k], [i + 1, k + 1]], [[i, k], [i + 1, k + 1], [i, k + 1]]]) for (const [a, b] of face) { corners.push(at(a, b)); const u = a / LONG, side = Math.abs(b / WIDE * 2 - 1); color.copy(white).lerp(pink, Math.max(0, u - .35) * 1.1 * (.5 + .5 * side)).lerp(green, a ? 0 : .7); colors.push(color.r, color.g, color.b); }
  const shape = shapeOf(THREE, corners); shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); return shape;
}

/** A whole small blossom in one shape, facing up, for hundreds of instances. */
export function flowerShape(THREE) {
  const positions = [], colors = [], color = new THREE.Color(), at = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const add = (tint, x, y, z, sx, sy, sz, turn = 0) => { const ball = new THREE.IcosahedronGeometry(1, 0).attributes.position; for (let i = 0; i < ball.count; i++) { at.fromBufferAttribute(ball, i); const pale = at.z > .4 ? tint : 0xfff8f8; at.set(at.x * sx + x, at.y * sy + y, at.z * sz + z).applyAxisAngle(up, turn); positions.push(at.x, at.y, at.z); color.set(pale); colors.push(color.r, color.g, color.b); } };
  for (let i = 0; i < 5; i++) add(0xffa8c8, 0, .06, .56, .36, .1, .46, i / 5 * TAU); add(0xffd23c, 0, .1, 0, .2, .16, .2);
  for (let i = colors.length - 180; i < colors.length; i += 3) { color.set(0xffd23c); colors[i] = color.r; colors[i + 1] = color.g; colors[i + 2] = color.b; }
  const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); shape.computeVertexNormals(); return shape;
}

export const petalLook = THREE => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });

/** A big blossom to stand on, the top of its heart at [x, y, z]. `open` 0 a bud .. 1 open, `shed` 0..1: the petals fall off; `size` 0 (nothing) .. 1. */
export function createBlossom(THREE, parent, kit, { name = 'Big blossom', at: [x, y, z], reach = 2, yaw = 0 }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, name, x, y, z, yaw), heart = addGroup(THREE, object, 'Blossom heart'), shape = petalShape(THREE), look = petalLook(THREE);
  mesh(new THREE.CylinderGeometry(.5, .3, .3, 12), matte(0xc8dc7a), 0, -.15, 0, 1, 1, 1, heart); mesh(round, matte(0x7cb050), 0, -.36, 0, .4, .3, .4, object);
  for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, r = .56 + .1 * (i % 2), stem = addGroup(THREE, heart, 'Blossom stamen', Math.sin(a) * r * .8, -.12, Math.cos(a) * r * .8, a); mesh(new THREE.CylinderGeometry(.018, .024, .4, 4).translate(0, .2, 0), matte(0xfff4d0), 0, 0, 0, 1, 1, 1, stem).rotation.x = .5; mesh(round, matte(0xffc42a), 0, .37, .22, .085, .075, .085, stem); }
  for (let i = 0; i < 5; i++) mesh(round, matte(0x74a84a), Math.sin(i / 5 * TAU + .6) * .6, -.3, Math.cos(i / 5 * TAU + .6) * .6, .2, .05, .42, object).rotation.y = i / 5 * TAU + .6;
  const petals = Array.from({ length: 5 }, (_, i) => { const side = addGroup(THREE, object, 'Blossom side', 0, 0, 0, i / 5 * TAU), hinge = addGroup(THREE, side, 'Blossom petal', 0, -.12, .3); mesh(shape, look, 0, 0, 0, reach - .3, reach - .3, reach - .3, hinge).name = 'Petal'; return { hinge, i }; });
  let time = 0;
  const blossom = {
    object, heart, open: 1, shed: 0, size: 1,
    update(dt) {
      time += dt; object.visible = blossom.size > .005; object.scale.setScalar(Math.max(.001, blossom.size)); const k = blossom.open * blossom.open * (3 - 2 * blossom.open);
      for (const { hinge, i } of petals) { const f = Math.max(0, Math.min(1, blossom.shed * 1.6 - i * .15)), s = Math.max(.001, (.35 + .65 * k) * (1 - f)); hinge.rotation.x = -1.35 + 1.25 * k + .015 * Math.sin(time + i * 2) + .9 * f; hinge.position.set(0, -.12 - 3 * f * f, .3 + 1.6 * f); hinge.scale.setScalar(s); hinge.visible = s > .01; }
    },
    reset() { time = 0; blossom.open = 1; blossom.shed = 0; blossom.size = 1; blossom.update(0); },
  };
  blossom.reset();
  return blossom;
}

/** An apple with its middle at [x, y, z]; `ripe` 0 (nothing) .. 1 (big and red), `drop` lowers it. */
export function createApple(THREE, parent, kit, { at: [x, y, z], radius }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, parent, 'Apple', x, y, z), body = addGroup(THREE, object, 'Apple body'), green = new THREE.Color(0xa8d040), red = new THREE.Color(0xf0382e), skin = new THREE.MeshLambertMaterial({ color: 0xf0382e }); skin.userData.recolors = true;
  const outline = [[0, -.8], [.28, -.92], [.62, -.72], [.92, -.22], [1, .22], [.86, .66], [.5, .88], [.16, .78], [0, .6]].map(p => new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(new THREE.SplineCurve(outline).getPoints(20), 24), skin, 0, 0, 0, 1, 1, 1, body).name = 'Apple skin'; mesh(new THREE.CylinderGeometry(.05, .07, .5, 6), matte(0x7a4e30), .04, .86, 0, 1, 1, 1, body).rotation.z = -.2; mesh(round, matte(0x6ab84a), .4, 1.02, 0, .34, .05, .19, body).rotation.z = .25; mesh(round, matte(0xffffff), -.5, .52, .6, .1, .16, .06, body).rotation.set(-.4, -.6, .3);
  const apple = { object, ripe: 1, drop: 0, wobble: 0, update() { const s = Math.max(.001, radius * apple.ripe); object.visible = apple.ripe > .02; object.position.y = y - apple.drop; body.scale.set(s * (1 + .5 * apple.wobble), s * (1 - .5 * apple.wobble), s * (1 + .5 * apple.wobble)); skin.color.copy(green).lerp(red, Math.max(0, Math.min(1, (apple.ripe - .35) / .6))); }, reset() { apple.ripe = 1; apple.drop = apple.wobble = 0; apple.update(); } };
  apple.reset(); return apple;
}
