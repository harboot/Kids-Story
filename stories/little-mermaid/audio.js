import { note, noise, tone, bell } from '../../core/audio-cues.js';

// Procedural sounds and the background music of "The Little Mermaid".
// Cues use the core/audio.js note format; levels stay low so taps never startle.
const SOUNDS_BUBBLE_TRAIL = [tone(74, 86, .09, .04, .7), tone(79, 91, .08, .035, .8), tone(72, 84, .09, .03, .9)];

export const SOUNDS = Object.freeze({
  bubbles: [tone(74, 86, .09, .05), tone(79, 91, .08, .045, .07), tone(72, 84, .09, .04, .15), tone(81, 93, .07, .035, .22)],
  dart: [tone(67, 84, .16, .055), noise(80, 92, .18, .02, .02, 2)],
  loop: [tone(64, 76, .3, .05), tone(76, 64, .3, .045, .28), tone(74, 86, .08, .03, .55)],
  crab: [0, .09, .18, .27].map(t => noise(92, 96, .035, .07, t, 7, .004)),
  crabDance: [...[0, .12, .24].map(t => noise(92, 96, .035, .06, t, 7, .004)), ...bell([72, 76, 79], .04, { step: .12 }).map(n => [n[0], n[1], n[2] + .36])],
  starfish: bell([84, 88, 91, 96], .04, { step: .07, duration: .3 }),
  clam: bell([76, 81, 85, 88], .05, { step: .1, duration: .45 }),
  pearl: [tone(72, 84, .2, .05), ...bell([88, 93], .04, { step: .15 }).map(n => [n[0], n[1], n[2] + .25])],
  jelly: [tone(60, 72, .2, .07), tone(72, 64, .25, .05, .18)],
  jellyGlow: bell([69, 73, 76, 81], .04, { step: .09, duration: .5, wave: 'triangle' }),
  octopus: [noise(58, 76, .55, .04, 0, 1.2), tone(55, 67, .35, .05, .05), tone(67, 60, .3, .04, .32)],
  octopusSpin: [noise(60, 84, .7, .04, 0, 1.4), ...bell([67, 71, 74, 79], .04, { step: .1 }).map(n => [n[0], n[1], n[2] + .2])],
  mermaid: bell([72, 76, 79, 84, 88], .045, { step: .08, duration: .35 }),
  cheer: [tone(72, 84, .25, .05), ...bell([79, 84, 88, 91], .045, { step: .07 }).map(n => [n[0], n[1], n[2] + .2])],
  sister: bell([67, 71, 74, 79], .045, { step: .09, duration: .35 }),
  twirl: bell([79, 76, 74, 71, 74, 79], .035, { step: .07, duration: .3, wave: 'triangle' }),
  kelp: [noise(72, 62, .45, .04, 0, 1.5, .05)],
  coral: [note(83, .4, .04, 0, { wave: 'sine' }), note(88, .4, .03, .12, { wave: 'sine' })],
  // Scene 2: treasures from the world above.
  wonder: [tone(72, 79, .3, .045), tone(79, 84, .25, .04, .32), note(88, .3, .03, .62, { wave: 'sine' })],
  spoon: bell([91, 96, 100], .035, { step: .14, duration: .5 }),
  spoonFlip: [note(86, .5, .035, 0, { wave: 'sine' }), note(93, .5, .03, .2, { wave: 'sine' }), note(98, .7, .025, .45, { wave: 'sine' })],
  mirror: [tone(84, 96, .35, .03), ...bell([96, 100, 103], .03, { step: .1, duration: .45 }).map(n => [n[0], n[1], n[2] + .2])],
  musicBox: bell([79, 84, 88, 84, 91, 88, 84, 79, 84], .04, { step: .22, duration: .4 }),
  musicBoxWaltz: bell([76, 79, 84, 83, 79, 76, 74, 76, 79, 84], .04, { step: .22, duration: .4 }),
  wreck: [noise(50, 46, .6, .05, 0, 6, .08), noise(55, 50, .5, .04, .45, 6, .08), ...SOUNDS_BUBBLE_TRAIL],
  wreckSway: [noise(48, 44, .8, .05, 0, 5, .1), tone(48, 45, .7, .035, .1)],
  chest: [noise(52, 48, .4, .045, 0, 5, .06), ...bell([88, 91, 95, 100], .035, { step: .08 }).map(n => [n[0], n[1], n[2] + .3])],
  // Scene 3: the birthday night at the surface.
  surface: [noise(70, 58, .5, .05, 0, 1.2, .02), ...bell([76, 81, 84, 88], .04, { step: .1 }).map(n => [n[0], n[1], n[2] + .3])],
  sisterWave: [...bell([74, 79, 83], .04, { step: .12 }), noise(68, 54, .6, .045, .8, 1.2, .02)],
  dolphin: [tone(84, 96, .12, .035), tone(88, 100, .1, .03, .14), noise(66, 52, .6, .05, .1, 1.1, .02)],
  dolphinSpin: [tone(86, 98, .1, .035), tone(90, 102, .1, .03, .12), tone(93, 105, .1, .03, .24), noise(66, 52, .6, .05, .2, 1.1, .02)],
  ship: bell([72, 76, 79, 84, 88, 91], .035, { step: .12, duration: .35, wave: 'triangle' }),
  shipFlag: [noise(76, 70, .25, .035, 0, 2, .01), noise(76, 70, .25, .035, .3, 2, .01), ...bell([79, 84], .035, { step: .15 }).map(n => [n[0], n[1], n[2] + .5])],
  prince: [tone(67, 72, .14, .045), tone(69, 74, .14, .04, .2), tone(71, 76, .16, .04, .4), ...bell([84, 88], .03, { step: .12 }).map(n => [n[0], n[1], n[2] + .7])],
  princeCheer: [tone(67, 79, .3, .045), ...bell([79, 84, 88], .035, { step: .1 }).map(n => [n[0], n[1], n[2] + .3])],
  moon: bell([69, 76, 81, 88], .035, { step: .2, duration: .7, wave: 'sine' }),
  stars: bell([96, 100, 103, 108, 103], .025, { step: .09, duration: .3 }),
  // Scene 4: the storm, kept soft so it never frightens.
  thunder: [noise(40, 34, 1.4, .05, 0, .7, .08), noise(46, 38, 1, .035, .35, .7, .1)],
  waves: [noise(58, 46, 1.2, .05, 0, .9, .15), noise(62, 50, .9, .035, .5, .9, .12)],
  plank: [noise(60, 56, .12, .05, 0, 4, .005), noise(66, 52, .5, .04, .1, 1.1, .02)],
  plankSpin: [noise(60, 56, .1, .045, 0, 4, .005), noise(60, 56, .1, .04, .3, 4, .005), noise(66, 52, .4, .035, .5, 1.1, .02)],
  hug: bell([67, 72, 76, 79], .04, { step: .16, duration: .5, wave: 'sine' }),
  swimOn: [noise(64, 50, .7, .045, 0, 1.1, .03), ...bell([72, 76, 79, 84], .035, { step: .12 }).map(n => [n[0], n[1], n[2] + .3])],
  bell: [note(67, 1.4, .05, 0, { wave: 'sine' }), note(79, 1.1, .03, 0, { wave: 'sine' }), note(67, 1.2, .045, .75, { wave: 'sine' }), note(74, 1, .03, .75, { wave: 'sine' })],
  orange: [noise(70, 62, .3, .035, 0, 1.6, .04), tone(64, 58, .12, .05, .55), tone(62, 57, .1, .035, .8), noise(60, 56, .4, .02, .9, 3, .05)],
  princeWake: [tone(55, 60, .5, .04), tone(60, 64, .45, .035, .55), ...bell([76, 79], .03, { step: .2, duration: .5, wave: 'sine' }).map(n => [n[0], n[1], n[2] + 1])],
  princeHand: [tone(60, 67, .4, .035), note(79, .5, .03, .45, { wave: 'sine' })],
  girl: [...[0, .14, .28].map(t => noise(80, 74, .06, .04, t, 3, .005)), ...bell([72, 76, 79, 84], .035, { step: .12, duration: .4, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .5])],
  girlWave: [tone(72, 79, .25, .045), tone(74, 81, .25, .04, .35), ...bell([84, 88], .03, { step: .15 }).map(n => [n[0], n[1], n[2] + .7])],
  peek: [tone(76, 84, .2, .03), note(88, .3, .025, .25, { wave: 'sine' }), noise(68, 54, .5, .04, 1.6, 1.2, .02)],
  shell: bell([84, 88, 91, 96], .04, { step: .09, duration: .4, wave: 'sine' }),
  palace: bell([72, 76, 79, 84, 88, 91, 96, 100], .03, { step: .16, duration: .5, wave: 'sine' }),
  balcony: [tone(60, 64, .2, .03), ...bell([76, 79, 84], .035, { step: .22, duration: .6, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .35])],
  boat: [noise(64, 54, .6, .04, 0, 1.1, .03), tone(55, 52, .3, .03, .2), noise(76, 70, .2, .025, .6, 2, .01)],
  boatTurn: [noise(64, 54, .8, .035, 0, 1.1, .03), tone(57, 60, .5, .03, .3)],
  swan: [...[0, .35, .7].map(t => noise(70, 60, .22, .04, t, 1.8, .02)), tone(74, 70, .15, .035, 1.05)],
  swanDip: [tone(72, 67, .2, .035), noise(70, 58, .4, .035, .45, 1.2, .02), note(88, .3, .02, .7, { wave: 'sine' })],
  sigh: [tone(67, 60, .9, .035), note(84, .5, .02, .6, { wave: 'sine' }), note(88, .5, .02, .8, { wave: 'sine' })],
  dream: bell([76, 79, 83, 86, 83], .03, { step: .28, duration: .7, wave: 'sine' }),
  sisterHug: [noise(64, 52, .5, .035, 0, 1.1, .02), ...bell([67, 72, 76, 79], .04, { step: .16, duration: .5, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .5])],
  cauldron: [...[0, .15, .3, .45, .6].map((t, k) => tone(60 + k * 4, 72 + k * 4, .12, .035, t)), note(84, .5, .025, .8, { wave: 'sine' })],
  cauldronPop: [tone(55, 79, .25, .045), ...bell([84, 88, 91, 96], .03, { step: .06, duration: .3 }).map(n => [n[0], n[1], n[2] + .3])],
  anemone: [tone(72, 64, .3, .03), ...bell([76, 81, 84, 88], .035, { step: .1, duration: .5, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .7])],
  potion: bell([88, 93, 96, 100, 96], .03, { step: .1, duration: .4 }),
  witch: [tone(60, 67, .4, .035), ...bell([79, 83, 86, 91], .035, { step: .1, duration: .5, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .6])],
  voice: bell([84, 88, 91, 88, 96], .045, { step: .24, duration: .55, wave: 'sine' }),
  puffer: [tone(60, 76, .55, .045), noise(70, 58, .7, .035, 1.6, 1.2, .02)],
  whirlpool: [noise(60, 72, 1.2, .04, 0, 1, .1), tone(67, 79, .8, .025, .2)],
  pelican: [...[0, .45, .9].map(t => noise(70, 60, .25, .04, t, 1.8, .02)), tone(62, 58, .2, .03, 1.3)],
  pelicanGulp: [tone(55, 50, .25, .045), tone(52, 57, .2, .04, .5), note(76, .3, .025, .9, { wave: 'sine' })],
  dance: bell([76, 79, 84, 88, 91, 88, 84, 79], .04, { step: .16, duration: .4, wave: 'sine' }),
  curtsy: bell([84, 79, 76, 72, 76], .035, { step: .22, duration: .5, wave: 'sine' }),
  clap: [0, .25, .5, .75, 1, 1.25].map(t => noise(88, 84, .05, .06, t, 4, .003)),
  princeBow: [tone(60, 67, .35, .035), ...bell([72, 76, 79], .035, { step: .2, duration: .5, wave: 'sine' }).map(n => [n[0], n[1], n[2] + .4])],
  fountain: [noise(72, 80, 1, .035, 0, 1.5, .1), tone(67, 79, .4, .025, .1)],
  fountainRing: [noise(70, 64, .8, .035, 0, 1.4, .08), ...bell([84, 88, 91, 96], .03, { step: .08 }).map(n => [n[0], n[1], n[2] + .3])],
  flowers: bell([79, 83, 86, 91, 95], .035, { step: .12, duration: .5, wave: 'sine' }),
  doves: [...[0, .2, .4, .6, .8].map(t => noise(74, 66, .15, .035, t, 2, .01)), tone(67, 64, .3, .03, 1.6)],
  coo: [tone(60, 57, .35, .04), tone(62, 58, .35, .035, .45), tone(60, 57, .4, .035, .9)],
  harp: bell([67, 71, 74, 79, 83, 86, 91, 86, 83], .035, { step: .11, duration: .8, wave: 'triangle' }),
  firework: [tone(60, 84, .35, .03), noise(70, 52, .5, .055, .35, .8, .005), ...[.5, .58, .66, .74, .82].map(t => noise(96, 92, .04, .025, t, 6, .003))],
});

