import { metadata } from './metadata.js';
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

export default {
  ...metadata,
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
