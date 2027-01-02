// The nine flowers. One number per flower, its droop (0 in bloom, 1 withered), bends the stem,
// folds the petals (a morph target), fades the colours and changes the face.
import { clamp } from '../shared/cinema.js';
import { spot } from './films.js';

export const SOIL = .5;
const STEM = 2.05, RINGS = 9, SIDES = 7, TAU = Math.PI * 2, FACE = .68;
// petals: how many, half length, half width; `back` a second row behind them.
const KINDS = {
  sunflower: { count: 13, long: .36, wide: .17, core: .47, middle: 0xa8683a, back: true },
  daisy: { count: 11, long: .4, wide: .17, core: .4, middle: 0xffd24a },
  cosmos: { count: 7, long: .42, wide: .31, core: .38, middle: 0xffe08a },
  dahlia: { count: 10, long: .34, wide: .22, core: .42, middle: 0xffe9b8, back: true },
};
export const GARDEN = Object.freeze([
  ['cosmos', 0xff8fb0], ['sunflower', 0xffc928], ['daisy', 0xb58cf0],
  ['dahlia', 0xff7a59], ['daisy', 0xffffff], ['cosmos', 0x6fb4f5],
  ['sunflower', 0xffb01f], ['cosmos', 0xf0529c], ['dahlia', 0xa76be8],
]);

