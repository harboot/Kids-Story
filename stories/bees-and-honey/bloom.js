import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The giant flower of scene 3, as wide as a dance floor for a bee: two rings of petals round
// a golden heart, with a well of nectar in the middle. Its middle is over the origin.
export const BLOOM = Object.freeze({ top: 6, heart: 1.5, hinge: 1.05, petal: 3.6, count: 8, well: Object.freeze([0, .42]), wellRadius: .5, rise: .26 });
const OPEN = .1, SHUT = 1.28; // how far the petals lean up, in radians
const curve = u => .42 * u * u - .05 * u; // each petal turns up a little toward its tip
/** The height of an open petal at distance `r` from the middle. */
export const petalAt = r => { const u = Math.max(0, r - BLOOM.hinge) / BLOOM.petal; return BLOOM.top + .04 + Math.sin(OPEN) * u * BLOOM.petal + curve(u); };

function petalShape(THREE, tip, root) {
  const corners = [], colors = [], color = new THREE.Color(), deep = new THREE.Color(root), pale = new THREE.Color(tip), white = new THREE.Color(0xffffff), LONG = 9, WIDE = 6;
  const width = u => 1.42 * Math.sin(Math.PI * (.16 + .74 * u)) ** .8, at = (i, k) => { const u = i / LONG, v = k / WIDE * 2 - 1; return [v * width(u), curve(u) + .16 * v * v * (1 - u) + .03 * Math.sin(k * 2.2), u * BLOOM.petal * (1 - .05 * v * v)]; };
  for (let i = 0; i < LONG; i++) for (let k = 0; k < WIDE; k++) for (const face of [[[i, k], [i + 1, k], [i + 1, k + 1]], [[i, k], [i + 1, k + 1], [i, k + 1]]]) for (const [a, b] of face) { corners.push(at(a, b)); const u = a / LONG; color.copy(deep).lerp(pale, Math.min(1, u * 1.5)).lerp(white, (b === 3 ? .4 : 0) * (1 - u) + (u > .85 ? .35 : 0)); colors.push(color.r, color.g, color.b); }
  const shape = shapeOf(THREE, corners); shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); return shape;
}

/**
 * Set `open` (0 a bud .. 1 open), `level` (0..1, nectar in the well) and `wave` (0..1) with
 * `front` (radians): the petals lift round that side. `lift(x, z)` is how much a petal there
 * is raised by the wave. `petals` are the hinged groups, to put things on.
 */
