import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/abc-land/index.js';
import { MUSIC } from '../stories/abc-land/music.js';
import { bars } from '../core/score-parts.js';
import { checkBandMusic } from './helpers/story-checks.mjs';

test('every scene has its own music for several instruments, with changing sections', () => {
  checkBandMusic(story, MUSIC, { beatsPerBar: [3, 4] });
});

test('bars reads pitches, lengths and rests from text', () => {
  assert.deepEqual(bars('72 74:.5 -:.5 76:2 | 77:4'), [[[0, 72, 1], [1, 74, .5], [2, 76, 2]], [[0, 77, 4]]]);
});
