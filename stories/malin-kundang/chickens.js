import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock } from '../../core/story-timeline.js';

// Ibu's hen and her three chicks in the yard (scenes 1 and 7).
export function createChickens(THREE, scene, kit, sound, [x, , z]) {
  const { mesh, matte, round, facet, box } = kit;
  const flock = addGroup(THREE, scene, 'Yard chickens', x, 0, z);
  const hen = addGroup(THREE, flock, 'Hen', 0, 0, 0, -.8);
  const feather = matte(0xa8643e), comb = matte(0xc8423a), beak = matte(0xe2a743);
  mesh(round, feather, 0, .3, 0, .2, .19, .26, hen);
  mesh(round, matte(0x8a4c30), 0, .4, -.22, .09, .16, .07, hen).rotation.x = -.5;
  const head = addGroup(THREE, hen, 'Hen head', 0, .52, .2);
  mesh(round, feather, 0, 0, 0, .1, .11, .1, head);
  mesh(facet, comb, 0, .1, 0, .03, .06, .07, head);
  mesh(facet, beak, 0, -.01, .11, .03, .025, .05, head);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x2c2522), side * .07, .03, .07, .018, .018, .018, head);
    mesh(box, beak, side * .07, .07, 0, .03, .15, .03, hen);
  }
  const chicks = [[.45, .3], [-.38, .42], [.15, -.45]].map(([cx, cz], i) => {
    const chick = addGroup(THREE, flock, 'Chick', cx, 0, cz, i * 2);
    mesh(round, matte(0xf0cf62), 0, .1, 0, .09, .085, .1, chick);
    mesh(round, matte(0xf0cf62), 0, .2, .06, .06, .06, .06, chick);
    mesh(facet, beak, 0, .2, .12, .02, .015, .03, chick);
    return chick;
  });
  const action = createActionClock(2.3);
  let phase = 0;
  return {
    id: 'yard-hen', object: flock, hit: createHitBox(THREE, flock, { radius: .75, y: .3 }),
    onTap() { action.start(); sound('hen'); },
    update(dt) {
      const t = action.update(dt);
      phase += dt * (t >= 0 ? 7 : 2.2);
      const run = t < 0 ? 0 : Math.sin(Math.PI * t / 2.3);
      hen.position.set(.55 * Math.sin(Math.PI * 2 * Math.max(0, t) / 2.3), .08 * run * Math.abs(Math.sin(phase)), .3 * run);
      hen.rotation.y = -.8 + 2.2 * run;
      head.rotation.x = .25 * Math.max(0, Math.sin(phase)) * (1 - run) + .3 * run;
      chicks.forEach((chick, i) => {
        chick.position.y = .05 * run * Math.abs(Math.sin(phase + i));
        chick.rotation.y = i * 2 + .8 * run;
      });
    },
    reset() { action.reset(); phase = 0; this.update(0); },
  };
}