export function createBloom(THREE, scene, kit) {
  const { mesh, round, matte } = kit, B = BLOOM, plant = addGroup(THREE, scene, 'Giant flower'), crown = addGroup(THREE, plant, 'Giant petals', 0, B.top, 0);
  const stalk = new THREE.CatmullRomCurve3([[.7, -.4, -.5], [.35, 2, -.2], [-.15, 4, .1], [0, B.top - .1, 0]].map(p => new THREE.Vector3(...p)));
  mesh(new THREE.TubeGeometry(stalk, 16, .3, 9), matte(0x5aa848), 0, 0, 0, 1, 1, 1, plant); mesh(new THREE.CylinderGeometry(1.2, .32, 1, 10), matte(0x4c9640), 0, B.top - .55, 0, 1, 1, 1, plant);
  for (const [y, a, s] of [[1.6, .6, 1.5], [2.7, 2.7, 1.3], [3.6, 4.7, 1.1]]) { const leaf = addGroup(THREE, plant, 'Giant leaf', 0, y, 0, a); mesh(round, matte(0x4c9a42), 0, .25 * s, 1.7 * s, .75 * s, .09, 1.6 * s, leaf).rotation.x = -.22; }
  const look = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), shapes = [petalShape(THREE, 0xff8fc4, 0xc83a86), petalShape(THREE, 0xffb4d8, 0xd85098)];
  const petals = Array.from({ length: B.count * 2 }, (_, i) => { const under = i % 2, a = i / (B.count * 2) * TAU, side = addGroup(THREE, crown, 'Petal side', Math.sin(a) * B.hinge, under ? -.1 : .02, Math.cos(a) * B.hinge, a), hinge = addGroup(THREE, side, 'Giant petal'); mesh(shapes[under], look, 0, 0, 0, 1, 1, under ? 1.1 : 1, hinge).name = 'Petal'; return { hinge, a, under }; });

  // The heart: a low golden cushion of tiny florets round the well, and tall stamens behind.
  const heart = addGroup(THREE, plant, 'Flower heart', 0, B.top, 0), [wx, wz] = B.well, SEEDS = 150, seeds = createInstances(THREE, heart, 'Heart florets', new THREE.IcosahedronGeometry(.12, 0), lambert(THREE, 0xffffff), SEEDS);
  mesh(new THREE.CylinderGeometry(B.heart - .12, B.heart + .05, B.rise, 20), matte(0xf0a028), 0, B.rise / 2, 0, 1, 1, 1, heart);
  for (let i = 0; i < SEEDS; i++) { const r = B.heart * Math.sqrt((i + .5) / SEEDS), a = i * 2.39996, x = Math.sin(a) * r, z = Math.cos(a) * r, inWell = Math.hypot(x - wx, z - wz) < B.wellRadius + .1; seeds.put(i, [x, B.rise + .01 - .16 * (r / B.heart) ** 4, z], inWell ? .001 : [1, .7, 1]); seeds.color(i, [0xffd24a, 0xffb82e, 0xf09a24][i % 3]); }
  mesh(new THREE.TorusGeometry(B.wellRadius, .09, 7, 22).rotateX(Math.PI / 2), matte(0xffe48a), wx, B.rise + .05, wz, 1, 1, 1, heart); mesh(new THREE.CircleGeometry(B.wellRadius, 20).rotateX(-Math.PI / 2), matte(0xa85a1c), wx, B.rise + .012, wz, 1, 1, 1, heart);
  const nectar = mesh(new THREE.CylinderGeometry(B.wellRadius * .95, B.wellRadius * .9, .1, 20), lambert(THREE, 0xffc83a, { emissive: 0x9a5a00 }), wx, B.rise, wz, 1, 1, 1, heart); nectar.name = 'Nectar';
  for (let i = 0; i < 15; i++) { const a = .75 + i / 14 * (TAU - 1.5), h = .55 + .4 * chance(i), x = Math.sin(a) * 1.38, z = Math.cos(a) * 1.38, stem = addGroup(THREE, heart, 'Stamen', x, .1, z, a); mesh(new THREE.CylinderGeometry(.03, .045, h, 5).translate(0, h / 2, 0), matte(0xfff0b0), 0, 0, 0, 1, 1, 1, stem).rotation.x = .2; mesh(round, matte(0xff9a2a), 0, h + .05, h * .2, .1, .13, .1, stem); }

  let time = 0;
  const around = a => Math.max(0, Math.cos(a)) ** 3, bloom = {
    object: plant, crown, petals, open: 1, level: 1, wave: 0, front: 0,
    lift: (x, z) => .16 * bloom.wave * around(Math.atan2(x, z) - bloom.front) * Math.max(0, Math.hypot(x, z) - B.hinge),
    update(dt) {
      time += dt;
      for (const { hinge, a, under } of petals) { const late = Math.max(0, Math.min(1, bloom.open * 1.25 - (under ? 0 : .25))), k = late * late * (3 - 2 * late); hinge.rotation.x = -(SHUT + (OPEN - SHUT) * k + (under ? -.05 : 0) + .012 * Math.sin(time * .9 + a * 2) * k + .16 * bloom.wave * around(a - bloom.front)); }
      nectar.scale.y = .1 + bloom.level; nectar.position.y = B.rise + .01 + .05 * (.1 + bloom.level);
    },
    reset() { time = 0; Object.assign(bloom, { open: 1, level: 1, wave: 0, front: 0 }); bloom.update(0); },
  };
  bloom.reset();
  return bloom;
}
