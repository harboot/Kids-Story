import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// The Kuantan River of Riau on race day. We travel with the boats: the river and its banks
// slide past, forest on both sides, crowds under umbrellas and white tents, red and white
// flags. Nara and Bimo ride a bamboo raft with an outboard motor alongside.
export const RIVER_BANKS = Object.freeze({ far: -15, near: 24 });
export const RAFT = Object.freeze({ from: -11, to: 3.4, back: .4, front: 4.6 });
const LOOP = 120, SPEED = 4.5; // how far the banks go before they come round, and how fast
export const riverGround = (x, z) => (z < RIVER_BANKS.far || z > RIVER_BANKS.near ? 7 : z > RAFT.back && z < RAFT.front && x > RAFT.from && x < RAFT.to ? 0 : -.45);

export function createKuantan(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const bamboo = matte(0xc8a860), dark = matte(0x6a4a30), white = matte(0xfaf4e4), red = matte(0xd8302e), black = matte(0x26242c);
  const sky = createSky(THREE, scene, kit, { low: 0xe0f0f4, high: 0x5aa0e0, sun: [30, 42, -80], glow: 0xfff0c0, rise: .5, height: 28, banks: 14 });
  // The banks rise from the brown river.
  scene.add(createPatternGround(THREE, { size: 150, segments: 100, jitter: .05, name: 'River and banks',
    height: (x, z) => (z < RIVER_BANKS.far ? Math.min(1.6, (RIVER_BANKS.far - z) * .5) - .6 + (z < -34 ? 2.5 * hash2(Math.round(x / 9), Math.round(z / 9)) : 0) : z > RIVER_BANKS.near ? Math.min(1.6, (z - RIVER_BANKS.near) * .5) - .6 : -1.4),
    tint(x, z, h) {
      if (z < RIVER_BANKS.far - 1.2 && z > RIVER_BANKS.far - 7 || z > RIVER_BANKS.near + 1.2 && z < RIVER_BANKS.near + 6) return pickTone([0xd8bc84, 0xccae76], h);
      return pickTone([0x4a8a3a, 0x3f7a34, 0x5a9a40, 0x356a30], waves(x, z, 2) * .5 + h * .5);
    } }));
  const water = mesh(new THREE.PlaneGeometry(150, RIVER_BANKS.near - RIVER_BANKS.far + 2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xb09866, transparent: true, opacity: .93 }), 0, -.45, (RIVER_BANKS.near + RIVER_BANKS.far) / 2); water.name = 'River';
  // Everything that slides past is instanced and wraps round.
  const movers = [];
  const many = (name, geometry, color, spots, material = lambert(THREE, color)) => {
    const instances = createInstances(THREE, scene, name, geometry, material, spots.length);
    movers.push({ instances, spots });
    return instances;
  };
  const lump = new THREE.IcosahedronGeometry(1, 1), stem = new THREE.CylinderGeometry(.7, 1, 1, 6).translate(0, .5, 0);
  const spot = (i, seed, z0, depth, y, scale, turn = 0) => [-LOOP / 2 + LOOP * hash2(i, seed), y, z0 + depth * hash2(i, seed + 1), scale, turn];
  const list = (count, make) => Array.from({ length: count }, (_, i) => make(i));
  for (const [side, edge] of [[-1, RIVER_BANKS.far], [1, RIVER_BANKS.near]]) {
    const name = side < 0 ? 'Far' : 'Near', deep = d => edge + side * d, seed = side < 0 ? 3 : 53;
    // The forest: trunks, three crowns each, and palms' round heads.
    const trees = list(side < 0 ? 210 : 130, i => { const d = 7.5 + 16 * hash2(i, seed + 2); return { x: -LOOP / 2 + LOOP * hash2(i, seed), z: deep(d), h: 2.4 + 3.6 * hash2(i, seed + 3) + (d > 15 ? 2 : 0) }; });
    many(`${name} trunks`, stem, 0x6a5038, trees.map(t => [t.x, .6, t.z, [.22, t.h, .22], 0]));
    for (const [k, color] of [0x3a7a30, 0x2f682a, 0x4c8a36].entries()) many(`${name} crowns ${k + 1}`, lump, color, trees.filter((_, i) => i % 3 === k).flatMap(t => [[t.x, t.h + .9, t.z, [1.5, 1.2, 1.5], 0], [t.x + .9, t.h + .2, t.z + .4, [1, .8, 1], 1], [t.x - .8, t.h + .4, t.z - .3, [1.1, .9, 1.1], 2]]));
    many(`${name} bushes`, lump, 0x57923c, list(170, i => spot(i, seed + 6, deep(6), side * 3, .9, [.9, .8, .9])));
    // The crowd on the sand: bodies, heads, and umbrellas over some of them.
    const crowd = list(side < 0 ? 260 : 150, i => ({ x: -LOOP / 2 + LOOP * hash2(i, seed + 9), z: deep(1.6 + 4.6 * hash2(i, seed + 10)), y: .1 + .5 * Math.min(1, hash2(i, seed + 10) * 2) }));
    for (const [k, color] of [0xd8402e, 0x2a6ab0, 0xf2c03a, 0xfaf4e4, 0x8a4aa8].entries()) many(`${name} shirts ${k + 1}`, drum(.2, .27, .9), color, crowd.filter((_, i) => i % 5 === k).map(p => [p.x, p.y + .45, p.z, 1, 0]));
    many(`${name} faces`, new THREE.IcosahedronGeometry(.2, 1), 0xb47a50, crowd.map(p => [p.x, p.y + 1.1, p.z, 1, 0]));
    for (const [k, color] of [0xe8506a, 0x3a90d8, 0xf2c03a].entries()) many(`${name} umbrellas ${k + 1}`, new THREE.ConeGeometry(.75, .35, 8), color, crowd.filter((_, i) => i % 13 === k * 4).map(p => [p.x, p.y + 1.75, p.z, 1, 0]));
    // White tents with their poles, and tall flags at the water's edge.
    const tents = list(side < 0 ? 12 : 7, i => ({ x: -LOOP / 2 + LOOP * (i + .5 * hash2(i, seed + 12)) / (side < 0 ? 12 : 7), z: deep(5.6 + hash2(i, seed + 13)) }));
    many(`${name} tents`, new THREE.ConeGeometry(2, 1.6, 4).rotateY(Math.PI / 4), 0xfaf8f0, tents.map(t => [t.x, 3.2, t.z, 1, 0]));
    many(`${name} tent poles`, stem, 0x8a8a94, tents.flatMap(t => [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]].map(([px, pz]) => [t.x + px, .2, t.z + pz, [.07, 2.3, .07], 0])));
    const flags = list(30, i => ({ x: -LOOP / 2 + LOOP * i / 30, z: deep(.9 + .5 * hash2(i, seed + 15)), h: 2.6 + 1.6 * hash2(i, seed + 16) }));
    many(`${name} flag poles`, stem, 0xd8d8d0, flags.map(f => [f.x, -.3, f.z, [.05, f.h + .3, .05], 0]));
    many(`${name} flags red`, new THREE.BoxGeometry(.9, .28, .03), 0xd8302e, flags.map(f => [f.x + .48, f.h - .14, f.z, 1, 0]));
    many(`${name} flags white`, new THREE.BoxGeometry(.9, .28, .03), 0xfaf8f0, flags.map(f => [f.x + .48, f.h - .42, f.z, 1, 0]));
    // Houses on stilts among the trees.
    const homes = list(6, i => ({ x: -LOOP / 2 + LOOP * (i + .4) / 6, z: deep(9 + 2 * hash2(i, seed + 19)) }));
    many(`${name} house walls`, new THREE.BoxGeometry(3, 1.6, 2), side < 0 ? 0xc87a4a : 0x3a90a0, homes.map(h => [h.x, 2.3, h.z, 1, 0]));
    many(`${name} house roofs`, new THREE.ConeGeometry(2.4, 1.3, 4).rotateY(Math.PI / 4), 0x8a3a2a, homes.map(h => [h.x, 3.75, h.z, [1.1, 1, .9], 0]));
    many(`${name} stilts`, stem, 0x5a3a28, homes.flatMap(h => [-1.2, 0, 1.2].map(px => [h.x + px, .3, h.z + .8, [.1, 1.3, .1], 0])));
  }
  // Streaks on the water, and buoys marking the lane.
  many('Ripples', new THREE.BoxGeometry(1, .02, .07), 0xd8c89c, list(220, i => [-LOOP / 2 + LOOP * hash2(i, 91), -.43, RIVER_BANKS.far + 1 + 37 * hash2(i, 92), [.6 + 1.8 * hash2(i, 93), 1, 1], 0]));
  many('Buoys', new THREE.ConeGeometry(.22, .6, 8), 0xe8602e, list(24, i => [-LOOP / 2 + 5 * i, -.2, i % 2 ? -10.8 : -10.4, 1, 0]));
  // The raft: bamboo poles lashed together, rails, an awning post and the motor astern.
  const raft = addGroup(THREE, scene, 'Raft'), long = RAFT.to - RAFT.from, mid = (RAFT.to + RAFT.from) / 2, wide = RAFT.front - RAFT.back;
  for (let i = 0; i < 12; i++) mesh(drum(.17, .17, long, 7).rotateZ(Math.PI / 2), i % 2 ? bamboo : matte(0xb8964c), mid, -.19, RAFT.back + .18 + i * (wide - .36) / 11, 1, 1, 1, raft);
  for (const x of [RAFT.from + .5, mid, RAFT.to - .5]) mesh(box, dark, x, -.04, RAFT.back + wide / 2, .18, .07, wide, raft);
  for (let i = 0; i < 9; i++) mesh(drum(.045, .045, .55, 5), dark, RAFT.from + .2 + i * (long - .4) / 8, .24, RAFT.back + .1, 1, 1, 1, raft);
  mesh(box, bamboo, mid, .52, RAFT.back + .1, long - .2, .07, .07, raft);
  mesh(box, black, RAFT.from - .35, .1, 2.4, .5, .55, .45, raft); mesh(drum(.04, .04, .9, 5), black, RAFT.from - .6, -.35, 2.4, 1, 1, 1, raft);
  for (const [x, z] of [[RAFT.from + 1, 4.2], [RAFT.to - .5, 4.2]]) { mesh(drum(.04, .04, 1.9, 5), white, x, .95, z, 1, 1, 1, raft); mesh(box, red, x + .36, 1.75, z, .7, .2, .03, raft); mesh(box, white, x + .36, 1.55, z, .7, .2, .03, raft); }
  prop('drum', 'Race drum', [RAFT.to - 1, 1.3], 0, { y: .6, radius: .9 }, 'gendang', object => {
    const skin = addGroup(THREE, object, 'Drum skin', 0, .78, 0);
    mesh(drum(.42, .34, .76, 12), matte(0x8a4a24), 0, .38, 0, 1, 1, 1, object); mesh(drum(.43, .43, .06, 12), white, 0, 0, 0, 1, 1, 1, skin);
    for (const y of [.15, .6]) mesh(new THREE.TorusGeometry(.4, .03, 4, 14).rotateX(Math.PI / 2), matte(0xf2c03a), 0, y, 0, 1, 1, 1, object);
    return (amount, time, phase) => { skin.scale.y = 1 + .8 * amount * Math.abs(Math.sin(phase * 3)); };
  });
  let time = 0, way = 0;
  const river = {
    targets: props.targets,
    /** How fast the banks slide, 1 the usual pace. */
    speed: 1,
    update(dt) { const step = Math.max(0, dt); time += step; way += step * SPEED * river.speed; props.update(step); draw(); },
    reset() { time = way = 0; river.speed = 1; props.reset(); draw(); },
  };
  function draw() {
    sky.draw(time);
    for (const { instances, spots } of movers) spots.forEach(([x, y, z, scale, turn], i) => {
      const at = ((x - way + LOOP / 2) % LOOP + LOOP) % LOOP - LOOP / 2;
      instances.put(i, [at, y, z], scale, [0, turn, 0]);
    });
  }
  draw();
  return river;
}
