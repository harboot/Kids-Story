import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addBirds } from './decor.js';
import { createFlowers, createPeachTree } from './flora.js';
import { createPatternGround, hash2, waves } from './ground.js';
import { addRoof } from './temple.js';

// The palace above the clouds (scene 5): a round plaza of white marble tiles with a
// golden imperial way and jade rings, floating on a sea of clouds. The red-and-gold
// Hall of the Jade Emperor stands on a high marble terrace to the north, with two
// little towers beside it; the garden of the peaches of immortality (pink trees on
// grass full of petals) lies to the west; a cloud stream flows out to the east under a
// jade bridge with rainbow arches; a great gong, golden incense burners, lanterns,
// banners and cloud pillars ring the plaza; a sky dragon circles overhead, cranes fly,
// and far away float little islands with pavilions and a rainbow.
const TAU = Math.PI * 2;
export const HEAVEN_LAYOUT = Object.freeze({
  hall: { x: 0, z: -21, width: 17, depth: 6, terrace: 1.6 },
  stairs: { z: -11.6, half: 2.2 },
  garden: { x: -9.4, z: -.6, r: 6.4 },
  peachTree: [-6.2, -1.8], trees: [[-10, -4.6, 1.1], [-11.8, 1.6, 1.15], [-8.6, -8, 1], [-13.4, -2.8, .95], [-9.6, 5.6, 1.05]],
  stream: { from: [5.6, 6.8], to: [24, 6.8], half: 1.6 }, bridge: { x: 10.4, z: 6.8, span: 5.2, rise: 1 },
  gong: [6.8, -8.6, -.5],
  burners: [[-5, -12.2], [5, -12.2]],
  lanterns: [[-3.4, -10.6], [3.4, -10.6], [-12.6, -8.6], [13.2, -5.4], [-4.4, 12.2], [4.4, 12.4], [13.6, 2.4]],
  banners: [[-8.8, -12.8], [8.8, -12.8]],
  vases: [[-3.4, -12.2], [3.4, -12.2], [12.2, -9.4], [-14, 6.4]],
  crane: [12.4, -2.2, -1.8],
});
const L = HEAVEN_LAYOUT;

const streamDistance = (x, z) => {
  const [ax, az] = L.stream.from, [bx, bz] = L.stream.to;
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
  return Math.hypot(x - (ax + (bx - ax) * t), z - (az + (bz - az) * t));
};

/** The floor: flat marble, the cloud stream sunk into it, the edge falling away into the cloud sea. */
export function heavenTerrain(x, z) {
  let h = 0;
  const d = streamDistance(x, z);
  if (d < L.stream.half) h = -1.2 * smooth(Math.min(1, (L.stream.half - d) / .5));
  const r = Math.hypot(x, z);
  if (r > 16.8) h = Math.min(h, -(r - 16.8) * .9);
  return Math.max(h, -7);
}

/** The height the camera must clear at (x, z): the hall and its terrace, towers, bridge, gong, and the props. */
export function heavenGround(x, z) {
  let h = Math.max(heavenTerrain(x, z), 0);
  const { hall, bridge } = L;
  if (Math.abs(x - hall.x) < hall.width / 2 + 2.5 && z < hall.z + hall.depth / 2 + 3.2) h = Math.max(h, 11);
  if (Math.abs(x) < L.stairs.half + .5 && z < L.stairs.z + .4 && z > L.stairs.z - 3) h = Math.max(h, L.hall.terrace + .2);
  if (Math.abs(x - bridge.x) < 1.4 && Math.abs(z - bridge.z) < bridge.span / 2 + .6) h = Math.max(h, bridge.rise + 1.2);
  if (Math.hypot(x - L.gong[0], z - L.gong[1]) < 1.6) h = Math.max(h, 3.2);
  if (L.burners.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 1)) h = Math.max(h, 1.9);
  if (L.lanterns.some(([lx, lz]) => Math.hypot(x - lx, z - lz) < .6)) h = Math.max(h, 1.8);
  if (L.banners.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < .6)) h = Math.max(h, 4.4);
  if (L.vases.some(([vx, vz]) => Math.hypot(x - vx, z - vz) < .6)) h = Math.max(h, 1.3);
  if (Math.hypot(x - L.peachTree[0], z - L.peachTree[1]) < 2) h = Math.max(h, 4);
  if (L.trees.some(([tx, tz, s]) => Math.hypot(x - tx, z - tz) < 1.8 * s)) h = Math.max(h, 3.6);
  const r = Math.hypot(x, z);
  if (r > 16.5) h = Math.max(h, (r - 16.5) * 3);
  return h;
}

