import { FAREWELL_CINEMATIC, FARM_CLOSE_UPS, farmGround } from '../stories/jack-and-the-beanstalk/farm-scene.js';
import { BEANS_CINEMATIC, CART_CLOSE_UP, marketGround } from '../stories/jack-and-the-beanstalk/magic-beans-scene.js';
import { checkCameraClearance } from './helpers/story-checks.mjs';

checkCameraClearance('jack-and-the-beanstalk', [
  { name: 'farewell', plan: FAREWELL_CINEMATIC, ground: farmGround },
  ...Object.entries(FARM_CLOSE_UPS).map(([name, plan]) => ({ name, plan, ground: farmGround })),
  { name: 'magic bean pouch', plan: BEANS_CINEMATIC, ground: marketGround },
  { name: 'trader’s cart', plan: CART_CLOSE_UP, ground: marketGround },
]);
