import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { DECK } from './trading-ship.js';

export const mooring = [5.4, 0, 6.29];
const gangplankFoot = [1.22, .22, 4.42];
const gangplankHead = [4.55, DECK, 4.42];
export const arrival = createPathMover([gangplankHead, gangplankFoot, [.65, .22, 3.99], [.53, .22, 2.14], [.47, 0, .36], [1.08, 0, -.35]]);

export function createGangplank(THREE, scene, kit) {
  const { mesh, box, matte } = kit;
  const wood = matte(0x885f44), light = matte(0xbd9561);
  const plank = addGroup(THREE, scene, 'Ship gangplank');
  const rampLength = Math.hypot(gangplankHead[0] - gangplankFoot[0], DECK - gangplankFoot[1]);
  plank.position.fromArray(gangplankFoot);
  plank.rotation.z = Math.atan2(DECK - gangplankFoot[1], gangplankHead[0] - gangplankFoot[0]);
  mesh(box, wood, rampLength / 2, -.067, 0, rampLength, .127, 1.03, plank);
  for (let i = 0; i < 12; i++) mesh(box, light, rampLength * (i + .5) / 12, .017, 0, .245, .074, .98, plank);
  return plank;
}
