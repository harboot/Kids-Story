import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createProposalScene } from './proposal-scene.js';
import { createConditionScene } from './condition-scene.js';

import { createSummonScene } from './summon-scene.js';
import { createMidnightScene } from './midnight-scene.js';

import { createDawnScene } from './dawn-scene.js';

import { createFinaleScene } from './finale-scene.js';

export default {
  ...metadata,
  load() {
    return { sceneFactories: [
      { id: 'proposal', build: createProposalScene },
      { id: 'condition', build: createConditionScene },
      { id: 'summon', build: createSummonScene },
      { id: 'midnight-builders', build: createMidnightScene },
      { id: 'false-dawn', build: createDawnScene },
      { id: 'thousandth-temple', build: createFinaleScene },
      createReadingScene(reading),
    ] };
  },
};
