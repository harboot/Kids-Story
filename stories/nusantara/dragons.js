// The other dragons of the island, busy with their own lives far from the children: one basks
// flat on the sand, one stands on a rock with its head high, one walks a slow round, two young
// males rear up and wrestle, and one drinks at the edge of the bay.
import { addGroup } from '../../core/geometry.js';
import { createKomodo } from './komodo.js';

export function createDragons(THREE, scene, kit, { sound = () => {} } = {}) {
  const make = (id, name, x, z, yaw, size) => createKomodo(THREE, scene, kit, { id, name, x, z, yaw, size, sound });
  const basking = make('basking-komodo', 'Basking komodo', 6.8, 1, -.7, 1.05), high = make('high-komodo', 'Watching komodo', -9.4, -10.4, .7, 1.15);
  const walker = make('walking-komodo', 'Walking komodo', -1, -12.1, Math.PI / 2, 1), drinker = make('drinking-komodo', 'Drinking komodo', 8.4, -6.6, Math.PI, .95);
  const rivals = [-1, 1].map((s, i) => make(`wrestling-komodo-${i + 1}`, `Wrestling komodo ${i + 1}`, -9 + s * 1.15, -14.6, -s * Math.PI / 2, .9));
  const rock = addGroup(THREE, scene, 'Dragon rock', -9.4, 0, -10.6), stone = kit.matte(0x8a7c6a);
  for (const [x, y, z, a, b, c] of [[0, .1, 0, 1.6, .6, 1.8], [-.9, .1, .7, .9, .5, .8], [1, 0, -.6, .9, .4, 1]]) kit.mesh(new THREE.DodecahedronGeometry(1, 0), stone, x, y, z, a, b, c, rock);
  const all = [basking, high, walker, drinker, ...rivals];
  let time = 0;
  function pose(step) {
    basking.object.position.y = -.16 * basking.size; // belly on the warm sand
    basking.look = Math.sin(time * .35) > .7 ? .5 : 0;
    high.object.position.y = .5; high.object.rotation.x = -.2; high.look = .75 + .25 * Math.sin(time * .5);
    const a = time * .14;
    walker.walk = 1; walker.object.position.set(-1 + Math.sin(a) * 2.6, 0, -13.6 + Math.cos(a) * 1.5);
    walker.object.rotation.y = Math.atan2(Math.cos(a) * 2.6, -Math.sin(a) * 1.5);
    const sip = .5 + .5 * Math.sin(time * .9);
    drinker.object.rotation.x = .14 * sip; drinker.look = 0;
    // They rise chest to chest, push, sway, and drop to start again.
    const up = Math.max(0, Math.sin(time * .8)) ** .7, sway = Math.sin(time * 2.4) * .16 * up;
    rivals.forEach((dragon, i) => {
      const s = i ? 1 : -1;
      dragon.look = up; dragon.walk = .35 * up;
      dragon.object.rotation.x = -.75 * up;
      dragon.object.position.set(-9 + s * (1.45 - .45 * up) + sway, .5 * up, -14.6);
    });
    for (const dragon of all) dragon.update(step);
  }
  return {
    all, rock,
    update(dt) { const step = Math.max(0, dt); time += step; pose(step); },
    reset() { time = 0; for (const dragon of all) dragon.reset(); pose(0); },
  };
}
