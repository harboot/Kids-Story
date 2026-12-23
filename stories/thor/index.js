import { metadata } from './metadata.js';
import { createTrainingScene } from './training-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'training', build: createTrainingScene },
    ] };
  },
};
