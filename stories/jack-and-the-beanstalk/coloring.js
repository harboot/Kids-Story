// The Giant (user, 2026-12-28: paint him, not Jack), drawn from the front and then
// played with on the bridge before his castle above the clouds.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createPerson } from './characters.js';
import { BRIDGE_HEIGHT, createCloudCastle } from './cloud-castle.js';
import { createGoldenHen } from './kitchen-treasures.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'shirt', 'vest', 'trousers', 'boots']);
const SPOT = Object.freeze({ x: -.18, z: .5 });
const HEN = Object.freeze({ x: .74, z: 2.05 });
const SCALE = 1.3;
const FIRST_ACTION = 1.5, ACTION_INTERVAL = 6;
const NAMED = {
  face: 'skin', nose: 'skin', skin: 'skin', warm: 'skin', ear: 'skin', innerEar: 'skin', arm: 'skin', 'Giant cheek': 'skin',
  mouth: null, 'mouth corner': null, eye: null, iris: null, eyebrow: null,
  'Giant beard': 'hair', 'Giant mustache': 'hair', 'Giant hair': 'hair',
  'giant shirt': 'shirt', 'giant belly': 'shirt', 'giant seat hem': 'shirt', 'upper sleeve': 'shirt', rust: 'shirt', 'fore sleeve': 'shirt', cuff: 'shirt',
  'Giant vest': 'vest', seat: 'trousers', thigh: 'trousers', pants: 'trousers', shin: 'trousers', 'trouser cuff': 'trousers',
  'boot upper': 'boots', sole: 'boots', 'giant belt': 'boots', boot: 'boots', gold: 'boots', 'Giant wristband': 'boots',
};
export function partOf(name, _color, mesh) {
  if (mesh.userData.humanoidPart === 'hair') return 'hair';
  // The eyes' glints stay white; the same name on a boot is its lace.
  if (name === 'cream') return mesh.parent.name.endsWith('Ankle') ? 'boots' : null;
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  throw new RangeError(`Unknown Giant coloring mesh: ${name} (${mesh.parent.name})`);
}

export function createGiantColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'Coloring Giant';
  const kit = createSceneKit(THREE, object, { flatShading: true });
  const giant = createPerson({ THREE, scene: object, kit, sound() {} }, 'giant', { x: 0, z: 0, yaw: 0 });
  giant.update(0);
  giant.hit.name = 'Giant coloring hit area';
  const turn = createRigRotator(giant.rig);
  // A front pose only for the drawing. Play uses the story's standing pose.
  for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * .2);
  let props = [], targets = [], shadow, castle;
  let untilAction = FIRST_ACTION, hop = 0, time = 0;
  const at = new THREE.Vector3();
  const jump = createTapReaction({ duration: 2.3, variations: 2,
    apply(t, variation) { hop = variation ? pulse(t) ** 2 * (reducedMotion() ? .3 : 1) : 0; },
    rest() { hop = 0; },
  });
  function act() { giant.onTap(); jump.trigger(); untilAction = ACTION_INTERVAL; }
  return {
    object, figure: giant.object, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    stage(scene) {
      setupSceneLighting(THREE, scene, {
        sky: 0xa8d6ef, fog: [24, 72], fogColor: 0xc6e0ef,
        hemisphere: [0xfff4e2, 0xacbcc7, 1.78], sun: { color: 0xffe2ad, intensity: 1.7, position: [6, 12, 8] },
      });
      // Everything but the Giant is under its own root, so batching cannot affect him.
      const home = new THREE.Group(); home.name = 'Coloring Giant home'; scene.add(home);
      const stageKit = createSceneKit(THREE, home, { flatShading: true });
      castle = createCloudCastle(THREE, home, stageKit, () => {});
      const { hen, henTap } = createGoldenHen(THREE, home, stageKit, () => {}, { x: HEN.x, y: BRIDGE_HEIGHT, z: HEN.z });
      hen.rotation.y = -.5;
      hen.scale.setScalar(.68);
      props = [castle.doorTap, henTap];
      giant.object.scale.setScalar(SCALE);
      object.position.set(SPOT.x, BRIDGE_HEIGHT, SPOT.z);
      giant.update(0);
      castle.update(0);
      mergeRigidParts(THREE, home);
      shadow = createSoftShadow(THREE, scene, { radius: [.78, .6], opacity: .6, x: SPOT.x, z: SPOT.z, y: BRIDGE_HEIGHT + .012, name: 'Coloring Giant shadow' });
      targets = [{ ...giant, onTap: act }, ...props].map(({ id, hit, object, onTap }) => ({ id, hitArea: hit ?? object, onTap }));
      return { target: [SPOT.x, BRIDGE_HEIGHT + 1.22, SPOT.z], rise: 1, fov: 42, width: 2.3, height: 3.2 };
    },
    pick(raycaster) { return pickStageTap(raycaster, targets, act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      time += dt;
      untilAction -= dt;
      if (untilAction <= 0) act();
      giant.update(dt); jump.update(dt);
      giant.rig.root.position.y += .17 * hop;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -1.6 * hop, 0, sign * .35 * hop);
        turn(`${side}Elbow`, -.3 * hop);
        turn(`${side}Hip`, -.25 * hop); turn(`${side}Knee`, .5 * hop);
      }
      castle?.update(time);
      for (const prop of props) prop.update(dt);
      giant.object.getWorldPosition(at);
      shadow.mesh.position.x = at.x; shadow.mesh.position.z = at.z;
      shadow.setHeight(giant.rig.root.position.y / .17);
    },
  };
}
