import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { recordedWatchTimeline } from './helpers/watch-timeline-lock.mjs';

test('recorded Watch films retain timing, narration, audio bytes and exported beats', async () => {
  const expected = JSON.parse(await readFile(new URL('./fixtures/watch-timeline-lock.json', import.meta.url), 'utf8'));
  const actual = await recordedWatchTimeline();
  assert.deepEqual(actual, expected, 'Recorded Watch timeline changed. Do not update the baseline to pass visual-only work; see docs/WATCH.md.');
});
