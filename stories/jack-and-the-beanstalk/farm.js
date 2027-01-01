import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createHitBox } from '../../core/story-scene.js';
import { createCottage } from './farm-cottage.js';
import { addFarmLife } from './farm-life.js';
import { createFarmLand, leafBall, leafy, pathCenter } from './farm-land.js';
import { reactiveProp } from './farm-activities.js';

// Small things that stand about the yard, also the hiding places of the puzzle (puzzle-farm.js).
export function addBerryBush(THREE, { round }, parent, x, z) {
  const ball = leafBall(THREE, 1), greens = leafy([0x557f42, 0x6f9a4c, 0x98bd5c]), bush = createPainter(THREE);
  for (let i = 0; i < 5; i++) bush.add(ball, greens, { at: [(i - 2) * .22, .28 + .15 * ((i * 2) % 3) / 2, .1 * Math.sin(i * 4)], turn: [i, i * 2, 0], scale: [.33, .31, .31] });
  for (let i = 0; i < 16; i++) { const a = i * 2.4, h = hash2(i, x); bush.add(round, h > .4 ? 0xcf5d62 : 0x7a4a8a, { at: [Math.cos(a) * .48, .2 + .4 * h, .18 + .2 * Math.abs(Math.sin(a))], scale: [.045, .045, .045] }); }
  bush.mesh('Berry hedge', addGroup(THREE, parent, 'Berry bush', x, 0, z, x), { flatShading: true });
}

/** `y` is the height of its middle (.21 on the ground). */
export function addHayBale(THREE, { mesh, matte, box }, parent, x, y, z, yaw = 0) {
  const hay = [0xd0a64f, 0xe1bd68, 0xb88640].map(matte), bale = addGroup(THREE, parent, 'Hay bale', x, y, z, yaw);
  mesh(box, hay[0], 0, 0, 0, .73, .41, .53, bale);
  for (const side of [-1, 1]) mesh(box, hay[2], .21 * side, 0, 0, .049, .431, .547, bale);
  for (let i = 0; i < 4; i++) mesh(box, hay[i % 2], 0, -.128 + i * .071, .272, .69, .016, .02, bale);
}

export function addBarrel(THREE, { mesh, matte }, parent, x, z) {
  mesh(new THREE.CylinderGeometry(.24, .22, .62, 12), matte(0xbb8a55), x, .31, z, 1, 1, 1, parent);
  for (const y of [.18, .47]) mesh(new THREE.CylinderGeometry(.247, .247, .052, 12, 1, true), matte(0x7b5040), x, y, z, 1, 1, 1, parent);
}

