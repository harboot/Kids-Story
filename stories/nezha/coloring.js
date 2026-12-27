// Nezha's coloring page, opened from The Complete Story (user, 2026-12-27): the hero reborn
// from the lotus, with his Fire-Tipped Spear, the Universe Ring and the Wind Fire Wheels.
// In Play he hovers in the courtyard of scene 1 with his parents, while his friend Ao Bing,
// a small dragon, circles in the sky behind him.
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { glide } from './ao-bing.js';
import { createCharacter } from './characters.js';
import { createBell, createChentang, createKoiPond, createLantern } from './chentang.js';
import { createDragon, createDragonTrack } from './dragon.js';

export const COLORING_PARTS = Object.freeze(['skin', 'hair', 'shirt', 'trousers', 'sandals', 'petals', 'leaves', 'gold', 'sash', 'ring', 'spear', 'blade', 'wheels', 'fire']);
export const COLORING_FIRST_ACTION = 1.5, COLORING_ACTION_EVERY = 6; // seconds
export const COLORING_SPOT = Object.freeze({ x: 0, z: 1.2 }); // on the broad path of the courtyard
const FLOOR = .045, HOVER = .16, RISE = .75, TURNS = 2, SPREAD = .22;
// A move: how long it lasts. 'greet' is his own tap reaction (a wave, then a hop).
const MOVES = Object.freeze({ spear: 3.8, fly: 4.6, bow: 2.8 });
const ORDER = Object.freeze(['greet', 'spear', 'fly', 'greet', 'bow']);
// Ao Bing's round, well behind Nezha and above the parents.
const LOOP = [[-3.4, 3.6, -2.4], [0, 4.4, -4.2], [3.4, 3.6, -2.4], [3, 4.2, -6], [0, 3.2, -7], [-3, 4.2, -6]];
const DRAGON_SCALE = .5;

// The humanoid's meshes have names; his costume and gear are told apart by the group they
// hang on, and then by color.
const NAMED = {
  face: 'skin', nose: 'skin', warm: 'skin', skin: 'skin', ear: 'skin', innerEar: 'skin', arm: 'skin', 'bare foot': 'skin',
  mouth: null, 'mouth corner': null, eye: null, iris: null, cream: null, eyebrow: null,
  hair: 'hair', hairLight: 'hair',
  rust: 'shirt', 'fore sleeve': 'shirt', 'upper sleeve': 'shirt', top: 'shirt', waist: 'shirt',
  cuff: 'gold', neckline: 'gold', 'top hem': 'gold',
  seat: 'trousers', thigh: 'trousers', pants: 'trousers', shin: 'trousers', 'trouser cuff': 'trousers',
  'sandal sole': 'sandals', boot: 'sandals', 'Spear blade': 'blade',
};
const GOLD = new Set([0xe9b34d, 0xefb23f, 0xf7bd56]), PINK = new Set([0xf08fa6, 0xffd9dc]), GEM = 0xd9607f;
export function partOf(name, _color, mesh) {
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  const hex = mesh.material.color.getHex(), group = mesh.parent.name;
  if (group.startsWith('Sash segment')) return GOLD.has(hex) ? 'gold' : 'sash';
  switch (group) {
    case 'Traditional hair ornaments': return GOLD.has(hex) ? 'gold' : hex === 0xc52e36 ? 'sash' : 'hair';
    case 'Universe Ring': return 'ring';
    case 'Traditional costume details': case 'leftWrist': case 'rightWrist': case 'leftAnkle': case 'rightAnkle': return 'gold';
    case 'Lotus crown': case 'Lotus collar': case 'Lotus shoulder guard': return GOLD.has(hex) ? 'gold' : 'petals';
    case 'Golden bracer': return hex === GEM ? null : 'gold';
    case 'Lotus greave': return GOLD.has(hex) ? 'gold' : 'petals';
    case 'Decorated waist': return GOLD.has(hex) ? 'gold' : 'sash';
    case 'Lotus petal skirt': return hex === GEM ? null : GOLD.has(hex) ? 'gold' : PINK.has(hex) ? 'petals' : 'leaves';
    case 'Spinning spear': return hex === 0xb5282f ? 'spear' : 'gold';
    case 'Fire tongue': return 'fire';
    case 'Turning wheel': return mesh.geometry.type === 'LatheGeometry' ? 'fire' : 'wheels';
    default: throw new RangeError(`Unknown Nezha coloring mesh: ${name} (${group})`);
  }
}

const during = (t, length) => smooth(t / .7) * smooth((length - t) / .7);

