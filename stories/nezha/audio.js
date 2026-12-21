import { bell } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
export const SOUNDS=Object.freeze({
  hero:bell([72,76,81,84],.028,{step:.16,duration:.35}),
  greet:bell([67,69,72],.025,{step:.23,duration:.45}),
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
