import { SLIPPER_STEPS as SLIPPER_TIMES } from '../stories/cinderella/slipper-watch.js';
import { WEDDING_STEPS as WEDDING_TIMES } from '../stories/cinderella/wedding-watch.js';
import { MIDNIGHT_STEPS } from '../stories/cinderella/midnight-watch.js';
import { PUMPKIN_STEPS } from '../stories/cinderella/pumpkin-watch.js';
import { GOWN_STEPS } from '../stories/cinderella/gown-watch.js';
import { BALL_STEPS } from '../stories/cinderella/ball-watch.js';
import { GOODBYE_FILM as BF, GOODBYE_STEPS as BS } from '../stories/cinderella/goodbye-watch.js';
import { GODMOTHER_STEPS as GS } from '../stories/cinderella/godmother-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/cinderella/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/cinderella/music.js';
import { HEARTH_CLOSE_UPS, HEARTH_LAYOUT as L, HEARTH_POSE, TOWER, WONDERS, WONDER_CINEMATICS, createHearthScene, hearthGround } from '../stories/cinderella/hearth-scene.js';
import { HEARTH_FILM as HF, HEARTH_STEPS as S } from '../stories/cinderella/hearth-watch.js';
import { INVITATION_FILM as IF, INVITATION_STEPS as IS } from '../stories/cinderella/invitation-watch.js';
import * as INV from '../stories/cinderella/invitation-scene.js';
import * as BYE from '../stories/cinderella/goodbye-scene.js';
import * as GM from '../stories/cinderella/godmother-scene.js';
import * as GW from '../stories/cinderella/gown-scene.js';
import * as BL from '../stories/cinderella/ball-scene.js';
import * as PK from '../stories/cinderella/pumpkin-scene.js';
import * as SL from '../stories/cinderella/slipper-scene.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createPerson } from '../stories/cinderella/people.js';
import * as WD from '../stories/cinderella/wedding-scene.js';
import { SOUNDS } from '../stories/cinderella/audio.js';
import * as MN from '../stories/cinderella/midnight-scene.js';
import { roofAt } from '../stories/cinderella/attic.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { createStoryIntro } from '../core/story-intro.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Cinderella" (stories/cinderella/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'cinderella', scenery: /^(hearth|window|pump|clock|pans|bells|table|pumpkin|dresser|laundry|horse|house|well|tree|washing|dovecote|topiary|pumpkins|geese|flower-cart|bed|washstand|mirror|sewing|trunk|chair|shelf|lantern|nest|coach|horses|owl|gate|barrow|hives|bath|cabbages|lilies|swans|frogs|boat|willow|lamp|bench|hedgehogs|mushrooms|chandelier|throne|guests|buffet|band|armour|portrait|tower|sentries|lions|fountain|lamps|roses|topiary|sign|log|bluebells|squirrel|rabbits|fireplace|harpsichord|case|canary|tea|vase|arch|cake|dovecote|gifts|maypole|peacock|company|prince)$/ }); // the prince is as tall as Cinderella (user, 2026-12-24)
checkMergeSafety(story);
for (const { id, kind } of story.scenes) if (kind !== 'reading') checkColorMerge(story, id);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: [3, 4] }));
for (const scale of [1, PORTRAIT_SCALE]) test(`hearth: the cameras clear the kitchen (scale ${scale})`, () => {
  for (const plan of [...Object.values(WONDER_CINEMATICS), ...Object.values(HEARTH_CLOSE_UPS)]) assertCameraClear(plan, hearthGround, 30, scale, HEARTH_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`invitation: the cameras clear the yard (scale ${scale})`, () => {
  for (const plan of [...Object.values(INV.WONDER_CINEMATICS), ...Object.values(INV.INVITATION_CLOSE_UPS)]) assertCameraClear(plan, INV.invitationGround, 30, scale, INV.INVITATION_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`goodbye: the cameras clear the furniture and the roof (scale ${scale})`, () => {
  for (const plan of [...Object.values(BYE.WONDER_CINEMATICS), ...Object.values(BYE.GOODBYE_CLOSE_UPS)]) {
    assertCameraClear(plan, BYE.goodbyeGround, 30, scale, BYE.GOODBYE_POSE);
    const orbit = createSceneOrbit(BYE.GOODBYE_POSE); orbit.setDistanceScale(scale); const intro = createStoryIntro(plan); intro.play();
    for (let frame = 0; frame <= plan.duration * 60; frame++) { const [x, y] = intro.apply(orbit.pose(), scale).position; assert.ok(y < roofAt(x) - .4, `under the roof at frame ${frame}`); intro.update(1 / 60); }
  }
});
for (const scale of [1, PORTRAIT_SCALE]) test(`godmother: the cameras clear the garden (scale ${scale})`, () => {
  for (const plan of [...Object.values(GM.WONDER_CINEMATICS), ...Object.values(GM.GODMOTHER_CLOSE_UPS)]) assertCameraClear(plan, GM.godmotherGround, 30, scale, GM.GODMOTHER_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`gown: the cameras clear the pond (scale ${scale})`, () => {
  for (const plan of [...Object.values(GW.WONDER_CINEMATICS), ...Object.values(GW.GOWN_CLOSE_UPS)]) assertCameraClear(plan, GW.gownGround, 30, scale, GW.GOWN_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`ball: the cameras clear the hall (scale ${scale})`, () => {
  for (const plan of [...Object.values(BL.WONDER_CINEMATICS), ...Object.values(BL.BALL_CLOSE_UPS)]) assertCameraClear(plan, BL.ballGround, 30, scale, BL.BALL_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`midnight: the cameras clear the palace stairs (scale ${scale})`, () => {
  for (const plan of [...Object.values(MN.WONDER_CINEMATICS), ...Object.values(MN.MIDNIGHT_CLOSE_UPS)]) assertCameraClear(plan, MN.midnightGround, 30, scale, MN.MIDNIGHT_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`pumpkin: the cameras clear the forest (scale ${scale})`, () => {
  for (const plan of [...Object.values(PK.WONDER_CINEMATICS), ...Object.values(PK.PUMPKIN_CLOSE_UPS)]) assertCameraClear(plan, PK.pumpkinGround, 30, scale, PK.PUMPKIN_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`slipper: the cameras clear the parlour (scale ${scale})`, () => {
  for (const plan of [...Object.values(SL.WONDER_CINEMATICS), ...Object.values(SL.SLIPPER_CLOSE_UPS)]) assertCameraClear(plan, SL.slipperGround, 30, scale, SL.SLIPPER_POSE);
});
for (const scale of [1, PORTRAIT_SCALE]) test(`wedding: the cameras clear the garden (scale ${scale})`, () => {
  for (const plan of [...Object.values(WD.WONDER_CINEMATICS), ...Object.values(WD.WEDDING_CLOSE_UPS)]) assertCameraClear(plan, WD.weddingGround, 30, scale, WD.WEDDING_POSE);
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
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index); b.run(16); const { position } = b.target('cinderella').object;
    assert.ok(Math.hypot(position.x - b.scene.target[0], position.z - b.scene.target[2]) < .1, entry.id);
    b.loader.unload();
  });
});

/** A film that plays its scene's steps in its own seconds. */
const same = t => t;
function filmTo(scene, storyTime) {
  scene.watch.start();
  scene.update(0);
  let frame = 0;
  return t => {
    const end = Math.ceil(storyTime(t) * 60);
    while (frame < end) {
      scene.watch.update(1 / 60);
      scene.update(1 / 60);
      frame++;
    }
  };
}

test('hearth: she sweeps, her stepsisters come and throw a gown, and she shares her bread; twice', () => {
  const b = open();
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same), off = id => Math.hypot(b.target(id).object.position.x - L[id].x, b.target(id).object.position.z - L[id].z);
    to(3); assert.ok(b.at('Cinderella').distanceTo(new THREE.Vector3(L.sweeping[0], 0, L.sweeping[1])) < .05 && !b.find('Scrubbing brush').visible);
    assert.ok(b.at('Prunella').z < -6 && b.at('Marigold').z < -6, 'still behind the door');
    to(S.scrub[0] + 3); assert.ok(b.find('Scrubbing brush').visible && b.find('Resting broom').visible && !b.find('Broom').visible, 'she scrubs the floor');
    for (const side of ['left', 'right']) assert.ok(wrist(b, 'cinderella', side).distanceTo(b.at('Scrubbing brush')) < .5, 'with both hands on the brush');
    assert.ok(b.mice().every(mouse => mouse.position.z < -5.3), 'the mice are in their hole');
    to(S.enter[1] + .2); for (const id of ['prunella', 'marigold']) assert.ok(off(id) < .05, id);
    to((S.toss[0] + S.toss[1]) / 2); assert.ok(b.find('Thrown gown').visible && b.at('Thrown gown').y > 1.7, 'the gown flies');
    to(S.toss[1] + .1); assert.ok(b.at('Thrown gown').distanceTo(b.at('Laundry basket')) < .9, 'and lands on the laundry');
    to(HF.share - .3); assert.ok(b.mice().every(mouse => mouse.position.z > -4.4), 'the mice came out'); assert.ok(b.find('Bread in her hand').visible);
    to(S.eat[0] + 2); assert.ok(b.find('Skirt').scale.y < .7, 'on her knees');
    assert.ok(b.mice().every(mouse => mouse.position.distanceTo(b.at('Cinderella')) < 1.6), 'the mice sit round her');
    assert.ok(b.find('Crumb').visible, 'and eat');
    to(S.settle);
    b.scene.reset(); assert.ok(b.find('Skirt').scale.y > .97 && !b.find('Bread in her hand').visible);
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('hearth: the broom stays in her hands, and its foot on the floor', () => {
  const b = open(), along = new THREE.Vector3(), up = new THREE.Vector3(), wrists = [];
  b.target('cinderella').object.traverse(node => { if (/Wrist$/.test(node.name)) wrists.push(node); });
  const gap = side => { b.scene.scene.updateMatrixWorld(true); const broom = b.find('Broom'), foot = broom.getWorldPosition(new THREE.Vector3()); up.setFromMatrixColumn(broom.matrixWorld, 1).normalize(); along.copy(wrists.find(node => node.name.startsWith(side)).getWorldPosition(new THREE.Vector3())).sub(foot); return along.addScaledVector(up, -along.dot(up)).length(); };
  const to = filmTo(b.scene, same);
  for (let t = 1.5; t < 7; t += .5) { to(t); assert.ok(gap('right') < .15 && gap('left') < .3, `sweeping: ${gap('left').toFixed(2)}`); assert.ok(Math.abs(b.at('Broom').y) < .03); }
  b.scene.reset(); b.target('cinderella').onTap({}); b.run(3); assert.ok(gap('right') < .15 && gap('left') < .3, `waltzing: ${gap('left').toFixed(2)}`);
  b.loader.unload();
});

test('hearth: small and far things get a close-up, one at a time and not during the film', () => {
  const b = open(), clock = b.target('clock'), pump = b.target('pump');
  assert.equal(clock.cinematic(), HEARTH_CLOSE_UPS.clock); clock.onTap({}); assert.equal(pump.cinematic(), null); assert.equal(b.target('cinderella').cinematic(), null);
  b.run(6); assert.equal(pump.cinematic(), HEARTH_CLOSE_UPS.pump); b.scene.watch.start(); assert.equal(clock.cinematic(), null);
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

const wrist = (b, id, side, part = 'Wrist') => { let found; b.target(id).object.traverse(node => { if (node.name.startsWith(`${side}${part}`)) found ??= node; }); b.scene.scene.updateMatrixWorld(true); return found.getWorldPosition(new THREE.Vector3()); };

test('invitation: the messenger rides in, the stepmother gets the letter and says no; twice', () => {
  const b = open(1), T = IS, { INVITATION_LAYOUT: P } = INV, off = id => { const { x, z } = b.target(id).object.position; return Math.hypot(x - P[id].x, z - P[id].z); };
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same);
    to(.1); assert.ok(b.at('Palace horse').x > 14, 'the horse is at the gate'); for (const id of ['stepmother', 'prunella', 'marigold']) assert.ok(b.target(id).object.position.z < -8.5, `${id} is indoors`);
    to(T.fanfare[0] + .8); assert.ok(off('horse') < .02 && b.find('Trumpet').visible, 'he blows his trumpet');
    assert.ok(wrist(b, 'herald', 'right').distanceTo(b.at('Trumpet')) < .5, 'which is in his hand');
    to((T.give[0] + T.give[1]) / 2); assert.ok(b.at('Invitation').y > 2, 'the letter flies');
    to(T.give[1] + .1); assert.ok(b.at('Invitation').distanceTo(wrist(b, 'stepmother', 'right')) < .25, 'to the stepmother');
    for (const id of ['stepmother', 'prunella', 'marigold']) { assert.ok(off(id) < .05, id); assert.equal(Math.round(b.target(id).object.position.y * 100), 0); }
    to(T.plead[0] + 1); assert.ok(b.at('Cinderella').distanceTo(b.at('Stepmother')) < 1.6, 'she asks her stepmother');
    to(T.bow[0] + 2); assert.ok(b.find('Horse body').rotation.x > .25, 'the horse bows to her');
    to(T.settle);
    b.scene.reset(); assert.ok(off('cinderella') < .01 && !b.find('Trumpet').visible); assert.ok(b.at('Invitation').distanceTo(wrist(b, 'stepmother', 'right')) < .25, 'she keeps it');
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('invitation: the messenger sits in the saddle, at a trot and in a bow', () => {
  const b = open(1), gap = () => { let hips; b.target('herald').object.traverse(node => { if (/^hips/i.test(node.name)) hips ??= node; }); b.scene.scene.updateMatrixWorld(true); return hips.getWorldPosition(new THREE.Vector3()).distanceTo(b.at('Saddle')); };
  filmTo(b.scene, same)(IF.ride + 2); assert.ok(gap() < .12); b.scene.reset();
  const foot = wrist(b, 'herald', 'left', 'Ankle'), other = wrist(b, 'herald', 'right', 'Ankle'); assert.ok(foot.distanceTo(other) > .5 && foot.y > .6, 'astride');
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

test('goodbye: the coach stands ready, she waves, and the mice give her a ribbon; twice', () => {
  const b = open(2), T = BS, { GOODBYE_LAYOUT: P } = BYE, coach = b.at('Family coach');
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same);
    to(T.window[1] + .2); assert.ok(Math.hypot(b.at('Cinderella').x - P.lookout[0], b.at('Cinderella').z - P.lookout[1]) < .05, 'at the window'); assert.ok(!b.find('First star').visible && !b.find('Ribbon').visible);
    for (const [id, seat] of [['prunella', 'left'], ['marigold', 'right'], ['stepmother', 'front'], ['coachman', 'box']]) assert.ok(wrist(b, id, 'left', 'Hip').distanceTo(b.at(`Coach seat ${seat}`)) < .35, `${id} sits`);
    to(T.wave[0] + 1.2); assert.ok(wrist(b, 'cinderella', 'left').y > 1.7, 'she waves');
    to(T.give[1] + .1); assert.ok(b.at('Ribbon').distanceTo(wrist(b, 'cinderella', 'left')) < .15 && b.find('Skirt'), 'the ribbon is hers');
    to(T.star + 1.5); assert.ok(b.find('First star').visible); assert.ok(b.at('Family coach').distanceTo(coach) < 1e-6, 'the coach has not left');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('goodbye: her taps play shadows, a slipper of stars and a mouse trampoline in turn', () => {
  const b = open(2); b.run(16);
  const her = b.target('cinderella'), spot = b.at('Cinderella'), { WONDERS: W, WONDER_CINEMATICS: C } = BYE;
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null);
    if (name === 'shadows') { b.run(2); assert.ok(b.find('Shadow bird').visible && !b.find('Shadow rabbit').visible); b.run(3.3); assert.ok(!b.find('Shadow bird').visible && b.find('Shadow rabbit').visible); }
    else if (name === 'star') { b.run(5); assert.ok(b.find('Wish stars').visible); }
    else { b.run(4); assert.ok(b.mice().every(mouse => mouse.position.y > .7 && mouse.position.x < -3.6), 'on the bed'); }
    b.run(9.8); assert.ok(b.at('Cinderella').distanceTo(spot) < .02 && !b.find('Wish stars').visible && !b.find('Shadow rabbit').visible, `${name}: over`); assert.ok(b.mice().every(mouse => mouse.position.y < .05));
  }
  b.loader.unload();
});

test('goodbye: reduced motion starts with everybody in place', () => {
  const scene = new THREE.Scene(), built = BYE.createGoodbyeScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60); built.update(1 / 60);
  const { x, z } = scene.getObjectByName('Cinderella').position; assert.ok(Math.hypot(x, z + 1.9) < .01 && scene.getObjectByName('First star').visible && scene.getObjectByName('Ribbon').visible);
});

test('godmother: she appears, a pumpkin becomes a coach and two mice become horses; twice', () => {
  const b = open(3), T = GS, horses = () => b.target('coach').object.children.filter(node => node.name === 'Mouse horse'), shown = () => b.mice().filter(mouse => mouse.visible).length;
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same);
    to(4.5); assert.ok(!b.find('Fairy godmother').visible && !b.find('Coach trimmings').visible && horses().every(horse => !horse.visible)); assert.equal(shown(), 6); assert.ok(b.find('Skirt').scale.y < .7, 'she kneels');
    to(T.appear[1] + .1); assert.ok(b.find('Fairy godmother').visible && Math.abs(b.at('Fairy godmother').y) < .02, 'the godmother has landed');
    to(T.cast[0]); const readyTip = b.at('Wand star').y;
    let highestTip = readyTip;
    for (let beat = .24; beat <= 3; beat += .08) {
      to(T.cast[0] + beat);
      highestTip = Math.max(highestTip, b.at('Wand star').y);
    }
    assert.ok(highestTip > readyTip + .8, `the wand rises during the stroke (${readyTip.toFixed(2)} to ${highestTip.toFixed(2)})`);
    to(T.grow[1] + .1); assert.ok(b.find('Coach trimmings').scale.x > .99, 'a coach');
    to(T.horses[0]); b.mice().slice(0, 2).forEach((mouse, i) => { const at = horses()[i].getWorldPosition(new THREE.Vector3()); assert.ok(Math.hypot(mouse.position.x - at.x, mouse.position.z - at.z) < .1, `mouse ${i} is in the harness`); });
    to(T.joy[1]); assert.ok(horses().every(horse => horse.visible && horse.scale.x > .99)); assert.equal(shown(), 4);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('godmother: her taps play lanterns, a float and a dance with the scarecrow in turn', () => {
  const b = open(3); b.run(16);
  const her = b.target('cinderella'), spot = b.at('Cinderella'), post = b.at('Scarecrow'), { WONDERS: W, WONDER_CINEMATICS: C } = GM;
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null); b.run(4.2);
    if (name === 'lanterns') { const at = b.at('Small pumpkin'); assert.ok(at.y > 1.2 && Math.abs(Math.hypot(at.x - spot.x, at.z - spot.z) - 2.1) < .1, 'round her'); }
    else if (name === 'float') assert.ok(b.at('Cinderella').y > .85, 'in the air');
    else assert.ok(b.at('Scarecrow').distanceTo(spot) < 1.6, 'they dance');
    b.run(6.5); assert.ok(b.at('Cinderella').distanceTo(spot) < .02 && b.at('Scarecrow').distanceTo(post) < .02 && b.at('Small pumpkin').y < .05, `${name}: over`);
  }
  b.loader.unload();
});

test('godmother: reduced motion starts with the coach and its horses', () => {
  const scene = new THREE.Scene(), built = GM.createGodmotherScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Fairy godmother').visible && scene.getObjectByName('Coach trimmings').scale.x > .99 && scene.getObjectByName('Mouse horse').visible);
});

test('gown: in the whirl her old dress becomes the gown, and the slippers fly to her feet; twice', () => {
  const b = open(4), T = GOWN_STEPS, gown = b.target('cinderella').object, old = b.find('Cinderella');
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same);
    to(T.change - .1); assert.ok(old.visible && !gown.visible); const yaw = old.rotation.y;
    to(T.change + .1); assert.ok(!old.visible && gown.visible && gown.position.distanceTo(old.position) < 1e-6); assert.ok(Math.abs(gown.rotation.y - yaw) < 1.4, 'the turn goes on');
    to(T.slippers[0] + 1); assert.ok(b.find('Flying slipper').visible && b.at('Flying slipper').y > 1, 'slippers in the air');
    to(T.wear[1] - .05); assert.ok(b.at('Flying slipper').distanceTo(wrist(b, 'cinderella', 'left', 'Ankle')) < .15, 'at her foot');
    to((T.clock[0] + T.clock[1]) / 2); assert.ok(b.find('Star clock').visible, 'the clock of stars');
    to(T.settle + .3); assert.ok(gown.visible && !old.visible && !b.find('Flying slipper').visible && !b.find('Star clock').visible);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('gown: her taps play shining steps, wings of moths and a heart of swans in turn', () => {
  const b = open(4); b.run(16);
  const her = b.target('cinderella'), spot = her.object.position.clone(), { WONDERS: W, WONDER_CINEMATICS: C } = GW, swans = () => b.target('swans').object.children.filter(node => node.name === 'Swan').map(node => node.getWorldPosition(new THREE.Vector3()));
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null); b.run(3.8);
    if (name === 'steps') assert.ok(b.find('Shining footsteps').visible && her.object.position.distanceTo(spot) > 1.5, 'on the far side of the ring');
    else if (name === 'moths') assert.ok(b.find('Silver moths').visible);
    else { const [one, two] = swans(); assert.ok(Math.abs(one.distanceTo(two) - 1.96) < .05, 'breast to breast'); }
    b.run(6.4); assert.ok(her.object.position.distanceTo(spot) < .02 && !b.find('Shining footsteps').visible && !b.find('Silver moths').visible, `${name}: over`);
  }
  b.loader.unload();
});

test('gown: reduced motion starts with Cinderella in her gown', () => {
  const scene = new THREE.Scene(), built = GW.createGownScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Cinderella at the ball').visible && !scene.getObjectByName('Cinderella').visible);
});

test('ball: she comes down the stairs, the prince bows, and they dance hand in hand; twice', () => {
  const b = open(5), T = BALL_STEPS, { BALL_LAYOUT: P } = BL, her = b.target('cinderella').object, him = b.target('prince').object;
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same);
    to(1); assert.ok(her.position.y > 2.3, 'at the top');
    to(T.down[1] + .1); assert.ok(her.position.y < .01, 'at the foot');
    to(T.bow[0] + .8); assert.ok(Math.abs(him.position.distanceTo(her.position) - .9) < .05, 'face to face');
    for (let i = 0; i < 4; i++) { to(T.dance[0] + .5 + i * 1.3); assert.ok(wrist(b, 'cinderella', 'right').distanceTo(wrist(b, 'prince', 'left')) < .3, 'hand in hand'); }
    to(T.settle + .3); assert.ok(Math.hypot(her.position.x, her.position.z - .3) < .01 && Math.hypot(him.position.x - P.prince.x, him.position.z - P.prince.z) < .01);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('ball: her taps play petals, fireworks and dancing mice in turn', () => {
  const b = open(5); b.run(16);
  const her = b.target('cinderella'), spot = her.object.position.clone(), { WONDERS: W, WONDER_CINEMATICS: C } = BL;
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null); b.run(4.4);
    if (name === 'petals') { assert.ok(b.find('Falling petals').visible); assert.ok(Math.abs(her.object.position.distanceTo(b.target('prince').object.position) - .9) < .02); }
    else if (name === 'fireworks') assert.ok(b.scene.scene.children.some(node => node.name === 'Firework' && node.visible));
    else assert.ok(b.mice().slice(0, 4).every(mouse => mouse.position.distanceTo(spot) < 3), 'round the pair');
    b.run(6.6); assert.ok(her.object.position.distanceTo(spot) < .02 && !b.find('Falling petals').visible, `${name}: over`);
  }
  b.loader.unload();
});

test('ball: reduced motion starts with the pair in the middle', () => {
  const scene = new THREE.Scene(), built = BL.createBallScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Cinderella at the ball').position.distanceTo(new THREE.Vector3(0, 0, .3)) < .01);
});

test('midnight: twelve strokes, she loses one slipper on the stairs, and the prince picks it up; twice', () => {
  const cues = [], built = buildScene(FACTORIES, 6, { playCue: cue => { cues.push(cue); return true; } }), { scene } = built, T = MIDNIGHT_STEPS, { MIDNIGHT_LAYOUT: P } = MN;
  const her = scene.tapTargets.find(({ id }) => id === 'cinderella').object, lost = scene.scene.getObjectByName('Lost slipper'), wrist = scene.tapTargets.find(({ id }) => id === 'prince').object.getObjectByName('rightWrist') ?? null;
  for (let play = 0; play < 2; play++) {
    const to = filmTo(scene, same);
    to(T.out[1]); assert.ok(her.position.y > 3.2 && !lost.visible, 'at the palace door');
    to(T.lose + 1); assert.ok(lost.visible && lost.position.distanceTo(new THREE.Vector3(P.slipper.x, P.slipper.y, P.slipper.z)) < .02, 'the slipper stays on the step');
    to(T.flee[1] + .1); assert.ok(her.position.y < .01 && Math.abs(her.position.z - .3) < .05, 'down in the courtyard');
    to(T.settle + .4); assert.ok(lost.position.y > P.slipper.y + .7, 'in the hand of the prince');
    if (wrist) assert.ok(lost.position.distanceTo(wrist.getWorldPosition(new THREE.Vector3())) < .3);
    scene.reset();
    assert.ok(!scene.watch.playing && scene.tapTargets.find(target => target.id === 'cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  assert.equal(cues.filter(cue => JSON.stringify(cue).includes(JSON.stringify(SOUNDS.strike).slice(1, -1))).length, 24, 'twelve strokes each time');
  built.loader.unload();
});

test('midnight: her taps play the numbers, the rose slipper and the fountain in turn', () => {
  const b = open(6); b.run(16);
  const her = b.target('cinderella'), spot = her.object.position.clone(), { WONDERS: W, WONDER_CINEMATICS: C } = MN;
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null); b.run(5.4);
    assert.equal(b.find('Clock numbers').visible, name === 'numbers'); assert.equal(b.find('Rose slipper').visible, name === 'rose');
    if (name === 'rose') assert.ok(b.find('Rose slipper').position.distanceTo(spot) < .6, 'on her foot');
    b.run(5.2); assert.ok(her.object.position.distanceTo(spot) < .02 && !b.find('Rose slipper').visible && !b.find('Clock numbers').visible, `${name}: over`);
  }
  b.loader.unload();
});

test('midnight: reduced motion starts with the slipper in the hand of the prince', () => {
  const scene = new THREE.Scene(), built = MN.createMidnightScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  for (let i = 0; i < 3; i++) built.update(1 / 60);
  assert.ok(scene.getObjectByName('Lost slipper').position.y > MN.MIDNIGHT_LAYOUT.slipper.y + .5);
});

test('pumpkin: coach, horses and gown lose their magic, and one slipper stays in her hands; twice', () => {
  const b = open(7), T = PUMPKIN_STEPS, ragged = b.target('cinderella').object, ball = b.find('Cinderella at the ball'), slipper = b.find('Last slipper');
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same);
    to(1); assert.ok(ball.visible && !ragged.visible && ball.position.y > .3, 'on the seat of the coach'); assert.ok(b.find('Coach trimmings').visible && !b.mice()[0].visible);
    to(T.shrink[1] + .2); assert.ok(!ball.visible && ragged.visible && !b.find('Coach trimmings').visible && b.mice().every(mouse => mouse.visible));
    to(T.settle - .2); assert.ok(ragged.position.x < -3.5 && ragged.position.z > 3.5, 'on the way home');
    assert.ok(slipper.position.distanceTo(wrist(b, 'cinderella', 'right')) < .25, 'in her hands'); assert.ok(slipper.position.distanceTo(wrist(b, 'cinderella', 'left')) < .25);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('pumpkin: her taps play the rainbow, the rolling pumpkin and the forest friends in turn', () => {
  const b = open(7); b.run(16);
  const her = b.target('cinderella'), spot = her.object.position.clone(), { WONDERS: W, WONDER_CINEMATICS: C } = PK, pumpkin = b.target('pumpkin').object, place = pumpkin.position.clone();
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null); b.run(4.3);
    if (name === 'rainbow') assert.ok(b.find('Slipper rainbow').visible && b.find('Last slipper').position.y > 2.8);
    else if (name === 'roll') assert.ok(pumpkin.position.distanceTo(spot) < 2.6 && b.mice()[2].position.y > .8, 'a mouse on top');
    else assert.ok(b.find('Fawn').position.distanceTo(spot) < 1.6);
    b.run(6.4); assert.ok(!b.find('Slipper rainbow').visible && pumpkin.position.distanceTo(place) < .01 && b.find('Fawn').position.distanceTo(spot) > 6, `${name}: over`);
  }
  b.loader.unload();
});

test('pumpkin: reduced motion starts in the old dress with the slipper', () => {
  const scene = new THREE.Scene(), built = PK.createPumpkinScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  for (let i = 0; i < 3; i++) built.update(1 / 60);
  assert.ok(!scene.getObjectByName('Cinderella at the ball').visible && scene.getObjectByName('Last slipper').position.y > .8);
});

test('slipper: it pops off both stepsisters and fits Cinderella, who has the other one; twice', () => {
  const b = open(8), T = SLIPPER_TIMES, { SLIPPER_LAYOUT: P } = SL, found = b.find('Glass slipper from the stairs'), kept = b.find('Slipper from her pocket'), worn = [];
  b.target('cinderella').object.traverse(node => { if (node.name === 'Worn slipper') worn.push(node); });
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same), tried = who => found.position.distanceTo(wrist(b, who, 'left', 'Ankle'));
    to(T.first[0] + 1.2); assert.ok(tried('prunella') < .35, 'at the foot of Prunella'); to(T.first[1] + .35); assert.ok(found.position.y > 1.2, 'pop!');
    to(T.second[0] + 1.2); assert.ok(tried('marigold') < .35, 'at the foot of Marigold');
    to(T.fit[1] - .05); assert.ok(tried('cinderella') < .2, 'it fits'); assert.ok(b.target('cinderella').object.position.y < -.2, 'she sits');
    to(T.pocket[0] + .8); assert.ok(kept.visible && worn[0].visible && !worn[1].visible);
    to(T.settle + .4); assert.ok(worn.length === 2 && worn.every(one => one.visible) && !found.visible && !kept.visible);
    for (const who of ['prunella', 'marigold', 'stepmother', 'prince', 'cinderella']) assert.ok(Math.hypot(b.target(who).object.position.x - P[who].x, b.target(who).object.position.z - P[who].z) < .01, who);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('slipper: her taps play the dancing slippers, the sleigh and the memory of the ball in turn', () => {
  const b = open(8); b.run(16);
  const her = b.target('cinderella'), spot = her.object.position.clone(), { WONDERS: W, WONDER_CINEMATICS: C } = SL, found = b.find('Glass slipper from the stairs'), ball = b.find('Cinderella at the ball');
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null); b.run(4);
    assert.equal(ball.visible, name === 'memory'); assert.equal(found.visible, name !== 'memory');
    if (name === 'sleigh') assert.ok(b.mice()[5].position.distanceTo(found.position) < .4, 'a mouse on board');
    b.run(6.6); assert.ok(her.object.position.distanceTo(spot) < .02 && her.object.visible && !ball.visible && !found.visible, `${name}: over`);
  }
  b.loader.unload();
});

test('slipper: reduced motion starts with both slippers on her feet', () => {
  const scene = new THREE.Scene(), built = SL.createSlipperScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  for (let i = 0; i < 3; i++) built.update(1 / 60);
  assert.ok(!scene.getObjectByName('Slipper from her pocket').visible && scene.getObjectByName('Worn slipper').visible);
});

test('wedding: down the aisle, the stepfamily says sorry, and the godmother floats down; twice', () => {
  const b = open(9), T = WEDDING_TIMES, { WEDDING_LAYOUT: P } = WD, her = b.target('cinderella').object, fairy = b.target('godmother').object;
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene, same);
    to(1); assert.ok(her.position.z < -7.9 && !fairy.visible, 'under the arch');
    to(T.sorry[0] + .6); for (const who of ['stepmother', 'prunella', 'marigold']) assert.ok(b.target(who).object.position.distanceTo(her.position) < 3.1, who);
    to(T.float[0] + .3); assert.ok(fairy.visible && fairy.position.y > 2.5, 'in the air');
    to(T.settle + .4); for (const who of ['stepmother', 'prunella', 'marigold', 'king', 'godmother', 'prince', 'cinderella']) assert.ok(b.target(who).object.position.distanceTo(new THREE.Vector3(P[who].x, 0, P[who].z)) < .01, who);
    assert.ok(b.find('Bridal bouquet').position.distanceTo(wrist(b, 'cinderella', 'right')) < .2, 'the bouquet in her hand');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('cinderella').cinematic(), 'Play tap is ready after Watch');
  }
  b.loader.unload();
});

test('wedding: her taps play the bouquet, the doves and the round dance in turn', () => {
  const b = open(9); b.run(16);
  const her = b.target('cinderella'), spot = her.object.position.clone(), { WONDERS: W, WONDER_CINEMATICS: C } = WD, bouquet = b.find('Bridal bouquet');
  for (const name of [...W.order, W.order[0]]) {
    assert.equal(her.cinematic(), C[name]); her.onTap({}); b.run(.2); assert.equal(her.cinematic(), null); b.run(4.3);
    if (name === 'bouquet') assert.ok(bouquet.position.distanceTo(wrist(b, 'stepmother', 'right')) < .25, 'her stepmother has it');
    else if (name === 'doves') assert.ok(b.find('Dove bodies').visible);
    else for (const who of ['stepmother', 'prunella', 'marigold', 'king', 'godmother']) assert.ok(b.target(who).object.position.distanceTo(spot) < 3.1, `${who} in the ring`);
    b.run(6.6); assert.ok(her.object.position.distanceTo(spot) < .02 && !b.find('Dove bodies').visible && bouquet.position.distanceTo(wrist(b, 'cinderella', 'right')) < .2, `${name}: over`);
  }
  b.loader.unload();
});

test('wedding: reduced motion starts with everybody in place', () => {
  const scene = new THREE.Scene(), built = WD.createWeddingScene({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  for (let i = 0; i < 3; i++) built.update(1 / 60);
  assert.ok(scene.getObjectByName('Cinderella at the ball').position.distanceTo(new THREE.Vector3(0, 0, .3)) < .01);
});

test('the godmother looks through her glasses, and the prince is as tall as Cinderella', () => {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene, { flatShading: true }), make = who => createPerson(THREE, scene, kit, who), godmother = make('godmother');
  assert.equal(make('prince').height, make('ball').height);
  scene.updateMatrixWorld(true);
  const head = godmother.joint('head'), spot = node => head.worldToLocal(node.getWorldPosition(new THREE.Vector3())), rings = [], irises = [];
  head.traverse(node => { if (node.geometry?.type === 'TorusGeometry') rings.push(spot(node)); if (node.name === 'iris') irises.push(spot(node)); });
  assert.equal(rings.length, 2);
  for (const ring of rings) { const eye = irises.find(({ x }) => x * ring.x > 0); assert.ok(Math.hypot(eye.x - ring.x, eye.y - ring.y) < .015 && ring.z > eye.z, 'round the eye, in front of it'); }
});

test('ball and wedding: eighteen guests stand clear of everything and cheer when tapped', () => {
  for (const index of [5, 9]) {
    const b = open(index); b.run(16); const company = b.target('company'), spots = [];
    company.object.traverse(node => { if (node.name === 'Guest spot') spots.push(node); });
    assert.equal(spots.length, 18);
    spots.forEach((one, i) => spots.slice(i + 1).forEach(two => assert.ok(one.position.distanceTo(two.position) > 1.15, `guest ${i}`)));
    for (const who of ['cinderella', 'prince', 'king', 'stepmother', 'prunella', 'marigold']) { const at = b.target(who).object.getWorldPosition(new THREE.Vector3()).setY(0); spots.forEach((one, i) => assert.ok(one.position.distanceTo(at) > 1.2, `${who} and guest ${i}`)); }
    const arms = () => spots.map(spot => spot.getObjectByName('rightShoulder').rotation.x), still = arms(); company.onTap({}); b.run(1.2);
    assert.ok(arms().every((x, i) => x < still[i] - .4), 'every guest lifts an arm'); b.loader.unload();
  }
});
