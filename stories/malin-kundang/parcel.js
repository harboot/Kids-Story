import { addGroup } from '../../core/geometry.js';

// Food wrapped in a banana leaf: Ibu gives one to Malin in scene 1 and makes his favorite
// again in scene 7; she still has it with her in scene 8.
export function createParcel(THREE, scene, kit) {
  const { mesh, matte, round, box } = kit;
  const parcel = addGroup(THREE, scene, 'Rice parcel in a banana leaf');
  mesh(round, matte(0x5f9a45), 0, 0, 0, .13, .08, .1, parcel);
  mesh(box, matte(0xc9a66b), 0, .02, 0, .27, .02, .025, parcel);
  return parcel;
}
