import { test } from 'node:test';
import story from '../stories/seed-to-rice/index.js';
import { MUSIC } from '../stories/seed-to-rice/music.js';
import { checkBandMusic } from './helpers/story-checks.mjs';

test('every scene has its own music for several instruments, with changing sections', () => {
  checkBandMusic(story, MUSIC, { beatsPerBar: 4 });
});
