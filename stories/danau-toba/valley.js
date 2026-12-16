import { addGroup } from '../../core/geometry.js';
import { addRiverForest, grassBlade } from './river-terrain.js';
import { terraceGround } from './rice-terraces.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';

export const valley = Object.freeze({
  houses: [[-6, -7, 1], [-13, -10, .91], [1, -11, .88], [-9, -17, .93]],
  hill: [14, -13],
  bank: [-.3, .7],
  restTree: [-1.65, 2.64],
  paddies: [[-5.1, 2.8], [-9.9, 2.8], [7.8, -2.9], [-10.8, -2.6]],
});
export const riverCenter = z => 2.8 + 1.05 * Math.sin(z * .19);
export const riverLevel = -.08;
export const fishingRiverLevel = -.61;
export const hill = Object.freeze({ height: 8.15, radiusX: 10.7, radiusZ: 8.8, crest: .28 });

export function hillHeight(x, z) {
  const [hx, hz] = valley.hill;
  const radius = Math.hypot((x - hx) / hill.radiusX, (z - hz) / hill.radiusZ);
  return hill.height * Math.max(0, Math.min(1, (1 - radius) / (1 - hill.crest)));
}

export function valleyGround(x, z) {
  for (const [cx, cz, scale] of valley.houses) {
    if (Math.abs(x - cx) < 2.5 * scale && Math.abs(z - cz) < 3 * scale) return 5.6 * scale;
  }
  return hillHeight(x, z);
}

