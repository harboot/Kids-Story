import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, arc, createInstances, lambert, lerp, shapesOf } from './props.js';

// The buns that roll away and the lights of the three magic words (scene 4).
const SPOTS = [[-2.3, 1.9], [-1.5, 2.3], [-1, 1.5], [-.4, 2.3], [.5, 1.7], [1.1, 2.3], [1.9, 1.7], [2.5, 2.2], [3.4, 1.4]];
const R = .2, part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
/**
 * Nine buns: in the basket on the table, over the street from `roll`, and between the two
 * times of `collect` one after another in an arc into the crate. `basket` and `crate` are [x, y, z].
 */
export function createBuns(THREE, scene, { basket: [bx, by, bz], crate: [cx, cz], roll, collect }) {
  const ball = new THREE.SphereGeometry(1, 14, 10), crust = createInstances(THREE, scene, 'Buns', ball, lambert(THREE, 0xffffff, { flatShading: false }), SPOTS.length), top = createInstances(THREE, scene, 'Bun tops', ball, lambert(THREE, 0xffd890, { flatShading: false }), SPOTS.length);
  SPOTS.forEach((_, i) => crust.color(i, [0xe09a48, 0xd88a3a, 0xe8a858][i % 3]));
  const step = (collect[1] - collect[0] - .75) / (SPOTS.length - 1), up = new THREE.Vector3(), axis = new THREE.Vector3(1, 0, 0);
  return {
    show(t) {
      SPOTS.forEach(([sx, sz], i) => {
        const a = i * 2.4, r = i < 5 ? .24 : .12, px = bx + Math.sin(a) * r, pz = bz + Math.cos(a) * r, py = by + (i < 5 ? .3 : .5), p = part(t, roll + i * .05, roll + 1.6 + i * .06), u = 1 - (1 - p) ** 2, v = 1 - u;
        // over the front edge of the table, then in a curve to its spot
        let x = v * v * px + 2 * v * u * -1.75 + u * u * sx, z = v * v * pz + 2 * v * u * 1 + u * u * sz, y = R + (py - R) * (1 - smooth((u - .1) / .22)) + arc((u - .32) / .22, .28);
        const c = part(t, collect[0] + i * step, collect[0] + i * step + .75), e = smooth(c), b = i * 2.4, q = i < 6 ? .27 : .12;
        x = lerp(x, cx + Math.sin(b) * q, e); z = lerp(z, cz + Math.cos(b) * q, e); y = lerp(y, i < 6 ? .36 : .56, e) + arc(c, 1.5);
        const turn = u * 9 * (1 - e); crust.put(i, [x, y, z], [R, R * .86, R], [turn, 0, 0]);
        up.set(0, R * .3, 0).applyAxisAngle(axis, turn); top.put(i, [x + up.x, y + up.y, z + up.z], [R * .74, R * .62, R * .74], [turn, 0, 0]);
      });
    },
  };
}

/** The bun that the baker gives to Momo, fresh and big; its middle is the origin. */
export function createWarmBun(THREE, scene, kit) {
  const bun = addGroup(THREE, scene, 'Warm bun'), { ball } = shapesOf(THREE, kit)(bun); ball(0xe09a48, 0, 0, 0, .3, .24, .3); ball(0xf4b860, 0, .07, 0, .25, .19, .25);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .17 * Math.sqrt((i + .5) / 9); ball(0xfff6dc, Math.sin(a) * r, .245 - r * r * 1.6, Math.cos(a) * r, .025, .015, .035); }
  return bun;
}

const TINTS = Object.freeze({ please: [0xffd24a, 0xfff0a0], sorry: [0xff6f91, 0xffb0c4], thanks: [0xa98af0, 0xffd24a] });
/** Outlines about 2 wide, their middle at the origin. */
function outline(THREE, word) {
  const shape = new THREE.Shape();
  if (word === 'sorry') { shape.moveTo(0, -.95); shape.bezierCurveTo(-.5, -.5, -1.05, -.15, -1.05, .35); shape.bezierCurveTo(-1.05, .95, -.25, 1.05, 0, .5); shape.bezierCurveTo(.25, 1.05, 1.05, .95, 1.05, .35); shape.bezierCurveTo(1.05, -.15, .5, -.5, 0, -.95); return shape; }
  const n = word === 'please' ? 10 : 60; for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = word === 'please' ? (i % 2 ? .52 : 1.05) : .72 + .33 * Math.abs(Math.cos(a * 3)); shape[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  return shape;
}
/** One light for each word: a star (please), a heart (sorry), a flower (thanks), and small ones that drift round Momo. */
export function createWords(THREE, scene) {
  const small = 18; let time = 0;
  const words = Object.fromEntries(Object.entries(TINTS).map(([word, [tint, inner]]) => {
    const form = depth => new THREE.ExtrudeGeometry(outline(THREE, word), { depth, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, -depth / 2);
    const glow = color => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .55 }), big = addGroup(THREE, scene, `Word ${word}`), add = (geometry, color, z, s) => { const part = new THREE.Mesh(geometry, glow(color)); part.name = `${word} light`; part.position.z = z; part.scale.setScalar(s); big.add(part); };
    add(form(.24), tint, 0, 1); add(word === 'thanks' ? new THREE.SphereGeometry(.36, 14, 10) : form(.16), inner, .16, word === 'thanks' ? .9 : .6);
    const drift = createInstances(THREE, scene, `Small ${word}`, form(.2), new THREE.MeshBasicMaterial({ color: 0xffffff }), small); for (let i = 0; i < small; i++) drift.color(i, word === 'thanks' ? [0xa98af0, 0xff8fb4, 0xffd24a, 0x7ac4f4][i % 4] : i % 2 ? tint : inner);
    return [word, { big, drift }];
  }));
  const api = {
    /** The big light of `word` at [x, y, z], size 0..1 (hidden at 0), turned by `turn`; `amount` small ones drift round [x, z]. */
    show(word, size = 0, [x, y, z] = [0, 0, 0], turn = 0, amount = 0) {
      for (const [name, { big, drift }] of Object.entries(words)) {
        const mine = name === word; big.visible = mine && size > .02; drift.mesh.visible = mine && amount > .02;
        if (big.visible) { big.position.set(x, y, z); big.scale.setScalar(size); big.rotation.z = turn; }
        if (drift.mesh.visible) for (let i = 0; i < small; i++) { const u = (time * .16 + i / small) % 1, a = i * 2.4 + time * .5, r = 1.65 + .5 * Math.sin(i * 1.7); drift.put(i, [x + Math.sin(a) * r, .3 + 3.6 * u, z * .3 + Math.cos(a) * r * .8], Math.max(.0001, (.1 + .05 * (i % 3)) * amount * Math.min(1, Math.sin(Math.PI * u) * 3)), [0, .5 * Math.sin(time + i), .4 * Math.sin(time * 1.3 + i)]); }
      }
    },
    update(dt) { time += dt; },
    reset() { time = 0; api.show(null); },
  };
  return api;
}
