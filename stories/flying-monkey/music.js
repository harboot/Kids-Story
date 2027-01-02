import { CHORDS, bass, ripple, twinkle, shaker } from '../../core/band.js';
import { lead, play, theme } from '../../core/score-parts.js';

const { C, Am, F, G, Dm } = CHORDS;
const grove = theme(4, [C, Am, F, G, C, Dm, G, C],
  '72:1.5 76:.5 74 79 | 81 76 72:2 | 77 74:.5 72:.5 69 72 | 74:2 79:2 | 76 79 84:1.5 81:.5 | 77 74 69:2 | 74:.5 76:.5 79 71:2 | 72:3 -');
export const MUSIC = Object.freeze({ 'tree-play': Object.freeze({ beat: .48, beatsPerBar: 4, room: .14, sections: [
  play(grove, lead('marimba', .55), ripple('harp', .22), bass(.32), twinkle(.1)),
  play(grove, lead('flute', .43), ripple('guitar', .22), bass(.32), shaker(.09)),
] }) });
