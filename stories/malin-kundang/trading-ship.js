import { addGroup } from '../../core/geometry.js';

export const DECK = 1.42;

export function createTradingShip(THREE, scene, kit) {
  const ship = addGroup(THREE, scene, 'Wooden trading ship');
  const { mesh, matte, box } = kit;
  const wood = matte(0x855335), dark = matte(0x52332c), deck = matte(0xb89060);
  const trim = matte(0xd5a153), teal = matte(0x3b6963);
  const tan = new THREE.MeshLambertMaterial({ color: 0xf4d9ad, side: THREE.DoubleSide, flatShading: true });
  const width = x => 1.93 * (1 - .92 * Math.abs(x / 6.1) ** 3.6);
  const sheer = x => 1.39 + .94 * Math.abs(x / 6.1) ** 6;
  const surface = (rows, cols, sample) => {
    const vertices = [], indices = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      vertices.push(...sample(i / rows, j / cols));
      if (i < rows && j < cols) {
        const k = i * (cols + 1) + j;
        indices.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
      }
    }
    const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  };
  const planks = [dark, wood, matte(0x986543), wood, teal, dark].map(material => {
    const result = material.clone();
    result.side = THREE.DoubleSide;
    return result;
  });
  for (const side of [-1, 1]) for (let band = 0; band < planks.length; band++) {
    const hull = surface(28, 1, (u, v) => {
      const x = (u * 2 - 1) * 6.1, h = (band + v) / planks.length;
      return [x, -.78 + (sheer(x) + .78) * h, side * width(x) * (.23 + .77 * Math.sin(h * Math.PI / 2))];
    });
    mesh(hull, planks[band], 0, 0, 0, 1, 1, 1, ship);
  }
  for (let i = -11; i <= 11; i++) {
    const x = i * .49;
    mesh(box, i % 2 ? deck : wood, x, DECK - .09, 0, .485, .18, width(x) * 1.97, ship);
  }
  function rope(points, material, thickness = .023) {
    const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
    mesh(new THREE.TubeGeometry(path, Math.max(3, points.length * 2), thickness, 5, false), material, 0, 0, 0, 1, 1, 1, ship);
  }
  for (const side of [-1, 1]) {
    rope(Array.from({ length: 23 }, (_, i) => {
      const x = 12.2 * i / 22 - 6.1;
      return [x, sheer(x), side * width(x)];
    }), trim, .056);
    for (const x of [-4.85,-4,-3,-2,-.16,.8,1.72,2.65,3.55,4.5,5.17]) {
      if (side < 0 && x > -2.1 && x < .2) continue;
      mesh(box, dark, x, sheer(x) + .26, side * width(x), .09, .54, .11, ship);
    }
    for (const [from, to] of side < 0 ? [[-4.85,-3], [.8,5.17]] : [[-4.85,5.17]]) {
      rope(Array.from({ length: 18 }, (_, i) => {
        const x = from + (to - from) * i / 17;
        return [x, sheer(x) + .514, side * width(x)];
      }), wood, .042);
    }
  }
  mesh(box, wood, -3.66, 1.99, .1, 2.72, 1.22, 2.13, ship);
  mesh(box, dark, -3.66, 2.69, .1, 2.99, .17, 2.49, ship);
  for (const x of [-4.38, -3.68, -2.98]) {
    mesh(box, trim, x, 2.23, 1.18, .41, .39, .065, ship);
    mesh(box, teal, x, 2.23, 1.221, .31, .285, .026, ship);
  }

  const masts = [[-2.05, 7.1, 2.75], [1.63, 8.6, 3.26]];
  const sails = [];
  for (const [x, top, length] of masts) {
    mesh(new THREE.CylinderGeometry(.061, .115, top - DECK, 8), dark, x, (top + DECK) / 2, 0, 1, 1, 1, ship);
    const sail = addGroup(THREE, ship, 'Gaff sail', x, top - .47, 0);
    const canvas = surface(10, 8, (u, v) => [-u * length * (.82 + .18 * v), u * .72 - 2.86 * v,
      .46 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)]);
    mesh(canvas, tan, 0, 0, 0, 1, 1, 1, sail);
    for (const [y, tilt] of [[0, -.21], [-2.82, -.025]]) {
      mesh(box, wood, -length * .46, y + .31, 0, length, .065, .07, sail).rotation.z = tilt;
    }
    sails.push(sail);
    for (const z of [-1.61, 1.61]) rope([[x, top - .26, 0], [x - .37, 4.45, z * .53], [x - .69, 1.6, z]], dark);
  }
  const jib = surface(12, 8, (u, v) => [1.69 + 4.73 * u, 8.07 - 5.42 * u - 3.8 * v * (1 - u),
    .52 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)]);
  mesh(jib, tan, 0, 0, 0, 1, 1, 1, ship);
  rope([[1.63, 8.52, 0], [3.98, 5.55, 0], [6.75, 2.49, 0]], dark);
  mesh(box, dark, 5.94, 2.17, 0, 1.96, .13, .135, ship).rotation.z = .28;
  for (const [x, z] of [[.3,.97],[1.1,1.13],[3.6,.13],[4.48,.22]]) {
    mesh(box, deck, x, DECK + .26, z, .62, .52, .55, ship);
    mesh(box, dark, x, DECK + .26, z, .64, .068, .567, ship);
  }
  return { ship, sails };
}
