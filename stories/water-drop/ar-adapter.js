// "The Journey of a Water Drop" in AR, opened from the last scene (The Complete Story): a small
// cloud floats over the real floor and rains on Plip and Plop, who dance (user, 2026-12-24).
// Then a rainbow grows, Plip rises into the cloud as vapour and falls down again as a drop:
// the whole water cycle in one round. Silent, no taps.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createDrop } from './drop.js';
import { createLittleCloud } from './evening-friends.js';
import { TAU, arc, chance, createInstances } from './props.js';
import { createRainbow } from './sky.js';

export const AR_CLOUD_HEIGHT = .8; // metres, from the floor to the top of the cloud
export const AR_CLOUD_CYCLE = 30; // seconds until the program starts again
/** From-to in seconds. */
export const AR_CLOUD_STEPS = Object.freeze({ wave: [1, 3], gloom: [4, 13.6], rain: [5, 13.6], arms: [6.4, 12.8], hops: Object.freeze([7, 8.6, 10.2, 11.8]), hop: .9, grow: [14, 16.2], fade: [19.6, 21.2], warm: [20.4, 21.8], vapour: [21, 22.6], rise: [22, 25], enter: [24.4, 25], shower: [25.4, 27.4], leave: [25.5, 25.9], fall: [25.9, 27.1], cheer: [27.7, 28.7] });
const S = AR_CLOUD_STEPS, CLOUD = 5.4, INSIDE = 3.9, PLIP = Object.freeze({ x: .6, z: .1, yaw: -.1 }), PLOP = Object.freeze({ x: -1.35, z: .35, yaw: .25 }), RINGS = 14, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createRainCloudAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR rain cloud';
  const kit = createSceneKit(THREE, object, { flatShading: true }), cloud = createLittleCloud(THREE, object, kit), plip = createDrop(THREE, object, kit, 'plip'), plop = createDrop(THREE, object, kit, 'plop'), rainbow = createRainbow(THREE, object, { from: [-2.2, 5.8, 0], radius: 2.2, fog: false }) /* over the cloud (user, 2026-12-24) */;
  const rings = createInstances(THREE, object, 'AR ripple', new THREE.RingGeometry(.82, 1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .7, depthWrite: false }), RINGS);
  for (const { hit } of [plip, plop]) { hit.removeFromParent(); hit.geometry?.dispose(); hit.material?.dispose?.(); } // no taps in AR, and they must not affect its size
  cloud.y = CLOUD; cloud.grow = 1;

  let clock = 0, scale = 1, small = null;
  function update(dt) {
    clock = (clock + dt) % AR_CLOUD_CYCLE; const t = clock, calm = reducedMotion(), move = calm ? 0 : 1, rain = Math.max(hold(t, S.rain, .8), hold(t, S.shower, .5)), wet = hold(t, S.arms, .9), cheer = hold(t, S.cheer, .7) * move, hops = height => S.hops.reduce((sum, at) => sum + arc(part(t, [at, at + S.hop]), height), 0) * move;
    cloud.rain = rain; cloud.gloom = hold(t, S.gloom, 1); cloud.grow = 1 + .06 * hold(t, S.gloom, 1); rainbow.show(smooth(part(t, S.grow)), smooth(part(t, S.fade)));
    const vapour = smooth(part(t, S.vapour)) * (1 - smooth(part(t, S.enter))) * move, fall = part(t, S.fall), up = INSIDE * smooth(part(t, S.rise)) * (1 - fall * fall) * move, rising = hold(t, S.rise, .8) * move, falling = hold(t, S.fall, .6) * move, size = calm ? 1 : 1 - smooth(part(t, S.enter)) + smooth(part(t, S.leave));
    plip.set({ ...PLIP, y: up + hops(.8), size: Math.max(.001, size), vapour, yaw: PLIP.yaw + TAU * smooth(part(t, S.rise)) * move, wave: hold(t, S.wave, .7), warm: .8 * hold(t, S.warm, .7), left: Math.max(.8 * wet, .5 * rising, falling, cheer), right: Math.max(.8 * wet, .5 * rising, falling, cheer), roll: .1 * wet * move * Math.sin(t * 3), open: Math.max(wet, rising, falling, cheer), squash: .16 * move * hold(t, [S.fall[1], S.fall[1] + .1], .22) });
    plop.set({ ...PLOP, y: hops(.6) + arc(part(t, [27.9, 28.7]), .7) * move, wave: hold(t, [S.wave[0] + .6, S.wave[1] + .6], .7), left: Math.max(.8 * wet, cheer), right: Math.max(.8 * wet, cheer), roll: -.1 * wet * move * Math.sin(t * 3), yaw: PLOP.yaw + .5 * hold(t, [21.4, 27], .9), open: Math.max(wet, hold(t, [22, 27], .4), cheer) });
    for (const thing of [cloud, plip, plop]) thing.update(dt);
    rings.mesh.visible = rain > .01; for (let i = 0; i < RINGS; i++) { const u = (t * 1.1 + chance(i)) % 1, a = i * 2.39996, r = 1.8 * Math.sqrt((i + .5) / RINGS); rings.put(i, [Math.sin(a) * r, .005 / scale, Math.cos(a) * r * .7], Math.max(.0001, .42 * u * rain * Math.min(1, 5 * (1 - u)))); }
    small?.setHeight(plip.pose.y / INSIDE);
  }
  update(0);
  mergeRigidParts(THREE, object);

  // The top of the cloud is 80 cm above the floor.
  object.updateMatrixWorld(true); scale = AR_CLOUD_HEIGHT / new THREE.Box3().setFromObject(object.getObjectByName('Little cloud'), true).max.y; object.scale.setScalar(scale);
  const shade = createSoftShadow(THREE, object, { radius: [2.8, 1.9], opacity: .42, y: .003 / scale, name: 'AR cloud shadow' }); shade.mesh.renderOrder = -1;
  small = createSoftShadow(THREE, object, { radius: 1.05, opacity: .5, x: PLIP.x, z: PLIP.z, y: .004 / scale, name: 'AR Plip shadow' }); createSoftShadow(THREE, object, { radius: .9, opacity: .5, x: PLOP.x, z: PLOP.z, y: .004 / scale, name: 'AR Plop shadow' });
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