export function createNezhaColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(), kit = createSceneKit(THREE, object, { flatShading: true });
  object.name = 'Coloring Nezha';
  const hero = createCharacter(THREE, object, kit, 'nezha-hero');
  hero.hit.name = 'Nezha coloring hit area';
  hero.travel.weight = 1;
  hero.travel.ride = 1;
  hero.update(0);
  // The drawing pose: arms a little out, the spear upright.
  const turn = createRigRotator(hero.rig);
  for (const [side, sign] of [['left', 1], ['right', -1]]) turn(`${side}Shoulder`, 0, 0, sign * SPREAD);
  object.updateMatrixWorld(true);
  hero.spear.pivot.parent.getWorldQuaternion(hero.spear.pivot.quaternion).invert();

  let step = 0, move = null, clock = 0, time = 0, untilAction = COLORING_FIRST_ACTION, distance = 0;
  let shadow = null, sparkles = null, dragon = null, targets = [], life = [];
  const point = new THREE.Vector3();
  /** The next thing he does; a tap while he is busy is left alone. */
  function act() {
    if (move || hero.busy) return;
    const next = ORDER[step++ % ORDER.length];
    untilAction = COLORING_ACTION_EVERY;
    if (next === 'greet') hero.onTap();
    else { move = next; clock = 0; }
  }
  function poseHero(dt) {
    time += dt;
    if (move) { clock += dt; if (clock >= MOVES[move]) move = null; }
    const calm = reducedMotion(), amount = move ? during(clock, MOVES[move]) : 0;
    const flying = move === 'fly' && !calm ? amount : 0;
    const twirl = move === 'spear' && !calm ? span(clock, [.6, MOVES.spear - 1.2]) : 0;
    const turned = move === 'fly' && !calm ? glide(Math.min(1, clock / MOVES.fly), .3) * TURNS * Math.PI * 2 : 0;
    Object.assign(hero.travel, {
      weight: 1, ride: 1, rush: flying, yaw: turned,
      throw: move === 'spear' ? amount : 0, bow: move === 'bow' ? amount : 0, wave: move === 'fly' ? .8 * amount : 0,
    });
    hero.spear.pose(twirl > 0 && twirl < 1 ? TURNS * Math.PI * 2 * glide(twirl, .25) : 0, move === 'spear' ? smooth(span(clock, [2.4, 3])) * amount : 0);
    hero.update(dt);
    const height = HOVER + RISE * flying + (calm ? 0 : .04 * Math.sin(time * 1.7));
    hero.object.position.y = height;
    return height;
  }

  return {
    object, figure: hero.object, parts: COLORING_PARTS, partOf,
    page: { height: 1700 }, // over 1.2 million pixels, so the texture takes it at half size
    /** The courtyard of scene 1: his parents, the koi pond, the lantern, the bell, and Ao Bing. */
    stage(scene) {
      const place = addGroup(THREE, scene, 'Coloring Li Jing courtyard'), set = createSceneKit(THREE, place, { flatShading: true });
      setupSceneLighting(THREE, scene, { sky: 0xe3ecf0, fog: [26, 62], fogColor: 0xdbe7e6, hemisphere: [0xffedd1, 0x7b9280, 2.1], sun: { color: 0xffe0aa, intensity: 2.35, position: [7, 10, 5] } });
      createChentang(THREE, place, set, { estate: true });
      const sound = () => {};
      const parents = [
        createCharacter(THREE, place, set, 'li-jing', { x: -2.4, z: -.6, yaw: .42 }),
        createCharacter(THREE, place, set, 'lady-yin', { x: 2.4, z: -.6, yaw: -.42 }),
      ];
      const props = [
        createKoiPond(THREE, set, place, { x: -4.4, z: 3.6, sound }),
        createLantern(THREE, set, place, { id: 'courtyard-lantern', x: 4.5, z: 3.8, sound }),
        createBell(THREE, set, place, { x: 4.7, z: -2, sound }),
      ];
      mergeRigidParts(THREE, place);
      const round = addGroup(THREE, scene, 'Coloring Ao Bing');
      round.scale.setScalar(DRAGON_SCALE);
      const track = createDragonTrack(THREE, LOOP.map(([x, y, z]) => [x / DRAGON_SCALE, y / DRAGON_SCALE, z / DRAGON_SCALE]), { closed: true });
      dragon = createDragon(THREE, round, createSceneKit(THREE, round, { flatShading: true }), { kind: 'ao-bing', track });
      sparkles = createSparkles(THREE, scene, { count: 60, name: 'Coloring fire sparks', fog: false });

      object.position.set(COLORING_SPOT.x, 0, COLORING_SPOT.z);
      shadow = createSoftShadow(THREE, scene, { radius: [.8, .6], opacity: .55, x: COLORING_SPOT.x, y: FLOOR, z: COLORING_SPOT.z, name: 'Coloring Nezha shadow' });
      // Ao Bing has no tap area of his own; this one sits at the front of his round.
      const friend = createHitBox(THREE, scene, { radius: .9, y: 4, name: 'Coloring Ao Bing hit area' });
      friend.position.set(0, 4.2, -4.2);
      let nodding = 0;
      targets = [
        ...[...parents, ...props].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap })),
        { id: 'ao-bing', hitArea: friend, onTap: () => { nodding = 1.6; } },
      ];
      life = [...parents, ...props, sparkles, { update(dt) {
        const calm = reducedMotion();
        nodding = Math.max(0, nodding - dt);
        distance = (distance + dt * (calm ? .5 : 1.6)) % track.length;
        dragon.distance = distance;
        Object.assign(dragon.motion, { swim: calm ? .2 : .5, roll: 0, mouth: nodding > 0 ? .7 : 0, nod: .4 * Math.sin(Math.PI * nodding / 1.6), look: 0 });
        dragon.update(dt);
      } }];
      for (const one of life) one.update(0);
      poseHero(0);
      return { target: [COLORING_SPOT.x, 1.9, COLORING_SPOT.z], rise: .8, fov: 42, width: 2.8, height: 4.2, turnLimit: .7 };
    },
    pick(raycaster) { return pickStageTap(raycaster, [{ id: 'nezha', hitArea: hero.hit, onTap: act }, ...targets], act); },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      const height = poseHero(dt);
      // Little fire sparks fall from the wheels.
      if (!reducedMotion() && Math.floor(time * 6) > Math.floor((time - dt) * 6)) {
        point.set(COLORING_SPOT.x + hero.object.position.x, height + .3, COLORING_SPOT.z + hero.object.position.z);
        sparkles.emit(point, { amount: 1, spread: .5, speed: .3, size: .1, life: .8, tint: 0xffa02e });
      }
      for (const one of life) one.update(dt);
      shadow.setHeight(Math.min(1, height - HOVER));
    },
  };
}
