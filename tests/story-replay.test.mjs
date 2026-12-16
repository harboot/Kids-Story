import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { storyMetadata } from '../stories/catalog.js';

// The replay button plays a scene's opening again: the shell resets the scene with
// the camera, so every story action of the opening happens again (same sounds).
test('the shell resets the scene when the opening cinematic plays (start and replay)', () => {
  const shell = readFileSync(new URL('../core/story-shell.js', import.meta.url), 'utf8');
  const body = shell.slice(shell.indexOf('function playIntro()'), shell.indexOf('intro.play();', shell.indexOf('function playIntro()')));
  assert.match(body, /active\?\.reset\?\.\(\)/);
});

for (const meta of Object.values(storyMetadata)) test(`${meta.id}: after a reset, each scene's opening plays its story actions again`, async () => {
  const story = (await import(`../stories/${meta.id}/index.js`)).default;
  const factories = story.load().sceneFactories;
  factories.forEach((entry, index) => {
    if (meta.scenes[index]?.kind === 'reading') return;
    let cues = [];
    const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { cues.push(cue); return true; } } } });
    const scene = loader.load(entry, index);
    assert.ok((scene.config.intro?.duration ?? 10) <= 14, `${entry.id}: the opening lasts at most 14 seconds`);
    const seconds = scene.config.intro?.duration ?? 10;
    const play = () => { cues = []; for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); return new Set(cues); };
    const first = play();
    scene.reset?.();
    const again = play();
    for (const cue of first) assert.ok(again.has(cue), `${entry.id}: a sound of the opening plays again after a reset`);
    loader.unload();
  });
});
