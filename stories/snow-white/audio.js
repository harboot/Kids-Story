import { bell, tone, noise } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
export const SOUNDS = Object.freeze({
  hello: bell([74, 78, 81], .02, { step: .17, duration: .5 }),
  bird: [tone(91, 96, .11, .02), tone(95, 92, .14, .018, .18), tone(93, 98, .18, .018, .4)],
  rabbit: [noise(64, 74, .14, .022, 0, 1), noise(65, 75, .14, .022, .5, 1)],
  servant: bell([72,76,79], .016, { step: .18, duration: .42 }),
  watering: [noise(76,65,1.5,.018,0,1.1,.14)],
  salute: [tone(60,67,.18,.022),tone(67,72,.32,.022,.24)],
  queen: bell([60, 64, 67], .018, { step: .18, duration: .55 }),
  mirror: bell([72, 79, 83, 88], .022, { step: .14, duration: .8 }),
  reveal: bell([76, 81, 84, 88], .024, { step: .19, duration: .7 }),
  fire: [noise(48, 64, .8, .023, 0, .5, .12)],
  guide: bell([62, 67, 69], .018, { step: .22, duration: .55 }),
  relief: bell([72, 76, 81], .022, { step: .20, duration: .65 }),
  forest: [noise(68, 78, .6, .02, 0, .35, .11),tone(88,94,.16,.019,.22)],
  door: [noise(44, 60, .65, .025, 0, .4, .15)],
  bed: bell([69, 73, 76], .014, { step: .15, duration: .45 }),
  dishes: bell([79, 83, 86], .018, { step: .16, duration: .35 }),
  sweep: [noise(52, 73, .75, .021, 0, .4, .11),noise(53, 74, .70, .019, .5, .4, .10)],
  'mine-tink': [tone(78, 83, .13, .022),tone(74, 80, .18, .018, .22)],
  'miner-call': bell([64, 69, 72], .023, { step: .16, duration: .52 }),
  gem: bell([79, 84, 88], .018, { step: .17, duration: .48 }),
  cart: [noise(46, 64, 1.25, .025, 0, .8, .12),tone(43,49,.3,.014,.5)],
  water: [noise(76, 65, 1.7, .022, 0, .8, .15)],
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);
