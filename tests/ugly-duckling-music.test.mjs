import { test } from 'node:test';
import story from '../stories/ugly-duckling/index.js';
import { MUSIC } from '../stories/ugly-duckling/music.js';
import { checkBandMusic } from './helpers/story-checks.mjs';

test('every scene has its own music for several instruments, with changing sections', () => {
  checkBandMusic(story, MUSIC, { beatsPerBar: 6 });
});
