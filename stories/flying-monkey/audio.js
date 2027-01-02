import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  chatter: [tone(76, 82, .11, .025), tone(78, 85, .1, .027, .17), tone(82, 76, .17, .02, .34)],
  cheer: [tone(74, 81, .14, .024), tone(79, 86, .14, .026, .16), tone(83, 90, .24, .022, .32), ...bell([79, 84, 88], .016, { step: .12 })],
  climb: [noise(70, 62, .12, .025, 0, 3), noise(71, 62, .12, .025, .3, 3), noise(70, 62, .12, .025, .6, 3)],
  leap: [noise(61, 80, .45, .023, 0, 1.3), ...bell([76, 81], .021, { step: .22, duration: .36 })],
  leaves: [noise(76, 65, .55, .025, 0, 1.2), noise(82, 72, .45, .019, .32, 1)],
  fruit: bell([79, 84, 81], .025, { step: .13, duration: .4 }),
  flutter: [noise(84, 90, .12, .014), noise(84, 90, .12, .014, .16), noise(85, 91, .12, .014, .32), ...bell([88, 91, 95], .012, { step: .1 })],
  tweet: [tone(90, 96, .09, .02), tone(93, 98, .08, .02, .14), tone(96, 90, .16, .018, .27)],
  flap: [noise(54, 66, .22, .034, 0, 1), noise(54, 66, .22, .03, .42, 1), noise(54, 66, .22, .026, .84, 1)],
  call: [tone(62, 69, .3, .03), tone(64, 57, .46, .028, .36)],
  thud: [noise(48, 38, .22, .05, 0, 1), tone(50, 40, .2, .03, .02)],
  oops: [tone(74, 66, .24, .024), tone(69, 60, .32, .022, .26)],
  magic: [...bell([76, 79, 83, 88, 91, 95], .018, { step: .11, duration: .55 }), noise(88, 98, .9, .008, .1, 1)],
  sparkle: bell([91, 95, 98], .014, { step: .09, duration: .35 }),
  splash: [noise(70, 56, .35, .035, 0, 1), noise(82, 70, .28, .018, .12, 1)],
  sob: [tone(69, 64, .34, .02), tone(67, 61, .42, .018, .5)],
  snore: [tone(45, 50, .7, .016), tone(50, 43, .9, .014, .9)],
  frog: [tone(50, 57, .1, .032), tone(50, 58, .12, .032, .2)],
  squeak: [tone(84, 91, .09, .018), tone(86, 92, .09, .018, .16)],
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);
