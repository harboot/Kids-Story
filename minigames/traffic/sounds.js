// Every sound of the game, rendered once while the first card is open: soft toy-like engines,
// three friendly horns, the click of the lights and a strolling tune.
import { CHORDS, bass, blocks, pad, plucks, shaker, strum, twinkle } from '../../core/band.js';
import { lead, play, second, theme } from '../../core/score-parts.js';
import { bubble, clamp, finish, note, rush, SOUND_RATE, stereo, TAU, voice } from '../shared/synth.js';

export const LOOPS = Object.freeze(['engine', 'idle']);
// An engine: overtones of a low hum that pulse with every beat of the motor. Whole cycles fit the loop.
function motor(out, hum, beats, depth, level) {
  out.forEach((channel, ear) => {
    for (let i = 0; i < channel.length; i++) {
      const t = i / SOUND_RATE, pulse = 1 - depth + depth * (.5 + .5 * Math.sin(TAU * beats * t + ear * .4)) ** 2;
      let value = 0;
      for (const [h, strength] of [[1, .5], [2, 1], [3, .62], [4, .5], [5, .24], [6, .2], [8, .1]]) value += strength * Math.sin(TAU * hum * h * t + h * h * .7);
      channel[i] += level * value * pulse + level * .4 * Math.sin(TAU * (hum * 2 + .5) * t + ear);
    }
  });
}
// A horn: two reeds a third apart, `beeps` as [start, seconds].
function horn(pitch, beeps, seconds) {
  const out = stereo(seconds), shape = t => clamp(t * 14, 0, 1) * clamp((1 - t) * 9, 0, 1);
  for (const [at, length] of beeps) for (const [ratio, level] of [[1, .12], [1.26, .09]])
    voice(out, at, length, level, () => pitch * ratio, shape, 1500);
  return finish(out, .3);
}
/** name: renders the sound as [left, right]. */
export const SOUNDS = Object.freeze({
  // Cars on the move: a round hum and the rush of tires.
  engine() { const out = stereo(4); motor(out, 62, 15.5, .45, .1); rush(out, { low: 220, high: 1100, level: .5, seed: 3 }); return finish(out, .42, false); },
  // Cars that wait: a slow putt-putt.
  idle() { const out = stereo(4); motor(out, 41, 10.25, .9, .1); rush(out, { low: 120, high: 500, level: .12, seed: 7 }); return finish(out, .4, false); },
  // A car pulls away.
  go() {
    const out = stereo(1.1);
    voice(out, .01, 1, .16, t => 70 + 95 * Math.min(1, t * 1.5) - 22 * clamp((t - .67) * 3, 0, 1), t => Math.min(1, t * 9) * (1 - t) ** 1.2, 420);
    rush(out, { low: 200, high: 1000, level: .4, seed: 11, envelope: t => Math.sin(Math.PI * t) ** 2 });
    return finish(out, .2);
  },
  horn1: () => horn(415, [[.005, .12], [.18, .2]], .48),
  horn2: () => horn(330, [[.005, .3]], .42),
  horn3: () => horn(523, [[.005, .09], [.13, .09], [.26, .16]], .52),
  // The child's tap: the switch clicks.
  switch() {
    const out = stereo(.5);
    for (const [at, pitch] of [[.004, 1500], [.07, 1900]]) bubble(out, at, pitch, .4, 0, false, 120);
    note(out, 'marimba', 69, .01, .16); return finish(out, .34);
  },
  green() { const out = stereo(1.1); [76, 83].forEach((pitch, i) => { note(out, 'marimba', pitch, i * .09, .18); note(out, 'glockenspiel', pitch + 12, i * .09, .05, { pan: .3 - i * .6 }); }); return finish(out, .36); },
  // A car is across: one soft drop. Enough cars are across: a little fanfare.
  pass() { const out = stereo(.5); note(out, 'musicBox', 88, .005, .1); return finish(out, .12); },
  goal() { const out = stereo(1.5); [72, 76, 79, 84].forEach((pitch, i) => { note(out, 'marimba', pitch, i * .1, .18); note(out, 'glockenspiel', pitch + 12, i * .1, .05); }); return finish(out, .38); },
  whistle() {
    const out = stereo(.8);
    for (const [at, seconds] of [[.01, .16], [.24, .45]]) voice(out, at, seconds, .12, t => 2050 + 45 * Math.sin(t * seconds * 190), t => clamp(t * 12, 0, 1) * clamp((1 - t) * 6, 0, 1), 2100);
    return finish(out, .18);
  },
  cheer() {
    const out = stereo(3.2);
    [60, 64, 67, 72, 76, 79].forEach((pitch, i) => note(out, 'marimba', pitch, i * .09, .15 + i * .012, { pan: -.4 + i * .16 }));
    for (const pitch of [60, 67, 72, 76]) note(out, 'harp', pitch, .62, .12, { seconds: 1.2 });
    [84, 88, 91, 96].forEach((pitch, i) => note(out, 'glockenspiel', pitch, .62 + i * .11, .075, { pan: .5 - i * .3 }));
    return finish(out, .5);
  },
  ohno() {
    const out = stereo(1.8);
    for (const [pitch, at, seconds] of [[67, 0, .26], [66, .3, .26], [65, .6, .75]]) { note(out, 'clarinet', pitch, at, .2, { seconds }); note(out, 'pizzicato', pitch - 12, at, .14); }
    return finish(out, .36);
  },
  sparkle() { const out = stereo(1.6); [91, 96, 100, 103].forEach((pitch, i) => note(out, 'musicBox', pitch, i * .07, .1, { pan: i * .3 - .45 })); return finish(out, .2); },
});

// A drive through town: a cheerful walking tune of the game's own.
const { C, Dm, F, G, Am } = CHORDS;
const STREET = theme(4, [C, F, G, C, Am, Dm, G, C],
  '67 72:.5 74:.5 76 72 | 77:.5 76:.5 74:.5 72:.5 69 - | 71 74:.5 76:.5 77 74 | 76:3 - | 76 81:.5 79:.5 76 72 | 74:.5 76:.5 77 74 69 | 71:.5 74:.5 79 77 74 | 72:3 -');
const AVENUE = theme(4, [F, G, C, Am, F, G, C, G],
  '81:1.5 77:.5 72 - | 79:1.5 74:.5 71 - | 76:.5 79:.5 84 79 76 | 72:3 - | 77 81:.5 79:.5 77 72 | 74 79:.5 77:.5 74 71 | 72:.5 76:.5 79 76 72 | 74:3 -');
export const TOWN_DRIVE = Object.freeze({ beat: .46, beatsPerBar: 4, room: .14, loudness: .02, sections: [
  play(STREET, lead('clarinet', .44), plucks(.34), bass(.42), blocks(.07)),
  play(AVENUE, lead('marimba', .78), second('musicBox', .14), strum(.18), bass(.42), shaker(.07)),
  play(STREET, lead('pizzicato', .7), pad(.1), strum(.16), bass(.42), shaker(.07), twinkle(.06)),
] });
