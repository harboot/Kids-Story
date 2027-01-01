import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storyMetadata } from '../stories/catalog.js';
import { AROUND, buildScene, measurePlace } from './helpers/story-checks.mjs';

// Every scene is a piece of a big world, not a small patch of map (AGENTS.md, "Wide and rich
// places"; user, 2026-12-26). The Three Little Pigs has 10,000 to 12,000 square units of ground
// and 16,000 to 58,000 triangles of scenery round each scene.
export const WIDE = Object.freeze({ ground: 8000, around: 10000 });

// Scenes made before this rule, not measured. This list only gets shorter: take a scene out once it
// is widened. Never add one: a new scene is measured, also in one of these stories.
const OLD = Object.freeze({
  'little-mermaid': 'under-the-sea treasures birthday storm beach palace cave garden party air',
  'three-little-pigs': 'farm straw sticks bricks huff puff chase strong chimney dinner',
  'pinocchio': 'workshop alive square show treehouse playtime shore belly swim home',
  'rapunzel': 'tower song climb friend snip away fall found home',
  'aladdin': 'jewel-garden hello-genie',
  'cinderella': 'wedding',
  'malin-kundang': 'work rantau',
  'prambanan': 'garden proposal condition summon builders worry false-dawn flee statue today',
  'danau-toba': 'fishing promise home lunch nibble broken-promise warning flood lake island',
  'abc-land': 'space forest farm snow planet candy pirate bakery',
  'dinosaur-world': 'triceratops stegosaurus velociraptor ankylosaurus parasaurolophus dilophosaurus brachiosaurus spinosaurus tyrannosaurus argentinosaurus',
  'monkey-king': 'stone cave temple palace heaven mountain freed west trickster scrolls',
  'nezha': 'birth child master sea palace prince storm lotus hero festival',
  'thor': 'training missing search giant freya bride chariot feast thunder rainbow',
  'when-i-grow-up': 'firefighter doctor police pilot builder it-engineer chef farmer teacher astronaut',
  'seed-to-rice': 'seed-shop planting harvest mill warehouse road harbour market kitchen dinner',
  'egg-to-butterfly': 'egg hatch feast growing rain hanging chrysalis emerge flight circle',
  'water-drop': 'sea rising cloud wind rain roots river village waterworks home',
  'bees-and-honey': 'morning flight nectar pollen dance rain sharing fanning wax breakfast',
  'apple-journey': 'bite mouth slide stomach small-intestine blood heart brain large-intestine play',
  'newton': 'tiny-baby windmill lanterns sheep cambridge apple rainbow telescope question memories',
  'columbus': 'harbour shore idea court sail deck island reef unfair today',
  'wright-brothers': 'toy kites bicycles box camp wind first-flight circle france higher',
  'armstrong': 'first-flight model-planes airfield rocket-plane gemini moon-trainer launch eagle first-step farm',
  'nusantara': 'west-java aceh bengkulu bromo kalimantan bali sulawesi komodo papua',
});
const isOld = (story, scene) => (OLD[story] ?? '').split(' ').includes(scene);
// Truly closed places, as 'story/scene': 'why nothing can be seen outside'.
const CLOSED = Object.freeze({
  'cinderella/hearth': 'indoors (user, 2026-12-27): the old kitchen, only what its window shows',
  'cinderella/slipper': 'the parlour; the camera stays inside its eight walls, only what its door and windows show',
  'cinderella/ball': 'the round ballroom; the camera stays inside its closed walls',
  'aladdin/lamp-gone': 'indoors (user, 2026-12-26): a hall in the palace, only what its windows show',
  'jack-and-the-beanstalk/giant-kitchen': 'indoors (user, 2026-12-26): the giant’s kitchen, only what its windows show',
  'jack-and-the-beanstalk/singing-harp': 'indoors (user, 2026-12-26): the same kitchen',
  'beauty-and-the-beast/the-royal-dance': 'castle interior with ceiling and window scenery',
  'beauty-and-the-beast/a-growing-friendship': 'castle interior with ceiling and window scenery',
  'beauty-and-the-beast/the-enchanted-castle': 'castle interior with ceiling and window scenery',
  'snow-white/magic-mirror': 'closed royal chamber; only window scenery, no wide map',
  'snow-white/secret-workshop': 'closed stone room with a ceiling, the camera stays inside its cutaway; only window scenery',
  'ugly-duckling/cottage': 'indoors (user, 2026-12-26): one room, only what its window and door show',
  'robots/home': 'indoors (user, 2026-12-26): no wide map round a room, only what its windows show',
  'robots/factory': 'indoors (user, 2026-12-26): as the living room',
  'robots/warehouse': 'indoors (user, 2026-12-26): as the living room',
  'leonardo/shield': 'indoors (user, 2026-12-27): the camera stays in the room, only what its windows show',
  'leonardo/angel': 'indoors (user, 2026-12-27): as the room of the shield',
  'leonardo/supper': 'indoors (user, 2026-12-27): as the room of the shield',
  'leonardo/notebooks': 'indoors (user, 2026-12-27): as the room of the shield',
});

for (const meta of Object.values(storyMetadata)) {
  const checked = meta.scenes.map((scene, index) => ({ ...scene, index, key: `${meta.id}/${scene.id}` }))
    .filter(({ kind, key, id }) => kind !== 'reading' && !CLOSED[key] && !isOld(meta.id, id));
  if (checked.length) test(`${meta.id}: the places are wide and rich`, async () => {
    const { sceneFactories } = (await import(`../stories/${meta.id}/index.js`)).default.load();
    for (const { index, key } of checked) {
      const { loader, scene } = buildScene(sceneFactories, index);
      scene.update(1 / 60);
      const { ground, around } = measurePlace(scene.scene);
      assert.ok(ground >= WIDE.ground, `${key}: ${ground} square units of ground, at least ${WIDE.ground}`);
      assert.ok(around >= WIDE.around, `${key}: ${around} triangles of scenery beyond ${AROUND} units, at least ${WIDE.around}`);
      loader.unload();
    }
  });
}

test('the lists of places name real scenes', () => {
  for (const key of [...Object.entries(OLD).flatMap(([id, scenes]) => scenes.split(' ').map(scene => `${id}/${scene}`)), ...Object.keys(CLOSED)]) { const [id, scene] = key.split('/'); assert.ok(storyMetadata[id]?.scenes.some(entry => entry.id === scene), key); }
});
