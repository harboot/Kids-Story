import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/thor/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { FLIGHT_TIME, THROW, THROW_CINEMATIC, THUNDER, TRAINING_LAYOUT as L, TRAINING_POSE, TRAINING_STEPS as S, trainingGround } from '../stories/thor/training-scene.js';
import { BEARD, BEARD_CINEMATIC, MISSING_LAYOUT, MISSING_POSE, MISSING_STEPS as M, missingGround } from '../stories/thor/missing-scene.js';
import { SEARCH_TIME } from '../stories/thor/search-watch.js';
import { GIANT_TIME } from '../stories/thor/giant-watch.js';
import { LIFT, LIFT_CINEMATIC, SEARCH_LAYOUT, SEARCH_POSE, SEARCH_STEPS as Q, searchGround } from '../stories/thor/search-scene.js';
import { GIANT_LAYOUT, GIANT_POSE, GIANT_STEPS as G, SNOWBALL, SNOWBALL_CINEMATIC } from '../stories/thor/giant-scene.js';
import { snowGround } from '../stories/thor/snowland.js';
import { FREYA_TIME } from '../stories/thor/freya-watch.js';
import { BRIDE_TIME } from '../stories/thor/bride-watch.js';
import { CAT_CINEMATIC, CAT_LIFT, FREYA_LAYOUT, FREYA_POSE, FREYA_STEPS as F, freyaGround } from '../stories/thor/freya-scene.js';
import { BRIDE_LAYOUT, BRIDE_POSE, BRIDE_STEPS as D, TWIRL, TWIRL_CINEMATIC, brideGround } from '../stories/thor/bride-scene.js';
import { CHARIOT_TIME } from '../stories/thor/chariot-watch.js';
import { FEAST_TIME } from '../stories/thor/feast-watch.js';
import { CHARIOT_LAYOUT, CHARIOT_POSE, CHARIOT_STEPS as C, GALLOP, GALLOP_CINEMATIC, chariotGround } from '../stories/thor/chariot-scene.js';
import { FEAST_LAYOUT, FEAST_POSE, FEAST_STEPS as E, SECOND, SECOND_CINEMATIC } from '../stories/thor/feast-scene.js';
import { icehallGround } from '../stories/thor/icehall.js';
import { FOOD } from '../stories/thor/feast.js';
import { THUNDER_TIME } from '../stories/thor/thunder-watch.js';
import { RAINBOW_TIME } from '../stories/thor/rainbow-watch.js';
import { SLAM, SLAM_CINEMATIC, STRIKE, THUNDER_LAYOUT, THUNDER_POSE, THUNDER_STEPS as T9 } from '../stories/thor/thunder-scene.js';
import { TERRACE, terraceGround } from '../stories/thor/terrace.js';
import { OVER, OVER_CINEMATIC, RAINBOW_LAYOUT, RAINBOW_POSE, RAINBOW_STEPS as R, SHOWER, rainbowGround } from '../stories/thor/rainbow-scene.js';
import { STACK_TIME } from '../stories/thor/asgard.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Thor and the Missing Hammer" (stories/thor/SCENES.md): Thor and scenes 1 to 10.
// Thrym is a giant, so he is measured as scenery: Thor is the largest of the others.
checkScaleAndTempo(story, { retap: true, main: 'thor', scenery: /^(stones-\d|bifrost|apple-tree|rune-stone|great-horn|ravens|bed|hammer-stand|window|chest|hearth|shields|barrel|breakfast|candles|hay|boat|well|washing|scarecrow|beehive|hens|thrym|crystals|ice-hole|cauldron|snowman|snowy-fir|giant-mug|foxes|fountain|harp|wagon|rose-arch|sunflowers|swing|mushrooms|swans|screen|mirror|dress-dolls|shoes|sewing-table|hat-boxes|jewel-box|ribbons|chandelier|doves|chariot|storm-cloud|wind-cloud|sky-ravens|serpent|sky-island|moon|great-hearth|wedding-cake|great-drum|juice-barrels|snow-owl|giant-boots|gifts|giant-guests|shield-wall|ice-chandelier|runaway-giants|rose-gate|wedding-bell|ice-heart|fire-bowl|gift-sled|puffins|giant-horn|cushion|longhouse|water-mill|sheep|frogs|pumpkins|longship|swallows|rainbow)$/ });
checkMergeSafety(story);
for (const scale of [1, PORTRAIT_SCALE]) test(`Thor cameras clear Asgard (scale ${scale})`, () => {
  assertCameraClear(THROW_CINEMATIC, trainingGround, 30, scale, TRAINING_POSE);
  assertCameraClear(BEARD_CINEMATIC, missingGround, 30, scale, MISSING_POSE);
  assertCameraClear(LIFT_CINEMATIC, searchGround, 30, scale, SEARCH_POSE);
  assertCameraClear(SNOWBALL_CINEMATIC, snowGround, 30, scale, GIANT_POSE);
  assertCameraClear(CAT_CINEMATIC, freyaGround, 30, scale, FREYA_POSE);
  assertCameraClear(TWIRL_CINEMATIC, brideGround, 30, scale, BRIDE_POSE);
  assertCameraClear(GALLOP_CINEMATIC, chariotGround, 30, scale, CHARIOT_POSE);
  assertCameraClear(SECOND_CINEMATIC, icehallGround, 30, scale, FEAST_POSE);
  assertCameraClear(SLAM_CINEMATIC, terraceGround, 30, scale, THUNDER_POSE);
  assertCameraClear(OVER_CINEMATIC, rainbowGround, 30, scale, RAINBOW_POSE);
});

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  const target = id => scene.tapTargets.find(entry => entry.id === id);
  return { loader, scene, find, target, run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); },
    at(name) { scene.scene.updateMatrixWorld(true); return find(name).getWorldPosition(new THREE.Vector3()); },
    fallen: id => target(id).object.children.filter(node => node.name === 'Practice stone').some(stone => Math.hypot(stone.position.x, stone.position.z) > .5) };
}
const STACKS = ['stones-1', 'stones-2', 'stones-3'];

