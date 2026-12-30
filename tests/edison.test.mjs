import { MOVIES_TIME } from '../stories/edison/movies-watch.js';
import { JUBILEE_TIME } from '../stories/edison/jubilee-watch.js';
import { BULB_TIME } from '../stories/edison/bulb-watch.js';
import { CITY_TIME } from '../stories/edison/city-watch.js';
import { MENLO_TIME } from '../stories/edison/menlo-watch.js';
import { PHONOGRAPH_TIME } from '../stories/edison/phonograph-watch.js';
import { TRAIN_TIME } from '../stories/edison/train-watch.js';
import { RESCUE_TIME } from '../stories/edison/rescue-watch.js';
import { EGGS_TIME } from '../stories/edison/eggs-watch.js';
import { CELLAR_TIME } from '../stories/edison/cellar-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/edison/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { EGGS_INTRO, EGGS_LAYOUT as L, EGGS_POSE, EGGS_STEPS as S, PEEK, PEEK_CINEMATIC, eggsGround } from '../stories/edison/eggs-scene.js';
import { BREW, BREW_CINEMATIC, CELLAR_INTRO, CELLAR_LAYOUT as CL, CELLAR_POSE, CELLAR_STEPS as CS, cellarSceneGround } from '../stories/edison/cellar-scene.js';
import { PRINT, PRINT_CINEMATIC, TRAIN_INTRO, TRAIN_LAYOUT as TL, TRAIN_POSE, TRAIN_STEPS as TS, trainGround } from '../stories/edison/train-scene.js';
import { MESSAGE, MESSAGE_CINEMATIC, RESCUE_INTRO, RESCUE_LAYOUT as RL, RESCUE_POSE, RESCUE_STEPS as RS, rescueGround } from '../stories/edison/rescue-scene.js';
import { CAR_LENGTH, STATION } from '../stories/edison/station.js';
import { IDEA, IDEA_CINEMATIC, MENLO_INTRO, MENLO_LAYOUT as ML, MENLO_POSE, MENLO_STEPS as MS, menloGround } from '../stories/edison/menlo-scene.js';
import { AGAIN as OLD_AGAIN, AGAIN_CINEMATIC as OLD_AGAIN_CINEMATIC, JUBILEE_INTRO, JUBILEE_POSE, JUBILEE_STEPS, jubileeGround } from '../stories/edison/jubilee-scene.js';
import { AGAIN as FILM_AGAIN, AGAIN_CINEMATIC as FILM_AGAIN_CINEMATIC, MOVIES_INTRO, MOVIES_POSE, MOVIES_STEPS as FILM_STEPS, moviesGround } from '../stories/edison/movies-scene.js';
import { AGAIN as CITY_AGAIN, AGAIN_CINEMATIC as CITY_AGAIN_CINEMATIC, CITY_INTRO, CITY_POSE, CITY_STEPS as STREET_STEPS, cityGround } from '../stories/edison/city-scene.js';
import { AGAIN as BULB_AGAIN, AGAIN_CINEMATIC as BULB_AGAIN_CINEMATIC, BULB_INTRO, BULB_POSE, BULB_STEPS as BS, bulbGround } from '../stories/edison/bulb-scene.js';
import { AGAIN, AGAIN_CINEMATIC, PHONOGRAPH_INTRO, PHONOGRAPH_LAYOUT as PL, PHONOGRAPH_POSE, PHONOGRAPH_STEPS as PS, phonographGround } from '../stories/edison/phonograph-scene.js';
import { MUSIC } from '../stories/edison/music.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo, measureScene } from './helpers/story-checks.mjs';

// "Thomas Edison and the Bright Idea" (stories/edison/SCENES.md). Al is a child among
// grown-ups, so no main character is named for the size check.
checkScaleAndTempo(story, { retap: true, scenery: /^(glim|goslings|cow|hay|rooster|hen|brown-hen|cat|boat|bottles|window|books|jars|press|basket|papers|bell|dog|boxcar|telegraph|station-bell|signal|crates|dash|plans|lathe|lamp|clock|stove|supper|phonograph|lamb|bulb|samples|pump|windows|wires|switch|jumbo|cart|studio|kinetograph|peepbox|memories|lamps)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 3 }));
test('a true life, in its own category', () => assert.equal(storyMetadata.edison.category, 'people'));

