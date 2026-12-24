import { lead, play, second, theme } from '../../core/score-parts.js';

// The background music of "Cinderella" (core/score.js): a small chamber band without drums.
// Cinderella is an oboe, her wishes are a music box, the stepsisters a grumpy bassoon with a
// shrill clarinet. In the kitchen the broom keeps time. Her tune (CINDERS) returns in each scene.
const C = [48, 55, 64], G = [43, 55, 59], Am = [45, 60, 64], F = [41, 57, 60], Dm = [50, 57, 65], E = [40, 56, 59];

const CINDERS = theme(4, [Am, Dm, G, C, F, Dm, E, Am], '69:1.5 71:.5 72 76 | 74:1.5 72:.5 69:2 | 71:1.5 72:.5 74 79 | 76:3 - | 77:1.5 76:.5 74 72 | 74 69 65:2 | 68 71 76 74 | 69:3 -');
const WISH = theme(4, [C, G, Am, F, C, F, G, C], '76:2 79 84 | 83:1.5 81:.5 79:2 | 81 84 76:2 | 77:1.5 79:.5 81:2 | 79 76 84:2 | 81 84 81 77 | 79 77 74 71 | 72:3 -');
// "Faster! Faster!" The bassoon stamps, the clarinet squeaks back.
const SISTERS = { ...theme(4, [Am, E, Am, E], '57:.5 -:.5 57:.5 59:.5 60:.5 -:.5 64 | 63:.5 64:.5 62:.5 -:.5 59 - | 57:.5 -:.5 57:.5 59:.5 60:.5 -:.5 69 | 68:.5 69:.5 67:.5 -:.5 64 -') };
SISTERS.tunes = { ...SISTERS.tunes, reply: [[], [[3, 83, .4], [3.5, 80, .4]], [], [[3, 88, .4], [3.5, 83, .4]]] };

// The royal messenger: a trumpet call that the palace scenes can use again.
const FANFARE = theme(4, [C, C, F, G, C, F, G, C], '72 72:.5 72:.5 76 79 | 84:3 - | 81 81:.5 81:.5 84 81 | 79:3 - | 72 72:.5 76:.5 79 84 | 86 84 81:2 | 79 83 86 83 | 84:3 -');

// The godmother's magic: quick little runs up to the stars.
const MAGIC = theme(4, [C, Am, F, G, C, Am, G, C], '79 84 88:2 | 84 81 76:2 | 77:.5 81:.5 84:.5 89:.5 88 84 | 86:3 - | 79 84 88 91 | 88 84 81:2 | 89:.5 88:.5 86:.5 83:.5 79 83 | 84:3 -');

// The gown: a slow, wide tune that opens like a door.
const GLOW = theme(4, [C, F, C, G, Am, F, G, C], '67 72 76:2 | 77 76 72:2 | 79:2 76 72 | 74:3 - | 76 81 84:2 | 84 81 77:2 | 79 83 86 83 | 84:3 -');

// The ball is a real waltz in three; her own tune returns in it.
const WALTZ = theme(3, [C, C, G, G, G, G, C, C], '67 72 76 | 79:2 79 | 79 77 74 | 77:2 77 | 71 74 77 | 81:2 79 | 79 77 74 | 76:3'), TWIRL = theme(3, [F, F, C, C, Dm, G, C, C], '81:2 84 | 81 77 81 | 79:2 84 | 79 76 79 | 77:2 81 | 77 74 71 | 72 76 79 | 84:3'), CINDERS3 = theme(3, [Am, Dm, E, Am, Dm, F, E, Am], '69 71 72 | 77:2 74 | 71 68 71 | 72:3 | 77 76 74 | 72:2 69 | 71 74 71 | 69:3');

// Midnight: her tune, out of breath, with the clock ticking under it.
const CHASE = theme(4, [Am, E, Am, Dm, Am, F, E, Am], '69:.5 71:.5 72:.5 74:.5 76 72 | 76:.5 74:.5 71:.5 68:.5 71:2 | 69:.5 71:.5 72:.5 74:.5 76 81 | 77:1.5 76:.5 74:2 | 76:.5 77:.5 76:.5 74:.5 72 69 | 72:.5 74:.5 72:.5 69:.5 65:2 | 68:.5 71:.5 74:.5 76:.5 74 71 | 69:3 -');

