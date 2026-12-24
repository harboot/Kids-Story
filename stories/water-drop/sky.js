import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, createInstances, createReaction, lerp } from './props.js';

const RADIUS = 95;

/**
 * The sky: a gradient dome without fog (`horizon`, `mid`, `top`) and three rings of puffy
 * clouds that drift at their own pace. `tint(color)` washes the whole sky with a colour
 * (white leaves it as painted): dawn is the same sky seen through pink.
 */
export function createSky(THREE, scene, { top, mid, horizon }) {
  const geometry = new THREE.SphereGeometry(RADIUS, 24, 20), at = geometry.attributes.position, colors = [], c = new THREE.Color();
  const low = new THREE.Color(horizon), middle = new THREE.Color(mid), high = new THREE.Color(top);
  for (let i = 0; i < at.count; i++) {
    const h = Math.max(0, at.getY(i) / RADIUS);
    if (h < .2) c.copy(low).lerp(middle, h / .2); else c.copy(middle).lerp(high, Math.min(1, (h - .2) / .55));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Sky dome'; dome.renderOrder = -2; scene.add(dome);
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x868e98, flatShading: true, fog: false }), puff = new THREE.IcosahedronGeometry(1, 1);
  // [clouds, distance, lowest, height range, size, drift (radians a second)]
  const rings = [[13, 82, 15, 7, .8, .006], [11, 74, 27, 11, 1.15, .010], [8, 60, 42, 12, 1.4, .015]].map(([count, r, base, range, size, drift], ring) => {
    const group = addGroup(THREE, scene, 'Clouds'), puffs = [];
    for (let i = 0; i < count; i++) {
      const a = (i + .35 * Math.sin(i * 2.7 + ring)) / count * TAU + ring * .4, y = base + (i * 5 % 7) / 6 * range, s = size * (.8 + (i * 3 % 5) * .12);
      for (const [d, up, big] of [[-4.6, -.1, 1.5], [-2.5, .5, 2.3], [.2, 1.1, 3], [2.8, .5, 2.4], [4.9, -.1, 1.6], [1.4, -.2, 2.2]].slice(0, i % 3 ? 6 : 5)) { const b = a + d * s / r; puffs.push([[Math.sin(b) * r, y + up * s, Math.cos(b) * r], [big * s, big * s * .66, big * s]]); }
    }
    const cloud = createInstances(THREE, group, 'Cloud puffs', puff, white, puffs.length);
    puffs.forEach(([place, scale], i) => cloud.put(i, place, scale));
    return { group, drift };
  });
  return {
    tint(color) { dome.material.color.copy(color); white.color.copy(color); },
    update(dt) { for (const { group, drift } of rings) group.rotation.y += dt * drift; },
    reset() { for (const { group } of rings) group.rotation.y = 0; },
  };
}

/**
 * The Sun, with a friendly face, far away in direction [x, z] and always facing the middle.
 * State: `height` of its middle above the sea, `beam` (0..1) the shaft of light that
 * reaches `lit`, the point [x, y, z] it warms.
 */