function addFarmyardDecor(THREE, kit, scenery, { shed: site }) {
  const { mesh, matte, box, facet, round } = kit;
  const fieldstone = [0x9c9381, 0xb0a68d, 0xc2b49b].map(matte);
  const boards = [0xa77154, 0xb67e5a, 0xc28e67].map(matte);
  const wood = matte(0x785240), slate = matte(0x6b777a);
  const shed = addGroup(THREE, scenery, 'Grain shed', site.x, 0, site.z);
  mesh(box, fieldstone[0], 0, .09, 0, 2.04, .18, 1.53, shed);
  mesh(box, wood, 0, .83, 0, 1.94, 1.37, 1.43, shed);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      mesh(box, boards[i % 3], (i - 4) * .219, .84, .718 * side, .211, 1.35, .055, shed);
    }
    for (let i = 0; i < 6; i++) {
      mesh(box, boards[(i + 1) % 3], .975 * side, .84, (i - 2.5) * .238, .055, 1.35, .227, shed);
    }
    mesh(box, slate, side * .512, 1.73, 0, 1.18, .12, 1.82, shed).rotation.z = -.37 * side;
  }
  const gable = new THREE.Shape().moveTo(-.99, 1.49).lineTo(.99, 1.49).lineTo(0, 1.92).closePath();
  const cap = new THREE.ExtrudeGeometry(gable, { depth: 1.43, bevelEnabled: false }).translate(0, 0, -.715);
  mesh(cap, boards[0], 0, 0, 0, 1, 1, 1, shed);
  mesh(box, wood, -.18, .72, .759, .78, 1.1, .075, shed);
  mesh(box, boards[2], -.18, .72, .805, .7, .075, .044, shed).rotation.z = .58;
  mesh(round, matte(0xe1b66a), .057, .72, .822, .04, .04, .03, shed);
  mesh(box, matte(0x82a3a4), .54, 1.08, .759, .34, .27, .04, shed);
  for (let i = 0; i < 6; i++) {
    const stone = mesh(facet, fieldstone[i % 3], site.x - .16 + i * .30, .018, site.z + .97 + i * .36, .22, .055, .19, scenery);
    stone.rotation.y = i * .8;
  }
  const canvas = [0xbb9b73, 0xcdaf83].map(matte);
  for (const [x, z, scale] of [[-6.36, -2.14, 1], [-6.94, -2.21, .82], [-5.93, -2.4, .76]]) {
    const sack = addGroup(THREE, scenery, 'Grain sack', x, 0, z);
    sack.scale.setScalar(scale);
    mesh(round, canvas[0], 0, .345, 0, .245, .37, .209, sack);
    mesh(facet, canvas[1], 0, .694, 0, .12, .102, .096, sack);
    mesh(round, wood, 0, .643, 0, .112, .023, .095, sack);
  }

  const trough = addGroup(THREE, scenery, 'Stock trough', 6.33, 0, .11, .22);
  mesh(box, boards[0], 0, .19, 0, 1.29, .25, .585, trough);
  mesh(box, matte(0x7fadb0), 0, .316, 0, 1.08, .028, .42, trough);
  for (const side of [-1, 1]) {
    mesh(box, wood, 0, .36, side * .258, 1.3, .15, .09, trough);
    mesh(box, boards[1], side * .61, .36, 0, .09, .15, .52, trough);
    mesh(box, wood, side * .42, .079, 0, .12, .15, .68, trough);
  }
  for (const [x, z] of [[-6.84, 2.41], [-4.61, 5.07], [6.48, 5.11], [7.5, 1.91], [3.23, -5.3]]) addBerryBush(THREE, kit, scenery, x, z);
  const crate = addGroup(THREE, scenery, 'Produce crates', 7.1, 0, -1.45, -.2);
  for (const [x, y, z] of [[0, .17, 0], [.66, .17, .14], [.65, .5, .15]]) {
    mesh(box, boards[1], x, y, z, .58, .33, .51, crate);
    for (const sign of [-1, 1]) {
      mesh(box, wood, x + sign * .212, y, z + .267, .068, .34, .033, crate);
      mesh(box, boards[0], x, y + .18, z + sign * .17, .59, .035, .075, crate);
    }
  }
}

