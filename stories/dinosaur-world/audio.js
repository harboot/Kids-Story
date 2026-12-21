import { noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
export const SOUNDS = Object.freeze({
  nod: [tone(44, 39, .8, .025, .3, .12)],
  stomp: [noise(49, 32, .4, .05, .95, .8, .04)],
  tail: [noise(110, 65, .36, .045, .75, 2, .035)],
  eat: [noise(74, 64, .3, .025, .75, 2, .05), noise(74, 64, .3, .025, 1.15, 2, .05)],
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);
