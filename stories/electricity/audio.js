import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  hello: bell([72, 76], .025, { step: .14, duration: .3 }),
  outage: [tone(69, 52, .36, .028, 0, .03)],
  restore: bell([60, 65, 69, 74], .028, { step: .13, duration: .45 }),
  lamp: [noise(80, 75, .07, .025, 0, 1, .005), ...bell([81], .021, { duration: .4 })],
  fan: [noise(60, 67, .9, .013, 0, .7, .2)],
  tv: bell([77, 74, 81], .02, { step: .12, duration: .27 }),
  robot: [tone(75, 80, .2, .023, 0, .03), tone(82, 76, .24, .021, .2, .03)],
  gate: [noise(48, 60, .35, .021, 0, .8, .05), tone(53, 60, .4, .016, .2, .05)],
  water: [noise(78, 71, 1.5, .018, 0, .8, .3)],
  turbine: [tone(45, 55, .8, .020, 0, .12), tone(57, 63, .6, .012, .4, .12)],
  generated: bell([67, 71, 76, 79], .027, { step: .14, duration: .45 }),
  breeze: [noise(85, 68, 1.55, .017, 0, .8, .28), noise(72, 83, .75, .011, .45, .6, .14)],
  sunlight: bell([72, 77, 81, 84], .022, { step: .15, duration: .5 }),
  heat: [tone(53, 62, .55, .014, 0, .12), ...bell([65, 69], .016, { step: .17, duration: .30 })],
  steam: [noise(82, 65, 1.5, .017, 0, .72, .22)],
  magnet: bell([67, 73, 79], .020, { step: .13, duration: .4 }),
  grid: bell([60, 67, 72, 76], .022, { step: .12, duration: .42 }),
  traffic: bell([65, 69, 72], .019, { step: .18, duration: .27 }),
  cheer: bell([67, 72, 76, 81], .023, { step: .13, duration: .45 }),
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);
