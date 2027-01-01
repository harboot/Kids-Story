import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { leafBall } from './farm-land.js';

export const STALK_HEIGHT = 13.7;
export const BEAN_PATCH = Object.freeze({ x: 2.25, z: -1.8 });

export function beanstalkPoint(THREE, y, offset = 0) {
  return new THREE.Vector3(
    .48 * Math.sin(y * .51) + Math.sin(y * 1.8 + offset) * .22,
    y,
    .36 * Math.sin(y * .57) + Math.cos(y * 1.8 + offset) * .22,
  );
}

/** A tube along `path` whose thickness is `radius(t)`, with lengthwise grooves. */
export function growingTube(THREE, path, rings, sides, radius) {
  const tube = new THREE.TubeGeometry(path, rings, 1, sides, false), at = tube.attributes.position, middle = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    path.getPointAt(i / rings, middle);
    for (let k = 0; k <= sides; k++) {
      const n = i * (sides + 1) + k;
      p.fromBufferAttribute(at, n).sub(middle).multiplyScalar(radius(i / rings) * (k % sides % 2 ? .93 : 1.05)).add(middle);
      at.setXYZ(n, p.x, p.y, p.z);
    }
  }
  tube.computeVertexNormals();
  return tube;
}

/**
 * A broad heart-shaped leaf 1.95 long that grows along +x from its stalk: it folds along
 * the middle, droops at the tip, and its light veins are in the vertex colours (multiplied
 * by the colour of its material).
 */
export function beanLeaf(THREE) {
  const LONG = 14, WIDE = 8, points = [], colors = [], index = [], tone = new THREE.Color();
  for (let i = 0; i <= LONG; i++) for (let j = 0; j <= WIDE; j++) {
    const u = i / LONG, v = j / WIDE * 2 - 1, half = .72 * Math.sin(Math.PI * Math.min(1, u ** .55)) ** .8, side = Math.abs(v);
    points.push(1.95 * u - .24 * side * side * (1 - u) * (u > 0 ? 1 : 0), .2 * Math.sin(Math.PI * u) - .42 * u * u + .2 * side * half - .05 * Math.sin(u * 22) * side * side, v * half);
    const vein = (u * 6.5 - side * 1.5 + 10) % 1;
    tone.set(j === WIDE / 2 ? 0xffffff : vein < .24 ? 0xe9efcb : side > .9 ? 0xb3c09a : 0xcbd5b2);
    colors.push(tone.r, tone.g, tone.b);
    if (i < LONG && j < WIDE) { const a = i * (WIDE + 1) + j; index.push(a, a + 1, a + WIDE + 1, a + 1, a + WIDE + 2, a + WIDE + 1); }
  }
  const leaf = new THREE.BufferGeometry();
  leaf.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  leaf.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  leaf.setIndex(index);
  leaf.computeVertexNormals();
  return leaf;
}
export const LEAF_GREENS = [0x8fc455, 0xa9d65a, 0x7db75e, 0xc0dc66];
export const leafCoat = (THREE, color) => new THREE.MeshLambertMaterial({ color, vertexColors: true, side: THREE.DoubleSide });

/** Curly tendrils, bean pods, blossoms: painted onto `paint` at `at`, pointing out along `yaw`. */
export function addTendril(THREE, paint, at, yaw, size = 1) {
  const curl = new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, j) => {
    const a = j * .5, r = .2 * (1 - j / 27);
    return new THREE.Vector3(.1 + j * .024 + r * Math.sin(a), .1 - r * Math.cos(a) * .9, .05 * Math.sin(a * .7));
  }));
  paint.add(growingTube(THREE, curl, 40, 5, t => .03 * (1 - .75 * t)), 0xb4d066, { at, turn: [0, yaw, 0], scale: [size, size, size] });
}
export function addPod(paint, ball, at, yaw, size = 1) {
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  paint.add(ball, 0x7fa843, { at: [at[0] + cos * .16 * size, at[1] - .3 * size, at[2] - sin * .16 * size], turn: [0, yaw, .22], scale: [.075 * size, .36 * size, .06 * size] });
  for (let k = 0; k < 4; k++) paint.add(ball, 0xa2c85a, { at: [at[0] + cos * (.19 + k * -.022) * size, at[1] - (.1 + k * .135) * size, at[2] - sin * (.19 + k * -.022) * size], scale: [.07 * size, .075 * size, .07 * size] });
}
export function addBlossom(paint, ball, at, yaw, color = 0xf6d3e2) {
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  for (let k = 0; k < 5; k++) { const a = k * 1.257; paint.add(ball, color, { at: [at[0] + cos * .06 - sin * Math.sin(a) * .09, at[1] + Math.cos(a) * .09, at[2] - sin * .06 - cos * Math.sin(a) * .09], turn: [0, yaw, 0], scale: [.04, .065, .065] }); }
  paint.add(ball, 0xf5c84e, { at: [at[0] + cos * .1, at[1], at[2] - sin * .1], scale: [.045, .045, .045] });
}

