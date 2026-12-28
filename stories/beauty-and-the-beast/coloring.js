// The Beast's coloring page, opened from The Complete Story (user, 2026-12-28): the Beast in
// his ceremonial coat. In Play he stands in the ballroom of scene 8 with Belle; he bows,
// waves and turns round so that his medallion glitters.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { createVillagePerson } from './characters.js';
import { ballroom } from './dance-scene.js';
import { createRoyal } from './royal.js';

export const COLORING_PARTS = Object.freeze(['fur', 'muzzle', 'mane', 'horns', 'coat', 'lining', 'gold', 'jewel', 'trousers', 'boots']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6.5; // seconds
const HOME = Object.freeze({ x: 0, z: 0, yaw: 0 }), BELLE = Object.freeze({ x: 2, z: -.7, yaw: -.6 });
const MOVES = Object.freeze({ bow: 3, wave: 3, turn: 3.6 }), ORDER = Object.freeze(['bow', 'wave', 'turn']);
const SPREAD = .22; // the arms a little out for the drawing

const NAMED = {
  'Beast skull': 'fur', 'lower jaw': 'fur', skin: 'fur', arm: 'fur', 'furred paw': 'fur',
  'snout bridge': 'muzzle', 'whisker pad': 'muzzle', 'fur cheek': 'muzzle', warm: 'muzzle',
  mouth: null, 'NPC animated mouth corner': null, eyebrow: null, eye: null, iris: null, 'small fang': null, 'Beast nose': null,
  top: 'coat', 'upper sleeve': 'coat', 'fore sleeve': 'coat', rust: 'coat', cuff: 'coat', neckline: 'coat', waist: 'coat', 'top hem': 'coat',
  pants: 'trousers', shin: 'trousers', 'trouser cuff': 'trousers', thigh: 'trousers', seat: 'trousers',
  'Beast boot': 'boots', sole: 'boots',
};
// His mane, horns and coat trimmings have no names: where they sit and their color say what they are.
const BRASS = [0xcc9658, 0xf2c87d];
export function partOf(name, _color, mesh) {
  const { parent } = mesh, hex = mesh.material.color.getHex();
  // 'cream' is the shine in his eyes, his claws and the straps of his boots.
  if (name === 'cream') return mesh.userData.humanoidPart === 'foot' ? 'gold' : null;
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  if (!name) {
    if (parent.name === 'Layered Beast mane') return BRASS.includes(hex) ? 'horns' : hex === 0xc28d73 ? 'muzzle' : 'mane';
    if (/Shoulder$/.test(parent.name)) return 'mane';
    if (hex === 0x75d7ba) return 'jewel';
    if (BRASS.includes(hex)) return 'gold';
    if (/Ankle$/.test(parent.name)) return 'gold';
    if (hex === 0x662d46 || (parent.name === 'hips' && hex === 0x412b42)) return 'lining';
    if (parent.name === 'Tailored Beast coat' && hex === 0x2d5661) return 'coat';
  }
  throw new RangeError(`Unknown Beast coloring mesh: ${name} (${parent.name})`);
}

export function createBeastColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Beast';
  const beast = createRoyal(THREE, object, kit, 'beast', HOME, undefined, { ceremonial: true });
  beast.hit.name = 'Beast coloring hit area';
  const turn = createRigRotator(beast.rig);
  function pose(dt, bow = 0, wave = 0, spin = 0) {
    Object.assign(beast.travel, { weight: 1, ...HOME, yaw: spin, bow, wave });
    beast.update(dt);
    for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * SPREAD);
  }
  pose(0);

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, shadow = null, sparkles = null, targets = [], life = [];
  const spot = new THREE.Vector3();
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'turn' && reducedMotion()) move = 'bow';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function animate(dt) {
    const before = clock;
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    pose(dt, move === 'bow' ? .6 * hold(clock, [.1, 2.3], .7) : 0, move === 'wave' ? hold(clock, [.1, 2.3], .6) : 0,
      move === 'turn' ? Math.PI * 2 * smooth(span(clock, [.3, 3.3])) : 0);
    if (move === 'turn' && Math.floor(clock * 4) !== Math.floor(before * 4)) sparkles.emit(spot.set(0, 2.1, .6), { amount: 5, ring: .7, size: .1, life: 1, tint: 0xffdfa1 });
  }

  return {
    object, figure: beast.object, parts: COLORING_PARTS, partOf,
    page: { height: 1500 },
    /** The ballroom of the royal dance, with Belle beside him. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring hall'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xc3dfe3, fog: [30, 110], fogColor: 0xc2d8d9, hemisphere: [0xffedd5, 0x89987d, 1.92], sun: { color: 0xffe3bd, intensity: 1.92, position: [-7, 13, 6] } });
      const hall = ballroom(THREE, place, set, () => {});
      const belle = createVillagePerson(THREE, place, set, 'belle', BELLE, { carryBook: false });
      mergeColoredParts(THREE, place);
      sparkles = createSparkles(THREE, scene, { count: 60, name: 'Coloring medallion glimmer', fog: false });
      shadow = createSoftShadow(THREE, scene, { radius: [.85, .6], opacity: .55, y: .015, name: 'Coloring Beast shadow' });
      targets = [belle, ...hall.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [belle, sparkles];
      let time = 0;
      life.push({ update(dt) { hall.update(dt, time += dt, false); } });
      animate(0);
      return { target: [0, 1.4, 0], rise: 1, fov: 42, width: 3, height: 3.5, turnLimit: .55 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'beast', hitArea: beast.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      animate(dt);
      for (const one of life) one.update(dt);
      shadow.setHeight(0);
    },
  };
}
