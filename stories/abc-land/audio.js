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
  // The cast.
  astronautHop: [noise(64, 78, .3, .025, 0, 1.4, .04), ...bell([67, 72, 76, 79], .028, { step: .32, duration: .4 })],
  robotBeep: [tone(79, 86, .12, .03, 0, .005), tone(86, 79, .12, .03, .2, .005), tone(91, 91, .1, .028, .5, .005), tone(84, 96, .3, .025, .8, .005)],
  alienPop: [tone(60, 84, .25, .035, 0, .01), ...bell([84, 88, 91], .024, { step: .18, duration: .2, wave: 'triangle' })],
  // The base.
  domeDoor: [noise(70, 60, .5, .025, 0, 2, .05), ...bell([72, 76], .022, { step: .25 })],
  roverHum: [tone(48, 52, 1.1, .03, 0, .1), tone(52, 48, 1, .025, 1.2, .1)],
  plantsGrow: bell([65, 69, 72, 77], .026, { step: .2, duration: .35 }),
  earthTurn: bell([60, 67, 72, 76, 79], .024, { step: .3, duration: .6 }),
  ringShimmer: bell([84, 88, 91, 96, 91, 88], .018, { step: .12, duration: .4 }),
  flagFlap: [0, .3, .6, .9].map(t => noise(78, 70, .15, .022, t, 2, .02)),
  antennaBlink: [0, .25, .5, .75].map(t => tone(90, 90, .08, .022, t, .005)),
  crateHop: [noise(55, 45, .15, .04, .05), noise(55, 45, .12, .03, 1.25)],
  // The opening: the rocket comes down, touches the pad, the astronaut says hello.
  rocketDescent: [noise(52, 44, 5, .03, 0, .6, 1.2), tone(40, 36, 5, .02, 0, 1)],
  rocketLand: [noise(60, 40, 1.2, .045, 0, .8, .02), ...bell([60, 67], .02, { step: .4, duration: .5 })],
  astronautHello: bell([72, 76, 79, 84], .03, { step: .16, duration: .3 }),
  rocketPuff: [noise(70, 52, .6, .035, 0, 1, .03), ...bell([67, 74], .022, { step: .3 })],
});

// Soft, floating space music: slow chords and a twinkling tune in C major.
export const music = Object.freeze({
  beat: .6,
  beatsPerBar: 4,
  bars: [
    { chord: [48, 55, 64], melody: [[0, 76], [2, 79]] },
    { chord: [45, 52, 60], melody: [[0, 72], [2, 76]] },
    { chord: [41, 48, 57], melody: [[0, 77], [1, 76], [2, 72]] },
    { chord: [43, 50, 59], melody: [[0, 74]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: 2, level: .03, wave: 'sine', attack: .3 },
    { voices: [1, 2], offset: 0, spread: .6, duration: 1.8, level: .015, wave: 'sine', attack: .4 },
  ],
  melody: [{ duration: .9, level: .03, wave: 'sine', attack: .02 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
