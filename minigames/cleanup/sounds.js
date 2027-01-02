// Every sound of the game, rendered once while the first card is open.
import { CHORDS, bass, blocks, plucks, ripple, shaker, strum } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';
import { bubble, finish, note, rush, stereo, voice } from '../shared/synth.js';

const arch = t => Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .6;
/** One "woof" of a small, friendly dog. */
const woof = (out, at, pitch, level) => { voice(out, at, .15, level, t => pitch * (.85 + .5 * Math.sin(Math.PI * Math.min(1, t * 1.15))), arch, 900); rush2(out, at, level); };
const rush2 = (out, at, level) => bubble(out, at, 170, level * .7, 0, false, 40);
/** A toy lands in its box: a hollow knock and a bright note; five in a row climb a scale. */
const stored = pitch => () => {
  const out = stereo(1);
  for (const [at, low] of [[.002, 190], [.07, 240]]) bubble(out, at, low, .4, 0, false, 34);
  rush(out, { low: 300, high: 1800, level: .5, seed: pitch, envelope: t => Math.min(1, t * 200) * Math.exp(-t * 36) });
  note(out, 'marimba', pitch, .03, .24); note(out, 'glockenspiel', pitch + 12, .1, .07, { pan: .25 });
  return finish(out, .42);
};
export const SCALE = Object.freeze([65, 67, 69, 72, 74]);

/** name: renders the sound as [left, right]. */
export const SOUNDS = Object.freeze({
  // A toy is picked up: a small rising pop.
  take() { const out = stereo(.4); bubble(out, .002, 420, .3, 0, false, 30); bubble(out, .05, 640, .22, 0, false, 34); return finish(out, .24); },
  ...Object.fromEntries(SCALE.map((pitch, i) => ['store' + (i + 1), stored(pitch)])),
  // The wrong box: two soft low notes, friendly and never a buzzer.
  wrong() { const out = stereo(.9); note(out, 'pizzicato', 55, .002, .24); note(out, 'pizzicato', 51, .16, .24); note(out, 'clarinet', 55, .01, .08, { seconds: .14 }); note(out, 'clarinet', 51, .17, .08, { seconds: .22 }); return finish(out, .32); },
  // Let go beside the boxes: it drops back with a soft thud.
  back() { const out = stereo(.6); rush(out, { low: 200, high: 1300, level: .5, seed: 23, envelope: t => Math.sin(Math.PI * Math.min(1, t * 1.6)) ** 2 * .4 }); bubble(out, .34, 160, .5, 0, false, 32); return finish(out, .24); },
  // A toy jumps by itself.
  hop() { const out = stereo(.7); voice(out, .002, .2, .12, t => 300 + 420 * t, arch, 1200); note(out, 'marimba', 77, .16, .12); return finish(out, .24); },
  bark() { const out = stereo(.75); woof(out, .005, 330, .22); woof(out, .3, 370, .24); return finish(out, .28); },
  cheer() {
    const out = stereo(3.2);
    [53, 60, 65, 69, 72, 77].forEach((pitch, i) => note(out, 'marimba', pitch, i * .09, .15 + i * .012, { pan: -.4 + i * .16 }));
    for (const pitch of [53, 60, 65, 69]) note(out, 'guitar', pitch, .62, .14, { seconds: 1.2 });
    [77, 81, 84, 89].forEach((pitch, i) => note(out, 'glockenspiel', pitch, .62 + i * .11, .075, { pan: .5 - i * .3 }));
    return finish(out, .5);
  },
  ohno() {
    const out = stereo(1.8);
    for (const [pitch, at, seconds] of [[67, 0, .26], [66, .3, .26], [65, .6, .75]]) { note(out, 'clarinet', pitch, at, .2, { seconds }); note(out, 'pizzicato', pitch - 12, at, .14); }
    return finish(out, .36);
  },
  sparkle() { const out = stereo(1.6); [89, 93, 96, 101].forEach((pitch, i) => note(out, 'musicBox', pitch, i * .07, .1, { pan: i * .3 - .45 })); return finish(out, .2); },
});

// A brisk tidying march of the game's own.
const { C, Dm, F, G, Am } = CHORDS;
const TIDY = theme(4, [F, C, F, G, F, Dm, G, C],
  '69:.5 72:.5 77 72 - | 76:.5 74:.5 72 67 - | 69:.5 72:.5 77 81 77 | 79:2 - 74 | 77:.5 76:.5 77 72 69 | 74:.5 72:.5 74 69 - | 71:.5 74:.5 79 77 74 | 72:3 -');
const SHELF = theme(4, [Am, F, C, G, Am, F, G, C],
  '76:1.5 72:.5 69 - | 77:1.5 72:.5 69 - | 76 72 67 72 | 74:3 - | 76:1.5 72:.5 69 - | 77:.5 81:.5 77 72 - | 74:.5 77:.5 79 77 74 | 72:3 -');
export const TIDY_MARCH = Object.freeze({ beat: .38, beatsPerBar: 4, room: .12, loudness: .02, sections: [
  play(TIDY, lead('marimba', .75), strum(.14), bass(.42), blocks(.08)),
  play(SHELF, lead('clarinet', .4), second('musicBox', .14), ripple('guitar', .2), bass(.42), shaker(.06)),
  play(TIDY, lead('guitar', .8), plucks(.28), strum(.1), bass(.42), shaker(.07)),
] });
