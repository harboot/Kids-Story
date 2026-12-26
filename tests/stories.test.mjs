import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { storyMetadata } from '../stories/catalog.js';
import { createSceneLoader } from '../core/scene-loader.js';

for (const [id, metadata] of Object.entries(storyMetadata)) {
  test(`${id}: every scene matches its metadata and has content`, async () => {
    const definition = (await import(`../stories/${id}/index.js`)).default;
    assert.equal(definition.id, id);
    const { sceneFactories, ...rest } = definition.load();
    // The shell reads the AR models from the story itself; in load() no AR button would show.
    assert.equal(rest.arModels, undefined);
    for (const { id: sceneId } of metadata.scenes) if (definition.arText?.[sceneId]) assert.equal(typeof definition.arModels?.[sceneId], 'function', `AR model of ${sceneId}`);
    assert.deepEqual(sceneFactories.map(entry => entry.id), metadata.scenes.map(scene => scene.id));
    const loader = createSceneLoader(THREE);
    for (const [index, entry] of sceneFactories.entries()) {
      const scene = loader.load(entry, index), meta = metadata.scenes[index];
      assert.equal(scene.config.title, meta.title);
      assert.equal(scene.config.text, meta.text);
      assert.ok(meta.text.split(/[.!?]\s/).length <= 3, 'one to three short sentences');
      if (meta.kind === 'reading') {
        assert.ok(scene.reading.title && scene.reading.sections.every(section => section.heading && section.paragraphs.length));
        assert.ok(scene.reading.sections.length > 0);
        assert.ok(scene.reading.facts.length > 0 && scene.reading.sources.length > 0);
        assert.equal(scene.tapTargets.length, 0);
        assert.equal(scene.scene.children.length, 0);
      } else {
        assert.ok(scene.tapTargets.length > 0, 'at least one object reacts to taps');
      }
      for (const target of scene.tapTargets) assert.doesNotThrow(() => target.onTap({}), target.id);
      for (let i = 0; i < 120; i++) scene.update?.(1 / 60);
      scene.reset?.();
    }
    loader.unload();
  });
}
