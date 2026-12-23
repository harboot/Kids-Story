import { addGroup } from '../../core/geometry.js';
import { TAU, createInstances, lambert } from './props.js';

// The sky and the weather of Thor's story.

/**
 * Asgard's sky: a gradient dome (warm `horizon`, light `mid`, blue `top`), a sun, three rings
 * of puffy clouds that drift at their own pace, and a sea of clouds far below the cliffs.
 */
export function addAsgardSky(THREE, scene, { top, mid, horizon, sun, cloud = 0xffffff, shade = 0x8c8a92, sea = -6, radius = 95 }) {
  const geometry = new THREE.SphereGeometry(radius, 24, 20), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(horizon), middle = new THREE.Color(mid), high = new THREE.Color(top), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) {
    const h = Math.max(0, at.getY(i) / radius);
    if (h < .2) c.copy(low).lerp(middle, h / .2); else c.copy(middle).lerp(high, Math.min(1, (h - .2) / .55));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  if (sun) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(sun.size, 28), new THREE.MeshBasicMaterial({ color: sun.color, fog: false, depthWrite: false }));
    disc.name = 'Sun'; disc.renderOrder = -1;
    disc.position.set(...sun.direction).normalize().multiplyScalar(radius * .9); disc.lookAt(0, 0, 0); scene.add(disc);
  }
  const puff = new THREE.IcosahedronGeometry(1, 1), white = lambert(THREE, cloud, { emissive: shade, fog: false });
  // [clouds, distance, lowest, height range, size, drift (radians a second)]
  const rings = [[13, 80, 12, 8, .85, .006], [10, 72, 26, 10, 1.15, .01], [7, 60, 42, 10, 1.35, .014]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = [];
    for (let i = 0; i < count; i++) {
      const a = (i + .3 * Math.sin(i * 2.3 + ring)) / count * TAU + ring * .5, y = base + (i * 5 % 7) / 6 * range, s = size * (.8 + (i * 3 % 5) * .12);
      for (const [d, up, k] of [[-4.4, -.1, 1.5], [-2.3, .5, 2.2], [.2, 1.1, 2.9], [2.7, .5, 2.3], [4.7, -.1, 1.5]]) { const b = a + d * s / r; puffs.push([Math.sin(b) * r, y + up * s, Math.cos(b) * r, k * s]); }
    }
    const mesh = createInstances(THREE, group, 'Cloud puffs', puff, white, puffs.length);
    puffs.forEach(([x, y, z, s], i) => mesh.put(i, [x, y, z], [s, s * .66, s]));
    return { group, drift };
  });
  const below = addGroup(THREE, scene, 'Cloud sea'), count = 150, foam = createInstances(THREE, below, 'Cloud sea puffs', puff, lambert(THREE, cloud, { emissive: shade }), count);
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, r = 27 + 50 * Math.sqrt((i + .5) / count), s = 4.5 + (i * 7 % 10) * .45 + r * .04;
    foam.put(i, [Math.sin(a) * r, sea - 1.5 + (i * 3 % 5) * .35, Math.cos(a) * r], [s, s * .42, s]);
  }
  const turning = [...rings, { group: below, drift: .004 }];
  return {
    update(dt) { for (const { group, drift } of turning) group.rotation.y += dt * drift; },
    reset() { for (const { group } of turning) group.rotation.y = 0; },
  };
}

/**
 * Gentle thunder: a dark cloud gathers over (x, z), the light sinks a little and one bolt
 * swells down to a point and fades (it never flickers). A scene sets `cloud` and `bolt`
 * (0..1) and `aim(point)`; both ease, so a tap at any moment never makes the light jump.
 */
