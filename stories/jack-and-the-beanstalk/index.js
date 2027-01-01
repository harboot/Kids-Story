import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createFarmScene } from './farm-scene.js';
import { createMagicBeansScene } from './magic-beans-scene.js';

import { createBeanstalkScene } from './beanstalk-scene.js';

import { createAboveCloudsScene } from './above-clouds-scene.js';

import { createGiantKitchenScene } from './giant-kitchen-scene.js';

import { createSingingHarpScene } from './singing-harp-scene.js';

import { createCloudRunScene } from './cloud-run-scene.js';

import { createDownBeanstalkScene } from './down-beanstalk-scene.js';

import { createFallingBeanstalkScene } from './falling-beanstalk-scene.js';
import { createHappyHomeScene } from './happy-home-scene.js';
import { createGiantColoring } from './coloring.js';
import { createJackPuzzle } from './puzzle.js';
import { createBeanstalkAR } from './ar-adapter.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  puzzle: { 'full-story': createJackPuzzle },
  coloring: { 'full-story': createGiantColoring },
  arModels: { 'full-story': createBeanstalkAR },
  arText: { character: 'the beanstalk', place: 'Place Beanstalk' },
  load() {
    return {
      sceneFactories: [
        { id: 'farm', build: createFarmScene },
        { id: 'magic-beans', build: createMagicBeansScene },
        { id: 'beanstalk', build: createBeanstalkScene },
        { id: 'above-clouds', build: createAboveCloudsScene },
        { id: 'giant-kitchen', build: createGiantKitchenScene },
        { id: 'singing-harp', build: createSingingHarpScene },
        { id: 'cloud-run', build: createCloudRunScene },
        { id: 'down-beanstalk', build: createDownBeanstalkScene },
        { id: 'falling-beanstalk', build: createFallingBeanstalkScene },
        { id: 'happy-home', build: createHappyHomeScene },
        createReadingScene(reading),
      ],
    };
  },
};
