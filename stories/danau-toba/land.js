import { hash2, pickTone } from '../../core/terrain.js';

// Growing things for the open landscapes of Scenes 3 and 10. Everything repeated many
// times is instanced: one draw call for each kind.

/** Instances of one geometry at `list` of [x, y, z, sx, sy, sz, yaw, colour]. */
export function scatter(THREE, parent, geometry, name, list) {
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), list.length);
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const place = new THREE.Vector3(), size = new THREE.Vector3(), color = new THREE.Color();
  list.forEach(([x, y, z, sx, sy, sz, yaw, tone], i) => {
    mesh.setMatrixAt(i, matrix.compose(place.set(x, y, z), turn.setFromAxisAngle(up, yaw), size.set(sx, sy, sz)));
    mesh.setColorAt(i, color.set(tone));
  });
  mesh.name = name;
  mesh.computeBoundingSphere();
  parent.add(mesh);
  return mesh;
}

/** One geometry out of several, each moved into place already. */
export function joinGeometry(THREE, parts) {
  const positions = parts.flatMap(part => [...(part.index ? part.toNonIndexed() : part).attributes.position.array]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  parts.forEach(part => part.dispose());
  return geometry;
}

/** Grass tufts and wild flowers on `spots` ([x, z]) of the land `height`. */
export function createMeadowPlants(THREE, parent, spots, height, petals = [0xf6d873, 0xffffff, 0xe98aa4, 0xf09a5c]) {
  const blade = (x, z, lean, h) => new THREE.ConeGeometry(.028, h, 3).translate(0, h / 2, 0).rotateZ(lean).translate(x, 0, z);
  const tuft = joinGeometry(THREE, [blade(0, 0, 0, .32), blade(.05, .03, -.35, .26), blade(-.05, -.02, .38, .27), blade(.01, .06, .15, .21)]);
  const tufts = [], stems = [], heads = [];
  spots.forEach(([x, z], i) => {
    const h = hash2(x, z), y = height(x, z);
    if (i % 4) tufts.push([x, y - .02, z, 1, .7 + h, 1, h * 40, pickTone([0x5f8a3c, 0x73994a, 0x8bab52, 0xa9b661], hash2(z, x))]);
    else {
      const tall = .18 + .15 * h;
      stems.push([x, y + tall / 2, z, .018, tall, .018, 0, 0x5f8a44]);
      heads.push([x, y + tall, z, .066, .045, .066, h * 6, pickTone(petals, hash2(x + 5, z))]);
    }
  });
  scatter(THREE, parent, tuft, 'Grass tufts', tufts);
  scatter(THREE, parent, new THREE.BoxGeometry(1, 1, 1), 'Flower stems', stems);
  scatter(THREE, parent, new THREE.IcosahedronGeometry(1, 0), 'Wild flowers', heads);
}

/** Round valley trees at `spots` ([x, z, size]): a trunk and a crown of three clumps. */
export function createWoods(THREE, parent, spots, height) {
  const trunks = [], crowns = [];
  spots.forEach(([x, z, size], i) => {
    const h = hash2(x, z), y = height(x, z);
    trunks.push([x, y + size * .7, z, size * .13, size * 1.5, size * .13, h * 6, i % 2 ? 0x75543b : 0x80654a]);
    for (let k = 0; k < 3; k++) {
      const a = h * 6 + k * 2.1, out = size * .42;
      crowns.push([x + Math.cos(a) * out, y + size * (1.65 + k * .32), z + Math.sin(a) * out, size * (.88 - k * .1), size * .76, size * (.84 - k * .08), a,
        pickTone([0x4c7440, 0x5d8747, 0x6f9a4e, 0x87a957], Math.min(.99, k * .28 + h * .42))]);
    }
  });
  scatter(THREE, parent, new THREE.CylinderGeometry(.7, 1, 1, 6), 'Tree trunks', trunks);
  scatter(THREE, parent, new THREE.IcosahedronGeometry(1, 1), 'Tree crowns', crowns);
}

/** Flat-bottomed clouds in one mesh; the scene lets it drift. `list`: [x, y, z, size]. */
export function createClouds(THREE, scene, list) {
  const puffs = list.flatMap(([x, y, z, s]) => [[-4.2, -.3, 1.9], [-1.7, .5, 2.7], [1.5, .7, 3], [4.3, -.1, 2.1]]
    .map(([px, py, r]) => new THREE.IcosahedronGeometry(r * s, 1).scale(1.25, .58, .9).translate(x + px * s, y + py * s, z)));
  const clouds = new THREE.Mesh(joinGeometry(THREE, puffs), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x77736e, fog: false }));
  clouds.name = 'Drifting clouds';
  scene.add(clouds);
  return clouds;
}
