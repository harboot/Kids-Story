import { metadata } from './metadata.js';
import { createPromiseScene } from './promise-scene.js';
import { createLunchScene } from './lunch-scene.js';
import { createBrokenPromiseScene } from './broken-promise-scene.js';
import { createLakeScene } from './lake-scene.js';
import { createStoryScene } from '../../core/story-scene.js';
import { reading } from './reading.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'promise', build: createPromiseScene },
      { id: 'lunch', build: createLunchScene },
      { id: 'broken-promise', build: createBrokenPromiseScene },
      { id: 'lake', build: createLakeScene },
      { id: 'full-story', build: ({ scene }) =>
        createStoryScene({ ...metadata.scenes[4], renderScene: scene }).complete({ reading }) },
    ] };
  },
};
