import { createFirstFlightScene } from './first-flight-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';
import { createModelPlanesScene } from './model-planes-scene.js';
import { createWingsScene } from './wings-scene.js';

export default {
  ...metadata,
  translations: { id },
  load() {
    return { sceneFactories: [
      { id: 'first-flight', build: createFirstFlightScene },
      { id: 'model-planes', build: createModelPlanesScene },
      { id: 'airfield', build: createWingsScene },
    ] };
  },
};
