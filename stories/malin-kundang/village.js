import { addGroup } from '../../core/geometry.js';

function shell(THREE, vertices, indices) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createGadang(THREE, scene, kit, x, z, scale = 1, granary = false) {
  const root = addGroup(THREE, scene, granary ? 'Rangkiang' : 'Rumah gadang', x, 0, z);
  root.scale.setScalar(scale);
  const { mesh, matte, box } = kit;
  const width = granary ? 2.15 : 5.95, depth = granary ? 1.85 : 2.85;
  const floor = granary ? 1.07 : .69, wall = granary ? 1.04 : 1.47, eave = floor + wall;
  const timber = matte(0x623d2e), panel = matte(0x9f5840), trim = matte(0xd99b55);
  const dark = matte(0x372b2c), cream = matte(0xe9c486);
  for (const side of [-1, 1]) for (const px of [-.41, 0, .41]) {
    mesh(box, timber, width * px, floor / 2, side * depth * .36, .17, floor, .18, root);
  }
  mesh(box, timber, 0, floor, 0, width, .15, depth, root);
  mesh(box, panel, 0, floor + wall / 2, 0, width, wall, depth, root);
  const front = depth / 2 + .016;
  for (const py of [floor + .14, eave - .16]) {
    mesh(box, timber, 0, py, front, width, .225, .052, root);
    for (let i = -Math.floor(width * 2); i <= Math.floor(width * 2); i++) {
      const motif = mesh(box, i % 2 ? trim : cream, i * .233, py, front + .034, .116, .116, .023, root);
      motif.rotation.z = Math.PI / 4;
      mesh(box, panel, i * .233, py, front + .049, .05, .05, .012, root).rotation.z = Math.PI / 4;
    }
  }
  for (const wx of granary ? [] : [-2.15, -1.13, 1.13, 2.15]) {
    mesh(box, trim, wx, floor + .81, front, .72, .68, .065, root);
    mesh(box, dark, wx, floor + .81, front + .039, .57, .54, .03, root);
    mesh(box, panel, wx, floor + .81, front + .061, .061, .54, .024, root);
  }
  mesh(box, timber, 0, floor + .59, front, .71, 1.13, .085, root);
  for (let i = 0; i < 5; i++) mesh(box, timber, 0, floor * (5 - i) / 10, front + .16 + i * .19, .89, floor * (5 - i) / 5, .21, root);

  const roof = new THREE.MeshLambertMaterial({ color: 0x383137, side: THREE.DoubleSide, flatShading: true });
  const bays = granary ? [[0, 1.42, 0]] : [[0, 3.53, 0], [0, 2.05, .43]];
  for (const [offset, half, lift] of bays) {
    const vertices = [], faces = [], ridge = [];
    const rows = 24, cols = 8;
    for (let i = 0; i <= rows; i++) {
      const u = 2 * i / rows - 1, horn = Math.abs(u) ** 4;
      const roofDepth = (depth / 2 + .32) * (1 - .94 * horn);
      const peak = eave + .89 + lift + 1.28 * horn;
      ridge.push(new THREE.Vector3(offset + u * half, peak, 0));
      for (let j = 0; j <= cols; j++) {
        const v = 2 * j / cols - 1;
        vertices.push(offset + u * half, peak - (.86 - .64 * horn) * Math.abs(v) ** .7, v * roofDepth);
        if (i < rows && j < cols) {
          const k = i * (cols + 1) + j;
          faces.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
        }
      }
    }
    mesh(shell(THREE, vertices, faces), roof, 0, 0, 0, 1, 1, 1, root);
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ridge), 30, .037, 5, false), timber, 0, 0, 0, 1, 1, 1, root);
  }
  return root;
}

export function createBoat(THREE, scene, kit) {
  const boat = addGroup(THREE, scene, 'Malin’s wooden sailing boat');
  const { mesh, matte, box } = kit;
  const vertices = [], faces = [];
  const count = 18, levels = 4;
  for (let i = 0; i <= count; i++) {
    const u = i / count * 2 - 1, width = .67 * (1 - .95 * Math.abs(u) ** 2.2);
    for (let j = 0; j <= levels * 2; j++) {
      const v = j / levels - 1;
      vertices.push(2.36 * u, -.32 + .62 * Math.abs(v) ** 1.7 + .34 * Math.abs(u) ** 4, v * width);
      if (i < count && j < levels * 2) {
        const k = i * (levels * 2 + 1) + j;
        faces.push(k, k + levels * 2 + 1, k + 1, k + 1, k + levels * 2 + 1, k + levels * 2 + 2);
      }
    }
  }
  const hull = new THREE.MeshLambertMaterial({ color: 0x935034, side: THREE.DoubleSide, flatShading: true });
  mesh(shell(THREE, vertices, faces), hull, 0, 0, 0, 1, 1, 1, boat);
  for (let i = -4; i <= 4; i++) {
    const x = i * .42, w = 1.25 * (1 - .95 * Math.abs(x / 2.36) ** 2.2);
    mesh(box, matte(0xb78956), x, .27, 0, .419, .075, w, boat);
  }
  for (const side of [-1, 1]) {
    const line = new THREE.CatmullRomCurve3(Array.from({ length: 19 }, (_, i) => {
      const u = i / 9 - 1;
      return new THREE.Vector3(2.36 * u, .314 + .34 * Math.abs(u) ** 4, side * .67 * (1 - .95 * Math.abs(u) ** 2.2));
    }));
    mesh(new THREE.TubeGeometry(line, 24, .038, 5, false), matte(0x4d7660), 0, 0, 0, 1, 1, 1, boat);
  }
  mesh(new THREE.CylinderGeometry(.044, .067, 2.43, 8), matte(0x745039), .53, 1.44, 0, 1, 1, 1, boat);
  const sail = addGroup(THREE, boat, 'Woven sail', .53, 2.43, 0);
  const cloth = new THREE.MeshLambertMaterial({ color: 0xf3d8a3, side: THREE.DoubleSide, flatShading: true });
  const canvas = shell(THREE, [0,.12,0, -1.69,-1.6,.05, -.05,-1.55,0, -.64,-.99,.25, -.25,-.77,.17], [0,1,3,0,3,4,0,4,2,1,2,3,3,2,4]);
  mesh(canvas, cloth, 0, 0, 0, 1, 1, 1, sail);
  return { boat, sail };
}
