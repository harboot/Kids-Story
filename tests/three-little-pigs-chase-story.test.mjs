import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/three-little-pigs/index.js';
import { SOUNDS } from '../stories/three-little-pigs/audio.js';
import { CHASE_INTRO, CHASE_LAYOUT as L, CHASE_STEPS as S, SCURRY_STEPS, SLAM_CINEMATIC, SLAM_STEPS, SLIP_CINEMATIC, SLIP_STEPS } from '../stories/three-little-pigs/chase-scene.js';
import { buildScene, MAX_JOINT_STEP } from './helpers/story-checks.mjs';
import { createTapPicker } from '../core/tap-interactions.js';

// Scene 7 (user, 2026-12-23): Pip and Pod run up the hill to Penny's
// house, the very place of scene 8 (no stream or bridge), Wolfie after them, and the door slams right before his nose. In play the
// brothers peek out of the windows and Wolfie waits on his spot of scene 8.
const FACTORIES = story.load().sceneFactories, INDEX = FACTORIES.findIndex(entry => entry.id === 'chase');
const build = () => {
  let cues = [];
  const { loader, scene } = buildScene(FACTORIES, INDEX, { playCue(cue) { cues.push(cue); return true; } });
  const named = name => { const found = []; scene.scene.traverse(node => { if (node.name === name) found.push(node); }); return found; };
  const target = id => scene.tapTargets.find(t => t.id === id);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  return { loader, scene, named, target, run, cues: () => cues, clear: () => { cues = []; },
    door: () => target('door').object.rotation.y,
    runner: name => named(name).find(node => !node.getObjectByName('Brick stack')) };
};

test('the story has ten scenes and the closing page; the chase comes between the stick house and the brick house', () => {
  const ids = story.scenes.map(scene => scene.id);
  assert.equal(ids.length, 11);
  assert.deepEqual(ids.slice(5, 8), ['puff', 'chase', 'strong']);
  assert.equal(story.scenes[10].kind, 'reading');
});

test('scene 7 opening: up the hill, Penny calls, and the door slams before Wolfie', () => {
  const { loader, scene, target, run, runner, door, cues, clear } = build();
  const wolfie = target('wolfie').object, pip = runner('Pip'), pod = runner('Pod'), penny = runner('Penny');
  assert.ok(CHASE_INTRO.duration <= 14 && S.settle <= CHASE_INTRO.duration);
  let closest = Infinity, called = false;
  for (let i = 0; i < S.shut * 60; i++) {
    scene.update(1 / 60);
    if (i > 60) closest = Math.min(closest, wolfie.position.z - pod.position.z);
    if (penny.visible && penny.position.z > -2 && door() > 1.2) called = true;
  }
  assert.ok(called, 'Penny comes out to the open door');
  assert.ok(closest > .8, `Wolfie never catches Pod (${closest.toFixed(2)})`);
  for (const pig of [pip, pod, penny]) assert.ok(pig.position.z < L.door.z - 1.5, `${pig.name} is inside`);
  assert.ok(wolfie.position.z > L.door.z, 'Wolfie is still outside');
  run(S.slam + .2 - S.shut);
  assert.equal(door(), 0, 'the door is shut');
  for (const cue of ['pigCall', 'doorCreak', 'slam']) assert.ok(cues().includes(SOUNDS[cue]), cue);
  assert.ok(wolfie.position.z - L.door.z < .2, 'with his nose at the door');
  run(S.settle + 1 - S.slam);
  assert.ok(Math.hypot(wolfie.position.x - L.wolfie.x, wolfie.position.z - L.wolfie.z) < .01, 'he trudges back to his spot');
  assert.ok(target('pip').object.visible && target('pod').object.visible && !pip.visible, 'the brothers are at the windows');
  const first = new Set(cues());
  scene.reset(); clear(); run(.2);
  assert.ok(wolfie.position.z > 9 && !target('pip').object.visible, 'the replay starts the chase again');
  run(S.settle);
  for (const cue of first) assert.ok(cues().includes(cue), 'with the same sounds');
  loader.unload();
});

test('scene 7 is calm: nobody turns or jumps more than allowed in a frame, in the opening and the story taps', () => {
  const { loader, scene, target } = build();
  const nodes = [];
  scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  let last = null;
  const watch = (seconds, label) => {
    for (let i = 0; i < seconds * 60; i++) {
      scene.update(1 / 60);
      const now = nodes.map(node => ({ q: node.quaternion.clone(), p: node.position.clone(), shown: shown(node) }));
      if (last) now.forEach((n, k) => {
        if (!n.shown || !last[k].shown) return;
        const turn = n.q.angleTo(last[k].q), step = n.p.distanceTo(last[k].p);
        assert.ok(turn < MAX_JOINT_STEP, `${label} ${(i / 60).toFixed(2)} s: ${nodes[k].name} turns ${turn.toFixed(3)}`);
        assert.ok(step < .12, `${label} ${(i / 60).toFixed(2)} s: ${nodes[k].name} jumps ${step.toFixed(3)}`);
      });
      last = now;
    }
  };
  watch(S.settle + 1, 'opening');
  for (const id of ['door', 'door', 'wolfie', 'pip', 'pod']) { target(id).onTap({}); watch(8.5, id); }
  loader.unload();
});

