import { addGroup } from '../../core/geometry.js';

// The angklung of West Java: bamboo tubes, cut open at the top, hanging loosely in a bamboo
// frame. One angklung has one note; it sings when it is shaken from side to side.
/**
 * Models one angklung `size` high into `object` (its foot at y 0). Returns its loose tubes.
 * `girth` fattens the bamboo, `pitch` is the room for each tube and `reach` how far the rails
 * stick out past the frame.
 */
export function modelAngklung(THREE, object, kit, { size = 1, tubes = 2, ribbon = 0xd8503e, girth = 1, pitch = .3, reach = .15 } = {}) {
  const { mesh, matte, round } = kit, cane = matte(0xe0b860), pale = matte(0xf0d488), dark = matte(0x9a6a34), s = size, wide = pitch * tubes * s;
  const stick = (r, length) => new THREE.CylinderGeometry(r * s, r * s, length, 7);
  mesh(stick(.045, wide + 2 * reach * s).rotateZ(Math.PI / 2), cane, 0, .05 * s, 0, 1, 1, 1, object); mesh(stick(.02, wide + (reach + .05) * s).rotateZ(Math.PI / 2), dark, 0, .9 * s, 0, 1, 1, 1, object); mesh(stick(.018, wide + Math.min(.1, reach) * s).rotateZ(Math.PI / 2), dark, 0, .52 * s, 0, 1, 1, 1, object);
  for (let i = 0; i <= tubes; i++) mesh(stick(.02, .95 * s), dark, -wide / 2 + i * pitch * s, .5 * s, 0, 1, 1, 1, object);
  for (const side of [-1, 1]) { mesh(round, matte(ribbon), side * (wide / 2 + .02 * s), .93 * s, 0, .06 * s, .05 * s, .05 * s, object); mesh(round, matte(ribbon), side * (wide / 2 + .06 * s), .84 * s, 0, .025 * s, .09 * s, .02 * s, object); }
  return Array.from({ length: tubes }, (_, i) => {
    const h = (.7 - .17 * i) * s, tube = addGroup(THREE, object, 'Angklung tube', -wide / 2 + (i + .5) * pitch * s, .12 * s, 0);
    mesh(new THREE.CylinderGeometry(.062 * girth * s, .068 * girth * s, h * .55, 9), pale, 0, h * .28, 0, 1, 1, 1, tube); mesh(new THREE.CylinderGeometry(.062 * girth * s, .062 * girth * s, h * .5, 9, 1, false, Math.PI / 2, Math.PI), pale, 0, h * .78, 0, 1, 1, 1, tube);
    for (const y of [.02, .54]) mesh(new THREE.TorusGeometry(.066 * girth * s, .012 * s, 5, 10).rotateX(Math.PI / 2), dark, 0, h * y + .01 * s, 0, 1, 1, 1, tube);
    return tube;
  });
}
/** Swings the tubes: `amount` 0..1, `phase` in radians. */
export const swingTubes = (tubes, amount, phase) => tubes.forEach((tube, i) => { tube.rotation.z = .11 * amount * Math.sin(phase + i * .9); });
