import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Small helpers shared by the props, plants and animals of "From Egg to Butterfly".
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

/**
 * The tappable things of a place. `prop(id, name, [x, y, z], yaw, hit, cue, build, options)`
 * adds one: `build(object)` models it and returns `draw(amount, time, phase)`, called every
 * frame with its tap reaction (0..1), its own time and a phase clock (6 radians a second).
 * `update(dt, joy)` lets everybody join in when Mila does something wonderful (joy 0..1).
 */
export function createPropSet(THREE, parent, sound) {
  const targets = [], moving = [];
  return {
    targets,
    prop(id, name, [x, y, z], yaw, { y: up, radius }, cue, build, options) {
      const object = addGroup(THREE, parent, name, x, y, z, yaw), react = createReaction(v => sound(cue, v), options), draw = build(object);
      targets.push({ id, object, hit: createHitBox(THREE, object, { y: up, radius, name: `${name} hit area` }), onTap: react.onTap });
      let time = 0, phase = 0;
      moving.push({ update(dt, joy) { const amount = Math.max(react.step(dt), joy); time += dt; phase += dt * 6; draw(amount, time, phase); }, reset() { react.reset(); time = phase = 0; draw(0, 0, 0); } });
      return object;
    },
    update(dt, joy = 0) { for (const thing of moving) thing.update(dt, joy); },
    reset() { for (const thing of moving) thing.reset(); },
  };
}
