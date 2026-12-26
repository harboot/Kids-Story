import { createFirstFlightScene } from './first-flight-scene.js';
import { createGeminiScene } from './gemini-scene.js';
import { createLaunchScene } from './launch-scene.js';
import { createEagleScene } from './eagle-scene.js';
import { createFirstStepScene } from './first-step-scene.js';
import { createRocketAR } from './ar-adapter.js';
import { createFarmScene } from './farm-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';
import { createModelPlanesScene } from './model-planes-scene.js';
import { createRocketScene } from './rocket-scene.js';
import { createTrainerScene } from './trainer-scene.js';
import { createWingsScene } from './wings-scene.js';

export default {
  ...metadata,
  translations: { id },
  // AR opens from the last scene: a rocket that launches low over the floor.
  arModels: { farm: createRocketAR },
  arText: { character: 'the rocket', place: 'Place Rocket' },
  load() {
    return { sceneFactories: [
      { id: 'first-flight', build: createFirstFlightScene },
      { id: 'model-planes', build: createModelPlanesScene },
      { id: 'airfield', build: createWingsScene },
      { id: 'rocket-plane', build: createRocketScene },
      { id: 'gemini', build: createGeminiScene },
      { id: 'moon-trainer', build: createTrainerScene },
      { id: 'launch', build: createLaunchScene },
      { id: 'eagle', build: createEagleScene },
      { id: 'first-step', build: createFirstStepScene },
      { id: 'farm', build: createFarmScene },
    ] };
  },
};
