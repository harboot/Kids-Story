import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  splash: [noise(78, 55, .45, .043), ...bell([76, 81, 79], .023, { step: .12 })],
  magic: bell([69, 74, 78, 81, 86], .035, { step: .22, duration: .62 }),
  promise: bell([62, 69, 74], .034, { step: .27, duration: .69 }),
  frog: bell([54, 48, 54], .032, { step: .19, duration: .21 }),
  wrap: [noise(69, 55, .22, .028), noise(64, 51, .31, .02, .47)],
  sniff: bell([67, 72, 76], .026, { step: .20, duration: .23 }),
  cluck: [noise(78, 66, .13, .035), noise(84, 73, .14, .036, .22), noise(75, 63, .22, .035, .79)],
  bite: [noise(79, 63, .12, .028), ...bell([71, 76], .024, { step: .13, duration: .18 })],
  outburst: [tone(54, 43, .39, .041), ...bell([53, 48], .022, { step: .22, duration: .39 })],
  dragonfly: bell([81, 86, 83], .022, { step: .18, duration: .20 }),
  warning: bell([60, 65, 62], .035, { step: .26, duration: .47 }),
  storm: [noise(50, 40, 1.62, .052), noise(74, 66, 1.43, .028, .30)],
  flood: [noise(65, 48, 1.4, .044), noise(55, 62, 1.31, .026, .8)],
  clearSky: bell([62, 69, 74, 78], .037, { step: .30, duration: .77 }),
  puddle: [noise(83, 63, .19, .031), ...bell([79, 83], .023, { step: .19 })],
  bird: bell([78, 84, 86, 81], .031, { step: .15, duration: .18 }),
  flutter: bell([78, 83, 86], .024, { step: .15, duration: .28 }),
  pebbles: bell([59, 69, 64, 74], .028, { step: .16, duration: .17 }),
  kingfisher: bell([76, 83, 81], .030, { step: .13, duration: .17 }),
  mouse: bell([78, 84, 86, 78], .024, { step: .136, duration: .20 }),
  dipper: [noise(85, 62, .36, .030, .54), ...bell([77, 72], .026, { step: .24 })],
  mortar: [noise(58, 44, .17, .044, .36), noise(61, 45, .17, .044, .90), ...bell([74, 81], .022, { step: .21 })],
  scarecrow: bell([58, 66, 73, 69], .027, { step: .21, duration: .25 }),
  ducks: [tone(71, 57, .20, .032), tone(74, 61, .17, .025, .30), tone(76, 62, .15, .020, .54)],
  snail: bell([67, 71, 76, 74], .024, { step: .26, duration: .37 }),
  songbirds: bell([79, 84, 88, 86, 81], .028, { step: .15, duration: .22 }),
  lakeFish: [noise(81, 61, .21, .033, .48), noise(83, 60, .26, .032, 1.42)],
  lullaby: bell([69, 72, 76, 74, 72, 69, 67, 69], .024, { step: .40, duration: .62 }),
  giggle: bell([79, 83, 81, 86], .023, { step: .13, duration: .16 }),
  cradle: [tone(52, 55, .34, .016), tone(55, 51, .38, .016, .62), ...bell([76, 79], .015, { step: .5, duration: .5 })],
  moo: [tone(45, 50, .55, .040), tone(50, 41, .95, .042, .5)],
  petals: [noise(82, 74, .8, .018), ...bell([81, 86, 90], .019, { step: .22, duration: .4 })],
  lotus: bell([74, 78, 81, 86], .026, { step: .18, duration: .55 }),
  paddle: [noise(72, 58, .42, .030), noise(74, 58, .42, .026, .8)],
  wings: [noise(70, 78, .24, .024), noise(70, 78, .24, .022, .32), ...bell([83, 88, 86], .022, { step: .24, duration: .2 })],
  greet: bell([67, 71, 74], .024, { step: .21 }),
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);

// An original quiet plucked loop for the valley scenes.
export const music = Object.freeze({
  beat: .64,
  bars: [
    { chord: [50, 57, 62], melody: [[.5, 69], [1.5, 74], [2.6, 71]] },
    { chord: [55, 62, 67], melody: [[.5, 67], [1.5, 69], [2.5, 74]] },
    { chord: [47, 54, 59], melody: [[.5, 71], [1.5, 69], [2.5, 66]] },
    { chord: [50, 57, 62], melody: [[.5, 64], [1.5, 66], [2.5, 62]] },
  ],
  accompaniment: [{ voices: [0, 1, 2], spread: .64, wave: 'sine', duration: 1.48, level: .045 }],
  melody: [{ wave: 'triangle', duration: 1, level: .037, attack: .018 }],
});
