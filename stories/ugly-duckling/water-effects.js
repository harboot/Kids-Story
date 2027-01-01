import { addGroup } from '../../core/geometry.js';

// Splashes, rings and wakes on the water, shared by the swimming scenes (The Best Swimmer
// and Home with the Swans). Each is built once and only moved, scaled and faded.

/** Flat rings of foam: one shared shape, a wide soft band inside a bright edge. */
const foamRing = (THREE, kit) => (kit.waterRing ??= (() => {
  const ring = new THREE.RingGeometry(.93, 1, 30, 1);
  ring.rotateX(-Math.PI / 2);
  return ring;
})());
const foamPaint = THREE => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });

/**
 * Drops thrown up in a crown with a jet in the middle, foam, and two rings that spread:
 * show(k, x, z) with k from 0 to 1 (hidden outside). The drops are one instanced mesh.
 */
export function createSplash(THREE, kit, parent, { size = 1, drops = 9, y = .03, color = 0xeaf8ff } = {}) {
  const { mesh, matte, round } = kit, count = drops * 2;
  const group = addGroup(THREE, parent, 'Splash'), at = new THREE.Matrix4();
  const spray = new THREE.InstancedMesh(round, matte(color), count);
  spray.name = 'Splash water drops';
  spray.frustumCulled = false;
  group.add(spray);
  const bits = Array.from({ length: count }, (_, i) => {
    const a = i * 2.39996, inner = i % 4 === 0;
    return { dx: Math.sin(a), dz: Math.cos(a), high: inner ? 1.25 : .55 + (i % 3) * .28, far: inner ? .12 : .5 + (i % 5) * .11, fat: inner ? 1.25 : .7 + (i % 3) * .25 };
  });
  const rings = [0, .22].map(wait => {
    const foam = foamPaint(THREE), ring = mesh(foamRing(THREE, kit), foam, 0, 0, 0, 1, 1, 1, group);
    ring.name = 'Splash ring';
    return { ring, foam, wait };
  });
  const froth = foamPaint(THREE), patch = mesh(kit.waterPatch ??= new THREE.CylinderGeometry(1, 1, .01, 18), froth, 0, 0, 0, 1, 1, 1, group);
  patch.name = 'Splash foam';
  return { group,
    show(k, x = 0, z = 0) {
      group.visible = k > 0 && k < 1;
      if (!group.visible) return;
      group.position.set(x, y, z);
      bits.forEach(({ dx, dz, high, far, fat }, i) => {
        const s = size * .05 * fat * (1 - k * .65), rise = 3.3 * high * size * k * (.9 - k);
        // A drop is long while it is fast, and round at the top of its arc.
        at.makeScale(s, s * (1 + 1.5 * Math.abs(.45 - k)), s).setPosition(dx * far * size * (.2 + k), Math.max(-.08, rise), dz * far * size * (.2 + k));
        spray.setMatrixAt(i, at);
      });
      spray.instanceMatrix.needsUpdate = true;
      for (const { ring, foam, wait } of rings) {
        const u = Math.max(0, (k - wait) / (1 - wait));
        ring.scale.setScalar(size * (.2 + 1.35 * u));
        foam.opacity = u > 0 ? .85 * (1 - u) : 0;
      }
      patch.scale.set(size * (.3 + .5 * k), 1, size * (.3 + .5 * k));
      froth.opacity = .5 * (1 - k) ** 2;
    } };
}

/** Rings that keep spreading round a swimmer: show(time, strength, x, z). */
export function createRipples(THREE, kit, parent, { name = 'Ripples', count = 2, size = 1, y = .03 } = {}) {
  const group = addGroup(THREE, parent, name);
  const rings = Array.from({ length: count }, (_, i) => {
    const foam = foamPaint(THREE), ring = kit.mesh(foamRing(THREE, kit), foam, 0, 0, 0, 1, 1, 1, group);
    ring.name = 'Ripple ring';
    return { ring, foam, phase: i / count };
  });
  return { group,
    show(time, strength, x, z) {
      group.visible = strength > .02;
      group.position.set(x, y, z);
      for (const { ring, foam, phase } of rings) {
        const grow = (time * .45 + phase) % 1;
        ring.scale.setScalar(size * (.45 + .9 * grow));
        foam.opacity = .45 * strength * Math.min(1, grow * 5) * (1 - grow);
      }
    } };
}

/** The V a fast swimmer draws behind him, with small cross waves inside it: show(strength, x, z, yaw, time). */
export function createWake(THREE, kit, parent, { length = 2.4, y = .035 } = {}) {
  const group = addGroup(THREE, parent, 'Wake'), foam = foamPaint(THREE), soft = foamPaint(THREE);
  // Each arm is a long thin wedge: wide and bright by the swimmer, a hair at its end.
  const arm = new THREE.BufferGeometry();
  arm.setAttribute('position', new THREE.Float32BufferAttribute([-.045, 0, 0, .05, 0, 0, 0, 0, -1, .05, 0, 0, .03, 0, -.5, 0, 0, -1], 3));
  arm.computeVertexNormals();
  foam.side = soft.side = THREE.DoubleSide;
  for (const side of [-1, 1]) for (const [k, wide] of [[1, 1], [.66, .7]]) {
    const line = kit.mesh(arm, foam, side * .17, 0, .1, side * wide, 1, length * k, group);
    line.rotation.y = side * -.34 * (k < 1 ? .55 : 1);
    line.name = 'Wake foam';
  }
  const waves = Array.from({ length: 4 }, (_, i) => {
    const wave = kit.mesh(kit.waterArc ??= new THREE.RingGeometry(.9, 1, 10, 1, -Math.PI * .75, Math.PI / 2).rotateX(-Math.PI / 2), soft, 0, 0, 0, 1, 1, 1, group);
    wave.name = 'Wake wave';
    return { wave, phase: i / 4 };
  });
  return { group,
    show(strength, x, z, yaw, time = 0) {
      group.visible = strength > .02;
      group.position.set(x, y, z);
      group.rotation.y = yaw;
      group.scale.set(1, 1, Math.max(.05, strength));
      foam.opacity = .6 * strength;
      soft.opacity = .28 * strength;
      for (const { wave, phase } of waves) {
        const k = (time * .7 + phase) % 1, wide = (.12 + .62 * k) * Math.sin(Math.PI * Math.min(1, k * 1.02));
        wave.position.z = -.1 - length * .8 * k + wide;
        wave.scale.set(wide, 1, wide);
      }
    } };
}