// The way home at dawn: light steps and the first birds.
const DAWN = theme(4, [F, C, Dm, Am, F, C, G, C], '72:1.5 74:.5 77 81 | 79:3 76 | 77 74 69:2 | 72:3 - | 77 81 84 81 | 79 76 72:2 | 74 79 77 71 | 72:3 -');

// The wedding: her own tune at last in a major key.
const JOY = theme(4, [C, F, G, C, F, Dm, G, C], '76:1.5 77:.5 79 84 | 81:1.5 79:.5 77:2 | 74:1.5 76:.5 77 83 | 84:3 - | 84:1.5 83:.5 81 79 | 77 81 74:2 | 71 74 79 77 | 72:3 -');

const right = { pan: .35 };
const broom = (level = .12) => ({ instrument: 'shaker', level, pan: -.4, hits: [[0, 60, 1], [2, 60, 1, .7]] });
const tiptoe = (level = .5) => ({ instrument: 'pizzicato', level, pan: .25, pattern: [[0, 0, .5], [1, 1, .4, .7], [2, 2, .4, .8], [3, 1, .4, .7]] });
const harp = (level = .3) => ({ instrument: 'harp', level, pan: .35, pattern: [[0, 0, 2], [.5, 1, 1, .7], [1, 2, 1, .8], [2, 3, 1.5, .8], [3, 2, 1, .6]] });
const march = (level = .3) => ({ instrument: 'cello', level, pan: .2, pattern: [[0, 0, .8], [2, 1, .8, .7]] });
const trot = (level = .12) => ({ instrument: 'woodblock', level, pan: -.4, hits: [[0, 72, 1], [.5, 76, 1, .5], [1, 72, 1, .7], [2, 72, 1], [2.5, 76, 1, .5], [3, 72, 1, .7]] });
const oom = (level = .5) => [{ instrument: 'cello', level: level * .7, pan: .1, pattern: [[0, 0, .9]] }, { instrument: 'pizzicato', level, pan: .3, pattern: [[1, 1, .5, .8], [1, 2, .5, .8], [2, 1, .5, .7], [2, 2, .5, .7]] }];
const clockwork = (level = .2) => ({ instrument: 'woodblock', level, pan: -.3, hits: [[0, 79, 1], [.5, 72, 1, .5], [1, 79, 1, .8], [1.5, 72, 1, .5], [2, 79, 1], [2.5, 72, 1, .5], [3, 79, 1, .8], [3.5, 72, 1, .5]] });
const tick = (level = .1) => ({ instrument: 'woodblock', level, pan: .5, hits: [[1, 79], [3, 76, .5, .8]] });

const piece = score => Object.freeze({ beatsPerBar: 4, room: .16, loudness: .02, ...score });

