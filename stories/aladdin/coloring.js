// Aladdin's coloring page, opened from The Complete Story: the Genie of the Lamp floating over
// his old lamp (user, 2026-12-29: the genie instead of Aladdin). In Play he is in the bazaar of
// scene 1, and by himself or when he is tapped he waves, laughs, bows and cheers.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createBazaar } from './bazaar.js';
import { BAZAAR_LAYOUT } from './bazaar-scene.js';
import { createCharacter } from './cast.js';
import { createGenie } from './genie.js';
import { createLamp } from './lamp.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['skin', 'chest', 'hands', 'beard', 'hat', 'gold', 'tail', 'lamp']); // at most ten
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6.5; // seconds
const L = BAZAAR_LAYOUT;
const MOVES = Object.freeze({ wave: 3, laugh: 2.6, bow: 2.8, cheer: 3 }), ORDER = Object.freeze(['wave', 'laugh', 'bow', 'cheer']);
// He floats over his lamp: its foot on the ground, his smoke tail down to the spout.
const SIZE = .85, HIPS = Object.freeze([0, 1.5, 0]), LAMP_SIZE = 1.1;
const SPOUT = Object.freeze([0, .4 * LAMP_SIZE, 0]);

// His meshes have no names: the group they hang on and their color say what they are. His
// eyes, mouth and jewels keep their own colors.
const SKIN = 0xa264e0, LIGHT = 0xc490f4, GOLD = 0xffc93c, CLOUD = 0xfff4ff;
export function partOf(name, _color, mesh) {
  if (name === 'Genie tail') return 'tail';
  for (let node = mesh.parent; node; node = node.parent) {
    if (node.name === 'Old lamp') return 'lamp';
    if (node.name === 'Genie eye' || node.name === 'Genie mouth') return null;
  }
  const hex = mesh.material.color.getHex(), group = mesh.parent.name;
  if (hex === SKIN) return 'skin';
  if (hex === LIGHT) return group === 'Genie elbow' ? 'hands' : group === 'Genie head' ? 'skin' : 'chest';
  if (hex === CLOUD) return 'beard';
  if (hex === GOLD) return group === 'Lamp lid hat' ? 'hat' : 'gold';
  return null;
}

export function createAladdinColoring({ THREE }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Genie';
  const figure = addGroup(THREE, object, 'Genie with lamp');
  const genie = createGenie(THREE, figure, kit);
  genie.hit.name = 'Genie coloring hit area';
  Object.assign(genie, { hips: [...HIPS], spout: [...SPOUT], size: SIZE, smoke: 0 }); // his tail is the painted one
  // One smooth tail to color, from the spout up into his belly.
  const foot = (SPOUT[1] - HIPS[1]) / SIZE;
  const outline = [[.03, foot], [.1, foot + .2], [.19, foot + .5], [.31, foot + .85], [.47, -.05], [.46, .1]];
  const tail = kit.mesh(new THREE.LatheGeometry(outline.map(([r, y]) => new THREE.Vector2(r, y)), 22),
    new THREE.MeshLambertMaterial({ color: SKIN, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, genie.object);
  tail.name = 'Genie tail';
  const lamp = createLamp(THREE, figure, kit);
  lamp.scale.setScalar(LAMP_SIZE);
  lamp.position.x = -.56 * LAMP_SIZE; // the tip of its spout is under him
  genie.update(0);

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, shadow = null, sparkles = null, targets = [], life = [];
  const spot = new THREE.Vector3(...SPOUT);
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
    sparkles?.emit(spot, { amount: 24, sphere: 1.2, size: .09, life: 1.2, tint: 0xffe07a });
  }
  function animate(dt) {
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    for (const name of ORDER) genie.pose[name] = move === name && clock < MOVES[name] - .7 ? 1 : 0;
    genie.update(dt);
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    smooth: ['beard', 'tail'], // many puffs of cloud are one shape to color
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
      shadow = createSoftShadow(THREE, scene, { radius: [.7, .5], opacity: .6, y: .02, name: 'Coloring Genie shadow' });
      targets = [...people, ...bazaar.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [...people, bazaar, sky, sparkles];
      animate(0);
      return { target: [0, 1.9, 0], rise: .8, fov: 42, width: 3, height: 4.4, turnLimit: .7 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'genie', hitArea: genie.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      animate(dt);
      for (const one of life) one.update(dt);
    },
  };
}
