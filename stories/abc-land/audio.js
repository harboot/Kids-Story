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
  kidHop: [noise(64, 78, .3, .025, 0, 1.4, .04), ...bell([67, 72, 76, 79], .028, { step: .32, duration: .4 })],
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
  kidHello: bell([72, 76, 79, 84], .03, { step: .16, duration: .3 }),
  rocketPuff: [noise(70, 52, .6, .035, 0, 1, .03), ...bell([67, 74], .022, { step: .3 })],
  // Scene 2, the magic forest: the letter things.
  signSpin: [noise(66, 78, .9, .025, .1, 1.6, .1), ...bell([67, 71, 74], .022, { step: .3 })],
  rootBloom: bell([72, 76, 79, 83, 86], .024, { step: .14, duration: .4 }),
  bridgeSway: [noise(50, 46, .5, .025, 0, 3, .1), noise(52, 48, .5, .022, .9, 3, .1), ...bell([84, 88], .022, { step: .3, duration: .6 })],
  capBounce: [tone(55, 67, .25, .035, 0, .01), tone(60, 72, .25, .03, .45, .01), ...bell([88, 91, 96], .018, { step: .12 })],
  hookSplash: [...bell([79, 84, 88], .022, { step: .12 }), noise(72, 56, .5, .035, .9, 1.2, .02)],
  // The forest's animals and other things.
  owlHoot: [tone(62, 60, .35, .035, .2, .06), tone(62, 59, .5, .035, .75, .06)],
  frogHop: [tone(50, 58, .12, .035, 0, .01), tone(50, 58, .12, .03, .2, .01), noise(70, 60, .2, .02, .6, 2, .02), noise(70, 60, .2, .02, 1.6, 2, .02)],
  rabbitPeek: bell([79, 84, 91], .022, { step: .1, duration: .2, wave: 'triangle' }),
  squirrelRun: [0, .15, .3, .45, .6, .75, .9, 1.05].map(t => noise(80, 76, .06, .018, t, 3, .005)),
  firefliesDance: bell([84, 88, 91, 96, 100, 96], .016, { step: .16, duration: .4 }),
  mushroomGlow: [tone(60, 72, .3, .028, 0, .02), ...bell([79, 84], .02, { step: .25 })],
  flowerBloom: bell([76, 79, 84, 88], .022, { step: .15, duration: .5 }),
  pondSplash: [noise(74, 58, .4, .035, .1, 1.2, .02), noise(70, 56, .3, .025, .7, 1.2, .02)],
  forestWalk: [0, .55, 1.1, 1.65, 2.2, 2.75, 3.3, 3.85].map(t => noise(62, 58, .08, .016, t, 2, .01)),
  // Scene 3, the farm: the letter things.
  scarecrowWave: [noise(70, 76, .6, .02, .1, 2, .05), ...bell([67, 72, 76], .022, { step: .2 }), ...[1, 1.15, 1.3].map(t => noise(82, 78, .08, .02, t, 3, .01))],
  bootStomp: [noise(50, 40, .25, .045, .35, 1, .01), ...bell([72, 76, 79, 84], .022, { step: .14, duration: .35 })],
  hillsBaa: [tone(67, 65, .4, .028, .3, .05), tone(69, 66, .45, .025, .9, .05), ...bell([72, 79, 84], .02, { step: .2, duration: .5 })],
  gateCreak: [noise(55, 66, .7, .028, 0, 4, .1), noise(66, 55, .6, .025, 1.3, 4, .1), noise(50, 42, .15, .035, 2, 1, .01)],
  // The farm's animals and other things.
  cowMoo: [tone(50, 46, 1, .04, .1, .15)],
  pigOink: [tone(58, 62, .15, .035, 0, .01), tone(58, 62, .15, .035, .3, .01), noise(60, 50, .5, .02, .6, 1, .05)],
  henCluck: [0, .35, .7, 1.05].map(t => tone(74, 70, .08, .03, t, .005)),
  duckQuack: [tone(62, 58, .18, .035, 0, .01), tone(62, 58, .18, .035, .35, .01), tone(62, 58, .18, .035, .7, .01)],
  roosterCrow: [tone(72, 79, .25, .035, .1, .02), tone(79, 84, .3, .035, .4, .02), tone(84, 76, .6, .035, .75, .05)],
  sheepBaa: [tone(67, 65, .5, .035, .1, .05)],
  ponyNeigh: [tone(76, 84, .25, .03, 0, .03), tone(84, 70, .7, .03, .25, .05), noise(54, 44, .2, .03, 1.2, 1, .01)],
  barnDoor: [noise(52, 60, .8, .028, 0, 3, .1), noise(60, 50, .7, .028, 1.4, 3, .1)],
  windmillWhirr: [noise(60, 72, 1.6, .025, 0, 1.5, .3), ...bell([67, 71, 74], .018, { step: .4 })],
  cartRock: [noise(48, 44, .3, .03, 0, 2, .02), noise(48, 44, .3, .028, .7, 2, .02), noise(80, 70, .5, .015, .2, 1, .05)],
  sunflowerTurn: bell([72, 76, 79, 84, 88], .02, { step: .16, duration: .5 }),
  pumpkinBounce: [tone(48, 60, .2, .04, .05, .01), tone(52, 62, .18, .03, 1.05, .01)],
  // Scene 4, the snowy village: the letter things.
  iceShimmer: bell([84, 88, 91, 96, 100, 103], .018, { step: .14, duration: .5 }),
  tyreSwing: [noise(60, 66, .6, .022, .1, 3, .1), noise(66, 60, .6, .02, 1, 3, .1), noise(80, 70, .4, .015, .5, 1, .05)],
  birdTweet: [0, .25, .5, 1.3, 1.55].map(t => tone(91, 96, .08, .025, t, .005)),
  slideWhoosh: [noise(70, 50, 1.1, .03, .2, 1, .2), tone(48, 44, .2, .025, 1.4, .01)],
  // The village's animals and other things.
  penguinsWaddle: [0, .3, .6, .9, 1.2].map(t => tone(64, 60, .1, .025, t, .01)),
  penguinSlide: [noise(76, 60, 1.2, .025, .3, 1.2, .2), tone(67, 72, .15, .025, 0, .01)],
  chicksPeep: [0, .2, .4, .9, 1.1].map(t => tone(91, 93, .07, .022, t, .005)),
  reindeerSnort: [noise(50, 44, .4, .035, .1, 1, .05), noise(50, 44, .2, .03, 1.9, 1, .01)],
  foxPounce: [noise(72, 60, .3, .025, .1, 2, .05), noise(60, 48, .4, .035, .9, 1, .01), tone(76, 79, .1, .02, 2, .01)],
  hareHop: [noise(64, 56, .15, .02, 1.1, 1, .01), noise(64, 56, .12, .018, 1.7, 1, .01), ...bell([84, 88], .018, { step: .2 })],
  birdsChirp: [0, .2, .4, .7, .9, 1.2, 1.4].map((t, i) => tone(88 + (i % 3) * 3, 93 + (i % 3) * 3, .07, .022, t, .005)),
  snowmanHat: bell([67, 72, 76, 79], .024, { step: .18, duration: .4 }),
  cabinGlow: bell([60, 64, 67, 72], .022, { step: .2, duration: .6 }),
  pineSnow: [noise(78, 70, 1.2, .02, .1, .8, .2)],
  sledSwoosh: [noise(74, 58, 1, .028, 0, 1, .15)],
  iceSparkle: bell([88, 93, 96, 100], .018, { step: .18, duration: .5 }),
  // Scene 5, the alien's home planet: the letter things.
  wormGiggle: [0, .15, .3, .45, .6, .75].map((t, i) => tone(84 + (i % 2) * 4, 88 + (i % 2) * 4, .1, .024, .2 + t, .005)),
  scooterHover: [tone(55, 72, 1, .022, .1, .2), tone(72, 55, .9, .02, 1.3, .1), ...bell([84, 91], .018, { step: .2 })],
  magnetZap: [tone(48, 84, .5, .025, .1, .02), ...[.7, .85, 1, 1.15].map(t => tone(91, 91, .05, .02, t, .005))],
  crystalChime: bell([84, 91, 88, 96, 93, 100], .02, { step: .15, duration: .7 }),
  // The planet's creatures and other things.
  jellyBoing: [tone(48, 67, .3, .04, .1, .01), tone(55, 72, .25, .03, 1.6, .01)],
  jellyFloat: bell([79, 83, 86, 91], .02, { step: .25, duration: .7, wave: 'triangle' }),
  birdTrill: [0, .1, .2, .3, .8, .9, 1].map((t, i) => tone(93 + (i % 2) * 2, 96, .06, .02, t, .005)),
  houseDoor: [tone(60, 72, .3, .025, 0, .02), ...bell([76, 79, 84], .02, { step: .18 })],
  geyserBubbles: [0, .15, .3, .45, .6, .8, 1, 1.2].map((t, i) => tone(70 + (i % 4) * 4, 80 + (i % 4) * 4, .08, .02, t, .005)),
  bulbsGlow: bell([72, 79, 84, 88], .02, { step: .16, duration: .6 }),
  saucerHum: [tone(52, 56, 1.4, .025, 0, .3), ...bell([88, 91, 96], .016, { step: .15 })],
  moonShimmer: bell([88, 91, 96, 100, 96, 91], .016, { step: .14, duration: .5 }),
  saucerLand: [tone(64, 48, 4, .02, 0, 1), noise(60, 44, .8, .03, 4.6, 1, .05), ...bell([72, 79], .02, { step: .3, duration: .5 })],
  // Scene 6, Candy Land: the letter things.
  licoriceBoing: [0, .25, .5, .75, 1].map((t, i) => tone(60 + i * 4, 72 + i * 4, .18, .028, .15 + t, .01)),
  peppermintTwinkle: bell([84, 88, 91, 96, 91, 96], .02, { step: .14, duration: .5 }),
  lollipopSpin: [noise(66, 82, .9, .022, .1, 2, .1), ...bell([79, 84, 88], .02, { step: .25, duration: .5 })],
  jellySlide: [tone(84, 60, 1.1, .026, .2, .1), tone(55, 72, .25, .03, 1.4, .01), ...bell([79, 84], .02, { step: .2 })],
  // Candy Land's sweet folk and other things.
  gummyHop: [0, .43, .86].map((t, i) => tone(60 + i * 5, 74 + i * 5, .2, .03, t, .01)),
  gingerWave: [...bell([72, 76, 79], .024, { step: .2, duration: .3 }), noise(70, 84, .6, .02, 1.2, 1.5, .1)],
  jelloWobble: [0, .3, .6, .9, 1.2].map((t, i) => tone(52 + (i % 2) * 5, 56 + (i % 2) * 5, .22, .03, t, .02)),
  cakeCandles: [noise(80, 70, .3, .02, 0, 1.5, .02), ...bell([72, 76, 79, 84, 88], .024, { step: .18, duration: .5 })],
  lollipopsSpin: [noise(70, 86, 1.2, .02, 0, 2, .2), ...bell([84, 88], .018, { step: .3 })],
  cupcakePop: [0, .27, .54].map((t, i) => tone(67 + i * 5, 84 + i * 5, .12, .03, t, .005)),
  boatSplash: [noise(62, 48, .6, .03, 0, 1.2, .05), noise(60, 46, .5, .022, 1, 1.2, .05), ...bell([76, 79], .018, { step: .3, duration: .4 })],
  cloudSprinkle: [0, .12, .24, .36, .48, .6, .72, .84].map((t, i) => tone(88 + (i % 4) * 3, 88 + (i % 4) * 3, .08, .018, t, .005)),
  boatDrift: [noise(56, 50, 5, .018, 0, .8, 1), ...bell([67, 72, 76], .018, { step: .5, duration: .6 })],

  // Scene 7, the pirate sea: the number things.
  mopSwab: [0, .4, .8].map(t => noise(66, 74, .3, .022, .1 + t, 2, .08)).concat(bell([84, 88, 91], .018, { step: .15, duration: .3 })),
  parrotSquawk: [tone(79, 86, .12, .03, .1, .01), tone(84, 76, .15, .03, .3, .01), tone(81, 88, .12, .028, .7, .01)],
  ropeSway: [noise(52, 58, .6, .022, 0, 3, .1), noise(58, 52, .6, .02, .8, 3, .1), ...bell([67, 72], .018, { step: .4 })],
  pennantFlap: [0, .2, .4, .6, .8, 1].map(t => noise(78, 70, .12, .02, t, 2, .02)).concat(bell([76, 81], .018, { step: .3, duration: .5 })),
  hammockYawn: [noise(48, 44, .8, .02, 0, 3, .2), tone(72, 64, .7, .022, .9, .15)],
  // The crew, the ships and the sea.
  cannonPop: [noise(48, 36, .5, .05, .3, .8, .01), ...bell([79, 84, 88], .02, { step: .12, duration: .3 })],
  swordClash: [0, .3, .6].map(t => tone(88, 86, .12, .025, .2 + t, .003)).concat(bell([72, 76, 79], .022, { step: .18 }).map(([pitch, options, offset]) => [pitch, options, offset + 1.7])),
  ropeSwing: [noise(70, 82, 1, .022, .1, 1.5, .3), ...bell([67, 72, 76, 79], .022, { step: .3, duration: .4 })],
  lookoutCall: bell([79, 84, 79, 84], .024, { step: .25, duration: .3 }),
  wheelSpin: [0, .2, .4, .6, .8, 1, 1.2, 1.4].map(t => noise(66, 62, .05, .018, t, 3, .005)),
  enemyFire: [noise(44, 34, .6, .04, 0, .8, .02), ...bell([60, 63, 67], .018, { step: .2, duration: .4 })],
  allyHorn: [tone(55, 55, .5, .03, 0, .08), tone(60, 60, .8, .03, .55, .1)],
  dolphinSplash: [tone(84, 96, .2, .025, 0, .01), noise(72, 56, .4, .03, .7, 1.2, .02), tone(86, 98, .2, .022, .6, .01), noise(72, 56, .4, .025, 1.3, 1.2, .02)],
  gullCry: [tone(84, 79, .25, .025, 0, .02), tone(86, 80, .25, .022, .35, .02), tone(84, 78, .3, .02, .75, .02)],
  chestOpen: [noise(55, 66, .4, .022, 0, 4, .1), ...bell([76, 79, 84, 88, 91], .022, { step: .1, duration: .3 })],
  seaBattle: [noise(50, 44, 6, .012, 0, .6, 1.5), ...bell([67, 72, 76], .018, { step: .6, duration: .6 })],

  // Scene 8, the giant cake table: the number things.
  rollSpin: [noise(60, 70, .5, .02, .1, 2, .1), ...bell([72, 76, 79, 84], .02, { step: .14, duration: .3 })],
  waferChime: bell([76, 79, 83, 86, 88], .024, { step: .12, duration: .4, wave: 'triangle' }),
  pretzelWobble: [tone(60, 64, .3, .022, 0, .02), tone(64, 60, .3, .022, .35, .02), ...[.5, .7, .9, 1.1, 1.3].map(t => tone(96, 96, .05, .012, t, .003))],
  spoonDing: [tone(91, 91, .9, .028, .05, .003), tone(98, 98, .6, .014, .07, .003), tone(84, 82, .3, .018, 1.1, .02)],
  candleGlow: [noise(80, 72, .5, .016, 0, 2, .15), ...bell([79, 84, 88, 91], .02, { step: .16, duration: .4 })],
  // The table, the kitchen and the opening.
  antMarch: [0, .2, .4, .6, .8, 1].map(t => tone(84 + (t * 10 % 3), 84, .05, .016, t, .003)).concat(bell([88, 91], .02, { step: .2 }).map(([p, o, at]) => [p, o, at + 1.3])),
  teapotWhistle: [tone(88, 96, 1.2, .02, .1, .2), noise(80, 76, .8, .015, 0, 2, .2), ...bell([84, 88], .018, { step: .3 })],
  cocoaBubble: [0, .25, .45, .7, .9].map(t => tone(60 + t * 10, 72 + t * 10, .08, .02, t, .005)),
  flourPuff: [noise(70, 54, .7, .03, .05, 1.2, .05), ...bell([79, 84], .016, { step: .3, duration: .3 })],
  mouseSqueak: [tone(96, 100, .1, .02, .1, .01), tone(98, 102, .1, .02, .3, .01), tone(100, 96, .12, .018, .9, .01)],
  sprinkleShake: [0, .12, .24, .36, .48, .6, .72].map((t, i) => noise(90 + (i % 3) * 2, 86, .06, .016, t, 3, .005)).concat(bell([84, 88, 91], .016, { step: .12 })),
  ovenDing: [tone(88, 88, 1.2, .03, .2, .003), tone(95, 95, .8, .012, .2, .003), noise(55, 50, 1.2, .014, 0, 1, .3)],
  cuckooCall: [tone(76, 76, .25, .028, .2, .02), tone(72, 72, .35, .028, .5, .02), tone(76, 76, .25, .028, 1.1, .02), tone(72, 72, .35, .028, 1.4, .02)],
  glassClink: [tone(100, 100, 1.1, .022, 0, .002), tone(107, 107, .7, .01, 0, .002)],
  spoonSlide: [noise(70, 86, .9, .02, 0, 2, .1), ...bell([72, 76, 79, 84], .022, { step: .2, duration: .3 })],
  kitchenMorning: [...bell([72, 76, 79], .018, { step: .5, duration: .6 }), tone(88, 88, .6, .012, 2, .003)],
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

