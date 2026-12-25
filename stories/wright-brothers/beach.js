import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The sand banks of Kitty Hawk, North Carolina, on an October morning in 1900: the Atlantic
// behind the camp, sand hills on both sides and the tent tied to a scrub oak.
export const BEACH = Object.freeze({
  tent: Object.freeze([-5.7, -3.5, .75]), oak: Object.freeze([-8.6, -5.3]), stove: Object.freeze([-3.7, -.35]), sewing: Object.freeze([5.3, -2.3, -.7]), castle: Object.freeze([3.9, 3.3]),
  crab: Object.freeze([-2.9, 3.6]), boat: Object.freeze([6.6, -8.4, .5]), pony: Object.freeze([-9.6, 3.2]), driftwood: Object.freeze([-5.6, 5.6]), gulls: Object.freeze([-1.6, -8.2]), chest: Object.freeze([-3.2, -4.9]), shore: -11, water: -.42,
});
const B = BEACH, HILLS = [[-19, -3, 10, 5], [20, -4, 11, 7.2], [-13, 17, 10, 3.6], [10, 20, 11, 4], [27, 13, 10, 4.4], [-30, 8, 12, 5]];
const near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;

/** The height of the sand: flat round the camp, sand hills beyond, and down into the sea. */
export function beachHeight(x, z) {
  let y = 0;
  for (const [hx, hz, r, h] of HILLS) { const k = Math.max(0, 1 - Math.hypot(x - hx, z - hz) / r); y = Math.max(y, h * k * k * (3 - 2 * k)); }
  const sea = Math.max(0, Math.min(1, (B.shore + 1.6 - z) / 6)); return y * (1 - sea) - 1.6 * sea * sea * (3 - 2 * sea);
}
/** What the camera must clear at (x, z): the sand, the tent, the oak, the boat and the pony. */
export function beachGround(x, z) {
  const base = Math.max(0, beachHeight(x, z));
  if (near(x, z, B.tent, 2.4)) return 3;
  if (near(x, z, B.oak, 2)) return 4.6;
  if (near(x, z, B.boat, 2.6)) return 1.7;
  if (near(x, z, B.pony, 1.5)) return 2.4;
  if (near(x, z, B.sewing, 1.2)) return 2;
  return near(x, z, B.castle, .8) || near(x, z, B.stove, .7) || near(x, z, B.chest, .9) ? 1 : base;
}

