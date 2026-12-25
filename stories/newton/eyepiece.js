import { TAU, createInstances } from './props.js';
import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';

/**
 * The view through the telescope: a round window of night sky with one big planet, black all
 * around it. It is drawn just in front of the camera, so it looks the same from anywhere.
 * `show(id, open, zoom)` shows 'jupiter', 'venus' or 'saturn': `open` 0..1 closes the black
 * round in from beyond the screen and fades it in, `zoom` 0..1 brings the planet closer.
 * `show(null)` takes it away.
 */
export function createEyepiece(THREE, scene) {
  const faded = [];
  const basic = (color, extra = {}) => { const material = new THREE.MeshBasicMaterial({ color, fog: false, side: THREE.DoubleSide, transparent: true, ...extra }); faded.push(material); return material; };
  const root = addGroup(THREE, scene, 'Eyepiece view');
  const add = (parent, geometry, material, x = 0, y = 0, z = 0, order = 3) => { const part = new THREE.Mesh(geometry, material); part.renderOrder = order; part.position.set(x, y, z); part.frustumCulled = false; part.raycast = () => {}; parent.add(part); return part; };
  // Drawn in this order, all after the world: the sky disc, the stars, the planet, then the rim.
  add(root, new THREE.RingGeometry(1, 40, 64), basic(0x05060c), 0, 0, 0, 6);
  add(root, new THREE.RingGeometry(.97, 1.05, 64), basic(0xc89a34), 0, 0, .002, 7);
  add(root, new THREE.RingGeometry(.93, .97, 64), basic(0x6a4a18), 0, 0, .002, 7);
  add(root, new THREE.CircleGeometry(.95, 64), basic(0x101a44), 0, 0, -.004, 1);
  const stars = createInstances(THREE, root, 'Eyepiece stars', new THREE.OctahedronGeometry(1, 0), basic(0xfff6cc), 40);
  for (let i = 0; i < 40; i++) { const a = hash2(i, 21) * TAU, r = .9 * Math.sqrt(hash2(i, 22)); stars.put(i, [Math.cos(a) * r, Math.sin(a) * r, 0], .006 + .012 * hash2(i, 23)); }
  stars.mesh.raycast = () => {}; stars.mesh.renderOrder = 2;

  const flat = .25; // the planets are pressed flat, so they stay well clear of the lens
  const ball = (parent, radius, color, x = 0, y = 0, z = .03) => { const part = add(parent, new THREE.IcosahedronGeometry(1, 3), basic(color), x, y, z); part.scale.set(radius, radius, radius * flat); return part; };
  const stripe = (parent, radius, y, height, color) => { const half = Math.sqrt(Math.max(0, radius * radius - y * y)); add(parent, new THREE.PlaneGeometry(half * 1.9, height), basic(color), 0, y, .03 + radius * flat + .002); };
  const jupiter = addGroup(THREE, root, 'Eyepiece Jupiter');
  ball(jupiter, .4, 0xf0d0a0);
  for (const [y, h, tint] of [[.2, .05, 0xc07848], [.07, .08, 0xd89860], [-.1, .07, 0xb86c40], [-.24, .045, 0xd8a070]]) stripe(jupiter, .4, y, h, tint);
  const spot = add(jupiter, new THREE.CircleGeometry(.07, 20), basic(0xc85a3a), .14, -.1, .136); spot.scale.y = .65;
  const moons = [0xfff0c0, 0xe8f0ff, 0xffe0d0, 0xe0d8c0].map((tint, i) => ball(jupiter, .035, tint, 0, 0, .05));
  const venus = addGroup(THREE, root, 'Eyepiece Venus'), shape = new THREE.Shape();
  shape.absarc(0, 0, .46, -Math.PI / 2, Math.PI / 2, false); shape.absellipse(0, 0, .2, .46, Math.PI / 2, -Math.PI / 2, true);
  add(venus, new THREE.CircleGeometry(.45, 40), basic(0x1c2656), 0, 0, .01); add(venus, new THREE.ShapeGeometry(shape, 32), basic(0xfff2c8), 0, 0, .014);
  const saturn = addGroup(THREE, root, 'Eyepiece Saturn');
  ball(saturn, .3, 0xecd090); stripe(saturn, .3, .08, .045, 0xc8a060); stripe(saturn, .3, -.09, .035, 0xd8b070);
  const ring = addGroup(THREE, saturn, 'Eyepiece ring', 0, 0, .04); ring.rotation.set(-1.25, 0, .25);
  add(ring, new THREE.RingGeometry(.4, .5, 64), basic(0xf4dcae)); add(ring, new THREE.RingGeometry(.52, .6, 64), basic(0xc8a878));
  const planets = { jupiter, venus, saturn };

  let open = 0, near = 0, time = 0, shown = null;
  const centre = new THREE.Vector3(), right = new THREE.Vector3(), top = new THREE.Vector3(), depth = .4;
  const at = (camera, x, y, into) => { into.set(x, y, .5).applyMatrix4(camera.projectionMatrixInverse); return into.multiplyScalar(depth / -into.z); };
  const before = scene.onBeforeRender;
  scene.onBeforeRender = function (renderer, s, camera, ...rest) {
    if (root.visible && camera?.isCamera) {
      at(camera, 0, .08, centre);
      const radius = .9 * Math.min(at(camera, 1, .08, right).x - centre.x, at(camera, 0, 1.08, top).y - centre.y);
      root.position.copy(centre).applyMatrix4(camera.matrixWorld);
      camera.getWorldQuaternion(root.quaternion);
      // Still opening, the round is wider than the screen; the planet keeps its own size.
      const wide = 1 + 2.6 * (1 - open);
      root.scale.setScalar(radius * wide);
      for (const group of Object.values(planets)) group.scale.setScalar((.3 + .7 * near) / wide);
      root.updateMatrixWorld(true);
    }
    return before?.call(this, renderer, s, camera, ...rest);
  };
  function place() {
    moons.forEach((moon, i) => moon.position.set((i % 2 ? -1 : 1) * (.5 + i * .09) * Math.cos(time * (.5 - i * .08)), .012 * (i - 1.5), .05));
    ring.rotation.z = .25 + .04 * Math.sin(time);
  }
  function show(id, amount = 1, zoom = 1) {
    shown = id; open = id ? amount : 0; near = id ? zoom : 0; root.visible = Boolean(id) && open > .001;
    for (const [name, group] of Object.entries(planets)) group.visible = name === id;
    for (const material of faded) material.opacity = Math.min(1, open * 1.15);
  }
  show(null); place();
  return {
    object: root, show,
    update(dt) { if (!shown) return; time += dt; place(); },
    reset() { time = 0; show(null); place(); },
  };
}
