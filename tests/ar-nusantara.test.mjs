import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import { createARPlacement } from '../core/ar/ar-placement.js';
import story from '../stories/nusantara/index.js';
import words from '../stories/nusantara/lang/id.js';
import { AR_ORANGUTAN_TRICK, AR_ORANGUTAN_TRICKS, createOrangutanAR } from '../stories/nusantara/ar-orangutan.js';
import { createKomodoAR } from '../stories/nusantara/ar-komodo.js';
import { createJalurAR } from '../stories/nusantara/ar-jalur.js';
import { createMantaAR } from '../stories/nusantara/ar-manta.js';
import { createPinisiAR } from '../stories/nusantara/ar-pinisi.js';
import { AR_HANUMAN_MOVE, AR_HANUMAN_MOVES, createHanumanAR } from '../stories/nusantara/ar-hanuman.js';
import { AR_BROMO_CYCLE, AR_BROMO_STEPS, createBromoAR } from '../stories/nusantara/ar-bromo.js';
import { AR_RAFFLESIA_CYCLE, AR_RAFFLESIA_STEPS, createRafflesiaAR } from '../stories/nusantara/ar-rafflesia.js';
import { AR_SAMAN_CYCLE, createSamanAR } from '../stories/nusantara/ar-saman.js';
import { AR_ANGKLUNG_HEIGHTS, AR_ANGKLUNG_SHAKE, createAngklungAR } from '../stories/nusantara/ar-angklung.js';

function setup() {
  const played = [];
  const content = createAngklungAR({ THREE, audio: { playCue: notes => (played.push(notes), true) } });
  content.object.updateMatrixWorld(true);
  return { content, object: content.object, played, models: story.arModels };
}
// A ray from the viewer's eye to the middle of one angklung.
function aim(object, i, eye = new THREE.Vector3(0, 1.3, 1.5)) {
  const at = object.getObjectByName(`AR angklung ${i + 1}`).getWorldPosition(new THREE.Vector3());
  at.y += AR_ANGKLUNG_HEIGHTS[i] / 2;
  return new THREE.Raycaster(eye.clone(), at.sub(eye).normalize());
}

test('scene 1 has its AR model, worded in both languages', () => {
  assert.equal(story.arModels['west-java'], createAngklungAR);
  for (const wording of [story.arText['west-java'], words.ar['west-java']]) assert.ok(wording.character && wording.place && wording.placed);
});

test('five angklung stand apart on the floor, the biggest first', () => {
  const { object } = setup();
  const boxes = AR_ANGKLUNG_HEIGHTS.map((height, i) => new THREE.Box3().setFromObject(object.getObjectByName(`AR angklung body ${i + 1}`), true));
  boxes.forEach((box, i) => {
    assert.ok(box.min.y > -.01 && box.max.y < .52, `${box.min.y} ${box.max.y}`);
    if (i) assert.ok(box.min.x > boxes[i - 1].max.x + .005, `angklung ${i + 1} stands clear`);
  });
  assert.ok(AR_ANGKLUNG_HEIGHTS.every((h, i) => !i || h < AR_ANGKLUNG_HEIGHTS[i - 1]));
  assert.ok(boxes[4].max.x - boxes[0].min.x < 1.85);
});

test('each angklung sings its own note when tapped, shakes, and comes to rest', () => {
  const { content, object, played } = setup();
  AR_ANGKLUNG_HEIGHTS.forEach((height, i) => {
    assert.equal(content.tap(aim(object, i)), true);
    const body = object.getObjectByName(`AR angklung body ${i + 1}`), note = object.getObjectByName(`AR note ${i + 1}`);
    let swung = 0;
    for (let t = 0; t < AR_ANGKLUNG_SHAKE + .1; t += 1 / 30) {
      content.update(1 / 30);
      swung = Math.max(swung, Math.abs(body.rotation.z));
      if (t < .5) assert.ok(note.visible);
    }
    assert.ok(swung > .05, `${swung}`);
    assert.ok(!note.visible && Math.abs(body.rotation.z) < 1e-6);
  });
  assert.equal(new Set(played.map(notes => notes[0][0])).size, 5, 'five different notes');
  assert.equal(content.tap(new THREE.Raycaster(new THREE.Vector3(0, 1, 2), new THREE.Vector3(0, 1, 0))), false);
});