export function createStalkCloudBank(THREE, scene) {
  const clouds = addGroup(THREE, scene, 'Cloud bank over the beanstalk', BEAN_PATCH.x, STALK_HEIGHT - .36, BEAN_PATCH.z), paint = createPainter(THREE), puff = new THREE.IcosahedronGeometry(1, 2);
  const shade = (x, y) => (y < -.35 ? 0xd9d3e2 : y < .15 ? 0xf3eef0 : 0xffffff);
  for (const [x, y, z, sx, sy, sz] of [
    [0, .1, 0, 2.5, 1.37, 2.02], [-1.85, -.16, .14, 1.8, .86, 1.35],
    [1.88, -.11, -.15, 1.71, .95, 1.47], [-.67, .61, -.48, 1.41, 1.17, 1.31],
    [1.01, .26, .7, 1.46, .97, 1.29], [-3.03, -.19, .23, 1.27, .61, 1.09],
    [3.01, -.29, .08, 1.13, .55, 1.11], [.31, -.32, -1.07, 1.65, .74, 1.14],
    [-1.3, .1, 1.05, 1.2, .8, .9], [.5, 1.05, -.2, 1.1, .75, 1], [-4, -.4, .1, .8, .36, .7], [3.95, -.45, -.2, .75, .33, .7],
  ]) paint.add(puff, shade, { at: [x, y, z], scale: [sx, sy, sz] });
  paint.mesh('Heaped cloud', clouds);
  return clouds;
}

