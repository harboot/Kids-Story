import { bell, noise } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
export const SOUNDS=Object.freeze({
  hello:bell([72,76,79],.022,{step:.15,duration:.48}),
  father:bell([60,64,67],.022,{step:.20,duration:.6}),
  greet:bell([67,71,74],.018,{step:.17,duration:.45}),
  book:bell([76,81,84],.017,{step:.16,duration:.5}),
  water:[noise(76,65,1.45,.02,0,.8,.16)],
  bird:bell([84,88,86],.017,{step:.10,duration:.16}),
  dew:bell([81,88],.012,{step:.13,duration:.32}),
  cricket:[noise(88,80,.12,.014,0,.09,.09),noise(88,80,.12,.010,.20,.09,.09)],
  market:bell([69,72,76],.018,{step:.16,duration:.4}),
});
export const createStorySound=audio=>createCueSound(audio,SOUNDS);
