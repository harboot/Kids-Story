import { RIAU_TIME } from '../stories/nusantara/riau-watch.js';
import { PAPUA_TIME } from '../stories/nusantara/papua-watch.js';
import { SULAWESI_TIME } from '../stories/nusantara/sulawesi-watch.js';
import { KOMODO_TIME } from '../stories/nusantara/komodo-watch.js';
import { sceneText } from '../core/story-text.js';
import { getLanguage, setLanguage } from '../core/i18n.js';
import idText from '../stories/nusantara/lang/id.js';
import { KALIMANTAN_TIME } from '../stories/nusantara/kalimantan-watch.js';
import { BALI_TIME } from '../stories/nusantara/bali-watch.js';
import { BENGKULU_TIME } from '../stories/nusantara/bengkulu-watch.js';
import { BROMO_TIME } from '../stories/nusantara/bromo-watch.js';
import { westJavaFilmTime } from '../stories/nusantara/west-java-watch.js';
import { ACEH_TIME } from '../stories/nusantara/aceh-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { storyMetadata } from '../stories/catalog.js';
import { ACEH_DANCES, ACEH_INTRO, ACEH_LAYOUT as A, ACEH_POSE, ACEH_STEPS as T, BIMO_DANCE, acehGround } from '../stories/nusantara/aceh-scene.js';
import { BENGKULU_INTRO, BENGKULU_LAYOUT as B, BENGKULU_POSE, BENGKULU_STEPS as R, BENGKULU_STORIES, BIMO_SNIFF, bengkuluGround } from '../stories/nusantara/bengkulu-scene.js';
import { BIMO_SHIVER, BROMO_INTRO, BROMO_LAYOUT as M, BROMO_POSE, BROMO_STEPS as Q, BROMO_STORIES, bromoSceneGround } from '../stories/nusantara/bromo-scene.js';
import { BIMO_CALL, KALIMANTAN_INTRO, KALIMANTAN_LAYOUT as K, KALIMANTAN_POSE, KALIMANTAN_STEPS as U, KALIMANTAN_STORIES, kalimantanGround } from '../stories/nusantara/kalimantan-scene.js';
import { BALI_INTRO, BALI_LAYOUT as V, BALI_POSE, BALI_STEPS as W, BALI_STORIES, BIMO_CAK, baliGround } from '../stories/nusantara/bali-scene.js';
import { BIMO_HEAVE, SULAWESI_INTRO, SULAWESI_LAYOUT as X, SULAWESI_POSE, SULAWESI_STEPS as Y, SULAWESI_STORIES, sulawesiGround } from '../stories/nusantara/sulawesi-scene.js';
import { BIMO_HUSH, KOMODO_INTRO, KOMODO_LAYOUT as Z, KOMODO_POSE, KOMODO_STEPS as KS, KOMODO_STORIES, komodoGround } from '../stories/nusantara/komodo-scene.js';
import { BIMO_JOGET, RIAU_INTRO, RIAU_LAYOUT as RL, RIAU_POSE, RIAU_STEPS as RS, RIAU_STORIES, riauGround } from '../stories/nusantara/riau-scene.js';
import { BIMO_TURTLE, PAPUA_INTRO, PAPUA_LAYOUT as PL, PAPUA_POSE, PAPUA_STEPS as PS, PAPUA_STORIES, papuaGround } from '../stories/nusantara/papua-scene.js';
import { LAGOON, bedHeight } from '../stories/nusantara/lagoon.js';
import { DOOR, inGate } from '../stories/nusantara/door.js';
import story from '../stories/nusantara/index.js';
import { MUSIC } from '../stories/nusantara/music.js';
import { BALL_TIMES, CAT_TIMES, CONCERT, CONCERT_CINEMATIC, IN_AT_A, IN_AT_B, TRIPS, WEST_JAVA_INTRO, WEST_JAVA_LAYOUT as L, WEST_JAVA_POSE, WEST_JAVA_STEPS as S, westJavaGround } from '../stories/nusantara/west-java-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "Nara's Island Journey" (stories/nusantara/SCENES.md). The heroes are children among
// grown-ups, so no main character is named for the size check.
checkScaleAndTempo(story, { retap: true, scenery: /^(door-.|drum|cat|ball|house|giant-angklung|kendang|bamboo|kolecer|hen|fish|goat|buffalo|door|umah|coffee|coffee-pot|canang|pine|pony|rooster|rafflesia|waterfall|elephant|siamang|hornbill|dol-.|horse-.|edelweiss|jeep-.|temple|orangutan|baby|male|klotok|tree|bekantan|lily|kingfisher|kecak|hanuman|meru|frangipani-.|monkey|offering|pinisi|frame|timber|palm-.|crab|komodo|baby-komodo-.|deer-.|lontar-.|tamarind|hut|boat|nutmeg|nutmeg-tree|clove|spices|fort|kora-red|kora-blue|manta|manta-2|cendrawasih|palm|canoe|turtle|clownfish)$/ });
checkMergeSafety(story);
checkColorMerge(story, 'west-java');
checkColorMerge(story, 'aceh');
checkColorMerge(story, 'bengkulu');
checkColorMerge(story, 'bromo');
checkColorMerge(story, 'kalimantan');
checkColorMerge(story, 'bali');
checkColorMerge(story, 'sulawesi');
checkColorMerge(story, 'komodo');
checkColorMerge(story, 'riau');
checkColorMerge(story, 'papua');
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
test('a learning story', () => assert.equal(storyMetadata.nusantara.category, 'learning'));