/** `height`, `leafCount` and `leafGap` give a shorter stalk (in AR); the story uses the defaults. */
export function createBeanstalk(THREE, scene, kit, x, z, { height: stalkHeight = STALK_HEIGHT, leafCount = 11, leafGap = 1.24 } = {}) {
  const object = addGroup(THREE, scene, 'Beanstalk roots', x, 0, z);
  const { matte, box } = kit, ball = new THREE.IcosahedronGeometry(1, 1), mesh = kit.mesh;
  const stalk = addGroup(THREE, object, 'Growing beanstalk');

  // A bed of dark soil, heaped and full of clods.
  const bed = createPainter(THREE);
  bed.add(new THREE.IcosahedronGeometry(1, 2), (px, py, pz) => pickTone([0x7d5638, 0x906343, 0xa0714e], hash2(Math.round(px * 9), Math.round(pz * 9 + py * 5))), { at: [0, -.01, 0], scale: [.95, .15, .76] });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .35 + .68 * ((i * .37) % 1), size = .035 + .05 * ((i * .61) % 1); bed.add(ball, pickTone([0x6b4630, 0x9a6b47, 0x835a3c], hash2(i, 2)), { at: [Math.cos(a) * r, .13 * (1 - r * .75) + .02, Math.sin(a) * r * .8], turn: [i, i, 0], scale: [size * 1.3, size, size] }); }
  bed.mesh('Bean patch', object, { flatShading: true });

  // Three stems wound round each other, thick at the foot, with roots, pods, blossoms and curls.
  const stem = createPainter(THREE), axis = (y, offset) => beanstalkPoint(THREE, y, offset), steps = Math.round(stalkHeight * 5.6);
  const line = move => new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const y = stalkHeight * i / 47, p = axis(y); move?.(p, y); return p; }));
  const thick = t => .3 - .08 * t + .16 * Math.max(0, 1 - t * stalkHeight / 1.3) ** 2;
  stem.add(growingTube(THREE, line(), steps, 9, thick), (px, py, pz) => pickTone([0x4f7f38, 0x5d8f3e, 0x6b9f46], hash2(Math.round(py * 2.3), Math.round(px * 7 + pz * 5))));
  for (const [turn, tone, size] of [[0, 0x8fb653, .125], [Math.PI * .95, 0x74a24a, .15]])
    stem.add(growingTube(THREE, line((p, y) => { const a = y * 1.9 + turn, r = .3 + .05 * Math.sin(y * 3); p.x += Math.cos(a) * r; p.z += Math.sin(a) * r; }), steps, 6, t => size * (1 - .35 * t) + .05 * Math.max(0, 1 - t * 9)), tone);
  for (let k = 0; k < 7; k++) {
    const a = k * .9 + .3, r = .8 + .28 * hash2(k, 6), out = [[.1, .42], [.34, .3], [.62, .17], [r, .02], [r + .18, -.1]].map(([d, y]) => new THREE.Vector3(Math.cos(a + d * .3) * d, y, Math.sin(a + d * .3) * d * .85));
    stem.add(growingTube(THREE, new THREE.CatmullRomCurve3(out), 9, 6, t => .13 * (1 - .8 * t)), k % 2 ? 0x6b8f45 : 0x7c7a48);
  }
  for (let k = 0; k * .9 + 1.5 < stalkHeight - .6; k++) {
    const y = 1.5 + k * .9, yaw = k * 2.2 + .5, p = axis(y), spot = [p.x + Math.cos(yaw) * .36, y, p.z - Math.sin(yaw) * .36];
    if (k % 3 === 0) addTendril(THREE, stem, spot, yaw, 1.15);
    else if (k % 3 === 1) addPod(stem, ball, spot, yaw);
    else addBlossom(stem, ball, spot, yaw, k % 2 ? 0xfbe9f0 : 0xf3bcd2);
  }
  const wound = stem.mesh('Wound stems', stalk).geometry.attributes.position;
  for (let i = 0; i < wound.count; i++) if (wound.getY(i) < -.12) wound.setY(i, -.12); // the leaning foot stays in its soil

  const shape = beanLeaf(THREE), coats = LEAF_GREENS.map(color => leafCoat(THREE, color));
  const leaves = Array.from({ length: leafCount }, (_, i) => {
    const height = .62 + i * leafGap, p = axis(height);
    const anchor = addGroup(THREE, stalk, 'Beanstalk leaf anchor', p.x, p.y, p.z, .45 + i * 2.4);
    const leaf = addGroup(THREE, anchor, 'Beanstalk leaf', .16, 0, 0), blade = new THREE.Mesh(shape, coats[i % coats.length]);
    blade.name = 'Leaf blade';
    leaf.add(blade);
    return { leaf, height, size: 1.05 - i * .025 };
  });

  // The very first sprout: two little leaves on a bent neck, before the stems shoot up.
  const first = addGroup(THREE, object, 'First sprout', 0, .1, 0), bud = createPainter(THREE);
  bud.add(growingTube(THREE, new THREE.CatmullRomCurve3([[0, -.1, 0], [.02, .2, 0], [-.03, .42, .02], [.04, .56, .04]].map(p => new THREE.Vector3(...p))), 12, 7, t => .05 - .015 * t), 0x9ccb58);
  for (const side of [-1, 1]) bud.add(ball, side > 0 ? 0xaede62 : 0x93ca55, { at: [.04 + side * .17, .6, .04], turn: [0, 0, side * .45], scale: [.2, .035, .11] });
  bud.add(ball, 0xe3c98a, { at: [.04, .55, .1], turn: [.4, 0, .3], scale: [.05, .08, .035] }).mesh('Sprout leaves', first);

  const cracks = addGroup(THREE, object, 'Cracks in the earth', 0, .146, 0);
  const fissure = matte(0x583a34);
  for (let i = 0; i < 5; i++) {
    const line = addGroup(THREE, cracks, 'Soil fissure', 0, 0, 0, i * 1.28);
    mesh(box, fissure, .28, 0, 0, .56, .018, .034, line);
    mesh(box, fissure, .58, 0, .055, .22, .018, .023, line).rotation.y = -.44;
  }
  const hit = createHitBox(THREE, object, { radius: .82, y: .72 });
  return {
    id: 'beanstalk', object, hit, stalk,
    pose(growth, time, wave = 0) {
      const peep = smooth(span(growth, [0, .045])) * (1 - smooth(span(growth, [.07, .16])));
      first.visible = peep > .001;
      first.scale.setScalar(Math.max(.001, peep * 1.15));
      first.rotation.z = .1 * Math.sin(time * 3.1);
      cracks.visible = growth > 0;
      cracks.scale.setScalar(.22 + .78 * smooth(growth * 6));
      stalk.visible = growth > .045;
      stalk.scale.set(.2 + .8 * growth, Math.max(.001, growth), .2 + .8 * growth);
      leaves.forEach(({ leaf, height, size }, i) => {
        const unfold = smooth(span(growth, [height / stalkHeight * .78 - .04, height / stalkHeight * .78 + .14]));
        leaf.visible = unfold > .01;
        leaf.scale.setScalar(Math.max(.001, unfold * size));
        leaf.rotation.x = (i % 2 ? -.22 : .24) + .04 * Math.sin(time * 1.3 + i);
        leaf.rotation.z = .2 + Math.sin(time * 2.1 + i * .64) * (.06 + wave * .19);
      });
    },
  };
}

