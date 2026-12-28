import { addGroup } from '../../core/geometry.js';

// Salted fish drying in the sun: split open flat on bamboo racks and hung on lines.
const TONES = [0xdcc59a, 0xcdb184, 0xb9b9a4];

function flatFish(THREE, kit, parent, x, y, z, turn, i) {
  const { mesh, matte, facet, box } = kit, cos = Math.cos(turn), sin = Math.sin(turn);
  const skin = matte(TONES[i % 3]), dark = matte(0x8d7655);
  const part = (geometry, material, along, up, sx, sy, sz) => {
    mesh(geometry, material, x + along * cos, y + up, z - along * sin, sx, sy, sz, parent).rotation.y = turn;
  };
  part(facet, skin, 0, 0, .17, .022, .082);
  part(facet, skin, -.18, 0, .06, .014, .075);
  part(facet, dark, .135, .006, .045, .02, .045);
  part(box, dark, -.02, .021, .2, .006, .012);
}

/** A bamboo table covered with rows of fish. */
export function createDryingRack(THREE, parent, kit, { x, z, yaw = 0, length = 1.9, rows = 3, columns = 6 }) {
  const { mesh, matte, box } = kit, width = .3 * rows + .12, top = .73;
  const rack = addGroup(THREE, parent, 'Fish drying rack', x, 0, z, yaw);
  const wood = matte(0x94664a), slat = matte(0xc09a63);
  for (const px of [-1, 1]) for (const pz of [-1, 1]) mesh(box, wood, px * (length / 2 - .08), top / 2, pz * (width / 2 - .06), .08, top, .08, rack);
  for (const pz of [-1, 1]) mesh(box, wood, 0, top - .06, pz * (width / 2 - .06), length, .06, .06, rack);
  const slats = Math.round(length / .15);
  for (let i = 0; i < slats; i++) mesh(box, slat, ((i + .5) / slats - .5) * length, top, 0, .09, .035, width, rack);
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    const i = r * columns + c;
    flatFish(THREE, kit, rack, ((c + .5) / columns - .5) * (length - .1), top + .04, ((r + .5) / rows - .5) * (width - .08), Math.PI / 2 + .22 * Math.sin(i * 2.1), i + r);
  }
  return rack;
}

/** Fish hung by the tail from a pole on two posts; returns the hanging groups to swing, or with `still` one quiet model. */
export function createFishLine(THREE, parent, kit, { x = 0, z = 0, yaw = 0, length = 2, count = 8, height = 1.5, still = false }) {
  const { mesh, matte, box, facet } = kit;
  const line = addGroup(THREE, parent, 'Hanging fish line', x, 0, z, yaw), wood = matte(0x94664a);
  for (const side of [-1, 1]) mesh(box, wood, side * length / 2, height / 2, 0, .07, height + .1, .07, line);
  mesh(box, wood, 0, height, 0, length + .16, .045, .045, line);
  return Array.from({ length: count }, (_, i) => {
    const along = ((i + .5) / count - .5) * (length - .1), top = height - .02;
    const hang = still ? line : addGroup(THREE, line, 'Hanging fish', along, top, 0), [x0, y0] = still ? [along, top] : [0, 0];
    const skin = matte([0x9fb0a8, 0xc8b48c, 0xb0b8a6][i % 3]), dark = matte(0x6b8c87);
    mesh(box, wood, x0, y0 - .03, 0, .012, .08, .012, hang);
    mesh(facet, dark, x0, y0 - .1, 0, .06, .05, .018, hang);
    mesh(facet, skin, x0, y0 - .27, 0, .07, .17, .035, hang);
    mesh(facet, dark, x0, y0 - .42, 0, .045, .05, .03, hang);
    return hang;
  });
}
