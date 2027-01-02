// Snow White's coloring page, opened from The Complete Story (user, 2026-12-28). The whole
// castle is too fine to color on a phone, so the page draws its front in ten large parts. Play
// shows the whole castle in those colors behind the royal garden of scene 1, with its town,
// Snow White, the seven dwarfs and fireworks.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { disposeObjectTree } from '../../core/scene-loader.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { CASTLE_COLORS as C, CASTLE_Z, createRoyalCastle } from './castle.js';
import { createSnowWhite } from './characters.js';
import { DWARFS, createDwarf } from './dwarfs.js';
import { createRoyalGarden } from './garden.js';

export const COLORING_PARTS = Object.freeze(['gate', 'towers', 'walls', 'big-roofs', 'small-roofs', 'door', 'flags', 'stairs', 'hill', 'grass']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6; // seconds
const FIREWORKS = 3.2, CHEER = 2.6; // how long each action lasts
const TINTS = Object.freeze([0xffd86b, 0xff8fb4, 0x8fd8ff, 0xc9a2ff]);

// The drawing's own colors, one for each part (null stays as it is: windows and gold knobs).
const DRAWN = Object.freeze({ gate: 0xf4ead6, towers: 0xfff1dc, walls: 0xd9cbb8, 'big-roofs': 0xd9587a, 'small-roofs': 0xe8849a, door: 0x7d5644, flags: 0x5b8fd6, stairs: 0xd8c3a5, hill: 0x8c6b72, grass: 0x7fb06a });
const PARTS = new Map([...Object.entries(DRAWN).map(([part, color]) => [color, part]), [C.window, null], [C.gold, null]]);
/** The drawing's merged shapes have no names: their color says what they are. */
export function partOf(name, color, mesh) {
  const hex = shade.setRGB(...color).getHex();
  if (!PARTS.has(hex)) throw new RangeError(`Unknown castle coloring mesh: ${name} #${hex.toString(16)} (${mesh.parent.name})`);
  return PARTS.get(hex);
}
let shade = null; // one color to turn a mean linear color back into its name

/** The castle's front, few and large: the gatehouse, two towers, their walls, the stairs and the hill. */
function drawFront(THREE, figure, kit) {
  const { mesh, box, round, matte } = kit;
  const paint = Object.fromEntries(Object.entries(DRAWN).map(([part, color]) => [part, matte(color)]));
  const dark = matte(C.window), gold = matte(C.gold);
  const drum = new THREE.CylinderGeometry(1, 1, 1, 20), cone = new THREE.ConeGeometry(1, 1, 20), pyramid = new THREE.ConeGeometry(1, 1, 4);
  const add = (geometry, part, x, y, z, w, h, d) => mesh(geometry, paint[part] ?? part, x, y, z, w, h, d, figure);
  const window = (x, y, z) => { add(box, dark, x, y, z, .8, 1.1, .1); add(round, dark, x, y + .55, z, .4, .4, .06); };
  const flag = (x, y) => { add(drum, gold, x, y + .9, 0, .09, 1.8, .09); add(box, 'flags', x + 1.05, y + 1.35, 0, 2, 1.15, .1); };
  add(box, 'hill', 0, 1.4, -2, 19, 2.8, 4);
  add(box, 'grass', 0, 3.05, -1.9, 19.6, .7, 4.2);
  for (const side of [-1, 1]) {
    add(round, 'grass', side * 7.4, .9, .4, 2.1, 1.4, .8);
    add(drum, 'towers', side * 7, 7.4, -.6, 1.9, 8, 1.9);
    add(cone, 'big-roofs', side * 7, 13.9, -.6, 2.6, 5, 2.6);
    flag(side * 7, 16.2);
    window(side * 7, 8.6, 1.4);
    add(box, 'walls', side * 4, 5.6, -.8, 4.2, 4.4, .8);
    for (const x of [3.1, 4.7]) add(box, 'walls', side * x, 8.3, -.8, 1, 1.1, .8);
    add(drum, 'towers', side * 2.9, 9.6, -2.6, 1.15, 7, 1.15);
    add(cone, 'small-roofs', side * 2.9, 14.8, -2.6, 1.7, 3.6, 1.7);
  }
  add(box, 'gate', 0, 6.4, 0, 5, 6, 1.6);
  add(pyramid, 'small-roofs', 0, 11.1, 0, 3.9, 3.4, 1.4).rotation.y = Math.PI / 4;
  add(round, gold, 0, 13, 0, .35, .45, .35);
  add(box, 'door', 0, 5, .85, 2.6, 3.2, .12);
  add(drum, 'door', 0, 6.6, .85, 1.3, .12, 1.3).rotation.x = Math.PI / 2;
  add(round, gold, .6, 5.2, .95, .22, .22, .08);
  window(0, 8.6, .86);
  add(box, 'stairs', 0, 1.7, .9, 4.2, 3.4, .6);
  mergeColoredParts(THREE, figure);
}

/** The child's colors as CASTLE_COLORS; a bare part is white, like the paper. */
export function castleColors(colors) {
  const of = Object.fromEntries(COLORING_PARTS.map((part, i) => [part, colors[i] ?? 0xffffff]));
  return { gate: of.gate, wall: of.towers, side: of.walls, door: of.door, flag: of.flags, road: of.stairs,
    roofs: [of['big-roofs'], of['small-roofs'], of['small-roofs']], rock: [of.hill, of.hill, of.hill], grass: [of.grass, of.grass, of.grass] };
}

export function createCastleColoring({ THREE, reducedMotion = () => false }) {
  shade ??= new THREE.Color();
  const object = new THREE.Group(), figure = addGroup(THREE, object, 'Coloring castle figure');
  object.name = 'Coloring Castle';
  const kit = createSceneKit(THREE, figure, { flatShading: true });
  drawFront(THREE, figure, kit);
  // Play shows the whole castle instead of the drawing's front.
  const whole = addGroup(THREE, object, 'Coloring castle whole', 0, 0, CASTLE_Z);
  const hit = createHitBox(THREE, whole, { radius: 9, y: 10, name: 'Castle coloring hit area' });
  let dressed = null, dressedAs = '', set = null;
  /** Builds the castle again in these colors. */
  function dress(colors) {
    const key = JSON.stringify(colors);
    if (!set || key === dressedAs) return;
    if (dressed) { dressed.removeFromParent(); disposeObjectTree(dressed); }
    dressed = createRoyalCastle(THREE, whole, createSceneKit(THREE, whole, { flatShading: true }), { colors });
    dressed.position.set(0, 0, 0);
    // The town stands with the garden's, so only one is shown.
    dressed.userData.town.removeFromParent();
    disposeObjectTree(dressed.userData.town);
    dressedAs = key;
  }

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
    page: { height: 1200 },
    colored(colors) { dress(castleColors(colors)); },
    /** Scene 1's royal garden, with this castle in place of its own. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring royal garden');
      set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xcbe6ee, fog: [85, 115], fogColor: 0xdbe9e5, hemisphere: [0xfff3df, 0x76866c, 2.05], sun: { color: 0xffe5b7, intensity: 2.2, position: [9, 14, 7] } });
      const castle = createRoyalGarden(THREE, place, set);
      // Its town stays; the hill and everything on it is the painted one.
      const town = castle.userData.town;
      castle.removeFromParent();
      town.position.set(0, 0, CASTLE_Z);
      town.scale.copy(castle.scale);
      figure.visible = false;
      dress(castleColors([]));
      const stand = (actor, home) => Object.assign(actor, { home });
      const heroine = { x: 0, z: -7, yaw: 0, dance: false };
      const cast = createSceneKit(THREE, place); // smooth cloth and faces, as in the scenes
      people = [stand(createSnowWhite(THREE, place, cast, { ...heroine }), heroine),
        ...DWARFS.map((spec, i) => {
          const home = { x: (i < 4 ? i - 4 : i - 2) * 1.15, z: -7 + (i % 2) * .7, yaw: 0, dance: true };
          return stand(createDwarf(THREE, place, cast, spec, { ...home, celebrating: true }), home);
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
