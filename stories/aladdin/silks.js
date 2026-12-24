import { smooth } from '../../core/story-timeline.js';
import { TAU, createInstances, lambert } from './props.js';

// The cloth that Aladdin makes dance: long silk ribbons, a big cloth with a golden star, and
// five balls of yarn. All are drawn from formulas, so they never jump.
export const SILK_COLORS = Object.freeze([0xf0406a, 0x22b8c8, 0xffb52e]);
const SEGMENTS = 64, WIDTH = .24;

/**
 * Three ribbons. `show(i, head, tail, time, end)` draws ribbon i between two places on its
 * way: 0..1 winds up round (0, 0) from his knees to over his head, 1..1.8 arcs on to `end`.
 * A ribbon with head equal to tail is hidden.
 */
export function createRibbons(THREE, scene) {
  const ribbons = SILK_COLORS.map((color, lane) => {
    const geometry = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array((SEGMENTS + 1) * 6), 3), index = [];
    for (let i = 0; i < SEGMENTS; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    geometry.setAttribute('position', at); geometry.setIndex(index);
    const mesh = new THREE.Mesh(geometry, lambert(THREE, color, { side: THREE.DoubleSide, emissive: new THREE.Color(color).multiplyScalar(.28) }));
    mesh.name = `Silk ribbon ${lane + 1}`; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
    return { mesh, at, lane };
  });
  const wind = (s, lane, time) => { // the way up round him
    const a = s * TAU * 1.9 + lane * TAU / 3 + time * 1.5, r = .6 + .72 * Math.sin(Math.PI * .88 * s);
    return [Math.sin(a) * r, .5 + 1.95 * s, Math.cos(a) * r];
  };
  const place = (s, lane, time, end) => {
    if (s <= 1 || !end) return wind(Math.min(1, s), lane, time);
    const u = Math.min(1, (s - 1) / .8), k = smooth(u), from = wind(1, lane, time);
    return from.map((v, i) => v + (end[i] - v) * k + (i === 1 ? .7 * Math.sin(Math.PI * u) : 0));
  };
  return {
    show(i, head, tail, time, end = null) {
      const { mesh, at, lane } = ribbons[i], long = head - tail; mesh.visible = long > .002;
      if (!mesh.visible) return;
      for (let n = 0; n <= SEGMENTS; n++) {
        const u = n / SEGMENTS, s = tail + long * u, [x, y, z] = place(s, lane, time, end), wave = .05 * Math.sin(s * 24 - time * 5);
        const w = WIDTH * smooth(Math.min(u, 1 - u) * 9) * Math.min(1, long * 5);
        at.setXYZ(n * 2, x - .2 * w + wave, y - .42 * w, z - .18 * w); at.setXYZ(n * 2 + 1, x + .2 * w + wave, y + .42 * w, z + .18 * w);
      }
      at.needsUpdate = true;
    },
    hide() { for (const { mesh } of ribbons) mesh.visible = false; },
  };
}

/** The big cloth: `show(open, y, time)`, from folded in his hands (0) to spread over his head (1). */
export function createCanopy(THREE, scene) {
  const N = 14, corners = [], colors = [], tint = new THREE.Color();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
    corners.push([(i + a) / N * 2 - 1, (j + b) / N * 2 - 1]);
    const x = (i + .5) / N * 2 - 1, z = (j + .5) / N * 2 - 1, edge = Math.max(Math.abs(x), Math.abs(z)), turn = Math.atan2(x, z), star = .3 + .24 * Math.abs(((turn / TAU * 8 + 8) % 1) * 2 - 1);
    tint.set(edge > .9 ? 0xffc93c : edge > .76 ? 0xf0406a : Math.hypot(x, z) < star ? 0xffd84a : 0x2a6fd0); colors.push(tint.r, tint.g, tint.b);
  }
  const geometry = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array(corners.length * 3), 3);
  geometry.setAttribute('position', at); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(geometry, lambert(THREE, 0xffffff, { vertexColors: true, side: THREE.DoubleSide, emissive: 0x30281c }));
  mesh.name = 'Star cloth'; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  return {
    show(open, y, time) {
      mesh.visible = open > .004;
      if (!mesh.visible) return;
      const k = smooth(open), half = .06 + 1.6 * k;
      corners.forEach(([u, v], i) => {
        const d = u * u + v * v, ripple = .09 * k * Math.sin(time * 2.6 + u * 3.1 + v * 2.2) + .05 * k * Math.sin(time * 3.7 - v * 4.4);
        at.setXYZ(i, u * half, y + .5 * k * (1 - d * .62) + ripple * (.35 + d), v * half + .5 * (1 - k));
      });
      at.needsUpdate = true;
    },
    hide() { mesh.visible = false; },
  };
}

const BALLS = 5, ROUND = 2.1, AIR = .7;
/** Five balls of yarn, thrown in a ring in front of `parent`: `show(amount, time)`. */
export function createYarn(THREE, parent) {
  const balls = createInstances(THREE, parent, 'Yarn balls', new THREE.IcosahedronGeometry(.13, 1), lambert(THREE, 0xffffff), BALLS), strands = createInstances(THREE, parent, 'Yarn strands', new THREE.TorusGeometry(.128, .012, 5, 16), lambert(THREE, 0xffffff), BALLS * 2);
  [0xf0406a, 0x22b8c8, 0xffb52e, 0x7cc458, 0x9a5ad0].forEach((color, i) => { balls.color(i, color); for (const n of [0, 1]) strands.color(i * 2 + n, new THREE.Color(color).lerp(new THREE.Color(0xffffff), .45)); });
  return {
    show(amount, time) {
      balls.mesh.visible = strands.mesh.visible = amount > .004;
      if (!balls.mesh.visible) return;
      for (let i = 0; i < BALLS; i++) {
        const u = (time / ROUND + i / BALLS) % 1, up = u < AIR, w = up ? u / AIR : (u - AIR) / (1 - AIR), x = up ? -.36 + .72 * w : .36 - .72 * w;
        const spot = [x, 1.22 + amount * (up ? 6 * w * (1 - w) : -.24 * w * (1 - w) * 2), .56], spin = time * 2 + i;
        balls.put(i, spot, amount, [spin, i, 0]); for (const n of [0, 1]) strands.put(i * 2 + n, spot, amount, [spin + n * 1.3, i + n * 1.6, 0]);
      }
    },
  };
}

/** Coins that hop from one hand to another: `show(u, from, to)`, u from 0 to 1. */
export function createCoins(THREE, scene) {
  const many = 5, coins = createInstances(THREE, scene, 'Coins', new THREE.CylinderGeometry(.075, .075, .022, 14).rotateX(Math.PI / 2), lambert(THREE, 0xffd23a, { emissive: 0x5a3c00 }), many);
  return {
    show(u, from, to) {
      coins.mesh.visible = u > 0 && u < 1;
      if (!coins.mesh.visible) return;
      for (let i = 0; i < many; i++) { const w = Math.max(0, Math.min(1, u * 1.6 - i * .15)); coins.put(i, from.map((v, n) => v + (to[n] - v) * w + (n === 1 ? 2.2 * w * (1 - w) : 0)), Math.max(.0001, Math.min(1, 8 * w * (1 - w))), [0, w * 7 + i, 0]); }
    },
  };
}
