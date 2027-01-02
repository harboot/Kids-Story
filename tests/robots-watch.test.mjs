import story from '../stories/robots/index.js';
import { careGround } from '../stories/robots/care-scene.js';
import { droneGround } from '../stories/robots/drone-scene.js';
import { factoryGround } from '../stories/robots/factory-scene.js';
import { farmGround } from '../stories/robots/farm-scene.js';
import { festivalGround } from '../stories/robots/festival-scene.js';
import { homeGround } from '../stories/robots/home-scene.js';
import { marsGround } from '../stories/robots/mars-scene.js';
import { oceanGround } from '../stories/robots/ocean-scene.js';
import { rescueGround } from '../stories/robots/rescue-scene.js';
import { warehouseGround } from '../stories/robots/warehouse-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

// `travel` is how far the named figure moves.
checkFilms(story, {
  home: { ground: homeGround },
  factory: { ground: factoryGround, hero: 'Car door' },
  warehouse: { ground: warehouseGround, hero: 'Hero carrier' },
  farm: { ground: farmGround, hero: 'Farm robot' },
  drone: { ground: droneGround, hero: 'Drone' },
  friend: { ground: careGround, hero: 'Fox' },
  ocean: { ground: oceanGround, hero: 'Diver' },
  rescue: { ground: rescueGround, hero: 'Snake part 1' },
  mars: { ground: marsGround, hero: 'Rover' },
  humanoid: { ground: festivalGround, hero: 'Raka' },
}, { hero: 'Vacuum robot', characters: ['Vacuum robot', 'Tobo', 'Raka', 'Miko', 'Car', 'Car door', 'Hero carrier', 'Gift', 'Farm robot', 'Drone', 'Parcel', 'Doctor', 'Fox', 'Child', 'Diver', 'Shell', 'Captain', 'Snake part 1', 'Kitten', 'Rescuer', 'Rover', 'Walker'] });
