import { metadata } from './metadata.js';
import { createFreyaScene } from './freya-scene.js';
import { createGiantScene } from './giant-scene.js';
import { createMissingScene } from './missing-scene.js';
import { createSearchScene } from './search-scene.js';
import { createTrainingScene } from './training-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'training', build: createTrainingScene },
      { id: 'missing', build: createMissingScene },
      { id: 'search', build: createSearchScene },
      { id: 'giant', build: createGiantScene },
      { id: 'freya', build: createFreyaScene },
    ] };
  },
};
