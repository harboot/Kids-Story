import { addGroup } from '../../core/geometry.js';

/**
 * The big soft clouds of scene 7. `spots` are { x, z, top, r, h }: feet stand at `top`.
 * Each cloud rides on a damped spring: `kick` makes it dip and bounce, `load` is how far
 * a heavy figure presses it down, `offset` how far it is off its rest height now.
 */
export function createBouncyClouds(THREE, scene, kit, spots) {
  const { mesh, matte, round } = kit;
  const white = matte(0xfdfaf2), soft = matte(0xeaf0f3), shade = matte(0xd3e0ea);
  const clouds = spots.map(({ x, z, top, r, h }, i) => {
    const object = addGroup(THREE, scene, 'Bouncy cloud', x, top, z);
    mesh(round, white, 0, -h, 0, r, h, r, object);
    for (let j = 0; j < 7; j++) {
      const a = j * Math.PI * 2 / 7 + i, big = .47 + .1 * (j % 3);
      mesh(round, j % 2 ? white : soft, Math.sin(a) * r * .77, -h * (1.02 + .12 * (j % 2)), Math.cos(a) * r * .77,
        r * big, h * .82, r * big, object);
    }
    mesh(round, shade, 0, -h * 1.65, 0, r * .74, h * .62, r * .74, object);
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