for (const scale of [1, PORTRAIT_SCALE]) test(`eggs: the cameras clear the walls, the family and the animals (scale ${scale})`, () => {
  for (const plan of [EGGS_INTRO, PEEK_CINEMATIC]) assertCameraClear(plan, eggsGround, 14, scale, EGGS_POSE);
});

test('eggs: Al walks to his nest and sits, the goslings hatch; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0), find = name => scene.scene.getObjectByName(name);
  const al = find('Al'), body = find('Al body'), goslings = find('Goslings'), target = scene.tapTargets.find(entry => entry.id === 'al');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const seated = () => Math.hypot(al.position.x - L.al.x, al.position.z - L.al.z) < .05 && body.position.y < -.3;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = EGGS_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(1); assert.ok(body.position.y > -.05 && !goslings.visible);
    to(S.sit[1] + .2); assert.ok(seated(), 'he sits on his eggs');
    to(S.hatch + 2); assert.ok(goslings.visible);
    to(S.settle + .5); assert.ok(seated());
    scene.reset();
  }
  run(S.settle + 1);
  assert.equal(target.cinematic(), PEEK_CINEMATIC); target.onTap({}); run(1.8); assert.ok(body.position.y > -.1, 'he stands to peek');
  run(PEEK.end); assert.ok(seated());
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`cellar: the cameras clear the walls, the family and the furniture (scale ${scale})`, () => {
  for (const plan of [CELLAR_INTRO, BREW_CINEMATIC]) assertCameraClear(plan, cellarSceneGround, 14, scale, CELLAR_POSE);
});

test('cellar: Al listens, goes to his bottles and they bubble; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 1), find = name => scene.scene.getObjectByName(name);
  const al = find('Al'), body = find('Al body'), book = find('Story book'), target = scene.tapTargets.find(entry => entry.id === 'student');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const at = spot => Math.hypot(al.position.x - spot.x, al.position.z - spot.z) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = CELLAR_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(2); assert.ok(at(CL.seat) && body.position.y < -.3 && book.visible, 'he sits and listens');
    to(CS.walk[1] + .3); assert.ok(at(CL.al) && body.position.y > -.05);
    to(CS.settle + .5); assert.ok(at(CL.al) && book.visible);
    scene.reset();
  }
  run(CS.settle + 1);
  assert.equal(target.cinematic(), BREW_CINEMATIC); target.onTap({}); run(BREW.end + .3); assert.ok(at(CL.al));
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`train: the cameras clear the car walls, the people and the press (scale ${scale})`, () => {
  for (const plan of [TRAIN_INTRO, PRINT_CINEMATIC]) assertCameraClear(plan, trainGround, 14, scale, TRAIN_POSE);
});

test('train: Al prints a paper, sells it and comes back with the next; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 2), find = name => scene.scene.getObjectByName(name);
  const al = find('Al'), held = find('Al newspaper'), sold = find('Sold newspaper'), target = scene.tapTargets.find(entry => entry.id === 'newsboy');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const at = spot => Math.hypot(al.position.x - spot.x, al.position.z - spot.z) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = TRAIN_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(2); assert.ok(at(TL.start) && !held.visible && !sold.visible, 'he is printing');
    to(TS.walk[1] + .3); assert.ok(at(TL.buyer) && held.visible);
    to(TS.give + .3); assert.ok(sold.visible && !held.visible);
    to(TS.settle + .5); assert.ok(at(TL.al) && held.visible && sold.visible);
    scene.reset();
  }
  run(TS.settle + 1);
  assert.equal(target.cinematic(), PRINT_CINEMATIC); target.onTap({}); run(PRINT.end + .3); assert.ok(at(TL.al) && held.visible);
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`rescue: the cameras clear the station, the car and the people (scale ${scale})`, () => {
  for (const plan of [RESCUE_INTRO, MESSAGE_CINEMATIC]) assertCameraClear(plan, rescueGround, 18, scale, RESCUE_POSE);
});

