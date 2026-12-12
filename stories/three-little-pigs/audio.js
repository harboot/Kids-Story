import { note, noise, tone, bell } from '../../core/audio-cues.js';

// Procedural sounds and the background music of "The Three Little Pigs".
// Cues use the core/audio.js note format; levels stay low so taps never startle.
export const SOUNDS = Object.freeze({
  cottage: [noise(66, 58, .5, .03, 0, 1.2, .05), ...bell([72, 76, 79, 84], .035, { step: .14, duration: .4, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .3])],
  apples: [0, .18, .36].map((t, k) => tone(72 + k * 4, 67 + k * 4, .12, .04, t)),
  flute: bell([79, 81, 83, 86, 83, 81, 79, 86], .035, { step: .2, duration: .3, wave: 'sine' }),
  pigWave: [tone(67, 74, .15, .04), tone(74, 79, .2, .035, .2)],
  hatToss: [tone(64, 79, .5, .035), tone(79, 67, .3, .03, 1.1), note(84, .3, .025, 1.5, { wave: 'sine' })],
  shovel: [noise(70, 62, .2, .04, 0, 2, .01), ...bell([72, 76, 79], .035, { step: .14, duration: .4, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .3])],
  salute: [tone(67, 72, .15, .04), tone(72, 79, .25, .04, .2)],
  hanky: bell([76, 79, 76, 79, 84], .03, { step: .2, duration: .4, wave: 'sine' }),
  hug: [tone(60, 64, .4, .035), ...bell([72, 76, 79], .03, { step: .2, duration: .6, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .4])],
  huff: [noise(60, 66, .9, .04, 0, 1, .2), noise(70, 54, .9, .05, 1.1, 1, .2)],
  sneeze: [tone(72, 84, .5, .035), noise(76, 60, .35, .06, .65, 1.5, .02), note(88, .3, .02, 1.2, { wave: 'sine' })],
  well: [tone(55, 60, .6, .03), noise(76, 66, .4, .035, 1.1, 1.6, .03), note(84, .3, .025, 1.2, { wave: 'sine' })],
  clothes: [noise(72, 78, 1.4, .03, 0, 1.4, .3)],
  chickens: [0, .3, .6, .9].map(t => tone(79, 74, .1, .035, t)),
  henFlap: [...[0, .15, .3, .45].map(t => noise(74, 66, .1, .035, t, 2, .01)), tone(76, 71, .3, .035, .7)],
  windmill: [noise(64, 72, 1.6, .03, 0, 1, .4), tone(55, 60, .8, .02, .2)],
  birds: [0, .25, .5].map((t, k) => tone(88 + k * 2, 96 + k * 2, .08, .03, t)),
  birdsFly: [...[0, .12, .24, .36].map(t => noise(78, 70, .08, .03, t, 2, .01)), ...bell([91, 96, 93], .025, { step: .12, duration: .2, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .6])],
  appleDrop: [tone(79, 67, .2, .04), note(84, .3, .025, .35, { wave: 'sine' })],
  strawRoof: [noise(74, 80, .6, .035, 0, 1.6, .1), ...bell([79, 83, 86], .03, { step: .15, duration: .3, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .5])],
  strawSway: [noise(70, 76, 1.2, .03, 0, 1.3, .3), tone(67, 64, .6, .02, .3)],
  quack: [0, .3, .6, .9].map((t, k) => tone(k ? 70 : 62, k ? 66 : 58, .12, .035, t)),
  duckSplash: [noise(72, 64, .5, .04, 0, 1.5, .05), noise(74, 66, .4, .035, .6, 1.5, .05)],
  hop: [0, .3, .6].map((t, k) => tone(72 + k * 3, 79 + k * 3, .1, .03, t)),
  sniff: [...[0, .15, .3].map(t => noise(80, 84, .08, .025, t, 2, .01)), note(84, .3, .02, .6, { wave: 'sine' })],
  cartRoll: [...[0, .3, .6, .9].map(t => noise(60, 56, .12, .035, t, 2, .02)), note(79, .3, .025, 1.3, { wave: 'sine' })],
  cartTip: [tone(60, 55, .5, .035), noise(72, 66, .6, .035, .5, 1.5, .1)],
  moo: [tone(48, 52, .5, .05, 0), tone(52, 46, .9, .05, .5)],
  cowSwish: [noise(74, 68, .3, .03, 0, 1.6, .05), noise(74, 68, .3, .03, .5, 1.6, .05)],
  sparrowsFly: [...[0, .1, .2, .3].map(t => noise(80, 72, .08, .03, t, 2, .01)), ...[0, .2, .4].map((t, k) => tone(91 + k, 98 + k, .07, .025, t + .6))],
  sparrowPeck: [0, .35, .7].map((t, k) => tone(93 + k * 2, 88 + k * 2, .06, .03, t)),
  fiddle: bell([74, 78, 81, 78, 74, 76, 78, 81, 86], .03, { step: .24, duration: .3, wave: 'triangle' }),
  sticksCreak: [tone(50, 53, .4, .03), tone(53, 49, .4, .03, .5), noise(70, 74, .4, .02, .2, 1.4, .1)],
  sticksWobble: [...[0, .2, .4, .6].map(t => noise(76, 70, .08, .03, t, 2, .01))],
  sticksHop: [...[0, .15, .3, .45, .6, .75].map((t, k) => tone(72 + k * 2, 76 + k * 2, .06, .03, t)), noise(66, 60, .3, .035, 1.4, 1.5, .03)],
  squirrels: [...[0, .12, .24, .36, .48].map(t => noise(82, 78, .05, .025, t, 2, .01)), tone(88, 94, .1, .025, .7)],
  squirrelChatter: [0, .1, .2, .3, .4, .5].map((t, k) => tone(90 + (k % 2) * 3, 86, .05, .025, t)),
  mushroomBoing: [tone(60, 72, .2, .04), tone(72, 64, .25, .03, .25), ...bell([84, 88, 91], .025, { step: .12, duration: .4, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .5])],
  leaves: [noise(72, 78, 1.6, .025, 0, 1.2, .5)],
  deer: [tone(76, 72, .2, .03), tone(72, 76, .2, .025, .4)],
  deerHop: [0, .5, 1].map((t, k) => noise(62, 58, .1, .03, t, 2, .02)),
  giggle: [0, .18, .36, .54, .72].map((t, k) => tone(76 + (k % 2) * 4, 72 + (k % 2) * 4, .1, .03, t)),
  brickLay: [noise(64, 58, .15, .04, 0, 2, .01), noise(66, 60, .12, .035, .5, 2, .01), note(79, .3, .025, .9, { wave: 'sine' })],
  bricksStack: [0, .14, .28, .42, .56, .7, .84].map((t, k) => noise(64 + k, 58 + k, .08, .035, t, 2, .01)),
  torch: [noise(60, 70, .8, .03, 0, 1, .3)],
  hoot: [tone(62, 60, .35, .04), tone(62, 59, .5, .04, .55)],
  owlFlap: [...[0, .2, .4].map(t => noise(66, 58, .12, .035, t, 1.5, .02)), tone(64, 62, .3, .03, .8)],
  baa: [tone(67, 64, .5, .04), tone(69, 65, .6, .035, .6)],
  sheepHop: [0, .4, .8].map((t, k) => tone(72 + k * 3, 79 + k * 3, .1, .03, t)),
  houseNight: [noise(58, 54, .4, .03, 0, 1.4, .1), ...bell([67, 72, 76], .025, { step: .2, duration: .5, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .4])],
  strawFall: [noise(66, 74, 1.4, .04, 0, 1, .4), noise(72, 60, 1, .035, 1.2, 1.2, .3), ...bell([76, 72, 67], .025, { step: .25, duration: .4, wave: 'sine' }).map(n => [n[0], n[1], n[2] + 1.8])],
  strawRebuild: [noise(60, 76, 1.6, .03, 0, 1.2, .4), ...bell([67, 72, 76, 79], .03, { step: .2, duration: .4, wave: 'sine' }).map(n => [n[0], n[1], n[2] + 1.6])],
  pigRun: [...[0, .15, .3, .45, .6, .75, .9].map(t => noise(62, 58, .05, .03, t, 2, .01)), ...[0, .2, .4].map((t, k) => tone(79 + k * 2, 74 + k * 2, .1, .03, t + 1.1))],
  gust: [noise(58, 72, 2, .045, 0, .8, .5)],
  strawWobble: [noise(64, 70, .5, .03, 0, 1, .3), noise(66, 62, .5, .025, .5, 1, .3), noise(63, 68, .5, .02, 1, 1, .3)],
  bigGust: [noise(52, 70, 2.2, .06, 0, .6, .6), noise(60, 78, 1.6, .04, .3, 1, .4)],
  pigScared: [tone(79, 86, .15, .035), tone(84, 76, .25, .03, .2)],
  wheat: [noise(68, 80, 1.6, .03, 0, 1.2, .5)],
});

// A bright, bouncy country tune in G major.
export const music = Object.freeze({
  beat: .42,
  beatsPerBar: 4,
  bars: [
    { chord: [43, 47, 50], melody: [[0, 67], [1, 71], [2, 74], [3, 71]] },
    { chord: [48, 52, 55], melody: [[0, 72], [1, 76], [2, 72], [3, 69]] },
    { chord: [50, 54, 57], melody: [[0, 69], [1, 74], [2, 72], [3, 71]] },
    { chord: [43, 47, 50], melody: [[0, 67], [2, 62]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: .5, level: .05, wave: 'triangle', attack: .01 },
    { voices: [1, 2], offset: 1, spread: .5, duration: .3, level: .022, wave: 'triangle', attack: .01 },
  ],
  melody: [{ duration: .35, level: .05, wave: 'triangle', attack: .01 }],
  rhythm: [{ notes: [[1, 96], [3, 96]], duration: .05, level: .005, attack: .003 }],
});

/** play(key): plays a cue through the shell's audio, if there is one. */
export function createStorySound(audio) {
  return key => audio?.playCue?.(SOUNDS[key]) ?? false;
}
