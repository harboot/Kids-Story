import { metadata } from './metadata.js';
import { createConditionScene } from './condition-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [{ id: 'thousand-temples', build: createConditionScene }] };
  },
};
