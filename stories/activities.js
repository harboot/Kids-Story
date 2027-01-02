// Which stories offer AR, coloring and puzzles, and the scene that opens for each: read by the
// homepage lists without loading a story. tests/story-activities.test.mjs keeps them equal to each
// story's own `arModels`, `coloring` and `puzzle` (index.js).
const last = 'full-story';
export const storyActivities = Object.freeze({
  ar: Object.freeze({
    'beauty-and-the-beast': last,
    'little-mermaid': last, 'three-little-pigs': last, pinocchio: last, 'jack-and-the-beanstalk': last, rapunzel: last,
    'ugly-duckling': last, aladdin: last, cinderella: last, 'beauty-and-the-beast': last, 'snow-white': last,
    'malin-kundang': last, 'danau-toba': last, prambanan: last, 'monkey-king': last, nezha: last, thor: last,
    'dinosaur-world': 'triceratops', 'when-i-grow-up': 'firefighter', robots: 'home', nusantara: 'west-java', electricity: 'hydropower', // a model per scene
    'abc-land': last, 'seed-to-rice': last, 'egg-to-butterfly': last, 'water-drop': last, 'apple-journey': last, 'bees-and-honey': last, 'good-habits': last, 'flying-monkey': last,
    newton: last, columbus: last, leonardo: last, 'wright-brothers': last, edison: last, armstrong: last,
  }),
  puzzle: Object.freeze({
    'little-mermaid': last, 'three-little-pigs': last, pinocchio: last, 'jack-and-the-beanstalk': last, rapunzel: last, 'ugly-duckling': last, aladdin: last, cinderella: last, 'beauty-and-the-beast': last, 'snow-white': last,
  }),
  coloring: Object.freeze({
    'little-mermaid': last, 'three-little-pigs': last, pinocchio: last, 'jack-and-the-beanstalk': last, rapunzel: last, 'ugly-duckling': last,
    'monkey-king': last, nezha: last, thor: last, aladdin: last, cinderella: last, 'beauty-and-the-beast': last, 'beauty-and-the-beast': last,
    'when-i-grow-up': 'firefighter',
    'snow-white': last,
  }),
});
// How many AR models and drawings a story has, where it is more than one: the label on its card
// in those lists. The same test keeps these equal to the story's own lists.
export const storyCounts = Object.freeze({
  ar: Object.freeze({ 'dinosaur-world': 10, 'when-i-grow-up': 10, robots: 10, nusantara: 10, electricity: 6 }),
  coloring: Object.freeze({ 'when-i-grow-up': 10 }),
  puzzle: Object.freeze({}),
});
