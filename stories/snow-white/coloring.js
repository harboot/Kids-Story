// Snow White's coloring page, opened from The Complete Story (user, 2026-12-28): the royal
// castle on its hill. In Play it stands behind the royal garden of scene 1, with its town,
// Snow White and the seven dwarfs; its flags wave and fireworks burst over the towers.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { CASTLE_COLORS as C, CASTLE_Z, createRoyalCastle } from './castle.js';
import { createSnowWhite } from './characters.js';
import { DWARFS, createDwarf } from './dwarfs.js';
import { createRoyalGarden } from './garden.js';

export const COLORING_PARTS = Object.freeze(['walls', 'side-walls', 'trim', 'roofs', 'pink-roofs', 'red-roofs', 'gold', 'flags', 'door', 'road', 'water', 'rock', 'grass']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6; // seconds
const FIREWORKS = 3.2, CHEER = 2.6; // how long each action lasts
const TINTS = Object.freeze([0xffd86b, 0xff8fb4, 0x8fd8ff, 0xc9a2ff]);

const PARTS = new Map([[C.wall, 'walls'], [C.side, 'side-walls'], [C.trim, 'trim'], [C.window, null], [C.gold, 'gold'], [C.flag, 'flags'], [C.door, 'door'], [C.road, 'road'], [C.water, 'water'], [C.foam, 'water'],
  [C.roofs[0], 'roofs'], [C.roofs[1], 'pink-roofs'], [C.roofs[2], 'red-roofs'], ...C.rock.map(color => [color, 'rock']), ...C.grass.map(color => [color, 'grass'])]);
let shade = null; // one color to turn a mean linear color back into its name
/** The castle's merged shapes have no names: their color says what they are. The windows stay dark. */
export function partOf(name, color, mesh) {
  const hex = shade.setRGB(...color).getHex();
  if (!PARTS.has(hex)) throw new RangeError(`Unknown castle coloring mesh: ${name} #${hex.toString(16)} (${mesh.parent.name})`);
  return PARTS.get(hex);
}

export function createCastleColoring({ THREE, reducedMotion = () => false }) {
  shade ??= new THREE.Color();
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring castle figure');
  object.name = 'Coloring Castle';
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  createRoyalCastle(THREE, figure, kit, { drawing: true });
  const hit = createHitBox(THREE, figure, { radius: 9, y: 10, name: 'Castle coloring hit area' });

  let step = 0, move = null, clock = 0, untilAction = COLORING_FIRST_ACTION, burst = 0;
  let sparkles = null, shadow = null, people = [], targets = [], life = [];
  const spot = new THREE.Vector3();
  /** The next thing that happens; a tap while it is busy is left alone. */
  function act() {
    if (move) return;
    move = step++ % 2 ? 'cheer' : 'fireworks';
    clock = 0;
    burst = 0;
    untilAction = COLORING_ACTION_EVERY;
  }
  function pose(dt) {
    if (move) { clock += dt; if (clock >= (move === 'fireworks' ? FIREWORKS : CHEER)) move = null; }
    // Fireworks, one burst after another on alternate sides of the tallest tower.
    if (move === 'fireworks' && sparkles && !reducedMotion() && clock >= burst * .5 && burst < 6) {
      spot.set((burst % 2 ? 1 : -1) * (3 + burst), 17 + (burst % 3) * 2, CASTLE_Z + 3);
      sparkles.emit(spot, { amount: 18, sphere: 2.6, size: .45, life: 1.3, tint: TINTS[burst % TINTS.length] });
      burst++;
    }
    const glad = move === 'cheer' ? hold(clock, [.1, CHEER - .7], .6) : 0;
    for (const one of people) Object.assign(one.travel, { weight: 1, x: one.home.x, z: one.home.z, yaw: one.home.yaw, wave: glad, dance: one.home.dance ? glad : 0 });
  }

  return {
    object, figure, parts: COLORING_PARTS, partOf,
    page: { height: 1600 },
    /** Scene 1's royal garden, with this castle in place of its own. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring royal garden'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xcbe6ee, fog: [85, 115], fogColor: 0xdbe9e5, hemisphere: [0xfff3df, 0x76866c, 2.05], sun: { color: 0xffe5b7, intensity: 2.2, position: [9, 14, 7] } });
      const castle = createRoyalGarden(THREE, place, set);
      // Its town stays; the hill and everything on it is the painted one.
      const town = castle.userData.town;
      castle.removeFromParent();
      town.position.set(0, 0, CASTLE_Z);
      town.scale.copy(castle.scale);
      object.position.set(0, 0, CASTLE_Z);
      const stand = (actor, home) => Object.assign(actor, { home });
      const heroine = { x: 0, z: -7, yaw: 0, dance: false };
      people = [stand(createSnowWhite(THREE, place, set, { ...heroine }), heroine),
        ...DWARFS.map((spec, i) => {
          const home = { x: (i < 4 ? i - 4 : i - 2) * 1.15, z: -7 + (i % 2) * .7, yaw: 0, dance: true };
          return stand(createDwarf(THREE, place, set, spec, { ...home, celebrating: true }), home);
        })];
      // Each friend keeps its own joints and hit area; the still parts of the place are joined.
      mergeColoredParts(THREE, place);
      place.add(town);
      sparkles = createSparkles(THREE, scene, { count: 130, name: 'Coloring castle fireworks' });
      shadow = createSoftShadow(THREE, scene, { radius: [14, 11], opacity: .45, x: 0, y: .02, z: CASTLE_Z, name: 'Coloring castle shadow' });
      targets = people.map(one => ({ id: one.id, hitArea: one.hit, onTap: () => one.onTap() }));
      life = [...people, sparkles];
      pose(0);
      return { target: [0, 9, CASTLE_Z + 4], rise: 7, fov: 48, width: 24, height: 24, turnLimit: .4 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [...targets, { id: 'castle', hitArea: hit, onTap: act }], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      pose(dt);
      for (const one of life) one.update(dt);
      shadow.setHeight(0);
    },
  };
}
