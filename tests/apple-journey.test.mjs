import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/apple-journey/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/apple-journey/music.js';
import { ORCHARD_PLACES, RIPE, TUB_WATER } from '../stories/apple-journey/orchard-friends.js';
import { STUMP } from '../stories/apple-journey/orchard.js';
import { BITE_INTRO, BITE_LAYOUT as L, BITE_POSE, BITE_STEPS as S, TRICKS, TRICK_CINEMATICS, biteGround } from '../stories/apple-journey/bite-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "An Apple's Journey Through the Body" (stories/apple-journey/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'pipo', scenery: /^(raka|apple-tree|tub|basket|pony|bird|cat|wheelbarrow|windmill|sun)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`bite: the cameras clear the tree, the tub and everybody else (scale ${scale})`, () => {
  for (const plan of [BITE_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, biteGround, 30, scale, BITE_POSE);
});

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); },
    at(node) { scene.scene.updateMatrixWorld(true); return node.getWorldPosition(new THREE.Vector3()); } };
}

test('a Learning story: Pipo is in every scene, and the camera turns round him', () => {
  assert.equal(storyMetadata['apple-journey'].category, 'learning');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index); b.run(16);
    const { x, z } = b.target('pipo').object.position;
    assert.ok(Math.hypot(x - b.scene.target[0], z - b.scene.target[2]) < .1, entry.id);
    b.loader.unload();
  });
});

test('bite: Raka picks the ripe apple, washes it and bites; Pipo pops out onto the stump; twice', () => {
  const b = open(), pipo = b.find('Pipo'), raka = b.find('Raka'), held = b.find('Held apple');
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { b.run(time - t); t = time; };
    to(1); assert.ok(b.find('Ripe apple').visible && !held.visible && !pipo.visible);
    to(S.snap + .05); assert.ok(!b.find('Ripe apple').visible && held.visible);
    assert.ok(b.at(held).distanceTo(new THREE.Vector3(...RIPE)) < .15, `the hand is at the ripe apple: ${b.at(held).toArray()}`);
    to(5.5); const tub = b.at(held); assert.ok(Math.hypot(tub.x - ORCHARD_PLACES.tub[0], tub.z - ORCHARD_PLACES.tub[1]) < .5 && Math.abs(tub.y - TUB_WATER) < .25, `the apple is in the tub: ${tub.toArray()}`);
    to(S.crunch - .05); assert.ok(b.find('Whole apple').visible); assert.ok(b.at(held).distanceTo(new THREE.Vector3(...L.mouth)) < .15, `the apple is at his mouth: ${b.at(held).toArray()}`);
    to(S.crunch + .1); assert.ok(b.find('Bitten apple').visible && !b.find('Whole apple').visible);
    to(S.settle + .2); assert.ok(pipo.visible && pipo.scale.x > .99 && Math.abs(pipo.position.y - STUMP.height) < .02 && Math.hypot(pipo.position.x, pipo.position.z) < .02);
    assert.ok(Math.hypot(raka.position.x - L.raka.x, raka.position.z - L.raka.z) < .02 && b.find('Bitten apple').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('bite: juggling, the blossom and the energy take turns, and all are put away', () => {
  const b = open(), hero = b.target('pipo'), shown = { juggle: 'Flying apples', blossom: 'Blossom petals', energy: 'Energy drops' };
  assert.equal(hero.cinematic(), null, 'not during the opening');
  b.run(S.settle + 1);
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({}); b.run(3);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 3 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('bite: nothing jumps between frames, from the opening through the three tricks', () => {
  const b = open(), things = ['Pipo', 'Raka'].map(b.find), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh) nodes.push(node); });
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  const last = things.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone()), seen = nodes.map(shown), thingSeen = things.map(shown);
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    things.forEach((node, i) => { const step = node.position.distanceTo(last[i]), is = shown(node); if (is && thingSeen[i]) assert.ok(step < .14, `${node.name} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); thingSeen[i] = is; });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]), is = shown(node); if (is && seen[i]) assert.ok(turn < .16, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); seen[i] = is; });
  } };
  watch(S.settle + 2, 'opening');
  for (const name of TRICKS.order) { b.target('pipo').onTap({}); watch(TRICKS[name].end + 1, name); }
  b.loader.unload();
});

test('bite: the lawn faces up, and nobody stands in anything', () => {
  const b = open(), normal = b.find('Lawn').geometry.attributes.normal;
  for (let i = 0; i < normal.count; i++) assert.ok(normal.getY(i) > .2, `lawn corner ${i}`);
  const spots = [[0, 0], [L.raka.x, L.raka.z], ...Object.values(ORCHARD_PLACES)];
  for (const [i, p] of spots.entries()) for (const q of spots.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.8, `${p} and ${q}`);
  b.loader.unload();
});

test('bite: with reduced motion the scene opens on the settled pose', () => {
  const scene = new THREE.Scene(), built = FACTORIES[0].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60);
  const pipo = scene.getObjectByName('Pipo'), raka = scene.getObjectByName('Raka');
  assert.ok(pipo.visible && Math.abs(pipo.position.y - STUMP.height) < .02);
  assert.ok(Math.hypot(raka.position.x - L.raka.x, raka.position.z - L.raka.z) < .02 && scene.getObjectByName('Bitten apple').visible && !scene.getObjectByName('Ripe apple').visible);
});