test('Thor is a legend, and the center of the camera in every scene', () => {
  assert.equal(storyMetadata.thor.category, 'legends');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const { loader, scene } = buildScene(FACTORIES, index), thor = scene.tapTargets.find(target => target.id === 'thor');
    assert.ok(thor, `${entry.id}: Thor is there`);
    for (let i = 0; i < 60 * 16; i++) scene.update(1 / 60);
    assert.ok(Math.hypot(thor.object.position.x - scene.target[0], thor.object.position.z - scene.target[2]) < .1, `${entry.id}: the camera turns round him`);
    loader.unload();
  });
});

test('Thor training and missing Watch films start on request and restore Play', () => {
  for (const index of [0, 1]) {
    const b = open(index);
    assert.equal(b.scene.config.intro, undefined);
    assert.equal(b.scene.watch.playing, false);
    assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.captionTimes.length, 7);
    b.scene.watch.start();
    assert.equal(b.scene.watch.playing, true);
    b.scene.reset();
    assert.equal(b.scene.watch.playing, false);
    for (const target of b.scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    b.loader.unload();
  }
});

test('training: taps alternate between the throw, the thunder and a laugh', () => {
  const b = open(), thor = b.target('thor');
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(S.settle + 1);
  for (const reaction of ['thunder', 'laugh']) {
    assert.equal(thor.cinematic(), THROW_CINEMATIC);
    thor.onTap({}); b.run(THROW.release + 1); assert.ok(b.find('Flying Mjolnir').visible);
    thor.onTap({}); b.run(.5); assert.ok(b.find('Flying Mjolnir').visible, 'a tap meanwhile does not stop it');
    b.run(THROW.end + 1.5); assert.ok(b.find('Mjolnir').visible);
    assert.equal(thor.cinematic(), null, 'next comes his own reaction');
    thor.onTap({}); b.run((THUNDER.bolt[0] + THUNDER.bolt[1]) / 2 + .1);
    assert.equal(b.find('Lightning bolt').visible, reaction === 'thunder', reaction);
    b.run(4);
  }
  b.loader.unload();
});


test('training: the practice stones always climb back, and reduced motion opens on the settled pose', () => {
  const b = open(); b.run(S.settle + 1);
  for (const id of STACKS) { b.target(id).onTap({}); b.run(1.6); assert.ok(b.fallen(id)); b.target(id).onTap({}); b.run(STACK_TIME); assert.ok(!b.fallen(id)); }
  b.loader.unload();
  const scene = FACTORIES[0].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  assert.ok(Math.abs(scene.scene.getObjectByName('Thor').position.z - L.thor.z) < .01 && !scene.scene.getObjectByName('Lightning bolt').visible);
});


test('missing: his story tap shakes things out of his beard, then he scratches his head and shrugs in turn', () => {
  const b = open(1), thor = b.target('thor'), finds = ['Beard apple', 'Beard spoon', 'Beard bird'], shown = () => finds.filter(name => b.find(name).visible).length;
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(M.settle + 1); assert.equal(shown(), 0);
  for (let i = 0; i < 2; i++) {
    assert.equal(thor.cinematic(), BEARD_CINEMATIC);
    thor.onTap({}); b.run(3.2); assert.equal(shown(), 3);
    b.run(BEARD.end - 3.2 + 1); assert.equal(shown(), 0);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run(4);
  }
  b.loader.unload();
});


