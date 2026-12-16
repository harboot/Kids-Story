// Procedural sounds of "ABC Land" (core/audio-cues.js format). Levels stay low so a
// tap never startles.
import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

export const SOUNDS = Object.freeze({
  // The rocket on the landing pad lets off a little puff.
  // A letter is found: a bright rising chime (the voice says its name after it).
  found: bell([72, 76, 79, 84], .04, { step: .1, duration: .32 }),
  // The letter things' own reactions.
  houseLights: bell([67, 71, 74], .026, { step: .16, duration: .4 }),
  tankHiss: [noise(92, 80, 1.1, .03, .1, 1.5, .08), noise(88, 76, .6, .02, .9, 1.5, .06)],
  moonTwinkle: bell([88, 91, 96, 91, 100], .022, { step: .14, duration: .3 }),
  dishBeep: [0, .35, .7].map(t => tone(84, 84, .12, .03, .2 + t, .005)),
  panelWhirr: [noise(60, 74, .9, .025, .1, 2, .1), ...bell([74, 79], .02, { step: .5 })],
  rocketPuff: [noise(70, 52, .6, .035, 0, 1, .03), ...bell([67, 74], .022, { step: .3 })],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
