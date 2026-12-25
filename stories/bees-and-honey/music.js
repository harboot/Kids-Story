import { lead, play, second, theme } from '../../core/score-parts.js';
import { CHORDS, bass, pad, plucks, blocks as tap, ripple, shaker, strum, twinkle } from '../../core/band.js';

// The background music of "Bees and Honey" (core/score.js), one piece per scene, in four.
// BIBI is her own tune, a busy little hum that comes back in every scene. All tunes are new.
const { C, Dm, Em, F, G, Am } = CHORDS;

export const BIBI = theme(4, [C, F, G, C, Am, Dm, G, C],
  '76:.5 77:.5 79 76 72 | 77:.5 79:.5 81 77 - | 79:.5 77:.5 74 71 74 | 76:3 - | 81:.5 79:.5 76 72 76 | 77 74:.5 76:.5 77 81 | 79 74 77 71 | 72:3 -');
/** The hive hums together: long, warm notes. */
export const HIVE = theme(4, [F, C, Dm, Am, F, Em, G, C],
  '69:2 72:2 | 76:3 72 | 74:2 77:2 | 76:4 | 81:2 77:2 | 79:2 76:2 | 74 77 79 74 | 76:4');
/** The sky: long leaps up, and a glide down. */
export const SKY = theme(4, [C, G, Am, F, C, Em, G, C],
  '72 76 79:2 | 83:2 79 74 | 76 81 84:2 | 81:3 77 | 79 84 88:2 | 83:2 79 76 | 77 74 79 83 | 84:4');
/** Nectar: slow, sweet steps, with a sip at the end of each line. */
export const SWEET = theme(4, [F, Am, Dm, G, F, C, G, C],
  '77:1.5 76:.5 77 81 | 79:2 76:2 | 74:1.5 76:.5 77 74 | 79:3 - | 81:1.5 79:.5 77 81 | 84:2 79:2 | 77 76 74 71 | 72:3 -');
/** Blossom: a skipping spring tune that hops from flower to flower. */
export const BLOSSOM = theme(4, [G, C, G, F, Em, C, F, G],
  '74 71:.5 74:.5 79 74 | 76 72:.5 76:.5 79:2 | 83 79:.5 83:.5 86 83 | 81:2 77:2 | 83 79:.5 76:.5 79 83 | 84 79:.5 76:.5 72:2 | 81 77 72 77 | 79:3 -');
/** Dance: short steps left and right, and a turn. */
export const DANCE = theme(4, [Am, F, G, C, Am, F, G, Am],
  '69:.5 72:.5 76 74:.5 72:.5 76 | 77:.5 76:.5 72 69:2 | 71:.5 74:.5 79 77:.5 74:.5 71 | 72:2 76 - | 81:.5 79:.5 76 72:.5 76:.5 81 | 84 81 77:2 | 83:.5 81:.5 79 74:.5 77:.5 74 | 69:3 -');
/** Rain: single drops first, then they run together. */
export const DROPS = theme(4, [C, Am, F, G, C, Em, F, C],
  '79 - 76 - | 72 76 - 81 | 77 - 72:.5 77:.5 81 | 79:2 - 74 | 76:.5 79:.5 84 79 76 | 83 - 79 76 | 77:.5 81:.5 79 77 74 | 72:3 -');
/** Sharing: a little call that every voice answers. */
export const PASS = theme(4, [F, C, Dm, C, F, Am, G, C],
  '77:.5 79:.5 81 - 77 | 76:.5 77:.5 79 - 76 | 74:.5 76:.5 77 81 77 | 79:3 - | 81:.5 83:.5 84 81 77 | 76 81 84 81 | 79:.5 77:.5 74 71 74 | 72:3 -');
/** Fanning: a lullaby for a night shift. */
export const HUSH = theme(4, [C, Em, F, C, Am, F, Dm, G],
  '76 - 79 - | 83 - 79 76 | 77 - 81:.5 79:.5 77 | 76:3 - | 72 - 76 81 | 84 81 77 - | 74:.5 77:.5 81 77 74 | 79:3 -');
/** Wax: six steps and a click, like the sides of a room. */
export const LIDS = theme(4, [C, G, Am, F, C, Dm, G, C],
  '72:.5 74:.5 76:.5 77:.5 79 84 | 83:3 - | 81:.5 79:.5 76:.5 74:.5 72 76 | 77:3 - | 84 - 79 76 | 77:.5 79:.5 81 - 77 | 79:.5 77:.5 74 71 74 | 72:3 -');
/** Breakfast: a sunny tune for the last page. */
export const BREAD = theme(4, [F, C, Dm, F, F, C, G, C],
  '77:.5 79:.5 81 84 81 | 79 76 72 - | 74:.5 76:.5 77 81 77 | 81:2 79 77 | 81:.5 84:.5 81 77 81 | 79 84 79 76 | 74:.5 76:.5 77 74 71 | 72:3 -');