export function createBeach(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), basic = color => new THREE.MeshBasicMaterial({ color, fog: false }), double = tint => lambert(THREE, tint, { side: THREE.DoubleSide });
  const wood = matte(0x8a6a4a), oak = matte(0xb08a5c), dark = matte(0x4e3a2a), white = matte(0xfaf6ea), red = matte(0xc04a3a), steel = matte(0xb0b8c0), black = matte(0x2a2628), blue = matte(0x3f6a9a), green = matte(0x5e8a4a), sand = matte(0xe8d09a), glass = matte(0x7a9ab0);
  // A pink and blue morning, the sun just over the sea.
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xffd8bc), high = new THREE.Color(0x5aa8e0), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 110 / .45))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Morning sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(5, 30), basic(0xfff0c0), 26, 13, -92).lookAt(0, 2, 0);
  const clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xfff2ea, emissive: 0x9a8488, flatShading: true, fog: false }), 60);
  const blow = time => { for (let i = 0; i < 60; i++) { const g = Math.floor(i / 6), j = i % 6, a = g / 10 * TAU + .4 * hash2(g, 3) + time * .008, r = 74 + 12 * hash2(g, 5), s = 2.2 + 2.2 * hash2(i, 9), along = (j - 2.5) * 3.4; clouds.put(i, [Math.sin(a) * r + Math.cos(a) * along, 22 + 20 * hash2(g, 7) + (j % 2) * 1.2, Math.cos(a) * r - Math.sin(a) * along], [s * 1.5, s * .5, s]); } };

  scene.add(createPatternGround(THREE, { size: 120, segments: 120, jitter: .3, name: 'Sand', height: beachHeight,
    tint(x, z, h) {
      if (z < B.shore + 1.2) return pickTone([0xc8ac7a, 0xbea270, 0xd0b484], h); // wet sand
      const ripple = Math.sin(x * .7 + z * 2.2 + 2 * waves(x, z, .5)); if (z > 24 || (Math.abs(x) > 24 && z > 4)) return pickTone([0x9aaa62, 0xa8b46c, 0xd8c48c], h);
      return pickTone(ripple > .55 ? [0xdcc08a, 0xe2c892] : [0xf0dcaa, 0xecd6a2, 0xf4e2b4], h);
    } }));
  // The sea, and rows of white surf that roll in and slide back.
  scene.add(createPatternGround(THREE, { size: 190, segments: 60, jitter: .3, name: 'Sea', y: B.water, height: (x, z) => (z > -8 ? -4 : 0), tint: (x, z, h) => pickTone(z > -20 ? [0x6ac0cc, 0x7accd4, 0x5cb4c4] : z > -40 ? [0x4aa0c0, 0x429ab8, 0x54aac8] : [0x3a88b4, 0x3480ac, 0x4290bc], h) }));
  const foam = createInstances(THREE, scene, 'Surf', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a7078, flatShading: true }), 240);
  const roll = time => { for (let i = 0; i < 240; i++) { const row = i % 6, x = -47 + Math.floor(i / 6) * 2.4 + row * .4, u = (time * .11 + row / 6) % 1, z = -31 + 19.6 * u + .9 * Math.sin(x * .35 + row * 2) + .5 * Math.sin(time * .7 + x * .2), s = Math.sin(Math.PI * u); foam.put(i, [x, B.water + .02 + .22 * s * (u > .2 ? 1 : u * 5), z], [1.35, .06 + .24 * s, .12 + .3 * s]); } };
  // A schooner far out.
  const ship = addGroup(THREE, scene, 'Schooner', -20, B.water, -58, .3); mesh(box, dark, 0, .9, 0, 9, 1.5, 2, ship); mesh(box, white, 0, 1.75, 0, 9.3, .2, 2.1, ship); for (const x of [-2.2, 1.6]) { mesh(drum(.1, .14, 8, 6), wood, x, 5, 0, 1, 1, 1, ship); const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(-3, .3); sail.lineTo(-2.2, 5.2); sail.lineTo(0, 6); sail.closePath(); mesh(new THREE.ShapeGeometry(sail), double(0xfff6e4), x - .15, 2.6, 0, 1, 1, 1, ship); } const jib = new THREE.Shape(); jib.moveTo(0, 0); jib.lineTo(3.4, .2); jib.lineTo(0, 5); jib.closePath(); mesh(new THREE.ShapeGeometry(jib), double(0xfff6e4), 2, 2.4, 0, 1, 1, 1, ship);
  // Sea oats on the sand hills, leaning with the wind.
  const oats = []; for (let i = 0; oats.length < 260; i++) { const a = hash2(i, 21) * TAU, r = 7.5 + 17 * hash2(i, 22), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > B.shore + 2.4 && !near(x, z, B.tent, 2.6) && !near(x, z, B.boat, 3) && !near(x, z, B.pony, 1.3) && !near(x, z, B.driftwood, 1)) oats.push([x, beachHeight(x, z), z]); }
  const stalks = createInstances(THREE, scene, 'Sea oats', new THREE.ConeGeometry(.05, 1, 4).translate(0, .5, 0), lambert(THREE, 0x9aa858), 260), tops = createInstances(THREE, scene, 'Sea oat heads', new THREE.ConeGeometry(.06, .32, 4), lambert(THREE, 0xdcb468), 130);
  const nod = (time, gust) => oats.forEach(([x, y, z], i) => { const lean = (.24 + .13 * Math.sin(time * 2.6 - x * .5 + z * .2)) * (1 + .7 * gust), h = .6 + .7 * hash2(i, 31); stalks.put(i, [x, y - .04, z], [1, h, 1], [-lean, 0, .3 * (hash2(i, 32) - .5)]); if (i % 2 === 0) tops.put(i / 2, [x, y - .04 + h * Math.cos(lean), z - h * Math.sin(lean)], 1, [-lean * 1.6, 0, 0]); });

  // The village behind the hills: the Tates' house, the life-saving station with its flag.
  const pitched = (name, x, z, w, h, d, wall, roof, yaw) => { const y = beachHeight(x, z), house = addGroup(THREE, scene, name, x + .013, y - .15, z + .011, yaw), top = new THREE.Shape(); mesh(box, matte(wall), 0, h / 2, 0, w, h, d, house); top.moveTo(-d / 2 - .3, 0); top.lineTo(d / 2 + .3, 0); top.lineTo(0, d * .45); top.closePath(); mesh(new THREE.ExtrudeGeometry(top, { depth: w + .5, bevelEnabled: false }).translate(0, 0, -w / 2 - .25).rotateY(Math.PI / 2), matte(roof), 0, h, 0, 1, 1, 1, house); mesh(box, dark, 0, 1.1, d / 2 + .03, 1, 2.1, .08, house); for (const s of [-1, 1]) { mesh(box, white, s * w * .3, 1.6, d / 2 + .03, 1, 1.1, .08, house); mesh(box, glass, s * w * .3, 1.6, d / 2 + .06, .75, .85, .08, house); } return house; };
  pitched('Tate house', 1.5, 25, 7, 3.4, 4.8, 0xc8b088, 0x6a5a50, 3.1); pitched('Cottage', -8, 29, 5, 2.8, 4, 0xa89070, 0x5a5a60, 2.8); pitched('Cottage', 13, 31, 5.4, 3, 4.2, 0xe0d0ac, 0x7a4a3e, -2.8);
  const station = pitched('Life-saving station', 17.5, -8.6, 6, 3.2, 4.6, 0xd86a4a, 0x5a5250, -1); mesh(box, matte(0xd86a4a), 1.6, 5, 0, 1.6, 2.4, 1.6, station); mesh(new THREE.ConeGeometry(1.5, 1.2, 4).rotateY(Math.PI / 4), matte(0x5a5250), 1.6, 6.8, 0, 1, 1, 1, station); mesh(drum(.05, .06, 6, 6), white, -3.8, 3, 1.6, 1, 1, 1, station);
  const flag = addGroup(THREE, station, 'Station flag', -3.8, 5.5, 1.6); mesh(box, blue, -.7, 0, 0, 1.4, .8, .03, flag); mesh(box, white, -.7, 0, .01, 1.4, .24, .03, flag);
  const pines = createInstances(THREE, scene, 'Pine trees', new THREE.ConeGeometry(1, 2.6, 7), lambert(THREE, 0x4e7a52), 120), trunks = createInstances(THREE, scene, 'Pine trunks', drum(.14, .2, 2, 5), lambert(THREE, 0x6a4e36), 40);
  for (let i = 0; i < 40; i++) { const a = -1.15 + 2.3 * i / 40 + .05 * hash2(i, 51), r = 33 + 11 * hash2(i, 52), x = Math.sin(a) * r, z = Math.cos(a) * r, y = beachHeight(x, z), s = 1 + .8 * hash2(i, 53); trunks.put(i, [x, y + .9 * s, z], s); for (let j = 0; j < 3; j++) pines.put(i * 3 + j, [x, y + (2.4 + j * 1.05) * s, z], (1.35 - .3 * j) * s); }

  // The camp: a white tent on ropes, tied to the oak so that the wind cannot take it.
  prop('tent', 'Tent', [B.tent[0], B.tent[1]], B.tent[2], { y: 1.2, radius: 1.7 }, 'canvas', object => {
    const canvas = double(0xfbf4e0), shade = double(0xe8dcc0), w = 1.55, h = 2.5, d = 1.9, slope = Math.hypot(w, h), tilt = Math.atan2(w, h);
    for (const s of [-1, 1]) { const side = addGroup(THREE, object, 'Tent side', 0, h, 0); side.rotation.z = s * tilt; mesh(box, canvas, 0, -slope / 2, 0, .04, slope, d * 2, side); for (const z of [-1.2, 0, 1.2]) mesh(box, shade, s * .012, -slope / 2, z, .035, slope, .06, side); }
    const back = new THREE.Shape(); back.moveTo(-w, 0); back.lineTo(w, 0); back.lineTo(0, h); back.closePath(); mesh(new THREE.ShapeGeometry(back), shade, 0, .01, -d + .03, 1, 1, 1, object);
    const flaps = [-1, 1].map(s => { const flap = addGroup(THREE, object, 'Tent flap', s * w * .97, .05, d), leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.lineTo(-s * w * .5, 0); leaf.lineTo(-s * w * .97, h - .12); leaf.closePath(); mesh(new THREE.ShapeGeometry(leaf), canvas, 0, 0, 0, 1, 1, 1, flap); return [s, flap]; });
    for (const z of [-d, d]) mesh(drum(.045, .045, h + .25, 6), wood, 0, h / 2 + .1, z, 1, 1, 1, object); mesh(box, wood, 0, h + .02, 0, .07, .07, d * 2 + .3, object);
    for (const s of [-1, 1]) for (const z of [-1.6, 0, 1.6]) { const rope = mesh(drum(.012, .012, 1.45, 4), sand, s * 1.6, .72, z, 1, 1, 1, object); rope.rotation.z = s * .68; mesh(box, wood, s * 2.05, .13, z, .07, .3, .07, object).rotation.z = -s * .3; }
    mesh(box, wood, -.5, .35, -.6, .75, .1, 2.1, object); mesh(box, matte(0x7a8ab0), -.5, .45, -.8, .78, .1, 1.6, object); mesh(round, white, -.5, .52, .25, .28, .1, .18, object); mesh(box, oak, .7, .3, -.7, .6, .6, .6, object); mesh(drum(.1, .12, .26, 8), matte(0xffe09a), .7, .75, -.7, 1, 1, 1, object); mesh(drum(.05, .1, .1, 8), black, .7, .93, -.7, 1, 1, 1, object);
    return (amount, time, phase) => { for (const [s, flap] of flaps) flap.rotation.y = s * (.5 + .16 * Math.sin(time * 2.4 + s) + .55 * amount * Math.sin(phase * .9 + s)); };
  });
  { const [ox, oz] = B.oak, tree = addGroup(THREE, scene, 'Scrub oak', ox, 0, oz), bark = matte(0x6a5240); for (const [x, y, z, h, rx, rz] of [[0, .8, 0, 1.9, 0, .22], [-.4, 1.9, 0, 1.3, .3, .6], [.1, 2, .1, 1.4, -.35, -.4]]) mesh(drum(.1, .17, h, 7), bark, x, y, z, 1, 1, 1, tree).rotation.set(rx, 0, rz); for (const [x, y, z, r] of [[-.9, 2.6, 0, .85], [.3, 2.9, -.3, .95], [-.2, 3.3, .3, .8], [.8, 2.5, .4, .65], [-1.5, 2.3, .4, .55]]) mesh(round, r > .82 ? green : matte(0x6e9a54), x, y, z, r, r * .62, r, tree);
    const from = new THREE.Vector3(ox - .1, 1.2, oz), to = new THREE.Vector3(B.tent[0] - 1.9 * Math.sin(B.tent[2]), 2.55, B.tent[1] - 1.9 * Math.cos(B.tent[2])), way = to.clone().sub(from), rope = mesh(drum(.018, .018, way.length(), 5), sand, ...from.clone().addScaledVector(way, .5).toArray()); rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()); mesh(new THREE.TorusGeometry(.16, .03, 5, 14).rotateX(Math.PI / 2), sand, ox - .05, 1.2, oz); }
  prop('stove', 'Camp fire', B.stove, 0, { y: .6, radius: .75 }, 'pot', object => {
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(round, i % 2 ? steel : matte(0x9a948c), Math.sin(a) * .42, .07, Math.cos(a) * .42, .13, .1, .12, object); } for (const a of [0, 1.05, 2.1]) mesh(drum(.05, .06, .7, 6).rotateZ(Math.PI / 2), dark, 0, .1, 0, 1, 1, 1, object).rotation.y = a;
    for (const a of [.4, 2.5, 4.6]) { const leg = mesh(drum(.025, .03, 1.5, 5), wood, Math.sin(a) * .28, .7, Math.cos(a) * .28, 1, 1, 1, object); leg.rotation.set(-Math.cos(a) * .38, 0, Math.sin(a) * .38); }
    const flames = [0, 1, 2, 3].map(i => { const flame = addGroup(THREE, object, 'Flame', .11 * Math.sin(i * 1.7), .1, .11 * Math.cos(i * 1.7)); mesh(new THREE.ConeGeometry(.09, .34, 6).translate(0, .17, 0), new THREE.MeshLambertMaterial({ color: i % 2 ? 0xffc040 : 0xf07a30, emissive: i % 2 ? 0xc87a10 : 0xa83a08, flatShading: true }), 0, 0, 0, 1, 1, 1, flame); return flame; });
    const pot = addGroup(THREE, object, 'Coffee pot', 0, 1.34, 0); mesh(drum(.008, .008, .5, 4), black, 0, -.22, 0, 1, 1, 1, pot); mesh(drum(.13, .18, .3, 12), blue, 0, -.62, 0, 1, 1, 1, pot); mesh(drum(.03, .13, .08, 10), blue, 0, -.43, 0, 1, 1, 1, pot); mesh(drum(.025, .04, .2, 6), blue, .2, -.56, 0, 1, 1, 1, pot).rotation.z = -.8;
    const steam = [0, 1, 2].map(i => { const puff = mesh(new THREE.IcosahedronGeometry(1, 1), matte(0xfdf8f0), 0, 0, 0); puff.name = 'Steam puff'; object.add(puff); return puff; });
    return (amount, time, phase) => { flames.forEach((flame, i) => { flame.scale.y = 1 + .25 * Math.sin(time * 7 + i * 2) + .5 * amount; }); pot.rotation.z = .05 * Math.sin(time * 1.6) + .3 * amount * Math.sin(phase * .9); steam.forEach((puff, i) => { const u = (time * .4 + i / 3) % 1; puff.position.set(.28 - .2 * u, .95 + .8 * u, -.5 * u); puff.scale.setScalar(Math.max(.001, .11 * Math.sin(Math.PI * u) * (1 + amount))); }); };
  });
  // Addie Tate's sewing machine, with the white cloth of the wings.
  prop('sewing', 'Sewing machine', [B.sewing[0], B.sewing[1]], B.sewing[2], { y: .95, radius: .8 }, 'sew', object => {
    mesh(box, oak, 0, .86, 0, 1.5, .07, .62, object); for (const s of [-1, 1]) { mesh(box, black, s * .6, .43, 0, .05, .84, .4, object); mesh(box, black, s * .6, .05, 0, .07, .07, .58, object); } mesh(box, black, 0, .16, .05, .6, .04, .3, object);
    mesh(box, black, .08, .93, 0, .72, .07, .24, object); mesh(box, black, .36, 1.11, 0, .1, .34, .14, object); mesh(box, black, .1, 1.27, 0, .56, .1, .13, object); mesh(box, black, -.16, 1.16, 0, .08, .16, .11, object); mesh(box, matte(0xe0b84a), .1, 1.27, .07, .4, .02, .01, object); mesh(drum(.045, .045, .11, 8), red, .1, 1.38, 0, 1, 1, 1, object);
    const needle = addGroup(THREE, object, 'Needle', -.16, 1.04, 0); mesh(drum(.01, .01, .16, 4), steel, 0, 0, 0, 1, 1, 1, needle); const wheel = addGroup(THREE, object, 'Hand wheel', .46, 1.2, 0); mesh(new THREE.TorusGeometry(.12, .025, 6, 14).rotateY(Math.PI / 2), black, 0, 0, 0, 1, 1, 1, wheel); mesh(box, steel, 0, 0, 0, .03, .22, .03, wheel);
    mesh(box, white, -.42, .905, .02, .72, .02, .56, object); const cloth = addGroup(THREE, object, 'Wing cloth', -.76, .9, .02); mesh(box, white, 0, -.4, 0, .025, .8, .56, cloth); mesh(round, white, -.05, -.82, 0, .3, .1, .34, cloth);
    let turn = 0, last = 0; return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (1.6 + 5 * amount); wheel.rotation.x = turn; needle.position.y = 1.04 + .03 * Math.sin(turn * 2); cloth.rotation.z = -.12 + .05 * Math.sin(time * 1.8) - .2 * amount * Math.abs(Math.sin(turn * .5)); };
  });
  prop('castle', 'Sand castle', B.castle, .3, { y: .45, radius: .75 }, 'sand', object => {
    const wet = matte(0xd4b47c); mesh(drum(.68, .8, .2, 14), wet, 0, .1, 0, 1, 1, 1, object); for (const [x, z, h] of [[-.34, .28, .4], [.34, .28, .4], [-.34, -.28, .4], [.34, -.28, .4], [0, 0, .68]]) { mesh(drum(.13, .16, h, 9), wet, x, .2 + h / 2, z, 1, 1, 1, object); mesh(new THREE.ConeGeometry(.16, .18, 9), sand, x, .28 + h, z, 1, 1, 1, object); } for (const [x, z, w, d] of [[0, .28, .6, .08], [0, -.28, .6, .08], [.34, 0, .08, .5], [-.34, 0, .08, .5]]) mesh(box, wet, x, .32, z, w, .24, d, object); mesh(box, dark, 0, .3, .325, .14, .2, .02, object);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; mesh(round, matte([0xf4b8a8, 0xfaf0e0, 0xe8a060][i % 3]), Math.sin(a) * .72, .14, Math.cos(a) * .72, .06, .035, .05, object); } mesh(drum(.16, .12, .28, 10), red, .95, .14, .25, 1, 1, 1, object); mesh(new THREE.TorusGeometry(.14, .012, 5, 12, Math.PI), steel, .95, .28, .25, 1, 1, 1, object); const spade = addGroup(THREE, object, 'Toy spade', -.9, 0, .4); spade.rotation.x = -.25; mesh(drum(.018, .018, .5, 5), wood, 0, .38, 0, 1, 1, 1, spade); mesh(box, red, 0, .1, 0, .13, .18, .02, spade);
    const pennant = addGroup(THREE, object, 'Castle flag', 0, 1.02, 0); mesh(drum(.01, .01, .34, 4), wood, 0, .15, 0, 1, 1, 1, pennant); mesh(box, matte(0xf0b83a), .1, .25, 0, .2, .13, .015, pennant);
    return (amount, time, phase) => { pennant.rotation.y = 1.2 + .3 * Math.sin(time * 3) + .9 * amount * Math.sin(phase * .7); pennant.position.y = 1.02 + .12 * amount * Math.abs(Math.sin(phase)); };
  });
  prop('crab', 'Crab', B.crab, .2, { y: .25, radius: .7 }, 'crab', object => {
    const crabs = [[0, 1], [.7, .6]].map(([dx, s], n) => { const crab = addGroup(THREE, object, 'Crab body'), shell = matte(n ? 0xf09a5a : 0xe0603a); mesh(round, shell, 0, .16 * s, 0, .26 * s, .13 * s, .19 * s, crab); for (const e of [-1, 1]) { mesh(drum(.014 * s, .014 * s, .13 * s, 5), shell, e * .08 * s, .3 * s, .13 * s, 1, 1, 1, crab); mesh(round, black, e * .08 * s, .38 * s, .13 * s, .035 * s, .04 * s, .035 * s, crab); for (let i = 0; i < 3; i++) mesh(box, shell, e * .3 * s, .1 * s, (-.12 + i * .1) * s, .2 * s, .03 * s, .035 * s, crab).rotation.z = -e * .5; }
      const claws = [-1, 1].map(e => { const claw = addGroup(THREE, crab, 'Crab claw', e * .24 * s, .2 * s, .14 * s); mesh(round, shell, e * .07 * s, .06 * s, .08 * s, .1 * s, .08 * s, .1 * s, claw); mesh(new THREE.ConeGeometry(.035 * s, .13 * s, 5), white, e * .04 * s, .15 * s, .1 * s, 1, 1, 1, claw); mesh(new THREE.ConeGeometry(.035 * s, .13 * s, 5), shell, e * .12 * s, .15 * s, .1 * s, 1, 1, 1, claw); return [e, claw]; }); return { crab, claws, dx, s }; });
    return (amount, time, phase) => crabs.forEach(({ crab, claws, dx }, n) => { crab.position.set(dx + .5 * Math.sin(time * .5 + n) + .5 * amount * Math.sin(phase * .5), .015 * Math.abs(Math.sin(time * 9)), n * .55); crab.rotation.z = .04 * Math.sin(time * 9 + n); for (const [e, claw] of claws) claw.rotation.x = -.2 - .2 * Math.sin(time * 1.7 + e) - .7 * amount * Math.abs(Math.sin(phase * .8 + e)); });
  });
  prop('gulls', 'Gulls', B.gulls, 0, { y: 2.6, radius: 1.7 }, 'gull', object => {
    const gulls = Array.from({ length: 5 }, (_, i) => { const gull = addGroup(THREE, object, 'Gull'); mesh(round, white, 0, 0, 0, .13, .12, .32, gull); mesh(round, white, 0, .09, .28, .1, .1, .12, gull); mesh(new THREE.ConeGeometry(.03, .13, 5).rotateX(Math.PI / 2), matte(0xf0a838), 0, .07, .43, 1, 1, 1, gull); for (const s of [-1, 1]) mesh(round, black, s * .07, .12, .33, .016, .02, .016, gull); mesh(box, white, 0, 0, -.36, .14, .02, .2, gull); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, gull, 'Gull wing', s * .1, .04, .02); mesh(round, matte(0xc4ccd4), s * .32, 0, 0, .36, .025, .14, wing); mesh(round, black, s * .64, 0, -.03, .1, .02, .07, wing); return [s, wing]; }); return { gull, wings }; });
    return (amount, time) => gulls.forEach(({ gull, wings }, i) => { const a = time * (.42 + .03 * i) + i * 1.3, r = 1.6 + .55 * i; gull.position.set(Math.sin(a) * r, 2.3 + .45 * i + .3 * Math.sin(time + i) + .6 * amount, Math.cos(a) * r * .6); gull.rotation.y = a + Math.PI / 2; gull.rotation.z = -.2; for (const [s, wing] of wings) wing.rotation.z = s * (.12 + .32 * Math.sin(time * 3.6 + i) + .2 * amount * Math.sin(time * 6)); });
  });
  prop('boat', 'Lifeboat', [B.boat[0], B.boat[1]], B.boat[2], { y: .7, radius: 1.6 }, 'creak', object => {
    const boat = addGroup(THREE, object, 'Lifeboat hull', 0, .55, 0), section = (y, w) => [[-w, y, -1.6], [-w * .95, y, .6], [-w * .5, y, 1.7], [0, y, 2.15], [w * .5, y, 1.7], [w * .95, y, .6], [w, y, -1.6]], high = section(.45, .85), base = section(-.35, .45), points = []; for (let i = 0; i < 6; i++) points.push(...base[i], ...base[i + 1], ...high[i + 1], ...base[i], ...high[i + 1], ...high[i]); points.push(...base[6], ...base[0], ...high[0], ...base[6], ...high[0], ...high[6]); for (let i = 1; i < 6; i++) points.push(...base[0], ...base[i], ...base[i + 1]);
    const hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); hull.computeVertexNormals(); mesh(hull, double(0xfaf4e6), 0, 0, 0, 1, 1, 1, boat); for (let i = 0; i < 6; i++) { const a = high[i], b = high[i + 1], rail = mesh(box, blue, (a[0] + b[0]) / 2, .46, (a[2] + b[2]) / 2, .08, .1, Math.hypot(b[0] - a[0], b[2] - a[2]) + .06, boat); rail.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]); } for (const z of [-1, 0, 1]) mesh(box, oak, 0, .25, z, 1.35, .07, .3, boat);
    for (const s of [-1, 1]) { const oar = mesh(drum(.03, .03, 3.2, 6), oak, s * .3, .5, -.2, 1, 1, 1, boat); oar.rotation.x = Math.PI / 2 - .06; mesh(box, red, s * .3, .57, -1.9, .22, .03, .6, boat); mesh(drum(.12, .12, 1.7, 8).rotateZ(Math.PI / 2), wood, 0, .1, s * 1, 1, 1, 1, object); } mesh(new THREE.TorusGeometry(.26, .08, 7, 16), red, .62, .2, .5, 1, 1, 1, boat);
    return (amount, time, phase) => { boat.rotation.z = .02 * Math.sin(time) + .12 * amount * Math.sin(phase * .7); };
  });
  prop('pony', 'Wild pony', B.pony, 1.4, { y: 1, radius: 1.1 }, 'neigh', object => {
    const coat = matte(0xb87848), mane = matte(0xf0dcb0), hoof = matte(0x4a3428); mesh(round, coat, 0, 1.02, 0, .34, .36, .7, object); for (const x of [-.19, .19]) for (const z of [-.43, .43]) { mesh(drum(.085, .06, .8, 7), coat, x, .44, z, 1, 1, 1, object); mesh(drum(.07, .085, .1, 7), hoof, x, .05, z, 1, 1, 1, object); }
    const neck = addGroup(THREE, object, 'Pony neck', 0, 1.18, .52); mesh(drum(.13, .22, .65, 8), coat, 0, .22, .13, 1, 1, 1, neck).rotation.x = .5; mesh(round, coat, 0, .52, .4, .14, .15, .3, neck); mesh(round, mane, 0, .48, .63, .1, .1, .1, neck); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.045, .16, 5), coat, s * .08, .71, .27, 1, 1, 1, neck); mesh(round, black, s * .125, .57, .41, .025, .034, .034, neck); } for (let i = 0; i < 5; i++) mesh(round, mane, 0, .66 - i * .14, .16 - i * .07, .07, .13, .12, neck); mesh(round, mane, 0, .66, .36, .07, .07, .12, neck);
    const tail = addGroup(THREE, object, 'Pony tail', 0, 1.15, -.66); mesh(round, mane, 0, -.3, -.12, .09, .38, .1, tail);
    return (amount, time, phase) => { neck.rotation.x = .32 + .16 * Math.sin(time * .7) - .6 * amount; neck.rotation.z = .08 * amount * Math.sin(phase); tail.rotation.x = .35 + .1 * Math.sin(time * 2.1); tail.rotation.z = .25 * Math.sin(time * 1.7); };
  });
  // A tool chest with rolled cloth and spare ribs, driftwood, a barrel, shells and starfish.
  { const [x, z] = B.chest, chest = addGroup(THREE, scene, 'Tool chest', x, 0, z, .4); mesh(box, oak, 0, .28, 0, 1.2, .5, .6, chest); mesh(box, wood, 0, .56, 0, 1.26, .08, .66, chest); mesh(drum(.12, .12, 1.3, 10).rotateZ(Math.PI / 2), white, 0, .7, .1, 1, 1, 1, chest); for (let i = 0; i < 4; i++) mesh(box, sand, .95 + i * .06, .5, -.05 + i * .05, .04, 1.2, .06, chest).rotation.z = -.25; mesh(drum(.32, .3, .85, 12), wood, -1.1, .42, .1, 1, 1, 1, chest); for (const y of [.2, .62]) mesh(drum(.335, .335, .06, 12), steel, -1.1, y, .1, 1, 1, 1, chest); }
  { const [x, z] = B.driftwood, log = addGroup(THREE, scene, 'Driftwood', x, 0, z, .5), grey = matte(0xb8a890); mesh(drum(.16, .24, 2.6, 8).rotateZ(Math.PI / 2), grey, 0, .2, 0, 1, 1, 1, log); mesh(drum(.05, .1, .9, 6), grey, .5, .55, 0, 1, 1, 1, log).rotation.z = -.6; mesh(drum(.04, .08, .7, 6), grey, -.3, .5, .1, 1, 1, 1, log).rotation.z = .5; }
  const shells = createInstances(THREE, scene, 'Shells', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf8dcc8), 60); for (let i = 0; i < 60; i++) { const a = hash2(i, 71) * TAU, r = 2.6 + 8 * hash2(i, 72); shells.put(i, [Math.sin(a) * r, .02, Math.cos(a) * r], [.05 + .05 * hash2(i, 73), .03, .06], [0, a * 3, 0]); }
  for (const [x, z, tint] of [[1.7, 4.4, 0xf08a5a], [-1.2, 5.1, 0xe86a7a], [-4.6, 2.2, 0xf0a850]]) { const star = addGroup(THREE, scene, 'Starfish', x + .013, .03, z + .017, x); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(round, matte(tint), Math.sin(a) * .12, 0, Math.cos(a) * .12, .05, .03, .13, star).rotation.y = a; } }

  const air = { gust: 0 };
  let time = 0; const move = () => { blow(time); roll(time); nod(time, air.gust); flag.rotation.y = -.5 + .25 * Math.sin(time * 3); }; move();
  return {
    air, targets: props.targets,
    update(dt) { time += dt; move(); props.update(dt); },
    reset() { time = air.gust = 0; move(); props.reset(); },
  };
}
