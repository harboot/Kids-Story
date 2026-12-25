import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { QUILT } from './momo.js';
import { shapesOf } from './props.js';

// Kirana's patchwork blanket: four strips side by side that fold up in three folds. The origin
// is the middle of the strip that stays where it is, so the folded blanket lies there too.
const WIDE = .8, THICK = .09, DEEP = 2.3, ROWS = 5;
export const FOLDS = 3;

export function createQuilt(THREE, scene, kit) {
  const object = addGroup(THREE, scene, 'Quilt');
  // A hinge lies half-way between the two stacks it brings together: they meet without a gap.
  const strip = (parent, x, y, n) => { const { box } = shapesOf(THREE, kit)(parent), d = DEEP / ROWS; for (let j = 0; j < ROWS; j++) { box(QUILT[(n + j) % 4], x, y, -DEEP / 2 + d * (j + .5), WIDE, THICK, d); box(QUILT[(n + j + 2) % 4], x, y, -DEEP / 2 + d * (j + .5), .2, THICK + .012, .2); } };
  strip(object, 0, THICK / 2, 1);
  const left = addGroup(THREE, object, 'Quilt left fold', -WIDE / 2, THICK * 2, 0); strip(left, -WIDE / 2, -THICK * 1.5, 0);
  const middle = addGroup(THREE, object, 'Quilt middle fold', WIDE / 2, THICK * 1.5, 0); strip(middle, WIDE / 2, -THICK, 2);
  const right = addGroup(THREE, middle, 'Quilt right fold', WIDE, -THICK * .5, 0); strip(right, WIDE / 2, -THICK / 2, 3);
  return {
    object,
    /** Lays it at [x, y, z]; `fold` 0 (flat) .. 3 (all folded). A `size` of 0 hides it. */
    place([x, y, z], { fold = FOLDS, yaw = 0, size = 1, tilt = 0 } = {}) {
      object.visible = size > .02; object.position.set(x, y, z); object.rotation.set(tilt, yaw, 0, 'YXZ'); object.scale.setScalar(Math.max(.02, size));
      right.rotation.z = Math.PI * smooth(fold); middle.rotation.z = Math.PI * smooth(fold - 1); left.rotation.z = -Math.PI * smooth(fold - 2);
    },
  };
}
