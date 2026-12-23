import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { MUSIC } from '../stories/little-mermaid/music.js';
import { scoreNotes, scoreSeconds } from '../core/score.js';

function build() {
  const played = [];
  const audio = { playCue(notes) { played.push(notes); return true; } };
  const loader = createSceneLoader(THREE, { services: { audio } });
  return { loader, played, scene: loader.load(story.load().sceneFactories[0], 0) };
}
const run = (scene, seconds) => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };

test('every cue is a list of valid notes', () => {
  for (const [key, notes] of Object.entries(SOUNDS)) {
    assert.ok(Array.isArray(notes) && notes.length, key);
    for (const [pitch, options, offset = 0] of notes) {
      assert.ok(Number.isFinite(pitch) && pitch > 20 && pitch < 110, `${key} pitch`);
      assert.ok(options.duration > 0 && options.level > 0 && options.level <= .08, `${key} is gentle`);
      assert.ok(offset >= 0 && offset < 2.5, `${key} offset (the music box tune is the longest cue)`);
    }
  }
});

test('every scene has its own music for several instruments, with changing sections', () => {
  const loader = createSceneLoader(THREE, { services: { audio: { playCue: () => true } } });
  const scenes = story.load().sceneFactories.slice(0, 10).map((factory, i) => {
    const { music } = loader.load(factory, i);
    loader.unload();
    return music;
  });
  assert.deepEqual(scenes, Object.values(MUSIC), 'in story order');
  for (const [name, score] of Object.entries(MUSIC)) {
    const seconds = scoreSeconds(score), notes = scoreNotes(score);
    assert.equal(score.beatsPerBar, 3, `${name} is a waltz`);
    assert.ok(seconds > 35 && seconds < 60, `${name} lasts ${seconds} s before it repeats`);
    assert.ok(new Set(notes.map(note => note.instrument)).size >= 5, `${name} has at least five instruments`);
    assert.ok(new Set(score.sections.map(section => section.parts[0].instrument)).size >= 2, `${name} changes who leads`);
    assert.ok(new Set(score.sections.map(section => section.tunes.song)).size >= 2, `${name} has an A and a B part`);
    for (const { chords, tunes } of score.sections) for (const [tune, bars] of Object.entries(tunes)) {
      assert.equal(bars.length, chords.length, `${name} ${tune} has a line for every bar`);
      for (const bar of bars) for (const [at, , beats] of bar) assert.ok(at + beats <= 3, `${name} ${tune} stays in its bar`);
    }
    for (const { at, pitch, seconds: length } of notes) {
      assert.ok(at >= 0 && at < seconds && length > 0, `${name} note time`);
      assert.ok(pitch >= 36 && pitch <= 108, `${name} pitch ${pitch}`);
    }
  }
});

test('the scene carries its music and every tap plays a sound', () => {
  const { loader, played, scene } = build();
  assert.equal(scene.music, MUSIC.underTheSea);
  for (const target of scene.tapTargets) {
    const before = played.length;
    target.onTap({});
    assert.ok(played.length > before, `${target.id} plays a sound`);
    assert.ok(played.slice(before).every(notes => Object.values(SOUNDS).includes(notes)), `${target.id} uses a story cue`);
  }
  loader.unload();
});

test('kelp tufts and coral gardens are tappable too', () => {
  const { loader, scene } = build();
  const ids = scene.tapTargets.map(target => target.id);
  assert.equal(ids.filter(id => id.startsWith('kelp-')).length, 16);
  assert.equal(ids.filter(id => id.startsWith('coral-')).length, 6);
  const coral = scene.tapTargets.find(target => target.id === 'coral-1');
  coral.onTap({});
  run(scene, .5);
  assert.ok(coral.object.scale.y > 1.05, 'coral bounces');
  run(scene, 1.5);
  assert.equal(coral.object.scale.y, 1);
  loader.unload();
});

test('a second tap gives a different reaction for animals and mermaids', () => {
  const { loader, played, scene } = build();
  const varied = ['clownfish', 'jellyfish-1', 'crab-1', 'clam', 'octopus', 'little-mermaid', 'sister-1'];
  for (const id of varied) {
    const target = scene.tapTargets.find(entry => entry.id === id);
    const first = played.length;
    target.onTap({});
    const firstCue = played[first];
    run(scene, 2.5);
    const second = played.length;
    target.onTap({});
    assert.notEqual(played[second], firstCue, `${id} changes its reaction`);
    run(scene, 2.5);
  }
  // The loop above left crab-1 on its first reaction again: tap once, then dance.
  const crab = scene.scene.getObjectByName('Crab crab-1'), crabTap = scene.tapTargets.find(entry => entry.id === 'crab-1');
  crabTap.onTap({});
  run(scene, 2);
  const yaw = crab.rotation.y;
  crabTap.onTap({});
  run(scene, .7);
  assert.ok(Math.abs(crab.rotation.y - yaw) > 1, 'the crab dances around on its second reaction');
  loader.unload();
});
