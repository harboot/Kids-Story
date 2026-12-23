import { note, noise, tone, bell } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

// Procedural sounds and the background music of "Pinocchio".
// Cues use the core/audio.js note format; levels stay low so taps never startle.
export const SOUNDS = Object.freeze({
  // Wood shavings curling off the bench: a soft scrape, then a light wooden knock.
  shavings: [noise(80, 70, .35, .03, 0, 2, .02), noise(84, 74, .3, .025, .3, 2, .02), note(72, .12, .04, .62, { wave: 'triangle' })],
  // The round window lights up: a warm rising chime.
  window: bell([69, 73, 76, 81], .035, { step: .13, duration: .45 }),
  // The tall cypress sways: a breezy rustle.
  cypress: [noise(62, 70, .9, .03, 0, .8, .2), noise(70, 64, .7, .02, .5, .8, .15)],
  // The workshop itself: two wooden knocks and a little whistle.
  // Characters.
  creak: [noise(52, 58, .35, .03, 0, 4, .05), tone(76, 74, .12, .02, .45)], // the puppet's head tilts by itself
  clack: [0, .16, .32, .48].map((t, k) => tone(74 + (k % 2) * 5, 70, .06, .045, t, .005)), // wooden joints, "klotak"
  giggle: [0, .14, .28, .42].map((t, k) => tone(81 - k, 79 - k, .1, .03, t, .01)),
  boing: [tone(55, 79, .35, .045, 0, .01), tone(79, 72, .25, .025, .3, .01)],
  pop: [tone(84, 60, .12, .05, 0, .003), noise(90, 80, .08, .02, .02, 3, .003)],
  sparrow: [0, .12, .24].map(t => tone(91, 96, .08, .025, t, .005)),
  sneeze: [noise(64, 80, .45, .02, 0, 1, .35), noise(78, 58, .3, .06, .5, .8, .01)],
  whistle: [[76, 0], [79, .25], [83, .5], [81, .75], [79, 1]].map(([p, t]) => note(p, .22, .03, t, { wave: 'sine', attack: .04 })),
  scratch: [0, .15, .3, .45].map(t => noise(74, 70, .1, .02, t, 3, .01)),
  saw: [0, .25, .5, .75, 1].map(t => noise(84, 76, .2, .03, t, 2, .02)), // "zrrt, zrrt"
  chirp: [0, .1, .4, .5].map(t => tone(98, 100, .06, .025, t, .005)), // "cri-cri"
  fairy: bell([84, 88, 91, 96, 100], .03, { step: .09, duration: .5 }),
  sob: [0, .35, .7].map(t => tone(62, 57, .25, .035, t, .02)),
  spout: [noise(50, 76, 1, .05, 0, .6, .2), noise(76, 70, .8, .025, .8, .6, .1)],
  yawn: [tone(48, 43, 1.4, .05, 0, .3)],
  tailSlap: [noise(60, 46, .5, .06, 0, .6, .01)],
  yawnSmall: [tone(64, 58, .8, .035, 0, .2), tone(70, 74, .2, .02, .9)],
  happyDance: [[72, 0], [76, .2], [79, .4], [84, .6], [79, .8], [84, 1]].map(([p, t]) => note(p, .18, .035, t, { wave: 'triangle' })),
  heart: bell([79, 83, 86, 91], .03, { step: .15, duration: .5, wave: 'triangle' }),
  awaken: [...bell([72, 76, 79, 84, 88, 91, 96], .03, { step: .1, duration: .6 }), noise(80, 96, 1, .015, 0, 1, .3)],
  pages: [noise(84, 90, .2, .025, 0, 2, .02), noise(86, 92, .2, .025, .5, 2, .02), tone(76, 81, .2, .025, 1)],
  goodbye: [[79, 0], [76, .25], [72, .5]].map(([p, t]) => note(p, .3, .035, t, { wave: 'sine' })),
  brr: [noise(70, 66, .6, .02, 0, 3, .05), tone(67, 74, .3, .025, .7)],
  // The village square (scene 3).
  hello: [note(76, .18, .03, 0, { wave: 'sine' }), note(81, .25, .03, .2, { wave: 'sine' })],
  hooray: [[72, 0], [76, .12], [79, .24], [84, .4]].map(([p, t]) => note(p, .2, .03, t, { wave: 'triangle' })),
  handBell: [0, .25, .5, .75].map(t => tone(93, 93, .2, .02, t, .005)),
  bleat: [tone(64, 62, .45, .035, 0, .05), tone(62, 60, .35, .03, .5, .05)],
  juggle: [0, .3, .6, .9].map((t, k) => tone(72 + k * 2, 79 + k * 2, .12, .025, t, .01)),
  honk: [tone(58, 55, .25, .045, 0, .02), tone(58, 55, .3, .045, .35, .02)],
  flap: [0, .15, .3, .45, .6].map(t => noise(60, 56, .1, .03, t, 2, .01)),
  quack: [0, .3, .5].map(t => tone(62, 57, .15, .04, t, .01)),
  roll: [noise(56, 60, .8, .03, 0, 2, .1), tone(74, 86, .25, .025, .8, .01)],
  blooms: bell([79, 83, 86, 91], .025, { step: .1, duration: .4 }),
  fountain: [noise(80, 88, 1.2, .03, 0, .6, .2), noise(88, 82, .8, .02, .8, .6, .2)],
  schoolBell: [0, .5, 1, 1.5].map(t => note(84, .5, .035, t, { wave: 'sine', attack: .005 })),
  tent: [noise(70, 66, .4, .02, 0, 1, .1), ...bell([79, 84, 88], .03, { step: .14, duration: .4 }).map(n => [n[0], n[1], n[2] + .4])],
  laundry: [noise(64, 72, .9, .03, 0, .8, .2)],
  // Bruno's puppet show (scene 4).
  clap: [0, .18, .36, .54, .72, .9].map(t => noise(88, 84, .06, .03, t, 3, .003)),
  tada: [note(72, .15, .035, 0, { wave: 'triangle' }), note(79, .15, .035, .15, { wave: 'triangle' }), note(84, .5, .04, .3, { wave: 'triangle' })],
  bow: [note(79, .2, .03, 0, { wave: 'sine' }), note(74, .35, .03, .25, { wave: 'sine' })],
  cling: bell([91, 96, 98, 103], .025, { step: .1, duration: .35 }),
  // Stella's tree house in the woods (scene 5).
  sorry: [note(67, .4, .03, 0, { wave: 'sine' }), note(64, .4, .03, .45, { wave: 'sine' }), note(62, .6, .03, .9, { wave: 'sine' })],
  yes: [note(76, .15, .035, 0, { wave: 'triangle' }), note(81, .25, .035, .16, { wave: 'triangle' })],
  leaves: [noise(80, 86, .5, .02, 0, 1, .1)],
  lanterns: bell([76, 79, 83, 88], .025, { step: .25, duration: .4, wave: 'triangle' }),
  squirrel: [0, .1, .2, .3, .4, .5].map(t => noise(90, 86, .05, .02, t, 3, .003)),
  spores: [0, .12, .24, .36].map((t, k) => tone(60 + k * 3, 70 + k * 3, .12, .03, t, .01)),
  fish: [noise(78, 70, .25, .03, 0, 1, .01), noise(74, 64, .3, .03, .7, 1, .01)],
  deer: [tone(84, 88, .12, .02, 0, .01), tone(84, 88, .12, .02, .3, .01)],
  hop: [noise(56, 52, .12, .03, 0, 2, .01), noise(56, 52, .12, .03, .45, 2, .01)],
  clatter: [0, .12, .22, .3, .36].map((t, k) => tone(72 - k * 3, 66 - k * 3, .08, .04, t, .005)), // a puppet flopping down
  // Playtime Island (scene 6).
  heehaw: [tone(76, 70, .3, .035, 0, .02), tone(62, 58, .4, .035, .32, .02), tone(76, 70, .3, .03, .8, .02), tone(62, 58, .45, .03, 1.12, .02)], // a funny little "hee-haw!"
  poing: [tone(60, 88, .22, .04, 0, .005), tone(88, 84, .2, .02, .22, .01)], // donkey ears popping out
  munch: [0, .15, .3].map(t => noise(70, 66, .08, .025, t, 2, .005)),
  carousel: [[72, 0], [76, .2], [79, .4], [84, .6], [79, .8], [76, 1], [72, 1.2]].map(([p, t]) => note(p, .2, .03, t, { wave: 'triangle' })),
  balloon: [noise(70, 84, .6, .015, 0, 1, .2)],
  whoosh: [noise(60, 90, .9, .025, 0, 1, .4)],
  firework: [noise(70, 50, .5, .03, 0, 2, .005), ...[0, .15, .3].map(t => tone(90, 94, .06, .012, .2 + t, .005))],
  toot: [note(55, .35, .025, 0, { wave: 'square' }), note(55, .5, .025, .45, { wave: 'square' })],
  // The night shore (scene 7).
  splash: [noise(64, 44, .6, .05, 0, 1, .01), noise(80, 70, .5, .02, .15, 1, .05)],
  wave: [noise(52, 66, 1.2, .035, 0, .6, .5), noise(70, 50, .8, .035, 1.1, .8, .02)],
  scuttle: [0, .1, .2, .3, .4, .5, .6].map(t => noise(88, 84, .04, .02, t, 3, .003)),
  snip: [0, .2, .4, .6].map(t => tone(92, 86, .05, .03, t, .003)),
  lighthouse: [note(45, 1.2, .03, 0, { wave: 'sine', attack: .2 }), note(45, 1, .025, 1.3, { wave: 'sine', attack: .2 })], // a soft foghorn
  moonShine: bell([79, 83, 86, 91], .025, { step: .2, duration: .6 }),
  hatTug: [tone(70, 74, .1, .03, 0, .01), tone(74, 79, .12, .03, .3, .01), note(79, .2, .03, .7, { wave: 'triangle' })],
  // Inside Big Blue (scene 8).
  hum: [note(43, 1.2, .035, 0, { wave: 'sine', attack: .3 }), note(47, .9, .025, .5, { wave: 'sine', attack: .3 })], // the whale's "mmm"
  tickle: [0, .1, .2, .3, .4].map((t, k) => tone(84 + (k % 2) * 3, 86, .07, .02, t, .005)),
  ahChoo: [tone(64, 70, .35, .03, 0, .05), tone(66, 74, .35, .035, .45, .05), noise(80, 44, .9, .07, 1, .7, .01), noise(60, 40, .8, .04, 1.2, .5, .1)], // "AH-AH-CHOOO!"
  // The brave swim (scene 9).
  crack: [noise(70, 46, .35, .05, 0, 1.5, .005), ...[0, .1, .18, .3].map((t, k) => tone(66 - k * 4, 60 - k * 4, .09, .035, .05 + t, .004))], // the boat breaks
  paddle: [0, .3, .6, .9, 1.2].map((t, k) => noise(66 + (k % 2) * 6, 56, .24, .035, t, 1, .02)),
  dolphin: [0, .12, .24, .5, .62].map((t, k) => tone(92 + (k % 3) * 2, 98, .09, .02, t, .01)),
  gull: [0, .4, .75].map(t => tone(86, 79, .3, .022, t, .04)),
  // Morning at home (scene 10).
  transform: [...bell([72, 76, 79, 84, 88, 91], .03, { step: .18, duration: .7 }), noise(70, 96, 1.4, .015, 0, 1, .6)], // starlight rising round him
  // Things in the workshop.
  cuckoo: [note(79, .3, .05, 0, { wave: 'sine' }), note(76, .4, .05, .35, { wave: 'sine' }), note(79, .3, .04, .9, { wave: 'sine' }), note(76, .4, .04, 1.25, { wave: 'sine' })],
  sleepyCuckoo: [note(76, .5, .04, 0, { wave: 'sine' }), note(72, .7, .035, .55, { wave: 'sine' })],
  rock: [0, .8, 1.6].map(t => noise(50, 56, .4, .025, t, 4, .1)),
  sails: [noise(70, 78, .5, .025, 0, 1, .1), ...bell([74, 78, 81], .025, { step: .12 }).map(n => [n[0], n[1], n[2] + .4])],
  fire: [0, .2, .45, .7, 1].map((t, k) => noise(80 + k * 2, 70, .1, .03, t, 2, .005)),
  swirl: [noise(66, 82, 1, .03, 0, 1, .3)],
  swish: [noise(70, 62, .5, .025, 0, 1, .1), note(88, .2, .02, .45, { wave: 'sine' })],
  knock: [tone(67, 64, .1, .04), tone(67, 64, .1, .04, .22), tone(79, 84, .25, .025, .5), tone(84, 79, .25, .025, .8)],
});

// A gentle Italian waltz (tarantella-like lilt, slowed down) in D major.
export const music = Object.freeze({
  beat: .4,
  beatsPerBar: 3,
  bars: [
    { chord: [50, 54, 57], melody: [[0, 74], [1, 76], [2, 78]] },
    { chord: [55, 59, 62], melody: [[0, 79], [2, 76]] },
    { chord: [57, 61, 64], melody: [[0, 76], [1, 73], [2, 69]] },
    { chord: [50, 54, 57], melody: [[0, 74]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: .5, level: .045, wave: 'triangle', attack: .01 },
    { voices: [1, 2], offset: 1, spread: .4, duration: .25, level: .02, wave: 'triangle', attack: .01 },
  ],
  melody: [{ duration: .38, level: .045, wave: 'triangle', attack: .01 }],
  rhythm: [{ notes: [[1, 96], [2, 96]], duration: .04, level: .004, attack: .003 }],
});

/** play(key): plays a cue through the shell's audio, if there is one (core/story-sound.js). */
export const createStorySound = audio => createCueSound(audio, SOUNDS);
