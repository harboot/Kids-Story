import { bell, noise, tone } from '../../core/audio-cues.js';

export const SOUNDS = Object.freeze({
  stoneLift: bell([54, 61, 65, 70], .037, { step: .28, duration: .49 }),
  lastStone: bell([62, 66, 69, 74], .036, { step: .18, duration: .51 }),
  builderOops: bell([72, 78, 69, 75], .032, { step: .21, duration: .25 }),
  lesung: Array.from({ length: 9 }, (_, i) => noise(i % 2 ? 72 : 65, 49, .115, .041, i * .315)),
  roosterDawn: [tone(68, 78, .16, .037), tone(77, 85, .24, .042, .16), tone(84, 69, .5, .038, .36), tone(67, 76, .18, .024, 1.04), tone(76, 65, .41, .026, 1.26)],
  spiritsLeave: [noise(76, 53, .79, .032), ...bell([76, 71, 67], .025, { step: .24 })],
  sunriseGong: bell([38, 51, 64], .038, { step: .039, duration: 1.49 }),
  statueRise: [noise(62, 49, 1.03, .032), ...bell([67, 62, 57], .026, { step: .28, duration: .57 })],
  stoneSettle: [noise(61, 43, .28, .044), ...bell([54, 61], .026, { step: .18 })],
  doves: [noise(79, 61, .43, .023), ...bell([79, 83, 81], .023, { step: .17, duration: .24 })],
  greet: bell([67, 71, 76], .026, { step: .23, duration: .44 }),
  guardCount: bell([64, 67, 69, 71, 64, 69], .028, { step: .15, duration: .16 }),
  bambooTune: bell([67, 72, 74, 72, 76], .032, { step: .18, duration: .24 }),
  mouseNibble: bell([82, 86, 79, 87], .024, { step: .15, duration: .17 }),
  roosterStrut: bell([76, 79, 83, 76], .034, { step: .19, duration: .32 }),
  gong: bell([42, 54, 66], .057, { step: .036, duration: 1.24 }),
  condition: bell([62, 66, 69, 74], .03, { step: .24, duration: .54 }),
  dusk: [noise(68, 43, .86, .029), ...bell([74, 69, 66], .026, { step: .34, duration: .68 })],
});
