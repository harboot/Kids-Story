import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  chatter: [tone(76, 82, .11, .025), tone(78, 85, .1, .027, .17), tone(82, 76, .17, .02, .34)],
  climb: [noise(70, 62, .12, .025, 0, 3), noise(71, 62, .12, .025, .3, 3), noise(70, 62, .12, .025, .6, 3)],
  leap: [noise(61, 80, .45, .023, 0, 1.3), ...bell([76, 81], .021, { step: .22, duration: .36 })],
  leaves: [noise(76, 65, .55, .025, 0, 1.2), noise(82, 72, .45, .019, .32, 1)],
  fruit: bell([79, 84, 81], .025, { step: .13, duration: .4 }),
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);