/** What is left of the beanstalk after Mother chops it (scenes 9 and 10). `top` is the fresh cut. */
export function createBeanStump(THREE, parent) {
  const stump = addGroup(THREE, parent, 'Cut beanstalk stump', 0, 0, .19), bark = createPainter(THREE), face = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1);
  // Ridged bark that flares into the soil, stems still wound round it, moss and one new leaf.
  bark.add(new THREE.CylinderGeometry(.33, .43, .53, 18, 4), (x, y, z) => pickTone([0x4f7f38, 0x62853e, 0x74974a], hash2(Math.round(Math.atan2(x, z) * 4), Math.round(y * 9))), { at: [0, .265, 0] });
  for (let k = 0; k < 9; k++) { const a = k * .698; bark.add(ball, k % 2 ? 0x5d8f3e : 0x6b9f46, { at: [Math.sin(a) * .37, .2, Math.cos(a) * .37], turn: [0, a, 0], scale: [.06, .27, .05] }); }
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + .3; bark.add(ball, 0x86a95a, { at: [Math.sin(a) * .42, .05, Math.cos(a) * .42], scale: [.1, .04, .09] }); }
  bark.add(ball, 0xaede62, { at: [.34, .5, .2], turn: [0, 0, .6], scale: [.13, .025, .07] }).add(ball, 0x9ccb58, { at: [.3, .44, .22], turn: [0, 0, .5], scale: [.05, .03, .03] }).mesh('Stump base', stump, { flatShading: true });
  const top = addGroup(THREE, stump, 'Fresh cut', 0, .532, 0), flat = new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2);
  face.add(flat, 0xb9d07a, { at: [0, 0, 0], scale: [.325, 1, .325] });
  [[.285, 0xf0d79a], [.21, 0xd6b272], [.19, 0xeed08f], [.12, 0xcfa862], [.1, 0xf0d79a], [.035, 0xc09965]].forEach(([r, color], k) => face.add(flat, color, { at: [.01, .003 * (k + 1), .005], scale: [r, 1, r] }));
  for (let k = 0; k < 7; k++) { const a = k * .9; face.add(ball, 0xf0d79a, { at: [Math.sin(a) * .27, .02, Math.cos(a) * .27], turn: [0, a, .3], scale: [.02, .05, .03] }); } // torn fibres along the rim
  face.mesh('Year rings', top, { flatShading: true });
  return { stump, top };
}
