// Danau Toba in AR, opened from the last scene (The Complete Story): the golden fish swims
// in the real floor as if it were water. Its back glides along the surface, it dives, and
// it leaps out and slips back in. There is no water and no splash, only rings of ripples
// (user, 2026-12-23). An invisible sheet on the floor hides whatever is below it.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { AR_FISH_LENGTH, createGoldenFishModel } from './ar-fish.js';

export const AR_SWIM_RADIUS = .55; // meters: the round it swims
export const AR_LEAP_HEIGHT = .5; // meters: the middle of its body at the top of the big leap
const HOP = .22, TAU = Math.PI * 2;
const SURFACE = .03; // the nose or the tail has left the floor above this height
// Two rounds, then it starts again: [angle, height, speed (m/s)].
const KEYS = [
  [0, -.015, .42], [.9, -.015, .42], [1.5, -.12, .5], [1.95, -.40, .8], [2.3, -.42, 1.2],
  [2.75, 0, 1.55], [3.1, .37, 1.1], [3.5, AR_LEAP_HEIGHT, .72], [3.9, .37, 1.1], [4.25, 0, 1.5], [4.7, -.40, 1.1], [5.15, -.40, .65], [5.8, -.14, .45],
  [TAU, -.015, .42], [TAU + .7, -.015, .42], [TAU + 1.2, -.16, .6], [TAU + 1.6, -.2, .95],
  [TAU + 1.95, 0, 1.1], [TAU + 2.4, HOP, .7], [TAU + 2.85, 0, 1.1], [TAU + 3.2, -.2, 1], [TAU + 3.6, -.2, 1],
  [TAU + 3.95, 0, 1.1], [TAU + 4.4, HOP, .7], [TAU + 4.85, 0, 1.05], [TAU + 5.2, -.2, .8], [TAU + 5.7, -.12, .5],
];
const START = Math.PI / 2 - 3.5; // the big leap passes in front, seen from the side
const STEPS = 2600, ROUNDING = 34;

/** The closed path as a table by distance: place, direction and speed. */
export function createSwimPath() {
  const wrapped = i => { const n = KEYS.length, round = Math.floor(i / n), [a, y, v] = KEYS[((i % n) + n) % n]; return [a + round * 2 * TAU, y, v]; };
  const point = angle => {
    let i = 0;
    while (i < KEYS.length - 1 && KEYS[i + 1][0] <= angle) i++;
    const [k0, k1, k2, k3] = [i - 1, i, i + 1, i + 2].map(wrapped), h = k2[0] - k1[0], s = (angle - k1[0]) / h;
    const m1 = (k2[1] - k0[1]) / (k2[0] - k0[0]) * h, m2 = (k3[1] - k1[1]) / (k3[0] - k1[0]) * h;
    const y = (2 * s ** 3 - 3 * s ** 2 + 1) * k1[1] + (s ** 3 - 2 * s ** 2 + s) * m1 + (3 * s ** 2 - 2 * s ** 3) * k2[1] + (s ** 3 - s ** 2) * m2;
    return { x: Math.cos(angle + START) * AR_SWIM_RADIUS, y, z: Math.sin(angle + START) * AR_SWIM_RADIUS, speed: k1[2] + (k2[2] - k1[2]) * s * s * (3 - 2 * s) };
  };
  const points = Array.from({ length: STEPS }, (_, i) => point(i / STEPS * 2 * TAU)), distance = [0];
  // Round off the bends between dives and leaps, so the fish is never folded.
  for (let pass = 0; pass < 2; pass++) {
    const heights = points.map(p => p.y);
    points.forEach((p, i) => { let sum = 0; for (let k = -ROUNDING; k <= ROUNDING; k++) sum += heights[(i + k + STEPS) % STEPS]; p.y = sum / (2 * ROUNDING + 1); });
  }
  for (let i = 1; i <= STEPS; i++) {
    const a = points[i - 1], b = points[i % STEPS];
    distance.push(distance[i - 1] + Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z));
  }
  const length = distance[STEPS];
  /** Writes the place and direction at `d` meters along the path into `out`. */
  function at(d, out) {
    d = ((d % length) + length) % length;
    let low = 0, high = STEPS;
    while (high - low > 1) { const mid = (low + high) >> 1; if (distance[mid] <= d) low = mid; else high = mid; }
    const a = points[low], b = points[(low + 1) % STEPS], before = points[(low + STEPS - 1) % STEPS], after = points[(low + 2) % STEPS];
    const k = (d - distance[low]) / (distance[low + 1] - distance[low]);
    out.x = a.x + (b.x - a.x) * k; out.y = a.y + (b.y - a.y) * k; out.z = a.z + (b.z - a.z) * k;
    // The direction eases from one step to the next, so the body has no kinks.
    const way = axis => (b[axis] - before[axis]) * (1 - k) + (after[axis] - a[axis]) * k;
    const tx = way('x'), ty = way('y'), tz = way('z'), size = Math.hypot(tx, ty, tz);
    out.tx = tx / size; out.ty = ty / size; out.tz = tz / size;
    out.speed = a.speed;
    return out;
  }
  return { length, at };
}