test('rescue: Al carries Jimmie out of the way long before the car; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 3), find = name => scene.scene.getObjectByName(name);
  const al = find('Al'), jimmie = find('Jimmie'), car = find('Freight car'), target = scene.tapTargets.find(entry => entry.id === 'rescuer');
  let t = 0;
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) {
    if (scene.watch.playing) scene.watch.update(1 / 60); scene.update(1 / 60); t += 1 / 60;
    for (const who of [al, jimmie]) if (Math.abs(car.position.x - who.position.x) < CAR_LENGTH / 2 + .5) assert.ok(Math.abs(who.position.z - STATION.track) > 1.2, `${who.name} is too near the car at ${t.toFixed(2)} s`);
  } };
  const at = (who, spot) => Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); t = 0; const to = time => run(RESCUE_TIME(time) - t);
    to(1); assert.ok(at(jimmie, RL.track) && car.position.x < -10);
    to(RS.carry[0] + .8); assert.ok(jimmie.position.y > .5, 'Al has him in his arms');
    to(RS.settle + .5); assert.ok(at(al, RL.al) && at(jimmie, RL.jimmie) && jimmie.position.y === 0 && Math.abs(car.position.x - RL.car[1]) < .01);
    scene.reset();
  }
  t = 0; run(RS.settle + 1);
  assert.equal(target.cinematic(), MESSAGE_CINEMATIC); target.onTap({}); run(MESSAGE.end + .3); assert.ok(at(al, RL.al));
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`menlo: the cameras clear the walls, the team and the benches (scale ${scale})`, () => {
  for (const plan of [MENLO_INTRO, IDEA_CINEMATIC]) assertCameraClear(plan, menloGround, 14, scale, MENLO_POSE);
});

test('menlo: Thomas walks in, his family brings supper; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 4), find = name => scene.scene.getObjectByName(name);
  const thomas = find('Thomas'), mary = find('Mary'), dot = find('Dot'), drawing = find('Idea drawing'), target = scene.tapTargets.find(entry => entry.id === 'inventor');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const at = (who, spot) => Math.hypot(who.position.x - spot.x, who.position.z - spot.z) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = MENLO_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(.5); assert.ok(at(thomas, ML.start) && at(mary, ML.maryStart) && !drawing.visible);
    to(MS.idea[0] + 1.2); assert.ok(at(thomas, ML.thomas) && drawing.visible);
    to(MS.settle + .5); assert.ok(at(thomas, ML.thomas) && at(mary, ML.mary) && at(dot, ML.dot) && !drawing.visible);
    scene.reset();
  }
  run(MS.settle + 1);
  assert.equal(target.cinematic(), IDEA_CINEMATIC); target.onTap({}); run(1.8); assert.ok(drawing.visible);
  run(IDEA.end); assert.ok(at(thomas, ML.thomas) && !drawing.visible);
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`phonograph: the cameras clear the walls, the team and the table (scale ${scale})`, () => {
  for (const plan of [PHONOGRAPH_INTRO, AGAIN_CINEMATIC]) assertCameraClear(plan, phonographGround, 14, scale, PHONOGRAPH_POSE);
});

test('phonograph: he speaks, the machine gives it back and the lamb skips in; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 5), find = name => scene.scene.getObjectByName(name);
  const crank = find('Phonograph crank'), lamb = find('Little lamb'), target = scene.tapTargets.find(entry => entry.id === 'inventor');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const at = spot => Math.hypot(lamb.position.x - spot.x, lamb.position.z - spot.z) < .05;
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = PHONOGRAPH_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(1); assert.ok(at(PL.lambStart) && Math.abs(crank.rotation.x) < .01);
    to(PS.record[1]); assert.ok(crank.rotation.x > 5, 'the handle has turned');
    to(PS.settle + .5); assert.ok(at(PL.lamb));
    scene.reset();
  }
  run(PS.settle + 1);
  const before = crank.rotation.x;
  assert.equal(target.cinematic(), AGAIN_CINEMATIC); target.onTap({}); run(AGAIN.end + .3); assert.ok(crank.rotation.x > before + 5);
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`bulb: the cameras clear the walls, the team and the benches (scale ${scale})`, () => {
  for (const plan of [BULB_INTRO, BULB_AGAIN_CINEMATIC]) assertCameraClear(plan, bulbGround, 14, scale, BULB_POSE);
});

