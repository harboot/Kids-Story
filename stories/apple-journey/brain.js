import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The brain, as a city at night: a soft folded ground, a starry dome, and nerve paths that run
// from the middle to the neighbours, with little lights running along them.
export const DOME = 15.5;

export function createBrain(THREE, scene, kit, ends) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Brain'), color = new THREE.Color();
  const dome = new THREE.SphereGeometry(DOME, 48, 18, 0, TAU, 0, Math.PI * .56).toNonIndexed(), at = dome.attributes.position, colors = [];
  const low = new THREE.Color(0x5a3a8a), high = new THREE.Color(0x1c1648);
  for (let i = 0; i < at.count; i += 3) { color.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / DOME + .15 * chance(i)))); for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }), 0, 0, 0, 1, 1, 1, object).name = 'Night dome';
  mesh(new THREE.CircleGeometry(DOME, 56).rotateX(-Math.PI / 2), matte(0x8a5aa8), 0, -.03, 0, 1, 1, 1, object).name = 'Brain floor';
  // The folds of the brain: low winding ridges round the edge.
  const folds = createInstances(THREE, object, 'Folds', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), 340);
  for (let i = 0; i < 340; i++) {
    const a = i * 2.39996, r = 2.2 + 12.4 * Math.sqrt(chance(i + 7)), edge = r > 10 ? 1 : .25;
    folds.put(i, [Math.sin(a) * r, 0, Math.cos(a) * r], [.3 + .5 * chance(i) * edge + .15, .06 + .55 * edge * chance(i + 2), .5 + .7 * chance(i + 4) * edge], [0, a * 3, 0]);
    folds.color(i, [0xc878b8, 0xb06ab0, 0xd890c0][i % 3]);
  }
  const stars = createInstances(THREE, object, 'Sparks above', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 90);
  for (let i = 0; i < 90; i++) stars.color(i, [0xfff6b0, 0x9ae8ff, 0xff9ad8][i % 3]);

  // Nerve paths on the floor, from the middle to each neighbour, with a light on each.
  const paths = ends.map(([x, z], i) => { const bend = (i % 2 ? 1 : -1) * .18; return new THREE.CatmullRomCurve3([[x * .14, .06, z * .14], [x * .45 - z * bend, .1, z * .45 + x * bend], [x * .72 + z * bend * .5, .1, z * .72 - x * bend * .5], [x * .94, .08, z * .94]].map(p => new THREE.Vector3(...p))); });
  for (const path of paths) mesh(new THREE.TubeGeometry(path, 30, .11, 6), new THREE.MeshLambertMaterial({ color: 0xf0a0e0, emissive: 0x602858 }), 0, 0, 0, 1, 1, 1, object);
  const lights = createInstances(THREE, object, 'Nerve lights', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), paths.length * 5);
  for (let i = 0; i < paths.length * 5; i++) lights.color(i, i % 5 ? 0xfff2a0 : 0xffffff);

  // Everything else that goes on in there: nerve cells all round and overhead, fibres that tie
  // them together with sparks running along, and bits of thoughts floating about.
  const CELLS = 60, tint = [0xff9ad8, 0x9ae8ff, 0xfff09a, 0xb89aff, 0x8af0b8, 0xffb07a];
  const home = Array.from({ length: CELLS }, (_, i) => {
    const high = i % 5 > 2, a = i * 2.39996, e = high ? .72 + .6 * chance(i + 21) : .03 + .55 * chance(i + 22), r = 12.2 + 2.2 * chance(i + 23);
    return new THREE.Vector3(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r);
  });
  const somas = createInstances(THREE, object, 'Far nerve cells', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), CELLS);
  const twigs = createInstances(THREE, object, 'Far nerve twigs', new THREE.ConeGeometry(.3, 2, 4).translate(0, 1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), CELLS * 5);
  home.forEach((p, i) => {
    somas.color(i, tint[i % tint.length]);
    for (let k = 0; k < 5; k++) { twigs.color(i * 5 + k, tint[i % tint.length]); twigs.put(i * 5 + k, [p.x, p.y, p.z], [.5, .35 + .35 * chance(i * 5 + k), .5], [chance(i + k * 9) * TAU, 0, k * 1.26 + chance(i)]); }
  });
  const fibres = [];
  home.forEach((p, i) => {
    const near = home.map((q, j) => [p.distanceTo(q), j]).filter(([, j]) => j > i).sort((a, b) => a[0] - b[0]).slice(0, 2);
    for (const [, j] of near) if (p.distanceTo(home[j]) < 9) {
      const middle = p.clone().add(home[j]).multiplyScalar(.5).setLength(13.6 + 1.2 * chance(i + j));
      fibres.push(new THREE.QuadraticBezierCurve3(p, middle, home[j]));
    }
  });
  const thread = new THREE.MeshBasicMaterial({ color: 0x9a70d0 });
  for (const fibre of fibres) mesh(new THREE.TubeGeometry(fibre, 10, .06, 4), thread, 0, 0, 0, 1, 1, 1, object);
  const signals = createInstances(THREE, object, 'Fibre sparks', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff8c0 }), fibres.length);
  const kinds = [new THREE.TorusGeometry(.7, .26, 6, 9), new THREE.OctahedronGeometry(.85, 0), new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.TorusKnotGeometry(.55, .17, 40, 5), new THREE.ConeGeometry(.7, 1.3, 5)];
  const thoughts = kinds.map((shape, k) => { const bits = createInstances(THREE, object, `Thoughts ${k}`, shape, lambert(THREE, 0xffffff), 9); for (let i = 0; i < 9; i++) bits.color(i, tint[(i + k) % tint.length]); return bits; });
  const spot = new THREE.Vector3();
  let time = 0, run = 0;
  const brain = {
    /** How busy it is, 0 quiet to 1 flashing everywhere. */ busy: 0,
    update(dt) {
      time += dt; run += dt * (.22 + .55 * brain.busy);
      paths.forEach((path, i) => { for (let k = 0; k < 5; k++) { const u = (run + k / 5 + chance(i)) % 1; path.getPointAt(u, spot); lights.put(i * 5 + k, [spot.x, spot.y + .1, spot.z], Math.max(.0001, (.11 + .11 * brain.busy) * Math.sin(Math.PI * u))); } });
      for (let i = 0; i < 90; i++) { const a = i * 2.39996, e = .12 + 1.3 * chance(i + 13), r = DOME - .6; stars.put(i, [Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r], .07 + (.09 + .12 * brain.busy) * Math.sin(time * (1.2 + 2 * chance(i)) + i) ** 2); }
    },
    reset() { time = run = 0; brain.busy = 0; },
  };
  const still = brain.update;
  brain.update = dt => {
    still(dt);
    home.forEach((p, i) => somas.put(i, [p.x, p.y, p.z], .34 + (.08 + .18 * brain.busy) * Math.sin(time * (1.4 + chance(i)) + i) ** 2));
    fibres.forEach((fibre, i) => { const u = (run * 1.7 + chance(i + 5)) % 1; fibre.getPoint(u, spot); signals.put(i, [spot.x, spot.y, spot.z], Math.max(.0001, (.14 + .14 * brain.busy) * Math.sin(Math.PI * u))); });
    thoughts.forEach((bits, k) => { for (let i = 0; i < 9; i++) {
      const n = k * 9 + i, a = n * 2.39996 + time * (n % 2 ? .05 : -.04), r = 10.6 + 1.4 * chance(n + 3), y = 5.6 + 4.4 * chance(n + 8) + .3 * Math.sin(time + n);
      bits.put(i, [Math.sin(a) * r, y, Math.cos(a) * r], .3 + .25 * chance(n), [time * .5 + n, time * .7 + n, 0]);
    } });
  };
  brain.update(0);
  return brain;
}

/** The light bulb of a bright idea, above Pipo: `show(amount, time, y)`. */
export function createIdea(THREE, scene) {
  const object = addGroup(THREE, scene, 'Bright idea');
  const glass = new THREE.Mesh(new THREE.SphereGeometry(.55, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff09a })), base = new THREE.Mesh(new THREE.CylinderGeometry(.24, .2, .34, 12), new THREE.MeshLambertMaterial({ color: 0xb8c0d0 }));
  base.position.y = -.62; object.add(glass, base);
  const rays = addGroup(THREE, object, 'Idea rays');
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, ray = new THREE.Mesh(new THREE.BoxGeometry(.08, .34, .08), new THREE.MeshBasicMaterial({ color: 0xfff6c0 })); ray.position.set(Math.sin(a) * .95, Math.cos(a) * .95, 0); ray.rotation.z = -a; rays.add(ray); }
  return {
    hide() { object.visible = false; },
    show(amount, time, y) { object.visible = amount > .02; object.position.set(0, y, 0); object.scale.setScalar(Math.max(.01, amount)); rays.rotation.z = time * 1.2; },
  };
}
