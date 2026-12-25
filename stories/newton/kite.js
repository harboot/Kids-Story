import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createInstances, createReaction, lambert } from './props.js';

// Isaac's paper kite with a lantern hung below it, the string back to his hand, and the
// streak of light behind it that makes people think of a comet.
const TRAIL = 40;

export function createKite(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, matte } = kit, object = addGroup(THREE, scene, 'Kite'), sheet = addGroup(THREE, object, 'Kite sheet', 0, 0, 0);
  const paper = tint => lambert(THREE, tint, { emissive: 0x3a2a18, side: THREE.DoubleSide }), dark = matte(0x5e3c28);
  const quarter = (points, tint) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3)); geometry.computeVertexNormals();
    mesh(geometry, paper(tint), 0, 0, 0, 1, 1, 1, sheet);
  };
  const top = [0, .85, 0], left = [-.65, .2, 0], right = [.65, .2, 0], bottom = [0, -.85, 0], mid = [0, .2, .04];
  quarter([top, left, mid], 0xd8604a); quarter([top, mid, right], 0xf2c14e); quarter([mid, left, bottom], 0xf2c14e); quarter([mid, bottom, right], 0xd8604a);
  mesh(box, dark, 0, 0, .05, .04, 1.7, .03, sheet); mesh(box, dark, 0, .2, .05, 1.3, .04, .03, sheet);
  const bows = Array.from({ length: 6 }, (_, i) => { const bow = addGroup(THREE, object, 'Kite bow'); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.09, .17, 4).rotateZ(s * Math.PI / 2), paper(i % 2 ? 0x5a8ab8 : 0xd8604a), s * .085, 0, 0, 1, 1, .4, bow); return bow; });
  const lamp = addGroup(THREE, object, 'Lantern', .55, -.95, .1);
  mesh(box, dark, 0, .42, 0, .015, .55, .015, lamp); for (const x of [-.17, .17]) for (const z of [-.17, .17]) mesh(box, dark, x, -.06, z, .03, .42, .03, lamp);
  mesh(box, dark, 0, -.28, 0, .42, .05, .42, lamp); mesh(new THREE.ConeGeometry(.31, .2, 4).rotateY(Math.PI / 4), dark, 0, .25, 0, 1, 1, 1, lamp);
  const flame = new THREE.MeshBasicMaterial({ color: 0xffd45a, fog: false }), glass = mesh(box, flame, 0, -.06, 0, .27, .38, .27, lamp); glass.name = 'Lantern glass';
  const light = new THREE.PointLight(0xffc060, 0, 9, 1.6); light.name = 'Lantern light'; lamp.add(light);
  const hit = createHitBox(THREE, object, { y: 0, radius: 1.15, name: 'Kite hit area' });
  const string = mesh(new THREE.CylinderGeometry(.012, .012, 1, 4), matte(0xf0e4c8), 0, 0, 0); string.name = 'Kite string';
  const trail = createInstances(THREE, scene, 'Comet trail', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffe28a, fog: false }), TRAIL);
  const react = createReaction(() => sound('kite'));
  const up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(), lantern = new THREE.Vector3(), dim = new THREE.Color(0x6a5a44), bright = new THREE.Color(0xffd45a);
  const past = Array.from({ length: TRAIL }, () => [0, -5, 0]);
  let time = 0, clock = 0;
  return {
    object, lamp, target: { id: 'kite', object, hit, onTap: react.onTap },
    /** `at` where it flies, `lit` 0..1 the lantern, `comet` 0..1 the streak, `hand` the end of the string, `lean` its roll. */
    update(dt, { at, lit, comet, hand, lean = 0, flying = 1 }) {
      const tapped = react.step(dt); time += dt; clock += dt;
      object.position.set(at[0] + flying * (.14 * Math.sin(time * 1.1) + .35 * tapped * Math.sin(time * 4)), at[1] + flying * (.1 * Math.sin(time * 1.7)), at[2]);
      sheet.rotation.set(-1.35 * (1 - flying), 0, lean + flying * .09 * Math.sin(time * 1.3));
      bows.forEach((bow, i) => { const sway = flying * .12 * Math.sin(time * 3 - i * .8) * (i + 1) * .5; bow.position.set(sway - .03 * i * flying, -.85 - (i + 1) * .21 * flying, (i + 1) * .21 * (1 - flying)); bow.rotation.z = sway; });
      lamp.position.set(.55, -.95 * flying - .1, .1 + .35 * (1 - flying)); lamp.rotation.z = flying * .1 * Math.sin(time * 2.1);
      flame.color.copy(dim).lerp(bright, lit); light.intensity = 14 * lit;
      // The string from his hand to the middle of the kite.
      way.copy(object.position).sub(hand); const length = way.length();
      string.visible = length > .1; string.position.copy(hand).addScaledVector(way, .5); string.scale.y = Math.max(.01, length); string.quaternion.setFromUnitVectors(up, way.normalize());
      // The comet streak remembers where the lantern has been.
      lantern.copy(object.position).add(lamp.position);
      while (clock > .03) { clock -= .03; past.pop(); past.unshift([lantern.x - .03, lantern.y, lantern.z]); }
      for (let i = 0; i < TRAIL; i++) { const [x, y, z] = past[i], k = 1 - i / TRAIL, size = comet * k * .13; trail.put(i, [x - i * .045 * comet, y + i * .012 * comet + .04 * Math.sin(i * 1.7 + time * 6), z - .15], size + .0001, [i, time * 2 + i, 0]); }
    },
    reset() { react.reset(); time = clock = 0; for (const spot of past) spot.splice(0, 3, 0, -5, 0); },
  };
}
