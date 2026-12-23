import story from '../stories/jack-and-the-beanstalk/index.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildScene, checkScaleAndTempo, visibleSize } from './helpers/story-checks.mjs';

checkScaleAndTempo(story, { scenery: /^(pail|cottage|orchard-tree|magic-pouch|cart|well|windmill|laundry|apple-basket|chickens|garden|chicken-feeder|watering-can|birdhouse|beanstalk|cottage-window|popcorn-pod|mushroom-scarecrow|sneeze-cloud|measuring-snail|worm-door|talking-boots|wide-leaf|cloud-puff|giant-door|chick-armour|hiccup-teapot|confused-sign|sleepy-bells|golden-hen|golden-egg|golden-harp|giant-teapot|diving-spoon|pepper-sneezer|cookie-parade|napkin-mouse|escape-door|flour-thief|saluting-cutlery|plate-balancing|seed-parachutes|acorn-elevator|hopping-stones|bean-stump|fallen-vine|rainbow|bouncy-cloud-\d|bean-sprout|bunting|party-table)$/, retap: true });

test('farm: Jack reads as a child next to his mother', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  try {
    const [jack, mother] = scene.tapTargets;
    assert.ok(visibleSize(jack.object) <= visibleSize(mother.object) * .94);
  } finally {
    loader.unload();
  }
});
