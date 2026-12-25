import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createInstances, createReaction, lambert } from './props.js';

// What Isaac built: a model windmill, and a treadwheel joined to it by a long wooden shaft,
// so that a running mouse can turn the sails.
export const WHEEL = Object.freeze({ radius: 1.25, hub: 1.45 });

export function createModelMill(THREE, scene, kit, { x, z, yaw = 0, wheelAt, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Model windmill', x, 0, z, yaw);
  const wood = matte(0xb07a48), dark = matte(0x6b432a), cloth = matte(0xfaf0dc), red = matte(0xc4523c);
  mesh(new THREE.CylinderGeometry(.42, .68, 1.9, 8), wood, 0, 1.1, 0, 1, 1, 1, object); mesh(box, dark, 0, .09, 0, 1.6, .18, 1.6, object);
  for (const y of [.55, 1.15, 1.75]) mesh(new THREE.TorusGeometry(.64 - (y - .2) * .137, .025, 5, 8).rotateX(Math.PI / 2), dark, 0, y, 0, 1, 1, 1, object);
  mesh(box, dark, 0, .45, .62, .3, .5, .05, object); mesh(box, cloth, 0, 1.35, .53, .22, .22, .05, object);
  mesh(new THREE.ConeGeometry(.56, .62, 8), red, 0, 2.36, 0, 1, 1, 1, object); mesh(new THREE.CylinderGeometry(.07, .07, .4, 8).rotateX(Math.PI / 2), dark, 0, 2.1, .52, 1, 1, 1, object);
  const sails = addGroup(THREE, object, 'Model sails', 0, 2.1, .74);
  for (let i = 0; i < 4; i++) { const arm = addGroup(THREE, sails, 'Sail', 0, 0, 0); arm.rotation.z = i * Math.PI / 2; mesh(box, dark, 0, .66, 0, .07, 1.3, .05, arm); mesh(box, cloth, .19, .78, -.02, .3, .98, .02, arm); for (let j = 0; j < 4; j++) mesh(box, wood, .19, .33 + j * .3, 0, .34, .035, .03, arm); }
  mesh(round, red, 0, 0, .04, .12, .12, .09, sails);
  const hit = createHitBox(THREE, object, { y: 1.8, radius: 1.3, name: 'Model windmill hit area' });
  const react = createReaction(() => sound('whirl'));

  // The treadwheel on its stand, open toward the reader.
  const stand = addGroup(THREE, scene, 'Wheel stand', wheelAt[0], 0, wheelAt[1]), W = WHEEL;
  mesh(box, dark, 0, .06, -.5, 1.8, .12, .5, stand); for (const s of [-1, 1]) mesh(box, dark, s * .42, W.hub / 2, -.5, .12, W.hub + .1, .12, stand).rotation.z = s * .5 * .9;
  const wheel = addGroup(THREE, stand, 'Treadwheel', 0, W.hub, 0);
  for (const rim of [-.34, .34]) mesh(new THREE.TorusGeometry(W.radius, .055, 6, 36), wood, 0, 0, rim, 1, 1, 1, wheel);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; mesh(box, i % 2 ? wood : matte(0xc89058), Math.sin(a) * (W.radius + .02), Math.cos(a) * (W.radius + .02), 0, .24, .05, .74, wheel).rotation.z = -a; }
  for (let i = 0; i < 6; i++) { const spoke = mesh(box, dark, 0, 0, -.38, .07, W.radius * 2, .05, wheel); spoke.rotation.z = i / 6 * Math.PI; }
  mesh(new THREE.CylinderGeometry(.14, .14, .16, 12).rotateX(Math.PI / 2), red, 0, 0, -.42, 1, 1, 1, wheel);
  // The shaft from the wheel's hub to the windmill, with a pulley at each end.
  const left = x, right = wheelAt[0], back = wheelAt[1] - .72;
  mesh(new THREE.CylinderGeometry(.05, .05, right - left, 8).rotateZ(Math.PI / 2), dark, (left + right) / 2, W.hub, back);
  const pulleys = [left, right].map(px => { const pulley = addGroup(THREE, scene, 'Pulley', px, W.hub, back); mesh(new THREE.TorusGeometry(.19, .05, 6, 18), red, 0, 0, 0, 1, 1, 1, pulley); for (let i = 0; i < 2; i++) mesh(box, wood, 0, 0, 0, .05, .36, .05, pulley).rotation.z = i * Math.PI / 2; return pulley; });
  mesh(box, dark, (left + right) / 2, W.hub / 2, back - .08, .12, W.hub, .12);

  // Leaves and streaks that show the wind.
  const leaves = createInstances(THREE, scene, 'Wind leaves', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xe0a43c, { emissive: 0x402008 }), 26);
  let angle = 0, turned = 0, time = 0, gust = 0;
  return {
    target: { id: 'windmill', object, hit, onTap: react.onTap },
    wheel,
    /** How much of a gust a tap on the windmill has made, 0..1. */
    get gust() { return gust; },
    /** `wind` 0..1 blows the sails; `run` 0..1 is the mouse in the wheel. */
    update(dt, { wind, run }) {
      gust = react.step(dt); time += dt;
      const blown = Math.max(wind, gust), spin = Math.max(blown * 2.4, run * 2.8);
      angle -= spin * dt; turned -= Math.max(run * 1.9, blown * .5) * dt;
      sails.rotation.z = angle; wheel.rotation.z = turned; for (const pulley of pulleys) pulley.rotation.z = turned;
      for (let i = 0; i < 26; i++) { const u = (i * .618 + time * (.16 + .02 * (i % 4))) % 1, swell = Math.sin(Math.PI * u); leaves.put(i, [-9 + 18 * u, .8 + (i % 7) * .48 + .3 * Math.sin(time * 2 + i), -3.5 + (i * 2.3) % 7], [.11 * blown * swell + .0001, .03 * blown * swell + .0001, .07 * blown * swell + .0001], [time * 3 + i, i, time * 2]); }
    },
    reset() { react.reset(); angle = turned = time = gust = 0; sails.rotation.z = wheel.rotation.z = 0; for (const pulley of pulleys) pulley.rotation.z = 0; },
  };
}