test('missing: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(1), nodes = [], thor = b.target('thor'), skip = /^Beard (apple|spoon|bird)/;
  b.scene.scene.traverse(node => { if (!node.isMesh && !skip.test(node.name)) nodes.push(node); });
  let last = ['Thor', 'head', 'hips'].map(b.at), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = ['Thor', 'head', 'hips'].map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < .1, `part ${i} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
      last = now;
    }
  };
  watch(M.settle + 2, 'play');
  thor.onTap({}); watch(BEARD.end + 1, 'beard');
  thor.onTap({}); watch(4, 'scratch');
  b.loader.unload();
  const scene = FACTORIES[1].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - MISSING_LAYOUT.thor.x, z - MISSING_LAYOUT.thor.z) < .01);
});


test('Thor search and giant Watch films start on request and restore Play', () => {
  for (const index of [2, 3]) {
    const b = open(index);
    assert.equal(b.scene.config.intro, undefined);
    assert.equal(b.scene.watch.playing, false);
    assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.captionTimes.length, 7);
    b.scene.watch.start();
    assert.equal(b.scene.watch.playing, true);
    b.scene.reset();
    assert.equal(b.scene.watch.playing, false);
    for (const target of b.scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    b.loader.unload();
  }
});

test('search: a hen in the barrel, nothing in the hay, then Loki flies a round over Thor; twice', () => {
  const b = open(2);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(SEARCH_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to((Q.hen[0] + Q.hen[1]) / 2); assert.ok(b.at('Hen').y > 1.2, 'the hen pops out'); assert.ok(b.at('Thor').distanceTo(b.at('Big barrel')) < 1.1);
    to((Q.dig[0] + Q.dig[1]) / 2); assert.ok(b.at('Thor').distanceTo(b.at('Hay pile')) < 1.3 && b.at('head').y < 1.6, 'he bends over the hay');
    to((Q.round[0] + Q.round[1]) / 2); assert.ok(b.at('Loki').y > 1.8 && b.at('Loki').z < b.at('Thor').z, 'Loki flies behind him');
    to(Q.settle + .1); for (const [name, id] of [['Thor', 'thor'], ['Loki', 'loki']]) assert.ok(b.at(name).distanceTo(new THREE.Vector3(SEARCH_LAYOUT[id].x, 0, SEARCH_LAYOUT[id].z)) < .05, `${name} is in his place`);
    b.scene.reset();
  }
  b.loader.unload();
});

test('search: his story tap lifts the boat, with his hands on its keel, and the hens come out', () => {
  const b = open(2), thor = b.target('thor'), chicks = () => b.find('Chick').visible;
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(Q.settle + 1);
  for (let i = 0; i < 2; i++) {
    assert.equal(thor.cinematic(), LIFT_CINEMATIC); assert.ok(!chicks());
    thor.onTap({}); b.run((LIFT.stroll[0] + LIFT.stroll[1]) / 2);
    assert.ok(chicks() && b.find('Boat hull').rotation.z > .28, 'it is up');
    b.scene.scene.updateMatrixWorld(true);
    const keel = b.find('Boat hull').localToWorld(new THREE.Vector3(2.8, .86, 0)), hands = b.at('leftWrist').lerp(b.at('rightWrist'), .5);
    assert.ok(hands.distanceTo(keel) < .3, `hands ${hands.toArray().map(n => n.toFixed(2))}, keel ${keel.toArray().map(n => n.toFixed(2))}`);
    b.run(LIFT.end - (LIFT.stroll[0] + LIFT.stroll[1]) / 2 + 1); assert.ok(!chicks() && b.find('Boat hull').rotation.z < .01);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run(4);
  }
  b.loader.unload();
});

test('search: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(2), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Loki', 'head', 'Hen'];
  let last = joints.map(b.at), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < .1, `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node), turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now;
    }
  };
  watch(Q.settle + 2, 'opening');
  thor.onTap({}); watch(LIFT.end + 1, 'boat');
  thor.onTap({}); b.target('loki').onTap({}); watch(4, 'shrug');
  b.loader.unload();
  const scene = FACTORIES[2].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - SEARCH_LAYOUT.thor.x, z - SEARCH_LAYOUT.thor.z) < .01);
});

