import story from '../stories/jack-and-the-beanstalk/index.js';
import { cloudGround } from '../stories/jack-and-the-beanstalk/above-clouds-scene.js';
import { growthGround } from '../stories/jack-and-the-beanstalk/beanstalk-scene.js';
import { kitchenGround } from '../stories/jack-and-the-beanstalk/giant-kitchen-scene.js';
import { singingGround } from '../stories/jack-and-the-beanstalk/singing-harp-scene.js';
import { runGround } from '../stories/jack-and-the-beanstalk/cloud-run-scene.js';
import { descentGround } from '../stories/jack-and-the-beanstalk/down-beanstalk-scene.js';
import { fallGround } from '../stories/jack-and-the-beanstalk/falling-beanstalk-scene.js';
import { homeGround } from '../stories/jack-and-the-beanstalk/happy-home-scene.js';
import { farmGround } from '../stories/jack-and-the-beanstalk/farm-scene.js';
import { marketGround } from '../stories/jack-and-the-beanstalk/magic-beans-scene.js';
import { RUN_STEPS } from '../stories/jack-and-the-beanstalk/cloud-run-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';

// Scene 7 hops from cloud to cloud: taking off and landing are sudden on purpose.
const hops = [
  ...RUN_STEPS.hops.flat().map(at => ({ name: 'Jack', at })),
  ...RUN_STEPS.strides.flat().map(at => ({ name: 'Giant', at })),
  ...RUN_STEPS.bounces.flatMap(start => [.05, .85, 1.5, 1.95].map(f => ({ name: 'Jack', at: start + f }))),
  // the sneeze throws the clouds about
  ...['Jack', 'Giant'].map(name => ({ name, at: RUN_STEPS.sneeze })),
];

checkFilms(story, { farm: { ground: farmGround }, 'magic-beans': { ground: marketGround }, beanstalk: { ground: growthGround }, 'above-clouds': { ground: cloudGround }, 'giant-kitchen': { ground: kitchenGround }, 'singing-harp': { ground: singingGround }, 'cloud-run': { ground: runGround }, 'down-beanstalk': { ground: descentGround }, 'falling-beanstalk': { ground: fallGround }, 'happy-home': { ground: homeGround } }, { hero: 'Jack', characters: ['Jack', 'Mother', 'Trader', 'Cow', 'Giant'], splashes: { 'cloud-run': hops } });
