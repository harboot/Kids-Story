import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createHatchScene } from './hatch-scene.js';
import { createSwimScene } from './swim-scene.js';
import { createYardScene } from './yard-scene.js';
import { createMarshScene } from './marsh-scene.js';
import { createCottageScene } from './cottage-scene.js';
import { createSwansScene } from './swans-scene.js';
import { createWinterScene } from './winter-scene.js';
import { createSpringScene } from './spring-scene.js';
import { createReflectionScene } from './reflection-scene.js';
import { createHomeScene } from './home-scene.js';
import { createUglyDucklingAR } from './ar-adapter.js';
import { createUglyDucklingColoring } from './coloring.js';
import { createUglyDucklingPuzzle } from './puzzle.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  arModels: { 'full-story': createUglyDucklingAR },
  coloring: { 'full-story': createUglyDucklingColoring },
  puzzle: { 'full-story': createUglyDucklingPuzzle },
  arText: { character: 'the Ugly Duckling', place: 'Place Duckling' },
  load() {
    return { sceneFactories: [
      { id: 'hatch', build: createHatchScene },
      { id: 'swim', build: createSwimScene },
      { id: 'yard', build: createYardScene },
      { id: 'marsh', build: createMarshScene },
      { id: 'cottage', build: createCottageScene },
      { id: 'swans', build: createSwansScene },
      { id: 'winter', build: createWinterScene },
      { id: 'spring', build: createSpringScene },
      { id: 'reflection', build: createReflectionScene },
      { id: 'home', build: createHomeScene },
      createReadingScene(reading),
    ] };
  },
};