// All petals of a flower as one geometry; `fold` bends each one back from its root.
function petals(THREE, { count, long, wide, core, back }, fold) {
  const ball = new THREE.SphereGeometry(1, 10, 6), positions = [], index = [], v = new THREE.Vector3();
  const rows = back ? [[0, 1, 0], [.5, 1.12, -.1]] : [[0, 1, 0]];
  for (const [offset, size, depth] of rows) for (let i = 0; i < count; i++) {
    const a = (i + offset) / count * TAU, limp = fold * (1.15 + .35 * Math.sin(i * 2.7 + offset * 5)), start = positions.length / 3;
    const p = ball.attributes.position, l = long * size * (1 - .12 * fold), w = wide * size * (1 - .38 * fold);
    for (let k = 0; k < p.count; k++) {
      // Along the petal, across it, and through it; a petal in bloom is cupped a little.
      const along = (p.getX(k) + 1) * l, across = p.getY(k) * w, lift = p.getZ(k) * .055 + .1 * (along / (2 * l)) ** 2 * (1 - fold);
      const bend = limp * along / (2 * l), out = core * .8 + along * Math.cos(bend * .8), deep = depth + lift - along * Math.sin(bend * .8);
      v.set(Math.cos(a) * out - Math.sin(a) * across, Math.sin(a) * out + Math.cos(a) * across, deep);
      positions.push(v.x, v.y, v.z);
    }
    for (let k = 0; k < ball.index.count; k++) index.push(start + ball.index.getX(k));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  return geometry;
}
function blossom(THREE, kind) {
  const open = petals(THREE, KINDS[kind], 0), limp = petals(THREE, KINDS[kind], 1);
  open.morphAttributes.position = [limp.attributes.position]; open.morphAttributes.normal = [limp.attributes.normal];
  return open;
}

export function createFlowers(THREE, make, scene) {
  const shapes = {}, tired = new THREE.Color(0xa98a5c), straw = new THREE.Color(0x9c8b4a), green = new THREE.Color(0x4fa552);
  const leafShape = new THREE.SphereGeometry(1, 10, 6).translate(1, 0, 0), dropShape = new THREE.LatheGeometry([[0, -1], [.5, -.86], [.78, -.45], [.72, .02], [.4, .6], [0, 1.25]].map(p => new THREE.Vector2(...p)), 14);
  const dropLook = new THREE.MeshLambertMaterial({ color: 0x35a7f0, emissive: 0x0d4f86 });
  const up = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion(), face = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -FACE);

  const flowers = GARDEN.map(([kind, color], i) => {
    const { x, z } = spot(i), root = new THREE.Group(), look = KINDS[kind];
    root.name = `Flower ${i + 1}`; root.position.set(x, SOIL, z); scene.add(root);
    const stemLook = new THREE.MeshLambertMaterial({ color: green.clone() }), petalLook = new THREE.MeshLambertMaterial({ color });
    stemLook.userData.recolors = petalLook.userData.recolors = true;
    const geometry = new THREE.BufferGeometry(), index = [];
    for (const name of ['position', 'normal']) geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3).setUsage(THREE.DynamicDrawUsage));
    for (let r = 0; r < RINGS - 1; r++) for (let s = 0; s < SIDES; s++) {
      const a = r * SIDES + s, b = r * SIDES + (s + 1) % SIDES;
      index.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
    }
    geometry.setIndex(index);
    const stem = new THREE.Mesh(geometry, stemLook); stem.name = 'Stem'; stem.castShadow = true; stem.frustumCulled = false; root.add(stem);
    const leaves = [-1, 1].map(side => {
      const leaf = new THREE.Mesh(leafShape, stemLook); leaf.name = 'Leaf'; leaf.castShadow = true;
      leaf.scale.set(.42, .07, .2); leaf.position.y = .32 + .22 * (side > 0); leaf.userData.side = side; root.add(leaf); return leaf;
    });
    const head = new THREE.Group(); head.name = 'Head'; root.add(head);
    const petal = new THREE.Mesh(shapes[kind] ??= blossom(THREE, kind), petalLook);
    petal.name = 'Petals'; petal.castShadow = true; petal.receiveShadow = true; petal.frustumCulled = false; head.add(petal);
    const c = look.core, ink = 0x46303a;
    make.ball(c, c, .2, 0, 0, .05, look.middle, head);
    for (const s of [-1, 1]) { make.ball(.058, .08, .04, s * .15, .08, .235, ink, head); make.ball(.02, .027, .02, s * .15 + .018, .108, .268, 0xffffff, head); make.ball(.07, .045, .03, s * .26, -.05, .2, 0xff9f8a, head); }
    const mouths = [0, Math.PI].map((roll, sad) => {
      const mouth = make.ring(.085, .02, 0, sad ? -.17 : -.06, .235, ink, head, Math.PI);
      mouth.rotation.z = sad ? 0 : Math.PI; mouth.name = sad ? 'Frown' : 'Smile'; mouth.castShadow = false; return mouth;
    });
    // One drop over a thirsty flower for every tap it needs.
    const drops = new THREE.Group(); drops.name = 'Thirst'; root.add(drops);
    for (let k = 0; k < 3; k++) { const drop = new THREE.Mesh(dropShape, dropLook); drop.name = 'Drop'; drop.scale.setScalar(.17); drops.add(drop); }
    const side = [1, i % 2 ? 1 : -1, -1][i % 3];
    return { root, stem, leaves, head, petal, mouths, drops, stemLook, petalLook, color: new THREE.Color(color), side,
      way: new THREE.Vector3(side * .74, 0, .67).normalize(), axis: new THREE.Vector3(), phase: i * 1.7, droop: 0, pop: 1, shiver: 1, needs: 0 };
  });
  for (const f of flowers) f.axis.crossVectors(up, f.way);

  function bend(f, angle) {
    const { position, normal } = f.stem.geometry.attributes, { way, axis } = f, step = STEM / (RINGS - 1);
    let out = 0, y = 0;
    for (let r = 0; r < RINGS; r++) {
      const s = r / (RINGS - 1), a = angle * s ** 1.5, sin = Math.sin(a), cos = Math.cos(a), thick = .1 - .035 * s;
      if (r) { const before = angle * ((r - .5) / (RINGS - 1)) ** 1.5; out += Math.sin(before) * step; y += Math.cos(before) * step; }
      for (let k = 0; k < SIDES; k++) {
        const u = Math.cos(k / SIDES * TAU), v = Math.sin(k / SIDES * TAU), at = r * SIDES + k;
        const nx = way.x * cos * u + axis.x * v, ny = -sin * u, nz = way.z * cos * u + axis.z * v;
        normal.setXYZ(at, nx, ny, nz); position.setXYZ(at, way.x * out + nx * thick, y + ny * thick, way.z * out + nz * thick);
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
    f.head.position.set(way.x * out, y, way.z * out);
    f.head.quaternion.copy(turn.setFromAxisAngle(axis, angle * .42)).multiply(face);
  }
  /** dry: nine numbers 0 to 1. `joy` (0 to 1) makes the flowers dance. */
  function update(dry, needs, dt, joy = 0) {
    flowers.forEach((f, i) => {
      const goal = dry[i] ? .3 + .7 * dry[i] : 0;
      f.droop += (goal - f.droop) * Math.min(1, dt * (goal < f.droop ? 7 : 2.6));
      if (Math.abs(goal - f.droop) < .002) f.droop = goal;
      f.phase += dt * (1.3 + 3.2 * joy); f.pop = Math.min(1, f.pop + dt / .7); f.shiver = Math.min(1, f.shiver + dt / .9);
      const d = f.droop, fade = clamp(d * 1.1), sway = (.05 + .2 * joy) * Math.sin(f.phase) * (1 - .7 * d);
      bend(f, 1.8 * d + sway + .2 * Math.sin(f.shiver * TAU * 2) * (1 - f.shiver));
      f.petal.morphTargetInfluences[0] = d;
      f.head.scale.setScalar((1 - .12 * d) * (1 + .3 * Math.sin(Math.PI * f.pop) * (1 - f.pop)));
      f.petalLook.color.copy(f.color).lerp(tired, .82 * fade * fade); f.stemLook.color.copy(green).lerp(straw, .9 * fade);
      for (const leaf of f.leaves) { const s = leaf.userData.side; leaf.rotation.set(0, s > 0 ? .35 : Math.PI - .35, .55 - 1.15 * d); }
      f.mouths[0].visible = d < .3; f.mouths[1].visible = d >= .3;
      f.needs = needs[i]; f.drops.visible = f.needs > 0;
      if (f.drops.visible) {
        f.drops.position.set(f.head.position.x, Math.max(2.1, f.head.position.y + 1.2) + .07 * Math.sin(f.phase * 2), f.head.position.z);
        f.drops.children.forEach((drop, k) => { drop.visible = k < f.needs; drop.position.x = (k - (f.needs - 1) / 2) * .38; });
      }
    });
  }
  function reset() { for (const f of flowers) { f.droop = 0; f.pop = f.shiver = 1; } update(Array(9).fill(0), Array(9).fill(0), 0); }
  return { flowers, update, reset };
}