test('giant: Thrym towers over Thor, thinks of the hammer, then of Freya; twice', () => {
  const b = open(3), shown = name => b.find('Thought cloud').visible && b.find(name).visible;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(GIANT_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to(.1); assert.ok(b.at('Thor').z > 5 && !b.find('Thought cloud').visible);
    to((G.hammer[0] + G.hammer[1]) / 2); assert.ok(shown('Thought of the hammer') && !shown('Thought of Freya')); assert.ok(b.at('Giant nose').y > 3.3);
    to((G.freya[0] + G.freya[1]) / 2 + .3); assert.ok(!shown('Thought of the hammer') && shown('Thought of Freya'));
    to(G.settle + .1); for (const [name, id] of [['Thor', 'thor'], ['Loki', 'loki']]) assert.ok(b.at(name).distanceTo(new THREE.Vector3(GIANT_LAYOUT[id].x, 0, GIANT_LAYOUT[id].z)) < .05, `${name} is in his place`);
    b.scene.reset();
  }
  b.loader.unload();
});

test('giant: his story tap throws a snowball at the giant’s nose; the sneeze makes Thor a snowman for a moment', () => {
  const b = open(3), thor = b.target('thor'), seen = name => b.find(name).visible;
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(G.settle + 1);
  for (let i = 0; i < 2; i++) {
    assert.equal(thor.cinematic(), SNOWBALL_CINEMATIC); assert.ok(!seen('Snowball') && !seen('Coat of snow'));
    thor.onTap({}); b.run(SNOWBALL.hit - .03); assert.ok(seen('Snowball'));
    const miss = b.at('Snowball').distanceTo(b.at('Giant nose')); assert.ok(miss < .6, `it hits his nose (${miss.toFixed(2)})`);
    b.run(SNOWBALL.coat + .5 - SNOWBALL.hit); assert.ok(!seen('Snowball') && seen('Coat of snow'));
    b.run(SNOWBALL.end - SNOWBALL.coat + .8); assert.ok(!seen('Coat of snow'));
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run(4);
  }
  b.loader.unload();
});

test('giant: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(3), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Loki', 'Giant nose', 'head'];
  let last = joints.map(b.at), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < (i === 2 ? .2 : .1), `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node), turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now;
    }
  };
  watch(G.settle + 2, 'opening');
  thor.onTap({}); watch(SNOWBALL.end + 1, 'snowball');
  thor.onTap({}); b.target('thrym').onTap({}); watch(4, 'shrug');
  b.loader.unload();
  const scene = FACTORIES[3].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - GIANT_LAYOUT.thor.x, z - GIANT_LAYOUT.thor.z) < .01);
});

test('Thor Freya and bride Watch films start on request and restore Play', () => {
  for (const index of [4, 5]) {
    const b = open(index);
    assert.equal(b.scene.config.intro, undefined);
    assert.equal(b.scene.watch.playing, false);
    assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.captionTimes.length, 7);
    b.scene.watch.start();
    assert.equal(b.scene.watch.playing, true);
    b.scene.reset();
    assert.equal(b.scene.watch.playing, false);
    for (const target of b.scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    b.loader.unload();
  }
});

test('freya: he begs with flowers, she says no, and the storm leaves him only stems; twice', () => {
  const b = open(4), bloom = () => b.find('Bouquet').visible && b.find('Bouquet bloom').visible;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(FREYA_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to(F.listen); assert.ok(bloom() && b.at('Thor').distanceTo(b.at('Freya')) < 2.1, 'he offers her the flowers');
    const asked = b.at('Thor');
    to(F.storm[1] + .4); assert.ok(!bloom() && b.find('Bouquet').visible, 'only stems'); assert.ok(b.at('Thor').distanceTo(b.at('Freya')) > asked.distanceTo(b.at('Freya')) + .6, 'the storm pushed him back');
    to(F.settle + .1); assert.ok(!b.find('Bouquet').visible); for (const [name, id] of [['Thor', 'thor'], ['Freya', 'freya']]) assert.ok(b.at(name).distanceTo(new THREE.Vector3(FREYA_LAYOUT[id].x, 0, FREYA_LAYOUT[id].z)) < .05, `${name} is in place`);
    b.scene.reset();
  }
  b.loader.unload();
});

test('freya: in his story tap the cat grows long in his hands, and her paws stay on the ground', () => {
  const b = open(4), thor = b.target('thor'), cat = b.target('silver-cat').object, back = () => Math.max(...cat.children.filter(node => node.name === 'Cat cushion').map(node => node.getWorldPosition(new THREE.Vector3()).y));
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(F.settle + 1); const rest = back();
  for (let i = 0; i < 2; i++) {
    assert.equal(thor.cinematic(), CAT_CINEMATIC);
    thor.onTap({}); b.run((CAT_LIFT.up[1] + CAT_LIFT.down[0]) / 2);
    const hands = b.at('leftWrist').lerp(b.at('rightWrist'), .5);
    assert.ok(back() > rest + .7, `the middle is up (${back().toFixed(2)})`); assert.ok(Math.hypot(hands.x - cat.position.x, hands.z - cat.position.z) < .5 && Math.abs(hands.y - back()) < .35, `in his hands (${hands.toArray().map(n => n.toFixed(2))})`);
    b.run(CAT_LIFT.end - (CAT_LIFT.up[1] + CAT_LIFT.down[0]) / 2 + 1); assert.ok(back() < rest + .05);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run(4);
  }
  b.loader.unload();
});

test('freya: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(4), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Freya', 'head', 'Cat head'];
  let last = joints.map(b.at), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < .1, `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node), turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now;
    }
  };
  watch(F.settle + 2, 'opening');
  thor.onTap({}); watch(CAT_LIFT.end + 1, 'cat');
  thor.onTap({}); b.target('freya').onTap({}); watch(4, 'scratch');
  b.loader.unload();
  const scene = FACTORIES[4].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - FREYA_LAYOUT.thor.x, z - FREYA_LAYOUT.thor.z) < .01 && !scene.scene.getObjectByName('Bouquet').visible);
});

