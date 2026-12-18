import { bell, noise } from '../../core/audio-cues.js';

export const SOUNDS = Object.freeze({
  thunder: [noise(43, 28, 1.27, .075, .09, .77, .24)],
  stone: [noise(67, 41, .88, .045), ...bell([72, 67, 60], .021, { step: .26, duration: .5 })],
  surf: [noise(81, 62, .83, .035, .1, 1.2, .17)],
  coconutJuggle: bell([64, 71, 67, 76], .03, { step: .21 }),
  shellSong: bell([72, 76, 79, 76, 72], .027, { step: .24, duration: .24 }),
  sandalDance: [0, .24, .49, .73, .98].map((t, i) => noise(80 - i % 2 * 12, 54, .085, .032, t)),
  pufferPop: bell([60, 68, 81, 68], .036, { step: .19 }),
  gullHat: bell([82, 86, 77, 84], .027, { step: .18, duration: .14 }),
  bellHiccups: bell([74, 67, 74, 63], .036, { step: .34, duration: .26 }),
  octopusPeek: bell([68, 76, 79, 70], .026, { step: .21 }),
  broomShuffle: [0, .22, .42, .65].map(t => noise(84, 68, .15, .027, t)),
  buoyYawn: bell([65, 62, 58, 66], .028, { step: .29, duration: .34 }),
  teapotScuttle: bell([68, 73, 68, 77], .029, { step: .15 }),
  starCartwheel: bell([68, 74, 80, 85], .031, { step: .24 }),
  chestSneeze: [noise(67, 88, .27, .026, .09), noise(94, 58, .42, .041, .49), ...bell([75, 68], .024, { step: .2 })],
  hen: [0, .16, .3].map(t => noise(88, 76, .09, .03, t)),
  lantern: bell([67, 74], .024, { step: .18 }),
  parting: bell([69, 65, 62], .028, { step: .29, duration: .48 }),
  greet: bell([64, 69, 71], .03, { step: .14 }),
  fish: [noise(84, 57, .19, .035), ...bell([74, 82], .024, { step: .14 })],
  sail: [noise(67, 51, .72, .028), ...bell([65, 69, 72], .025, { step: .22 })],
});