test('in the AR session a screen tap places the model first, then plays it', async () => {
  const session = Object.assign(new EventTarget(), {
    requestReferenceSpace: async () => ({}),
    requestHitTestSource: async () => ({ cancel() {} }),
  });
  const scene = new THREE.Scene(), space = {}, taps = [];
  const placement = createARPlacement({ THREE, scene, createContent: () => ({ object: new THREE.Group(), tap: ray => taps.push(ray.ray.clone()) }) });
  await placement.start(session, space);
  const floor = new THREE.Matrix4().makeTranslation(0, 0, -1).elements;
  placement.update({ getViewerPose: () => ({}), getHitTestResults: () => [{ getPose: () => ({ transform: { matrix: floor } }) }] });
  session.dispatchEvent(new Event('select'));
  assert.equal(placement.status, 'placed');
  assert.equal(taps.length, 0);
  const event = Object.assign(new Event('select'), {
    inputSource: { targetRaySpace: 'finger' },
    frame: { getPose: (from, to) => (assert.equal(from, 'finger'), assert.equal(to, space), { transform: { matrix: new THREE.Matrix4().makeTranslation(0, 1, 0).elements } }) },
  });
  session.dispatchEvent(event);
  assert.deepEqual(taps[0].origin.toArray(), [0, 1, 0]);
  assert.deepEqual(taps[0].direction.toArray(), [0, 0, -1]);
  placement.stop();
});

test('scene 2: five Saman dancers on their mat dance smoothly, clap, stop and begin again', () => {
  assert.equal(story.arModels.aceh, createSamanAR);
  assert.ok(words.ar.aceh.character && words.ar.aceh.place);
  const played = [], content = createSamanAR({ THREE, audio: { playCue: notes => (played.push(notes), true) } }), { object } = content;
  const names = ['AR Saman dancer 1', 'AR Saman dancer 2', 'AR Saman leader', 'AR Saman dancer 4', 'AR Saman dancer 5'];
  object.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(object.getObjectByName('AR Saman mat'), true).getSize(new THREE.Vector3());
  assert.ok(size.x > .9 && size.x < 1.3, `${size.x} m wide`);
  const joints = names.flatMap(name => ['head', 'leftWrist', 'rightWrist'].map(joint => {
    let found; object.getObjectByName(name).traverse(node => { if (node.name === joint || node.name.endsWith(` ${joint}`)) found ??= node; });
    return found;
  })).filter(Boolean);
  const at = node => node.getWorldPosition(new THREE.Vector3()), leader = object.getObjectByName(names[2]);
  const top = () => new THREE.Box3().setFromObject(leader, true).max.y;
  let last = joints.map(at), lowest = Infinity, highest = 0;
  for (let t = 0; t < AR_SAMAN_CYCLE * 2; t += 1 / 30) {
    content.update(1 / 30);
    object.updateMatrixWorld(true);
    joints.forEach((joint, i) => { const now = at(joint); assert.ok(now.distanceTo(last[i]) < .04, `jump at ${t.toFixed(2)} s`); last[i] = now; });
    if (Math.round(t * 30) % 10 === 0) { const y = top(); lowest = Math.min(lowest, y); highest = Math.max(highest, y); }
  }
  assert.ok(lowest > .2 && highest < .55, `${lowest} to ${highest} m`);
  assert.ok(highest - lowest > .04, 'they go up and down');
  assert.ok(played.length > 30, `${played.length} sounds`);
});

