import { metadata } from './metadata.js';
import { createAstronautAR } from './ar-astronaut.js';
import { createChefAR } from './ar-chef.js';
import { createFireTruckColoring } from './coloring-fire-truck.js';
import { createTeddyColoring } from './coloring-teddy.js';
import { createPoliceCarColoring } from './coloring-police-car.js';
import { createDiggerColoring } from './coloring-digger.js';
import { createPlaneColoring } from './coloring-plane.js';
import { createPizzaColoring } from './coloring-pizza.js';
import { createRobotColoring } from './coloring-robot.js';
import { createRocketColoring } from './coloring-rocket.js';
import { createTractorColoring } from './coloring-tractor.js';
import { createBoardColoring } from './coloring-board.js';
import { createDiggerAR } from './ar-digger.js';
import { createFarmerAR } from './ar-farmer.js';
import { createFireTruckAR } from './ar-fire-truck.js';
import { createPilotAR } from './ar-pilot.js';
import { createPoliceAR } from './ar-police.js';
import { createRobotAR } from './ar-robot.js';
import { createSyringeAR } from './ar-syringe.js';
import { createTeacherAR } from './ar-teacher.js';
import { createFirefighterScene } from './firefighter-scene.js';
import { createAstronautScene } from './astronaut-scene.js';
import { createBuilderScene } from './builder-scene.js';
import { createChefScene } from './chef-scene.js';
import { createDoctorScene } from './doctor-scene.js';
import { createFarmerScene } from './farmer-scene.js';
import { createItScene } from './it-scene.js';
import { createPilotScene } from './pilot-scene.js';
import { createPoliceScene } from './police-scene.js';
import { createTeacherScene } from './teacher-scene.js';
import id from './lang/id.js';

export default {
  ...metadata,
  translations: { id },
  // AR grows scene by scene: a model and its wording under the scene's id.
  arModels: {
    firefighter: createFireTruckAR, doctor: createSyringeAR, police: createPoliceAR, pilot: createPilotAR, builder: createDiggerAR,
    'it-engineer': createRobotAR, chef: createChefAR, farmer: createFarmerAR, teacher: createTeacherAR,
    astronaut: createAstronautAR,
  },
  // Coloring grows the same way: a drawing under the scene's id.
  coloring: { firefighter: createFireTruckColoring, doctor: createTeddyColoring, police: createPoliceCarColoring,
    pilot: createPlaneColoring, builder: createDiggerColoring,
    'it-engineer': createRobotColoring, chef: createPizzaColoring,
    farmer: createTractorColoring, teacher: createBoardColoring, astronaut: createRocketColoring },
  arText: {
    firefighter: { character: 'the fire truck', place: 'Place Fire Truck' },
    doctor: { character: 'the friendly syringe', place: 'Place Syringe' },
    police: { character: 'the police officer', place: 'Place Officer' },
    pilot: { character: 'the pilot and the plane', place: 'Place Plane' },
    builder: { character: 'the builder and the digger', place: 'Place Digger' },
    'it-engineer': { character: 'the engineer and the robot', place: 'Place Robot' },
    chef: { character: 'the chef', place: 'Place Chef' },
    farmer: { character: 'the farmer', place: 'Place Farmer' },
    teacher: { character: 'the teacher', place: 'Place Teacher' },
    astronaut: { character: 'the astronaut', place: 'Place Astronaut' },
  },
  load() {
    return { sceneFactories: [
      { id: 'firefighter', build: createFirefighterScene },
      { id: 'doctor', build: createDoctorScene },
      { id: 'police', build: createPoliceScene },
      { id: 'pilot', build: createPilotScene },
      { id: 'builder', build: createBuilderScene },
      { id: 'it-engineer', build: createItScene },
      { id: 'chef', build: createChefScene },
      { id: 'farmer', build: createFarmerScene },
      { id: 'teacher', build: createTeacherScene },
      { id: 'astronaut', build: createAstronautScene },
    ] };
  },
};
