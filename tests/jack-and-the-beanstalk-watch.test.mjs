import story from '../stories/jack-and-the-beanstalk/index.js';
import { farmGround } from '../stories/jack-and-the-beanstalk/farm-scene.js';
import { marketGround } from '../stories/jack-and-the-beanstalk/magic-beans-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, { farm: { ground: farmGround }, 'magic-beans': { ground: marketGround } }, { hero: 'Jack', characters: ['Jack', 'Mother', 'Trader', 'Cow'] });