test('scene 3: the bud opens into a wide flower on the floor, closes again, and answers a tap', () => {
  assert.equal(story.arModels.bengkulu, createRafflesiaAR);
  for (const wording of [story.arText.bengkulu, words.ar.bengkulu]) assert.ok(wording.character && wording.place && wording.placed);
  const played = [], content = createRafflesiaAR({ THREE, audio: { playCue: notes => (played.push(notes), true) } }), { object } = content;
  const flower = object.getObjectByName('Rafflesia flower');
  const box = () => (object.updateMatrixWorld(true), new THREE.Box3().setFromObject(flower, true));
  const width = () => box().getSize(new THREE.Vector3()).x;
  let clock = 0;
  const to = time => { while (clock < time - 1e-6) { content.update(1 / 30); clock += 1 / 30; } };
  const bud = width();
  to(AR_RAFFLESIA_STEPS.open[1] + 1);
  assert.ok(width() > .5 && width() < .75 && width() > bud * 1.4, `${bud} to ${width()} m`);
  const moss = new THREE.Box3().setFromObject(object.getObjectByName('AR moss'), true);
  assert.ok(moss.min.y > -.01, `${moss.min.y} m under the floor`);
  assert.ok(played.length >= 2, 'it is heard');
  const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.3, 1.5), new THREE.Vector3(0, .15, 0).sub(new THREE.Vector3(0, 1.3, 1.5)).normalize());
  const before = width(), count = played.length;
  assert.equal(content.tap(ray), true);
  to(clock + 1.4);
  assert.ok(width() < before - .02 && played.length > count, 'squeezed');
  assert.equal(content.tap(new THREE.Raycaster(new THREE.Vector3(0, 1, 2), new THREE.Vector3(0, 1, 0))), false);
  to(AR_RAFFLESIA_CYCLE - .1);
  assert.ok(Math.abs(width() - bud) < .05, 'a bud again');
});

test('scene 4: a little Bromo with a sunrise, horses walking round and shapes in the smoke', () => {
  assert.equal(story.arModels.bromo, createBromoAR);
  for (const wording of [story.arText.bromo, words.ar.bromo]) assert.ok(wording.character && wording.place && wording.placed);
  const played = [], content = createBromoAR({ THREE, audio: { playCue: notes => (played.push(notes), true) } }), { object } = content;
  const find = name => object.getObjectByName(name), at = name => (object.updateMatrixWorld(true), find(name).getWorldPosition(new THREE.Vector3()));
  let clock = 0, last = null;
  const to = time => {
    while (clock < time - 1e-6) {
      content.update(1 / 30); clock += 1 / 30;
      const now = ['AR horse 1', 'AR horse 2', 'AR sun'].map(at);
      if (last) now.forEach((p, i) => assert.ok(p.distanceTo(last[i]) < .03, `jump at ${clock.toFixed(2)} s`));
      last = now;
    }
  };
  object.updateMatrixWorld(true);
  const sand = new THREE.Box3().setFromObject(find('AR sand'), true), size = sand.getSize(new THREE.Vector3());
  assert.ok(size.x > .7 && size.x < .9 && sand.min.y > .04, `${size.x} m, ${sand.min.y}: an island in the air`);
  assert.ok(find('AR slab') && find('AR mountain'), 'land with the mountain on it');
  const low = at('AR sun').y, start = at('AR horse 1');
  to(AR_BROMO_STEPS.heart[1] - .5);
  assert.ok(at('AR sun').y > low + .2, 'the sun is up');
  assert.ok(at('AR horse 1').distanceTo(start) > .2, 'the horses walk');
  assert.ok(played.length >= 2);
  const count = played.length, ray = new THREE.Raycaster(new THREE.Vector3(0, 1.3, 1.5), new THREE.Vector3(0, -1.15, -1.5).normalize());
  assert.equal(content.tap(ray), true);
  assert.equal(played.length, count + 1);
  assert.equal(content.tap(new THREE.Raycaster(new THREE.Vector3(0, 1, 2), new THREE.Vector3(0, 1, 0))), false);
  to(AR_BROMO_CYCLE - .1);
  assert.ok(Math.abs(at('AR sun').y - low) < .05, 'dark again');
});

