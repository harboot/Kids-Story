// The Monkey King's coloring page, opened from The Complete Story (user, 2026-12-27): Sun
// Wukong in his hero clothes with the golden staff. In Play he stands on the meadow of
// Flower Fruit Mountain (scene 1) with the mountain monkeys, and by himself or when he is
// tapped he somersaults, twirls his staff, scratches his head, waves and takes a kung fu stance.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { smooth } from '../../core/story-timeline.js';
import { createHero } from './characters.js';
import { createCrane, createDeer } from './critters.js';
import { addMountainDecor } from './decor.js';
import { createMonkeyGroup } from './monkeys.js';
import { createFlowerFruitMountain, createRainbow, MOUNTAIN_LAYOUT, waterfallTarget } from './mountain.js';
import { addMonkeySky } from './sky.js';
import { createMagicStone } from './stone.js';
import { STONE_LAYOUT } from './stone-scene.js';

export const COLORING_PARTS = Object.freeze(['fur', 'face', 'gold', 'coat', 'trim', 'scarf', 'skirt', 'trousers', 'boots', 'staff']); // at most ten; the staff's ends are gold
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6; // seconds
export const COLORING_SPOT = Object.freeze({ x: -.8, z: 2.4 }); // on the grass before the opened stone
const SPREAD = .24; // arms held out a little for the drawing
// A move: how long it lasts and what his body does. 'flip' is his own tap reaction (a
// somersault first, then scratching his head with a giggle).
const MOVES = Object.freeze({ twirl: 3.6, wave: 3, kungfu: 3.4 });
const ORDER = Object.freeze(['flip', 'twirl', 'flip', 'wave', 'kungfu']);

// The humanoid's meshes have names; his own head, clothes and staff are told apart by the
// group they hang on and their color.
const NAMED = {
  skin: 'fur', warm: 'fur', arm: 'fur',
  rust: 'coat', 'fore sleeve': 'coat', 'upper sleeve': 'coat', cuff: 'coat', top: 'coat', neckline: 'coat', waist: 'coat', 'top hem': 'coat',
  seat: 'trousers', thigh: 'trousers', pants: 'trousers', shin: 'trousers', 'trouser cuff': 'trousers',
  'boot upper': 'boots', sole: 'boots', cream: 'boots', 'Monkey smile': null,
};
const GOLD = 0xf2bd3e, RUBY = 0xd8283a, FUR = 0xc8893a, DEEP = 0x8a5524;
export function partOf(name, _color, mesh) {
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  const hex = mesh.material.color.getHex(), group = mesh.parent.name, shape = mesh.geometry.type;
  switch (group) {
    case 'Monkey eye': return null;
    case 'Monkey ear': return hex === FUR ? 'fur' : 'face';
    case 'Monkey head':
      if (shape === 'ConeGeometry') return 'fur'; // the tufts along his cheeks
      if (hex === FUR) return 'fur';
      if (hex === 0x3a2418 || hex === DEEP) return null; // nose and brows
      return 'face';
    case 'Golden headband': return hex === RUBY ? null : 'gold';
    case 'Tail link': case 'Staff fist': return 'fur';
    case 'Staff shaft': return hex === 0x9e1f24 ? 'staff' : 'gold';
    case 'Scarf tail': case 'Scarf link': return hex === GOLD ? null : 'scarf'; // small gold bits keep their color
    case 'neck': return 'scarf';
    case 'Sash end': return hex === GOLD ? null : 'trim';
    case 'chest': case 'hips': case 'leftElbow': case 'rightElbow': case 'leftKnee': case 'rightKnee':
      if (group === 'hips' && shape === 'ConeGeometry') return null; // the tiger's stripes
      if (hex === RUBY) return null;
      if (hex === GOLD) return 'gold';
      if (hex === 0xe8902e || hex === 0xfbe9c0) return 'skirt';
      if (hex === 0xf2c230) return 'coat';
      return 'trim';
    default: throw new RangeError(`Unknown Wukong coloring mesh: ${name} (${group})`);
  }
}

const during = (t, length) => smooth(t / .8) * smooth((length - t) / .8);