test('bulb: two threads burn out, the third keeps glowing; then taps take turns', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 6), find = name => scene.scene.getObjectByName(name);
  const hot = find('Glowing thread'), target = scene.tapTargets.find(entry => entry.id === 'inventor');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = BULB_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(1); assert.ok(!hot.visible);
    to(2.4); assert.ok(hot.visible, 'the first one glows');
    to(3.8); assert.ok(!hot.visible, 'and burns out');
    to(5.2); assert.ok(hot.visible);
    to(7); assert.ok(!hot.visible);
    to(BS.settle + 1); assert.ok(hot.visible, 'the third one stays lit');
    scene.reset();
  }
  run(BS.settle + 1);
  assert.equal(target.cinematic(), BULB_AGAIN_CINEMATIC); target.onTap({});
  run(1); assert.ok(!hot.visible, 'switched off'); run(BULB_AGAIN.end); assert.ok(hot.visible, 'lit again');
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`city: the cameras clear the houses, the dynamo and the people (scale ${scale})`, () => {
  for (const plan of [CITY_INTRO, CITY_AGAIN_CINEMATIC]) assertCameraClear(plan, cityGround, 20, scale, CITY_POSE);
});

test('city: the switch is pulled and the windows light up; then taps switch it again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 7), find = name => scene.scene.getObjectByName(name);
  const lit = () => { const mesh = find('Lit windows'), m = mesh.instanceMatrix.array; let n = 0; for (let i = 0; i < mesh.count; i++) if (Math.hypot(m[i * 16], m[i * 16 + 1], m[i * 16 + 2]) > .3) n++; return n; };
  const handle = find('Switch handle'), target = scene.tapTargets.find(entry => entry.id === 'inventor'), all = find('Lit windows').count;
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = CITY_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(3); assert.equal(lit(), 0); assert.ok(handle.rotation.x > 1);
    to(8); assert.ok(lit() > 3 && lit() < all, 'one after another');
    to(STREET_STEPS.settle + .5); assert.equal(lit(), all); assert.ok(Math.abs(handle.rotation.x) < .05);
    scene.reset();
  }
  run(STREET_STEPS.settle + 1);
  assert.equal(target.cinematic(), CITY_AGAIN_CINEMATIC); target.onTap({});
  run(1.4); assert.equal(lit(), 0, 'switched off'); run(CITY_AGAIN.end); assert.equal(lit(), all);
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`movies: the cameras clear the studio, the box and the people (scale ${scale})`, () => {
  for (const plan of [MOVIES_INTRO, FILM_AGAIN_CINEMATIC]) assertCameraClear(plan, moviesGround, 14, scale, MOVIES_POSE);
});

test('movies: the roof opens, the camera rolls and the peep box shows the sneeze; then taps play it again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 8), find = name => scene.scene.getObjectByName(name);
  const lid = find('Studio roof'), reel = find('Film reel'), picture = find('Moving picture'), target = scene.tapTargets.find(entry => entry.id === 'inventor');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = MOVIES_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(.3); assert.ok(Math.abs(lid.rotation.x) < .05 && !picture.visible);
    to(5); assert.ok(lid.rotation.x < -.9 && reel.rotation.x > 3);
    to(9); assert.ok(picture.visible);
    to(FILM_STEPS.settle + .5); assert.ok(!picture.visible);
    scene.reset();
  }
  run(FILM_STEPS.settle + 1);
  assert.equal(target.cinematic(), FILM_AGAIN_CINEMATIC); target.onTap({});
  run(3.4); assert.ok(picture.visible); run(FILM_AGAIN.end); assert.ok(!picture.visible);
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`jubilee: the cameras clear the walls, the men and the bench (scale ${scale})`, () => {
  for (const plan of [JUBILEE_INTRO, OLD_AGAIN_CINEMATIC]) assertCameraClear(plan, jubileeGround, 14, scale, JUBILEE_POSE);
});

