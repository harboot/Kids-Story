import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, pad, plucks, ripple, shaker, twinkle } from '../../core/band.js';

// The background music of "Bees and Honey" (core/score.js), one piece per scene, in four.
// BIBI is her own tune, a busy little hum that comes back in every scene. All tunes are new.
const { C, Dm, Em, F, G, Am } = CHORDS;

export const BIBI = theme(4, [C, F, G, C, Am, Dm, G, C],
  '76:.5 77:.5 79 76 72 | 77:.5 79:.5 81 77 - | 79:.5 77:.5 74 71 74 | 76:3 - | 81:.5 79:.5 76 72 76 | 77 74:.5 76:.5 77 81 | 79 74 77 71 | 72:3 -');
/** The hive hums together: long, warm notes. */
export const HIVE = theme(4, [F, C, Dm, Am, F, Em, G, C],
  '69:2 72:2 | 76:3 72 | 74:2 77:2 | 76:4 | 81:2 77:2 | 79:2 76:2 | 74 77 79 74 | 76:4');

const piece = score => Object.freeze({ beatsPerBar: 4, ...score });
export const MUSIC = Object.freeze({
  // The hive wakes up one voice at a time.
  morning: piece({ beat: .44, room: .2, sections: [
    play(HIVE, lead('musicBox', .5), pad(.18), bass(.32), twinkle(.08)),
    play(BIBI, lead('clarinet', .46), ripple('harp', .24), second('strings', .14), bass(.42), shaker(.05)),
    play(BIBI, lead('marimba', .85), plucks(.38), bass(.46), shaker(.08), twinkle(.08)),
    play(HIVE, lead('horn', .42), second('voice', .18), ripple('harp', .22), bass(.42)),
  ] }),
});
