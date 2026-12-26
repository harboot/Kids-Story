import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';

/** One shaken angklung: quick knocks of bamboo on a note and its octave. */
const angklung = (pitch, at = 0, beats = 5, level = .026) => Array.from({ length: beats }, (_, i) => [tone(pitch, pitch, .13, level * (1 - .08 * i), at + i * .075, .003), tone(pitch + 12, pitch + 12, .1, level * .55, at + i * .075 + .02, .003)]).flat();
const NOTES = [72, 74, 76, 79, 81];

// Sounds of "Nara's Island Journey".
export const SOUNDS = Object.freeze({
  hello: [tone(67, 72, .18, .028), tone(72, 77, .28, .026, .2)],
  giggle: [0, .16, .32, .48].map((at, i) => tone(80 + i % 2 * 4, 84 + i % 2 * 3, .1, .024, at, .01)),
  gasp: [tone(64, 76, .35, .024, 0, .08), tone(68, 80, .35, .022, .25, .08)],
  cheer: bell([67, 71, 74, 79, 83], .024, { step: .13, duration: .45 }),
  steps: Array.from({ length: 5 }, (_, i) => noise(i % 2 ? 58 : 55, 46, .08, .024, i * .4, 2)),
  run: Array.from({ length: 9 }, (_, i) => noise(i % 2 ? 60 : 57, 48, .06, .022, i * .19, 1.8, .004)),
  // The magic door: a rising shimmer, a whoosh of the portal and a soft pop as someone goes through.
  shimmer: [...bell([72, 76, 79, 84, 88, 91, 96], .02, { step: .1, duration: .7 }), noise(70, 92, .9, .012, 0, .7, .3)],
  door: [noise(56, 80, .55, .018, 0, .8, .15), tone(60, 74, .5, .012, .05, .1), tone(67, 81, .45, .008, .1, .1)],
  pop: [tone(60, 84, .16, .034, 0, .006), ...bell([84, 91], .018, { step: .09, duration: .5 }), noise(66, 90, .4, .016, .02, .8, .06)],
  note1: angklung(NOTES[0], 0, 8), note2: angklung(NOTES[1], 0, 8), note3: angklung(NOTES[2], 0, 8), note4: angklung(NOTES[3], 0, 8), note5: angklung(NOTES[4], 0, 8),
  // Every angklung together: a little tune over held notes.
  song: [...[79, 81, 79, 76, 74, 76, 72].flatMap((pitch, i) => angklung(pitch, i * .4, i === 6 ? 8 : 5)), ...[60, 67, 60].flatMap((pitch, i) => angklung(pitch, i * .8, 6, .014))],
  drums: [0, .3, .45, .75, 1.05, 1.2, 1.5].map((at, i) => tone(i % 3 ? 62 : 48, i % 3 ? 57 : 41, .14, .036, at, .004)).concat([tone(43, 43, 1.6, .034, 1.5, .02), tone(55, 55, 1.2, .012, 1.5, .02)]),
  // The Saman dance: hands on the thighs, clapping, on the chest, the last clap of all, and a call of voices.
  pat: [0, .012, .03].map(at => noise(56, 44, .07, .024, at, 1.4, .003)), clap: [0, .01, .022, .034].map(at => noise(82, 74, .06, .02, at, 1.1, .002)), breast: [0, .014].flatMap(at => [noise(50, 42, .09, .026, at, 1.6, .004), tone(45, 40, .09, .018, at, .004)]),
  stop: [0, .008, .02, .03].map(at => noise(84, 72, .11, .028, at, 1, .002)).concat([tone(52, 48, .3, .026, 0, .01), tone(59, 55, .3, .02, 0, .01)]),
  chant: [[57, 0, .3], [60, .32, .3], [62, .64, .5], [60, 1.1, .3]].flatMap(([pitch, at, length]) => [tone(pitch, pitch, length, .022, at, .05), tone(pitch + 7, pitch + 7, length, .012, at + .01, .05)]),
  berries: [0, .14, .26, .4, .52, .7].map((at, i) => tone(74 + i * 3 % 7, 70, .07, .022, at, .003)).concat([noise(76, 84, .5, .016, 0, .8, .1)]),
  pour: [noise(70, 78, 1.3, .02, .1, 2, .15), ...[0, .2, .4, .6, .8, 1].map((at, i) => tone(70 + i * 2, 74 + i * 2, .1, .012, .2 + at, .01))],
  canang: [0, .25, .5, .75, 1, 1.25, 1.5].flatMap((at, i) => { const pitch = [72, 76, 79][[0, 1, 2, 1, 0, 2, 0][i]]; return [tone(pitch, pitch, .6, .024, at, .003), tone(pitch + 19, pitch + 19, .25, .008, at, .003)]; }),
  neigh: [...[0, .1, .2, .3, .4, .5, .6].map((at, i) => tone(86 - i * 2, 82 - i * 2, .12, .022, at, .01)), noise(60, 52, .4, .018, .75, 1.2, .05)],
  rooster: [[74, .16, 0], [79, .16, .2], [84, .5, .4], [80, .5, .85]].map(([pitch, length, at]) => tone(pitch, pitch - (at > .8 ? 7 : -1), length, .024, at, .02)),
  // The rainforest: days flying by, a flower that folds, a sniff and what comes of it, and the animals.
  days: [...Array.from({ length: 16 }, (_, i) => tone(67 + [0, 4, 7, 12][i % 4] + Math.floor(i / 4) * 2, 67 + [0, 4, 7, 12][i % 4] + Math.floor(i / 4) * 2, .22, .016, i * .2, .01)), noise(66, 88, 3, .01, 0, .8, 1)],
  squish: [tone(58, 48, .25, .026, 0, .02), noise(60, 50, .3, .018, .05, 1, .04), tone(52, 60, .3, .02, .3, .04)],
  sniff: [noise(76, 86, .28, .024, 0, 1.4, .12), noise(76, 88, .36, .026, .42, 1.4, .16)],
  pew: [tone(74, 62, .5, .028, 0, .03), tone(68, 55, .6, .028, .5, .04), noise(70, 58, .4, .012, .5, 1, .05)],
  flies: Array.from({ length: 6 }, (_, i) => tone(59 + i % 3, 60 + (i + 1) % 3, .3, .014, i * .26, .05)),
  dol: [0, .3, .6, .75, .9, 1.2, 1.5, 1.65, 1.8].map((at, i) => tone(i % 3 ? 46 : 41, i % 3 ? 40 : 36, .22, .042, at, .004)),
  tassa: Array.from({ length: 14 }, (_, i) => noise(72 + i % 3 * 3, 64, .05, i % 4 ? .014 : .026, i * .14, 1.8, .002)),
  elephant: [tone(62, 79, .3, .026, 0, .04), tone(79, 74, .55, .028, .28, .02), noise(80, 70, .6, .012, .3, 1, .05), noise(74, 60, .7, .018, 1, .8, .1)],
  siamang: [0, .3, .6, .85, 1.05, 1.25].map((at, i) => tone(i % 2 ? 72 : 60, i % 2 ? 81 : 63, i % 2 ? .24 : .16, .026, at, .02)),
  hornbill: [0, .28, .56].flatMap(at => [tone(64, 60, .16, .024, at, .01), tone(71, 67, .16, .012, at, .01)]),
  // Bromo: a shiver, hooves on sand, the sun coming up and the horns of the jeeps.
  brr: Array.from({ length: 10 }, (_, i) => tone(78 - i % 2 * 3, 76 - i % 2 * 3, .07, .02, i * .08, .01)),
  hooves: Array.from({ length: 10 }, (_, i) => noise(i % 2 ? 62 : 57, 46, .06, .024, i * .2 + (i % 2) * .03, 1.8, .003)),
  dawn: [...bell([60, 64, 67, 72, 76, 79], .018, { step: .28, duration: 1.1 }), noise(66, 84, 1.8, .008, 0, .8, .8)],
  honk: [0, .3].flatMap(at => [tone(67, 67, .2, .02, at, .01), tone(71, 71, .2, .016, at, .01)]),
  // The river: the knock of the klotok, a soft drizzle, and the voices of the forest.
  klotok: Array.from({ length: 12 }, (_, i) => noise(i % 2 ? 46 : 50, 40, .07, .026, i * .17, 2.2, .004)),
  drizzle: [noise(96, 92, 2, .014, 0, .7, .4), ...Array.from({ length: 10 }, (_, i) => tone(91 + i * 5 % 9, 86, .05, .008, .1 + i * .18, .003))],
  orangutan: [0, .22, .4].map((at, i) => tone(62 + i * 3, 58 + i * 3, .16, .026, at, .03)).concat([tone(86, 84, .12, .01, .72, .01)]),
  bekantan: [0, .35].flatMap(at => [tone(52, 49, .24, .026, at, .03), noise(58, 52, .2, .01, at, 1.2, .03)]),
  // Bali: the voices of the Kecak, the leap of Hanuman and a temple monkey.
  cak: [0, .16, .32, .56, .72, .96, 1.12, 1.28].flatMap((at, i) => [noise(66 + (i % 3) * 3, 58, .07, .026, at, 1.6, .004), tone(55 + (i % 3) * 4, 52 + (i % 3) * 4, .09, .016, at, .006)]),
  hanuman: [tone(64, 88, .22, .026, 0, .02), tone(88, 79, .2, .022, .22, .01), noise(70, 92, .5, .012, 0, .8, .2)],
  monkey: [0, .14, .28, .5].map((at, i) => tone(82 + i % 2 * 5, 90, .09, .022, at, .01)),
  // South Sulawesi: the mallet on wooden pegs, the crew's heave-ho, sails catching wind, dolphins.
  knock: [0, .22, .5].flatMap(at => [noise(58, 46, .07, .03, at, 1.4, .003), tone(52, 46, .1, .024, at, .004)]),
  heave: [tone(48, 52, .34, .028, 0, .08), tone(55, 60, .5, .034, .42, .06), tone(43, 48, .5, .018, .42, .06)],
  sail: [noise(60, 84, .5, .02, 0, .7, .18), noise(76, 62, .25, .012, .4, 1, .03)],
  dolphin: [0, .12, .24].flatMap(at => [tone(91, 100, .09, .014, at, .008)]),
  // Komodo island: a dragon's heavy step and hiss, and a deer's bark.
  stomp: [0, .3].flatMap(at => [tone(38, 33, .16, .034, at, .008), noise(48, 36, .12, .018, at, .8, .006)]),
  hiss: [noise(86, 78, .5, .018, 0, 1.2, .08), noise(90, 82, .35, .012, .55, 1.2, .05)],
  deer: [tone(72, 62, .14, .024, 0, .01), tone(74, 64, .14, .02, .24, .01)],
  // Riau: the race drum, boom, boom.
  gendang: [0, .3, .45].flatMap((at, i) => [tone(i ? 50 : 43, i ? 46 : 38, .2, .036, at, .006), noise(56, 44, .06, .016, at, 1, .003)]),
  // Raja Ampat: bubbles under the sea, a bird of paradise, a carving lighting up, the angklung of home.
  bubbles: [0, .09, .2, .28, .4].map((at, i) => tone(62 + (i % 3) * 5, 74 + (i % 3) * 5, .07, .016, at, .006)),
  cendrawasih: [0, .18, .36].flatMap(at => [tone(84, 92, .12, .022, at, .01)]),
  carving: bell([84], .018, { duration: .18 }),
  angklung: [72, 76, 79, 76, 81, 79, 76, 84].map((pitch, i) => tone(pitch, pitch, .16, .022, i * .17, .012)),
  bounce: [0, .32, .58].map((at, i) => tone(60 - i, 52, .1, .032 - i * .006, at, .004)),
  meow: [tone(76, 84, .22, .022, 0, .05), tone(84, 73, .38, .022, .2, .04)],
  leaves: [noise(74, 86, .5, .022, 0, .8, .1), noise(82, 70, .6, .02, .35, .8, .1), tone(64, 63, .08, .016, .3, .004), tone(67, 66, .08, .016, .7, .004)],
  kolecer: Array.from({ length: 12 }, (_, i) => noise(58 + i % 2 * 6, 50, .1, .024, i * .14, 1.4, .02)),
  hen: [0, .2, .4, .62].map((at, i) => tone(i === 3 ? 82 : 74, i === 3 ? 76 : 71, i === 3 ? .26 : .08, .024, at, .008)).concat([.9, 1.05, 1.2].map(at => tone(98, 102, .06, .014, at, .005))),
  splash: [0, .45, .9].flatMap(at => [noise(72, 56, .3, .026, at, .8, .01), tone(70, 80, .1, .016, at + .06, .006)]),
  goat: [0, .1, .2, .3, .4].map((at, i) => tone(71 - i % 2 * 2, 70 - i % 2 * 2, .11, .026, at, .01)),
  moo: [tone(44, 48, .5, .034, 0, .08), tone(48, 41, .9, .034, .45, .1)],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
