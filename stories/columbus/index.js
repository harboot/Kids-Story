import { createReadingScene } from '../../core/story-reading.js';
import { createShipAR } from './ar-adapter.js';
import { createCourtScene } from './court-scene.js';
import { createHarbourScene } from './harbour-scene.js';
import { createIdeaScene } from './idea-scene.js';
import id from './lang/id.js';
import { closing, metadata } from './metadata.js';
import { reading } from './reading.js';
import { createDeckScene } from './deck-scene.js';
import { createIslandScene } from './island-scene.js';
import { createReefScene } from './reef-scene.js';
import { createUnfairScene } from './unfair-scene.js';
import { createTodayScene } from './today-scene.js';
import { createSailScene } from './sail-scene.js';
import { createShoreScene } from './shore-scene.js';

export default {
  ...metadata,
  translations: { id },
  // AR opens from the closing page only: the Santa María rocking on the floor.
  arModels: { 'full-story': createShipAR },
  arText: { character: 'the ship', place: 'Place Ship' },
  load() {
    return { sceneFactories: [
      { id: 'harbour', build: createHarbourScene },
      { id: 'shore', build: createShoreScene },
      { id: 'idea', build: createIdeaScene },
      { id: 'court', build: createCourtScene },
      { id: 'sail', build: createSailScene },
      { id: 'deck', build: createDeckScene },
      { id: 'island', build: createIslandScene },
      { id: 'reef', build: createReefScene },
      { id: 'unfair', build: createUnfairScene },
      { id: 'today', build: createTodayScene },
      createReadingScene(reading, closing),
    ] };
  },
};