export function createThunder(THREE, scene, { hemisphere, sun }, { x = 0, y = 9.4, z = 0 } = {}) {
  const group = addGroup(THREE, scene, 'Thundercloud', x, y, z), puff = new THREE.IcosahedronGeometry(1, 1);
  const shapes = [[0, 0, 0, 1.7], [1.7, .1, .3, 1.35], [-1.7, .15, -.2, 1.4], [.8, .35, -1.2, 1.3], [-.8, .3, 1.2, 1.25], [3, .1, -.4, .95], [-3, .2, .4, .95], [.2, .9, .1, 1.4], [1.9, .2, 1.4, .9], [-1.9, .2, -1.5, .9]];
  const mesh = createInstances(THREE, group, 'Thundercloud puffs', puff, lambert(THREE, 0x76809c, { emissive: 0x1c2030 }), shapes.length);
  shapes.forEach(([px, py, pz, s], i) => mesh.put(i, [px, py, pz], [s, s * .62, s]));
  // The bolt: tapering pieces from the point (y = 0) up to the cloud (y = 1), and two branches.
  const light = new THREE.MeshBasicMaterial({ color: 0xfff6c4, fog: false }), bolt = addGroup(THREE, scene, 'Lightning bolt');
  const path = [[0, 0, 0], [.22, .14, .05], [-.12, .3, -.06], [.3, .47, .08], [-.08, .64, 0], [.26, .82, -.05], [.05, 1, 0]];
  const pieces = [];
  const piece = (a, b, thick) => pieces.push([a, b, thick]);
  for (let i = 1; i < path.length; i++) piece(path[i - 1], path[i], .035 + i * .014);
  piece(path[3], [.8, .36, .25], .035); piece([.8, .36, .25], [.95, .24, .2], .022); piece(path[4], [-.62, .52, -.2], .035);
  const strands = createInstances(THREE, bolt, 'Lightning pieces', new THREE.OctahedronGeometry(1, 0), light, pieces.length);
  const span = 5; // the height the pieces are shaped for; the group stretches them to the real one
  const p = new THREE.Vector3(), q = new THREE.Vector3(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), matrix = new THREE.Matrix4(), size = new THREE.Vector3();
  pieces.forEach(([a, b, thick], i) => {
    p.set(a[0], a[1] * span, a[2]); q.set(b[0], b[1] * span, b[2]);
    const length = p.distanceTo(q);
    turn.setFromUnitVectors(up, q.clone().sub(p).normalize());
    strands.mesh.setMatrixAt(i, matrix.compose(p.add(q).multiplyScalar(.5), turn, size.set(thick, length * .56, thick)));
  });
  const glow = new THREE.PointLight(0xbfe2ff, 0, 9, 1.6);
  glow.name = 'Lightning glow'; scene.add(glow);
  const day = { hemisphere: hemisphere.intensity, sun: sun.intensity };
  let cloud = 0, strike = 0, time = 0;
  const show = () => {
    group.visible = cloud > .02; group.scale.setScalar(Math.max(.02, cloud));
    group.position.y = y + .12 * Math.sin(time * .9);
    bolt.visible = strike > .02; bolt.scale.set(Math.max(.02, strike), Math.max(.1, (group.position.y - .4 - bolt.position.y) / span), Math.max(.02, strike));
    hemisphere.intensity = day.hemisphere * (1 - .3 * cloud + .22 * strike); sun.intensity = day.sun * (1 - .45 * cloud);
    glow.intensity = 26 * strike;
  };
  const thunder = {
    cloud: 0, bolt: 0,
    get strike() { return strike; },
    aim(point) { bolt.position.copy(point); glow.position.copy(point); },
    update(dt) {
      if (!(dt > 0)) return;
      time += dt;
      cloud += Math.max(-1.1 * dt, Math.min(1.6 * dt, thunder.cloud - cloud));
      strike += Math.max(-2.2 * dt, Math.min(4.5 * dt, thunder.bolt - strike));
      show();
    },
    reset() { cloud = strike = time = 0; thunder.cloud = thunder.bolt = 0; show(); },
  };
  show();
  return thunder;
}