test('bride: he changes behind the screen, comes out in a dress, and the veil lands on his head; twice', () => {
  const b = open(5), seen = name => b.find(name).visible;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(BRIDE_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to(.1); assert.ok(!seen('Bride skirt') && !seen('Bride crown'), 'in his own clothes');
    to(D.dress[0] - .1); assert.ok(b.at('Thor').z < b.at('Folding screen').z - .6 && b.at('head').y > 1.5, 'behind the screen, with his head above it'); assert.ok(!seen('Bride skirt') && seen('Thrown cloth'), 'clothes fly');
    to(D.leave[1] + .1); assert.ok(seen('Bride skirt') && b.at('Bride crown').y > b.at('head').y + 1, 'the veil floats above him');
    const dove = b.at('Dove'); assert.ok(dove.distanceTo(b.at('Bride crown')) < .6, 'the doves carry it');
    to(D.settle + .1); assert.ok(b.at('Bride crown').y < b.at('head').y + .35); assert.ok(b.at('Beard braid').y < b.at('Veil front').y - .3, 'his beard hangs out below the veil');
    for (const [name, id] of [['Thor', 'thor'], ['Loki', 'loki'], ['Freya', 'freya']]) assert.ok(b.at(name).distanceTo(new THREE.Vector3(BRIDE_LAYOUT[id].x, 0, BRIDE_LAYOUT[id].z)) < .05, `${name} is in place`);
    b.scene.reset();
  }
  b.loader.unload();
});

test('bride: his story tap turns him round and flips the veil up, and it always falls back', () => {
  const b = open(5), thor = b.target('thor'), lift = () => -b.find('Veil front').rotation.x;
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(D.settle + 1);
  for (let i = 0; i < 2; i++) {
    assert.equal(thor.cinematic(), TWIRL_CINEMATIC);
    thor.onTap({}); b.run(TWIRL.spin[0] + 1.05); assert.ok(Math.cos(b.find('Thor').rotation.y - BRIDE_LAYOUT.thor.yaw) < .7, 'he turns');
    b.run(TWIRL.spin[1] - TWIRL.spin[0] - .95); assert.ok(lift() > 1.8, 'his whole face shows');
    b.run(TWIRL.end - TWIRL.spin[1] + .9); assert.ok(lift() < .3 && b.find('Bride skirt').visible);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run(4);
  }
  b.loader.unload();
});