const piece = score => Object.freeze({ beatsPerBar: 4, ...score });
export const MUSIC = Object.freeze({
  // The hive wakes up one voice at a time.
  morning: piece({ beat: .44, room: .2, sections: [
    play(HIVE, lead('musicBox', .5), pad(.18), bass(.32), twinkle(.08)),
    play(BIBI, lead('clarinet', .46), ripple('harp', .24), second('strings', .14), bass(.42), shaker(.05)),
    play(BIBI, lead('marimba', .85), plucks(.38), bass(.46), shaker(.08), twinkle(.08)),
    play(HIVE, lead('horn', .42), second('voice', .18), ripple('harp', .22), bass(.42)),
  ] }),
  // Tiptoe on the board, and then the wide sky.
  flight: piece({ beat: .4, room: .18, sections: [
    play(BIBI, lead('pizzicato', .7), bass(.36), pad(.12), twinkle(.08)),
    play(SKY, lead('flute', .5), ripple('harp', .3), second('strings', .2), bass(.44), shaker(.07)),
    play(BIBI, lead('fiddle', .42), strum(.24), bass(.46), tap(.12), shaker(.08)),
    play(SKY, lead('horn', .42), ripple('guitar', .24), pad(.18), bass(.46), twinkle(.09)),
  ] }),
  // Noon in the flowers: warm and a little sleepy, until she is full.
  nectar: piece({ beat: .47, room: .2, sections: [
    play(SWEET, lead('clarinet', .46), ripple('harp', .28), bass(.38), pad(.14)),
    play(SWEET, lead('voice', .42), ripple('guitar', .22), second('strings', .16), bass(.42), twinkle(.09)),
    play(BIBI, lead('marimba', .85), plucks(.36), bass(.46), shaker(.07), tap(.1)),
    play(SWEET, lead('flute', .46), second('horn', .16), ripple('harp', .28), bass(.42), shaker(.06)),
  ] }),
  // A spring morning high in the apple tree.
  pollen: piece({ beat: .4, room: .18, sections: [
    play(BLOSSOM, lead('flute', .5), plucks(.34), bass(.38), twinkle(.08)),
    play(BLOSSOM, lead('fiddle', .42), strum(.22), bass(.44), shaker(.07)),
    play(BIBI, lead('pizzicato', .7), ripple('harp', .26), second('strings', .18), bass(.42), tap(.1)),
    play(BLOSSOM, lead('musicBox', .5), second('voice', .18), ripple('guitar', .22), bass(.44), shaker(.07)),
  ] }),
  // Evening on the dance floor.
  dance: piece({ beat: .36, room: .2, sections: [
    play(DANCE, lead('marimba', .85), bass(.44), shaker(.08), tap(.1)),
    play(DANCE, lead('fiddle', .44), strum(.26), bass(.48), shaker(.09), tap(.12)),
    play(BIBI, lead('clarinet', .48), plucks(.38), second('strings', .16), bass(.46), tap(.12)),
    play(DANCE, lead('flute', .48), second('horn', .18), strum(.24), bass(.5), shaker(.09), twinkle(.09)),
  ] }),
  // Drops on the leaf, cosy underneath.
  rain: piece({ beat: .45, room: .24, sections: [
    play(DROPS, lead('musicBox', .5), pad(.14), bass(.32)),
    play(DROPS, lead('clarinet', .46), ripple('harp', .24), bass(.4), twinkle(.08)),
    play(BIBI, lead('pizzicato', .7), ripple('guitar', .22), second('horn', .14), bass(.42), shaker(.06)),
    play(DROPS, lead('flute', .46), second('strings', .18), ripple('harp', .26), bass(.42), tap(.08)),
  ] }),
  // From hand to hand: each section hands the tune to another voice.
  sharing: piece({ beat: .4, room: .22, sections: [
    play(PASS, lead('pizzicato', .7), bass(.4), tap(.1), shaker(.06)),
    play(PASS, lead('clarinet', .48), plucks(.34), bass(.44), shaker(.07)),
    play(BIBI, lead('marimba', .85), ripple('harp', .24), second('strings', .16), bass(.44), tap(.1)),
    play(PASS, lead('horn', .42), second('flute', .2), strum(.22), bass(.46), twinkle(.09)),
  ] }),
  // The night shift: soft wings under the stars.
  fanning: piece({ beat: .46, room: .28, sections: [
    play(HUSH, lead('musicBox', .5), pad(.14), bass(.3)),
    play(HUSH, lead('flute', .44), ripple('harp', .24), bass(.38), twinkle(.08)),
    play(BIBI, lead('clarinet', .44), ripple('guitar', .22), second('strings', .16), bass(.4)),
    play(HUSH, lead('voice', .4), second('horn', .14), ripple('harp', .26), bass(.4), twinkle(.09)),
  ] }),
  // Lids of wax in the morning sun.
  wax: piece({ beat: .4, room: .22, sections: [
    play(LIDS, lead('marimba', .8), bass(.4), tap(.09)),
    play(LIDS, lead('clarinet', .46), plucks(.34), bass(.44), shaker(.07)),
    play(BIBI, lead('flute', .46), ripple('harp', .26), second('strings', .16), bass(.44), tap(.1)),
    play(LIDS, lead('fiddle', .4), second('horn', .16), strum(.24), bass(.46), twinkle(.1)),
  ] }),
  // Everybody at one table: the whole band plays Bibi's tune.
  breakfast: piece({ beat: .38, room: .2, sections: [
    play(BREAD, lead('guitar', .6), bass(.4), tap(.09)),
    play(BIBI, lead('clarinet', .46), plucks(.36), second('strings', .16), bass(.46), shaker(.08)),
    play(BREAD, lead('fiddle', .42), strum(.26), second('horn', .16), bass(.48), tap(.12)),
    play(BIBI, lead('flute', .48), second('voice', .2), ripple('harp', .28), bass(.48), shaker(.09), twinkle(.1)),
  ] }),
});
