import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createMorningScene } from './morning-scene.js';
import { createProposalScene } from './proposal-scene.js';
import { createConditionScene } from './condition-scene.js';

import { createSummonScene } from './summon-scene.js';
import { createMidnightScene } from './midnight-scene.js';

import { createWorryScene } from './worry-scene.js';
import { createDawnScene } from './dawn-scene.js';

import { createFleeScene } from './flee-scene.js';
import { createFinaleScene } from './finale-scene.js';
import { createTodayScene } from './today-scene.js';
import { createPrambananAR } from './ar-adapter.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createPrambananAR },
  arText: { character: 'Prambanan', place: 'Place Prambanan' },
  load() {
    return { sceneFactories: [
      { id: 'garden', build: createMorningScene },
      { id: 'proposal', build: createProposalScene },
      { id: 'condition', build: createConditionScene },
      { id: 'summon', build: createSummonScene },
      { id: 'builders', build: createMidnightScene },
      { id: 'worry', build: createWorryScene },
      { id: 'false-dawn', build: createDawnScene },
      { id: 'flee', build: createFleeScene },
      { id: 'statue', build: createFinaleScene },
      { id: 'today', build: createTodayScene },
      createReadingScene(reading),
    ] };
  },
};
