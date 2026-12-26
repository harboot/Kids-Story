import { createArmAR } from './ar-arm.js';
import { createVacuumAR } from './ar-vacuum.js';
import { createFactoryScene } from './factory-scene.js';
import { createHomeScene } from './home-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  translations: { id },
  // One AR model per scene, showing that scene's robot: add it under the scene's id.
  arModels: { home: createVacuumAR, factory: createArmAR },
  arText: { home: { character: 'the cleaning robot', place: 'Place Robot' }, factory: { character: 'the robot arm', place: 'Place Arm' } },
  load() {
    return { sceneFactories: [{ id: 'home', build: createHomeScene }, { id: 'factory', build: createFactoryScene }] };
  },
};
