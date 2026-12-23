import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Small helpers shared by the props, plants and animals of "From Seed to Rice".
export const TAU = Math.PI * 2;
export const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

/**
 * A prop's tap reaction: `step(dt)` returns an amount 0..1 that swells and fades. A tap
 * during a reaction starts the next variation; the amount eases, so nothing jumps.
 */
export function createReaction(onStart, { duration = 2.4, variations = 1 } = {}) {
  let amount = 0, wanted = 0;
  const tap = createTapReaction({ duration, variations, apply(t) { wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
  return {
    get active() { return tap.active || amount > .01; },
    get variation() { return tap.variation; },
    onTap() { onStart(tap.trigger()); },
    step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; },
    reset() { tap.reset(); amount = wanted = 0; },
  };
}

/** One instanced mesh; `put(i, position, scale, rotation)` places an instance. */
export function createInstances(THREE, parent, name, geometry, material, count) {
  const mesh = new THREE.InstancedMesh(geometry, material, count), dummy = new THREE.Object3D(), tint = new THREE.Color();
  mesh.name = name; mesh.frustumCulled = false; parent.add(mesh);
  return {
    mesh,
    put(i, [x, y, z], scale = 1, [rx, ry, rz] = [0, 0, 0]) {
      dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz, 'YXZ');
      if (typeof scale === 'number') dummy.scale.setScalar(scale); else dummy.scale.set(...scale);
      dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); mesh.instanceMatrix.needsUpdate = true;
    },
    color(i, hex) { mesh.setColorAt(i, tint.set(hex)); },
  };
}

/** Height of a hop at progress t (0..1). */
export const arc = (t, height) => (t <= 0 || t >= 1 ? 0 : 4 * height * t * (1 - t));

/** A repeatable pseudo-random number 0..1 for whole number `n`. */
export const chance = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/** A geometry from a flat list of triangle corners [x, y, z]. */
export function shapeOf(THREE, corners) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Block letters, three by five cells each: only the letters the signs need.
const FONT = Object.freeze({ A: '111101111101101', C: '111100100100111', D: '110101101101110', E: '111100110100111', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101', O: '111101101101111', R: '110101110101101', S: '111100111001111', T: '111010010010010' });
/** A word in block letters, `cell` metres per cell, centred on (x, y) and facing +z. */
export function addLetters(kit, parent, word, color, x, y, z, cell) {
  const left = x - (word.length * 4 - 1) * cell / 2, material = kit.matte(color);
  [...word].forEach((letter, n) => [...(FONT[letter] ?? '')].forEach((on, i) => {
    if (on === '1') kit.mesh(kit.box, material, left + (n * 4 + i % 3 + .5) * cell, y + (2 - Math.floor(i / 3)) * cell, z, cell, cell, cell * .7, parent);
  }));
}

/**
 * The tappable things of a place. `prop(id, name, [x, z], yaw, hit, cue, build, options)` adds
 * one: `build(object)` models it and returns `draw(amount, time, phase, dt)`, called every
 * frame with its tap reaction (0..1), its own time and a phase clock (6 radians a second).
 */
export function createPropSet(THREE, scene, sound) {
  const targets = [], moving = [];
  return {
    targets,
    prop(id, name, [x, z], yaw, { y, radius }, cue, build, options) {
      const object = addGroup(THREE, scene, name, x, 0, z, yaw), react = createReaction(v => sound(cue, v), options), draw = build(object);
      targets.push({ id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap });
      let time = 0, phase = 0;
      moving.push({ update(dt) { const amount = react.step(dt); time += dt; phase += dt * 6; draw(amount, time, phase, dt); }, reset() { react.reset(); time = phase = 0; draw(0, 0, 0, 0); } });
    },
    update(dt) { for (const thing of moving) thing.update(dt); },
    reset() { for (const thing of moving) thing.reset(); },
  };
}
