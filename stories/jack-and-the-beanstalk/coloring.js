// The original Jack, drawn from the front and then played with on the scene 1 farm.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createCow, createPerson } from './characters.js';
import { createBirdhouse, createWateringBed } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { createFarmSet } from './farm.js';
import { FARM_LAYOUT } from './farm-scene.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'shirt', 'shorts', 'shoes', 'satchel']);
const SPOT = Object.freeze({ x: 2.2, z: 6.3 });
const COW = Object.freeze({ x: -.8, z: 2.1, yaw: .6 });
const FIRST_ACTION = 1.5, ACTION_INTERVAL = 6;
const L = FARM_LAYOUT;
const NAMED = {
  face: 'skin', nose: 'skin', skin: 'skin', warm: 'skin', ear: 'skin', innerEar: 'skin',
  arm: 'skin', 'exposed shin': 'skin', 'exposed thigh': 'skin',
  mouth: null, 'mouth corner': null, eye: null, iris: null, cream: null, eyebrow: null,
  rust: 'shirt', 'fore sleeve': 'shirt', 'upper sleeve': 'shirt', cuff: 'shirt',
  top: 'shirt', neckline: 'shirt', waist: 'shirt', 'top hem': 'shirt',
  shorts: 'shorts', seat: 'shorts', 'shoe sole': 'shoes', 'shoe upper': 'shoes',
};
export function partOf(name, _color, mesh) {
  if (mesh.userData.humanoidPart === 'hair') return 'hair';
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  if (!name && mesh.parent.name === 'chest' && [0xb37a3c, 0xe0a55c, 0xc88b42].includes(mesh.material.color.getHex())) return 'satchel';
  throw new RangeError(`Unknown Jack coloring mesh: ${name} (${mesh.parent.name})`);
}

export function createJackColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'Coloring Jack';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const jack = createPerson({ THREE, scene: object, kit, sound() {} }, 'jack', { x: 0, z: 0, yaw: 0 });
  jack.update(0);
  jack.hit.name = 'Jack coloring hit area';
  const turn = createRigRotator(jack.rig);
  // A front pose only for the drawing. Play uses the story's standing pose.
  for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * .24);
  let actors = [], props = [], targets = [], shadow;
  let untilAction = FIRST_ACTION, hop = 0;
  const at = new THREE.Vector3();
  const jump = createTapReaction({ duration: 2.3, variations: 2,
    apply(t, variation) { hop = variation ? pulse(t) ** 2 * (reducedMotion() ? .3 : 1) : 0; },
    rest() { hop = 0; },
  });
  function act() { jack.onTap(); jump.trigger(); untilAction = ACTION_INTERVAL; }
  return {
    object, figure: jack.object, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    stage(scene) {
      setupSceneLighting(THREE, scene, {
        sky: 0xb6dff0, fog: [22, 56], fogColor: 0xe2efdf,
        hemisphere: [0xfff5dc, 0xa1ac80, 1.65], sun: { color: 0xffe2ad, intensity: 1.8, position: [7, 10, 5] },
      });
      // Everything but Jack is under its own root, so batching cannot affect the
      // painted geometry. Keep the lane beyond the gate clear for a full orbit.
      const farm = new THREE.Group(); farm.name = 'Coloring Jack farm'; scene.add(farm);
      const stageKit = createSceneKit(THREE, farm, { flatShading: true });
      const ctx = { THREE, scene: farm, kit: stageKit, sound() {} };
      const layout = { ...L, jack: SPOT, cow: COW };
      const { pail, cottage, tree } = createFarmSet(ctx, layout);
      actors = [createPerson(ctx, 'mother', L.mother), createCow(ctx, COW)];
      props = [pail, cottage, tree, ...createFarmProps(ctx, layout), createWateringBed(ctx, L.watering), createBirdhouse(ctx, L.birdhouse)];
      object.position.set(SPOT.x, 0, SPOT.z);
      jack.update(0);
      for (const actor of actors) actor.update(0);
      mergeRigidParts(THREE, farm);
      shadow = createSoftShadow(THREE, scene, { radius: [.58, .44], opacity: .65, x: SPOT.x, z: SPOT.z, y: .012, name: 'Coloring Jack shadow' });
      targets = [{ ...jack, onTap: act }, ...actors, ...props].map(({ id, hit, object, onTap }) => ({ id, hitArea: hit ?? object, onTap }));
      return { target: [SPOT.x, .86, SPOT.z], rise: .85, fov: 42, width: 1.9, height: 2.35 };
    },
    pick(raycaster) { return pickStageTap(raycaster, targets, act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      jack.update(dt); jump.update(dt);
      jack.rig.root.position.y += .23 * hop;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -1.9 * hop, 0, sign * .3 * hop);
        turn(`${side}Elbow`, -.2 * hop);
        turn(`${side}Hip`, -.3 * hop); turn(`${side}Knee`, .6 * hop);
      }
      for (const actor of actors) actor.update(dt);
      for (const prop of props) prop.update(dt);
      jack.object.getWorldPosition(at);
      shadow.mesh.position.x = at.x; shadow.mesh.position.z = at.z;
      shadow.setHeight(jack.rig.root.position.y / .23);
    },
  };
}
