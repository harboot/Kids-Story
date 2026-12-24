import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/cinderella/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/cinderella/music.js';
import { HEARTH_INTRO, HEARTH_LAYOUT as L, HEARTH_POSE, HEARTH_STEPS as S, TOWER, WONDERS, WONDER_CINEMATICS, createHearthScene, hearthGround } from '../stories/cinderella/hearth-scene.js';
import * as INV from '../stories/cinderella/invitation-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Cinderella" (stories/cinderella/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'cinderella', scenery: /^(hearth|window|pump|clock|pans|bells|table|pumpkin|dresser|laundry|horse|house|well|tree|washing|dovecote|topiary|pumpkins|geese|flower-cart)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`hearth: the cameras clear the kitchen (scale ${scale})`, () => {
  for (const plan of [HEARTH_INTRO, ...Object.values(WONDER_CINEMATICS)]) assertCameraClear(plan, hearthGround, 30, scale, HEARTH_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`invitation: the cameras clear the yard (scale ${scale})`, () => {
  for (const plan of [INV.INVITATION_INTRO, ...Object.values(INV.WONDER_CINEMATICS)]) assertCameraClear(plan, INV.invitationGround, 30, scale, INV.INVITATION_POSE);
});

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  return { loader, scene, find, target, run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); },
    at(name) { scene.scene.updateMatrixWorld(true); return find(name).getWorldPosition(new THREE.Vector3()); },
    mice: () => target('mice').object.children.filter(node => node.name === 'Mouse') };
}

test('a fairy tale: Cinderella is in every scene, and the camera turns round her', () => {
  assert.equal(storyMetadata.cinderella.category, 'fairy-tales');
  FACTORIES.forEach((entry, index) => {
    const b = open(index); b.run(16); const { position } = b.target('cinderella').object;
    assert.ok(Math.hypot(position.x - b.scene.target[0], position.z - b.scene.target[2]) < .1, entry.id);
    b.loader.unload();
  });
});

