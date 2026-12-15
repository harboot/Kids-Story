import { bell, noise } from '../../core/audio-cues.js';

export const SOUNDS = Object.freeze({
  greet: bell([64, 69, 71], .03, { step: .14 }),
  fish: [noise(84, 57, .19, .035), ...bell([74, 82], .024, { step: .14 })],
  sail: [noise(67, 51, .72, .028), ...bell([65, 69, 72], .025, { step: .22 })],
});