test('scene 7 story taps: the door slams again, Wolfie slips and sits down with a bump, and a pig scurries round the yard', () => {
  const { loader, target, run, runner, door, cues, clear } = build();
  const wolfie = target('wolfie').object;
  assert.equal(target('door').cinematic(), null, 'not during the opening');
  run(S.settle + 1);
  assert.equal(target('door').cinematic(), SLAM_CINEMATIC);
  clear(); target('door').onTap({}); run(1.4);
  assert.ok(door() > 1.2 && runner('Penny').visible, 'Penny opens and waves');
  assert.equal(target('wolfie').cinematic(), null, 'one story at a time');
  run(SLAM_STEPS.slam + .2 - 1.4);
  assert.ok(door() === 0 && cues().includes(SOUNDS.slam) && wolfie.position.z < 0, 'SLAM, before his nose');
  run(SLAM_STEPS.end);
  assert.equal(target('door').cinematic(), null, 'the next tap only opens, waves and shuts');

  assert.equal(target('wolfie').cinematic(), SLIP_CINEMATIC);
  clear(); target('wolfie').onTap({}); run(SLIP_STEPS.rise[0] - .1);
  const hips = wolfie.getObjectByName('hips').getWorldPosition(new THREE.Vector3()).y, foot = wolfie.getObjectByName('leftAnkle').getWorldPosition(new THREE.Vector3()).y;
  assert.ok(hips > .1 && hips < .45, `he sits on the grass (${hips.toFixed(2)})`);
  assert.ok(foot > 0 && foot < .6, `his legs out in front (${foot.toFixed(2)})`);
  assert.ok(cues().includes(SOUNDS.skid));
  run(SLIP_STEPS.end);
  assert.ok(wolfie.position.y === 0 && cues().includes(SOUNDS.shakeOff), 'and shakes the dust off');

  clear(); target('pip').onTap({}); run(2.5);
  assert.ok(runner('Pip').visible && runner('Pip').position.z > L.door.z - .6, 'Pip is out in the yard');
  run(SCURRY_STEPS.end);
  assert.ok(!runner('Pip').visible && door() === 0 && cues().includes(SOUNDS.slam), 'and safe inside again');
  loader.unload();
});

test('scene 7 is the same place as scene 8: the same land, props and animals, no stream', () => {
  const places = id => {
    const { loader, scene } = buildScene(FACTORIES, FACTORIES.findIndex(entry => entry.id === id)), found = {};
    for (const child of scene.scene.children) if (/^(Windy|Brick house$|Sheep$|Ducks$|Rabbits$|Birch|Rocks$|Grass tufts$)/.test(child.name)) found[child.name] = [child.position.toArray(), child.count ?? 0];
    assert.equal(scene.scene.getObjectByName('Stream'), undefined);
    loader.unload();
    return found;
  };
  const chase = places('chase');
  assert.ok(Object.keys(chase).length >= 7);
  assert.deepEqual(chase, places('strong'));
});

test('scenes 7 and 8: a tap at a window picks the pig there, not the house in front', () => {
  for (const id of ['chase', 'strong']) {
    const { loader, scene } = buildScene(FACTORIES, FACTORIES.findIndex(entry => entry.id === id));
    for (let i = 0; i < 60 * 16.5; i++) scene.update(1 / 60);
    const camera = new THREE.PerspectiveCamera(52, 16 / 9, .1, 200), pick = createTapPicker(THREE, camera);
    camera.position.set(0, 4.2, 10.5); camera.lookAt(0, 1, 0); camera.updateMatrixWorld();
    for (const name of ['pip', 'pod']) {
      const target = scene.tapTargets.find(t => t.id === name);
      let picked = null;
      for (let i = 0; i < 60 * 8 && picked !== name; i++) { // he ducks now and then
        scene.update(1 / 60);
        const p = target.object.getObjectByName('Pig head').getWorldPosition(new THREE.Vector3()).project(camera);
        picked = pick(scene.tapTargets, { left: 0, top: 0, width: 1600, height: 900 }, (p.x + 1) * 800, (1 - p.y) * 450)?.target.id;
      }
      assert.equal(picked, name, `${id}: ${name}`);
    }
    loader.unload();
  }
});
