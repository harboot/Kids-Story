// The wide river of the valley: a winding course below the meadow, waves on the water and
// foam that the current carries along. Also the ground around it, one piece up to the horizon.
import { TAU, lerp } from './props.js';

export const WATER = -.6, BED_Y = -1.1;
export const BANK = Object.freeze({ half: 2.9, slope: .5 });
/** The line the river winds about. */
export const MID = -2.6;
/** The middle of the river at x: two bends on top of each other. */
export const riverZ = x => MID + .8 * Math.sin(x * .38) + .25 * Math.sin(x * 1.1 + 1);
/** The ground's height: 0 on land, down the bank into the river bed. */
export function groundHeight(x, z) {
  const u = (Math.abs(z - riverZ(x)) - BANK.half) / BANK.slope;
  return u >= 1 ? 0 : u <= 0 ? BED_Y : lerp(BED_Y, 0, u);
}

/** Grid lines, close together near the middle. */
const lines = steps => steps.reduce((all, [to, step]) => { while (all.at(-1) < to - step / 2) all.push(all.at(-1) + step); return all; }, [-40]);

export function createGround(THREE, parent) {
  const xs = lines([[-12, 3.5], [12, .5], [42, 3.5]]), rows = lines([[-12, 3.3], [-4.5, .9], [4.5, .25], [11, .9], [36, 2.8]]);
  const position = [], color = [], tint = new THREE.Color();
  // Rows follow the river's bends near the river, so the banks stay smooth.
  const at = (x, row) => { const z = MID + row + (riverZ(x) - MID) * Math.max(0, 1 - Math.max(0, Math.abs(row) - 4.5) / 3); return [x, groundHeight(x, z), z]; };
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < rows.length - 1; j++) {
    const a = at(xs[i], rows[j]), b = at(xs[i], rows[j + 1]), c = at(xs[i + 1], rows[j + 1]), d = at(xs[i + 1], rows[j]);
    for (const tri of [[a, b, c], [a, c, d]]) {
      const low = Math.min(...tri.map(p => p[1])), n = Math.abs(Math.sin(i * 12.9 + j * 4.7));
      tint.set(low < -.8 ? 0x8a7650 : low < -.02 ? (n > .5 ? 0xc9a466 : 0xbb945a) : n > .66 ? 0x86cc64 : n > .33 ? 0x7cc45c : 0x74bc55);
      for (const p of tri) { position.push(...p); color.push(tint.r, tint.g, tint.b); }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  mesh.name = 'Valley ground'; mesh.receiveShadow = true; parent.add(mesh);
  return mesh;
}

/** The water and its foam. `update(dt)` moves the waves and the current downstream (+x). */
export function createWater(THREE, parent) {
  const LONG = 220, ACROSS = 6, FROM = -40, TO = 42, WIDE = BANK.half + BANK.slope * .7, FOAM = 70, FLOW = 1.9;
  const water = new THREE.BufferGeometry(), points = new Float32Array((LONG + 1) * (ACROSS + 1) * 3), tints = new Float32Array(points.length), index = [];
  for (let i = 0; i < LONG; i++) for (let j = 0; j < ACROSS; j++) { const a = i * (ACROSS + 1) + j, b = a + ACROSS + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  water.setIndex(index); water.setAttribute('position', new THREE.BufferAttribute(points, 3)); water.setAttribute('color', new THREE.BufferAttribute(tints, 3));
  const foam = new THREE.BufferGeometry(), flecks = new Float32Array(FOAM * 6 * 3);
  foam.setAttribute('position', new THREE.BufferAttribute(flecks, 3));
  const meshes = [new THREE.Mesh(water, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })), new THREE.Mesh(foam, new THREE.MeshBasicMaterial({ color: 0xeafaff, side: THREE.DoubleSide }))];
  meshes[0].name = 'River water'; meshes[1].name = 'River foam';
  for (const mesh of meshes) { mesh.frustumCulled = false; parent.add(mesh); }
  const deep = new THREE.Color(0x2b84cc), light = new THREE.Color(0x7fd0f2), tint = new THREE.Color();
  const wave = (x, v, t) => WATER + .08 * Math.sin(x * 2.3 - t * 4.2 + v * 2.5) + .045 * Math.sin(x * 4.9 - t * 7 - v * 4);
  let time = 0;
  function draw() {
    for (let i = 0, k = 0; i <= LONG; i++) {
      const x = FROM + (TO - FROM) * i / LONG, middle = riverZ(x);
      for (let j = 0; j <= ACROSS; j++, k += 3) {
        const v = j / ACROSS * 2 - 1, y = wave(x, v, time);
        points[k] = x; points[k + 1] = y; points[k + 2] = middle + v * WIDE;
        tint.copy(deep).lerp(light, Math.max(0, Math.min(1, (y - WATER) * 5 + .35 + .2 * Math.abs(v))));
        tints[k] = tint.r; tints[k + 1] = tint.g; tints[k + 2] = tint.b;
      }
    }
    for (let i = 0; i < FOAM; i++) {
      // Each fleck drifts down the river and starts again upstream; the middle runs fastest.
      const v = Math.sin(i * 5.3) * .85, x = -18 + ((i * 7.7 + time * FLOW * (1.3 - .6 * Math.abs(v))) % 36), long = .22 + .2 * Math.abs(Math.sin(i * 2.1));
      const corner = (dx, dz) => [x + dx, wave(x + dx, v, time) + .035, riverZ(x + dx) + v * BANK.half + dz];
      const a = corner(-long, -.025), b = corner(-long, .025), c = corner(long, .025), d = corner(long, -.025);
      flecks.set([...a, ...b, ...c, ...a, ...c, ...d], i * 18);
    }
    water.attributes.position.needsUpdate = water.attributes.color.needsUpdate = foam.attributes.position.needsUpdate = true;
  }
  draw();
  return { update(dt) { time = (time + (dt > 0 ? dt : 0)) % (TAU * 100); draw(); }, reset() { time = 0; draw(); } };
}
