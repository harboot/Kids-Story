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
  curtsy:bell([74,79,83],.018,{step:.14,duration:.45}),
  pigeons:[noise(74,82,.5,.014,0,.3,.1),noise(78,84,.5,.011,.22,.3,.1)],
  clap:[noise(80,74,.12,.016,0,.07,.05),noise(80,74,.12,.016,.24,.07,.05),noise(80,74,.12,.015,.5,.07,.05),noise(80,74,.12,.013,.74,.07,.05)],
  hay:[noise(70,78,.5,.014,0,.3,.12)],
  meow:bell([76,80,74],.016,{step:.12,duration:.25}),
  breeze:[noise(58,66,1.6,.018,0,.9,.3)],
  paper:[noise(82,74,.3,.014,0,.16,.08),noise(78,86,.3,.012,.2,.16,.08)],
  dream:bell([79,83,86,91],.016,{step:.16,duration:.7}),
  hug:bell([60,64,67,72],.018,{step:.2,duration:.8}),
  market:bell([69,72,76],.018,{step:.16,duration:.4}),
});
export const createStorySound=audio=>createCueSound(audio,SOUNDS);
