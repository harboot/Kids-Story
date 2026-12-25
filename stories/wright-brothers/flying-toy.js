import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, approach, createReaction } from './props.js';

/** One flight, in seconds: up to the ceiling, bobbing against it, and down again. */
export const FLIGHT = Object.freeze({ rise: 1.9, fall: 4, end: 6 });
export const TOY_HEIGHT = .86;

/** Where the toy is `n` seconds into a flight from `from` over `top` to `to` ([x, y, z]). */
export function flightAt(n, from, top, to) {
  const { rise, fall, end } = FLIGHT, up = smooth(n / rise), down = smooth((n - fall) / (end - fall));
  const mix = i => (from[i] + (top[i] - from[i]) * up) * (1 - down) + to[i] * down;
  const bob = n > rise && n < fall ? .22 * Math.sin(Math.PI * (n - rise) / (fall - rise) * 3) ** 2 : 0; // it knocks on the ceiling
  const swirl = .45 * Math.sin(Math.PI * down) + .16 * Math.sin(Math.PI * up), turn = n * 2.2;
  return [mix(0) + swirl * Math.sin(turn), mix(1) - bob, mix(2) + swirl * .6 * Math.cos(turn)];
}

/** Two paper blades with a twist, as one mesh that may spin fast. */
function rotorGeometry(THREE, radius, width, pitch) {
  const points = [];
  for (const s of [-1, 1]) {
    const at = (r, w) => [s * r, w * pitch, s * w], inner = .05;
    const [a, b, c, d, e] = [at(inner, -width * .3), at(inner, width * .3), at(radius * .55, width), at(radius, width * .45), at(radius * .8, -width * .75)];
    points.push(...a, ...b, ...c, ...a, ...c, ...e, ...c, ...d, ...e);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.computeVertexNormals();
  return geometry;
}

/**
 * The toy the brothers called the "bat": a helicopter of cork, bamboo and paper after
 * Alphonse Pénaud, driven by a twisted rubber band. Its foot is at the origin. A scene calls
 * `place([x, y, z])` and sets `spin` and `shown` (0..1); a tap that is not a flight makes it
 * whirl and hop where it stands.
 */
export function createFlyingToy(THREE, scene, kit, { at, sound = () => {} }) {
  const { mesh, box, matte } = kit, object = addGroup(THREE, scene, 'Flying toy', ...at), body = addGroup(THREE, object, 'Toy body');
  const bamboo = matte(0xe0b468), cork = matte(0xb98252), rubber = matte(0xc4523c), H = TOY_HEIGHT;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), paper = color => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, flatShading: true });
  for (const s of [-1, 1]) mesh(drum(.014, .014, H * .74), bamboo, s * .055, H * .46, 0, 1, 1, 1, body);
  mesh(drum(.085, .07, .09), cork, 0, H * .86, 0, 1, 1, 1, body); mesh(drum(.07, .095, .09), cork, 0, .06, 0, 1, 1, 1, body);
  for (let i = 0; i < 7; i++) mesh(box, rubber, 0, H * (.17 + i * .1), 0, .05, .075, .02, body).rotation.set(0, i * .9, .35);
  const spinner = (name, y, tint, radius, width, pitch) => { const rotor = mesh(rotorGeometry(THREE, radius, width, pitch), paper(tint), 0, y, 0, 1, 1, 1, body); rotor.name = name; return rotor; };
  const upper = spinner('Toy upper rotor', H * .96, 0xf6d878, .5, .13, .45), lower = spinner('Toy lower rotor', H * .16, 0xd8604a, .4, .11, -.45);
  // A pale disc where the paper goes too fast to see.
  const haze = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false });
  const blur = mesh(new THREE.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), haze, 0, H * .97, 0, 1, 1, 1, body); blur.name = 'Toy blur'; blur.raycast = () => {};
  const hit = createHitBox(THREE, object, { y: H * .55, radius: .6, name: 'Flying toy hit area' }), react = createReaction(() => sound('whirr'));
  let time = 0, spin = 0, turn = 0;
  const toy = {
    id: 'toy', object, hit, spin: 0, shown: 1, onTap: react.onTap,
    get turning() { return spin; },
    place([x, y, z]) { object.position.set(x, y, z); },
    update(dt) {
      const step = dt > 0 ? dt : 0, tapped = react.step(step);
      time += step; spin = approach(spin, Math.max(toy.spin, tapped), 2.6 * step); turn = (turn + step * 17 * spin) % TAU;
      upper.rotation.y = turn; lower.rotation.y = -turn;
      blur.visible = spin > .3; blur.scale.setScalar(Math.max(.01, spin));
      body.position.y = .3 * tapped * (.7 + .3 * Math.sin(time * 5)); body.rotation.z = .1 * spin * Math.sin(time * 3.1); body.rotation.x = .08 * spin * Math.sin(time * 2.3);
      object.visible = toy.shown > .01; object.scale.setScalar(Math.max(.01, toy.shown));
    },
    reset() { react.reset(); time = spin = turn = 0; toy.spin = 0; toy.shown = 1; toy.place(at); toy.update(0); },
  };
  toy.update(0);
  return toy;
}
