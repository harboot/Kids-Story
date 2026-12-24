import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { createEatenLeaf } from './eaten.js';
import { groundAt } from './garden.js';
import { EGG_LEAF, addLeaf, leafMaterials, leafRise, leafShapes } from './milkweed.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The top of the tallest milkweed, high above the garden, and what can be seen from there:
// a pond with a rubber duck, a vegetable patch, a washing line, a kite and a balloon.
export const TOP = Object.freeze({ x: -3.5, z: 0, leafY: 12.4, blossom: Object.freeze([-4.6, 10.5, -3]) });
/** Height of the upper side of Mila's leaf at the world spot x (on its middle rib). */
export const overLeaf = x => TOP.leafY + leafRise((x - TOP.x) / EGG_LEAF.length, 0, EGG_LEAF) + .05;
/** Lower leaves: y, yaw, size. All lie under the ring the camera turns in. */
export const LOWER = Object.freeze([[10.7, 1.05, .62], [10.5, -1.15, .66], [9.4, 2.7, .6], [9.2, -2.5, .62]]);

/** Mila's leaf (`main.eat`), the lower leaves (`others[i].eat`) and the stem with its flowers. */
export function createTreetop(THREE, scene, kit, bites) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Treetop'), looks = leafMaterials(THREE), rib = leafShapes(THREE, EGG_LEAF).rib, leafLook = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x1c3210 });
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-3.9, -.3, 0], [-3.95, 5, 0], [-3.8, 9, 0], [-3.66, 11.6, 0], [-3.5, TOP.leafY + .02, 0]].map(p => new THREE.Vector3(...p))), 24, .26, 8), matte(0x7cba58), 0, 0, 0, 1, 1, 1, object);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-3.85, 8, 0], [-4.4, 9, -1.6], TOP.blossom].map(p => new THREE.Vector3(...p))), 12, .13, 6), matte(0x7cba58), 0, 0, 0, 1, 1, 1, object);
  const edible = (name, list, [x, y, z], yaw, size, detail) => {
    const leaf = addGroup(THREE, object, name, x, y, z, yaw), eaten = createEatenLeaf(THREE, list, detail); leaf.scale.setScalar(size);
    mesh(eaten.geometry, leafLook, 0, 0, 0, 1, 1, 1, leaf).name = 'Leaf left'; mesh(rib, looks.veins, 0, 0, 0, 1, 1, 1, leaf);
    return { leaf, eat: eaten.eat };
  };
  const main = edible('Mila leaf', bites, [TOP.x, TOP.leafY, TOP.z], 0, 1);
  const others = LOWER.map(([y, yaw, size], n) => edible('Lower leaf', Array.from({ length: 13 }, (_, i) => { const u = .2 + .7 * chance(n * 40 + i), side = i % 2 ? 1 : -1; return [u * EGG_LEAF.length, side * (.7 + 1.2 * chance(n * 40 + i + 20)), .28 + .26 * chance(n * 40 + i + 60)]; }), [TOP.x - .3, y, TOP.z], yaw, size, { along: 36, across: 20 }));
  const deep = leafShapes(THREE, EGG_LEAF); for (const [y, yaw] of [[6.6, .4], [6.4, 3.5], [4, 1.9], [3.8, 5]]) addLeaf(THREE, object, kit, 'Deep leaf', deep, looks, [TOP.x - .4, y, 0], yaw, .7);
  let time = 0;
  const top = { object, main, others,
    update(dt) { time += dt; main.leaf.rotation.z = .008 * Math.sin(time * .9); others.forEach(({ leaf }, i) => { leaf.rotation.z = .02 * Math.sin(time * .8 + i * 1.6); }); },
    reset() { time = 0; main.eat(0); for (const other of others) other.eat(0); top.update(0); } };
  top.reset();
  return top;
}

export const VIEW = Object.freeze({ pond: Object.freeze([19.5, 18.5]), patch: Object.freeze([-22, 14]), line: Object.freeze([22, -13]) });
export const VIEW_KEEP = Object.freeze([[...VIEW.pond, 7.4], [...VIEW.patch, 7.4], [...VIEW.line, 5]]);

