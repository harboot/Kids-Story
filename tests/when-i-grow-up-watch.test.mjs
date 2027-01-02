import story from '../stories/when-i-grow-up/index.js';
import { astronautGround } from '../stories/when-i-grow-up/astronaut-scene.js';
import { builderGround } from '../stories/when-i-grow-up/builder-scene.js';
import { chefGround } from '../stories/when-i-grow-up/chef-scene.js';
import { doctorGround } from '../stories/when-i-grow-up/doctor-scene.js';
import { farmerGround } from '../stories/when-i-grow-up/farmer-scene.js';
import { fireGround } from '../stories/when-i-grow-up/firefighter-scene.js';
import { itGround } from '../stories/when-i-grow-up/it-scene.js';
import { pilotGround } from '../stories/when-i-grow-up/pilot-scene.js';
import { policeGround } from '../stories/when-i-grow-up/police-scene.js';
import { teacherGround } from '../stories/when-i-grow-up/teacher-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

// Some workers stay at their table, desk or round stand: `travel` is how far the named figure moves.
checkFilms(story, {
  firefighter: { ground: fireGround },
  doctor: { ground: doctorGround, hero: 'Doctor' },
  police: { ground: policeGround, hero: 'Mum' },
  pilot: { ground: pilotGround, hero: 'Pilot' },
  builder: { ground: builderGround, hero: 'Baker' },
  'it-engineer': { ground: itGround, hero: 'Robot' },
  chef: { ground: chefGround, hero: 'Chef' },
  farmer: { ground: farmerGround, hero: 'Farmer' },
  teacher: { ground: teacherGround, hero: 'Teacher' },
  astronaut: { ground: astronautGround, hero: 'Floating astronaut' },
}, { hero: 'Firefighter', characters: ['Firefighter', 'Doctor', 'Police officer', 'Pilot', 'Builder', 'IT engineer', 'Chef', 'Farmer', 'Teacher', 'Floating astronaut', 'Girl', 'Boy', 'Mum', 'Baker', 'Teddy', 'Robot'] });
