import { FAREWELL_CINEMATIC, farmGround } from '../stories/jack-and-the-beanstalk/farm-scene.js';
import { BEANS_CINEMATIC, marketGround } from '../stories/jack-and-the-beanstalk/magic-beans-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';

checkCameraClearance('jack-and-the-beanstalk', [
  { name: 'farewell', plan: FAREWELL_CINEMATIC, ground: farmGround },
  { name: 'magic bean pouch', plan: BEANS_CINEMATIC, ground: marketGround },
]);
