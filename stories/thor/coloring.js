// Thor's coloring page, opened from The Complete Story (user, 2026-12-27): Thor with
// Mjolnir. In Play he stands in the practice ring of scene 1 with Thrud, Magni and the
// goats; he calls the lightning, laughs, and throws the hammer round the ring.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createEagles, createGoat, createRavens } from './animals.js';
import { createAsgard, createStoneStack } from './asgard.js';
import { HAMMER_TIP, createHammerFlight } from './hammer.js';
import { createFolk } from './people.js';
import { addAsgardSky, createThunder } from './sky.js';
import { createThor } from './thor.js';
import { FLIGHT_PATH, FLIGHT_TIME, STACK_AT, TRAINING_LAYOUT } from './training-scene.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'tunic', 'gold', 'trousers', 'boots', 'fur', 'belt', 'gloves', 'hammer']); // at most ten; the gems keep their color
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 7; // seconds
const SPREAD = .22, HANG = 2.55; // arms a little out for the drawing; the hammer's angle in his fist (thor.js)
const L = TRAINING_LAYOUT;
// A move: how long it lasts. In 'throw' the hammer leaves his hand at RELEASE.
const RELEASE = 1.6;
const MOVES = Object.freeze({ raise: 3.6, throw: RELEASE + FLIGHT_TIME + 1.2, laugh: 2.6 });
const ORDER = Object.freeze(['raise', 'throw', 'laugh']);

const NAMED = {
  face: 'skin', nose: 'skin', warm: 'skin', skin: 'skin', ear: 'skin', innerEar: 'skin', arm: 'skin', 'grip palm': 'skin',
  mouth: null, 'mouth corner': null, eye: null, iris: null, cream: null, eyebrow: null,
  mustache: 'hair', hair: 'hair', 'long hair': 'hair',
  rust: 'tunic', 'fore sleeve': 'tunic', 'upper sleeve': 'tunic', top: 'tunic', waist: 'tunic',
  cuff: 'gold', neckline: 'gold', 'top hem': 'gold',
  seat: 'trousers', thigh: 'trousers', pants: 'trousers', shin: 'trousers', 'trouser cuff': 'trousers',
  'boot upper': 'boots', sole: 'boots',
};
// His beard, clothes and hammer have no names: their color says what they are.
const COLORS = {
  0xc4481c: 'hair', 0xdd6a2c: 'hair', 0x2b7d88: 'tunic', 0x1f5c66: 'tunic', 0xe8b23c: 'gold', 0xf3e4c4: 'gold',
  0x8c6a4a: 'fur', 0xb4926a: 'fur', 0x6a3d22: 'belt', 0x5a3420: 'belt', 0x8e99a6: 'gloves', 0x66717e: 'gloves',
  0x58c0d8: null, 0xb4c0cc: 'hammer', 0x7a4526: 'hammer', 0x4e2a18: 'hammer',
};
export function partOf(name, _color, mesh) {
  if (name === 'cream' && mesh.userData.humanoidPart === 'foot') return 'boots';
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  const hex = mesh.material.color.getHex();
  const part = !name && COLORS[hex];
  if (part === undefined || part === false) throw new RangeError(`Unknown Thor coloring mesh: ${name} (${mesh.parent.name})`);
  return part;
}

