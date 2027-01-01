import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { hash2 } from '../../core/terrain.js';

/**
 * The big soft clouds of scene 7. `spots` are { x, z, top, r, h }: feet stand at `top`.
 * Each cloud rides on a damped spring: `kick` makes it dip and bounce, `load` is how far
 * a heavy figure presses it down, `offset` how far it is off its rest height now.
 */
export function createBouncyClouds(THREE, scene, kit, spots) {
  const ball = new THREE.IcosahedronGeometry(1, 2), low = new THREE.IcosahedronGeometry(1, 1);
  // White on top, blue below, a warm edge where the sun comes from.
  const soft = (x, y) => (y < -.45 ? 0xc9d8ea : y < -.05 ? 0xe2eaf3 : x > .55 ? 0xfff3df : 0xffffff);
  const clouds = spots.map(({ x, z, top, r, h }, i) => {
    const object = addGroup(THREE, scene, 'Bouncy cloud', x, top, z), puffs = createPainter(THREE);
    puffs.add(ball, soft, { at: [0, -h, 0], scale: [r * .98, h, r * .98] });
    for (let j = 0; j < 9; j++) { // round billows along the rim, lower than the feet
      const a = j * Math.PI * 2 / 9 + i, big = .3 + .12 * hash2(j, i), out = r * (.82 + .1 * hash2(j, i + 3));
      puffs.add(ball, soft, { at: [Math.sin(a) * out, -h * (.95 + .25 * hash2(i, j)), Math.cos(a) * out], turn: [0, a, 0], scale: [r * big, h * (.62 + .2 * (j % 2)), r * big] });
    }
    for (let j = 0; j < 5; j++) { const a = j * 1.257 + i * 2; puffs.add(low, soft, { at: [Math.sin(a) * r * .5, -h * 1.75, Math.cos(a) * r * .5], scale: [r * .42, h * .7, r * .42] }); }
    puffs.add(low, soft, { at: [0, -h * 2.35, 0], scale: [r * .34, h * .5, r * .34] }).mesh('Cloud billows', object);
    return { object, top, y: 0, v: 0, load: 0 };
  });
  return {
    clouds,
    kick(i, speed) { clouds[i].v -= speed; },
    load(i, amount) { clouds[i].load = amount; },
    offset: i => clouds[i].y,
    update(dt) {
      const step = Math.min(dt, 1 / 30);
      for (const cloud of clouds) {
        cloud.v += (-62 * (cloud.y + cloud.load) - 5.2 * cloud.v) * step;
        cloud.y += cloud.v * step;
        cloud.object.position.y = cloud.top + cloud.y;
        const squash = Math.max(-.22, Math.min(.22, cloud.y * .5));
        cloud.object.scale.set(1 - squash * .4, 1 + squash, 1 - squash * .4);
      }
    },
    /** Every cloud at rest under its load. */
    settle() { for (const cloud of clouds) { cloud.y = -cloud.load; cloud.v = 0; } },
    reset() { for (const cloud of clouds) cloud.y = cloud.v = cloud.load = 0; },
  };
}
