import story from '../stories/jack-and-the-beanstalk/index.js';
import { cloudGround } from '../stories/jack-and-the-beanstalk/above-clouds-scene.js';
import { growthGround } from '../stories/jack-and-the-beanstalk/beanstalk-scene.js';
import { farmGround } from '../stories/jack-and-the-beanstalk/farm-scene.js';
import { marketGround } from '../stories/jack-and-the-beanstalk/magic-beans-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

checkFilms(story, { farm: { ground: farmGround }, 'magic-beans': { ground: marketGround }, beanstalk: { ground: growthGround }, 'above-clouds': { ground: cloudGround } }, { hero: 'Jack', characters: ['Jack', 'Mother', 'Trader', 'Cow'] });
