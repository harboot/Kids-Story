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
  const floor = granary ? 1.07 : .69, wall = granary ? 1.04 : 1.92, eave = floor + wall;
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
  const door = mesh(box, timber, 0, floor + wall * .465, front, granary ? .6 : .89, wall * .93, .085, root);
  door.name = granary ? 'Granary door' : 'House entrance';
  for (const side of [-1, 1]) for (const step of [0, 4]) {
    mesh(box, timber, side * .47, floor * (5 - step) / 5 + .19, front + .16 + step * .19, .06, .4, .07, root);
  }
  for (let i = 0; i < 5; i++) mesh(box, timber, 0, floor * (5 - i) / 10, front + .16 + i * .19, .89, floor * (5 - i) / 5, .21, root);

  const roof = new THREE.MeshLambertMaterial({ color: 0x383137, side: THREE.DoubleSide, flatShading: true });
  const bays = granary ? [[0, 1.42, 0]] : [[0, 3.53, 0], [0, 2.05, .43]];
  for (const [offset, half, lift] of bays) {
    const vertices = [], faces = [], ridge = [];
    const rows = 24, cols = 8;
    for (let i = 0; i <= rows; i++) {
      const u = 2 * i / rows - 1, horn = Math.abs(u) ** 4;
      const taper = Math.max(0, (Math.abs(u) - .81) / .19);
      const roofDepth = (depth / 2 + .44) * (1 - .94 * taper ** 1.35);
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
  const hullRoot = addGroup(THREE, boat, 'Planked hull');
  hullRoot.scale.set(1.19, 1, 1.21);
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
  mesh(shell(THREE, vertices, faces), hull, 0, 0, 0, 1, 1, 1, hullRoot);
  for (let i = -4; i <= 4; i++) {
    const x = i * .42, w = 1.25 * (1 - .95 * Math.abs(x / 2.36) ** 2.2);
    mesh(box, matte(0xb78956), x, .27, 0, .419, .075, w, hullRoot);
  }
  for (const side of [-1, 1]) {
    for (const [lower, color, thickness] of [[0, 0x396d62, .048], [.105, 0xe4bc74, .024], [.22, 0x693928, .028]]) {
      const line = new THREE.CatmullRomCurve3(Array.from({ length: 19 }, (_, i) => {
        const u = i / 9 - 1;
        const width = (.67 - lower * .25) * (1 - .95 * Math.abs(u) ** 2.2);
        return new THREE.Vector3(2.36 * u, .314 - lower + .34 * Math.abs(u) ** 4, side * width);
      }));
      mesh(new THREE.TubeGeometry(line, 24, thickness, 5, false), matte(color), 0, 0, 0, 1, 1, 1, hullRoot);
    }
    for (const x of [-1.35, -.83, -.32, .24, .78, 1.35]) {
      const width = .67 * (1 - .95 * Math.abs(x / 2.36) ** 2.2);
      mesh(box, matte(0x6c4935), x, .35, side * width * .88, .047, .23, .048, hullRoot).rotation.x = side * .18;
    }
  }
  for (const x of [-1.12, .04, 1.28]) {
    mesh(box, matte(0xd4a66e), x, .381, 0, .192, .075, x > 1 ? 1.01 : 1.23, hullRoot);
  }
  const rope = matte(0xbda376);
  for (const x of [-2.46, 2.58]) {
    const stay = new THREE.LineCurve3(new THREE.Vector3(.53, 2.86, 0), new THREE.Vector3(x, .49, 0));
    mesh(new THREE.TubeGeometry(stay, 1, .012, 5), rope, 0, 0, 0, 1, 1, 1, boat);
  }
  const coil = mesh(new THREE.TorusGeometry(.157, .044, 5, 14), rope, 1.94, .37, 0, 1, 1, 1, boat);
  coil.rotation.x = Math.PI / 2;
  for (const x of [-2.68, 2.68]) {
    mesh(box, matte(0x483629), x, .42, 0, .086, .61, .145, boat).rotation.z = -Math.sign(x) * .24;
  }
  mesh(new THREE.CylinderGeometry(.044, .067, 2.72, 8), matte(0x745039), .53, 1.63, 0, 1, 1, 1, boat);
  const sail = addGroup(THREE, boat, 'Woven sail', .53, 2.82, 0);
  const cloth = new THREE.MeshLambertMaterial({ color: 0xf3d8a3, side: THREE.DoubleSide, flatShading: true });
  const canvas = shell(THREE, [.25,.01,0, -2.04,-1.87,.02, -.06,-1.97,0, -.86,-1.28,.39, -.2,-.89,.22], [0,1,3,0,3,4,0,4,2,1,2,3,3,2,4]);
  mesh(canvas, cloth, 0, 0, 0, 1, 1, 1, sail);
  const spar = new THREE.LineCurve3(new THREE.Vector3(.25, .01, 0), new THREE.Vector3(-2.04, -1.87, .02));
  mesh(new THREE.TubeGeometry(spar, 1, .026, 6), matte(0x836247), 0, 0, 0, 1, 1, 1, sail);
  return { boat, sail };
}