test('scene 5: the mother orangutan alone does one trick after another, on the floor, and a tap brings the next', () => {
  assert.equal(story.arModels.kalimantan, createOrangutanAR);
  for (const wording of [story.arText.kalimantan, words.ar.kalimantan]) assert.ok(wording.character && wording.place && wording.placed);
  const played = [], content = createOrangutanAR({ THREE, audio: { playCue: notes => (played.push(notes), true) } }), { object } = content;
  const mum = object.getObjectByName('AR mum'), head = object.getObjectByName('AR mum head'), hands = [];
  mum.traverse(node => { if (node.name === 'AR mum forearm') hands.push(node); });
  assert.equal(hands.length, 2);
  assert.ok(!object.getObjectByName('Baby orangutan'));
  const at = node => node.localToWorld(new THREE.Vector3(0, node === head ? -.05 : -.62, node === head ? .34 : 0));
  object.updateMatrixWorld(true);
  let last = [head, ...hands].map(at), lowest = Infinity, highest = 0, hidden = false, over = false;
  for (let i = 0; i < AR_ORANGUTAN_TRICKS.length * AR_ORANGUTAN_TRICK * 30 + 30; i++) {
    content.update(1 / 30);
    object.updateMatrixWorld(true);
    const now = [head, ...hands].map(at), trick = AR_ORANGUTAN_TRICKS[Math.floor(i / 30 / AR_ORANGUTAN_TRICK) % AR_ORANGUTAN_TRICKS.length];
    now.forEach((p, k) => assert.ok(p.distanceTo(last[k]) < .09, `jump in ${trick} at ${(i / 30).toFixed(2)} s`));
    last = now;
    if (trick === 'peekaboo' && now[1].distanceTo(now[0]) < .08 && now[2].distanceTo(now[0]) < .08) hidden = true;
    if (trick === 'roll' && now[0].z < -.1) over = true;
    if (i % 3 === 0) { const box = new THREE.Box3().setFromObject(mum, true); lowest = Math.min(lowest, box.min.y); highest = Math.max(highest, box.max.y); }
  }
  assert.ok(lowest > -.03 && highest > .55 && highest < .9, `${lowest} to ${highest} m`);
  assert.ok(hidden, 'she hides her face');
  assert.ok(over, 'she turns over');
  const count = played.length, ray = new THREE.Raycaster(new THREE.Vector3(0, 1.3, 1.5), new THREE.Vector3(0, -1, -1.5).normalize());
  assert.equal(content.tap(ray), true);
  assert.ok(played.length > count, 'the next trick is heard');
  assert.equal(content.tap(new THREE.Raycaster(new THREE.Vector3(0, 1, 2), new THREE.Vector3(0, 1, 0))), false);
});

test('scene 6: Hanuman alone dances on his spot, greets, turns over and spins on the floor, and a tap brings the next move', () => {
  assert.equal(story.arModels.bali, createHanumanAR);
  for (const wording of [story.arText.bali, words.ar.bali]) assert.ok(wording.character && wording.place && wording.placed);
  const played = [], content = createHanumanAR({ THREE, audio: { playCue: notes => (played.push(notes), true) } }), { object } = content;
  const hero = object.getObjectByName('Hanuman'), hands = [-1, 1].map(s => object.getObjectByName(`Hanuman arm ${s} low`));
  const at = () => (object.updateMatrixWorld(true), hands.map(hand => hand.localToWorld(new THREE.Vector3(0, -.45, 0))));
  let last = at(), lowest = Infinity, highest = 0, joined = false, turned = false, aside = 0;
  for (let i = 0; i < AR_HANUMAN_MOVES.length * AR_HANUMAN_MOVE * 30 + 30; i++) {
    content.update(1 / 30);
    const now = at(), move = AR_HANUMAN_MOVES[Math.floor(i / 30 / AR_HANUMAN_MOVE) % AR_HANUMAN_MOVES.length];
    now.forEach((p, k) => assert.ok(p.distanceTo(last[k]) < .06, `jump in ${move} at ${(i / 30).toFixed(2)} s`));
    last = now;
    if (move === 'greet' && now[0].distanceTo(now[1]) < .055) joined = true;
    if (move === 'somersault' && object.getObjectByName('Hanuman head').getWorldPosition(new THREE.Vector3()).y < hero.getWorldPosition(new THREE.Vector3()).y + .2) turned = true;
    aside = Math.max(aside, Math.abs(hero.position.x) * .24);
    if (i % 3 === 0) { const box = new THREE.Box3().setFromObject(hero, true); lowest = Math.min(lowest, box.min.y); highest = Math.max(highest, box.max.y); }
  }
  assert.ok(lowest > -.02 && highest > .8 && highest < 1.15, `${lowest} to ${highest} m`);
  assert.ok(joined, 'his hands meet');
  assert.ok(turned, 'he turns over');
  assert.ok(aside < .001, `${aside} m to the side: he stays on his spot`);
  const count = played.length, ray = new THREE.Raycaster(new THREE.Vector3(0, 1.3, 1.5), new THREE.Vector3(0, -1, -1.5).normalize());
  assert.equal(content.tap(ray), true);
  assert.ok(played.length > count, 'the next move is heard');
  assert.equal(content.tap(new THREE.Raycaster(new THREE.Vector3(0, 1, 2), new THREE.Vector3(0, 1, 0))), false);
});

