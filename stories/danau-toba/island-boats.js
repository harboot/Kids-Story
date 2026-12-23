import { addGroup } from '../../core/geometry.js';

// Solu, the slender carved boats of Lake Toba, with the neighbours who come to visit
// Samosir on his island (Scene 10). Simple seated figures in the style of village-life.js.
function hullGeometry(THREE) {
  const stations = 12, rows = [];
  for (let i = 0; i <= stations; i++) {
    const s = i / stations * 2 - 1, a = Math.abs(s);
    rows.push({ z: s * 1.75, half: .37 * (1 - a ** 2.6) + .025, rim: .30 + .42 * a ** 3.2, low: -.13 + .40 * a ** 4 });
  }
  const positions = [], quad = (a, b, c, d) => positions.push(...a, ...b, ...c, ...b, ...d, ...c);
  for (let i = 1; i < rows.length; i++) {
    const p = rows[i - 1], q = rows[i];
    for (const side of [-1, 1]) {
      const rimP = [side * p.half, p.rim, p.z], rimQ = [side * q.half, q.rim, q.z];
      const midP = [side * p.half * .8, (p.rim + p.low) / 2 - .04, p.z], midQ = [side * q.half * .8, (q.rim + q.low) / 2 - .04, q.z];
      quad(rimP, midP, rimQ, midQ);
      quad(midP, [0, p.low, p.z], midQ, [0, q.low, q.z]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return { geometry, rows };
}

function createRower(THREE, kit, boat, { z, facing, shirt, cloth, skin, hat, paddle = false }) {
  const { mesh, round, box, matte } = kit;
  const person = addGroup(THREE, boat, 'Boat neighbour', 0, .2, z, facing);
  const top = matte(shirt), wrap = matte(cloth), tone = matte(skin), dark = matte(0x3a2d29), trim = matte(0xe0b970);
  mesh(new THREE.CylinderGeometry(.2, .24, .16, 9), wrap, 0, .1, .03, 1, 1, .9, person);
  for (const side of [-1, 1]) mesh(box, wrap, side * .1, .12, .24, .12, .12, .3, person);
  mesh(new THREE.CylinderGeometry(.14, .19, .4, 9), top, 0, .37, 0, 1, 1, .74, person);
  mesh(box, trim, .02, .4, .13, .07, .34, .02, person).rotation.z = -.35; // a woven ulos over the shoulder
  mesh(new THREE.CylinderGeometry(.05, .055, .08, 7), tone, 0, .6, 0, 1, 1, 1, person);
  const head = addGroup(THREE, person, 'Neighbour head', 0, .77, .01);
  mesh(round, tone, 0, 0, 0, .14, .165, .135, head);
  mesh(round, dark, 0, .05, -.035, .148, .135, .128, head);
  for (const side of [-1, 1]) mesh(round, dark, side * .05, .01, .125, .016, .021, .012, head);
  mesh(round, tone, 0, -.02, .135, .02, .018, .018, head);
  mesh(box, matte(0x8c3f38), 0, -.075, .124, .06, .014, .014, head);
  if (hat) {
    mesh(new THREE.ConeGeometry(.31, .19, 12), matte(0xd9b76c), 0, .19, 0, 1, 1, 1, head);
    mesh(new THREE.CylinderGeometry(.312, .312, .015, 12), matte(0xb48f49), 0, .097, 0, 1, 1, 1, head);
  } else mesh(new THREE.CylinderGeometry(.15, .155, .045, 12, 1, true), matte(0xb5473a), 0, .085, 0, 1, 1, .96, head);
  const arms = [-1, 1].map(side => {
    const arm = addGroup(THREE, person, 'Neighbour arm', side * .18, .52, 0);
    mesh(box, top, side * .015, -.09, 0, .1, .22, .11, arm);
    mesh(box, tone, side * .015, -.26, .01, .07, .16, .075, arm);
    mesh(round, tone, side * .015, -.36, .015, .05, .055, .05, arm);
    return arm;
  });
  if (paddle) {
    const oar = addGroup(THREE, arms[0], 'Paddle', -.03, -.34, .03);
    oar.rotation.z = -.42;
    mesh(new THREE.CylinderGeometry(.018, .018, 1.05, 6), matte(0x9a7446), 0, -.12, 0, 1, 1, 1, oar);
    mesh(round, matte(0xb98d55), 0, -.72, 0, .085, .2, .022, oar);
  }
  return {
    /** `row` 0..1 with its `stroke` phase; `wave` 0..1 with the clock `time`. */
    pose(time, { row = 0, stroke = 0, wave = 0 }) {
      person.rotation.x = .10 * row * Math.sin(stroke);
      arms[0].rotation.x = -.5 + .5 * row * Math.sin(stroke);
      arms[0].rotation.z = -.12;
      arms[1].rotation.x = -.45 * (1 - wave) + (paddle ? .2 * row * Math.sin(stroke) : 0);
      arms[1].rotation.z = .14 + wave * (2.35 + .28 * Math.sin(time * 5.5));
      head.rotation.z = .05 * Math.sin(time * 1.1 + z);
      head.rotation.y = .12 * Math.sin(time * .7 + z * 2);
    },
  };
}

/** A solu with its people; `paint` is the band along the rim. The bow is at +z. */
export function createSolu(THREE, scene, kit, { name, paint, people, cargo = false }) {
  const { mesh, round, box, facet, matte } = kit;
  const boat = addGroup(THREE, scene, name);
  const { geometry, rows } = hullGeometry(THREE);
  mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x7a4a33, side: THREE.DoubleSide, flatShading: true }), 0, 0, 0, 1, 1, 1, boat);
  const band = matte(paint), ivory = matte(0xf4e6c2), black = matte(0x2e2826), bench = matte(0xb98a58);
  // A painted rim with a row of ivory diamonds, as on the carved houses.
  for (let i = 1; i < rows.length; i++) for (const side of [-1, 1]) {
    const p = rows[i - 1], q = rows[i], a = new THREE.Vector3(side * p.half, p.rim, p.z), b = new THREE.Vector3(side * q.half, q.rim, q.z);
    const way = b.clone().sub(a), mid = a.add(b).multiplyScalar(.5);
    mesh(box, band, mid.x, mid.y, mid.z, .045, .075, way.length() * 1.04, boat).quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), way.normalize());
    mesh(facet, ivory, mid.x + side * .024, mid.y, mid.z, .012, .03, .05, boat);
  }
  for (const end of [-1, 1]) { // carved posts at bow and stern
    mesh(box, black, 0, .88, end * 1.80, .07, .42, .09, boat).rotation.x = end * .28;
    mesh(facet, band, 0, 1.13, end * 1.87, .075, .1, .075, boat);
  }
  for (const z of [-.95, 0, .95]) mesh(box, bench, 0, .16, z, .6, .05, .2, boat);
  if (cargo) { // baskets of rice and fruit for Samosir
    mesh(new THREE.CylinderGeometry(.19, .14, .22, 10), matte(0xb0824c), 0, .22, .42, 1, 1, 1, boat);
    mesh(round, matte(0xfff1cf), 0, .33, .42, .17, .08, .17, boat);
    for (const [x, z, color] of [[-.12, -.48, 0xe8963e], [.08, -.42, 0xd9503f], [.02, -.56, 0xf0c04a]]) mesh(round, matte(color), x, .27, z, .1, .1, .1, boat);
  }
  const crew = people.map(person => createRower(THREE, kit, boat, person));
  return {
    object: boat,
    update(time, { x, z, yaw, row, stroke, wave, rock = 0 }) {
      boat.position.set(x, .05 + .02 * Math.sin(time * 1.2 + x), z);
      boat.rotation.set(.012 * Math.sin(time * 1.1), yaw, .025 * Math.sin(time * 1.4 + z) + .09 * rock * Math.sin(time * 4));
      crew.forEach((person, i) => person.pose(time + i, { row, stroke, wave }));
    },
  };
}