test('hearth: she sweeps, her stepsisters come and throw a gown, and she shares her bread; twice', () => {
  const b = open();
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { b.run(time - t); t = time; };
    to(2); assert.ok(b.at('Cinderella').distanceTo(new THREE.Vector3(L.sweeping[0], 0, L.sweeping[1])) < .05);
    assert.ok(b.at('Prunella').z < -6 && b.at('Marigold').z < -6, 'still behind the door');
    assert.ok(b.mice().every(mouse => mouse.position.z < -5.3), 'the mice are in their hole');
    to(S.call[1]); for (const id of ['prunella', 'marigold']) assert.ok(Math.hypot(b.target(id).object.position.x - L[id].x, b.target(id).object.position.z - L[id].z) < .05, id);
    to((S.toss[0] + S.toss[1]) / 2); assert.ok(b.find('Thrown gown').visible && b.at('Thrown gown').y > 1.7, 'the gown flies');
    to(S.toss[1] + .1); assert.ok(b.at('Thrown gown').distanceTo(b.at('Laundry basket')) < .9, 'and lands on the laundry');
    to(S.kneel[1] - .4); assert.ok(b.find('Skirt').scale.y < .7, 'on her knees');
    assert.ok(b.mice().every(mouse => mouse.position.distanceTo(b.at('Cinderella')) < 1.6), 'the mice sit round her');
    assert.ok(b.find('Crumb').visible, 'and eat');
    to(S.settle + .2); assert.ok(b.find('Skirt').scale.y > .97 && !b.find('Bread in her hand').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('hearth: the broom stays in her hands, and its foot on the floor', () => {
  const b = open(), along = new THREE.Vector3(), up = new THREE.Vector3(), wrists = [];
  b.target('cinderella').object.traverse(node => { if (/Wrist$/.test(node.name)) wrists.push(node); });
  const gap = side => { b.scene.scene.updateMatrixWorld(true); const broom = b.find('Broom'), foot = broom.getWorldPosition(new THREE.Vector3()); up.setFromMatrixColumn(broom.matrixWorld, 1).normalize(); along.copy(wrists.find(node => node.name.startsWith(side)).getWorldPosition(new THREE.Vector3())).sub(foot); return along.addScaledVector(up, -along.dot(up)).length(); };
  for (let t = .5; t < 3.6; t += .3) { b.run(.3); assert.ok(gap('right') < .15 && gap('left') < .3, `sweeping: ${gap('left').toFixed(2)}`); assert.ok(Math.abs(b.at('Broom').y) < .03); }
  b.run(12); b.target('cinderella').onTap({}); b.run(3); assert.ok(gap('right') < .15 && gap('left') < .3, `waltzing: ${gap('left').toFixed(2)}`);
  b.loader.unload();
});

test('hearth: her taps play a waltz, a dream and a tower of mice in turn, each with its camera', () => {
  const b = open(); b.run(16);
  const her = b.target('cinderella'), spot = b.at('Cinderella');
  for (const name of [...WONDERS.order, WONDERS.order[0]]) {
    assert.equal(her.cinematic(), WONDER_CINEMATICS[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null);
    if (name === 'dream') { b.run(3.3); assert.ok(b.find('Dream sparks').visible); }
    else if (name === 'tower') {
      b.run(WONDERS.tower.take - .3); const mice = b.mice();
      mice.forEach((mouse, i) => assert.ok(Math.abs(mouse.position.y - TOWER[i][1]) < .03, `mouse ${i} is up`));
      assert.ok(b.at('Bread in her hand').distanceTo(mice[5].position.clone().setY(1.3)) < .5, 'the top mouse reaches the bread');
    } else { b.run(3); assert.ok(b.mice().every(mouse => Math.abs(Math.hypot(mouse.position.x - spot.x, mouse.position.z - spot.z) - 1.5) < .25), 'a ring of mice'); }
    b.run(9); assert.ok(b.at('Cinderella').distanceTo(spot) < .02 && !b.find('Dream sparks').visible, `${name}: back on her spot`);
  }
  b.loader.unload();
});

test('hearth: reduced motion starts with everybody in place', () => {
  const scene = new THREE.Scene(), built = createHearthScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60); built.update(1 / 60);
  const { position } = scene.getObjectByName('Cinderella');
  assert.ok(Math.hypot(position.x - L.cinderella.x, position.z - L.cinderella.z) < .01);
  assert.ok(scene.getObjectByName('Mice').children.filter(node => node.name === 'Mouse').every(mouse => mouse.position.distanceTo(position) < 1.6));
  assert.ok(Math.hypot(scene.getObjectByName('Prunella').position.x - L.prunella.x, scene.getObjectByName('Prunella').position.z - L.prunella.z) < .01);
});

const wrist = (b, id, side) => { let found; b.target(id).object.traverse(node => { if (node.name.startsWith(`${side}Wrist`)) found ??= node; }); b.scene.scene.updateMatrixWorld(true); return found.getWorldPosition(new THREE.Vector3()); };

test('invitation: the messenger rides in, the stepmother gets the letter and says no; twice', () => {
  const b = open(1), { INVITATION_LAYOUT: P, INVITATION_STEPS: T } = INV, off = id => { const { x, z } = b.target(id).object.position; return Math.hypot(x - P[id].x, z - P[id].z); };
  for (let play = 0; play < 2; play++) {
    let t = 0; const to = time => { b.run(time - t); t = time; };
    to(.1); assert.ok(b.at('Palace horse').x > 14, 'the horse is at the gate'); for (const id of ['stepmother', 'prunella', 'marigold']) assert.ok(b.target(id).object.position.z < -8.5, `${id} is indoors`);
    to(T.fanfare[0] + .8); assert.ok(off('horse') < .02 && b.find('Trumpet').visible, 'he blows his trumpet');
    assert.ok(wrist(b, 'herald', 'right').distanceTo(b.at('Trumpet')) < .5, 'which is in his hand');
    to((T.give[0] + T.give[1]) / 2); assert.ok(b.at('Invitation').y > 2, 'the letter flies');
    to(T.give[1] + .1); assert.ok(b.at('Invitation').distanceTo(wrist(b, 'stepmother', 'right')) < .25, 'to the stepmother');
    for (const id of ['stepmother', 'prunella', 'marigold']) { assert.ok(off(id) < .05, id); assert.equal(Math.round(b.target(id).object.position.y * 100), 0); }
    to(T.settle + .3); assert.ok(off('cinderella') < .01 && !b.find('Trumpet').visible); assert.ok(b.at('Invitation').distanceTo(wrist(b, 'stepmother', 'right')) < .25, 'she keeps it');
    b.scene.reset();
  }
  b.loader.unload();
});

test('invitation: the messenger sits in the saddle, at a trot and in a bow', () => {
  const b = open(1), gap = () => { let hips; b.target('herald').object.traverse(node => { if (/^hips/i.test(node.name)) hips ??= node; }); b.scene.scene.updateMatrixWorld(true); return hips.getWorldPosition(new THREE.Vector3()).distanceTo(b.at('Saddle')); };
  b.run(1.5); assert.ok(gap() < .12); b.run(14.5);
  for (let i = 0; i < 2; i++) { b.target('cinderella').onTap({}); b.run(10); }
  b.target('cinderella').onTap({}); b.run(2); assert.ok(gap() < .12); b.loader.unload();
});

test('invitation: her taps play a pretend gown, a paper bird and a bow in turn, each with its camera', () => {
  const b = open(1); b.run(16);
  const her = b.target('cinderella'), spot = b.at('Cinderella'), { WONDERS: W, WONDER_CINEMATICS: C } = INV;
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null);
    if (name === 'gown') { b.run(1); assert.ok(b.find('Flying sheet').visible); b.run(3); assert.ok(b.find('Pretend gown').visible && !b.find('Flying sheet').visible); }
    else if (name === 'letter') { b.run(W.letter.land[1] + .2); assert.ok(b.find('Paper bird').visible); assert.ok(b.at('Invitation').distanceTo(wrist(b, 'cinderella', 'left')) < .3, 'the bird sits on her hand'); }
    else { b.run(2); assert.ok(b.find('Horse body').rotation.x > .25, 'the horse bows'); }
    b.run(9.6); assert.ok(b.at('Cinderella').distanceTo(spot) < .02 && !b.find('Pretend gown').visible && !b.find('Paper bird').visible, `${name}: over`);
  }
  b.loader.unload();
});

test('invitation: reduced motion starts with everybody in place', () => {
  const scene = new THREE.Scene(), built = INV.createInvitationScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60); built.update(1 / 60);
  for (const [id, name] of [['stepmother', 'Stepmother'], ['horse', 'Palace horse'], ['prunella', 'Prunella']]) { const { x, z } = scene.getObjectByName(name).position; assert.ok(Math.hypot(x - INV.INVITATION_LAYOUT[id].x, z - INV.INVITATION_LAYOUT[id].z) < .01, name); }
});