function createBolon(THREE, scene, kit, x, z, scale) {
  const { mesh, box, matte } = kit;
  const home = addGroup(THREE, scene, 'Ruma Bolon', x, 0, z);
  home.scale.setScalar(scale);
  const wood = matte(0x6c4333), wall = matte(0xa56b49), shade = matte(0x442b27);
  const red = matte(0xad4231), ivory = matte(0xf1dfb2);
  for (const px of [-1.62, 1.62]) for (const pz of [-1.75, 0, 1.75]) {
    mesh(box, wood, px, .65, pz, .27, 1.3, .26, home);
  }
  mesh(box, wood, 0, 1.28, 0, 3.65, .22, 4.4, home);
  mesh(box, wall, 0, 2.24, -.12, 3.46, 1.76, 3.96, home);
  mesh(box, shade, 0, 2.09, 1.868, .74, 1.39, .05, home);
  for (let i = 0; i < 6; i++) {
    mesh(box, wood, 0, .11 + i * .20, 3.17 - i * .17, .90, .20, .26, home);
  }

  // The long ridge lifts at both ends. The flared front gable sits below it.
  const roofProfile = [[-2.67, 1.96, 5.56, 3.48], [-1.55, 2.04, 4.93, 3.25],
    [0, 2.13, 4.64, 3.14], [1.5, 2.22, 4.94, 3.25], [2.64, 2.31, 5.55, 3.54]];
  const roof = new THREE.BufferGeometry();
  const vertices = [];
  for (const side of [-1, 1]) {
    for (let i = 1; i < roofProfile.length; i++) {
      const [az, aw, ar, ae] = roofProfile[i - 1];
      const [bz, bw, br, be] = roofProfile[i];
      vertices.push(0, ar, az, side * aw, ae, az, side * bw, be, bz,
        0, ar, az, side * bw, be, bz, 0, br, bz);
    }
  }
  roof.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  roof.computeVertexNormals();
  mesh(roof, new THREE.MeshLambertMaterial({ color: 0x382d29, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, home);
  const back = new THREE.BufferGeometry();
  back.setAttribute('position', new THREE.Float32BufferAttribute([-1.91, 3.40, -2.58, 0, 5.49, -2.65, 1.91, 3.40, -2.58], 3));
  back.computeVertexNormals();
  mesh(back, shade, 0, 0, 0, 1, 1, 1, home);
  const gable = new THREE.BufferGeometry();
  gable.setAttribute('position', new THREE.Float32BufferAttribute([-2.26, 3.45, 2.57, 2.26, 3.45, 2.57, 0, 5.49, 2.64], 3));
  gable.computeVertexNormals();
  mesh(gable, shade, 0, 0, 0, 1, 1, 1, home);
  mesh(box, red, 0, 3.37, 2.59, 4.45, .18, .13, home);
  for (let i = -6; i <= 6; i++) {
    mesh(box, ivory, i * .302, 3.37, 2.667, .119, .119, .032, home).rotation.z = Math.PI / 4;
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const ornament = mesh(new THREE.TorusGeometry(.15, .032, 4, 10, Math.PI * 1.55),
        i % 2 ? ivory : red, side * (.23 + i * .31), 4.38 - i * .19, 2.668, 1.2, .78, 1, home);
      ornament.rotation.z = side * (.8 + i * .16);
    }
    mesh(box, ivory, side * 1.13, 4.5, 2.65, .072, 2.77, .071, home).rotation.z = side * .82;
  }
}

function createHill(THREE, kit) {
  const [x, z] = valley.hill;
  const rings = [0, hill.crest, .48, .73, 1];
  const palette = [0x899b54, 0x778e49, 0x708249, 0x808e55].map(color => new THREE.Color(color));
  const positions = [], colors = [];
  const segments = 32;
  function point(radius, i) {
    const angle = i / segments * Math.PI * 2;
    const px = x + Math.cos(angle) * hill.radiusX * radius;
    const pz = z + Math.sin(angle) * hill.radiusZ * radius;
    return [px, hillHeight(px, pz), pz];
  }
  for (let ring = 0; ring < rings.length - 1; ring++) for (let i = 0; i < segments; i++) {
    const a = point(rings[ring], i), b = point(rings[ring + 1], i);
    const c = point(rings[ring], i + 1), d = point(rings[ring + 1], i + 1);
    positions.push(...a, ...c, ...b, ...c, ...d, ...b);
    for (let vertex = 0; vertex < 6; vertex++) {
      const color = palette[ring];
      const shade = .94 + .075 * Math.sin(i * 2.11 + Math.floor(vertex / 3));
      colors.push(color.r * shade, color.g * shade, color.b * shade);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const material = new THREE.MeshLambertMaterial({ flatShading: true, vertexColors: true });
  kit.mesh(geometry, material, 0, 0, 0, 1, 1, 1).name = 'Samosir’s hill';
}

export function createValley(THREE, scene, kit, { detailedFields = false, lowerRiver = false, fieldLandscape = false } = {}) {
  const { mesh, round, box, facet, matte } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xb8dddf, fog: [26, 80], fogColor: 0xc2dcd6,
    hemisphere: [0xfff1ce, 0x879d61, 1.5],
    sun: { color: 0xffdfaa, intensity: 1.9, position: [-8, 13, 7] },
  });
  function groundStrip(name, from, to, fromY, material, toY = fromY) {
    const points = [];
    for (let z = -45; z < 34; z++) {
      const a = [from(z), fromY, z], b = [to(z), toY, z];
      const c = [from(z + 1), fromY, z + 1], d = [to(z + 1), toY, z + 1];
      points.push(...a, ...c, ...b, ...c, ...d, ...b);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.computeVertexNormals();
    mesh(geometry, material, 0, 0, 0, 1, 1, 1).name = name;
  }
  const bank = matte(0x929a58);
  const insideTerraces = fieldLandscape ? (x, z) => terraceGround(x, z) > 0 : undefined;
  groundStrip('West bank', () => -60, z => riverCenter(z) - 1.92, 0, bank);
  groundStrip('East bank', z => riverCenter(z) + 1.92, () => 60, 0, bank);
  const sand = matte(0xad9b70);
  if (lowerRiver) {
    groundStrip('Lower river surface', z => riverCenter(z) - 1.63, z => riverCenter(z) + 1.63, fishingRiverLevel, matte(0x519b9f));
    groundStrip('West river bank slope', z => riverCenter(z) - 1.92, z => riverCenter(z) - 1.60, 0, sand, fishingRiverLevel);
    groundStrip('East river bank slope', z => riverCenter(z) + 1.60, z => riverCenter(z) + 1.92, fishingRiverLevel, sand, 0);
    addRiverForest(kit, hillHeight, insideTerraces);
  } else {
    groundStrip('Shallow river', z => riverCenter(z) - 2, z => riverCenter(z) + 2, riverLevel, matte(0x509d9d));
    for (const side of [-1, 1]) {
      groundStrip('Wet sand', z => riverCenter(z) + side * 1.92 - .20, z => riverCenter(z) + side * 1.92 + .20, .009, sand);
    }
  }
  for (const [x, z, scale] of fieldLandscape ? [] : valley.houses) {
    if (lowerRiver && x === 1) createBolon(THREE, scene, kit, -3.45, -14.55, scale);
    else createBolon(THREE, scene, kit, x, z, scale);
  }
  createHill(THREE, kit);
  for (let i = 0; i < 9; i++) {
    if (fieldLandscape) {
      mesh(facet, matte(i % 2 ? 0x6b8b78 : 0x799a89), -46 + i * 11, -.1,
        -36 - i % 3 * 5, 14, 11 + i % 4 * 2.8, 13).rotation.y = i * 1.2;
    } else {
      mesh(round, matte(i % 2 ? 0x688e79 : 0x739184), -39 + i * 10, -.1, -37 - i % 3 * 4, 13, 8 + i % 4 * 2.4, 12);
    }
  }
  const trunk = matte(0x75543b), leaves = [0x537e42, 0x6c964b, 0x82a553].map(matte);
  const trees = [[13.8, 5, 1.1], [8, -7, 1.2], [-12, 3, 1], [-7, -3, .78], [-17, -7, 1.3],
    [-17, -14, 1.1], [10, -22, 1], [16, -23, 1.25], [-3, -19, 1.1], [-13, -21, 1.4], [18, -1, 1.4],
    [...valley.restTree, 1.28], [valley.hill[0], valley.hill[1], 1.3]];
  for (const [x, z, scale] of trees) {
    if (insideTerraces?.(x, z) || (detailedFields && x === valley.restTree[0] && z === valley.restTree[1])) continue;
    const y = hillHeight(x, z);
    mesh(box, trunk, x, y + 1.1 * scale, z, .25 * scale, 2.2 * scale, .24 * scale);
    for (let i = 0; i < 3; i++) {
      mesh(round, leaves[i], x + (i - 1) * .66 * scale, y + (2.21 + i % 2 * .65) * scale,
        z + (i % 2) * .44, .98 * scale, 1.03 * scale, .89 * scale);
    }
  }
  const soil = matte(0xa98954), paddy = matte(0x6b9855), rice = matte(0xbacf6f);
  for (const [x, z] of valley.paddies) {
    mesh(box, soil, x, .022, z, 4.28, .08, 3.15);
    if (detailedFields) continue;
    mesh(box, paddy, x, .064, z, 4.01, .028, 2.86);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
      mesh(facet, rice, x - 1.65 + col * .55, .20, z - 1.04 + row * .68, .11, .19, .09).rotation.z = .2;
    }
  }
  const blade = lowerRiver ? grassBlade(THREE) : null;
  const bladeColors = lowerRiver ? [0x537e42, 0x6c964b, 0x82a553].map(color =>
    new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide })) : null;
  for (let i = 0; i < 46; i++) {
    const z = -13 + i * .47;
    const x = riverCenter(z) + (i % 2 ? 1 : -1) * (2.11 + i % 4 * .12);
    for (let j = -1; j <= 1; j++) {
      if (blade) mesh(blade, bladeColors[(i + j + 3) % 3], x + j * .038, .007, z, .086, .25 + (i + j + 3) % 4 * .044, .15).rotation.y = j * 2.15 + i;
      else mesh(facet, leaves[i % 3], x + j * .10, .17, z, .052, .22, .065).rotation.z = j * .31;
    }
    if (i % 4 === 0) mesh(round, matte(0xf0ca78), x, .32, z + .07, .075, .055, .074);
  }
  for (let i = 0; i < 10; i++) {
    const z = -4.5 + i * 1.3;
    const offset = lowerRiver ? 1.71 + (i % 3) * .17 : 1.55 - (i % 3) * .22;
    const height = lowerRiver && i % 3 < 2 ? fishingRiverLevel + .15 + (i % 3) * .32 : .02;
    mesh(facet, matte(0xa9a38d), riverCenter(z) - offset, height, z, .31, .18, .25);
  }
  for (let i = 0; i < 8 && !fieldLandscape; i++) mesh(box, soil, -1.44 - i * .57, .018, -.3 - i * .65, 1.25, .044, .87).rotation.y = .35;
  return lights;
}
