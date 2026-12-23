import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Small moving things shared by the outdoor scenes, all instanced (one draw call each),
// and the plain tap reaction of a prop.

/** A prop's tap reaction: `step(dt)` returns an amount 0..1 that swells and fades. */
export function createReaction(onStart, { duration = 2.6 } = {}) {
  let amount = 0, wanted = 0;
  const tap = createTapReaction({ duration, apply(t) { wanted = hold(t * duration, [.02, duration - .9], .5); }, rest() { wanted = 0; } });
  return { onTap() { tap.trigger(); onStart(); }, step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; }, reset() { tap.reset(); amount = wanted = 0; } };
}

export function createInstances(THREE, scene, name, geometry, material, count) {
  const m = new THREE.InstancedMesh(geometry, material, count); m.name = name; m.frustumCulled = false; scene.add(m); return m;
}
export const flat = (THREE, color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
export function wingGeometry(THREE) {
  const wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .22, 1, 0, -.1, 0, 0, -.22], 3)); wing.computeVertexNormals();
  return wing;
}
/** `put` places instance i; `wings` a pair of wings (2i, 2i + 1) that beat together. */
export function createPlacer(THREE) {
  const dummy = new THREE.Object3D();
  return {
    put(target, i, x, y, z, { yaw = 0, pitch = 0, roll = 0, scale = 1 } = {}) {
      dummy.position.set(x, y, z); dummy.rotation.set(pitch, yaw, roll, 'YXZ'); dummy.scale.setScalar(scale); dummy.updateMatrix(); target.setMatrixAt(i, dummy.matrix); target.instanceMatrix.needsUpdate = true;
    },
    wings(target, i, x, y, z, yaw, beat, size) {
      dummy.position.set(x, y, z); dummy.rotation.set(0, yaw, beat, 'YXZ'); dummy.scale.setScalar(size); dummy.updateMatrix(); target.setMatrixAt(i * 2, dummy.matrix);
      dummy.rotation.set(0, yaw, -beat, 'YXZ'); dummy.scale.set(-size, size, size); dummy.updateMatrix(); target.setMatrixAt(i * 2 + 1, dummy.matrix); target.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A loose V of birds circling high over the roofs. */
export function createBirds(THREE, scene, { count = 9, radius = 24, height = 12.5, color = 0x4a5a72 } = {}) {
  const mesh = createInstances(THREE, scene, 'Bird wings', wingGeometry(THREE), flat(THREE, color), count * 2), { wings } = createPlacer(THREE);
  let time = 0, flap = 0;
  const birds = {
    update(dt) {
      time += dt; flap += dt * 7;
      for (let i = 0; i < count; i++) {
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, b = -time * .13 - row * .05, r = radius + side * row * .9;
        wings(mesh, i, Math.sin(b) * r, height + .5 * Math.sin(time * .7 + i) + row * .15, Math.cos(b) * r, b - Math.PI / 2, .15 + .55 * Math.sin(flap + i * .7), .62);
      }
    },
    reset() { time = flap = 0; birds.update(0); },
  };
  return birds;
}

/** Butterflies fluttering round the given flower spots [x, z]. */
export function createButterflies(THREE, scene, spots, { count = 6 } = {}) {
  const mesh = createInstances(THREE, scene, 'Butterfly wings', wingGeometry(THREE), flat(THREE, 0xffffff), count * 2), color = new THREE.Color(), { wings } = createPlacer(THREE);
  for (let i = 0; i < count * 2; i++) mesh.setColorAt(i, color.set([0xff8ab0, 0x7ac8f5, 0xffd24a][(i >> 1) % 3]));
  let time = 0, flap = 0;
  const butterflies = {
    update(dt) {
      time += dt; flap += dt * 11;
      for (let i = 0; i < count; i++) {
        const [fx, fz] = spots[i % spots.length], p = time * (.7 + i * .06) + i * 2.1;
        wings(mesh, i, fx + .75 * Math.sin(p), 1.15 + .25 * Math.sin(p * 1.7), fz + .75 * Math.cos(p * .8), p * .9, .5 + .6 * Math.sin(flap + i), .17);
      }
    },
    reset() { time = flap = 0; butterflies.update(0); },
  };
  return butterflies;
}