export function createThorColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Thor';
  const thor = createThor(THREE, object, kit);
  thor.hit.name = 'Thor coloring hit area';
  const { hammer } = thor, grip = hammer.held.parent;
  // The drawing pose: arms a little out, the hammer hanging straight down.
  const turn = createRigRotator(thor.rig);
  thor.rig.reset();
  for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * SPREAD);
  grip.rotation.x = Math.PI;

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, heading = 0, stride = 0;
  let shadow = null, sparkles = null, thunder = null, flight = null, stacks = [], targets = [], life = [];
  const tip = new THREE.Vector3(), spot = new THREE.Vector3();
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move || flight.active) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'throw' && reducedMotion()) move = 'laugh';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function poseHero(dt) {
    const before = clock;
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    const T = thor.travel, throwing = move === 'throw', r = clock - RELEASE;
    const p = flight.position;
    // He turns on the spot after the hammer, with small steps.
    const want = throwing && r >= 0 && r < FLIGHT_TIME ? Math.atan2(p.x - L.thor.x, p.z - L.thor.z) : 0;
    const next = turnToward(heading, want, dt, 2.5), turned = dt > 0 ? Math.abs(next - heading) / dt : 0;
    heading = next;
    stride += Math.max(-1.6 * dt, Math.min(1.6 * dt, Math.min(.4, turned * .22) - stride));
    Object.assign(T, {
      weight: 1, x: L.thor.x, z: L.thor.z, yaw: heading, walk: stride,
      windup: throwing ? smooth(span(r, [-1.35, -.55])) * (1 - smooth(span(r, [-.35, .15]))) : 0,
      cast: throwing ? smooth(span(r, [-.35, .15])) * (1 - smooth(span(r, [.4, 1.2]))) : 0,
      reach: throwing ? smooth(span(r, [FLIGHT_TIME - 1, FLIGHT_TIME - .2])) * (1 - smooth(span(r, [FLIGHT_TIME + .1, FLIGHT_TIME + .9]))) : 0,
      raise: move === 'raise' ? hold(clock, [.2, 2.8], .8) : 0,
      laugh: move === 'laugh' ? hold(clock, [.1, 2.3], .6) : 0,
    });
    thor.update(dt);
    if (throwing && before < RELEASE && clock >= RELEASE) flight.start();
    flight.update(dt);
    thunder.cloud = move === 'raise' ? hold(clock, [.1, 3], .7) : 0;
    thunder.bolt = move === 'raise' ? hold(clock, [1.1, 1.9], .25) : 0;
    hammer.held.updateWorldMatrix(true, false);
    hammer.held.localToWorld(tip.set(0, HAMMER_TIP, 0));
    thunder.aim(tip);
    thunder.update(dt);
    if (move === 'raise' && before < 1.2 && clock >= 1.2) sparkles.emit(tip, { amount: 16, sphere: 1.5, size: .1, life: .9, tint: 0xbfe8ff });
    STACK_AT.forEach((at, i) => { if (flight.passed(at)) { stacks[i].knock(); spot.set(stacks[i].x, 1.6, stacks[i].z); sparkles.emit(spot, { amount: 10, spread: .6, speed: 1.1, tint: 0xffd87a }); } });
  }

  return {
    object, figure: thor.object, parts: COLORING_PARTS, partOf,
    page: { height: 1700 }, // over 1.2 million pixels, so the texture takes it at half size
    /** The practice ring of scene 1: his golden hall, his children, the goats and the stone stacks. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring Asgard'), set = createSceneKit(THREE, place, { flatShading: true });
      const lights = setupSceneLighting(THREE, scene, { sky: 0xbfe0f4, fog: [34, 105], fogColor: 0xe6eef2, hemisphere: [0xfff6e4, 0x7c8c66, 2.1], sun: { color: 0xffedc4, intensity: 2.2, position: [7, 11, 8] } });
      const sky = addAsgardSky(THREE, place, { top: 0x3f8fdc, mid: 0x9fd2f2, horizon: 0xfdeacb, sun: { direction: [.62, .42, -.66], color: 0xfff2c0, size: 4.4 } });
      const asgard = createAsgard(THREE, place, set, { sound() {} });
      const children = ['thrud', 'magni'].map(id => createFolk(THREE, place, set, id, { ...L[id] }));
      const goats = L.goats.map(({ id, ...at }) => createGoat(THREE, place, set, id, at));
      const ravens = createRavens(THREE, place, set, { x: -8, z: 5.6, yaw: 1.9 }), eagles = createEagles(THREE, place);
      stacks = L.stacks.map(([x, z], i) => createStoneStack(THREE, place, set, { id: `stones-${i + 1}`, x, z }));
      mergeColoredParts(THREE, place);
      thunder = createThunder(THREE, scene, lights, { x: L.thor.x, z: L.thor.z });
      sparkles = createSparkles(THREE, scene, { count: 60, name: 'Coloring hammer sparks' });

      grip.rotation.x = HANG;
      // The hammer that flies wears the same paint as the one in his hand.
      hammer.held.children.forEach((mesh, i) => { const twin = hammer.flying.children[i]; twin.geometry = mesh.geometry; twin.material = mesh.material; });
      flight = createHammerFlight(THREE, hammer, FLIGHT_PATH, { duration: FLIGHT_TIME });
      shadow = createSoftShadow(THREE, scene, { radius: [.85, .65], opacity: .6, x: L.thor.x, y: .02, z: L.thor.z, name: 'Coloring Thor shadow' });
      targets = [...children, ...goats, ...stacks, ravens, ...asgard.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [...children, ...goats, ...stacks, ravens, eagles, asgard, sky, sparkles];
      poseHero(0);
      return { target: [L.thor.x, 1.45, L.thor.z], rise: .8, fov: 42, width: 2.4, height: 3.3, turnLimit: .7 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'thor', hitArea: thor.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      poseHero(dt);
      for (const one of life) one.update(dt);
      shadow.setHeight(0);
    },
  };
}