/** The tappable things far below and in the sky, in the garden's own space. */
export function addOverlook(THREE, set, kit) {
  const { mesh, box, round, matte } = kit, on = ([x, z]) => [x, groundAt(x, z), z];

  set.prop('pond', 'Duck pond', on(VIEW.pond), 0, { y: 1, radius: 5 }, 'quack', object => {
    mesh(new THREE.CylinderGeometry(6, 6, .3, 26), matte(0x5ab8dc), 0, .35, 0, 1, 1, 1, object); mesh(new THREE.TorusGeometry(6.1, .5, 5, 26).rotateX(Math.PI / 2), matte(0xc8c0b4), 0, .4, 0, 1, .8, 1, object);
    for (const [x, z, r] of [[-3.4, 2, 1], [-2.2, 3.5, .7], [3.6, -2.8, .9], [2.4, -3.9, .6]]) { mesh(new THREE.CylinderGeometry(r, r, .1, 14, 1, false, .3, TAU - .6), matte(0x5aa84a), x, .58, z, 1, 1, 1, object); if (r > .8) mesh(round, matte(0xffa8cc), x, .85, z, .4, .3, .4, object); }
    const duck = addGroup(THREE, object, 'Rubber duck'), yellow = matte(0xffd42e), rings = [0, 1].map(() => { const ring = mesh(new THREE.TorusGeometry(1, .05, 4, 26).rotateX(Math.PI / 2), matte(0xe0f6ff), 0, .56, 0, 1, 1, 1, object); ring.name = 'Pond ring'; return ring; });
    mesh(round, yellow, 0, .75, 0, 1.15, .8, 1.5, duck); mesh(round, yellow, 0, 1.15, -1.25, .5, .5, .5, duck); mesh(round, yellow, 0, 2, .75, .8, .76, .8, duck); mesh(round, matte(0xff8a2a), 0, 1.86, 1.6, .42, .16, .4, duck);
    for (const s of [-1, 1]) { mesh(round, matte(0xf4bc1c), s * 1.05, .9, -.2, .22, .5, .85, duck); mesh(round, matte(0x241c28), s * .36, 2.2, 1.42, .13, .18, .1, duck); mesh(round, matte(0xffffff), s * .33, 2.27, 1.51, .05, .06, .04, duck); }
    return (k, time, phase) => { const a = time * .2; duck.position.set(2.6 * Math.sin(a), .22 + .08 * Math.sin(time * 1.6) + .7 * k * Math.sin(phase * .5) ** 2, 2.6 * Math.cos(a)); duck.rotation.set(.05 * Math.sin(time * 1.3), a + Math.PI / 2, .06 * Math.sin(time * 1.7) + .2 * k * Math.sin(phase * .6)); rings.forEach((ring, i) => { const u = (time * .22 + i / 2) % 1; ring.position.set(duck.position.x, .56, duck.position.z); ring.scale.set(1.3 + 2 * u, Math.max(.001, 1 - u), 1.3 + 2 * u); }); };
  });

  set.prop('vegetables', 'Vegetable patch', on(VIEW.patch), .3, { y: 1, radius: 5 }, 'harvest', object => {
    mesh(box, matte(0x7a563c), 0, .3, 0, 11, .5, 9.4, object); for (let i = 0; i < 4; i++) mesh(box, matte(0x946a4a), 0, .62, (i - 1.5) * 2.3, 10.4, .3, 1.3, object);
    const plants = []; const plant = (row, i, build) => { const one = addGroup(THREE, object, 'Vegetable', (i - 2) * 2.1, .75, (row - 1.5) * 2.3); build(one); plants.push({ one, n: row * 5 + i }); };
    for (let i = 0; i < 5; i++) {
      plant(0, i, one => { mesh(round, matte(0x8ad06a), 0, .5, 0, .62, .56, .62, one); for (let n = 0; n < 5; n++) { const a = n / 5 * TAU; mesh(round, matte(0x5cb05a), Math.sin(a) * .62, .3, Math.cos(a) * .62, .46, .3, .46, one); } });
      plant(1, i, one => { mesh(new THREE.ConeGeometry(.36, 1.1, 8).rotateX(Math.PI), matte(0xff8a2e), 0, .2, 0, 1, 1, 1, one); for (let n = 0; n < 4; n++) mesh(new THREE.ConeGeometry(.13, 1.3, 5), matte(0x5cb84a), Math.sin(n * 1.57) * .16, 1.25, Math.cos(n * 1.57) * .16, 1, 1, 1, one); });
      plant(2, i, one => { for (let n = 0; n < 7; n++) { const a = n / 7 * TAU; mesh(round, matte(0xff9430), Math.sin(a) * .36, .5, Math.cos(a) * .36, .42, .52, .42, one); } mesh(box, matte(0x6a9a4a), 0, 1.1, 0, .16, .4, .16, one); });
      plant(3, i, one => { mesh(new THREE.CylinderGeometry(.05, .06, 2.2, 5), matte(0xb8906a), 0, 1, 0, 1, 1, 1, one); for (let n = 0; n < 6; n++) mesh(round, matte(n % 3 ? 0x5cae4c : 0x74c25a), .34 * Math.sin(n * 2.1), .5 + n * .3, .34 * Math.cos(n * 2.1), .36, .28, .36, one); for (let n = 0; n < 4; n++) mesh(round, matte(0xf0443a), .46 * Math.sin(n * 1.7 + 1), .6 + n * .42, .46 * Math.cos(n * 1.7 + 1), .24, .24, .24, one); });
    }
    return (k, time, phase) => { for (const { one, n } of plants) { one.position.y = .75 + .75 * k * Math.sin(phase * .55 - n * .35) ** 2; one.rotation.z = .04 * Math.sin(time * 1.1 + n); } };
  });

  set.prop('washing', 'Washing line', on(VIEW.line), .35, { y: 5.4, radius: 5 }, 'flap', object => {
    for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.18, .24, 9, 7), matte(0xb88a5c), s * 6.6, 4.5, 0, 1, 1, 1, object); mesh(box, matte(0xb88a5c), s * 6.6, 8.6, 0, .3, .3, 2, object); }
    mesh(new THREE.CylinderGeometry(.05, .05, 13.2, 5).rotateZ(Math.PI / 2), matte(0xf4f0e8), 0, 8.5, 0, 1, 1, 1, object);
    const cloths = [[-5, 0xff7a8a, 'shirt'], [-2.7, 0x7ac4f4, 'sock'], [-1.6, 0x7ac4f4, 'sock'], [.5, 0xffd45a, 'towel'], [3, 0xffffff, 'sock'], [5, 0x8ad48a, 'shirt']].map(([x, tint, kind], i) => {
      const cloth = addGroup(THREE, object, 'Cloth', x, 8.45, 0), look = matte(tint); for (const s of [-1, 1]) mesh(box, matte(0xd8a45c), s * (kind === 'sock' ? .2 : .7), .05, 0, .12, .5, .2, cloth);
      if (kind === 'shirt') { mesh(box, look, 0, -1.5, 0, 1.9, 2.9, .12, cloth); for (const s of [-1, 1]) mesh(box, look, s * 1.2, -.7, 0, .9, 1, .12, cloth).rotation.z = s * -.45; mesh(round, matte(0xffffff), 0, -1.4, .08, .42, .42, .06, cloth); }
      else if (kind === 'sock') { mesh(box, look, 0, -1, 0, .7, 1.9, .2, cloth); mesh(round, look, .25, -1.95, 0, .66, .38, .2, cloth); mesh(box, matte(0xff9a4a), 0, -.45, 0, .74, .3, .24, cloth); }
      else for (let n = 0; n < 5; n++) mesh(box, n % 2 ? matte(0xffffff) : look, 0, -.45 - n * .75, 0, 2.2, .75, .1, cloth);
      return { cloth, i };
    });
    return (k, time, phase) => { for (const { cloth, i } of cloths) cloth.rotation.set(.16 * Math.sin(time * 1.2 - i * .6) + .55 * k * Math.sin(phase * .6 - i * .5), 0, .03 * Math.sin(time * .9 + i)); };
  });

  set.prop('kite', 'Kite', [-13, 21, -20], .4, { y: 0, radius: 3 }, 'breeze', object => {
    const kite = addGroup(THREE, object, 'Kite body'), side = [[0xff5a6a, -1, 1], [0xffd24a, 1, 1], [0x5ab4ff, -1, -1], [0x7ad46a, 1, -1]];
    for (const [tint, sx, sy] of side) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .12, sx * 1.7, 0, 0, 0, sy > 0 ? 1.8 : -2.7, 0], 3)); g.computeVertexNormals(); mesh(g, lambert(THREE, tint, { side: THREE.DoubleSide, emissive: 0x202020 }), 0, 0, 0, 1, 1, 1, kite); }
    const bows = Array.from({ length: 6 }, (_, i) => { const bow = addGroup(THREE, object, 'Kite bow'); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.22, .5, 4).rotateZ(s * Math.PI / 2), matte([0xff7ab0, 0xffe45a, 0x8ad4ff][i % 3]), s * .24, 0, 0, 1, 1, 1, bow); return { bow, i }; });
    return (k, time, phase) => { kite.position.set(1.4 * Math.sin(time * .5), .9 * Math.sin(time * .8) + 1.8 * k * Math.sin(phase * .4) ** 2, 0); kite.rotation.z = .2 * Math.sin(time * .5 + 1) + .6 * k * Math.sin(phase * .5); for (const { bow, i } of bows) bow.position.set(kite.position.x + 2.7 * Math.sin(kite.rotation.z) + .4 * (i + 1) * Math.sin(time * 1.3 - i * .6) * .6, kite.position.y - 2.9 - i * .75, .2 * Math.cos(time * 1.1 - i)); };
  });

  set.prop('balloon', 'Hot-air balloon', [26, 25, -34], 0, { y: 3, radius: 6 }, 'burner', object => {
    const balloon = addGroup(THREE, object, 'Balloon body'), tints = [0xff6a5a, 0xfff0d8, 0xffb43a, 0xfff0d8, 0x5ac0d8, 0xfff0d8, 0x9a7ae0, 0xfff0d8]; mesh(box, matte(0xb8783c), 0, -5.6, 0, 2.1, 1.7, 2.1, balloon); mesh(box, matte(0xe0a860), 0, -4.7, 0, 2.4, .3, 2.4, balloon);
    tints.forEach((tint, i) => mesh(new THREE.SphereGeometry(5, 4, 14, i / 8 * TAU, TAU / 8), matte(tint), 0, 3, 0, 1, 1.12, 1, balloon)); mesh(new THREE.CylinderGeometry(2.4, 1.2, 1.6, 12, 1, true), lambert(THREE, 0xff6a5a, { side: THREE.DoubleSide }), 0, -2.6, 0, 1, 1, 1, balloon);
    for (const x of [-1, 1]) for (const z of [-1, 1]) mesh(new THREE.CylinderGeometry(.05, .05, 2, 4), matte(0x8a6a4a), x, -3.8, z, 1, 1, 1, balloon);
    const flame = mesh(new THREE.ConeGeometry(.5, 1.6, 7), lambert(THREE, 0xffc84a, { emissive: 0xff8a1a }), 0, -3.1, 0, 1, 1, 1, balloon); flame.name = 'Balloon flame';
    return (k, time, phase) => { balloon.position.set(5 * Math.sin(time * .07), 1.2 * Math.sin(time * .4) + 3 * smooth(k), 0); balloon.rotation.z = .04 * Math.sin(time * .5); balloon.rotation.y = time * .06; flame.scale.setScalar(Math.max(.001, .25 + .1 * Math.sin(time * 4) + 1 * k * (.8 + .2 * Math.sin(phase * 2)))); };
  });
}

