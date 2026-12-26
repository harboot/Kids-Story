import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, createInstances } from './props.js';

// A klotok, the wooden river boat of Kalimantan, named for the knock of its engine. Its deck is
// flat at `deck`, with a little roof over the stern; the bow points +x.
export function createKlotok(THREE, scene, kit, { x, z, deck, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const hull = matte(0x2a7a9a), trim = matte(0xf2c03a), wood = matte(0xbc8a50), dark = matte(0x2a262e), red = matte(0xd8402e), cream = matte(0xfff2dc);
  const object = addGroup(THREE, scene, 'Klotok boat', x, 0, z), body = addGroup(THREE, object, 'Klotok body');
  body.add(hullOf(THREE, deck));
  // A rail along each side that sweeps up to the bow and the stern, and a carved post at each tip.
  for (const s of [-1, 1]) {
    const rail = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return new THREE.Vector3(reach(u), sheer(deck, u) + .02, s * beam(u)); }));
    mesh(new THREE.TubeGeometry(rail, 36, .05, 6), trim, 0, 0, 0, 1, 1, 1, body);
  }
  for (const u of [-1, 1]) { mesh(drum(.05, .08, .6), trim, reach(u), sheer(deck, u) + .18, 0, 1, 1, 1, body).rotation.z = -u * .35; mesh(round, red, reach(u) + u * .11, sheer(deck, u) + .52, 0, .09, .12, .09, body); }
  for (const px of [-2.4, -1.35]) for (const pz of [-.74, .74]) mesh(drum(.045, .045, 2.6), cream, px, deck + 1.3, pz, 1, 1, 1, body);
  mesh(box, red, -1.87, deck + 2.64, 0, 1.45, .1, 1.8, body); mesh(box, trim, -1.87, deck + 2.73, 0, 1.2, .08, 1.5, body); for (let i = 0; i < 6; i++) mesh(box, i % 2 ? trim : cream, -2.45 + i * .23, deck + 2.52, .9, .2, .14, .03, body);
  mesh(box, dark, -2.35, deck + .18, -.35, .42, .36, .4, body); mesh(drum(.05, .05, .7), dark, -2.35, deck + .65, -.35, 1, 1, 1, body);
  mesh(box, wood, 1.9, deck + .18, -.4, .7, .34, .6, body); for (let i = 0; i < 4; i++) mesh(round, matte(0xf29a2e), 1.7 + i * .14, deck + .42, -.45 + (i % 2) * .14, .1, .1, .1, body);
  const smoke = createInstances(THREE, object, 'Engine puffs', new THREE.IcosahedronGeometry(1, 0), matte(0xe8e8e8), 6), foam = createInstances(THREE, object, 'Wake', new THREE.IcosahedronGeometry(1, 0), matte(0xf0e0c8), 14);
  const react = createReaction(() => sound('klotok'), { duration: 2.6 }), hit = createHitBox(THREE, object, { y: .5, radius: 1.3, name: 'Klotok hit area' });
  let time = 0;
  const boat = {
    id: 'klotok', object, hit, sail: 0, onTap: react.onTap,
    update(dt) {
      time += dt; const amount = react.step(dt), busy = Math.max(boat.sail, amount);
      body.position.y = .012 * Math.sin(time * 2.4) + .025 * amount * Math.sin(time * 14);
      for (let i = 0; i < 6; i++) { const u = (time * (.5 + .6 * busy) + i / 6) % 1; smoke.put(i, [-2.35 - u * (.4 + 1.2 * boat.sail), deck + 1.05 + u * 1.3, -.35], Math.max(.001, Math.sin(Math.PI * u) * (.07 + .13 * busy))); }
      for (let i = 0; i < 14; i++) { const u = (time * .9 + i / 14) % 1; foam.put(i, [-3.2 - u * 2.2, .02, (i % 2 ? 1 : -1) * (.25 + u * .9)], Math.max(.001, boat.sail * (1 - u) * .16)); }
    },
    reset() { react.reset(); time = 0; boat.sail = 0; object.position.set(x, 0, z); boat.update(0); },
  };
  boat.update(0);
  return boat;
}

// The shape of the hull: `u` runs from -1 (the stern) to 1 (the bow).
const reach = u => u * (u < 0 ? 3.6 : 4.1);
const beam = u => .93 * Math.max(.02, 1 - Math.abs(u) ** 2.6) ** .75;
const sheer = (deck, u) => deck - .04 + .5 * Math.abs(u) ** 5;

/** A rounded wooden hull, painted in bands, with a flat plank deck. */
function hullOf(THREE, deck) {
  const positions = [], colors = [], color = new THREE.Color(), STATIONS = 24;
  const face = (hex, ...points) => { color.setHex(hex); for (const i of [0, 1, 2, 0, 2, 3]) { positions.push(...points[i]); colors.push(color.r, color.g, color.b); } };
  // Half a cross section: gunwale, two painted stripes, the turn of the bilge and the keel.
  const section = (u, s) => {
    const g = sheer(deck, u), w = beam(u), keel = deck - .56 + .5 * Math.abs(u) ** 3, x = reach(u);
    return [[x, g, s * w], [x, g - .09, s * w * .99], [x, g - .16, s * w * .97], [x, (g - .16 + keel) / 2 - .06, s * w * .82], [x, keel, 0]];
  };
  for (let i = 0; i < STATIONS; i++) {
    const u = i / STATIONS * 2 - 1, v = (i + 1) / STATIONS * 2 - 1;
    for (const s of [-1, 1]) {
      const a = section(u, s), b = section(v, s);
      [0xf2c03a, 0xd8402e, 0x2a8aa8, 0x1f6a88].forEach((hex, k) => face(hex, a[k], b[k], b[k + 1], a[k + 1]));
    }
    face(i % 2 ? 0xbc8a50 : 0xa8763e, [reach(u), deck, -beam(u) * .97], [reach(v), deck, -beam(v) * .97], [reach(v), deck, beam(v) * .97], [reach(u), deck, beam(u) * .97]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const hull = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
  hull.name = 'Klotok hull';
  return hull;
}
