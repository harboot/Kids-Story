// Leonardo in AR, opened from the closing page: he sits on his chair and paints at his
// easel. The portrait appears little by little, he stops to look, turns to wave his
// brush, and her smile widens. Silent and automatic; only he, the chair and the easel
// (user, 2026-12-26).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createPerson } from './people.js';
import { createPortrait } from './portrait.js';
import { shapesOf } from './props.js';

export const AR_SCALE = .4; // metres for one unit of the model
export const AR_CYCLE = 18;
export const AR_STEPS = Object.freeze({ paint: [.5, 6], look: [6, 8], more: [8, 10.5], wave: [11, 14.5], smile: [11.5, 16], fresh: 16.8 });
export const AR_PLACES = Object.freeze({ leonardo: Object.freeze({ x: -.6, z: 0, yaw: 1.7 }), easel: Object.freeze({ x: .75, z: .25, yaw: -.6 }) });
const S = AR_STEPS, P = AR_PLACES;
const smooth = k => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
/** 1 inside [a, b], easing in and out over `edge` seconds, all inside the window. */
const within = (t, [a, b], edge = .7) => smooth((t - a) / edge) * smooth((b - t) / edge);

export function createLeonardoAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR painter';
  const world = addGroup(THREE, object, 'AR world', -.2, 0, -.1), kit = createSceneKit(THREE, object, { flatShading: true });
  const unlink = thing => { thing.hit.removeFromParent(); thing.hit.geometry.dispose(); thing.hit.material.dispose(); return thing; }; // no taps here, and it must not affect the size

  const man = unlink(createPerson(THREE, world, kit, 'maestro', { ...P.leonardo }));
  man.seated = true;
  // His chair.
  const chair = shapesOf(THREE, kit)(addGroup(THREE, world, 'AR chair', P.leonardo.x, 0, P.leonardo.z, P.leonardo.yaw));
  chair.box(0x8a3a4a, 0, .47, -.08, .9, .12, .76); for (const x of [-.37, .37]) for (const z of [-.4, .24]) chair.box(0x6a4428, x, .21, z, .09, .42, .09);
  chair.box(0x6a4428, -.37, .95, -.44, .08, .9, .08); chair.box(0x6a4428, .37, .95, -.44, .08, .9, .08); chair.box(0x8a3a4a, 0, 1.18, -.44, .74, .38, .07);
  const easel = unlink(createPortrait(THREE, world, kit, { ...P.easel }));
  easel.object.scale.setScalar(.8);
  // The brush stays in his right hand.
  const brush = shapesOf(THREE, kit)(addGroup(THREE, man.joint('rightWrist'), 'AR brush'));
  brush.pipe(0xb98250, 0, -.02, .16, .022, .022, .42, 6).rotation.x = Math.PI / 2; brush.ball(0xc8606a, 0, -.02, .4, .04, .04, .07);
  const head = man.joint('head'), chest = man.joint('chest');

  let time = 0;
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    time += step * (reducedMotion() ? .5 : 1);
    const t = time % AR_CYCLE, turned = within(t, S.wave, .9);
    Object.assign(man.travel, { weight: 1, x: P.leonardo.x, z: P.leonardo.z, yaw: P.leonardo.yaw,
      paint: Math.max(within(t, S.paint), within(t, S.more)), nod: within(t, S.look, .6), wave: turned });
    man.update(step);
    // Over his shoulder to whoever is watching.
    head.rotation.order = 'YXZ'; head.rotation.y -= 1.05 * turned; chest.rotation.y -= .4 * turned;
    // The first time she appears bit by bit; before each new turn she fades to begin again.
    easel.painted = smooth((t - 1) / 8.5) * (1 - smooth((t - S.fresh) / 1));
    easel.smile = within(t, S.smile, 1.2);
    easel.update(step);
  }
  update(0);
  mergeRigidParts(THREE, object);
  object.scale.setScalar(AR_SCALE);
  createSoftShadow(THREE, object, { radius: [1.5, .9], opacity: .4, y: .004 / AR_SCALE, name: 'AR painter shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