/** A flower head of Mila's plant, on a side stalk below her leaf: petals and pollen fly up when it is tapped. */
export function addBlossom(THREE, set, kit) {
  set.prop('blossom', 'Milkweed blossom', TOP.blossom, 0, { y: 0, radius: 1.5 }, 'puff', object => {
    const count = 60, buds = createInstances(THREE, object, 'Blossom buds', new THREE.IcosahedronGeometry(.25, 0), lambert(THREE, 0xffffff), count), pinks = [0xf48ab8, 0xffb4d2, 0xe86aa4, 0xffd4e4]; for (let i = 0; i < count; i++) buds.color(i, pinks[i % 4]);
    kit.mesh(kit.round, kit.matte(0x9ccc74), 0, 0, 0, .8, .8, .8, object);
    return (k, time, phase) => { for (let i = 0; i < count; i++) { const up = 1 - (i + .5) / count * 1.8, a = i * 2.39996 + .06 * Math.sin(time), side = Math.sqrt(1 - up * up), r = 1.1 + .03 * Math.sin(time * 1.4 + i) + .7 * k * Math.sin(phase * .5 + i * .4) ** 2; buds.put(i, [Math.sin(a) * side * r, up * r, Math.cos(a) * side * r], .85 + .35 * chance(i), [i, a, 0]); } };
  });
}
