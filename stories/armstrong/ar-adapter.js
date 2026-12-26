// Neil Armstrong in AR (user, 2026-12-26: a rocket that launches from the floor, not too high).
// The tower lamps count, the engines light, the rocket rises a little way, hangs there and settles
// back on its pad, while a small Neil waves and the friendly Moon winks. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createRocket } from './cape.js';
import { createMoonFace } from './moon.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';

export const AR_HEIGHT = 1; // metres, from the floor to the tip of the rocket at its highest
export const AR_RISE = 4; // model units the rocket climbs (the rocket is about 17 tall)
export const AR_CYCLE = 16;
export const AR_STEPS = Object.freeze({ count: [1.5, 4.5], fire: [4.4, 5.2], up: [5.2, 8.4], down: [10, 13.4], off: [13.2, 14], cheer: [6, 9.6] });
const S = AR_STEPS, REST = 1.7;
const smooth = k => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
const ramp = (t, [a, b]) => smooth((t - a) / (b - a));
const during = (t, [a, b], edge = .7) => smooth((t - a) / edge) * smooth((b - t) / edge);
/** How far above its pad the rocket is at `t` seconds of the round. */
export const rocketLift = t => AR_RISE * (ramp(t, S.up) - ramp(t, S.down));

export function createRocketAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR Moon rocket';
  const world = addGroup(THREE, object, 'AR world');
  const kit = createSceneKit(THREE, object, { flatShading: true }), own = shapesOf(THREE, kit);
  // The pad and its red tower with the three counting lamps.
  const pad = own(addGroup(THREE, world, 'AR launch pad'));
  pad.box(0xc8c8cc, -.9, .4, 0, 8.4, .8, 6); pad.box(0x8a8e98, -.9, .86, 0, 7.6, .12, 5.2);
  const tower = own(addGroup(THREE, world, 'AR launch tower', -3.6, .9, 0));
  for (const x of [-.6, .6]) for (const z of [-.6, .6]) tower.box(0xd8452e, x, 7.5, z, .18, 15, .18);
  for (let y = 1; y < 15; y += 1.5) for (const s of [-1, 1]) { tower.box(0xd8452e, 0, y, s * .6, 1.3, .11, .11); tower.box(0xd8452e, s * .6, y, 0, .11, .11, 1.3); tower.box(0xe86a4a, 0, y + .75, s * .6, 1.85, .08, .08).rotation.z = .9 * (y % 3 < 1.5 ? 1 : -1); }
  for (const y of [5, 10]) tower.box(0xd8452e, 1.4, y, 0, 1.6, .2, .3); tower.pipe(0x8a96a2, 0, 15.8, 0, .07, .07, 1.6, 6);
  const lamps = [0, 1, 2].map(i => { const lamp = addGroup(THREE, world, `AR count lamp ${i + 1}`, -4.2, 7 + i * 2, .8); own(lamp).ball(0xffd23a, 0, 0, 0, .46); return lamp; });
  const rocket = createRocket(THREE, world, kit), flames = rocket.object.getObjectByName('Rocket flames');
  const stand = addGroup(THREE, world, 'AR stand', 2.5, .9, 2.3); stand.scale.setScalar(1.8);
  const neil = createPerson(THREE, stand, kit, 'astronaut', { yaw: -.3 });
  neil.hit.removeFromParent(); neil.hit.geometry.dispose(); neil.hit.material.dispose(); // no taps here
  // The friendly Moon beside the tip of the rocket.
  const sky = addGroup(THREE, world, 'AR Moon', 5.6, 17, -1.5); sky.scale.setScalar(.34);
  const face = createMoonFace(THREE, kit, sky, { glow: 0xfff0c0 });
  // Clouds of steam that roll out over the pad.
  const steam = Array.from({ length: 14 }, (_, i) => { const puff = addGroup(THREE, world, `AR steam ${i + 1}`); kit.mesh(new THREE.IcosahedronGeometry(1, 1), kit.matte(0xf4f6fa), 0, 0, 0, 1, 1, 1, puff); return puff; });

  let time = 0;
  function update(dt) {
    const still = reducedMotion();
    time += dt;
    const t = time % AR_CYCLE, up = rocketLift(t) * (still ? .35 : 1), fire = ramp(t, S.fire) * (1 - ramp(t, S.off));
    rocket.object.position.set(still ? 0 : .04 * Math.sin(time * 41) * fire * (1 - smooth(up / 1.5)), REST + up, 0);
    rocket.fire = .75 * fire;
    rocket.update(dt);
    // The flames never reach past the floor.
    flames.scale.y = Math.min(flames.scale.y, (REST + up - .8) / 7.4);
    lamps.forEach((lamp, i) => { const on = t >= S.count[0] + i && t < S.off[1]; lamp.scale.setScalar(on ? 1 + .15 * Math.sin(time * 12) : .4); });
    const cloud = during(t, [S.fire[0], 9], 1) + during(t, [11.6, 14.6], 1);
    steam.forEach((puff, i) => {
      const a = i / steam.length * TAU + .2, k = Math.min(1, cloud) * (.75 + .25 * Math.sin(time * 3 + i)), r = 1.8 + 1.5 * k;
      puff.position.set(Math.sin(a) * r, 1 + .5 * k, Math.cos(a) * r * .8); puff.scale.setScalar(Math.max(.001, k * (.6 + .15 * (i % 3))));
    });
    const cheer = during(t, S.cheer);
    Object.assign(neil.travel, { wave: during(t, [.4, 3.6]) + during(t, [13.6, 15.6]), cheer });
    face(during(t, [7.4, 10.6]), time, time * 6);
    neil.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, object);

  // Size the whole set by the rocket at its highest, so it never climbs above AR_HEIGHT.
  rocket.object.position.y = REST + AR_RISE; object.updateMatrixWorld(true);
  const height = new THREE.Box3().setFromObject(rocket.object.getObjectByName('Moon rocket body'), true).max.y, scale = AR_HEIGHT / height;
  rocket.object.position.y = REST;
  object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: [5.6, 4.4], x: -.6, opacity: .45, y: .004 / scale, name: 'AR rocket shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
