import { CHORDS, bass, bass3, blocks, drum, oomPah3, pad, plucks, ripple, shaker, snare, strum, twinkle, wind } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';

// One score for each scene, all from Miko's little tune (72 76 74 79): playful on the marimba at home,
// wide for the flights, in three for the fairy, and slow and low when he is sad.
const { C, Am, F, G, Dm, Em, D } = CHORDS;
const home = theme(4, [C, Am, F, G, C, Dm, G, C], '72:1.5 76:.5 74 79 | 81 76 72:2 | 77 74:.5 72:.5 69 72 | 74:2 79:2 | 76 79 84:1.5 81:.5 | 77 74 69:2 | 74:.5 76:.5 79 71:2 | 72:3 -');
const games = theme(4, [F, C, G, Am, F, C, G, C], '77:.5 79:.5 81 77 72 | 76:1.5 79:.5 76:2 | 74 79 83:1.5 79:.5 | 81:3 - | 84 81 77:2 | 79 76 72:2 | 74:.5 76:.5 77 74 71 | 72:3 -');
const wish = theme(4, [C, G, Am, Em, F, C, Dm, G], '72:2 79:2 | 83:1.5 81:.5 79:2 | 84:3 83 | 79:4 | 81:2 77:2 | 79:1.5 76:.5 72:2 | 74 77 81:2 | 79:3 -');
const wide = theme(4, [C, F, G, C, Am, F, G, C], '79:3 76 | 81:2 84:2 | 83:3 79 | 76:3 - | 84:2 88:2 | 86 84 81:2 | 79 83 86:2 | 84:3 -');
const dream = theme(3, [C, Am, F, G, C, Em, F, G], '76:2 79 | 84:3 | 81:2 77 | 79:3 | 76 79 84 | 83:2 79 | 81 77 74 | 74:3');
const stars = theme(3, [F, G, Em, Am, Dm, G, C, C], '84 81 77 | 83 79 74 | 79:2 83 | 84:3 | 77 81 86 | 83:2 79 | 84:3 | 72:2 -');
const proud = theme(4, [G, D, Em, C, G, D, C, G], '79:1.5 78:.5 79 83 | 81:2 78:2 | 79:1.5 76:.5 71:2 | 72 76 79:2 | 83:1.5 84:.5 83 79 | 81 78 74:2 | 76 74 72 74 | 79:3 -');
const odd = theme(4, [Am, Em, F, Em, Am, Dm, Em, Am], '69 72 76:1.5 75:.5 | 76:2 71:2 | 69 72 77:2 | 76:3 - | 76 72 69:2 | 74 77 74:2 | 71 74 76:1.5 74:.5 | 69:3 -');
const lonely = theme(4, [Am, F, C, Em, Dm, Am, Em, Am], '76:3 74 | 72:2 69:2 | 72:3 74 | 71:4 | 74:2 77:2 | 76:3 72 | 71:2 74:2 | 69:4');
const score = (beat, beatsPerBar, room, ...sections) => Object.freeze({ beat, beatsPerBar, room, sections });

export const MUSIC = Object.freeze({
  'tree-play': score(.48, 4, .14,
    play(home, lead('marimba', .55), ripple('harp', .22), bass(.32), twinkle(.1)),
    play(games, lead('flute', .43), strum(.2), bass(.34), shaker(.09), blocks(.1)),
    play(home, lead('marimba', .5), second('clarinet', .22), ripple('guitar', .22), bass(.32), shaker(.08))),
  'big-bird': score(.5, 4, .2,
    play(wish, lead('flute', .46), pad(.16), ripple('harp', .24), bass(.3), wind(.22)),
    play(wide, lead('horn', .4), pad(.2), ripple('harp', .24), bass(.34), twinkle(.08)),
    play(games, lead('marimba', .5), plucks(.3), bass(.32), shaker(.08))),
  'fairy-gift': score(.56, 3, .3,
    play(dream, lead('glockenspiel', .34), pad(.14), oomPah3('harp', .22), bass3(.26)),
    play(stars, lead('flute', .4), second('choir', .16), oomPah3('harp', .24), bass3(.28)),
    play(dream, lead('oboe', .36), pad(.16), oomPah3('harp', .22), bass3(.28))),
  'first-flight': score(.44, 4, .18,
    play(home, lead('clarinet', .42), plucks(.3), bass(.32), shaker(.08)),
    play(wide, lead('horn', .42), second('strings', .24), ripple('harp', .28), bass(.38), drum(.18)),
    play(wide, lead('flute', .46), pad(.2), strum(.22), bass(.36), drum(.18), twinkle(.1))),
  'showing-off': score(.46, 4, .16,
    play(proud, lead('trumpet', .3), strum(.2), bass(.36), snare(.12), blocks(.1)),
    play(games, lead('marimba', .5), plucks(.3), bass(.34), shaker(.09)),
    play(proud, lead('clarinet', .4), second('strings', .2), ripple('guitar', .22), bass(.34), drum(.16))),
  shrinking: score(.52, 4, .24,
    play(wide, lead('flute', .42), pad(.18), ripple('harp', .24), bass(.32), wind(.2)),
    play(odd, lead('clarinet', .4), plucks(.3), bass(.34), blocks(.12)),
    play(proud, lead('horn', .34), pad(.18), ripple('harp', .24), bass(.34), twinkle(.08))),
  'strange-mouth': score(.5, 4, .18,
    play(odd, lead('bassoon', .44), plucks(.32), bass(.32), blocks(.14)),
    play(home, lead('oboe', .36), ripple('harp', .24), bass(.32), shaker(.07)),
    play(odd, lead('clarinet', .4), second('strings', .2), plucks(.3), bass(.34), twinkle(.08))),
  reflection: score(.62, 4, .32,
    play(lonely, lead('oboe', .4), pad(.18), ripple('harp', .2), bass(.28)),
    play(lonely, lead('cello', .44), second('choir', .14), pad(.14), bass(.28)),
    play(lonely, lead('flute', .38), ripple('harp', .22), pad(.16), bass(.28), twinkle(.06))),
  'second-chance': score(.54, 3, .3,
    play(dream, lead('oboe', .38), pad(.18), oomPah3('harp', .22), bass3(.28)),
    play(stars, lead('glockenspiel', .32), second('strings', .24), oomPah3('harp', .24), bass3(.3)),
    play(stars, lead('violin', .36), second('choir', .18), oomPah3('harp', .26), bass3(.32))),
  'being-me': score(.44, 4, .16,
    play(home, lead('marimba', .55), strum(.22), bass(.36), shaker(.1), blocks(.1)),
    play(games, lead('flute', .44), second('marimba', .26), strum(.2), bass(.36), shaker(.1), drum(.16)),
    play(wide, lead('violin', .36), second('horn', .22), ripple('harp', .26), bass(.38), drum(.2), twinkle(.1)),
    play(home, lead('clarinet', .42), second('marimba', .28), strum(.22), bass(.36), shaker(.1), snare(.1))),
});
