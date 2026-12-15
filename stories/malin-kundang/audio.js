import { bell, noise } from '../../core/audio-cues.js';

export const SOUNDS = Object.freeze({
  thunder: [noise(43, 28, 1.27, .075, .09, .77, .24)],
  stone: [noise(67, 41, .88, .045), ...bell([72, 67, 60], .021, { step: .26, duration: .5 })],
  surf: [noise(81, 62, .83, .035, .1, 1.2, .17)],
  lantern: bell([67, 74], .024, { step: .18 }),
  parting: bell([69, 65, 62], .028, { step: .29, duration: .48 }),
  greet: bell([64, 69, 71], .03, { step: .14 }),
  fish: [noise(84, 57, .19, .035), ...bell([74, 82], .024, { step: .14 })],
  sail: [noise(67, 51, .72, .028), ...bell([65, 69, 72], .025, { step: .22 })],
});

