import { addGroup } from '../../core/geometry.js';
import { AR_FISH_LENGTH, createGoldenFishModel } from './ar-fish.js';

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

/** The golden fish as an actor of the film: the rounder model of the AR view, nose to +x. */
export function createFishActor(THREE, parent, { size = 1.5, name = 'Golden fish' } = {}) {
  const object = addGroup(THREE, parent, name), model = createGoldenFishModel(THREE, object); object.scale.setScalar(size); model.mesh.name = 'Golden fish body';
  // `flap` 0..1: from calm breathing to a strong wriggle; the body bends by `curl`.
  return { object, pose(time, { flap = 0, curl = 0 } = {}) {
    model.pose({ swim: time * (3 + 6 * flap), beat: time * (4 + 6 * flap), at(along, p) { const u = along - AR_FISH_LENGTH * .42, bend = curl * u * 2.4; p.x = -u; p.y = -curl * u * u * 2; p.z = 0; p.tx = Math.cos(bend); p.ty = Math.sin(bend); p.tz = 0; } });
  } };
}
