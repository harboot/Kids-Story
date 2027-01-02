// Miko's coloring page, opened from The Complete Story (user, 2027-01-02): he stands as he was
// born, arms a little out and his tail curled up beside him. In Play he is in the mango clearing
// of scene 1 with Lulu and Koko, and by himself or when he is tapped he waves, jumps for joy and
// floats on the fairy's wings.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createMonkey, PALETTES } from './characters.js';
import { createGrove } from './grove.js';
import { createButterflies, LIGHTS } from './land.js';

export const COLORING_PARTS = Object.freeze(['head', 'face', 'ears', 'body', 'belly', 'arms', 'hands', 'legs', 'feet', 'tail']); // at most ten
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6.5; // seconds
const MOVES = Object.freeze({ wave: 3, joy: 2.8, fly: 5 }), ORDER = Object.freeze(Object.keys(MOVES));
const SPOT = Object.freeze([0, 0, 1.2]), UP = .7; // where he stands in the clearing, and how high he floats

// His meshes are named by what they are; only the head, ears and chest mix skin and fur. His eyes,
// brows, nose, mouth and rosy cheeks keep their own colors.
const MESHES = Object.freeze({ 'Hips fur': 'body', 'Upper arm': 'arms', 'Lower arm': 'arms', Palm: 'hands', Thigh: 'legs', Shin: 'legs', Sole: 'feet', 'Tail fur': 'tail' });
const FEATURES = new Set(['Eyeball', 'Brow hair', 'Nose tip', 'Smile paint']);
export function coloringPartOf(THREE) {
  const { face, inner } = PALETTES.miko, tone = new THREE.Color();
  const is = (color, hex) => tone.set(hex).toArray().every((v, i) => Math.abs(v - color[i]) < 1e-3);
  return (name, color) => {
    if (MESHES[name]) return MESHES[name];
    if (FEATURES.has(name)) return null;
    if (name === 'Skull') return is(color, face) ? 'face' : is(color, 0xf3a98a) ? null : 'head';
    if (name === 'Ear shell') return is(color, face) || is(color, inner) ? 'ears' : 'head';
    if (name === 'Chest fur') return is(color, face) ? 'belly' : 'body';
    throw new RangeError(`Unknown coloring mesh ${name}`);
  };
}

export function createMikoColoring({ THREE }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Miko';
  const figure = addGroup(THREE, object, 'Miko to color');
  const miko = createMonkey(THREE, figure, kit, { id: 'miko', name: 'Miko' });
  miko.hit.name = 'Miko coloring hit area';
  miko.update(0);
  // The drawing pose: limbs apart, and the tail out to one side, curling up. Play eases out of it.
  for (const { side, shoulder } of miko.arms) shoulder.rotation.set(-.1, 0, side * .6);
  for (const { side, hip } of miko.legs) hip.rotation.set(0, 0, side * .17);
  miko.body.getObjectByName('Tail base').rotation.y = -1.3;
  for (let i = 0; i < 11; i++) miko.body.getObjectByName(`Tail link ${i}`).rotation.set(i ? .24 : -.1, 0, 0);

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, shadow = null, targets = [], life = [];
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function animate(dt) {
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    const { state } = miko, flying = move === 'fly';
    miko.idle();
    state.wave = move === 'wave' ? hold(clock, [0, MOVES.wave - .6], .5) : 0;
    state.joy = move === 'joy' ? hold(clock, [0, MOVES.joy - .6], .4) : 0;
    state.wings = flying ? hold(clock, [0, MOVES.fly - .6], .8) : 0;
    state.hover = flying ? hold(clock, [.6, MOVES.fly - 1.2], .6) : 0;
    state.y = flying ? UP * smooth(hold(clock, [.6, MOVES.fly - .8], 1.2)) : 0;
    miko.update(dt);
    shadow?.setHeight(miko.object.position.y);
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf: coloringPartOf(THREE),
    smooth: [...COLORING_PARTS], // each part is one round shape
    soften: 3, // CSS px: his round shapes run into each other
    page: { height: 1300 },
    /** The clearing of scene 1: the two mango trees, the stream, and his friends. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring grove'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, LIGHTS.morning);
      object.position.set(...SPOT);
      const grove = createGrove(THREE, place, { sound() {}, fruit: [1.9, 1.6] });
      const friends = [
        createMonkey(THREE, place, set, { id: 'lulu', name: 'Lulu', x: -2.4, z: .1, size: .74, palette: PALETTES.lulu, bow: 0xff7fa8, yaw: .45, phase: .8 }),
        createMonkey(THREE, place, set, { id: 'koko', name: 'Koko', x: 2.4, z: 0, size: .78, palette: PALETTES.koko, yaw: -.45, phase: 2.1 }),
      ];
      const butterflies = createButterflies(THREE, place, { x: 2.6, y: 1.5, z: 1 });
      shadow = createSoftShadow(THREE, scene, { radius: [.65, .55], opacity: .55, y: .02, name: 'Coloring Miko shadow' });
      shadow.mesh.position.x = SPOT[0];
      shadow.mesh.position.z = SPOT[2];
      life = [...friends, ...grove.trees, grove.mangoes, butterflies];
      targets = life.filter(thing => thing.onTap).map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      animate(0);
      return { target: [SPOT[0], 1.25, SPOT[2]], rise: .9, fov: 42, width: 3, height: 3.8, turnLimit: .7 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'miko', hitArea: miko.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      animate(dt);
      for (const one of life) one.update(dt);
    },
  };
}