for (const scale of [1, PORTRAIT_SCALE]) test(`west-java: the cameras clear the doors, the stage and the people (scale ${scale})`, () => {
  for (const plan of [WEST_JAVA_INTRO, IN_AT_A, IN_AT_B, CONCERT_CINEMATIC]) assertCameraClear(plan, westJavaGround, 15, scale, WEST_JAVA_POSE);
});

/** How far `object` reaches behind the light of the door at `spot` ({ x, z, yaw }), and in front of it. */
function reach(object, { x, z, yaw }) {
  let back = 0, front = 0; const p = new THREE.Vector3();
  object.updateWorldMatrix(true, true);
  object.traverseVisible(node => {
    if (!node.isMesh || node.material.visible === false) return;
    const { position } = node.geometry.attributes;
    for (let i = 0; i < position.count; i++) { p.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld); const deep = (p.x - x) * Math.sin(yaw) + (p.z - z) * Math.cos(yaw); back = Math.max(back, -deep); front = Math.max(front, deep); }
  });
  return { back, front };
}

test('west-java: Bimo goes in at one door and comes out of the other behind Nara, then she does; nobody shows behind a door', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const nara = find('Nara'), bimo = find('Bimo'), door = find('Sun door');
  const home = (who, spot) => who.visible && Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0;
    const frame = () => {
      scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60;
      if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`);
      for (const who of [nara, bimo]) for (const spot of [L.doorA, L.doorB]) {
        assert.ok(!who.visible || !inGate(spot, who.position.x, who.position.z), `${who.name} shows through the gate at ${t.toFixed(2)} s`);
      }
    };
    const to = time => { const end = Math.min(69.98, westJavaFilmTime(S)(Math.min(time, S.settle))); while (t < end - 1e-6) frame(); };
    to(.2); assert.ok(door.scale.x < .05, 'no door yet');
    to(1.9); assert.ok(door.scale.x > .99 && home(bimo, L.bimo));
    to(S.bimo + TRIPS.bimo.legs[0].to + .1); assert.ok(!bimo.visible, 'he is gone');
    to(S.bimo + TRIPS.bimo.legs[1].from + .3); assert.ok(bimo.visible && bimo.position.x > 2, 'he is out of the other door');
    to(S.surprise[0] + .3); assert.ok(home(bimo, L.bimo) && home(nara, L.nara));
    to(S.nara + TRIPS.nara.legs[1].from + .3); assert.ok(nara.visible && nara.position.x > 2);
    to(S.settle + .5); assert.ok(home(nara, L.nara) && home(bimo, L.bimo) && Math.abs(nara.rotation.y - L.nara.yaw) < .02);
    scene.reset();
  }
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

test('west-java: Nara’s taps take turns through both doors and the concert; Bimo runs in circles; the ball and the cat go through', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const nara = find('Nara'), bimo = find('Bimo'), held = nara.getObjectByName('Angklung');
  run(S.settle + .5);
  for (const [plan, trip, side] of [[IN_AT_A, TRIPS.nara, 1], [IN_AT_B, TRIPS.back, -1]]) {
    assert.equal(target('nara').cinematic(), plan); target('nara').onTap({});
    run(trip.legs[1].from + .3); assert.ok(nara.visible && nara.position.x * side > 2, 'out of the other door'); assert.equal(target('nara').cinematic(), null);
    run(trip.end + .5); assert.ok(Math.hypot(nara.position.x - L.nara.x, nara.position.z - L.nara.z) < .05);
  }
  assert.ok(!held.visible); assert.equal(target('nara').cinematic(), CONCERT_CINEMATIC); target('nara').onTap({}); run(4.5); assert.ok(held.visible); run(CONCERT.end); assert.ok(!held.visible);
  assert.equal(target('nara').cinematic(), IN_AT_A, 'and round again');
  let seen = 0, was = true; target('bimo').onTap({}); for (let i = 0; i < (TRIPS.circles.end + 1) * 60; i++) { scene.update(1 / 60); if (bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62); if (was && !bimo.visible) seen++; was = bimo.visible; }
  assert.equal(seen, 3, 'three times through the doors'); assert.ok(Math.hypot(bimo.position.x - L.bimo.x, bimo.position.z - L.bimo.z) < .05);
  target('ball').onTap({}); run((BALL_TIMES.in + BALL_TIMES.out) / 2); assert.ok(!find('Ball').visible); run(.6); assert.ok(find('Ball').visible && find('Ball').position.x > 1.5); run(4);
  // Halfway, the tail is still at one door while the head looks out of the other.
  const cat = find('Cat'), twin = find('Cat at the other door'); target('cat').onTap({}); run((CAT_TIMES.look[0] + CAT_TIMES.look[1]) / 2);
  assert.ok(cat.visible && twin.visible); for (const [one, spot] of [[cat, L.doorA], [twin, L.doorB]]) { const { back, front } = reach(one, spot); assert.ok(back < .12 && front > .3, `${one.name}: ${back.toFixed(2)} behind, ${front.toFixed(2)} out`); }
  run(CAT_TIMES.end); assert.ok(cat.visible && !twin.visible);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`aceh: the cameras clear the door, the dancers and the people (scale ${scale})`, () => {
  for (const plan of [ACEH_INTRO, ...Object.values(ACEH_DANCES).map(story => story.plan)]) assertCameraClear(plan, acehGround, 16, scale, ACEH_POSE);
});

test('aceh: out of the door they come; the row sits, dances and stops together, Bimo a clap late; a medallion appears', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), door = find('Magic door'), leader = find('Saman leader body'), first = find('Saman dancer 1 body'), low = find('Bimo body');
  const row = [1, 2, 3, 5, 6, 7].map(i => find(`Saman dancer ${i} body`)).concat(leader), home = (who, spot) => who.visible && Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`); }, to = time => { while (t < time - 1e-6) frame(); };
  const run = seconds => to(t + seconds), feet = body => (scene.scene.updateMatrixWorld(true), new THREE.Box3().setFromObject(body, true).min.y);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(ACEH_TIME(.2)); assert.ok(!nara.visible && !bimo.visible && door.scale.x < .05);
    const sitting = leader.position.y; for (const body of row) assert.ok(Math.abs(feet(body) - .62) < .08, `a dancer sits ${(feet(body) - .62).toFixed(2)} off the floor`);
    to(ACEH_TIME(T.nara.from + .4)); assert.ok(nara.visible && !bimo.visible);
    to(ACEH_TIME(T.bimo.to + .1)); assert.ok(home(nara, A.nara) && home(bimo, A.bimo));
    to(47.7); assert.ok(Math.abs(leader.position.y - first.position.y) > .1, 'a wave runs along the row'); assert.ok(low.position.y < -.3 && Math.abs(feet(bimo)) < .1, 'Bimo is on his heels');
    to(60.2); assert.ok(Math.abs(leader.position.y - sitting) < .1 && Math.abs(first.position.y - sitting) < .1, 'the dancers settle');
    to(69.98); assert.ok(home(nara, A.nara) && home(bimo, A.bimo) && Math.abs(low.position.y) < .05 && Math.abs(leader.position.y - sitting) < .05);
    scene.reset();
  }
  t = 0; run(T.settle + 1);
  for (const { plan, end } of Object.values(ACEH_DANCES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(end / 2); assert.equal(target('nara').cinematic(), null); run(end / 2 + 1); }
  assert.equal(target('nara').cinematic(), ACEH_DANCES.answer.plan, 'and round again');
  target('bimo').onTap({}); run(2); assert.ok(low.position.y < -.3); run(BIMO_DANCE.end); assert.ok(Math.abs(low.position.y) < .05);
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`bengkulu: the cameras clear the door, the flower and the people (scale ${scale})`, () => {
  for (const plan of [BENGKULU_INTRO, ...Object.values(BENGKULU_STORIES).map(story => story.plan)]) assertCameraClear(plan, bengkuluGround, 16, scale, BENGKULU_POSE);
});

