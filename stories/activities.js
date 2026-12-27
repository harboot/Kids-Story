// Which stories offer AR and coloring, and the scene that opens for it: read by the two lists on
// the homepage without loading a story. tests/story-activities.test.mjs keeps it equal to each
// story's own `arModels` and `coloring` (index.js).
const last = 'full-story';
export const storyActivities = Object.freeze({
  ar: Object.freeze({
    'little-mermaid': last, 'three-little-pigs': last, pinocchio: last, 'jack-and-the-beanstalk': last, rapunzel: last,
    'ugly-duckling': last, aladdin: last, cinderella: last, 'snow-white': last,
    'malin-kundang': last, 'danau-toba': last, prambanan: last, 'monkey-king': last, nezha: last, thor: last,
    'dinosaur-world': 'triceratops', 'when-i-grow-up': 'firefighter', robots: 'home', nusantara: 'west-java', electricity: 'hydropower', // a model per scene
    'seed-to-rice': last, 'egg-to-butterfly': last, 'water-drop': last, 'apple-journey': last, 'bees-and-honey': last, 'good-habits': last,
    newton: last, columbus: last, leonardo: last, 'wright-brothers': last, edison: last, armstrong: last,
  }),
  coloring: Object.freeze({
    'little-mermaid': last, 'three-little-pigs': last, pinocchio: last, 'jack-and-the-beanstalk': last, rapunzel: last, 'ugly-duckling': last,
    'monkey-king': last, nezha: last, thor: last,
    'when-i-grow-up': 'firefighter',
  }),
});
