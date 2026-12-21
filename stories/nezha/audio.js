import { bell } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
export const SOUNDS=Object.freeze({
  hero:bell([72,76,81,84],.028,{step:.16,duration:.35}),
  greet:bell([67,69,72],.025,{step:.23,duration:.45}),
  birth:bell([60,67,72,76,79,84,88],.032,{step:.22,duration:.8}),
  bell:bell([55,67,74],.045,{step:.08,duration:1.25}),
  lantern:bell([76,81,84],.025,{step:.16,duration:.32}),
  splash:bell([81,86,79,84],.023,{step:.13,duration:.23}),
  goods:bell([67,71,76,72],.027,{step:.12,duration:.25}),
  hen:bell([72,69,72,77],.027,{step:.12,duration:.17}),
  meditate:bell([55,60,67,72,79],.025,{step:.25,duration:1.0}),
  ring:bell([72,79,84,91],.026,{step:.11,duration:.3}),
  target:bell([67,72,79],.035,{step:.1,duration:.43}),
  stone:bell([50,57,65,72],.03,{step:.16,duration:.4}),
  wood:bell([60,64,67,72],.025,{step:.14,duration:.18}),
  crane:bell([84,79,81],.023,{step:.22,duration:.24}),
  sash:bell([69,74,79,84],.026,{step:.14,duration:.4}),
  whirl:bell([58,64,70,76,82],.03,{step:.28,duration:.65}),
  boat:bell([55,62,67],.025,{step:.24,duration:.4}),
  crab:bell([76,72,76,81],.026,{step:.13,duration:.2}),
  fish:bell([74,79,84,88],.024,{step:.12,duration:.25}),
  turtle:bell([60,65,69],.025,{step:.25,duration:.44}),
  gull:bell([83,87,84],.025,{step:.15,duration:.25}),
  magic:bell([72,76,79,84,88],.024,{step:.18,duration:.5}),
});
export const music=Object.freeze({beat:.47,beatsPerBar:4,bars:[
  {chord:[48,55,60],melody:[[0,72],[1,76],[2,79],[3,76]]},
  {chord:[45,52,57],melody:[[0,69],[1,72],[2,76],[3,79]]},
  {chord:[43,50,55],melody:[[0,74],[1,79],[2,81],[3,79]]},
  {chord:[48,55,60],melody:[[0,76],[1,74],[2,72]]},
],accompaniment:[{voices:[0],duration:.42,level:.025,wave:'triangle'}],
melody:[{duration:.38,level:.027,wave:'triangle',attack:.02}]});
export const createStorySound=audio=>createCueSound(audio,SOUNDS);
