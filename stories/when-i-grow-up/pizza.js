import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createInstances } from './ambient.js';

// The chef's dough, pizza and juggling tomatoes (scene 7).
const RED = 0xf0483a, GREEN = 0x4aa84a, OLIVE = 0x4a3a58, YELLOW = 0xffd84a, WHITE = 0xfff4e0;
const ring = (n, r, turn, paint, size) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + turn; return [Math.sin(a) * r, Math.cos(a) * r, paint[i % paint.length], size]; });
/** Three ways to lay the 24 toppings: x, z, colour, size. */
export const TOPPINGS = Object.freeze({
  classic: [...ring(7, .3, 0, [RED], 1.15), ...ring(12, .5, .2, [GREEN, WHITE, OLIVE], .8), ...ring(4, .12, .6, [YELLOW, GREEN], .75), [0, 0, RED, .9]],
  smile: [[-.2, -.16, OLIVE, 1.35], [.2, -.16, OLIVE, 1.35], [0, .02, RED, 1.1], ...Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * .28; return [Math.sin(a) * .36, Math.cos(a) * .36, RED, .8]; }), ...Array.from({ length: 12 }, (_, i) => { const a = Math.PI + (i - 5.5) * .21; return [Math.sin(a) * .54, Math.cos(a) * .54, i % 2 ? GREEN : YELLOW, .85]; })],
  heart: Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [.029 * 16 * Math.sin(a) ** 3, -.029 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), i % 3 ? RED : YELLOW, .85]; }),
});

export function createPizza(THREE, scene, kit, { x, y, z }) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Pizza', x, y, z), pale = new THREE.Color(0xf8e8c8), golden = new THREE.Color(0xe0a050), color = new THREE.Color();
  const dough = new THREE.MeshLambertMaterial({ color: 0xe0a050, flatShading: true }), cheese = new THREE.MeshLambertMaterial({ color: 0xffd870, flatShading: true });
  const named = (name, geometry, material, at) => { const m = mesh(geometry, material, 0, at, 0, 1, 1, 1, object); m.name = name; return m; };
  named('Pizza base', new THREE.CylinderGeometry(.64, .62, .05, 28), dough, .025); named('Pizza rim', new THREE.TorusGeometry(.62, .055, 7, 28).rotateX(Math.PI / 2), dough, .055); const sauce = named('Sauce', new THREE.CylinderGeometry(.57, .57, .02, 26), matte(0xd8402c), .055), melt = named('Cheese', new THREE.CylinderGeometry(.53, .55, .02, 11), cheese, .068);
  const bits = createInstances(THREE, object, 'Toppings', new THREE.CylinderGeometry(.075, .075, .035, 9), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 24), matrix = new THREE.Matrix4();
  const pizza = {
    object, /** Sauce and cheese 0..1, toppings dancing down 0..1, raw to baked 0..1, the picture they make. */ spread: 1, fall: 1, baked: 1, size: 1, layout: 'classic',
    update() {
      object.visible = pizza.size > .01; object.scale.setScalar(Math.max(.01, pizza.size)); dough.color.copy(pale).lerp(golden, pizza.baked); cheese.color.copy(color.set(0xfff4c8)).lerp(color.set(0xffc850), pizza.baked);
      const s = Math.max(.01, smooth(pizza.spread * 1.6)), c = Math.max(.01, smooth(pizza.spread * 1.6 - .6)); sauce.scale.set(s, 1, s); melt.scale.set(c, 1, c); sauce.visible = s > .02; melt.visible = c > .02;
      TOPPINGS[pizza.layout].forEach(([bx, bz, paint, size], i) => { const u = Math.max(0, Math.min(1, pizza.fall * 1.65 - i / 24 * .65)), down = smooth(u), left = 1 - down, a = left * 4.5, wide = 1 + left * 1.4, scale = Math.max(.001, smooth(u * 5)) * size; bits.setMatrixAt(i, matrix.makeScale(scale, scale, scale).setPosition((bx * Math.cos(a) + bz * Math.sin(a)) * wide, .09 + left * 2.3 + .12 * left * Math.sin(u * 14 + i), (bz * Math.cos(a) - bx * Math.sin(a)) * wide)); bits.setColorAt(i, color.set(paint)); });
      bits.instanceMatrix.needsUpdate = bits.instanceColor.needsUpdate = true;
    },
    reset() { Object.assign(pizza, { spread: 1, fall: 1, baked: 1, size: 1, layout: 'classic' }); object.position.set(x, y, z); object.rotation.y = 0; pizza.update(); },
  };
  pizza.reset();
  return pizza;
}

/** The flying dough: a soft disc that spins, wobbles and grows; `width` is its radius. */
export function createDough(THREE, scene, kit) {
  const object = kit.mesh(new THREE.CylinderGeometry(1, .94, .07, 11), kit.matte(0xf8e8c8), 0, 0, 0, 1, 1, 1, scene); object.name = 'Dough';
  return { object, show(width, x, y, z, spin) { object.visible = width > .01; object.position.set(x, y, z); object.scale.set(Math.max(.01, width), 1, Math.max(.01, width)); object.rotation.set(.13 * Math.sin(spin * .8), spin, .13 * Math.cos(spin * .8)); } };
}

/** Three tomatoes in the air: `phase` runs on, `size` 0..1; they go from hand to hand (half a metre apart) round (x, y, z). */
export function createJuggle(THREE, scene, kit) {
  const bits = createInstances(THREE, scene, 'Juggled tomatoes', new THREE.IcosahedronGeometry(.16, 1), kit.matte(RED), 3), stems = createInstances(THREE, scene, 'Tomato stems', new THREE.IcosahedronGeometry(.07, 0), kit.matte(GREEN), 3), matrix = new THREE.Matrix4();
  return { bits, show(size, phase, x, y, z) { bits.visible = stems.visible = size > .01; for (let i = 0; i < 3; i++) { const u = (phase + i / 3) % 1, there = u < .5, p = there ? u * 2 : u * 2 - 1, side = (there ? -1 : 1) * (1 - 2 * p), px = x + side * .36, py = y + 1.55 * 4 * p * (1 - p), s = Math.max(.01, size); bits.setMatrixAt(i, matrix.makeScale(s, s * .9, s).setPosition(px, py, z)); stems.setMatrixAt(i, matrix.makeScale(s, s * .5, s).setPosition(px, py + .15 * s, z)); } bits.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = true; } };
}
