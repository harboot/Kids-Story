import { addGroup } from '../../core/geometry.js';

const segments = 56;
const layouts = [
  { x: -14.3, z: -7.1, width: 10.3, depth: 7.6, tiers: 9, rise: .57, phase: .38 },
  { x: 13.8, z: 4.5, width: 7.65, depth: 8.0, tiers: 8, rise: .48, phase: 2.4 },
  { x: -15.7, z: 13.7, width: 9.5, depth: 6.0, tiers: 7, rise: .46, phase: 4.1 },
  { x: -18.6, z: -23.0, width: 11.4, depth: 7.55, tiers: 10, rise: .64, phase: 1.35 },
  { x: 26.8, z: -8.7, width: 8.6, depth: 6.55, tiers: 8, rise: .58, phase: 5.18 },
];

function contour({ x, z, width, depth, phase }, radius) {
  return Array.from({ length: segments }, (_, i) => {
    const theta = i * Math.PI * 2 / segments;
    const scallop = 1 + .122 * Math.sin(3 * theta + phase) + .065 * Math.sin(5 * theta - phase)
      + .044 * Math.cos(2 * theta + phase);
    const offset = 1 - radius;
    return [x + width * (.138 * offset + Math.cos(theta) * radius * scallop),
      z + depth * (-.19 * offset + Math.sin(theta) * radius * scallop)];
  });
}

const hills = layouts.map(layout => ({
  ...layout,
  levels: Array.from({ length: layout.tiers }, (_, tier) => {
    const radius = 1 - .79 * tier / layout.tiers;
    return { radius, edge: contour(layout, radius), height: (tier + 1) * layout.rise };
  }),
}));

function contains(edge, x, z) {
  let inside = false;
  for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
    const [ax, az] = edge[i], [bx, bz] = edge[j];
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
  }
  return inside;
}

export function terraceGround(x, z) {
  let height = 0;
  for (const hill of hills) {
    if (Math.abs(x - hill.x) > hill.width * 1.27 || Math.abs(z - hill.z) > hill.depth * 1.27) continue;
    for (let tier = hill.levels.length - 1; tier >= 0; tier--) {
      const { edge, height: top } = hill.levels[tier];
      if (contains(edge, x, z)) {
        height = Math.max(height, top + .16);
        break;
      }
    }
  }
  return height;
}

export function buildRiceTerraces(THREE, parent, { mesh, matte }) {
  const root = addGroup(THREE, parent, 'Wide rice terraces');
  const colors = [0xc0ba5b, 0xb1b35e, 0xb5bd63, 0x9faa58, 0xc8bd69].map(color => new THREE.Color(color));
  const bank = new THREE.Color(0x617543), earth = new THREE.Color(0x8c8254);
  const grassyLip = new THREE.Color(0x81954d), groove = new THREE.Color(0x818c4e);
  const shade = new THREE.Color();
  const standingWater = matte(0x9fb79b);

  for (const [hillIndex, hill] of hills.entries()) {
    const hillside = addGroup(THREE, root, 'Contoured paddy hillside');
    const positions = [], vertexColors = [];
    function band(outer, inner, outerY, innerY, color, salt) {
      function vertex([x, z], y, sample) {
        shade.copy(color).multiplyScalar(.94 + .11 * Math.sin(sample * 1.81 + salt));
        positions.push(x, y, z);
        vertexColors.push(shade.r, shade.g, shade.b);
      }
      for (let i = 0; i < segments; i++) {
        const next = (i + 1) % segments;
        vertex(outer[i], outerY, i);
        vertex(inner[i], innerY, i);
        vertex(outer[next], outerY, next);
        vertex(outer[next], outerY, next);
        vertex(inner[i], innerY, i);
        vertex(inner[next], innerY, next);
      }
    }

    for (const [i, level] of hill.levels.entries()) {
      const { radius, edge, height } = level;
      const floor = height - hill.rise;
      const next = hill.levels[i + 1];
      const end = next?.radius ?? 0;
      const inner = next?.edge ?? contour(hill, 0);
      const shoulder = contour(hill, radius - .022);
      const brow = contour(hill, radius - .037);
      const skirt = contour(hill, radius + .011);
      const color = colors[(hillIndex + i * 2) % colors.length];
      band(skirt, edge, floor - .014, floor + hill.rise * .21, earth, i + .3);
      band(edge, shoulder, floor + hill.rise * .21, height - .071, bank, i);
      band(shoulder, brow, height - .071, height + .028, grassyLip, i + 1);
      band(brow, inner, height, height, color, i + 3);

      if (!next) continue;
      const usable = radius - .037 - end;
      const channel = contour(hill, radius - .037 - usable * .12);
      band(brow, channel, height + .014, height + .014, groove, i + 1.4);
      for (let row = 1; row <= 2; row++) {
        const line = radius - .037 - usable * (.20 + .24 * row);
        band(contour(hill, line + .005), contour(hill, line - .005), height + .022,
          height + .022, colors[(hillIndex + i * 2 + 1) % colors.length], row + i);
      }

      if ((i + hillIndex) % 3 !== 0) continue;
      // A few shallow pools show through the rows where water collects at the lip.
      const theta = (1.19 + i * .74 + hill.phase) % (Math.PI * 2);
      const at = Math.floor(theta / (Math.PI * 2) * segments);
      const [x, z] = contour(hill, radius - .044)[at];
      const patch = mesh(new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2), standingWater,
        x, height + .045, z, .39, 1, .11, hillside);
      patch.rotation.y = .58 - theta;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(vertexColors, 3));
    geometry.computeVertexNormals();
    const terrain = new THREE.MeshLambertMaterial({ flatShading: true, vertexColors: true });
    mesh(geometry, terrain, 0, 0, 0, 1, 1, 1, hillside);
  }
}