// Scene 2: a gentle forest lullaby in F major, a little slower.
export const forestMusic = Object.freeze({
  beat: .65,
  beatsPerBar: 3,
  bars: [
    { chord: [53, 60, 69], melody: [[0, 72], [1, 74], [2, 76]] },
    { chord: [50, 57, 65], melody: [[0, 77], [2, 74]] },
    { chord: [46, 53, 62], melody: [[0, 74], [1, 72], [2, 70]] },
    { chord: [48, 55, 64], melody: [[0, 72]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: 1.8, level: .028, wave: 'sine', attack: .2 },
    { voices: [1, 2], offset: 1, spread: .3, duration: 1, level: .014, wave: 'sine', attack: .2 },
  ],
  melody: [{ duration: .7, level: .028, wave: 'triangle', attack: .02 }],
});

// Scene 3: a bouncy morning tune in G major.
export const farmMusic = Object.freeze({
  beat: .5,
  beatsPerBar: 4,
  bars: [
    { chord: [43, 55, 59], melody: [[0, 74], [1, 76], [2, 79], [3, 76]] },
    { chord: [48, 55, 64], melody: [[0, 76], [2, 72]] },
    { chord: [50, 57, 66], melody: [[0, 74], [1, 72], [2, 69], [3, 72]] },
    { chord: [43, 55, 62], melody: [[0, 71], [2, 67]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: 1, level: .028, wave: 'triangle', attack: .02 },
    { voices: [1, 2], offset: 1, spread: .1, duration: .8, level: .013, wave: 'sine', attack: .05 },
    { voices: [1, 2], offset: 3, spread: .1, duration: .8, level: .013, wave: 'sine', attack: .05 },
  ],
  melody: [{ duration: .6, level: .028, wave: 'triangle', attack: .02 }],
});

// Scene 4: a twinkly winter waltz in D major.
export const snowMusic = Object.freeze({
  beat: .55,
  beatsPerBar: 3,
  bars: [
    { chord: [50, 57, 66], melody: [[0, 78], [1, 81], [2, 78]] },
    { chord: [43, 50, 59], melody: [[0, 79], [2, 74]] },
    { chord: [45, 52, 61], melody: [[0, 76], [1, 79], [2, 76]] },
    { chord: [50, 57, 62], melody: [[0, 74]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: 1, level: .026, wave: 'sine', attack: .05 },
    { voices: [1, 2], offset: 1, spread: 0, duration: .8, level: .012, wave: 'sine', attack: .05 },
    { voices: [1, 2], offset: 2, spread: 0, duration: .8, level: .012, wave: 'sine', attack: .05 },
  ],
  melody: [{ duration: .8, level: .026, wave: 'sine', attack: .02 }],
});

// Scene 5: a playful, bubbly tune with a whole-tone sparkle.
export const planetMusic = Object.freeze({
  beat: .48,
  beatsPerBar: 4,
  bars: [
    { chord: [48, 55, 64], melody: [[0, 76], [1, 78], [2, 80], [3, 78]] },
    { chord: [46, 53, 62], melody: [[0, 74], [2, 78]] },
    { chord: [44, 51, 60], melody: [[0, 72], [1, 74], [2, 76], [3, 80]] },
    { chord: [43, 50, 59], melody: [[0, 79], [2, 74]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: 1.6, level: .026, wave: 'sine', attack: .05 },
    { voices: [1, 2], offset: 2, spread: .25, duration: 1.2, level: .012, wave: 'triangle', attack: .05 },
  ],
  melody: [{ duration: .6, level: .026, wave: 'sine', attack: .01 }],
});

// Scene 6: a sweet, skipping tune in F major.
export const candyMusic = Object.freeze({
  beat: .46,
  beatsPerBar: 4,
  bars: [
    { chord: [53, 60, 69], melody: [[0, 77], [1, 79], [2, 81], [3, 77]] },
    { chord: [46, 53, 62], melody: [[0, 74], [2, 77]] },
    { chord: [48, 55, 64], melody: [[0, 76], [1, 79], [2, 76], [3, 72]] },
    { chord: [53, 60, 65], melody: [[0, 77], [2, 72]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: .8, level: .026, wave: 'triangle', attack: .02 },
    { voices: [1, 2], offset: 1, spread: .1, duration: .6, level: .012, wave: 'sine', attack: .03 },
    { voices: [1, 2], offset: 3, spread: .1, duration: .6, level: .012, wave: 'sine', attack: .03 },
  ],
  melody: [{ duration: .5, level: .026, wave: 'triangle', attack: .01 }],
});

// Scene 7: a jolly sea shanty in D minor, a little bouncy.
export const pirateMusic = Object.freeze({
  beat: .45,
  beatsPerBar: 3,
  bars: [
    { chord: [50, 57, 65], melody: [[0, 74], [1, 77], [2, 74]] },
    { chord: [46, 53, 62], melody: [[0, 70], [2, 74]] },
    { chord: [48, 55, 64], melody: [[0, 72], [1, 76], [2, 79]] },
    { chord: [45, 52, 61], melody: [[0, 76], [2, 73]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: .8, level: .026, wave: 'triangle', attack: .02 },
    { voices: [1, 2], offset: 1, spread: .05, duration: .5, level: .012, wave: 'sine', attack: .03 },
    { voices: [1, 2], offset: 2, spread: .05, duration: .5, level: .012, wave: 'sine', attack: .03 },
  ],
  melody: [{ duration: .45, level: .026, wave: 'triangle', attack: .01 }],
});

// Scene 8: a light kitchen waltz in F major.
export const bakeryMusic = Object.freeze({
  beat: .42,
  beatsPerBar: 3,
  bars: [
    { chord: [53, 60, 69], melody: [[0, 77], [1, 81], [2, 84]] },
    { chord: [48, 55, 64], melody: [[0, 79], [2, 76]] },
    { chord: [50, 57, 65], melody: [[0, 77], [1, 74], [2, 77]] },
    { chord: [48, 55, 64], melody: [[0, 76], [2, 72]] },
  ],
  accompaniment: [
    { voices: [0], transpose: -12, duration: .7, level: .024, wave: 'triangle', attack: .02 },
    { voices: [1, 2], offset: 1, spread: .04, duration: .4, level: .011, wave: 'sine', attack: .03 },
    { voices: [1, 2], offset: 2, spread: .04, duration: .4, level: .011, wave: 'sine', attack: .03 },
  ],
  melody: [{ duration: .42, level: .024, wave: 'triangle', attack: .01 }],
});

export const createStorySound = audio => createCueSound(audio, SOUNDS);
