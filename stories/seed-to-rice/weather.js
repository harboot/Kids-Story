import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { chance, createInstances } from './props.js';

/**
 * A short, friendly shower over (0, 0): `cloud` 0..1 brings a plump grey cloud, `rain` 0..1
 * the drops, which ring the water through `ripples`, and `bow` 0..1 a rainbow behind the field.
 */
export function createShower(THREE, scene, { ripples, floor }) {
  const cloud = addGroup(THREE, scene, 'Rain cloud'), puffs = [[-2.4, 0, 1], [-1.2, .35, 1.3], [.1, .6, 1.55], [1.4, .3, 1.35], [2.6, 0, 1], [.6, -.1, 1.2], [-.7, -.15, 1.2]], many = 170, reach = 6;
  const fluff = createInstances(THREE, cloud, 'Rain puffs', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xc4d0e0, emissive: 0x56606e, flatShading: true, fog: false }), puffs.length); puffs.forEach(([x, y, s], i) => fluff.put(i, [x, y, (i % 3 - 1) * .5], [s, s * .72, s]));
  const drops = createInstances(THREE, scene, 'Rain drops', new THREE.BoxGeometry(.022, .3, .022), new THREE.MeshBasicMaterial({ color: 0xc8ecff }), many);
  const bands = [0xf0605a, 0xffa040, 0xffe05a, 0x6cd07a, 0x5ab4f0, 0x9a7ae0].map((color, i) => { const band = new THREE.Mesh(new THREE.TorusGeometry(17 - i * .62, .31, 6, 48, Math.PI), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, fog: false, depthWrite: false })); band.name = 'Rainbow band'; band.position.set(0, -1, -30); scene.add(band); return band; });
  let time = 0, ring = 0, count = 0;
  const shower = {
    cloud: 0, rain: 0, bow: 0,
    update(dt) {
      time += dt; const c = smooth(shower.cloud);
      cloud.visible = c > .002; cloud.scale.setScalar(Math.max(.001, c)); cloud.position.set(-3.5 * (1 - c) + .15 * Math.sin(time), 5.6, -.6);
      drops.mesh.visible = shower.rain > .002;
      if (drops.mesh.visible) for (let i = 0; i < many; i++) { const a = i * 2.39996, r = reach * Math.sqrt((i + .5) / many), u = (time * 1.25 + chance(i)) % 1; drops.put(i, [Math.sin(a) * r, floor + (5.2 - floor) * (1 - u), Math.cos(a) * r - .6], chance(i + 300) < shower.rain ? 1 : .0001); }
      ring += dt * shower.rain; if (ring > .07) { ring = 0; count++; ripples.emit((chance(count) - .5) * 8.6 + 1.8, (chance(count + 500) - .5) * 8.6 - 1, .28); }
      for (const band of bands) { band.visible = shower.bow > .002; band.material.opacity = .72 * smooth(shower.bow); }
    },
    reset() { time = ring = count = shower.cloud = shower.rain = shower.bow = 0; shower.update(0); },
  };
  shower.reset();
  return shower;
}
