import { bell, noise, tone } from '../../core/audio-cues.js';
import { createCueSound } from '../../core/story-sound.js';
import { CHORDS, bass, ripple, twinkle, shaker } from '../../core/band.js';
import { lead, play, theme } from '../../core/score-parts.js';

export const SOUNDS = Object.freeze({
  chatter: [tone(76, 82, .11, .025), tone(78, 85, .1, .027, .17), tone(82, 76, .17, .02, .34)],
  climb: [noise(70, 62, .12, .025, 0, 3), noise(71, 62, .12, .025, .3, 3), noise(70, 62, .12, .025, .6, 3)],
  leap: [noise(61, 80, .45, .023, 0, 1.3), ...bell([76, 81], .021, { step: .22, duration: .36 })],
  leaves: [noise(76, 65, .55, .025, 0, 1.2), noise(82, 72, .45, .019, .32, 1)],
  fruit: bell([79, 84, 81], .025, { step: .13, duration: .4 }),
});
export const createStorySound = audio => createCueSound(audio, SOUNDS);

const { C, Am, F, G, Dm } = CHORDS;
const grove = theme(4, [C, Am, F, G, C, Dm, G, C],
  '72:1.5 76:.5 74 79 | 81 76 72:2 | 77 74:.5 72:.5 69 72 | 74:2 79:2 | 76 79 84:1.5 81:.5 | 77 74 69:2 | 74:.5 76:.5 79 71:2 | 72:3 -');
export const MUSIC = Object.freeze({ beat: .48, beatsPerBar: 4, room: .14, sections: [
  play(grove, lead('marimba', .55), ripple('harp', .22), bass(.32), twinkle(.1)),
  play(grove, lead('flute', .43), ripple('guitar', .22), bass(.32), shaker(.09)),
] });