export function createFarmSet({ THREE, scene, kit, sound }, layout, { interactiveWindow = false } = {}) {
  const { mesh, matte, box, round, facet } = kit;
  const scenery = addGroup(THREE, scene, 'Farm yard');
  addFarmyardDecor(THREE, kit, scenery, layout);
  const sites = Object.values(layout).filter(item => item && Number.isFinite(item.x));
  const { clouds } = createFarmLand(THREE, scene, layout, { open: (x, z) => plantable(x, z, layout, sites) });
  const life = addFarmLife(THREE, scene);
  const beam = matte(0x7b5040), fence = matte(0xbb8a55);
  const leaves = [0x7da543, 0x60914b, 0xaac04f].map(matte);

  const { house, door, windows, glass, drawSmoke } = createCottage(THREE, kit, scenery, layout.cottage);

  const pail = addGroup(THREE, scene, 'Empty milk pail', layout.pail.x, 0, layout.pail.z);
  mesh(box, fence, 0, .08, 0, .57, .16, .53, pail);
  const bucket = addGroup(THREE, pail, 'Pail tilt', 0, .19, 0);
  const metal = matte(0x8d9899);
  const inside = new THREE.MeshLambertMaterial({ color: 0x7c898a, side: THREE.DoubleSide, flatShading: true });
  mesh(new THREE.CylinderGeometry(.237, .178, .34, 12, 1, true), inside, 0, .17, 0, 1, 1, 1, bucket);
  mesh(new THREE.CylinderGeometry(.18, .175, .039, 12), metal, 0, .02, 0, 1, 1, 1, bucket);
  mesh(new THREE.TorusGeometry(.237, .021, 6, 18), metal, 0, .34, 0, 1, 1, 1, bucket).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.24, .012, 5, 14, Math.PI), matte(0x5a6265), 0, .28, 0, 1, 1, 1, bucket).rotation.x = -.55;

  // The open gate lines up with the dirt path and the walk to market.
  const gateZ = 4.3, gateX = pathCenter(gateZ), rails = createPainter(THREE), pine = [0xbb8a55, 0xc79861, 0xad7c4b];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const px = gateX + side * (1.67 + i * 1.09), tall = i ? .8 : 1.06;
      rails.add(box, 0x7b5040, { at: [px, tall / 2, gateZ], turn: [0, 0, .025 * Math.sin(px * 7)], scale: [.14, tall, .14] })
        .add(new THREE.ConeGeometry(.11, .1, 4), 0x8c5f4a, { at: [px, tall + .04, gateZ], turn: [0, Math.PI / 4, 0] });
      if (i < 3) for (const y of [.26, .46, .66]) rails.add(box, pickTone(pine, hash2(px, y)), { at: [px + side * .545, y, gateZ + .01], turn: [0, 0, .03 * Math.sin(px * 5 + y * 9)], scale: [1.12, .09, .05] });
    }
    for (let k = 0; k < 7; k++) { // ox-eye daisies and grass at the foot of the gate posts
      const px = gateX + side * (1.5 + .12 * Math.cos(k * 2)), pz = gateZ + .16 * Math.sin(k * 2.4);
      rails.add(new THREE.ConeGeometry(.02, .26, 3), 0x7aa54a, { at: [px, .12, pz], turn: [.2 * Math.sin(k), k, 0] });
      if (k % 2) rails.add(round, k % 3 ? 0xffffff : 0xf3c04a, { at: [px, .27, pz], scale: [.045, .03, .045] });
    }
  }
  // The gate itself stands wide open against the fence.
  const open = (t, y, sx, sy, sz, roll = 0) => rails.add(box, 0xd2a871, { at: [gateX - 1.67 - t * .62, y, gateZ - .1 - t * .84], turn: [0, Math.PI / 2 + .64, roll], scale: [sx, sy, sz] });
  for (const y of [.24, .5, .78]) open(.62, y, 1.2, .1, .045);
  for (const t of [.06, 1.18]) open(t, .52, .1, .74, .06);
  open(.62, .51, 1.24, .08, .03, .42);
  rails.mesh('Yard fence', scenery, { flatShading: true });

  // The old oak: a trunk that flares into roots, boughs, a deep crown with apples, and a swing.
  const oak = addGroup(THREE, scenery, 'Orchard tree', layout.tree.x, 0, layout.tree.z), wood = createPainter(THREE), bark = (px, py, pz) => pickTone([0x6b4a39, 0x7b5744, 0x8a6650], hash2(Math.round(px * 30), Math.round(py * 9 + pz * 30)));
  wood.add(new THREE.LatheGeometry([[.42, 0], [.27, .16], [.21, .5], [.18, 1.1], [.17, 1.7], [.19, 2.3]].map(([r, y]) => new THREE.Vector2(r, y)), 9), bark);
  for (let k = 0; k < 6; k++) wood.add(new THREE.ConeGeometry(.1, .6, 5), bark, { at: [Math.sin(k * 1.05) * .36, .06, Math.cos(k * 1.05) * .36], turn: [1.25, k * 1.05, 0] });
  for (const [a, tilt, long, y] of [[.3, .85, 1.3, 2.2], [1.7, .7, 1.2, 2.3], [2.9, .9, 1.25, 2.15], [4.2, .6, 1.3, 2.35], [5.3, .8, 1.15, 2.2]])
    wood.add(new THREE.CylinderGeometry(.045, .1, long, 6).translate(0, long / 2, 0), bark, { at: [0, y, 0], turn: [tilt, a, 0] });
  wood.add(round, 0x4a3430, { at: [.02, 1.35, .175], scale: [.07, .1, .03] });
  wood.mesh('Oak trunk', oak, { flatShading: true });
  const crown = addGroup(THREE, oak, 'Moving foliage', 0, 2.15, 0), foliage = createPainter(THREE), leaf = leafBall(THREE, 2, .2), tones = leafy([0x5b8a3f, 0x7ba747, 0xa9c956]);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.399, k = i < 7 ? .78 : .42, size = i < 7 ? .7 : .62;
    foliage.add(leaf, tones, { at: [Math.sin(a) * k, .42 + (i < 7 ? (i % 3) * .24 : .95 + (i % 2) * .22), Math.cos(a) * k], turn: [i, i * 2, 0], scale: [size, size * .82, size] });
  }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.399, px = Math.sin(a) * 1.2, pz = Math.cos(a) * 1.2, y = .18 + .75 * hash2(i, 3);
    foliage.add(round, i % 3 ? 0xdb5a3c : 0xeb8a4a, { at: [px, y, pz], scale: [.085, .088, .085] }).add(box, 0x5f4636, { at: [px, y + .1, pz], scale: [.014, .06, .014] });
  }
  foliage.mesh('Crown of leaves', crown, { flatShading: true });
  const swing = addGroup(THREE, oak, 'Tree swing', -.92, 2.42, .5), ropes = createPainter(THREE);
  for (const side of [-1, 1]) ropes.add(box, 0xcbb07c, { at: [side * .2, -.92, 0], scale: [.022, 1.84, .022] });
  ropes.add(box, 0x9a6a45, { at: [0, -1.84, 0], scale: [.52, .045, .2] }).mesh('Swing seat', swing, { flatShading: true });

  // Cluster the small static details around farm structures and the gate edges.
  for (const [x, y, z, yaw] of [[5.5, .21, 2.63, .14], [6.24, .21, 2.78, -.18], [5.91, .62, 2.7, .23], [-3.41, .2, 5.38, -.3]]) addHayBale(THREE, kit, scenery, x, y, z, yaw);
  const log = new THREE.CylinderGeometry(.105, .116, .59, 8).rotateX(Math.PI / 2);
  const grain = new THREE.CircleGeometry(.095, 8);
  for (const [i, [dx, y]] of [[-.26, .12], [0, .12], [.26, .12], [-.13, .31], [.13, .31], [0, .49]].entries()) {
    mesh(log, beam, .71 + dx, y, -3.93 + (i % 2) * .05, 1, 1, 1, scenery);
    mesh(grain, fence, .71 + dx, y, -3.623 + (i % 2) * .05, 1, 1, 1, scenery);
  }
  for (const [x, z] of [[-.11, -1.18], [.53, -2.29], [-3.83, -4.88]]) addBarrel(THREE, kit, scenery, x, z);
  const stone = [0xaaa492, 0xbdb198, 0x9c9e88].map(matte);
  for (let i = 0; i < 14; i++) {
    const px = -6.3 + i * .38, pz = -5.4 + Math.sin(i * .6) * .2;
    for (const row of [0, 1]) {
      mesh(round, stone[(i + row) % 3], px + row * .13, .12 + row * .19, pz, .25, .146, .28, scenery);
    }
  }
  for (const [px, pz] of [[-3.55, -1.31], [-.64, -1.31], [3.38, 3.83], [-1.78, 3.93]]) {
    mesh(box, beam, px, .16, pz, .62, .3, .31, scenery);
    for (let i = -1; i <= 1; i++) {
      mesh(facet, leaves[(i + 1) % 3], px + i * .18, .32, pz, .084, .12, .075, scenery);
      mesh(round, matte(i === 0 ? 0xf0c168 : 0xd48b8e), px + i * .18, .42, pz, .071, .058, .066, scenery);
    }
  }
  const tipping = reactiveProp('pail', pail, createHitBox(THREE, pail, { radius: .36, y: .38 }),
    () => sound('pail'), weight => { bucket.rotation.x = .82 * weight; }, () => { bucket.rotation.x = 0; });
  const windowTarget = interactiveWindow
    ? reactiveProp('cottage-window', windows, undefined, () => sound('windowLight'),
      amount => { glass.emissive.setHex(0xf5c36b); glass.emissiveIntensity = amount * .68; },
      () => { glass.emissiveIntensity = 0; })
    : null;
  let shake = 0;
  return {
    clouds, life,
    window: windowTarget,
    /** Lamplight behind the panes, for a night. */
    lamp(amount) { glass.emissive.setHex(0xf5c36b); glass.emissiveIntensity = amount; },
    pail: tipping,
    cottage: reactiveProp('cottage', house, undefined, () => sound('door'),
      weight => { door.rotation.y = -.78 * weight; }, () => { door.rotation.y = 0; }, time => { drawSmoke(time); life.update(time); clouds.rotation.y = time * .0012; }),
    tree: reactiveProp('orchard-tree', oak, createHitBox(THREE, oak, { radius: 1.47, y: 2.6 }), () => sound('leaves'),
      weight => { shake = weight; }, () => { shake = 0; }, time => {
        crown.rotation.z = .016 * Math.sin(time * 1.1) + .2 * shake * Math.cos(time * 9);
        crown.rotation.x = .012 * Math.sin(time * .8 + 1);
        swing.rotation.x = .07 * Math.sin(time * 1.7) + .5 * shake * Math.sin(time * 3);
      }),
  };
}

/** May long grass grow at (x, z)? Not on a thing, a wall or a place where people walk. */
function plantable(x, z, layout, sites) {
  if (Math.abs(x - layout.cottage.x) < 2.35 && Math.abs(z - layout.cottage.z) < 2.3) return false;
  if (Math.abs(x - layout.shed.x) < 1.2 && Math.abs(z - layout.shed.z) < 1) return false;
  if (Math.hypot(x - 2.3, z + 1.8) < 1.25 || Math.hypot((x + 1) / 2.3, (z - .8) / 1.3) < 1) return false;
  return sites.every(item => Math.hypot(x - item.x, z - item.z) > (item === layout.garden ? 1.5 : item === layout.chickens ? 1.9 : .72));
}
