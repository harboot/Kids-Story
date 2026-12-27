import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/snow-white/index.js';
import words from '../stories/snow-white/lang/id.js';
import { reading } from '../stories/snow-white/reading.js';
import { DWARFS } from '../stories/snow-white/dwarfs.js';
import { AR_CYCLE, AR_SCALE, AR_SPOTS, createSnowWhiteAR } from '../stories/snow-white/ar-adapter.js';
import { storyActivities } from '../stories/activities.js';
import { disposeObjectTree } from '../core/scene-loader.js';
import { buildScene } from './helpers/story-checks.mjs';

const NAMES = ['Snow White', ...DWARFS.map(d => d.name)];
const IDS = ['snow-white', ...DWARFS.map(d => d.id)];
const step = 1 / 60;
function setup(reducedMotion = () => false) {
  const cues = [], content = createSnowWhiteAR({ THREE, reducedMotion, audio: { playCue: notes => (cues.push(notes), true) } });
  const { object } = content, find = name => object.getObjectByName(name);
  const run = s => { for (let i = 0; i < Math.round(s / step); i++) content.update(step); };
  return { object, content, find, run, cues };
}
function bounds(actor) {
  actor.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  actor.traverseVisible(node => { if (node.isMesh && node.material.visible !== false) box.expandByObject(node, true); });
  return box;
}
test('Snow White has ten story scenes, then bilingual complete reading and AR only on the closing page', () => {
  assert.equal(story.scenes.length, 11);
  assert.deepEqual(story.load().sceneFactories.map(s => s.id), story.scenes.map(s => s.id));
  assert.equal(story.scenes.at(-1).kind, 'reading');
  assert.equal(story.scenes.at(-1).id, 'full-story');
  assert.deepEqual(Object.keys(story.arModels), ['full-story']);
  assert.equal(story.arModels['full-story'], createSnowWhiteAR);
  assert.equal(storyActivities.ar['snow-white'], 'full-story');
  for (const text of [story.arText, words.ar]) assert.ok(text.character && text.place && text.placed);
  const {scene,loader} = buildScene(story.load().sceneFactories, 10);
  assert.deepEqual(scene.reading, reading);
  assert.equal(reading.sections.length, 6);
  for (const dwarf of DWARFS) assert.ok(reading.sections.some(s => s.paragraphs.some(p => p.includes(dwarf.name))));
  assert.deepEqual(reading.sections.map(s => s.paragraphs.length), words.reading.sections.map(s => s.paragraphs.length));
  assert.equal(reading.facts.length, words.reading.facts.length);
  loader.unload();
});
test('AR contains only eight original characters in a compact group, with each shadow flat on the surface', () => {
  const { object, find } = setup();
  const group = new THREE.Box3();
  NAMES.forEach((name, i) => {
    const actor = find(name), b = bounds(actor);
    group.union(b);
    assert.ok(Math.abs(b.min.y) < .012, name + ' stands on the floor');
    assert.ok(Math.abs(actor.position.x - AR_SPOTS[i].x) < .001);
    assert.ok(Math.abs(actor.position.z - AR_SPOTS[i].z) < .001);
    const shadow = find('AR ' + IDS[i] + ' shadow');
    assert.ok(shadow.material.transparent);
    const pos = shadow.getWorldPosition(new THREE.Vector3());
    assert.ok(Math.abs(pos.y - .004) < .001 && Math.abs(pos.x - actor.position.x * AR_SCALE) < .001);
  });
  const size = group.getSize(new THREE.Vector3());
  assert.ok(size.x > .9 && size.x < 1.3 && size.z < .7 && size.y > .48 && size.y < .65, size.toArray().join(','));
  assert.ok(bounds(find('Snow White')).max.y > bounds(find('Oak')).max.y + .12);
  assert.equal(object.children.length, 16, 'eight characters and their eight shadows, no scenery');
  let meshes = 0, triangles = 0;
  object.traverseVisible(node => { if (node.isMesh && node.material.visible !== false) {
    meshes++; triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3;
    assert.ok(!node.castShadow && !node.receiveShadow);
  }});
  assert.ok(meshes <= 300 && triangles <= 65000, JSON.stringify({meshes,triangles}));
  disposeObjectTree(object);
});
test('automatic greetings and dance animate smoothly, repeat, and respect reduced motion', () => {
  const { object, content, find, run, cues } = setup();
  const hero = find('Snow White'), elbow = hero.getObjectByName('rightElbow'), hip = find('Oak').getObjectByName('leftHip');
  const before = elbow.quaternion.clone(); run(1.6); assert.ok(elbow.quaternion.angleTo(before) > .2);
  run(11.2); const hipStart = hip.quaternion.clone(); let changed = 0;
  const joints = []; object.traverse(node => { if (!node.isMesh) joints.push(node); });
  for (let i = 0; i < (AR_CYCLE + 6) * 60; i++) {
    const old = joints.map(j => j.quaternion.clone());
    content.update(step);
    joints.forEach((j, n) => assert.ok(j.quaternion.angleTo(old[n]) < .13, j.name));
    changed = Math.max(changed, hip.quaternion.angleTo(hipStart));
  }
  assert.ok(changed > .14 && cues.length === 0, 'automatic animations are silent');
  const calm = setup(() => true), calmHip = calm.find('Oak').getObjectByName('leftHip'), calmStart = calmHip.quaternion.clone();
  calm.run(14); assert.ok(calmHip.quaternion.angleTo(calmStart) < .01);
  disposeObjectTree(object); disposeObjectTree(calm.object);
});
test('a ray tap greets the selected character, repeats smoothly, and empty floor is ignored', () => {
  const { object, content, find, run, cues } = setup(() => true);
  const hit = find('Snow White').getObjectByName('Hit area');
  const dwarf = find('Moss'), dHit = dwarf.getObjectByName('Hit area');
  function tap(target) {
    object.updateMatrixWorld(true);
    const aim = target.getWorldPosition(new THREE.Vector3());
    const eye = aim.clone().add(new THREE.Vector3(0, 1, 1));
    return content.tap(new THREE.Raycaster(eye, aim.clone().sub(eye).normalize()));
  }
  const arm = find('Snow White').getObjectByName('rightShoulder'), q = arm.quaternion.clone();
  const dwarfArm = dwarf.getObjectByName('leftShoulder'), q2 = dwarfArm.quaternion.clone();
  assert.ok(tap(hit)); run(.9);
  assert.ok(arm.quaternion.angleTo(q) > .6 && dwarfArm.quaternion.angleTo(q2) < .1);
  assert.ok(tap(hit)); run(.8); assert.ok(arm.quaternion.angleTo(q) > .6);
  assert.ok(tap(dHit)); run(.9); assert.ok(dwarfArm.quaternion.angleTo(q2) > .6);
  assert.equal(cues.length, 3);
  assert.equal(content.tap(new THREE.Raycaster(new THREE.Vector3(2, 1, 2), new THREE.Vector3(0,-1,0))), false);
  disposeObjectTree(object);
});
