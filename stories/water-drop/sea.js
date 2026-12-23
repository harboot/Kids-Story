import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lerp } from './props.js';
import { dropGeometry } from './drop.js';

// The open sea: fine rings of water near the middle, wider ones to the horizon. The
// surface is y = 0 at rest. `swell` is one big wave that a scene moves about by hand.
const RINGS = 44, SIDES = 60, FAR = 86;

export function createSea(THREE, scene, { sunAt: [sx, sz], shallows = [] }) {
  const corners = [0, 0, 0], index = [], colors = [], c = new THREE.Color(), deep = new THREE.Color(0x1b78c4), blue = new THREE.Color(0x2c9ad8), bright = new THREE.Color(0x66d4de);
  for (let ring = 1; ring <= RINGS; ring++) for (let i = 0; i < SIDES; i++) { const r = FAR * (ring / RINGS) ** 2.1 + .1 * ring, a = (i + ring % 2 / 2) / SIDES * TAU; corners.push(Math.sin(a) * r, 0, Math.cos(a) * r); }
  const at = (ring, i) => 1 + (ring - 1) * SIDES + (i + SIDES) % SIDES;
  for (let i = 0; i < SIDES; i++) index.push(0, at(1, i), at(1, i + 1));
  for (let ring = 1; ring < RINGS; ring++) for (let i = 0; i < SIDES; i++) { // odd rings are turned by half a step
    if (ring % 2) index.push(at(ring, i), at(ring + 1, i), at(ring + 1, i + 1), at(ring, i), at(ring + 1, i + 1), at(ring, i + 1));
    else index.push(at(ring, i), at(ring + 1, i), at(ring, i + 1), at(ring, i + 1), at(ring + 1, i), at(ring + 1, i + 1));
  }
  for (let i = 0; i < corners.length; i += 3) { // patches of blue, turquoise round the islands
    const x = corners[i], z = corners[i + 2], patch = .5 + .28 * Math.sin(x * .19 + z * .11) + .22 * Math.sin(x * .07 - z * .23 + 2) + .16 * (chance(i) - .5);
    c.copy(deep).lerp(blue, Math.max(0, Math.min(1, patch)));
    c.lerp(bright, Math.max(.22 * Math.max(0, patch - .5), ...shallows.map(([px, pz, r]) => .9 * Math.max(0, 1 - Math.hypot(x - px, z - pz) / r))));
    colors.push(c.r, c.g, c.b);
  }
  const geometry = new THREE.BufferGeometry(); geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(corners.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const surface = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, specular: 0x8ab8c8, shininess: 34 })), place = geometry.attributes.position;
  surface.name = 'Sea'; surface.frustumCulled = false; scene.add(surface);
  const foam = createInstances(THREE, scene, 'Foam', new THREE.IcosahedronGeometry(1, 0).scale(1, .16, .34), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x7a8a90 }), 80);
  const glints = createInstances(THREE, scene, 'Sun glints', new THREE.BoxGeometry(1, .03, .12), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), 80);
  const sprays = createInstances(THREE, scene, 'Jumping drops', dropGeometry(THREE, { deep: 0x3aa8f0, light: 0xd4f6ff, sides: 8 }), new THREE.MeshLambertMaterial({ vertexColors: true }), 14);
  const mist = createInstances(THREE, scene, 'Rising mist', new THREE.IcosahedronGeometry(.3, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false }), 16);
  let time = 0;
  const swell = { x: 0, z: 0, height: 0, width: 2.6 }, away = Math.hypot(sx, sz), dx = sx / away, dz = sz / away;
  const wave = (x, z) => .12 * Math.sin(x * .5 + time * .9) + .1 * Math.sin(z * .62 - time * .8 + x * .2) + .15 * Math.sin(x * .21 + z * .26 + time * .5) +
    (swell.height ? swell.height * Math.exp(-((x - swell.x) ** 2 + (z - swell.z) ** 2) / swell.width ** 2) : 0);
  const sea = {
    wave, swell, light: 1, mist: 0,
    /** The slope of the water at (x, z): [lean, roll] for something that floats there. */
    slope(x, z) { return [Math.atan((wave(x, z - .4) - wave(x, z + .4)) / .8), Math.atan((wave(x + .4, z) - wave(x - .4, z)) / .8)]; },
    update(dt) {
      time += dt;
      for (let i = 0; i < place.count; i++) place.setY(i, wave(place.getX(i), place.getZ(i)));
      place.needsUpdate = true;
      for (let i = 0; i < 80; i++) { // white caps come and go on the waves
        const u = (time * (.1 + .06 * chance(i)) + chance(i + 40)) % 1, a = i * 2.39996, r = 2.8 + 30 * (i / 80) ** 1.4, x = Math.sin(a) * r + 1.6 * u, z = Math.cos(a) * r;
        foam.put(i, [x, wave(x, z) + .02, z], Math.max(.0001, Math.sin(Math.PI * u) * (.16 + .012 * r)), [0, .3 + .8 * chance(i + 9), 0]);
        const v = (i + chance(i)) / 80, far = 7 + 66 * v, side = (chance(i + 100) - .5) * (2.4 + 12 * v), gx = dx * far - dz * side, gz = dz * far + dx * side; // the path of light to the sun
        glints.put(i, [gx, wave(gx, gz) + .06, gz], [Math.max(.0001, sea.light * (.5 + 1.6 * v) * (.5 + .5 * Math.sin(time * (1 + chance(i + 50)) + i))), 1, 1 + 2 * v]);
      }
      for (let i = 0; i < 14; i++) { // drops that jump for fun, here and there
        const turn = time * .28 + chance(i + 60), lap = Math.floor(turn), u = (turn - lap) * 2.6, a = (i + chance(i + lap * 17)) * TAU / 14, r = 3.4 + 6 * chance(i + lap * 31), x = Math.sin(a) * r, z = Math.cos(a) * r;
        sprays.put(i, [x + .5 * u, wave(x, z) - .3 + (u < 1 ? 4 * 1.1 * u * (1 - u) : 0), z], u < 1 ? .13 : .0001, [0, a, 0]);
      }
      for (let i = 0; i < 16; i++) { // warm water: a little mist climbs round the middle
        const u = (time * .16 + i / 16) % 1, a = i * 2.39996 + u * 1.4, r = 1.1 + 1.5 * chance(i);
        mist.put(i, [Math.sin(a) * r, .1 + 3.6 * u, Math.cos(a) * r], Math.max(.0001, sea.mist * Math.sin(Math.PI * u) * (.5 + .7 * u)));
      }
    },
    reset() { time = 0; swell.x = swell.z = swell.height = 0; sea.light = 1; sea.mist = 0; },
  };
  return sea;
}

/** Hills on the horizon, soft in the haze. */
export function addFarIslands(THREE, scene) {
  const group = addGroup(THREE, scene, 'Far islands'), tints = [0x8fc4c8, 0x9accc4, 0x84b8c8].map(color => new THREE.MeshLambertMaterial({ color, flatShading: true }));
  [[34, -66, 13, 9], [47, -58, 9, 6], [66, 6, 15, 10], [52, 46, 12, 7], [-8, 72, 18, 9], [-26, 66, 11, 6], [-66, 20, 14, 10], [-62, -34, 16, 11], [-48, -52, 9, 6]].forEach(([x, z, r, h], i) => {
    for (const [side, size] of [[0, 1], [.8, .6]]) { const hill = new THREE.Mesh(new THREE.ConeGeometry(r * size, h * size, 9), tints[i % 3]); hill.position.set(lerp(x, x + r, side), h * size / 2 - 1, z); hill.rotation.y = i; group.add(hill); }
  });
}
