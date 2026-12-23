import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock } from '../../core/story-timeline.js';

// Three gulls circling over the sea (scenes 3 and 5); a tap makes them swoop.
export function createGulls(THREE, scene, kit, sound, position = [1.2, 3.6, 6]) {
  const { mesh, matte, round, box } = kit;
  const flock = addGroup(THREE, scene, 'Sea gulls', ...position);
  const white = matte(0xf2efe8), grey = matte(0x9aa0a6);
  const birds = [0, 1, 2].map(i => {
    const bird = addGroup(THREE, flock, 'Gull', 0, 0, 0);
    mesh(round, white, 0, 0, 0, .18, .09, .09, bird);
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, bird, 'Gull wing', 0, .03, side * .05);
      mesh(box, grey, 0, 0, side * .24, .16, .02, .46, wing);
      return wing;
    });
    bird.userData = { i, wings };
    return bird;
  });
  const action = createActionClock(2.4);
  let time = 0;
  return {
    id: 'sea-gulls', object: flock, hit: createHitBox(THREE, flock, { radius: 1.4, y: 0 }),
    onTap() { action.start(); sound('gullHat'); },
    update(dt) {
      time += dt;
      const t = action.update(dt), swoop = t < 0 ? 0 : Math.sin(Math.PI * t / 2.4);
      birds.forEach(bird => {
        const { i, wings } = bird.userData, a = time * .5 + i * 2.1;
        bird.position.set(1.6 * Math.cos(a), .3 * Math.sin(a * 2) - 1.2 * swoop, 1.2 * Math.sin(a));
        bird.rotation.y = -a;
        wings.forEach((wing, k) => { wing.rotation.x = (k ? 1 : -1) * (.3 + .35 * Math.sin(time * 5 + i)); });
      });
    },
    reset() { action.reset(); time = 0; this.update(0); },
  };
}
