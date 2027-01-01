// Cinderella's coloring page, opened from The Complete Story (user, 2026-12-28): Cinderella
// in her ball gown and glass slippers. In Play she stands in the ballroom of scene 6 with the
// prince and the guests; she curtsies, waves and turns round in a shower of stars.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { hold, smooth, span } from '../../core/story-timeline.js';
import { BALLROOM, createBallroom } from './ballroom.js';
import { createGuests } from './guests.js';
import { createPerson } from './people.js';
import { addSky } from './sky.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'crown', 'gown', 'frill', 'trim', 'bodice', 'sleeves', 'gloves', 'slippers']); // at most ten; the collar is the bodice
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6.5; // seconds
const HOME = Object.freeze({ x: 0, z: .3 }), PRINCE = Object.freeze({ x: -2.1, z: -.7, yaw: .7 });
const MOVES = Object.freeze({ curtsy: 2.6, wave: 3, turn: 3.6 }), ORDER = Object.freeze(['curtsy', 'wave', 'turn']);
const SPREAD = .55; // the arms clear of the wide gown

const NAMED = {
  face: 'skin', nose: 'skin', warm: 'skin', skin: 'skin', ear: 'skin', innerEar: 'skin', arm: 'skin',
  mouth: null, 'mouth corner': null, eye: null, iris: null, cream: null, eyebrow: null,
  hair: 'hair', bun: 'hair', hairLight: 'hair',
  rust: 'sleeves', 'upper sleeve': 'sleeves', 'fore sleeve': 'gloves', cuff: 'gloves',
  top: 'bodice', waist: 'gown', neckline: 'bodice', 'top hem': 'trim',
  seat: 'gown', pants: 'gown', shin: 'gown', 'trouser cuff': 'gown', thigh: 'gown',
  'shoe sole': 'slippers', 'shoe upper': 'slippers',
};
export function partOf(name, _color, mesh) {
  const { parent } = mesh, hex = mesh.material.color.getHex();
  for (let node = parent; node; node = node.parent) {
    if (node.name === 'Glass slipper') return 'slippers';
    if (node.name === 'Ringlet') return 'hair';
    if (node.name === 'Headdress') return hex === 0x7a4526 || hex === 0x91562f ? 'hair' : hex === 0xffffff || hex === 0xf6cc58 ? 'crown' : null; // the painted face stays drawn
    if (node.name === 'Sash') return hex === 0xf6cc58 ? 'trim' : 'gown';
  }
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  if (!name) {
    if (parent.name === 'Skirt') return hex === 0xe6e4f2 ? 'gown' : hex === 0xf6cc58 ? 'trim' : 'frill';
    if (/Shoulder$/.test(parent.name)) return hex === 0xf6cc58 ? 'trim' : 'sleeves';
    if (/Elbow$/.test(parent.name)) return 'gloves';
    if (parent.name === 'hips') return 'trim';
    if (parent.name === 'chest' || parent.name === 'spine') return hex === 0xf6cc58 ? null : 'bodice'; // the gold buttons keep their color
  }
  throw new RangeError(`Unknown Cinderella coloring mesh: ${name} (${parent.name})`);
}

export function createCinderellaColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Cinderella';
  const hero = createPerson(THREE, object, kit, 'ball', {});
  hero.hit.name = 'Cinderella coloring hit area';
  const turn = createRigRotator(hero.rig);
  function pose(dt) {
    hero.update(dt);
    for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * SPREAD);
  }
  pose(0);

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, shadow = null, sparkles = null, targets = [], life = [];
  const spot = new THREE.Vector3();
  /** The next thing she does; a tap while she is busy is left alone. */
  function act() {
    if (move) return;
    move = ORDER[step++ % ORDER.length];
    if (move === 'turn' && reducedMotion()) move = 'curtsy';
    clock = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function animate(dt) {
    const before = clock;
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    hero.travel.curtsy = move === 'curtsy' ? hold(clock, [.1, 1.9], .6) : 0;
    hero.travel.wave = move === 'wave' ? hold(clock, [.1, 2.3], .6) : 0;
    pose(dt);
    hero.object.rotation.y = move === 'turn' ? Math.PI * 2 * smooth(span(clock, [.3, 3.3])) : 0;
    if (move === 'turn' && Math.floor(clock * 4) !== Math.floor(before * 4)) sparkles.emit(spot.set(HOME.x, .5, HOME.z), { amount: 6, ring: 1.1, size: .1, life: 1, tint: 0xffe08a });
  }

  return {
    object, figure: hero.object, parts: COLORING_PARTS, partOf,
    page: { height: 1500 },
    /** The royal ballroom of scene 6: the grand stairs, the prince and the guests. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring ballroom'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0x1c2458, fog: [45, 130], fogColor: 0xd8a888, hemisphere: [0xfff0da, 0xa87c78, 2.2], sun: { color: 0xffe0a8, intensity: 1.5, position: [4, 12, 8] } });
      const sky = addSky(THREE, place, { top: 0x141c50, mid: 0x26347c, horizon: 0x5a5a98, cloud: 0x5a68a8, shade: 0x161e48 });
      const hall = createBallroom(THREE, place, set, { sound() {} });
      const prince = createPerson(THREE, place, set, 'prince', PRINCE);
      const company = createGuests(THREE, place, set, { spots: BALLROOM.company, sound() {} });
      hall.guests.dance = .55;
      mergeColoredParts(THREE, place);
      object.position.set(HOME.x, 0, HOME.z);
      sparkles = createSparkles(THREE, scene, { count: 80, name: 'Coloring gown stars', fog: false });
      shadow = createSoftShadow(THREE, scene, { radius: [1.05, .8], opacity: .55, x: HOME.x, y: .02, z: HOME.z, name: 'Coloring Cinderella shadow' });
      targets = [prince, company, ...hall.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap }));
      life = [prince, company, hall, sky, sparkles];
      animate(0);
      return { target: [HOME.x, 1.2, HOME.z], rise: 1, fov: 42, width: 2.6, height: 3, turnLimit: .7 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'cinderella', hitArea: hero.hit, onTap: act }, ...targets], act); },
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