export function createSun(THREE, scene, { at: [x, z], height, sound = () => {} }) {
  const object = addGroup(THREE, scene, 'Sun', x, height, z), face = addGroup(THREE, object, 'Sun face'), R = 5;
  const flat = color => new THREE.MeshBasicMaterial({ color, fog: false }), add = (geometry, material, px, py, pz, parent = face, name = 'Sun part') => { const mesh = new THREE.Mesh(geometry, material); mesh.position.set(px, py, pz); mesh.name = name; parent.add(mesh); return mesh; };
  const gold = flat(0xffd23f), brown = flat(0x8a4a1c), rays = addGroup(THREE, object, 'Sun rays', 0, 0, -.4);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, long = i % 2 ? 1.5 : 2.3, ray = add(new THREE.CircleGeometry(1, 3), flat(i % 2 ? 0xffb52e : 0xffc93c), Math.sin(a) * (R + .55 + long / 2), Math.cos(a) * (R + .55 + long / 2), 0, rays, 'Sun ray'); ray.rotation.z = Math.PI / 2 - a; ray.scale.set(long * .75, .75, 1); }
  add(new THREE.CircleGeometry(R, 40), gold, 0, 0, 0); add(new THREE.CircleGeometry(R * .84, 40), flat(0xffe06a), 0, 0, .1);
  const eyes = [-1, 1].map(s => { const eye = addGroup(THREE, face, 'Sun eye', s * 1.5, .8, .3); add(new THREE.CircleGeometry(.55, 20), brown, 0, 0, 0, eye).scale.y = 1.3; add(new THREE.CircleGeometry(.18, 12), flat(0xffffff), -.15, .28, .1, eye); return eye; });
  for (const s of [-1, 1]) add(new THREE.CircleGeometry(.75, 20), flat(0xff9a5c), s * 2.7, -.7, .2).scale.y = .7;
  const smile = addGroup(THREE, face, 'Sun smile', 0, -.7, .3); add(new THREE.CircleGeometry(1.25, 24, Math.PI, Math.PI), brown, 0, 0, 0, smile); add(new THREE.CircleGeometry(.62, 18, Math.PI, Math.PI), flat(0xff7a5c), 0, -.55, .1, smile);
  const light = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, .75, 1, 20, 1, true).translate(0, .5, 0), light); shaft.name = 'Sunbeam'; scene.add(shaft);
  const react = createReaction(() => sound('warm')), from = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3(); let time = 0;
  const sun = {
    id: 'sun', object, hit: createHitBox(THREE, object, { radius: R + 1.6, name: 'Sun hit area' }), onTap: react.onTap, height, beam: 0, lit: [0, 1, 0],
    update(dt) {
      const k = react.step(dt); time += dt;
      object.position.y = sun.height; object.lookAt(0, 1, 0); object.scale.setScalar(1 + .015 * Math.sin(time * 1.2) + .1 * k);
      rays.rotation.z = -time * .09; rays.scale.setScalar(1 + .03 * Math.sin(time * 1.8) + .16 * k); face.rotation.z = .05 * Math.sin(time * .7) + .1 * k * Math.sin(time * 4);
      smile.scale.set(1 + .15 * k, .75 + .35 * k, 1); eyes[1].scale.y = lerp(1, .12, k); eyes[0].scale.y = time % 5.2 > 5.05 ? .1 : 1; // it winks
      const beam = Math.max(sun.beam, k * .7); shaft.visible = beam > .01; light.opacity = .3 * beam;
      from.set(...sun.lit); way.copy(object.position).sub(from); shaft.position.copy(from); shaft.scale.set(1, way.length(), 1); shaft.quaternion.setFromUnitVectors(up, way.normalize());
    },
    reset() { react.reset(); time = 0; sun.height = height; sun.beam = 0; },
  };
  return sun;
}

/** A rainbow that grows from [x, y, z] and lands `2 * radius` to the right; `grow` 0..1, `fade` 0..1. */
export function createRainbow(THREE, scene, { from: [x, y, z], radius = 3, fog = true }) {
  const tints = [0xff5a5a, 0xff9f3f, 0xffe04a, 0x5cd86a, 0x4aa8ff, 0x9a6cff], steps = 34, bricks = createInstances(THREE, scene, 'Rainbow', new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, fog }), tints.length * steps);
  tints.forEach((tint, band) => { for (let i = 0; i < steps; i++) bricks.color(band * steps + i, tint); });
  return {
    hide() { bricks.mesh.visible = false; },
    show(grow, fade = 0) {
      bricks.mesh.visible = grow > 0 && fade < 1;
      for (let band = 0; band < tints.length; band++) for (let i = 0; i < steps; i++) {
        const u = (i + .5) / steps, a = Math.PI * u, r = radius + (tints.length - 1 - band) * .17 * Math.min(1, u * 5), on = Math.max(0, Math.min(1, grow * (steps + 3) - i)) * Math.max(0, Math.min(1, (1 - fade) * (steps + 3) - (steps - i)));
        bricks.put(band * steps + i, [x + radius - Math.cos(a) * r, y + Math.sin(a) * r, z], [Math.max(.0001, Math.PI * r / steps * 1.04 * on), .17 * Math.min(1, .3 + u * 5) * on + .0001, .12], [0, 0, Math.PI / 2 - a]);
      }
    },
  };
}
