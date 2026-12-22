import { noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
export const SOUNDS = Object.freeze({
  // Speculative resonant call, not a fossil recording.
  trumpet: [tone(43, 39, 1.30, .048, 0, .18), tone(55, 51, 1.15, .027, .06, .16), tone(62, 58, .89, .014, .12, .13)],
  rexCall: [tone(34,27,1.32,.067,0,.17),noise(49,32,1.05,.043,.1,1.1,.14),tone(46,38,.82,.019,.12,.10)],
  spinoCall: [tone(44,33,1.2,.047,0,.13),noise(54,39,.68,.035,.08,1.0,.12)],
  fish: [noise(88,59,.34,.055,.75,1.2,.04),tone(42,33,.3,.027,1.30,.06)],
  argentinoCall: [tone(29,25,1.65,.055,0,.25),tone(41,36,1.3,.024,.12,.22)],
  brachioCall: [tone(34, 30, 1.48, .05, 0, .23), tone(48, 44, 1.22, .02, .08, .18)],
  diloCall: [tone(62, 43, .85, .043, 0, .12), noise(74, 54, .62, .028, .05, .9, .09)],
  chirp: [tone(82, 72, .25, .045, 0, .035), tone(79, 66, .37, .035, .26, .04)],
  display: [noise(94, 68, .55, .04, 0, 1.2, .06)],
  nod: [tone(44, 39, .8, .025, .3, .12)],
  stomp: [noise(49, 32, .4, .05, .95, .8, .04)],
  tail: [noise(110, 65, .36, .045, .75, 2, .035)],
  eat: [noise(74, 64, .3, .025, .75, 2, .05), noise(74, 64, .3, .025, 1.15, 2, .05)],
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);