test('bride: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(5), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Freya', 'head', 'Bride crown'];
  let last = joints.map(b.at), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < .1, `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node), turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now;
    }
  };
  watch(D.settle + 2, 'opening');
  b.target('doves').onTap({}); thor.onTap({}); watch(TWIRL.end + 1, 'twirl');
  thor.onTap({}); b.target('freya').onTap({}); watch(4, 'curtsy');
  b.loader.unload();
  const scene = FACTORIES[5].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - BRIDE_LAYOUT.thor.x, z - BRIDE_LAYOUT.thor.z) < .01 && scene.scene.getObjectByName('Bride skirt').visible && scene.scene.getObjectByName('Bride crown').visible);
});

test('Thor chariot and feast Watch films start on request and restore Play', () => {
  for (const index of [6, 7]) {
    const b = open(index);
    assert.equal(b.scene.config.intro, undefined);
    assert.equal(b.scene.watch.playing, false);
    assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.captionTimes.length, 7);
    b.scene.watch.start();
    assert.equal(b.scene.watch.playing, true);
    b.scene.reset();
    assert.equal(b.scene.watch.playing, false);
    for (const target of b.scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    b.loader.unload();
  }
});

test('chariot: they arrive, lightning strikes, they leap over a cloud and ride on; twice', () => {
  const b = open(6), home = new THREE.Vector3(CHARIOT_LAYOUT.thor.x, 0, CHARIOT_LAYOUT.thor.z);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(CHARIOT_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to(.1); assert.ok(b.at('Thor').distanceTo(home) > 4, 'they come from afar');
    to((C.strike[0] + C.strike[1]) / 2 + .2); assert.ok(b.find('Lightning bolt').visible && b.at('Thor').distanceTo(home) < .2);
    to((C.leap[0] + C.leap[1]) / 2); assert.ok(b.at('Thor').y > .9 && b.at('Tanngrisnir').y > .5, 'the leap');
    const cloud = b.at('Hurdle cloud'); assert.ok(b.find('Hurdle cloud').visible && cloud.y < b.at('Chariot wheel').y - .9 && Math.hypot(cloud.x, cloud.z - home.z) < .5, 'the cloud is under them');
    to(C.settle + .1); assert.ok(b.at('Thor').distanceTo(home) < .15 && !b.find('Hurdle cloud').visible && b.find('Bride skirt').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('chariot: Thor holds the reins of both goats, also in his story tap', () => {
  const b = open(6), thor = b.target('thor'), reins = []; b.scene.scene.traverse(node => { if (node.name === 'Rein') reins.push(node); });
  const tied = when => { b.scene.scene.updateMatrixWorld(true); reins.forEach((rein, i) => { const wrist = b.at(['rightWrist', 'leftWrist'][i]), end = rein.localToWorld(new THREE.Vector3(0, 1, 0)), goat = b.at(['Tanngrisnir', 'Tanngnjostr'][i]); assert.ok(rein.getWorldPosition(new THREE.Vector3()).distanceTo(wrist) < .2, `${when}: in his hand`); assert.ok(end.distanceTo(goat) < 1.6, `${when}: at the goat`); }); };
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(C.settle + 1); tied('calm');
  for (let i = 0; i < 2; i++) {
    assert.equal(thor.cinematic(), GALLOP_CINEMATIC);
    thor.onTap({}); b.run((GALLOP.leap[0] + GALLOP.leap[1]) / 2); assert.ok(b.at('Thor').y > .9, 'they leap'); tied('leap');
    b.run(GALLOP.end - (GALLOP.leap[0] + GALLOP.leap[1]) / 2 + 1); assert.ok(b.at('Thor').y < .1);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run(4);
  }
  b.loader.unload();
});

test('chariot: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(6), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Loki', 'head', 'Goat head'];
  let last = joints.map(b.at), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < .1, `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node), turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now;
    }
  };
  watch(C.settle + 2, 'opening');
  b.target('serpent').onTap({}); thor.onTap({}); watch(GALLOP.end + 1, 'gallop');
  thor.onTap({}); b.target('loki').onTap({}); b.target('tanngrisnir').onTap({}); watch(4, 'laugh');
  b.loader.unload();
  const scene = FACTORIES[6].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - CHARIOT_LAYOUT.thor.x, z - CHARIOT_LAYOUT.thor.z) < .01 && scene.scene.getObjectByName('Bride skirt').visible && scene.scene.getObjectByName('Bride crown').visible);
});

test('feast: he eats everything, drinks the barrel, and the table is laid again; twice', () => {
  const b = open(7), food = () => { let n = 0; b.scene.scene.traverse(node => { if (node.name === 'Feast food' && node.visible) n += 1; }); return n; }, hands = () => b.at('leftWrist').lerp(b.at('rightWrist'), .5);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(FEAST_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to(1); assert.equal(food(), FOOD.length); assert.ok(b.find('Bride crown').visible && b.find('Bride skirt').visible);
    to(E.eat + 1); assert.ok(b.find('Veil front').rotation.x < -1, 'his veil is up'); assert.ok(food() < FOOD.length);
    to(E.fetch[0]); assert.equal(food(), 0, 'all gone');
    to((E.gulp[0] + E.gulp[1]) / 2 + .1); assert.ok(b.at('Juice barrel').distanceTo(hands()) < .25, 'the barrel is in his hands'); assert.ok(b.at('Juice barrel').distanceTo(b.at('head')) < .75, 'and at his mouth');
    to(E.settle + .1); assert.equal(food(), FOOD.length); assert.ok(b.at('Juice barrel').x < -1.7 && b.find('Veil front').rotation.x > -.4, 'a shy bride again');
    b.scene.reset();
  }
  b.loader.unload();
});

