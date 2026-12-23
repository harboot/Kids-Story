import { addGroup } from '../../core/geometry.js';
import { createActionClock, smooth, span } from '../../core/story-timeline.js';
import { addGoldenEggShape } from './kitchen-treasures.js';

const LAY = { pop: [0, .28], fall: [.3, .72], bounce: [.72, 1.14], end: 2.2 };

/**
 * Golden eggs the hen lays (scenes 7 and 10): an egg pops out, drops to the next of
 * `spots` ([x, y, z] of the egg's centre), bounces once and wobbles to rest. After the
 * last spot the first egg is laid again.
 */
export function createGoldenEggs({ THREE, scene, kit, sound, sparkles }, spots) {
  const eggs = spots.map(spot => {
    const egg = addGroup(THREE, scene, 'Laid golden egg', ...spot);
    addGoldenEggShape(kit, egg);
    return egg;
  });
  const action = createActionClock(LAY.end);
  const from = new THREE.Vector3(), rest = new THREE.Vector3();
  let current = -1;
  const settle = i => { eggs[i].position.set(...spots[i]); eggs[i].scale.setScalar(1); eggs[i].rotation.z = 0; };
  return {
    lay(origin) {
      if (action.active) settle(current);
      current = (current + 1) % spots.length;
      if (current === 0) eggs.forEach(egg => { egg.visible = false; });
      from.copy(origin);
      eggs[current].visible = true;
      action.start();
    },
    /** The first egg already lies on its spot (reduced motion). */
    show() { if (current < 0) { current = 0; settle(0); eggs[0].visible = true; } },
    update(dt) {
      const t = action.update(dt);
      if (t < 0) return;
      const egg = eggs[current], fall = Math.max(0, Math.min(1, span(t, LAY.fall)));
      const hop = Math.max(0, Math.min(1, span(t, LAY.bounce)));
      rest.set(...spots[current]);
      egg.position.lerpVectors(from, rest, fall);
      egg.position.y = from.y + (rest.y - from.y) * fall * fall + .24 * Math.sin(Math.PI * hop);
      egg.scale.setScalar(Math.max(.01, smooth(span(t, LAY.pop))));
      egg.rotation.z = .26 * Math.sin((t - LAY.fall[1]) * 10) * smooth(span(t, LAY.bounce)) * (1 - smooth(span(t, [1.2, LAY.end])));
      if (action.passed(LAY.fall[1])) {
        sound('goldEgg');
        sparkles.emit(rest, { amount: 12, spread: .4, speed: .8, size: .08, life: 1.2, tint: 0xffdc75 });
      }
    },
    reset() { action.reset(); current = -1; eggs.forEach((egg, i) => { settle(i); egg.visible = false; }); },
  };
}