/** Whole tiles on the square grid of the marble plaza (not in the garden or the stream). */
const inGarden = (x, z) => Math.hypot(x - L.garden.x, z - L.garden.z) < L.garden.r;
const tiled = (x, z) => Math.hypot(x, z) < 16 && !inGarden(x, z) && streamDistance(x, z) > L.stream.half + .3;

/** Floor colours: marble tiles with jade rings, a cloud medallion, a golden imperial way, garden grass with petals, cloud stream. */
function heavenTint() {
  const marble = [0xf4f0e8, 0xeee8de, 0xdcd4c4, 0xe2dacb];
  const greens = [0x7fb85a, 0x8cc264, 0x76ae52, 0x98c86c];
  const clouds = [0xffffff, 0xf2f0fa, 0xe6e8f6, 0xfaf6ee];
  return (x, z, h) => {
    const r = Math.hypot(x, z), a = Math.atan2(x, z);
    if (heavenTerrain(x, z) < -.15) {
      const v = waves(x * 1.4, z * 1.4) * .7 + h * .3;
      return clouds[Math.max(0, Math.min(3, Math.floor(v * 4)))];
    }
    if (inGarden(x, z)) {
      if (h < .07) return 0xf6a8c0; // fallen petals
      if (h < .1) return 0xffffff;
      return greens[Math.max(0, Math.min(3, Math.floor((waves(x, z) * .7 + h * .3) * 4)))];
    }
    if (r < 3.6) {
      // The cloud medallion: a gold ring round red and gold sectors.
      if (r > 3) return h < .5 ? 0xd8483a : 0xc84034;
      if (r < .9) return 0xe8b83a;
      return (Math.floor((a + Math.PI) / TAU * 8) % 2) ? 0xf0c85a : 0xf8e4a8;
    }
    if (Math.abs(r - 6.6) < .45 || Math.abs(r - 11.4) < .45) return h < .5 ? 0x5fb89c : 0x56ac90;
    // The imperial way from the stairs to the medallion, and on to the south.
    if (Math.abs(x) < 1.6) return (Math.floor((z + 60) / 2) % 2) ? 0xf4d47a : 0xeec864;
    const u = Math.floor((x + 60) / 2), w = Math.floor((z + 60) / 2), k = hash2(u * 3.1, w * 1.7);
    if (k < .05) return 0xf0dca0;
    return marble[(u + w) % 2 ? Math.floor(k * 2) : 2 + Math.floor(k * 2)];
  };
}

/**
 * Builds the palace above the clouds. Returns the parts with tap reactions (gong, sky
 * dragon, peach tree, peach mess) and update/reset; the scene adds their sounds.
 */