test('feast: his story tap is a second helping, and Thrym answers taps meanwhile', () => {
  const b = open(7), thor = b.target('thor'), food = () => { let n = 0; b.scene.scene.traverse(node => { if (node.name === 'Feast food' && node.visible) n += 1; }); return n; };
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(E.settle + 1);
  for (let i = 0; i < 2; i++) {
    assert.equal(thor.cinematic(), SECOND_CINEMATIC);
    thor.onTap({}); b.run(1.5); thor.onTap({}); b.run(SECOND.burp[0] - 1.5); assert.equal(food(), 0);
    b.run(SECOND.end - SECOND.burp[0] + 1); assert.equal(food(), FOOD.length);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run(4);
  }
  b.loader.unload();
});

test('feast: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(7), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Loki', 'head', 'Juice barrel'];
  let last = joints.map(b.at), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < .1, `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node), turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now;
    }
  };
  watch(E.settle + 2, 'opening');
  b.target('gifts').onTap({}); thor.onTap({}); watch(SECOND.end + 1, 'second helping');
  thor.onTap({}); b.target('loki').onTap({}); b.target('thrym').onTap({}); watch(4, 'curtsy');
  b.loader.unload();
  const scene = FACTORIES[7].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - FEAST_LAYOUT.thor.x, z - FEAST_LAYOUT.thor.z) < .01 && scene.scene.getObjectByName('Bride skirt').visible && scene.scene.getObjectByName('Bride crown').visible);
});

test('Thor thunder and rainbow Watch films start on request and restore Play', () => {
  for (const index of [8, 9]) {
    const b = open(index);
    assert.equal(b.scene.config.intro, undefined);
    assert.equal(b.scene.watch.playing, false);
    assert.equal(b.scene.watch.duration, 70);
    assert.equal(b.scene.watch.captionTimes.length, 7);
    b.scene.watch.start();
    assert.equal(b.scene.watch.playing, true);
    b.scene.reset();
    assert.equal(b.scene.watch.playing, false);
    for (const target of b.scene.tapTargets) assert.doesNotThrow(() => target.onTap({}));
    b.loader.unload();
  }
});

test('thunder: the hammer flies from the cushion to his hand, the dress goes, the giants flee; twice', () => {
  const b = open(8), seen = name => b.find(name).visible, cushion = new THREE.Vector3(TERRACE.cushion[0], .9, TERRACE.cushion[1]);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(THUNDER_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to(1); assert.ok(seen('Bride skirt') && !seen('Mjolnir') && seen('Flying Mjolnir') && b.at('Flying Mjolnir').distanceTo(cushion) < .25, 'on the cushion');
    const near = b.at('Thrym').z; assert.ok(near > -8);
    to(T9.call[1] - .03); assert.ok(b.at('Flying Mjolnir').distanceTo(b.at('Mjolnir')) < .2, 'it reaches his hand');
    to((T9.bolt[0] + T9.bolt[1]) / 2 + .3); assert.ok(seen('Mjolnir') && !seen('Flying Mjolnir') && seen('Lightning bolt') && !seen('Bride skirt'), 'thunder');
    assert.ok(b.at('Mjolnir').y > 2, 'high over his head');
    to(T9.settle + .1); assert.ok(!seen('Bride crown') && !seen('Lightning bolt') && b.at('Thrym').z < -14); assert.ok(b.at('Giant nose').y > 2.4, 'Thrym peeps over the snow');
    b.scene.reset();
  }
  b.loader.unload();
});

test('thunder: his story tap strikes the ground; then he lifts the hammer or laughs', () => {
  const b = open(8), thor = b.target('thor');
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(T9.settle + 1);
  for (const reaction of ['thunder', 'laugh']) {
    assert.equal(thor.cinematic(), SLAM_CINEMATIC);
    thor.onTap({}); b.run(SLAM.hit + .1); assert.ok(b.find('Shock ring').visible);
    b.scene.scene.updateMatrixWorld(true); const tip = b.find('Mjolnir').localToWorld(new THREE.Vector3(0, .5, 0)); assert.ok(tip.y < .5, `the hammer is down (${tip.y.toFixed(2)})`);
    b.run(SLAM.end - SLAM.hit + 1); assert.ok(!b.find('Shock ring').visible);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run((STRIKE.bolt[0] + STRIKE.bolt[1]) / 2 + .1); assert.equal(b.find('Lightning bolt').visible, reaction === 'thunder'); b.run(4);
  }
  b.loader.unload();
});

test('thunder: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(8), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Loki', 'head', 'Flying Mjolnir'];
  let last = joints.map(b.at), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at);
      now.forEach((at, i) => assert.ok(at.distanceTo(last[i]) < (i === 3 ? .25 : .1), `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node), turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now;
    }
  };
  watch(T9.settle + 2, 'opening');
  b.target('gift-sled').onTap({}); thor.onTap({}); watch(SLAM.end + 1, 'slam');
  thor.onTap({}); b.target('loki').onTap({}); b.target('thrym').onTap({}); watch(4, 'thunder');
  b.loader.unload();
  const scene = FACTORIES[8].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - THUNDER_LAYOUT.thor.x, z - THUNDER_LAYOUT.thor.z) < .01 && !scene.scene.getObjectByName('Bride skirt').visible && scene.scene.getObjectByName('Mjolnir').visible);
});

