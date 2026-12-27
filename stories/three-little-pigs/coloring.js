// The three little pigs' coloring page, opened from The Complete Story (user, 2026-12-27). On
// the page they stand one above the other, so each is as wide as the screen; Play shows them
// side by side on the farm of scene 1, in the child's colors, each with their own reactions.
import { pickStageTap } from '../../core/coloring/stage-taps.js';
import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createMusicNotes, createPig, PIGS } from './characters.js';
import { buildFarm } from './farm-scene.js';
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { createColoringMeadow } from './coloring-meadow.js';

// The three pigs share the names of their parts; `wear` is the scarf, the hat or the apron,
// `things` the flute, the shovel and the band of the hat.
export const COLORING_PARTS = Object.freeze(['skin', 'snout', 'shirt', 'pants', 'shoes', 'gloves', 'wear', 'things']);
export const COLORING_PIGS = Object.freeze(['pip', 'pod', 'penny']); // from the top of the page, and from the left on the farm
export const COLORING_FIRST_ACTION = 1.2;
export const COLORING_ACTION_INTERVAL = 2.8; // from one pig's action to the next one's
const ROOM = 1.78; // from one pig's feet to the next one's, on the page
const STAGE = Object.freeze({ z: 1.7, gap: 1.05, turn: .1 });

const NAMED = {
  skin: 'skin', warm: 'skin', arm: 'skin', forearm: 'skin', 'upper arm': 'skin', 'exposed thigh': 'skin', 'exposed shin': 'skin',
  top: 'shirt', neckline: 'shirt', 'top hem': 'shirt', waist: 'shirt', cuff: 'shirt', rust: 'shirt', 'short sleeve': 'shirt', 'upper sleeve': 'shirt', 'fore sleeve': 'shirt',
  seat: 'pants', shorts: 'pants', thigh: 'pants', pants: 'pants', shin: 'pants', 'trouser cuff': 'pants',
  'shoe sole': 'shoes', 'shoe upper': 'shoes', Glove: 'gloves',
};
const looks = COLORING_PIGS.map(kind => PIGS[kind]);
const SKIN = new Set(looks.map(look => look.skin)), CHEEK = new Set(looks.map(look => look.cheek)), WEAR = new Set(looks.map(look => look.scarf ?? look.hat ?? look.apron));
const PENNY_SHORTS = parseInt(PIGS.penny.bottom.color.slice(1), 16);
/** The body's parts have names; the head and what a pig wears or holds are known by their color. */
export function partOf(name, _color, mesh) {
  if (name) {
    if (!NAMED[name]) throw new RangeError(`Unknown part of a pig: ${name}`);
    // Penny's shorts hardly show beside her apron: they are painted with her shirt, as one suit.
    if (NAMED[name] === 'pants' && mesh.material.color.getHex() === PENNY_SHORTS) return 'shirt';
    return NAMED[name];
  }
  const hex = mesh.material.color.getHex();
  if (SKIN.has(hex)) return 'skin';
  if (CHEEK.has(hex)) return 'snout';
  if (WEAR.has(hex)) return 'wear';
  if (mesh.parent.name === 'Pig head') return null; // eyes, nostrils and smile
  return hex === 0xffffff ? 'gloves' : 'things';
}

export function createThreePigsColoring({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group();
  object.name = 'Coloring Three Little Pigs';
  let farm = null, tunes = null, shadows = [];
  const shadowPoint = new THREE.Vector3();
  const notes = { emit: point => tunes?.emit(point) };
  const spots = COLORING_PIGS.map((kind, i) => addGroup(THREE, object, `${PIGS[kind].name} spot`, 0, -i * ROOM, 0));
  const pigs = COLORING_PIGS.map((kind, i) => createPig({ THREE, scene: spots[i], reducedMotion, notes }, kind, { x: 0, z: 0 }));
  for (const pig of pigs) pig.update(0);

  let untilAction = COLORING_FIRST_ACTION, turn = 0;
  function act() { pigs[turn].onTap(); turn = (turn + 1) % pigs.length; untilAction = COLORING_ACTION_INTERVAL; }
  return {
    object, figure: object, parts: COLORING_PARTS, partOf,
    page: { height: 3300, tall: 4.8 }, // three pigs high
    /** The farm of scene 1 with its animals, without Mother Pig. */
    stage(scene) {
      const kit = createSceneKit(THREE, scene, { flatShading: true });
      farm = buildFarm({ THREE, scene, kit, reducedMotion });
      tunes = createMusicNotes(THREE, scene);
      spots.forEach((spot, i) => { spot.position.set((i - 1) * STAGE.gap, 0, STAGE.z - (i === 1 ? .15 : 0)); spot.rotation.y = (1 - i) * STAGE.turn; });
      createColoringMeadow(THREE, scene, kit, spots);
      // Stage only: never part of the painted outline or texture. Shadows stay
      // on the farm floor and follow each pig as its reaction bobs up and down.
      shadows = pigs.map(pig => createSoftShadow(THREE, scene, { radius: [.62, .43], opacity: .68, y: .012, name: 'Coloring ' + pig.id + ' shadow' }));
      for (const [i, shadow] of shadows.entries()) { pigs[i].root.getWorldPosition(shadowPoint); shadow.mesh.position.x = shadowPoint.x; shadow.mesh.position.z = shadowPoint.z; }
      return { target: [0, .85, STAGE.z], rise: 1.1, fov: 45, width: 3.2, height: 3, turnLimit: .8 };
    },
    /** What the finger touches acts; anywhere else, the next pig does. Returns its id. */
    pick(raycaster) {
      return pickStageTap(raycaster, [...pigs, ...farm.targets].map(({ id, hit, onTap }) => ({ id, hitArea: hit, onTap })), act);
    },
    tap(raycaster) { const picked = this.pick(raycaster); picked.react(); return picked.id; },
    update(dt) {
      untilAction -= dt;
      if (untilAction <= 0) act();
      farm.update(dt);
      tunes.update(dt);
      for (const [i, pig] of pigs.entries()) {
        pig.update(dt);
        const shadow = shadows[i];
        pig.root.getWorldPosition(shadowPoint);
        shadow.mesh.position.x = shadowPoint.x; shadow.mesh.position.z = shadowPoint.z;
        shadow.setHeight(Math.max(0, shadowPoint.y + pig.character.root.position.y) / .3);
      }
    },
  };
}
