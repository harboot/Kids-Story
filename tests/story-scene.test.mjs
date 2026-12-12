import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createStoryScene, createHitBox, STORY_SCENE } from '../core/story-scene.js';
import { createTapReaction, pulse } from '../core/tap-reactions.js';
import { createSceneLoader, disposeObjectTree } from '../core/scene-loader.js';

const base = { id: 'test', title: 'Test', text: 'A short story.' };

test('story scene template fills defaults and assigns tap targets to the scene', () => {
  const scene = new THREE.Scene(), object = new THREE.Group();
  const result = createStoryScene({ ...base, renderScene: scene }).complete({ tapTargets: [{ id: 'a', object, onTap() {} }] });
  assert.equal(result.scene, scene);
  assert.deepEqual(result.position, [...STORY_SCENE.position]);
  assert.equal(result.tapTargets[0].sceneId, 'test');
  assert.equal(result.config.text, 'A short story.');
});

test('story scene template rejects missing text, bad poses and bad targets', () => {
  const scene = new THREE.Scene();
  assert.throws(() => createStoryScene({ ...base, text: ' ', renderScene: scene }), TypeError);
  assert.throws(() => createStoryScene({ ...base, renderScene: scene, position: [0, 5, 0], target: [0, 1, 0] }), TypeError);
  assert.throws(() => createStoryScene({ ...base, renderScene: scene, framing: { minVerticalFov: 80 } }), RangeError);
  const template = createStoryScene({ ...base, renderScene: scene });
  assert.throws(() => template.complete({ tapTargets: [{ id: 'a', object: new THREE.Group() }] }), TypeError);
  assert.throws(() => template.complete({ update: 1 }), TypeError);
});

test('hit boxes draw nothing but can be picked', () => {
  const group = new THREE.Group(), hit = createHitBox(THREE, group, { radius: 1 });
  assert.equal(hit.visible, true);
  assert.equal(hit.material.visible, false, 'the renderer skips it');
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 0, -1));
  assert.equal(ray.intersectObject(group, true)[0]?.object, hit);
});

test('tap reactions restart with the next variation and rest at the end', () => {
  const seen = []; let rested = 0;
  const reaction = createTapReaction({ duration: 1, variations: 2, apply: (t, v) => seen.push([t, v]), rest: () => rested++ });
  assert.equal(reaction.trigger(), 0);
  reaction.update(.5);
  assert.equal(reaction.trigger(), 1, 'a tap during a reaction is not ignored');
  reaction.update(1);
  assert.equal(reaction.active, false);
  assert.equal(rested, 1);
  assert.deepEqual(seen.at(-1), [1, 1]);
  assert.equal(pulse(.5), 1);
  assert.throws(() => createTapReaction({ duration: 0, apply() {} }), TypeError);
});

test('scene loader builds one scene at a time and disposes the previous one', () => {
  const disposed = [];
  const build = id => ({ THREE: T, scene, onCleanup }) => {
    const geometry = new T.BoxGeometry(), material = new T.MeshBasicMaterial();
    geometry.addEventListener('dispose', () => disposed.push(`${id}:geometry`));
    material.addEventListener('dispose', () => disposed.push(`${id}:material`));
    scene.add(new T.Mesh(geometry, material));
    onCleanup(() => disposed.push(`${id}:cleanup`));
    return createStoryScene({ ...base, id, renderScene: scene }).complete({ unload: () => disposed.push(`${id}:unload`) });
  };
  const loader = createSceneLoader(THREE);
  const first = loader.load({ id: 'one', build: build('one') }, 0);
  assert.equal(loader.current, first);
  loader.load({ id: 'two', build: build('two') }, 1);
  assert.deepEqual(disposed, ['one:unload', 'one:cleanup', 'one:geometry', 'one:material']);
  assert.throws(() => loader.load({ id: 'three', build: build('other') }, 2), /returned other/);
  assert.equal(loader.current, null);
  assert.deepEqual(disposeObjectTree(new THREE.Group()), { geometries: 0, materials: 0, textures: 0 });
});
