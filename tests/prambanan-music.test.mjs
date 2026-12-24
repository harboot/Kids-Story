import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/prambanan/index.js';
import { MUSIC } from '../stories/prambanan/music.js';
import { gending, slendro, pelog } from '../core/gamelan.js';
import { checkBandMusic } from './helpers/story-checks.mjs';

test('every scene has its own music for several instruments, with changing sections', () => {
  checkBandMusic(story, MUSIC, { beatsPerBar: 4, instruments: 3 });
});

test('number notation becomes gamelan parts that lean on the last beat', () => {
  const { chords, tunes } = gending([0, 2, 4, 7, 9], { balungan: ["1 2 3 5", "6 1' 6 5"], song: ['1 . 2 3', ". 6 . 5,"] });
  assert.equal(chords.length, 2);
  assert.deepEqual(tunes.balungan[1].map(note => note[1]), [69, 72, 69, 67]);
  assert.deepEqual(tunes.song, [[[0, 60, 2], [2, 62, 1], [3, 64, 1]], [[1, 69, 2], [3, 55, 1]]]);
  assert.deepEqual(tunes.gong, [[], [[3, 43, 1]]], 'the gong closes the last bar');
  assert.throws(() => gending(slendro, { balungan: ['1 2 4 5'], song: ['1'] }), /tone: 4/);
  assert.notDeepEqual(slendro, pelog);
});