test('jubilee: the lamp is lit, the memories float out and all the lamps shine; then taps light it again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9), find = name => scene.scene.getObjectByName(name);
  const hot = find('Glowing thread'), boy = find('Memory boy'), nest = find('Memory nest'), target = scene.tapTargets.find(entry => entry.id === 'elder');
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  for (let play = 0; play < 2; play++) {
    scene.watch.start(); let t = 0; const to = time => { const end = JUBILEE_TIME(time); for (let i = 0; i < Math.round((end - t) * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } t = end; };
    to(.5); assert.ok(!hot.visible && !boy.visible);
    to(2.5); assert.ok(boy.visible && !nest.visible, 'one after another');
    to(7); assert.ok(hot.visible && nest.visible);
    to(JUBILEE_STEPS.settle + .5); assert.ok(hot.visible && boy.visible);
    scene.reset();
  }
  run(JUBILEE_STEPS.settle + 1);
  assert.equal(target.cinematic(), OLD_AGAIN_CINEMATIC); target.onTap({});
  run(1); assert.ok(!hot.visible); run(OLD_AGAIN.end); assert.ok(hot.visible);
  assert.equal(target.cinematic(), null, 'the next tap only reacts');
  const { meshes, triangles } = measureScene(scene.scene); assert.ok(meshes < 700 && triangles < 500000, `${meshes} meshes, ${triangles} triangles`);
  loader.unload();
});

 test('Edison eggs and cellar Watch integration', () => {
  for (const [index, id] of [[0, 'al'], [1, 'student']]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    const hero = scene.tapTargets.find(entry => entry.id === id);
    assert.equal(scene.intro, undefined); assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    scene.watch.start(); assert.equal(hero.cinematic(), null);
    scene.reset(); assert.ok(hero.cinematic());
    loader.unload();
  }
});

 test('Edison train and rescue Watch integration', () => {
  for (const [index, id] of [[2, 'newsboy'], [3, 'rescuer']]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    const hero = scene.tapTargets.find(entry => entry.id === id);
    assert.equal(scene.intro, undefined); assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    scene.watch.start(); assert.equal(hero.cinematic(), null);
    scene.reset(); assert.ok(hero.cinematic());
    loader.unload();
  }
});

 test('Edison Menlo and phonograph Watch integration', () => {
  for (const index of [4, 5]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    const hero = scene.tapTargets.find(entry => entry.id === 'inventor');
    assert.equal(scene.intro, undefined); assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    scene.watch.start(); assert.equal(hero.cinematic(), null);
    scene.reset(); assert.ok(hero.cinematic());
    loader.unload();
  }
});

 test('Edison bulb and city Watch integration', () => {
  for (const index of [6, 7]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    const hero = scene.tapTargets.find(entry => entry.id === 'inventor');
    assert.equal(scene.intro, undefined); assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    scene.watch.start(); assert.equal(hero.cinematic(), null);
    scene.reset(); assert.ok(hero.cinematic());
    loader.unload();
  }
});

 test('Edison movies and jubilee Watch integration', () => {
  for (const [index, id] of [[8, 'inventor'], [9, 'elder']]) {
    const { loader, scene } = buildScene(story.load().sceneFactories, index);
    const hero = scene.tapTargets.find(entry => entry.id === id);
    assert.equal(scene.intro, undefined); assert.equal(scene.watch.duration, 70);
    assert.equal(scene.watch.shots.length, 7); assert.ok(hero.cinematic());
    scene.watch.start(); assert.equal(hero.cinematic(), null);
    scene.reset(); assert.ok(hero.cinematic());
    loader.unload();
  }
});
