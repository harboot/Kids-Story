import { addGroup } from '../../core/geometry.js';
import { createSea } from './harbour.js';
import { TAU, chance, createInstances, lambert, lerp, shapeOf, shapesOf } from './props.js';

// The deck of the Santa María in the middle of the ocean, from a golden evening to a starry
// night. `setNight(0…1)` turns the sky, the lights and the stars; `setLand(0…1)` raises the
// dark shore on the horizon.
export const DECK = Object.freeze({ half: 10, back: -11, front: 11, sea: -1.7 });
export const MASTS = Object.freeze({ lookout: Object.freeze([-4.4, -5]), main: Object.freeze([1.5, -10]), top: 4.4 });
const SKY = [[0xffc890, 0x1c2a55], [0xc8a0c8, 0x14204a], [0x5a78c0, 0x080e2c]];

export function createDeck(THREE, scene, kit, lights) {
  const { mesh, matte } = kit, group = addGroup(THREE, scene, 'Santa Maria deck'), own = shapesOf(THREE, kit)(group);
  const sea = createSea(THREE, scene, { edge: 90, level: DECK.sea });
  const PLANKS = [0xc08a54, 0xb37c48, 0xcc9660], { half, back, front } = DECK, WOOD = 0x7a4a2c;
  for (let i = 0; i < 20; i++) own.box(PLANKS[i % 3], -half + .5 + i, -.12, (back + front) / 2, .97, .2, front - back);
  own.box(0x6a3a22, 0, -1.1, (back + front) / 2, half * 2 + .3, 1.8, front - back + .3);
  // Low rails all round, so the sea is always in sight.
  const rail = (x, z, w, d) => { own.box(WOOD, x, .72, z, w, .14, d); own.box(0xd8452e, x, .1, z, w, .2, d); };
  for (const s of [-1, 1]) {
    rail(s * half, (back + front) / 2, .24, front - back); for (let z = back + .5; z < front; z += 1.1) own.pipe(WOOD, s * half, .4, z, .08, .1, .6, 6);
    rail(0, s < 0 ? back : front, half * 2, .24); for (let x = -half + .6; x < half; x += 1.1) own.pipe(WOOD, x, .4, s < 0 ? back : front, .08, .1, .6, 6);
  }
  // The great mast behind, its sail with the red cross filled by the wind.
  const [mx, mz] = MASTS.main;
  own.pipe(WOOD, mx, 4.6, mz, .2, .28, 9.2, 8); for (const y of [8.2, 3]) own.box(WOOD, mx, y, mz + .25, 7.6, .18, .18);
  const sheet = new THREE.PlaneGeometry(7, 5, 10, 6), at = sheet.attributes.position;
  for (let i = 0; i < at.count; i++) at.setZ(i, .7 * Math.cos(at.getX(i) / 7 * Math.PI) * Math.cos(at.getY(i) / 5 * Math.PI * .7));
  sheet.computeVertexNormals();
  mesh(sheet, lambert(THREE, 0xfff0d0, { side: THREE.DoubleSide, emissive: 0x2a2418 }), mx, 5.6, mz + .3, 1, 1, 1, group).name = 'Great sail';
  own.box(0xc4302a, mx, 5.6, mz + 1.08, .5, 3, .05); own.box(0xc4302a, mx, 6, mz + 1.08, 3, .5, .05);
  // The lookout's mast and its basket.
  const [lx, lz] = MASTS.lookout;
  own.pipe(WOOD, lx, 3.6, lz, .14, .2, 7.2, 8); own.pipe(0x9a6238, lx, MASTS.top, lz, .75, .6, .16, 12); own.pipe(0xf0c860, lx, MASTS.top + .62, lz, .78, .78, .08, 12);
  for (let i = 0; i < 8; i++) own.pipe(0x9a6238, lx + Math.sin(i / 8 * TAU) * .72, MASTS.top + .34, lz + Math.cos(i / 8 * TAU) * .72, .04, .04, .56, 5);
  const ropes = [[[lx, 7, lz], [-half, .7, lz - 2]], [[lx, 7, lz], [-half, .7, lz + 3]], [[mx, 9, mz], [half, .7, mz + 3]], [[mx, 9, mz], [-half, .7, mz + 1]]].flatMap(([a, b]) => { const o = .03; return [[a[0] - o, a[1], a[2]], [b[0] - o, b[1], b[2]], [b[0] + o, b[1], b[2]], [a[0] - o, a[1], a[2]], [b[0] + o, b[1], b[2]], [a[0] + o, a[1], a[2]]]; });
  mesh(shapeOf(THREE, ropes), lambert(THREE, 0x4a3324, { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, group);

  // The sky: one dome whose colours go from evening to night.
  const R = 95, geometry = new THREE.SphereGeometry(R, 24, 18), points = geometry.attributes.position, heights = Array.from({ length: points.count }, (_, i) => Math.max(0, points.getY(i) / R));
  const colors = new THREE.Float32BufferAttribute(new Float32Array(points.count * 3), 3); geometry.setAttribute('color', colors);
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const stars = addGroup(THREE, scene, 'Stars'), bright = createInstances(THREE, stars, 'Star field', new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), 160);
  for (let i = 0; i < 160; i++) { const a = chance(i + 3) * TAU, up = .1 + 1.2 * chance(i + 210), r = 88, s = .22 + .3 * chance(i + 71) ** 3; bright.put(i, [Math.sin(a) * Math.cos(up) * r, Math.sin(up) * r, Math.cos(a) * Math.cos(up) * r], [s, s, s]); }
  // The shore that Rodrigo sees: dark hills and a pale beach, with two small fires.
  const land = addGroup(THREE, scene, 'Far shore', -14, DECK.sea, -52), shore = shapesOf(THREE, kit)(land);
  shore.ball(0xf0e2c0, 0, 0, 0, 17, 1, 4); for (const [x, w, h] of [[-9, 8, 5], [0, 10, 7], [10, 7, 4]]) shore.ball(0x1f4a3a, x, 0, -2, w, h, 4);
  for (const x of [-4, 6]) mesh(new THREE.IcosahedronGeometry(.6, 0), new THREE.MeshBasicMaterial({ color: 0xffb040, fog: false }), x, 1.4, 2.6, 1, 1, 1, land);

  const a = new THREE.Color(), b = new THREE.Color(), tone = (target, day, night, n) => target.copy(a.set(day)).lerp(b.set(night), n);
  const c = new THREE.Color(), d = new THREE.Color();
  let night = -1;
  function setNight(n) {
    if (Math.abs(n - night) < 1e-4) return;
    night = n;
    heights.forEach((h, i) => {
      const [low, high, share] = h < .25 ? [SKY[0], SKY[1], h / .25] : [SKY[1], SKY[2], Math.min(1, (h - .25) / .55)];
      tone(c, low[0], low[1], n).lerp(tone(d, high[0], high[1], n), share); colors.setXYZ(i, c.r, c.g, c.b);
    });
    colors.needsUpdate = true;
    tone(scene.background, 0xffc890, 0x14204a, n); tone(scene.fog.color, 0xffc890, 0x1c2a55, n);
    tone(lights.hemisphere.color, 0xffe8d0, 0x9ab0f0, n); tone(lights.hemisphere.groundColor, 0x8a6a58, 0x3a3a5a, n); lights.hemisphere.intensity = lerp(2.1, 1.7, n);
    tone(lights.sun.color, 0xffb070, 0xbfd0ff, n); lights.sun.intensity = lerp(2.1, 1.5, n);
    stars.visible = n > .05; stars.scale.setScalar(lerp(1.06, 1, n));
  }
  let shown = 0;
  function setLand(k) { shown = k; land.visible = k > .001; land.scale.set(1, Math.max(.001, k), 1); }
  setNight(0); setLand(0);
  return { sea, setNight, setLand, get night() { return night; }, get land() { return shown; } };
}