test('rainbow: dry fields, thunder and rain, then green fields and a rainbow; twice', () => {
  const b = open(9), seen = name => b.find(name).visible, rain = () => { const mesh = b.find('Warm rain'), m = new THREE.Matrix4(); let n = 0; for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m); if (m.elements[0] > .5) n += 1; } return n; };
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.scene.update(0);
    let frame = 0; const to = time => {
      const end = Math.min(4199, Math.ceil(RAINBOW_TIME(time) * 60));
      for (; frame < end; frame++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); }
    };
    to(.1); assert.ok(seen('Dry fields') && b.find('Dry fields').material.opacity > .99 && !seen('Rainbow ribbon') && rain() === 0); assert.ok(b.at('Thor').z < -5);
    to((R.bolt[0] + R.bolt[1]) / 2 + .1); assert.ok(seen('Lightning bolt'));
    to(7); assert.ok(rain() > 200, 'it rains');
    to(R.settle + .1); assert.ok(!seen('Dry fields') && seen('Rainbow ribbon') && rain() === 0 && !seen('Lightning bolt'));
    b.scene.reset();
  }
  b.loader.unload();
});

test('rainbow: his story tap sends the hammer over the fields and back; then a warm shower or a laugh', () => {
  const b = open(9), thor = b.target('thor');
  assert.ok(thor.cinematic(), 'story tap is ready in Play');
  b.run(R.settle + 1);
  for (const reaction of ['raise', 'laugh']) {
    assert.equal(thor.cinematic(), OVER_CINEMATIC);
    thor.onTap({}); b.run(OVER.release + 2.3); assert.ok(b.find('Flying Mjolnir').visible && b.at('Flying Mjolnir').z < -6);
    b.run(OVER.end - OVER.release - 2.3 + 1.2); assert.ok(b.find('Mjolnir').visible);
    assert.equal(thor.cinematic(), null); thor.onTap({}); b.run((SHOWER.bolt[0] + SHOWER.bolt[1]) / 2 + .1); assert.equal(b.find('Lightning bolt').visible, reaction === 'raise'); b.run(5);
  }
  b.loader.unload();
});

test('rainbow: nothing jumps between frames, and reduced motion opens on the settled pose', () => {
  const b = open(9), thor = b.target('thor'), nodes = [];
  b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; }, joints = ['Thor', 'Loki', 'head', 'Flying Mjolnir'];
  let last = joints.map(b.at), flew = false, turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown);
  const watch = (seconds, label) => {
    for (let frame = 0; frame < seconds * 60; frame++) {
      b.scene.update(1 / 60);
      const when = `${label} ${(frame / 60).toFixed(2)} s`, now = joints.map(b.at), flies = b.find('Flying Mjolnir').visible;
      now.forEach((at, i) => assert.ok(i === 3 && !(flies && flew) || at.distanceTo(last[i]) < (i === 3 ? .25 : .1), `${joints[i]} moves ${at.distanceTo(last[i]).toFixed(2)} at ${when}`));
      nodes.forEach((node, i) => { const visible = shown(node) && node.name !== 'Flying Mjolnir', turn = visible && seen[i] ? node.quaternion.angleTo(turns[i]) : 0; assert.ok(turn < .14, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = visible; });
      last = now; flew = flies;
    }
  };
  watch(R.settle + 2, 'opening');
  b.target('sheep').onTap({}); thor.onTap({}); watch(OVER.end + 1, 'throw');
  thor.onTap({}); b.target('loki').onTap({}); b.target('freya').onTap({}); watch(4, 'shower');
  b.loader.unload();
  const scene = FACTORIES[9].build({ THREE, scene: new THREE.Scene(), audio: { playCue: () => true }, reducedMotion: () => true });
  scene.update(1 / 60);
  const { x, z } = scene.scene.getObjectByName('Thor').position;
  assert.ok(Math.hypot(x - RAINBOW_LAYOUT.thor.x, z - RAINBOW_LAYOUT.thor.z) < .01 && !scene.scene.getObjectByName('Dry fields').visible && scene.scene.getObjectByName('Rainbow ribbon').visible);
});
