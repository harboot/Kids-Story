// Aladdin's coloring page, opened from The Complete Story (user, 2026-12-28): Aladdin with
// the old lamp on his hand. In Play he stands in the bazaar of scene 1 with his mother, the
// customer and the spice seller; he waves, rubs the lamp until it sparkles, and cheers.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold } from '../../core/story-timeline.js';
import { createBazaar } from './bazaar.js';
import { BAZAAR_LAYOUT } from './bazaar-scene.js';
import { createCharacter } from './cast.js';
import { createLamp } from './lamp.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'cap', 'tunic', 'trim', 'sash', 'gold', 'trousers', 'shoes', 'lamp']); // at most ten; the patches keep their color
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6.5; // seconds
const L = BAZAAR_LAYOUT, MOVES = Object.freeze({ wave: 3, rub: 3.6, cheer: 3 }), ORDER = Object.freeze(['wave', 'rub', 'cheer']);

const NAMED = {
  face: 'skin', nose: 'skin', warm: 'skin', skin: 'skin', ear: 'skin', innerEar: 'skin', arm: 'skin',
  mouth: null, 'mouth corner': null, eye: null, iris: null, cream: null, eyebrow: null,
  hair: 'hair', hairLight: 'hair',
  rust: 'tunic', 'fore sleeve': 'tunic', 'upper sleeve': 'tunic', top: 'tunic', waist: 'tunic', cuff: 'tunic',
  neckline: 'trim', 'top hem': 'trim',
  pants: 'trousers', shin: 'trousers', 'trouser cuff': 'trousers', thigh: 'trousers', seat: 'trousers',
  'shoe sole': 'shoes', 'shoe upper': 'shoes',
};
// His tunic, patches and cap have no names: where they sit and their color say what they are.
const COLORS = { 0x2c1c1a: 'hair', 0x4a3026: 'hair', 0xf08a2c: 'tunic', 0x1f9a9a: 'trim', 0xffc93c: 'gold', 0x8a3f8f: 'sash' };
export function partOf(name, _color, mesh) {
  const { parent } = mesh;
  for (let node = parent; node; node = node.parent) {
    if (node.name === 'Old lamp') return 'lamp';
    if (node.name === 'Bright face') return null;
    if (node.name === 'Stitched cap') return mesh.material.color.getHex() === 0x1f9a9a ? 'cap' : 'gold';
    if (node.name === 'Patch') return null;
    if (node.name === 'Sash end') return 'sash';
  }
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  const hex = mesh.material.color.getHex(), foot = /Ankle$/.test(parent.name);
  if (foot && hex === 0x8a3f8f) return 'shoes';
  if (hex === 0xfff0d0) return parent.name === 'chest' ? 'trim' : 'trousers';
  if (!name && Object.hasOwn(COLORS, hex)) return COLORS[hex];
  throw new RangeError(`Unknown Aladdin coloring mesh: ${name} (${parent.name})`);
}

export function createAladdinColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Aladdin';
  const hero = createCharacter(THREE, object, kit, 'aladdin', {});
  hero.hit.name = 'Aladdin coloring hit area';
  const turn = createRigRotator(hero.rig), wrist = hero.joint('rightWrist');
  const lamp = createLamp(THREE, wrist, kit);
  lamp.scale.setScalar(.6);
  const upright = new THREE.Quaternion(), above = new THREE.Quaternion();
  /** The arms stand a little out, the right one further to hold the lamp clear of his tunic. */
  function pose(dt) {
    hero.update(dt);
    const rubbing = hero.travel.rub;
    turn('leftShoulder', 0, 0, .2 * (1 - rubbing));
    turn('rightShoulder', 0, 0, -.62 * (1 - rubbing));
    // The lamp stays level whatever the arm does.
    hero.object.updateWorldMatrix(true, true);
    hero.object.getWorldQuaternion(above).invert().multiply(wrist.getWorldQuaternion(upright));
    lamp.quaternion.copy(above).invert();
    lamp.position.set(-.04, -.16, .03).applyQuaternion(lamp.quaternion);
  }
  pose(0);

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, shadow = null, sparkles = null, targets = [], life = [];
  const spot = new THREE.Vector3();
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function animate(dt) {
    const before = clock;
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    for (const name of ORDER) hero.travel[name] = move === name ? hold(clock, [.1, MOVES[name] - .7], .6) : 0;
    pose(dt);
    if (move === 'rub' && before < 1 && clock >= 1) { lamp.getWorldPosition(spot); sparkles.emit(spot, { amount: 24, sphere: 1.2, size: .09, life: 1.2, tint: 0xffe07a }); }
  }

  return {
    object, figure: hero.object, parts: COLORING_PARTS, partOf,
    page: { height: 1500 },
    /** The bazaar of scene 1: the stalls, the city and palace behind, and three of its people. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring bazaar'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xbfe4f4, fog: [48, 125], fogColor: 0xf6e2bc, hemisphere: [0xfff6e4, 0xc89a68, 2.1], sun: { color: 0xffe8bc, intensity: 2.1, position: [6, 10, 8] } });
      const sky = addSky(THREE, place, { top: 0x3f9ae4, mid: 0xa4daf4, horizon: 0xffe6b4, sun: { direction: [.45, .5, -.6], color: 0xfff4c4, size: 5 }, clouds: { color: 0xfffaf0, emissive: 0x908878 } });
      const bazaar = createBazaar(THREE, place, set, { sound() {} });
      const people = ['mother', 'customer', 'spice-seller'].map(id => createCharacter(THREE, place, set, id, { ...L[id] }));
      mergeColoredParts(THREE, place);
      sparkles = createSparkles(THREE, scene, { count: 60, name: 'Coloring lamp sparkles' });
      shadow = createSoftShadow(THREE, scene, { radius: [.7, .5], opacity: .6, y: .02, name: 'Coloring Aladdin shadow' });
      targets = [...people, ...bazaar.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [...people, bazaar, sky, sparkles];
      animate(0);
      return { target: [0, 1.2, 0], rise: 1, fov: 42, width: 2.4, height: 2.9, turnLimit: .7 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'aladdin', hitArea: hero.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      animate(dt);
      for (const one of life) one.update(dt);
      shadow.setHeight(!reducedMotion() && move === 'cheer' ? .08 : 0);
    },
  };
}
