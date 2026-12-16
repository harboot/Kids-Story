import { addGroup } from '../../core/geometry.js';

export function createGoldenFish(THREE, scene, { mesh, round, facet, matte }, name = 'Golden fish') {
  const fish = addGroup(THREE, scene, name);
  const gold = matte(0xffbd45), fin = matte(0xf38e36);
  mesh(round, gold, 0, 0, 0, .44, .244, .18, fish);
  mesh(facet, matte(0xffdf75), .08, -.103, 0, .31, .13, .152, fish);
  mesh(facet, fin, -.46, .07, 0, .21, .25, .068, fish).rotation.z = -.23;
  mesh(facet, fin, -.08, .18, 0, .22, .155, .06, fish);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x443630), .244, .071, side * .144, .049, .045, .029, fish);
    mesh(facet, fin, -.09, -.05, side * .159, .15, .069, .049, fish).rotation.z = -.34;
  }
  return fish;
}
