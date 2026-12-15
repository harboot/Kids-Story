import { metadata } from './metadata.js';
import { createConditionScene } from './condition-scene.js';

import { createMidnightScene } from './midnight-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [{ id: 'thousand-temples', build: createConditionScene }, { id: 'midnight-builders', build: createMidnightScene }] };
  },
};
