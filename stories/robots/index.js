import { createArmAR } from './ar-arm.js';
import { createVacuumAR } from './ar-vacuum.js';
import { createCarrierAR } from './ar-carrier.js';
import { createWarehouseScene } from './warehouse-scene.js';
import { createFactoryScene } from './factory-scene.js';
import { createHomeScene } from './home-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  translations: { id },
  // One AR model per scene, showing that scene's robot: add it under the scene's id.
  arModels: { home: createVacuumAR, factory: createArmAR, warehouse: createCarrierAR },
  arText: { home: { character: 'the cleaning robot', place: 'Place Robot' }, factory: { character: 'the robot arm', place: 'Place Arm' }, warehouse: { character: 'the warehouse robot', place: 'Place Robot' } },
  load() {
    return { sceneFactories: [{ id: 'home', build: createHomeScene }, { id: 'factory', build: createFactoryScene }, { id: 'warehouse', build: createWarehouseScene }] };
  },
};
