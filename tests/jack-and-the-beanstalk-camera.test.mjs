import { FARM_INTRO, FAREWELL_CINEMATIC, farmGround } from '../stories/jack-and-the-beanstalk/farm-scene.js';
import { MARKET_INTRO, BEANS_CINEMATIC, marketGround } from '../stories/jack-and-the-beanstalk/magic-beans-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';

checkCameraClearance('jack-and-the-beanstalk', [
  { name: 'farm opening', plan: FARM_INTRO, ground: farmGround },
  { name: 'farewell', plan: FAREWELL_CINEMATIC, ground: farmGround },
  { name: 'market road opening', plan: MARKET_INTRO, ground: marketGround },
  { name: 'magic bean pouch', plan: BEANS_CINEMATIC, ground: marketGround },
]);
