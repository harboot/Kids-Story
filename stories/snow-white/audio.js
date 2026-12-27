import { bell, tone, noise } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
export const SOUNDS = Object.freeze({
  hello: bell([74, 78, 81], .02, { step: .17, duration: .5 }),
  bird: [tone(91, 96, .11, .02), tone(95, 92, .14, .018, .18), tone(93, 98, .18, .018, .4)],
  rabbit: [noise(64, 74, .14, .022, 0, 1), noise(65, 75, .14, .022, .5, 1)],
  servant: bell([72,76,79], .016, { step: .18, duration: .42 }),
  watering: [noise(76,65,1.5,.018,0,1.1,.14)],
  salute: [tone(60,67,.18,.022),tone(67,72,.32,.022,.24)],
  water: [noise(76, 65, 1.7, .022, 0, .8, .15)],
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);
