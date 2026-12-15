import { bell, noise } from '../../core/audio-cues.js';

export const SOUNDS = Object.freeze({
  greet: bell([67, 71, 76], .026, { step: .23, duration: .44 }),
  guardCount: bell([64, 67, 69, 71, 64, 69], .028, { step: .15, duration: .16 }),
  bambooTune: bell([67, 72, 74, 72, 76], .032, { step: .18, duration: .24 }),
  mouseNibble: bell([82, 86, 79, 87], .024, { step: .15, duration: .17 }),
  roosterStrut: bell([76, 79, 83, 76], .034, { step: .19, duration: .32 }),
  gong: bell([42, 54, 66], .057, { step: .036, duration: 1.24 }),
  condition: bell([62, 66, 69, 74], .03, { step: .24, duration: .54 }),
  dusk: [noise(68, 43, .86, .029), ...bell([74, 69, 66], .026, { step: .34, duration: .68 })],
});