/** Rings that spread over the floor and fade: a white crest between blue edges. */
function createRipples(THREE, parent, count) {
  const BANDS = 6, geometry = new THREE.RingGeometry(.74, 1, 56, BANDS).rotateX(-Math.PI / 2);
  const places = geometry.attributes.position, colors = new Float32Array(places.count * 4);
  const white = new THREE.Color(0xffffff), blue = new THREE.Color(0x2f7f9c), tone = new THREE.Color();
  for (let i = 0; i < places.count; i++) {
    const band = (Math.hypot(places.getX(i), places.getZ(i)) - .74) / .26, crest = Math.max(0, 1 - Math.abs(band - .5) * 4);
    tone.copy(blue).lerp(white, crest);
    colors.set([tone.r, tone.g, tone.b, Math.sin(Math.PI * Math.max(0, Math.min(1, band))) ** .8], i * 4);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
  const rings = Array.from({ length: count }, (_, i) => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }));
    mesh.name = 'AR ripple';
    mesh.position.y = .006 + i * .00008;
    mesh.renderOrder = 2;
    mesh.visible = false;
    parent.add(mesh);
    return { mesh, age: Infinity, life: 1, size: 0, strength: 0 };
  });
  let next = 0;
  return {
    /** One ring at (x, z) that grows to `size` meters in `life` seconds, after `delay`. */
    emit(x, z, { size, life = 1.4, delay = 0, strength = .9 }) {
      const ring = rings[next];
      next = (next + 1) % count;
      Object.assign(ring, { age: -delay, life, size, strength });
      ring.mesh.position.x = x;
      ring.mesh.position.z = z;
      ring.mesh.visible = false;
    },
    update(dt) {
      for (const ring of rings) {
        ring.age += dt;
        const k = ring.age / ring.life;
        ring.mesh.visible = k > 0 && k < 1;
        if (!ring.mesh.visible) continue;
        const radius = ring.size * (.12 + .88 * (1 - (1 - k) ** 2));
        ring.mesh.scale.set(radius, 1, radius);
        ring.mesh.material.opacity = ring.strength * Math.min(1, k * 8) * (1 - k) ** 1.2;
      }
    },
  };
}

export function createDanauTobaAR({ THREE }) {
  const object = new THREE.Group();
  object.name = 'AR golden fish of Lake Toba';
  // The floor sheet: it only fills the depth buffer, so the camera picture stays and
  // everything below the floor is hidden, also from a low angle.
  const sheet = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ colorWrite: false }));
  sheet.name = 'AR floor sheet';
  sheet.renderOrder = -10;
  object.add(sheet);
  const path = createSwimPath(), fish = createGoldenFishModel(THREE, object);
  const ripples = createRipples(THREE, object, 30);
  // The shadow glides along with the fish, on the floor above or below it.
  const shadow = createSoftShadow(THREE, object, { radius: [.13, .27], opacity: .55 });
  shadow.mesh.renderOrder = 1;
  for (const mesh of [sheet, fish.mesh]) { mesh.castShadow = false; mesh.receiveShadow = false; }

  const point = {}, middle = {}, look = {};
  let travelled = 0, swim = 0, beat = 0, sinceWake = 1;
  let noseOut = false, tailOut = false, comingOut = false;
  function step(dt) {
    const { speed } = path.at(travelled - AR_FISH_LENGTH / 2, middle);
    travelled += speed * dt;
    swim += dt * (4.5 + 5 * speed);
    beat += dt * 7;
    sinceWake += dt;
    // Small rings where it is about to come out, more as it leaves and as it returns.
    path.at(travelled + .45, look);
    const soon = look.y > SURFACE;
    if (soon && !comingOut) for (const delay of [0, .16]) ripples.emit(look.x, look.z, { size: .15, life: .9, delay, strength: .7 });
    comingOut = soon;
    path.at(travelled, point);
    const nose = point.y > SURFACE;
    if (nose !== noseOut) [.36, .28, .2].forEach((size, i) => ripples.emit(point.x, point.z, { size, life: 1.5, delay: i * .2 }));
    noseOut = nose;
    // Swimming with its back out of the floor: a trail of little rings.
    if (point.y > -.05 && point.y < SURFACE && Math.abs(point.ty) < .3 && sinceWake > .34) {
      ripples.emit(point.x, point.z, { size: .17, life: 1.3, strength: .75 });
      sinceWake = 0;
    }
    path.at(travelled - AR_FISH_LENGTH, point);
    const tail = point.y > SURFACE;
    if (tail !== tailOut) [.42, .3].forEach((size, i) => ripples.emit(point.x, point.z, { size, life: 1.7, delay: i * .22 }));
    tailOut = tail;
    ripples.update(dt);
  }
  function show() {
    fish.pose({ at: (along, out) => path.at(travelled - along, out), swim, beat });
    path.at(travelled - AR_FISH_LENGTH * .42, middle);
    shadow.mesh.position.x = middle.x;
    shadow.mesh.position.z = middle.z;
    shadow.mesh.rotation.y = Math.atan2(middle.tx, middle.tz);
    shadow.setHeight(Math.abs(middle.y) / AR_LEAP_HEIGHT);
  }
  function update(dt) {
    // Short steps, so that no ripple is missed in a slow frame.
    const steps = Math.max(1, Math.ceil(dt / .02));
    for (let i = 0; i < steps; i++) step(dt / steps);
    show();
  }
  show();
  return { object, yaw: 0, update };
}
