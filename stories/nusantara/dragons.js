// The other dragons of the island, busy with their own lives far from the children: each walks
// its own slow round, stopping now and then to taste the air, and two young males rear up and
// wrestle between turns (user, 2026-12-27: they walk, not only lie still).
import { addGroup } from '../../core/geometry.js';
import { createKomodo } from './komodo.js';

/** [id, name, centre x, z, radius x, z, speed in radians a second, size]. */
export const ROUNDS = Object.freeze([
  ['basking-komodo', 'Basking komodo', 6.8, 1.2, 1.5, .9, .2, 1.05], ['high-komodo', 'Watching komodo', -6.6, -10.6, 1.7, 1.2, -.18, 1.15],
  ['walking-komodo', 'Walking komodo', -.6, -13.4, 2.6, 1.5, .14, 1], ['drinking-komodo', 'Drinking komodo', 11.8, -5.8, 1.2, 1, -.22, .95],
].map(round => Object.freeze(round)));

export function createDragons(THREE, scene, kit, { sound = () => {} } = {}) {
  const make = (id, name, x, z, yaw, size) => createKomodo(THREE, scene, kit, { id, name, x, z, yaw, size, far: id !== 'basking-komodo', sound });
  const walkers = ROUNDS.map(([id, name, x, z, rx, rz, speed, size]) => ({ dragon: make(id, name, x, z + rz, Math.PI / 2, size), x, z, rx, rz, speed, a: 0 }));
  const rivals = [-1, 1].map((s, i) => make(`wrestling-komodo-${i + 1}`, `Wrestling komodo ${i + 1}`, -9 + s * 1.15, -14.6, -s * Math.PI / 2, .9));
  const rock = addGroup(THREE, scene, 'Dragon rock', -10.6, 0, -9.4), stone = kit.matte(0x8a7c6a);
  for (const [x, y, z, a, b, c] of [[0, .1, 0, 1.3, .6, 1.4], [-.9, .1, .7, .9, .5, .8], [.8, 0, -.6, .8, .4, .9]]) kit.mesh(new THREE.DodecahedronGeometry(1, 0), stone, x, y, z, a, b, c, rock);
  const all = [...walkers.map(one => one.dragon), ...rivals];
  let time = 0;
  function pose(step) {
    walkers.forEach((one, i) => {
      const { dragon, x, z, rx, rz, speed } = one, going = Math.max(0, Math.min(1, 1.6 + 2.5 * Math.sin(time * .3 + i * 2.2)));
      one.a += step * speed * going;
      dragon.walk = going; dragon.look = going < .2 ? .8 : 0;
      dragon.object.position.set(x + Math.sin(one.a) * rx, 0, z + Math.cos(one.a) * rz);
      dragon.object.rotation.y = Math.atan2(Math.cos(one.a) * rx * Math.sign(speed), -Math.sin(one.a) * rz * Math.sign(speed));
    });
    // The rivals circle each other, then rise chest to chest, push, sway, and drop to start again.
    const up = Math.max(0, Math.sin(time * .8)) ** .7, sway = Math.sin(time * 2.4) * .16 * up, a = time * .12;
    rivals.forEach((dragon, i) => {
      const s = i ? 1 : -1, reach = 1.45 - .45 * up;
      dragon.look = up; dragon.walk = Math.max(.35 * up, 1 - up);
      dragon.object.rotation.x = -.75 * up;
      dragon.object.position.set(-9 + s * reach * Math.cos(a) + sway, .5 * up, -14.6 - s * reach * Math.sin(a));
      dragon.object.rotation.y = -s * Math.PI / 2 + a;
    });
    for (const dragon of all) dragon.update(step);
  }
  return {
    all, rock,
    update(dt) { const step = Math.max(0, dt); time += step; pose(step); },
    reset() { time = 0; for (const one of walkers) one.a = 0; for (const dragon of all) dragon.reset(); pose(0); },
  };
}
