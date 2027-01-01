// Test-only snapshot builder. Never write the baseline automatically during a test.
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { NARRATION } from '../../core/narration.js';
import { buildScene } from './story-checks.mjs';

const root = new URL('../../', import.meta.url);
const gitBlobSha = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');

export async function recordedWatchTimeline() {
  const groups = new Map();
  for (const [lang, entries] of Object.entries(NARRATION)) {
    for (const entry of entries) {
      const storyId = /^stories\/([^/]+)\/narration\//.exec(entry.file)?.[1];
      if (!storyId) throw new Error('Unexpected narration path: ' + entry.file);
      const scenes = groups.get(storyId) ?? new Map();
      groups.set(storyId, scenes);
      const recordings = scenes.get(entry.scene) ?? {};
      scenes.set(entry.scene, recordings);
      if (recordings[lang]) throw new Error('Duplicate recording: ' + entry.file);
      const bytes = await readFile(new URL(entry.file, root));
      const revision = gitBlobSha(bytes);
      if (bytes.length !== entry.size)
        throw new Error('Narration manifest does not match file: ' + entry.file);
      // The cache revision is an opaque version label, not always the Git blob SHA.
      recordings[lang] = { ...entry, blobSha: revision };
    }
  }
  const result = {};
  for (const [id, recorded] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    const dir = new URL('stories/' + id + '/', root);
    const { default: story } = await import(new URL('index.js', dir));
    const factories = story.load().sceneFactories;
    const constants = {};
    // Explicit authored beat/action constants in a story that has recorded narration.
    for (const name of (await readdir(dir)).filter(n => n.endsWith('-watch.js')).sort()) {
      const module = await import(new URL(name, dir));
      const timings = Object.fromEntries(Object.entries(module).filter(([key]) => /_(FILM|STEPS)$/.test(key)));
      if (Object.keys(timings).length) constants[name] = timings;
    }
    const scenes = {};
    for (const [id, recordings] of recorded) {
      const index = factories.findIndex(entry => entry.id === id);
      if (index < 0) throw new Error('Missing recorded scene: ' + id);
      const { loader, scene } = buildScene(factories, index);
      try {
        const watch = scene.watch;
        if (!watch?.captionTimes) throw new Error('Missing recorded film/captions: ' + id);
        const captions = {};
        for (const lang of Object.keys(recordings)) {
          const lines = lang === 'en' ? story.scenes.find(entry => entry.id === id)?.narration
            : story.translations?.[lang]?.scenes?.[id]?.narration;
          if (!lines || lines.length !== watch.captionTimes.length)
            throw new Error('Recorded caption count mismatch: ' + id + ' / ' + lang);
          captions[lang] = lines;
        }
        scenes[id] = {
          tempo: watch.tempo,
          duration: watch.duration,
          shots: watch.shots.map(shot => shot.at),
          captionTimes: [...watch.captionTimes],
          captions,
          recordings,
        };
      } finally { loader.unload(); }
    }
    result[id] = { constants, scenes };
  }
  return result;
}