// A slow, gentle underwater waltz in F major: soft bass, warm harmony, a bell melody.
export const music = Object.freeze({
  beat: .5,
  beatsPerBar: 3,
  bars: [
    { chord: [53, 57, 60], melody: [[0, 72], [1, 69], [2, 72]] },
    { chord: [50, 53, 57], melody: [[0, 74], [1.5, 72], [2, 69]] },
    { chord: [46, 50, 53], melody: [[0, 70], [1, 74], [2, 77]] },
    { chord: [48, 52, 55], melody: [[0, 76], [1.5, 74], [2, 72]] },
    { chord: [53, 57, 60], melody: [[0, 72], [1, 77], [2, 81]] },
    { chord: [50, 53, 57], melody: [[0, 79], [1, 77], [2, 74]] },
    { chord: [46, 50, 53], melody: [[0, 74], [1.5, 72], [2, 70]] },
    { chord: [48, 52, 55], melody: [[0, 72], [2, 67]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: 1.4, level: .06, wave: 'sine', attack: .03 },
    { voices: [1, 2], offset: 1, spread: .5, duration: .7, level: .028, wave: 'triangle', attack: .03 },
  ],
  melody: [
    { duration: .9, level: .06, wave: 'sine', attack: .02 },
    { transpose: 12, duration: .25, level: .012, attack: .01 },
  ],
  rhythm: [
    { notes: [[0, 96], [1.5, 93]], duration: .08, level: .006, attack: .004 },
  ],
});

/** play(key): plays a cue through the shell's audio, if there is one. */
export function createStorySound(audio) {
  return key => audio?.playCue?.(SOUNDS[key]) ?? false;
}