// Scenes 7 to 10: one thing each. `part` is what moves, `long` its longest side in meters.
for (const [scene, create, part, long, floats] of [
  ['sulawesi', createPinisiAR, 'Pinisi', [1.05, 1.5], .06],
  ['komodo', createKomodoAR, 'AR dragon', [.7, 1.1], 0],
  ['riau', createJalurAR, 'AR boat body', [.7, 1.1], -.03],
  ['papua', createMantaAR, 'AR ray', [.5, 1.1], .25],
]) test(`${scene}: one model of the right size, moving smoothly where it belongs, heard, and answering a tap`, () => {
  assert.equal(story.arModels[scene], create);
  for (const wording of [story.arText[scene], words.ar[scene]]) assert.ok(wording.character && wording.place && wording.placed);
  const played = [], content = create({ THREE, audio: { playCue: notes => (played.push(notes), true) } }), { object } = content;
  const node = object.getObjectByName(part);
  const box = () => (object.updateMatrixWorld(true), new THREE.Box3().setFromObject(node, true));
  const middle = () => box().getCenter(new THREE.Vector3());
  const size = box().getSize(new THREE.Vector3()), longest = Math.max(size.x, size.z);
  assert.ok(longest > long[0] && longest < long[1], `${longest} m`);
  let last = node.getWorldPosition(new THREE.Vector3()), lowest = Infinity, moved = 0;
  const first = middle();
  for (let i = 0; i < 30 * 30; i++) {
    content.update(1 / 30);
    object.updateMatrixWorld(true);
    const now = node.getWorldPosition(new THREE.Vector3());
    assert.ok(now.distanceTo(last) < .03, `jump at ${(i / 30).toFixed(2)} s`);
    last = now;
    if (i % 15 === 0) { lowest = Math.min(lowest, box().min.y); moved = Math.max(moved, middle().distanceTo(first)); }
  }
  assert.ok(lowest >= floats - .03, `${lowest} m above the floor`);
  if (floats < 0) assert.ok(lowest < 0 && object.getObjectByName('AR floor sheet'), 'the bottom of the hull is under the floor');
  // The floor boards stay above the floor, or one would look through the boat.
  if (floats < 0) assert.ok(new THREE.Box3().setFromObject(object.getObjectByName('AR boat deck') ?? node, true).min.y > 0, 'the hull is closed above the floor');
  assert.ok(moved > .005, 'it moves');
  assert.ok(played.length >= 1, 'it is heard');
  const eye = new THREE.Vector3(0, 1.3, 1.5), at = middle(), count = played.length;
  assert.equal(content.tap(new THREE.Raycaster(eye, at.sub(eye).normalize())), true);
  assert.ok(played.length > count);
  assert.equal(content.tap(new THREE.Raycaster(new THREE.Vector3(0, 2, 3), new THREE.Vector3(0, 1, 0))), false);
});