/** One score per scene, in the order of the story. */
export const MUSIC = Object.freeze({
  hearth: piece({ beat: .5, sections: [
    play(CINDERS, lead('oboe', .6), tiptoe(), broom()),
    play(SISTERS, lead('bassoon', .7), { instrument: 'clarinet', tune: 'reply', level: .5, ...right }, tiptoe(.4), tick()),
    play(WISH, lead('musicBox', .8), harp(), second('cello', .26)),
    play(CINDERS, lead('oboe', .5), lead('musicBox', .35, { transpose: 12, ...right }), tiptoe(.4), second('cello', .24), broom(.08)),
  ] }),
  invitation: piece({ beat: .42, sections: [
    play(FANFARE, lead('trumpet', .6), second('horn', .3), march(), trot()),
    play(SISTERS, lead('bassoon', .65), { instrument: 'clarinet', tune: 'reply', level: .5, ...right }, tiptoe(.45), trot(.08)),
    play(WISH, lead('musicBox', .7), lead('oboe', .3, right), harp(), second('cello', .24)),
    play(CINDERS, lead('oboe', .55), tiptoe(.4), second('horn', .2), march(.2)),
  ] }),
  goodbye: piece({ beat: .54, loudness: .018, sections: [
    play(CINDERS, lead('cello', .7, { transpose: -12 }), harp(.3)),
    play(SISTERS, { instrument: 'clarinet', tune: 'reply', level: .35, ...right }, lead('bassoon', .35), trot(.06)),
    play(WISH, lead('musicBox', .75), lead('glockenspiel', .2, right), second('cello', .24)),
    play(CINDERS, lead('oboe', .55), harp(.26), second('horn', .18)),
  ] }),
  godmother: piece({ beat: .48, sections: [
    play(WISH, lead('oboe', .5), harp(.3), second('choir', .2)),
    play(MAGIC, lead('musicBox', .8), lead('glockenspiel', .25, right), tiptoe(.45), second('choir', .2)),
    play(CINDERS, lead('clarinet', .5), tiptoe(.4), second('cello', .24)),
    play(MAGIC, lead('whistle', .4), harp(.32), lead('musicBox', .4, right), second('horn', .22)),
  ] }),
  gown: piece({ beat: .48, sections: [
    play(MAGIC, lead('glockenspiel', .4), harp(.32), second('choir', .22)),
    play(GLOW, lead('voice', .5), harp(.32), second('cello', .26), second('choir', .18)),
    play(CINDERS, lead('oboe', .5), tiptoe(.35), lead('musicBox', .3, { transpose: 12, ...right })),
    play(GLOW, lead('fiddle', .45), lead('musicBox', .35, { transpose: 12, ...right }), harp(.3), second('horn', .22)),
  ] }),
  ball: piece({ beat: .36, beatsPerBar: 3, sections: [
    play(WALTZ, lead('fiddle', .55), ...oom()),
    play(TWIRL, lead('fiddle', .5), lead('glockenspiel', .2, right), ...oom()),
    play(CINDERS3, lead('oboe', .55), ...oom(.35)),
    play(WALTZ, lead('horn', .5), second('choir', .16), ...oom()),
    play(TWIRL, lead('clarinet', .5), lead('musicBox', .3, right), ...oom()),
    play(WALTZ, lead('fiddle', .5), lead('trumpet', .22, right), second('horn', .2), ...oom()),
  ] }),
  midnight: piece({ beat: .37, sections: [
    play(CHASE, lead('fiddle', .5), march(.35), clockwork()),
    play(CHASE, lead('clarinet', .45), lead('glockenspiel', .2, { transpose: 12, ...right }), tiptoe(.45), clockwork(.16)),
    play(WISH, lead('musicBox', .6), harp(.3), second('horn', .24), clockwork(.08)),
    play(CINDERS, lead('oboe', .5), second('choir', .2), tiptoe(.4), clockwork(.12)),
    play(CHASE, lead('fiddle', .45), lead('bassoon', .4, { transpose: -24, ...right }), march(.35), clockwork()),
  ] }),
  pumpkin: piece({ beat: .46, loudness: .018, sections: [
    play(CINDERS, lead('clarinet', .5), second('cello', .28), tiptoe(.3)),
    play(DAWN, lead('whistle', .4), harp(.3), tiptoe(.4)),
    play(WISH, lead('musicBox', .7), second('choir', .18), harp(.26)),
    play(DAWN, lead('oboe', .5), lead('glockenspiel', .2, { transpose: 12, ...right }), tiptoe(.4), second('horn', .22)),
  ] }),
  slipper: piece({ beat: .44, sections: [
    play(FANFARE, lead('trumpet', .5), second('horn', .28), march(.3), tiptoe(.35)),
    play(SISTERS, lead('bassoon', .7), { instrument: 'clarinet', tune: 'reply', level: .5, ...right }, tiptoe(.45), tick()),
    play(CINDERS, lead('oboe', .5), harp(.28), second('cello', .24)),
    play(GLOW, lead('fiddle', .45), lead('glockenspiel', .22, { transpose: 12, ...right }), harp(.3), second('horn', .22)),
  ] }),
  wedding: piece({ beat: .43, sections: [
    play(JOY, lead('trumpet', .45), second('horn', .28), march(.32), harp(.24)),
    play(GLOW, lead('voice', .5), harp(.32), second('choir', .2), tiptoe(.35)),
    play(JOY, lead('oboe', .5), lead('glockenspiel', .22, { transpose: 12, ...right }), tiptoe(.45), second('cello', .24)),
    play(JOY, lead('fiddle', .5), lead('trumpet', .25, right), second('horn', .24), harp(.3), march(.28)),
  ] }),
});
