import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Small helpers shared by the rooms, the people, Momo and the props of "Kirana and Momo: One Good Day".
export const TAU = Math.PI * 2;
export const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
export const lerp = (a, b, k) => a + (b - a) * k;
/** Height of a hop at progress t (0..1). */
export const arc = (t, height) => (t <= 0 || t >= 1 ? 0 : 4 * height * t * (1 - t));
/** How far Momo is squashed at time t of a row of hops in the window: at progress u (0..1) of each hop, calm before and after. */
export const hopSquash = (u, t, [from, to]) => (.2 * (1 - smooth(u / .16)) + .2 * smooth((u - .86) / .14) - .1 * Math.sin(Math.PI * u)) * hold(t, [from, to - .12], .12);
/** A repeatable pseudo-random number 0..1 for whole number `n`. */
export const chance = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/** The scene kit of core/scene-kit.js, with a scale of 1 where `mesh` is given none. */
export function createKit(THREE, scene) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  return Object.create(kit, { mesh: { value: (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, parent = scene) => kit.mesh(geometry, material, x, y, z, sx, sy, sz, parent) } });
}

/** Box, ball and pipe builders that add their parts to `object`. */
export const shapesOf = (THREE, { mesh, box, round, matte }) => object => ({
  box: (tint, x, y, z, w, h, d) => mesh(box, matte(tint), x, y, z, w, h, d, object),
  ball: (tint, x, y, z, a, b = a, c = a) => mesh(round, matte(tint), x, y, z, a, b, c, object),
  pipe: (tint, x, y, z, top, bottom, height, sides = 10) => mesh(new THREE.CylinderGeometry(top, bottom, height, sides), matte(tint), x, y, z, 1, 1, 1, object),
  cone: (tint, x, y, z, radius, height, sides = 10) => mesh(new THREE.ConeGeometry(radius, height, sides), matte(tint), x, y, z, 1, 1, 1, object),
});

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

/** A prop's tap reaction: `step(dt)` returns an amount 0..1 that swells and fades; it eases, so nothing jumps. */
export function createReaction(onStart, { duration = 2.4 } = {}) {
  let amount = 0, wanted = 0;
  const tap = createTapReaction({ duration, apply(t) { wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
  return {
    onTap() { onStart(tap.trigger()); },
    step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; },
    reset() { tap.reset(); amount = wanted = 0; },
  };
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
      const object = addGroup(THREE, scene, name, x, 0, z, yaw), react = createReaction(() => sound(cue), options), draw = build(object);
      targets.push({ id, object, hit: createHitBox(THREE, object, { y, radius, name: `${name} hit area` }), onTap: react.onTap });
      let time = 0, phase = 0;
      moving.push({ update(dt) { const amount = react.step(dt); time += dt; phase += dt * 6; draw(amount, time, phase, dt); }, reset() { react.reset(); time = phase = 0; draw(0, 0, 0, 0); } });
    },
    update(dt) { for (const thing of moving) thing.update(dt); },
    reset() { for (const thing of moving) thing.reset(); },
  };
}
