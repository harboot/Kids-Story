// Color the story's own wooden puppet, then play with him in Geppetto's workshop.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio, LOOKS } from './characters.js';
import { buildWorkshopSet, GOLDEN, WORKSHOP_LAYOUT } from './workshop-scene.js';

export const COLORING_PARTS = Object.freeze(['wood', 'hair', 'hat', 'hat-trim', 'shirt', 'vest', 'bow', 'shorts', 'gloves', 'shoes']);
const FIRST_ACTION = 1.5, ACTION_INTERVAL = 6;
const L = WORKSHOP_LAYOUT, SPOT = L.details.rug;
const TOP = .126; // highest layer of the rag rug in createWorkshopDetails
const look = LOOKS.pinocchio;
const named = {
  Face: 'wood', Eyelid: 'wood', 'Nose peg': 'wood', 'Nose tip': 'wood', 'Ball joint': 'wood',
  skin: 'wood', warm: 'wood', forearm: 'wood', 'upper arm': 'wood', 'exposed thigh': 'wood', 'exposed shin': 'wood',
  top: 'shirt', neckline: 'shirt', waist: 'shirt', 'top hem': 'shirt', 'short sleeve': 'shirt',
  shorts: 'shorts', seat: 'shorts', 'shoe sole': 'shoes', 'shoe upper': 'shoes', 'Hat leaf': 'hat-trim',
};
export function partOf(name, _color, mesh) {
  if (named[name]) return named[name];
  const hex = mesh.material.color.getHex();
  switch (mesh.parent.name) {
    case 'Eye': return null;
    case 'Pinocchio head': return hex === look.wood ? 'wood' : null;
    case 'Carved hair': return 'hair';
    case 'Straw hat': return hex === look.hat ? 'hat' : 'hat-trim';
    case 'Glove': return 'gloves';
    case 'neck': return 'bow';
    case 'chest': case 'spine': return 'vest';
    case 'Laugh': return null;
    case 'hips': return 'shorts';
    default: throw new RangeError(`Unknown Pinocchio coloring mesh: ${name} (${mesh.parent.name})`);
  }
}

export function createPinocchioColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'Coloring Pinocchio';
  const puppet = createPinocchio({ THREE, scene: object, reducedMotion });
  puppet.update(0);
  // The drawing is deliberately front-facing, with both hands visible and away
  // from the shorts. The ordinary animation restores the rig when Play begins.
  const turn = createRigRotator(puppet.character);
  for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * .2);
  let set, geppetto, chirp, sparkles, notes, shadow, targets = [];
  let untilAction = FIRST_ACTION, noseTurn = 0;
  const at = new THREE.Vector3();
  function act() { puppet.onTap(); untilAction = ACTION_INTERVAL; }
  const noseTarget = puppet.noseTarget(() => {
    if (puppet.nose.steps >= 3) puppet.nose.pop();
    else puppet.nose.grow();
    untilAction = ACTION_INTERVAL;
  });
  return {
    object, figure: puppet.root, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    stage(scene) {
      const kit = createSceneKit(THREE, scene, { flatShading: true });
      setupSceneLighting(THREE, scene, {
        sky: GOLDEN.sky, fog: [30, 95], fogColor: GOLDEN.fog,
        hemisphere: [0xfff0d8, 0x8a7a5a, 1.8],
        sun: { color: 0xffe4b4, intensity: 2.1, position: [3, 7, 5] },
      });
      sparkles = createSparkles(THREE, scene, { count: 60 });
      notes = createMusicNotes(THREE, scene, { count: 10, color: 0x6a3a2a });
      const ctx = { THREE, scene, kit, sound() {}, sparkles, notes, reducedMotion };
      set = buildWorkshopSet(ctx);
      geppetto = createGeppetto(ctx, L.geppetto);
      chirp = createChirp(ctx, { x: -1.25, z: -.45, y: .1, yaw: .15, perch: false });
      object.position.set(SPOT.x, TOP, SPOT.z);
      puppet.update(0);
      // The rug's rings are at slightly different heights; clear the highest.
      shadow = createSoftShadow(THREE, scene, {
        radius: [.65, .41], opacity: .66, x: SPOT.x, z: SPOT.z, y: TOP + .006, name: 'Coloring Pinocchio shadow',
      });
      targets = [{ ...puppet, onTap: act }, noseTarget, { ...noseTarget, hit: puppet.nose.tip }, geppetto, chirp, ...set.targets]
        .map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      return { target: [SPOT.x, TOP + .84, SPOT.z], rise: .65, fov: 42, width: 1.9, height: 2.2, turnLimit: .65 };
    },
    pick(raycaster) { return pickStageTap(raycaster, targets, act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      // Turn a little sideways to reveal the growing nose; no relocation.
      const want = puppet.nose.steps ? 1 : 0;
      noseTurn += (want - noseTurn) * Math.min(1, dt * 3);
      puppet.travel.weight = noseTurn;
      puppet.travel.yaw = -.65;
      puppet.update(dt);
      set.update(dt); geppetto.update(dt); chirp.update(dt); sparkles.update(dt); notes.update(dt);
      puppet.root.getWorldPosition(at);
      shadow.mesh.position.x = at.x; shadow.mesh.position.z = at.z;
      shadow.setHeight(puppet.character.root.position.y / .35);
    },
  };
}