export function createMonkeyKingColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Monkey King';
  const hero = createHero(THREE, object, kit, 'wukong');
  hero.hit.name = 'Wukong coloring hit area';
  const { staff } = hero.props;
  // The drawing pose: arms out, the staff still upright with its foot on the ground.
  const turn = createRigRotator(hero.rig);
  for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * SPREAD);
  object.updateMatrixWorld(true);
  hero.grip.getWorldQuaternion(staff.object.quaternion).invert();
  staff.carry(staff.object.getWorldPosition(new THREE.Vector3()).y - .02, 1);

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, shadow = null, targets = [], life = [];
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move || hero.busy) return;
    let next = ORDER[step++ % ORDER.length];
    if (next === 'flip' && reducedMotion()) next = 'wave';
    untilAction = COLORING_ACTION_EVERY;
    if (next === 'flip') hero.onTap();
    else { move = next; clock = 0; }
  }
  function poseHero(dt) {
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    const amount = move ? during(clock, MOVES[move]) : 0;
    Object.assign(hero.travel, {
      wave: move === 'wave' ? amount : 0, hold: move === 'twirl' ? amount : 0, kungfu: move === 'kungfu' ? amount : 0,
    });
    staff.twirl(move === 'twirl' && !reducedMotion() && clock > .6 && clock < MOVES.twirl - 1 ? 1 : 0);
    hero.update(dt);
  }

  return {
    object, figure: hero.object, parts: COLORING_PARTS, partOf,
    page: { height: 1400 },
    /** The meadow of scene 1: the opened stone, the waterfall, peach trees and the monkeys. */
    stage(scene) {
      const place = new THREE.Group(); place.name = 'Coloring Flower Fruit Mountain'; scene.add(place);
      const set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, {
        sky: 0xcfe8f0, fog: [24, 80], fogColor: 0xdcecee,
        hemisphere: [0xfff4dc, 0x6f8a5a, 2.05],
        sun: { color: 0xfff0c8, intensity: 2, position: [8, 10, 6] },
      });
      addMonkeySky(THREE, place, { top: 0x6fb2e6, horizon: 0xf3e4c8, clouds: 0xfff6ea, sun: { direction: [.6, .35, .5], color: 0xfff2c0, size: 4.5 } });
      const mountain = createFlowerFruitMountain(THREE, place, set);
      const decor = addMountainDecor(THREE, place, set, MOUNTAIN_LAYOUT);
      const pool = MOUNTAIN_LAYOUT.pool, rainbow = createRainbow(THREE, place, { x: pool.x, z: pool.z + .4, radius: 3.2 });
      const [sx, sz] = STONE_LAYOUT.stone;
      const stone = createMagicStone(THREE, place, set, { x: sx, z: sz, ledge: STONE_LAYOUT.ledge, sound() {} });
      stone.pose({ glow: .15, crack: 1, open: 1 });
      const [cx, cz, cyaw] = STONE_LAYOUT.crane, [dx, dz, dyaw] = STONE_LAYOUT.deer;
      const crane = createCrane(THREE, place, set, { x: cx, z: cz, yaw: cyaw });
      const deer = createDeer(THREE, place, set, { x: dx, z: dz, yaw: dyaw });
      const monkeys = STONE_LAYOUT.monkeys.map(group => createMonkeyGroup(THREE, place, set, { ...group, name: 'Monkeys' }));
      mergeRigidParts(THREE, place);

      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      shadow = createSoftShadow(THREE, scene, { radius: [.62, .48], opacity: .62, x: COLORING_SPOT.x, y: .016, z: COLORING_SPOT.z, name: 'Coloring Wukong shadow' });
      targets = [
        ...monkeys.map(group => ({ id: group.id, hitArea: group.hit, onTap: group.onTap })),
        { id: crane.id, hitArea: crane.hit, onTap: crane.onTap },
        { id: deer.id, hitArea: deer.hit, onTap: deer.onTap },
        { id: 'waterfall', hitArea: waterfallTarget(THREE, mountain.waterfall, () => {}).hit, onTap: () => rainbow.trigger() },
        ...mountain.peaches.map((tree, i) => ({ id: `peach-tree-${i + 1}`, hitArea: tree.hit, onTap: tree.onTap })),
      ];
      life = [mountain, decor, rainbow, stone, crane, deer, ...monkeys.map(group => ({ update(dt) { group.update(dt, { walk: 0, look: 0 }); } }))];
      poseHero(0);
      return { target: [COLORING_SPOT.x, .95, COLORING_SPOT.z], rise: .8, fov: 42, width: 2.2, height: 2.5, turnLimit: .7 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'wukong', hitArea: hero.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      for (const one of life) one.update(dt);
      poseHero(dt);
      shadow.setHeight(Math.min(1, Math.max(0, hero.body.position.y)));
    },
  };
}