export function createHeavenPalace(THREE, scene, kit) {
  const { mesh, matte, round, box, facet } = kit;
  scene.add(createPatternGround(THREE, { size: 120, segments: 120, tint: heavenTint(), jitter: .3, height: heavenTerrain,
    smooth: (x, z) => tiled(x, z) || tiled(x - 1, z - 1) || tiled(x + 1, z + 1), name: 'Heaven floor' }));
  const red = matte(0xc0322a), red2 = matte(0xa02a24), gold = matte(0xf0c040), gold2 = matte(0xd8a42e), white = matte(0xf6f2ea);
  const marble = matte(0xe8e2d6), jade = matte(0x4fae86), jade2 = matte(0x3a9070), dark = matte(0x3a2a22), cloud = matte(0xffffff);
  const glowMat = new THREE.MeshLambertMaterial({ color: 0xfff0b0, emissive: 0x9a6a20, flatShading: true });

  // The hall of the Jade Emperor on its high marble terrace, with wide stairs to the south.
  const H = L.hall;
  const hall = addGroup(THREE, scene, 'Jade Emperor’s hall', H.x, 0, H.z);
  mesh(box, marble, 0, H.terrace / 2, 1, H.width + 5, H.terrace, H.depth + 6, hall);
  mesh(box, white, 0, H.terrace + .05, 1, H.width + 5.2, .1, H.depth + 6.2, hall);
  for (let i = 0; i < 7; i++) {
    const z = H.depth / 2 + 4 + .28 + i * .3;
    mesh(box, i % 2 ? white : marble, 0, H.terrace - .12 - i * .23, z, L.stairs.half * 2, .24, .32, hall);
  }
  for (const s of [-1, 1]) mesh(box, white, s * (L.stairs.half + .2), H.terrace * .5, H.depth / 2 + 5.2, .35, H.terrace, 2.4, hall);
  // A balustrade along the terrace front.
  for (let i = 0; i < 18; i++) {
    const px = -H.width / 2 - 2.2 + i * (H.width + 4.4) / 17;
    if (Math.abs(px) < L.stairs.half + .3) continue;
    mesh(box, white, px, H.terrace + .4, H.depth / 2 + 3.9, .16, .7, .16, hall);
    mesh(round, gold, px, H.terrace + .82, H.depth / 2 + 3.9, .1, .1, .1, hall);
  }
  for (const s of [-1, 1]) mesh(box, white, s * (H.width / 4 + 2.6), H.terrace + .55, H.depth / 2 + 3.9, H.width / 2 - 1.6, .1, .1, hall);
  // Walls, columns, doors and windows, two golden roofs.
  const top = H.terrace;
  mesh(box, matte(0xd84a3a), 0, top + 2.4, -.4, H.width - 1, 4.4, H.depth - 1.2, hall);
  for (let i = 0; i < 8; i++) {
    const px = -H.width / 2 + 1 + i * (H.width - 2) / 7;
    mesh(new THREE.CylinderGeometry(.26, .3, 4.6, 8), red, px, top + 2.3, H.depth / 2 - .3, 1, 1, 1, hall);
    mesh(new THREE.CylinderGeometry(.38, .38, .2, 8), gold, px, top + .1, H.depth / 2 - .3, 1, 1, 1, hall);
  }
  for (const dx of [-1.3, 1.3]) {
    mesh(box, red2, dx, top + 1.7, H.depth / 2 - .95, 2.2, 3.2, .1, hall);
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) mesh(round, gold, dx - .6 + k * .6, top + .8 + j * .9, H.depth / 2 - .88, .06, .06, .04, hall);
  }
  for (const dx of [-5.4, 5.4]) {
    mesh(box, dark, dx, top + 2.2, H.depth / 2 - .95, 2.2, 1.8, .08, hall);
    for (let k = 0; k < 5; k++) mesh(box, gold2, dx - .88 + k * .44, top + 2.2, H.depth / 2 - .9, .06, 1.8, .06, hall);
    for (let k = 0; k < 4; k++) mesh(box, gold2, dx, top + 1.5 + k * .46, H.depth / 2 - .9, 2.2, .06, .06, hall);
  }
  mesh(box, red, 0, top + 4.8, H.depth / 2 - .3, H.width, .5, .5, hall);
  mesh(box, gold, 0, top + 5.5, H.depth / 2 + .1, 3.2, 1, .1, hall);
  mesh(box, red2, 0, top + 5.5, H.depth / 2 + .05, 3.4, 1.15, .08, hall);
  addRoof(THREE, kit, hall, { y: top + 5, w: H.width + 2.6, d: H.depth + 2.2, h: 1.8, color: 0xf0c040, edge: 0xd8a42e, gold: 0xc0322a });
  mesh(box, matte(0xd84a3a), 0, top + 7.4, 0, H.width * .55, 1.2, H.depth * .5, hall);
  addRoof(THREE, kit, hall, { y: top + 8, w: H.width * .65, d: H.depth * .7, h: 1.5, color: 0xf0c040, edge: 0xd8a42e, gold: 0xc0322a });
  for (const s of [-1, 1]) mesh(round, glowMat, s * 3.4, top + 4.3, H.depth / 2 + .2, .32, .4, .32, hall);
  // Clouds round the foot of the terrace.
  for (let i = 0; i < 12; i++) {
    const px = -H.width / 2 - 3 + i * (H.width + 6) / 11;
    if (Math.abs(px) < L.stairs.half + 1) continue;
    mesh(round, cloud, px, .3, H.depth / 2 + 4.3, .9 + (i % 3) * .2, .5, .6, hall);
  }
  // Two little towers beside the hall.
  for (const s of [-1, 1]) {
    const tower = addGroup(THREE, scene, 'Heaven tower', s * 13.2, 0, -16.4, s * -.5);
    mesh(box, marble, 0, .6, 0, 4, 1.2, 4, tower);
    for (const [px, pz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) mesh(new THREE.CylinderGeometry(.16, .18, 3.4, 8), red, px, 2.9, pz, 1, 1, 1, tower);
    mesh(box, red, 0, 4.6, 0, 3.2, .3, 3.2, tower);
    addRoof(THREE, kit, tower, { y: 4.7, w: 3.8, d: 3.8, h: 1.2, color: 0xf0c040, edge: 0xd8a42e, gold: 0xc0322a });
    mesh(box, matte(0xd84a3a), 0, 6.4, 0, 2, 1, 2, tower);
    addRoof(THREE, kit, tower, { y: 6.9, w: 2.6, d: 2.6, h: 1, color: 0xf0c040, edge: 0xd8a42e, gold: 0xc0322a });
    mesh(round, glowMat, 0, 3.6, 1.5, .28, .34, .28, tower);
  }

  // Cloud pillars round the plaza: white columns wound with golden clouds, lantern tops.
  const ring = addGroup(THREE, scene, 'Cloud pillars');
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + .26, r = 17.8;
    if (Math.cos(a) < -.7) continue; // the hall stands there
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(new THREE.CylinderGeometry(.45, .55, 6, 8), white, x, 3, z, 1, 1, 1, ring);
    mesh(new THREE.CylinderGeometry(.75, .75, .35, 8), gold, x, 6.1, z, 1, 1, 1, ring);
    mesh(round, glowMat, x, 6.6, z, .4, .45, .4, ring);
    for (let k = 0; k < 3; k++) mesh(round, cloud, x + Math.sin(a + k * 2) * .5, 1.4 + k * 1.6, z + Math.cos(a + k * 2) * .5, .7, .4, .55, ring);
    for (let k = 0; k < 2; k++) mesh(new THREE.TorusGeometry(.52, .07, 4, 10).rotateX(Math.PI / 2), gold, x, 2.2 + k * 2, z, 1, 1, 1, ring);
  }
  // A low white balustrade along the plaza's edge (not in front of the hall or over the stream).
  const rail = addGroup(THREE, scene, 'Plaza balustrade');
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * TAU, r = 16.6, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (Math.cos(a) < -.62 || streamDistance(x, z) < L.stream.half + .3) continue;
    mesh(box, white, x, .45, z, .18, .9, .18, rail);
    mesh(round, gold, x, .95, z, .11, .11, .11, rail);
    mesh(box, marble, x + Math.cos(a) * .8, .7, z - Math.sin(a) * .8, .1, .1, 1.5, rail).rotation.y = a;
  }

  // The cloud sea below the plaza and soft cloud banks beyond it (one InstancedMesh).
  const puffs = [];
  for (let i = 0; i < 70; i++) {
    const a = i / 70 * TAU * 3 + hash2(i, 3) * .4, r = 18.5 + (i % 7) * 3.4 + hash2(i, 5) * 2;
    puffs.push([Math.sin(a) * r, -2.2 + hash2(i, 7) * 2.6 - (r - 18) * .12, Math.cos(a) * r, 2.2 + hash2(i, 9) * 2.4]);
  }
  const cloudSea = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), puffs.length);
  cloudSea.name = 'Cloud sea';
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
  const tints = [0xffffff, 0xf4f0fa, 0xfaf4ec, 0xeef0fa].map(c => new THREE.Color(c));
  puffs.forEach(([x, y, z, s], i) => {
    matrix.compose(v.set(x, y, z), q, s3.set(s * 1.4, s * .6, s));
    cloudSea.setMatrixAt(i, matrix);
    cloudSea.setColorAt(i, tints[i % 4]);
  });
  scene.add(cloudSea);

  // The cloud stream with drifting puffs, and the jade bridge with rainbow arches.
  const streamPuffs = Array.from({ length: 12 }, (_, i) => {
    const p = new THREE.Mesh(kit.round, cloud);
    p.name = 'Stream cloud';
    p.scale.set(.7 + (i % 3) * .2, .35, .55);
    scene.add(p);
    return { p, phase: i / 12, side: (hash2(i, 11) - .5) * 1.6 };
  });
  const B = L.bridge, chord = B.span, R = (chord * chord / 4 + B.rise * B.rise) / (2 * B.rise), arc = 2 * Math.asin(chord / 2 / R);
  const bridge = addGroup(THREE, scene, 'Rainbow bridge', B.x, -.2, B.z);
  const deckAt = t => { const ang = -arc / 2 + t * arc; return [Math.sin(ang) * R, Math.cos(ang) * R - (R - B.rise)]; };
  for (let i = 0; i < 10; i++) {
    const [z0, y0] = deckAt(i / 10), [z1, y1] = deckAt((i + 1) / 10);
    const seg = mesh(box, i % 2 ? jade : jade2, 0, (y0 + y1) / 2, (z0 + z1) / 2, 1.9, .16, Math.hypot(z1 - z0, y1 - y0) + .04, bridge);
    seg.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
    for (const s of [-1, 1]) mesh(box, red, s * .9, (y0 + y1) / 2 + .35, (z0 + z1) / 2, .08, .08, Math.hypot(z1 - z0, y1 - y0) + .04, bridge).rotation.x = seg.rotation.x;
    for (const s of [-1, 1]) mesh(box, red, s * .9, y0 + .2, z0, .1, .42, .1, bridge);
  }
  const rainbow = [0xe84a4a, 0xf0a040, 0xf6dc4a, 0x6ac46a, 0x4a9ae8];
  for (const s of [-1, 1]) rainbow.forEach((c, k) => {
    const band = mesh(new THREE.TorusGeometry(R - .12 - k * .12, .06, 4, 18, arc), matte(c), s * .98, B.rise - R - .1, 0, 1, 1, 1, bridge);
    band.rotation.set(0, Math.PI / 2, Math.PI / 2 - arc / 2);
  });

  // The peach garden: the trees of immortality, the one Wukong eats from, flowers.
  const peachTree = createPeachTree(THREE, scene, kit, L.peachTree[0], L.peachTree[1], { scale: 1.3, yaw: .6, name: 'Peach tree of immortality' });
  const trees = L.trees.map(([x, z, s], i) => createPeachTree(THREE, scene, kit, x, z, { scale: s * 1.2, yaw: i * 1.3, name: 'Garden peach tree' }));
  const flowerSpots = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 1.5 + (i * 37 % 45) / 10;
    const x = L.garden.x + Math.sin(a) * r, z = L.garden.z + Math.cos(a) * r;
    if (Math.hypot(x - L.peachTree[0], z - L.peachTree[1]) > 1 && L.trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > .9)) flowerSpots.push([x, z]);
  }
  createFlowers(THREE, scene, flowerSpots, { name: 'Garden flowers', colors: [0xf6a0b8, 0xffffff, 0xf6d24a, 0xc8a0f0] });
  // A garden stool and table of jade, and a basket of picked peaches.
  const table = addGroup(THREE, scene, 'Jade table', -12.8, 0, -6.6);
  mesh(new THREE.CylinderGeometry(.7, .7, .1, 10), jade, 0, .75, 0, 1, 1, 1, table);
  mesh(new THREE.CylinderGeometry(.18, .3, .7, 8), jade2, 0, .35, 0, 1, 1, 1, table);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(new THREE.CylinderGeometry(.22, .25, .45, 8), jade2, Math.sin(a) * 1.1, .22, Math.cos(a) * 1.1, 1, 1, 1, table); }
  for (let i = 0; i < 5; i++) mesh(round, i % 2 ? matte(0xee7f6a) : matte(0xf6a46a), Math.sin(i * 1.3) * .25, .88, Math.cos(i * 1.3) * .25, .1, .1, .1, table);
  // The mess Wukong leaves: bitten peaches and stones on the grass (shown once he has eaten).
  const mess = addGroup(THREE, scene, 'Peach mess', 0, 0, 0);
  const peachMat = matte(0xf6a46a), stoneMat = matte(0x8a5a3a), leafMat = matte(0x6fa84c);
  [[-4.6, .8], [-2.4, 1.8], [-4.2, -.8], [-1.8, -.2], [-5.2, 2.2], [-3, 2.6], [-2.2, -1.4], [-5.6, -.2], [-1.2, 1.2]].forEach(([x, z], i) => {
    if (i % 3 === 2) mesh(round, stoneMat, x, .06, z, .08, .06, .1, mess);
    else { mesh(round, peachMat, x, .1, z, .13, .1, .13, mess); mesh(round, matte(0xfff0c8), x, .16, z + .02, .08, .02, .08, mess); }
    if (i % 2) mesh(round, leafMat, x + .12, .03, z, .08, .02, .05, mess);
  });

  // The great gong on a red stand with golden dragons' heads; tap: it swings and booms.
  const gongStand = addGroup(THREE, scene, 'Gong stand', L.gong[0], 0, L.gong[1], L.gong[2]);
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.1, .12, 2.8, 8), red, s * 1.1, 1.4, 0, 1, 1, 1, gongStand);
    mesh(box, marble, s * 1.1, .15, 0, .5, .3, .7, gongStand);
    mesh(round, gold, s * 1.3, 2.75, 0, .2, .18, .24, gongStand);
  }
  mesh(box, red, 0, 2.75, 0, 2.6, .18, .2, gongStand);
  const gongDisc = addGroup(THREE, gongStand, 'Heaven gong', 0, 2.6, 0);
  mesh(new THREE.CylinderGeometry(.85, .85, .08, 16).rotateX(Math.PI / 2), gold2, 0, -1.05, 0, 1, 1, 1, gongDisc);
  mesh(new THREE.CylinderGeometry(.3, .3, .1, 12).rotateX(Math.PI / 2), gold, 0, -1.05, .02, 1, 1, 1, gongDisc);
  mesh(new THREE.TorusGeometry(.75, .04, 4, 16), gold, 0, -1.05, .04, 1, 1, 1, gongDisc);
  for (const s of [-1, 1]) mesh(box, matte(0xc8b07a), s * .5, -.1, 0, .02, .2, .02, gongDisc);
  const mallet = addGroup(THREE, gongStand, 'Gong mallet', .75, .75, .45);
  mesh(new THREE.CylinderGeometry(.03, .03, .8, 6), matte(0x7a5230), 0, .4, 0, 1, 1, 1, mallet);
  mesh(round, red, 0, .82, 0, .12, .12, .12, mallet);
  let boom = 0, swing = 0;
  const gongTap = createTapReaction({ duration: 2.4, apply(p) { boom = pulse(p); }, rest() { boom = 0; } });

  // Golden incense burners (tripods) with smoke, lanterns, banners and jade vases.
  const smokeMat = new THREE.MeshLambertMaterial({ color: 0xf0f0f6, transparent: true, opacity: .55, depthWrite: false });
  const smoke = [];
  for (const [bx, bz] of L.burners) {
    const burner = addGroup(THREE, scene, 'Incense burner', bx, 0, bz);
    mesh(box, marble, 0, .15, 0, 1.3, .3, 1.3, burner);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(new THREE.CylinderGeometry(.06, .08, .5, 6), gold2, Math.sin(a) * .35, .5, Math.cos(a) * .35, 1, 1, 1, burner); }
    mesh(round, gold, 0, .95, 0, .55, .42, .55, burner);
    mesh(new THREE.ConeGeometry(.42, .5, 8), red, 0, 1.45, 0, 1, 1, 1, burner);
    mesh(round, gold, 0, 1.75, 0, .1, .1, .1, burner);
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(kit.round, smokeMat);
      s.name = 'Incense smoke';
      burner.add(s);
      smoke.push({ s, phase: i / 4 + bx });
    }
  }
  for (const [lx, lz] of L.lanterns) {
    const lantern = addGroup(THREE, scene, 'Stone lantern', lx, 0, lz);
    mesh(box, white, 0, .2, 0, .6, .4, .6, lantern);
    mesh(new THREE.CylinderGeometry(.1, .12, .7, 6), white, 0, .75, 0, 1, 1, 1, lantern);
    mesh(box, glowMat, 0, 1.25, 0, .42, .38, .42, lantern);
    mesh(new THREE.ConeGeometry(.42, .3, 4).rotateY(Math.PI / 4), gold, 0, 1.6, 0, 1, 1, 1, lantern);
  }
  const flags = L.banners.map(([bx, bz], i) => {
    const pole = addGroup(THREE, scene, 'Banner pole', bx, 0, bz);
    mesh(new THREE.CylinderGeometry(.06, .07, 4.4, 6), red2, 0, 2.2, 0, 1, 1, 1, pole);
    mesh(round, gold, 0, 4.45, 0, .12, .12, .12, pole);
    const flag = addGroup(THREE, pole, 'Banner flag', 0, 4, 0);
    mesh(box, i ? gold : red, 0, -1, .45, .04, 2, .8, flag);
    mesh(box, i ? red : gold, 0, -1, .45, .05, 1.2, .3, flag);
    return flag;
  });
  for (const [vx, vz] of L.vases) {
    const vase = addGroup(THREE, scene, 'Jade vase', vx, 0, vz);
    mesh(round, jade, 0, .55, 0, .38, .5, .38, vase);
    mesh(new THREE.CylinderGeometry(.16, .22, .35, 8), jade2, 0, 1.08, 0, 1, 1, 1, vase);
    mesh(new THREE.TorusGeometry(.38, .04, 4, 12).rotateX(Math.PI / 2), gold, 0, .6, 0, 1, 1, 1, vase);
    for (let i = 0; i < 3; i++) mesh(round, matte(0xf6a0b8), Math.sin(i * 2) * .12, 1.35, Math.cos(i * 2) * .12, .12, .1, .12, vase);
  }

  // The sky dragon circling overhead: a long body of segments, golden scales, a big head.
  const dragon = addGroup(THREE, scene, 'Sky dragon');
  const dragonGreen = matte(0x3fb07a), dragonBelly = matte(0xf4e0a0), dragonGold = matte(0xf0c040), dragonRed = matte(0xd8483a);
  const segments = Array.from({ length: 16 }, (_, i) => {
    const seg = addGroup(THREE, dragon, 'Dragon segment');
    const r = .42 * (1 - i / 22);
    mesh(round, dragonGreen, 0, 0, 0, r, r, r * 1.5, seg);
    mesh(round, dragonBelly, 0, -r * .45, 0, r * .75, r * .5, r * 1.3, seg);
    mesh(new THREE.ConeGeometry(r * .3, r * .9, 4), i % 2 ? dragonRed : dragonGold, 0, r * 1, 0, 1, 1, 1, seg);
    if (i === 4 || i === 11) for (const s of [-1, 1]) {
      const leg = mesh(new THREE.CylinderGeometry(.05, .07, .5, 5), dragonGreen, s * r * .9, -r * .7, 0, 1, 1, 1, seg);
      leg.rotation.z = s * .7;
      mesh(round, dragonGold, s * (r * .9 + .2), -r * .7 - .18, 0, .08, .06, .1, seg);
    }
    return seg;
  });
  const tailFin = segments[segments.length - 1];
  mesh(new THREE.ConeGeometry(.3, .7, 4), dragonRed, 0, 0, -.5, 1, .3, 1, tailFin).rotation.x = -Math.PI / 2;
  const head = addGroup(THREE, dragon, 'Dragon head');
  mesh(round, dragonGreen, 0, 0, 0, .55, .45, .6, head);
  mesh(round, dragonGreen, 0, -.08, .55, .38, .28, .45, head);
  mesh(round, dragonBelly, 0, -.25, .55, .34, .14, .42, head);
  mesh(round, dark, -.14, .04, .95, .05, .04, .03, head); mesh(round, dark, .14, .04, .95, .05, .04, .03, head);
  for (const s of [-1, 1]) {
    mesh(round, white, s * .32, .2, .32, .14, .14, .1, head);
    mesh(round, dark, s * .35, .21, .4, .07, .08, .04, head);
    const horn = mesh(new THREE.ConeGeometry(.07, .7, 5), dragonGold, s * .22, .5, -.2, 1, 1, 1, head);
    horn.rotation.set(-.7, 0, -s * .3);
    const whisker = mesh(new THREE.CylinderGeometry(.015, .02, .9, 4), dragonGold, s * .4, -.1, .8, 1, 1, 1, head);
    whisker.rotation.set(.6, 0, s * 1.2);
    mesh(round, dragonRed, s * .3, .1, -.35, .2, .3, .14, head);
  }
  mesh(round, dragonGold, 0, -.3, -.1, .3, .12, .3, head); // beard
  const pearl = mesh(round, glowMat, 0, -.4, 1.2, .16, .16, .16, head);
  pearl.name = 'Dragon pearl';
  let fly = 0, curl = 0, curling = 0;
  const dragonTap = createTapReaction({ duration: 2.6, apply(p) { curl = pulse(p); curling = p; }, rest() { curl = 0; curling = 0; } });
  const dragonPath = (a, i, out) => {
    // Round the plaza high up, the body waving; a tap coils it into a corkscrew.
    const wave = Math.sin(fly * 1.3 - i * .45), coil = curling * TAU * 1.5 - i * .5;
    const r = 12.8 + .4 * wave + 1.6 * curl * Math.cos(coil);
    const y = 9 + .6 * wave + 1.6 * curl * Math.sin(coil) + 1.2 * curl;
    out.set(Math.sin(a) * r, y, Math.cos(a) * r);
    return out;
  };
  const pos = new THREE.Vector3(), next = new THREE.Vector3();
  // Points a part from `at` toward `to` by heading and pitch (YXZ), the heading unwrapped
  // so that it never jumps by a whole turn as the dragon circles.
  const headings = new Float32Array(segments.length + 1);
  head.rotation.order = 'YXZ';
  for (const seg of segments) seg.rotation.order = 'YXZ';
  const aim = (part, at, to, i) => {
    part.position.copy(at);
    const dx = to.x - at.x, dy = to.y - at.y, dz = to.z - at.z, want = Math.atan2(dx, dz);
    headings[i] += Math.atan2(Math.sin(want - headings[i]), Math.cos(want - headings[i]));
    part.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), headings[i], 0);
  };
  const birds = addBirds(THREE, scene, kit, { count: 5, radius: 22, y: 7, color: 0xffffff });

  // Little islands with pavilions floating far away, and a rainbow.
  const far = addGroup(THREE, scene, 'Far islands');
  [[.9, 46, 2], [2.1, 52, -1], [3.6, 44, 3], [4.6, 50, .5], [5.6, 48, 1.5]].forEach(([a, r, y], i) => {
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(new THREE.ConeGeometry(3.2, 4, 6), matte(0x8a8a9a), x, y - 2, z, 1, 1, 1, far).rotation.x = Math.PI;
    mesh(new THREE.CylinderGeometry(3.2, 3.2, .6, 8), matte(0x7fb85a), x, y + .3, z, 1, 1, 1, far);
    mesh(box, red, x, y + 1.4, z, 1.4, 1.6, 1.4, far);
    addRoof(THREE, kit, addGroup(THREE, far, 'Island roof', x, y, z, a), { y: 2.2, w: 2.2, d: 2.2, h: .9, color: i % 2 ? 0x3f8a6a : 0xf0c040, edge: 0xd8a42e, gold: 0xc0322a });
    for (let k = 0; k < 3; k++) mesh(round, cloud, x + Math.sin(k * 2.1) * 3, y - .4, z + Math.cos(k * 2.1) * 3, 2, .7, 1.4, far);
  });
  const bow = addGroup(THREE, scene, 'Rainbow', 30, -6, -52, -.5);
  rainbow.forEach((c, k) => {
    const band = new THREE.Mesh(new THREE.TorusGeometry(30 - k * 1.1, .55, 4, 32, Math.PI), new THREE.MeshBasicMaterial({ color: c, fog: false }));
    band.name = 'Rainbow band';
    bow.add(band);
  });

  let time = 0;
  return {
    peachTree, trees, mess,
    gong: { object: gongStand, hit: createHitBox(THREE, gongStand, { y: 1.6, radius: 1.3, name: 'Gong hit area' }), tap: gongTap },
    dragon: { object: head, body: dragon, hit: createHitBox(THREE, head, { y: 0, radius: 1.2, name: 'Sky dragon hit area' }), tap: dragonTap },
    update(dt) {
      if (!(dt > 0)) return;
      time += dt;
      gongTap.update(dt); dragonTap.update(dt);
      // The gong swings back and forth, the mallet strikes at the start.
      swing += dt * 6;
      gongDisc.rotation.x = .18 * boom * Math.sin(swing);
      mallet.rotation.z = .5 * boom;
      // The dragon: speeds a little while it curls.
      fly += dt * (1 + .6 * curl);
      const base = fly * .22;
      dragonPath(base + .075, -1, next);
      dragonPath(base, 0, pos);
      aim(head, pos, next, 0);
      segments.forEach((seg, i) => {
        dragonPath(base - (i + 1) * .075, i + 1, pos);
        dragonPath(base - i * .075, i, next);
        aim(seg, pos, next, i + 1);
      });
      for (const tree of [peachTree, ...trees]) tree.update(dt);
      for (const flag of flags) flag.rotation.y = .12 * Math.sin(time * 1.2 + flag.parent.position.x);
      for (const { s, phase } of smoke) {
        const k = (time * .25 + phase) % 1;
        s.position.set(.1 * Math.sin(k * 6 + phase * 3), 1.9 + k * 1.8, .1 * Math.cos(k * 5));
        s.scale.setScalar(.1 + k * .3);
      }
      for (const { p, phase, side } of streamPuffs) {
        const k = (time * .03 + phase) % 1, [ax, az] = L.stream.from, [bx, bz] = L.stream.to;
        p.position.set(ax + (bx - ax) * k, -.75 + .08 * Math.sin(time + phase * 9), az + (bz - az) * k + side * .5);
      }
      birds(time);
    },
    reset() {
      time = 0; fly = 0; swing = 0; headings.fill(0);
      gongTap.reset(); dragonTap.reset();
      boom = curl = curling = 0;
      gongDisc.rotation.x = 0; mallet.rotation.set(0, 0, 0);
      peachTree.reset(); for (const tree of trees) tree.reset();
      mess.visible = false;
      this.update(1e-6);
    },
  };
}