test('bengkulu: the bud opens into a wide flower, Bimo sniffs it and holds his nose; Nara’s taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), flower = find('Rafflesia flower'), sky = find('Days flying by'), p = new THREE.Vector3(), home = (who, spot) => who.visible && Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  const width = () => { scene.scene.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(flower, true); return box.max.x - box.min.x; };
  const wrist = () => { scene.scene.updateMatrixWorld(true); return bimo.getObjectByName('rightWrist').getWorldPosition(p).y; };
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`); }, to = time => { const end = scene.watch.playing ? Math.min(69.98, BENGKULU_TIME(Math.min(time, R.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(4.3); assert.ok(home(nara, B.nara) && width() < 2.25, `a bud, ${width().toFixed(2)} wide`);
    to(6.5); assert.ok(sky.visible); to(9); assert.ok(home(bimo, B.bimo) && !sky.visible && width() > 3.2 && width() < 4.2, `a flower, ${width().toFixed(2)} wide`);
    to(10.8); assert.ok(bimo.position.z < .4, 'Bimo is at the flower'); to(12.7); assert.ok(home(bimo, B.bimo) && wrist() > 1.15, 'a hand on his nose');
    to(R.settle + .8); assert.ok(home(nara, B.nara) && home(bimo, B.bimo) && wrist() < 1);
    scene.reset();
  }
  t = 0; run(R.settle + 1);
  for (const [id, { plan, end }] of Object.entries(BENGKULU_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(2.15); if (id === 'again') assert.ok(width() < 2.25, 'closed again'); if (id === 'measure') assert.ok(nara.position.z < .4); run(end); assert.ok(home(nara, B.nara) && home(bimo, B.bimo) && width() > 2.1); }
  assert.equal(target('nara').cinematic(), BENGKULU_STORIES.again.plan, 'and round again');
  target('bimo').onTap({}); run(1.6); assert.ok(bimo.position.z < .4); run(BIMO_SNIFF.end); assert.ok(home(bimo, B.bimo));
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`bromo: the cameras clear the door, the riders and the people (scale ${scale})`, () => {
  for (const plan of [BROMO_INTRO, ...Object.values(BROMO_STORIES).map(story => story.plan)]) assertCameraClear(plan, bromoSceneGround, 18, scale, BROMO_POSE);
});

test('bromo: sarongs on, up on the horses, round they ride and home again; the sun rises; Nara’s taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), horse = find('Brown horse'), other = find('White horse'), sun = find('Sun'), wrap = nara.getObjectByName('Sarong'), home = (who, spot) => who.visible && Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05 && Math.abs(who.position.y) < .02;
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`); assert.ok(horse.position.distanceTo(other.position) > 3, 'the horses keep apart'); }, to = time => { const end = scene.watch.playing ? Math.min(69.98, BROMO_TIME(Math.min(time, Q.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(3); assert.ok(!sun.visible && !wrap.visible, 'dark and no sarong yet'); to(Q.ride.walk[0] - .05); assert.ok(home(nara, M.nara) && home(bimo, M.bimo) && wrap.visible);
    to(Q.ride.lap[0] + 2); assert.ok(nara.position.y > .4 && Math.hypot(nara.position.x - horse.position.x, nara.position.z - horse.position.z) < .02, 'she rides'); assert.ok(bimo.position.y > .6 && Math.hypot(horse.position.x - M.horseA.x, horse.position.z - M.horseA.z) > 2);
    to(Q.settle + .8); assert.ok(sun.visible && home(nara, M.nara) && home(bimo, M.bimo) && home(horse, M.horseA) && home(other, M.horseB));
    scene.reset();
  }
  t = 0; run(Q.settle + 1);
  for (const [id, { plan, end }] of Object.entries(BROMO_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(id === 'ride' ? 3.6 : 1.9); if (id === 'ride') assert.ok(nara.position.y > .4); if (id === 'sunrise') assert.ok(!sun.visible); run(end); assert.ok(home(nara, M.nara) && home(bimo, M.bimo) && sun.visible); }
  assert.equal(target('nara').cinematic(), BROMO_STORIES.shapes.plan, 'and round again');
  target('bimo').onTap({}); run(BIMO_SHIVER.end + .5); assert.ok(home(bimo, M.bimo));
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`kalimantan: the cameras clear the door, the boat and the trees (scale ${scale})`, () => {
  for (const plan of [KALIMANTAN_INTRO, ...Object.values(KALIMANTAN_STORIES).map(story => story.plan)]) assertCameraClear(plan, kalimantanGround, 18, scale, KALIMANTAN_POSE);
});

test('kalimantan: aboard and up the river, the baby peeks out, a leaf against the rain; Nara’s taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 4), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), boat = find('Klotok boat'), mum = find('Orangutan mother'), baby = find('Baby orangutan'), leaf = find('Orangutan mother leaf'), home = (who, spot) => who.visible && Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`); }, to = time => { const end = scene.watch.playing ? Math.min(69.98, KALIMANTAN_TIME(Math.min(time, U.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(4.3); assert.ok(boat.position.x < K.boat.x - 3 && !baby.visible && !leaf.visible && Math.abs(nara.position.y - .45) < .01);
    to(U.sail[1] + .2); assert.ok(home(boat, K.boat) && home(nara, K.nara) && home(bimo, K.bimo) && baby.visible);
    to(10.8); assert.ok(leaf.visible && leaf.scale.x > .9, 'the leaf is up');
    to(U.settle + .8); assert.ok(home(nara, K.nara) && home(bimo, K.bimo) && !leaf.visible);
    scene.reset();
  }
  t = 0; run(U.settle + 1); const perch = mum.position.clone();
  for (const [id, { plan, end }] of Object.entries(KALIMANTAN_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(3.4); if (id === 'swing') assert.ok(mum.position.distanceTo(perch) > 1.5); if (id === 'rain') assert.ok(leaf.visible); if (id === 'birds') assert.ok(find('Hornbill 1').visible); run(end); assert.ok(mum.position.distanceTo(perch) < .05 && !leaf.visible); }
  assert.equal(target('nara').cinematic(), KALIMANTAN_STORIES.swing.plan, 'and round again');
  target('bimo').onTap({}); run(BIMO_CALL.end + .5); assert.ok(home(bimo, K.bimo));
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`bali: the cameras clear the door, the singers and the shrines (scale ${scale})`, () => {
  for (const plan of [BALI_INTRO, ...Object.values(BALI_STORIES).map(story => story.plan)]) assertCameraClear(plan, baliGround, 18, scale, BALI_POSE);
});

test('bali: the sun sets, the circle raises its hands and Hanuman leaps in; Nara’s taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 5), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), hero = find('Hanuman'), sun = find('Sun'), hands = find('Singer hands'), m = new THREE.Matrix4(), home = (who, spot) => who.visible && Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  const height = () => { hands.getMatrixAt(0, m); return m.elements[13]; };
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`); }, to = time => { const end = scene.watch.playing ? Math.min(69.98, BALI_TIME(Math.min(time, W.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(3); assert.ok(!hero.visible && sun.position.y > 10); const rest = height();
    to(7.6); assert.ok(height() > rest + .6, 'hands up'); to(10.3); assert.ok(hero.visible && hero.position.y > 1.5, 'in mid air');
    to(W.settle + .8); assert.ok(sun.position.y < 3 && home(hero, V.hero) && Math.abs(hero.position.y) < .01 && home(nara, V.nara) && home(bimo, V.bimo) && Math.abs(height() - rest) < .1);
    scene.reset();
  }
  t = 0; run(W.settle + 1);
  for (const [id, { plan, end }] of Object.entries(BALI_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(id === 'flip' ? 1.75 : 3); if (id === 'flip') assert.ok(hero.position.y > 1.5); if (id === 'night') assert.ok(sun.position.y < -4); run(end); assert.ok(home(hero, V.hero) && sun.position.y > 0); }
  assert.equal(target('nara').cinematic(), BALI_STORIES.wave.plan, 'and round again');
  target('bimo').onTap({}); run(BIMO_CAK.end + .5); assert.ok(home(bimo, V.bimo));
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

// Scene 7 is seen from a person's eyes: upright phones do not step its camera back (maxDistanceScale 1).
for (const scale of [1]) test(`sulawesi: the cameras clear the door, the ship and the shore (scale ${scale})`, () => {
  for (const plan of [SULAWESI_INTRO, ...Object.values(SULAWESI_STORIES).map(story => story.plan)]) assertCameraClear(plan, sulawesiGround, 30, scale, SULAWESI_POSE);
});

test('sulawesi: the ship is finished, hauled into the sea and opens seven sails; Nara’s taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), ship = find('Pinisi'), names = ['Jib 1', 'Jib 2', 'Jib 3', 'Main sail', 'Main topsail', 'Mizzen sail', 'Mizzen topsail'];
  const open = () => names.filter(name => find(name).visible && find(name).scale.x > .95).length, near = (who, spot) => Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`); }, to = time => { const end = scene.watch.playing ? Math.min(69.98, SULAWESI_TIME(Math.min(time, Y.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(3); assert.ok(near(ship, X.ship) && open() === 0); to(Y.launch[1] + .2); assert.ok(near(ship, X.afloat));
    to(Y.settle + .8); assert.ok(open() === 7 && near(nara, X.nara) && near(bimo, X.bimo));
    scene.reset();
  }
  t = 0; run(Y.settle + 1);
  for (const [id, { plan, end }] of Object.entries(SULAWESI_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(3); if (id === 'sails') assert.ok(open() > 0 && open() < 7); if (id === 'sea') assert.ok(ship.position.x > X.afloat.x + 1); run(end); assert.ok(near(ship, X.afloat) && open() === 7); }
  assert.equal(target('nara').cinematic(), SULAWESI_STORIES.sails.plan, 'and round again');
  target('bimo').onTap({}); run(BIMO_HEAVE.end + .5); assert.ok(near(bimo, X.bimo));
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

// Scene 8 is seen from a person's eyes too.
for (const scale of [1]) test(`komodo: the cameras clear the door, the dragon and the trees (scale ${scale})`, () => {
  for (const plan of [KOMODO_INTRO, ...Object.values(KOMODO_STORIES).map(story => story.plan)]) assertCameraClear(plan, komodoGround, 18, scale, KOMODO_POSE);
});

test('komodo: the dragon walks in and goes to rest, far from the children; Nara’s taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), dragon = find('Komodo dragon'), baby = find('Baby komodo 1'), deer = find('Deer 1'), near = (who, spot) => Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  let t = 0; const frame = () => {
    if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (!nara.visible || !bimo.visible) return;
    assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`);
    for (const who of [nara, bimo]) assert.ok(Math.hypot(who.position.x - dragon.position.x, who.position.z - dragon.position.z) > 3, `too close at ${t.toFixed(2)} s`);
  }, to = time => { const end = scene.watch.playing ? Math.min(69.98, KOMODO_TIME(Math.min(time, KS.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(3); assert.ok(near(dragon, Z.hills)); to(KS.come[1] + .2); assert.ok(near(dragon, Z.near));
    to(KS.settle + .8); assert.ok(Math.hypot(dragon.position.x - Z.rest.x, dragon.position.z - Z.rest.z) < .5 && near(nara, Z.nara) && near(bimo, Z.bimo));
    scene.reset(); t = 0; const was = dragon.position.clone(), small = baby.position.clone(); run(3); assert.ok(dragon.position.distanceTo(was) > .5 && baby.position.distanceTo(small) > .5, 'the dragons walk on');
    scene.reset();
  }
  t = 0; run(KS.settle + 1);
  for (const [id, { plan, end }] of Object.entries(KOMODO_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(3.4); if (id === 'spy') assert.ok(find('Binoculars').visible); if (id === 'climb') assert.ok(baby.position.y > 1.8); if (id === 'deer') assert.ok(deer.position.x > 1); run(end); assert.ok(!find('Binoculars').visible && baby.position.y < .2 && Math.hypot(dragon.position.x - Z.rest.x, dragon.position.z - Z.rest.z) < 3.3); }
  assert.equal(target('nara').cinematic(), KOMODO_STORIES.spy.plan, 'and round again');
  target('bimo').onTap({}); run(BIMO_HUSH.end + .5); assert.ok(near(bimo, Z.bimo));
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`riau: the cameras clear the door, the boats and the banks (scale ${scale})`, () => {
  for (const plan of [RIAU_INTRO, ...Object.values(RIAU_STORIES).map(story => story.plan)]) assertCameraClear(plan, riauGround, 32, scale, RIAU_POSE);
});

test('riau: four long boats race with a child dancing at each bow; Nara’s taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 8), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Nara'), bimo = find('Bimo'), red = find('Red jalur'), yellow = find('Yellow jalur'), dancer = find('Red jalur dancer'), near = (who, spot) => Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible) assert.ok(Math.hypot(nara.position.x - bimo.position.x, nara.position.z - bimo.position.z) > .62, `they bump at ${t.toFixed(2)} s`); }, to = time => { const end = scene.watch.playing ? Math.min(69.98, RIAU_TIME(Math.min(time, RS.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  assert.ok(dancer.position.x > 9, 'the dancer stands at the bow');
  const bank = () => { const m = new THREE.Matrix4(); find('Far trunks').getMatrixAt(0, m); return m.elements[12]; };
  for (let play = 0; play < 2; play++) {
    const from = bank();
    scene.watch.start(); t = 0; to(.5); assert.ok(bank() !== from, 'the banks slide past');
    to(RS.settle + .8); assert.ok(near(red, RL.red) && near(yellow, RL.yellow) && near(nara, RL.nara) && near(bimo, RL.bimo));
    scene.reset();
  }
  t = 0; run(RS.settle + 1);
  for (const [id, { plan, end }] of Object.entries(RIAU_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(3); if (id === 'win') assert.ok(yellow.position.x > RL.yellow.x + 3); run(end); assert.ok(near(red, RL.red) && near(yellow, RL.yellow) && near(nara, RL.nara)); }
  assert.equal(target('nara').cinematic(), RIAU_STORIES.dance.plan, 'and round again');
  target('bimo').onTap({}); run(BIMO_JOGET.end + .5); assert.ok(near(bimo, RL.bimo));
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`papua: the cameras clear the door, the beach and the sea bed (scale ${scale})`, () => {
  for (const plan of [PAPUA_INTRO, ...Object.values(PAPUA_STORIES).map(story => story.plan)]) assertCameraClear(plan, papuaGround, 18, scale, PAPUA_POSE);
});

test('papua: all under the sea, the children snorkel in the middle, carvings light and the door opens home', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), find = name => scene.scene.getObjectByName(name), target = id => scene.tapTargets.find(entry => entry.id === id);
  const nara = find('Swimming nara'), bimo = find('Swimming bimo'), view = find('Home view');
  const middle = () => [[nara, PL.nara], [bimo, PL.bimo]].every(([who, spot]) => who.visible && Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .8);
  const lit = () => { let n = 0; find('Magic door').traverse(node => { if (node.name === 'Carving light' && node.visible) n++; }); return n; };
  let t = 0; const frame = () => { if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60; if (nara.visible && bimo.visible && t > 5) assert.ok(nara.position.distanceTo(bimo.position) > 1, `they bump at ${t.toFixed(2)} s`); assert.ok(nara.position.y < LAGOON.surface - 3, 'under the sea'); }, to = time => { const end = scene.watch.playing ? Math.min(69.98, PAPUA_TIME(Math.min(time, PS.settle))) : time; while (t < end - 1e-6) frame(); }, run = seconds => to(t + seconds);
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; to(1); assert.ok(lit() === 0 && !nara.visible);
    to(PS.bimo[1] + .2); assert.ok(middle());
    to(PS.lights + 1); assert.ok(lit() > 2 && lit() < 8); to(PS.home[0] + 1); assert.ok(lit() === 10 && view.visible);
    to(PS.settle + .8); assert.ok(middle() && !view.visible && lit() === 10);
    scene.reset();
  }
  t = 0; run(PS.settle + 1);
  for (const [id, { plan, end }] of Object.entries(PAPUA_STORIES)) { assert.equal(target('nara').cinematic(), plan); target('nara').onTap({}); run(3); if (id === 'manta') assert.ok(!middle()); if (id === 'lights') assert.ok(lit() < 10); run(end); assert.ok(middle() && lit() === 10); }
  assert.equal(target('nara').cinematic(), PAPUA_STORIES.manta.plan, 'and round again');
  target('bimo').onTap({}); run(BIMO_TURTLE.end + .5); assert.ok(middle());
  // The shore climbs without a step, and no camera of the story comes out of the water.
  for (let x = -40; x < 0; x += .5) assert.ok(Math.abs(bedHeight(x + .5, 0) - bedHeight(x, 0)) < .4);
  for (const plan of [PAPUA_INTRO, ...Object.values(PAPUA_STORIES).map(story => story.plan)]) for (const key of plan.keys) assert.ok(key.look[1] + key.height < LAGOON.surface - 2);
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

test('every scene: tapping the gate brings four visitors out in turn, each gone again afterwards', () => {
  story.load().sceneFactories.forEach((factory, index) => {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    for (let i = 0; i < 40 * 30; i++) scene.update(1 / 30);
    const target = scene.tapTargets.find(entry => entry.id.startsWith('door'));
    const views = ['dinosaur', 'lost man', 'penguin', 'giraffe'].map(kind => target.object.getObjectByName(`Peek ${kind}`));
    assert.ok(views.every(view => view && !view.visible), `scene ${index + 1}`);
    const seen = views.map(view => {
      target.onTap({});
      let shown = false;
      for (let i = 0; i < 6 * 30; i++) {
        scene.update(1 / 30);
        assert.ok(views.filter(other => other.visible).length <= 1);
        shown ||= view.visible;
      }
      return shown && !view.visible;
    });
    assert.deepEqual(seen, [true, true, true, true], `scene ${index + 1}`);
    loader.unload();
  });
});

test('Nusantara West Java and Aceh Watch integration', () => {
  for (const index of [0, 1]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch;
    const hero = scene.tapTargets.find(target => target.id === 'nara');
    assert.equal(scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    scene.update(0); film.update(1); scene.update(1);
    scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    loader.unload();
  }
});

test('Nusantara Bengkulu and Bromo Watch integration', () => {
  for (const index of [2, 3]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch;
    const hero = scene.tapTargets.find(target => target.id === 'nara');
    assert.equal(scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    scene.update(0); film.update(1); scene.update(1);
    scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    loader.unload();
  }
});

test('Nusantara Kalimantan and Bali Watch integration', () => {
  for (const index of [4, 5]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch;
    const hero = scene.tapTargets.find(target => target.id === 'nara');
    assert.equal(scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.equal(idText.scenes[story.scenes[index].id].narration.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    scene.update(0); film.update(1); scene.update(1);
    scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    loader.unload();
  }
});

test('Nusantara Sulawesi and Komodo Watch integration', () => {
  for (const index of [6, 7]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch;
    const hero = scene.tapTargets.find(target => target.id === 'nara');
    assert.equal(scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.equal(idText.scenes[story.scenes[index].id].narration.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    scene.update(0); film.update(1); scene.update(1);
    scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    loader.unload();
  }
});

test('Nusantara Riau and Papua Watch integration', () => {
  for (const index of [8, 9]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index), film = scene.watch;
    const hero = scene.tapTargets.find(target => target.id === 'nara');
    assert.equal(scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.equal(idText.scenes[story.scenes[index].id].narration.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    scene.update(0); film.update(1); scene.update(1);
    scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    loader.unload();
  }
});

test('Nusantara Watch captions resolve in English and Indonesian', () => {
  const previous = getLanguage();
  try {
    for (const entry of story.scenes.slice(0, 10)) {
      const scene = { id: entry.id, config: entry };
      setLanguage('en');
      assert.equal(entry.narration.length, 7, entry.id);
      assert.deepEqual(sceneText(story, scene).narration, entry.narration, entry.id);
      setLanguage('id');
      assert.equal(idText.scenes[entry.id].narration.length, 7, entry.id);
      assert.deepEqual(sceneText(story, scene).narration, idText.scenes[entry.id].narration, entry.id);
      assert.notDeepEqual(sceneText(story, scene).narration, entry.narration, entry.id);
    }
  } finally { setLanguage(previous); }
});
