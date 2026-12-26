import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Small helpers shared by the props, the people and Glim the firefly.
export const TAU = Math.PI * 2;
/** Moves `value` toward `goal` by at most `step`. */
export const approach = (value, goal, step) => value + Math.max(-step, Math.min(step, goal - value));
export const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

/** The scene kit of core/scene-kit.js, with a scale of 1 where `mesh` is given none. */
export function createKit(THREE, scene) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  return Object.create(kit, { mesh: { value: (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, parent = scene) => kit.mesh(geometry, material, x, y, z, sx, sy, sz, parent) } });
}

/** Box, ball, pipe and cone builders that add their parts to `object`. */
export const shapesOf = (THREE, { mesh, box, round, matte }) => object => ({
  box: (tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, object),
  ball: (tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, object),
  pipe: (tint, x, y, z, top, bottom, height, sides = 10) => mesh(new THREE.CylinderGeometry(top, bottom, height, sides), matte(tint), x, y, z, 1, 1, 1, object),
  cone: (tint, x, y, z, radius, height, sides = 10) => mesh(new THREE.ConeGeometry(radius, height, sides), matte(tint), x, y, z, 1, 1, 1, object),
});

/**
 * A tap reaction: `step(dt)` returns an amount 0..1 that swells and fades. A tap during a
 * reaction starts the next variation; the amount eases, so nothing jumps.
 */
export function createReaction(onStart, { duration = 2.4, variations = 1 } = {}) {
  let amount = 0, wanted = 0;
  const tap = createTapReaction({ duration, variations, apply(t) { wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
  return {
    get variation() { return tap.variation; },
    onTap() { onStart(tap.trigger()); },
    step(dt) { tap.update(dt); amount = approach(amount, wanted, dt * 2.4); return amount; },
    reset() { tap.reset(); amount = wanted = 0; },
  };
}

/** One instanced mesh; `put(i, position, scale, rotation)` places an instance. */
export function createInstances(THREE, parent, name, geometry, material, count) {
  const mesh = new THREE.InstancedMesh(geometry, material, count), dummy = new THREE.Object3D();
  mesh.name = name; mesh.frustumCulled = false; parent.add(mesh);
  return {
    mesh,
    put(i, [x, y, z], scale = 1, [rx, ry, rz] = [0, 0, 0]) {
      dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz, 'YXZ');
      if (typeof scale === 'number') dummy.scale.setScalar(scale); else dummy.scale.set(...scale);
      dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * The tappable things of a place. `prop(id, name, [x, z], yaw, hit, cue, build, options)` adds
 * one: `build(object)` models it and returns `draw(amount, time, phase)`, called every
 * frame with its tap reaction (0..1), its own time and a phase clock (6 radians a second).
 */
export function createPropSet(THREE, scene, sound) {
  const targets = [], moving = [];
  return {
    targets,
    prop(id, name, [x, z], yaw, { y, radius }, cue, build, options) {
      const object = addGroup(THREE, scene, name, x, 0, z, yaw), react = createReaction(() => sound(cue), options), draw = build(object);
      targets.push({ id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap });
      let time = 0, phase = 0;
      moving.push({ update(dt) { const amount = react.step(dt); time += dt; phase += dt * 6; draw(amount, time, phase); }, reset() { react.reset(); time = phase = 0; draw(0, 0, 0); } });
    },
    update(dt) { for (const thing of moving) thing.update(dt); },
    reset() { for (const thing of moving) thing.reset(); },
  };
}
