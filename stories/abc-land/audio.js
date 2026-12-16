// Procedural sounds of "ABC Land" (core/audio-cues.js format). Levels stay low so a
// tap never startles.
import { bell, noise } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  // The rocket on the landing pad lets off a little puff.
  rocketPuff: [noise(70, 52, .6, .035, 0, 1, .03), ...bell([67, 74], .022, { step: .3 })],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
