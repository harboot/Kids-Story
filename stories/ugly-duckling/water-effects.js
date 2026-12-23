import { addGroup } from '../../core/geometry.js';

// Splashes, rings and wakes on the water, shared by the swimming scenes (The Best Swimmer
// and Home with the Swans). Each is built once and only moved, scaled and faded.

/** Drops thrown up in a crown and a ring that spreads: show(k, x, z) with k from 0 to 1 (hidden outside). */
export function createSplash(THREE, kit, parent, { size = 1, drops = 9, y = .03, color = 0xeaf8ff } = {}) {
  const { mesh, matte, round } = kit;
  const group = addGroup(THREE, parent, 'Splash');
  const bits = Array.from({ length: drops }, (_, i) => {
    const drop = mesh(round, matte(color), 0, 0, 0, .05, .06, .05, group), a = i / drops * Math.PI * 2;
    drop.name = 'Splash drop';
    return { drop, dx: Math.sin(a), dz: Math.cos(a), high: .7 + (i % 3) * .3, far: .55 + (i % 2) * .3 };
  });
  const foam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const ring = mesh(kit.waterRing ??= new THREE.TorusGeometry(1, .035, 4, 26), foam, 0, 0, 0, 1, 1, 1, group);
  ring.rotation.x = Math.PI / 2;
  ring.name = 'Splash ring';
  return { group,
    show(k, x = 0, z = 0) {
      group.visible = k > 0 && k < 1;
      if (!group.visible) return;
      group.position.set(x, y, z);
      for (const { drop, dx, dz, high, far } of bits) {
        const s = size * .075 * (1 - k * .7);
        drop.position.set(dx * far * size * k, Math.max(-.05, 4 * high * size * .8 * k * (.85 - k)), dz * far * size * k);
        drop.scale.set(s, s * 1.3, s);
      }
      ring.scale.setScalar(size * (.25 + 1.2 * k));
      foam.opacity = .8 * (1 - k);
    } };
}

/** Rings that keep spreading round a swimmer: show(time, strength, x, z). */
export function createRipples(THREE, kit, parent, { name = 'Ripples', count = 2, size = 1, y = .03 } = {}) {
  const group = addGroup(THREE, parent, name);
  const rings = Array.from({ length: count }, (_, i) => {
    const foam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
    const ring = kit.mesh(kit.waterRing ??= new THREE.TorusGeometry(1, .035, 4, 26), foam, 0, 0, 0, 1, 1, 1, group);
    ring.rotation.x = Math.PI / 2;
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

/** The V a fast swimmer draws behind him: show(strength, x, z, yaw). */
export function createWake(THREE, kit, parent, { length = 2.4, y = .035 } = {}) {
  const group = addGroup(THREE, parent, 'Wake');
  const foam = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  for (const side of [-1, 1]) {
    const arm = addGroup(THREE, group, 'Wake arm', side * .2, 0, .1, side * -.34);
    kit.mesh(kit.box, foam, 0, 0, -length / 2, .07, .01, length, arm).name = 'Wake foam';
  }
  return { group,
    show(strength, x, z, yaw) {
      group.visible = strength > .02;
      group.position.set(x, y, z);
      group.rotation.y = yaw;
      group.scale.set(1, 1, Math.max(.05, strength));
      foam.opacity = .6 * strength;
    } };
}
