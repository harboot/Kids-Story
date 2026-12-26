import { createArmAR } from './ar-arm.js';
import { createVacuumAR } from './ar-vacuum.js';
import { createCarrierAR } from './ar-carrier.js';
import { createFarmAR } from './ar-farm.js';
import { createFarmScene } from './farm-scene.js';
import { createDroneAR } from './ar-drone.js';
import { createDroneScene } from './drone-scene.js';
import { createFoxAR } from './ar-fox.js';
import { createCareScene } from './care-scene.js';
import { createRovAR } from './ar-rov.js';
import { createOceanScene } from './ocean-scene.js';
import { createSnakeAR } from './ar-snake.js';
import { createRescueScene } from './rescue-scene.js';
import { createRoverAR } from './ar-rover.js';
import { createMarsScene } from './mars-scene.js';
import { createWalkerAR } from './ar-walker.js';
import { createFestivalScene } from './festival-scene.js';
import { createWarehouseScene } from './warehouse-scene.js';
import { createFactoryScene } from './factory-scene.js';
import { createHomeScene } from './home-scene.js';
import id from './lang/id.js';
import { metadata } from './metadata.js';

export default {
  ...metadata,
  translations: { id },
  // One AR model per scene, showing that scene's robot: add it under the scene's id.
  arModels: { home: createVacuumAR, factory: createArmAR, warehouse: createCarrierAR, farm: createFarmAR, drone: createDroneAR, friend: createFoxAR, ocean: createRovAR, rescue: createSnakeAR, mars: createRoverAR, humanoid: createWalkerAR },
  arText: { home: { character: 'the cleaning robot', place: 'Place Robot' }, factory: { character: 'the robot arm', place: 'Place Arm' }, warehouse: { character: 'the warehouse robot', place: 'Place Robot' }, farm: { character: 'the farm robot', place: 'Place Robot' }, drone: { character: 'the delivery drone', place: 'Place Drone' }, friend: { character: 'the cuddle robot', place: 'Place Robot' }, ocean: { character: 'the deep-sea robot', place: 'Place Robot' }, rescue: { character: 'the snake robot', place: 'Place Snake' }, mars: { character: 'the Mars robot', place: 'Place Robot' }, humanoid: { character: 'the walking robot', place: 'Place Robot' } },
  load() {
    return { sceneFactories: [{ id: 'home', build: createHomeScene }, { id: 'factory', build: createFactoryScene }, { id: 'warehouse', build: createWarehouseScene }, { id: 'farm', build: createFarmScene }, { id: 'drone', build: createDroneScene }, { id: 'friend', build: createCareScene }, { id: 'ocean', build: createOceanScene }, { id: 'rescue', build: createRescueScene }, { id: 'mars', build: createMarsScene }, { id: 'humanoid', build: createFestivalScene }] };
  },
};
