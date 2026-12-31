import { TIDY_TIME } from '../stories/good-habits/tidy-watch.js';
import { NIGHT_TIME } from '../stories/good-habits/goodnight-watch.js';
import { WASH_TIME } from '../stories/good-habits/wash-watch.js';
import { SHARE_TIME } from '../stories/good-habits/share-watch.js';
import { TURN_TIME } from '../stories/good-habits/turn-watch.js';
import { RIVER_TIME } from '../stories/good-habits/river-watch.js';
import { BRUSH_TIME } from '../stories/good-habits/brush-watch.js';
import { MAGIC_TIME } from '../stories/good-habits/magic-watch.js';
import { MORNING_TIME } from '../stories/good-habits/morning-watch.js';
import { BREAKFAST_TIME } from '../stories/good-habits/breakfast-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/good-habits/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { ROOM } from '../stories/good-habits/bedroom.js';
import { KITCHEN } from '../stories/good-habits/kitchen.js';
import { MUSIC } from '../stories/good-habits/music.js';
import { MORNING_INTRO, MORNING_LAYOUT as ML, MORNING_POSE, MORNING_STEPS as S, TRICKS, TRICK_CINEMATICS, morningGround } from '../stories/good-habits/morning-scene.js';
import { BREAKFAST_INTRO, BREAKFAST_LAYOUT as BL, BREAKFAST_POSE, BREAKFAST_STEPS as BS, TASTES, TASTE_CINEMATICS, breakfastGround } from '../stories/good-habits/breakfast-scene.js';
import { BRUSH_INTRO, BRUSH_LAYOUT as RL, BRUSH_POSE, BRUSH_STEPS as RS, TRICKS as BRUSH_TRICKS, TRICK_CINEMATICS as BRUSH_CINEMATICS, brushGround } from '../stories/good-habits/brush-scene.js';
import { BATHROOM } from '../stories/good-habits/bathroom.js';
import { MAGIC_INTRO, MAGIC_LAYOUT as GL, MAGIC_POSE, MAGIC_STEPS as GS, WORDS, WORD_CINEMATICS, magicGround } from '../stories/good-habits/magic-scene.js';
import { BAKERY } from '../stories/good-habits/bakery.js';
import { TURN_INTRO, TURN_LAYOUT as UL, TURN_POSE, TURN_STEPS as US, GAMES, GAME_CINEMATICS, turnGround } from '../stories/good-habits/turn-scene.js';
import { PLAYGROUND } from '../stories/good-habits/playground.js';
import { PLAYS, PLAY_CINEMATICS, RIVER_INTRO, RIVER_LAYOUT as VL, RIVER_POSE, RIVER_STEPS as VS, riverGround } from '../stories/good-habits/river-scene.js';
import { RIVER } from '../stories/good-habits/river.js';
import { WASH_GAMES, WASH_GAME_CINEMATICS, WASH_INTRO, WASH_LAYOUT as HL, WASH_POSE, WASH_STEPS as HS, washGround } from '../stories/good-habits/wash-scene.js';
import { GARDEN } from '../stories/good-habits/garden.js';
import { SHARE_GAMES, SHARE_GAME_CINEMATICS, SHARE_INTRO, SHARE_LAYOUT as PL, SHARE_POSE, SHARE_STEPS as PS, shareGround } from '../stories/good-habits/share-scene.js';
import { MEADOW } from '../stories/good-habits/picnic.js';
import { TIDY_GAMES, TIDY_GAME_CINEMATICS, TIDY_INTRO, TIDY_LAYOUT as YL, TIDY_POSE, TIDY_STEPS as YS, tidyGround } from '../stories/good-habits/tidy-scene.js';
import { PLAYROOM } from '../stories/good-habits/playroom.js';
import { HOMES } from '../stories/good-habits/toys.js';
import { NIGHT_GAMES, NIGHT_GAME_CINEMATICS, NIGHT_INTRO, NIGHT_POSE, NIGHT_STEPS as NS, nightGround } from '../stories/good-habits/goodnight-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Kirana and Momo: One Good Day" (stories/good-habits/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'momo', scenery: /^(sun|rooster|bed|clock|fish|cat|elephant|slippers|plant|horse|xylophone|books|cranes|rainbow|fridge|basket|pot|toaster|blender|tap|sparrow|lamp|pumpkins|teapot|stool|tub|shower|mirror|paste|soap|washer|hamper|towels|frog|scale|whale|oven|sign|bicycle|cakes|door|dog|crate|streetlamp|mailbox|flour|flowers|dough|weigh|slide|swing|seesaw|roundabout|rocker|castle|fountain|kite|owl|teddy|pinwheels|paperbin|bottlebin|leafbin|heron|boat|mill|reeds|otter|windsock|snail|bush|soapdish|scarecrow|can|sunflower|mole|hen|hive|barrow|cabbage|tomatoes|melon|picnicbasket|ants|squirrel|balloon|mushrooms|sheep|lunchbox|apples|parasol|jug|windmill|ladybird|rainwindow|cuckoo|mobile|tent|piano|easel|rocket|robot|jackbox|drum|globe|umbrella|moon|owl)$/ });
checkMergeSafety(story);
for (const { id, kind } of story.scenes) if (kind !== 'reading') checkColorMerge(story, id);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));

function open(index = 0) {
  const { loader, scene } = buildScene(story.load().sceneFactories, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

for (const scale of [1, PORTRAIT_SCALE]) test(`good-morning: the cameras stay inside the room (scale ${scale})`, () => {
  for (const plan of [MORNING_INTRO, ...Object.values(TRICK_CINEMATICS)]) assertCameraClear(plan, morningGround, ROOM.front + 5, scale, MORNING_POSE);
});

for (const [index, { id }] of story.scenes.filter(scene => scene.kind !== 'reading').entries()) test(`${id}: no part is invisible because it has no scale`, () => {
  const b = open(index); b.scene.scene.updateMatrixWorld(true);
  b.scene.scene.traverse(node => { if (node.isMesh) assert.ok(node.matrixWorld.elements.every(Number.isFinite), `${node.parent?.name} › ${node.name}`); });
  b.loader.unload();
});

test('good-morning: Momo tumbles out rolled up, the blanket is folded, his first flower opens; twice', () => {
  assert.equal(storyMetadata['good-habits'].category, 'learning');
  const b = open(), momo = b.find('Momo'), kirana = b.find('Kirana'), roll = b.find('Momo blanket'), quilt = b.find('Quilt'), flower = b.find('Momo flower 1');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, MORNING_TIME(Math.min(time, S.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(2.6); assert.ok(!momo.visible && b.find('Blanket lump').visible && quilt.visible, 'under the blanket');
    to(5.2); assert.ok(momo.visible && roll.visible && !quilt.visible && !b.find('Blanket lump').visible, 'rolled up');
    to(8.4); assert.ok(!roll.visible && quilt.visible && !flower.visible && Math.abs(b.find('Quilt right fold').rotation.z) < .01, 'free, and the blanket lies flat');
    to(S.folds[1] + .1); for (const name of ['left', 'middle', 'right']) assert.ok(Math.abs(Math.abs(b.find(`Quilt ${name} fold`).rotation.z) - Math.PI) < .01, `${name} is folded`);
    to(S.settle); assert.ok(flower.visible && !b.find('Momo flower 2').visible);
    assert.ok(Math.hypot(momo.position.x, momo.position.z) < .02 && Math.hypot(kirana.position.x - ML.kirana.x, kirana.position.z - ML.kirana.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

for (const [index, { id }] of story.scenes.filter(scene => scene.kind !== 'reading').entries()) test(`${id}: nobody leaps or walks through another in the opening`, () => {
  const b = open(index), momo = b.find('Momo'), kirana = b.find('Kirana'); let last = null, before = null;
  for (let i = 0; i < 60 * 15; i++) {
    b.scene.update(1 / 60);
    if (last && momo.visible) assert.ok(momo.position.distanceTo(last) < .32, `Momo at ${(i / 60).toFixed(2)}`);
    if (before) assert.ok(kirana.position.distanceTo(before) < .12, `Kirana at ${(i / 60).toFixed(2)}`);
    if (momo.visible) assert.ok(Math.hypot(momo.position.x - kirana.position.x, momo.position.z - kirana.position.z) > 1.3, `apart at ${(i / 60).toFixed(2)}`);
    last = momo.visible ? momo.position.clone() : null; before = kirana.position.clone();
  }
  b.loader.unload();
});

test('good-morning: the roll, the jumping pillow and the stretch take turns, and all is tidy again', () => {
  const b = open(), hero = b.target('momo'), momo = b.find('Momo'), body = b.find('Momo body'), quilt = b.find('Quilt'), home = [];
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(S.settle + 1); home.push(quilt.position.clone());
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({});
    let rolled = false, high = 0, tall = 0; for (let i = 0; i < TRICKS[name].end * 10 - 5; i++) { b.run(.1); rolled ||= b.find('Momo blanket').visible; high = Math.max(high, momo.position.y); tall = Math.max(tall, body.scale.y); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(rolled, name === 'roll'); assert.equal(high > 1.4, name === 'pillow'); assert.equal(tall > 1.5, name === 'stretch');
    b.run(1.2); assert.ok(momo.position.length() < .01 && quilt.visible && quilt.position.distanceTo(home[0]) < .01 && b.find('Pillow').visible && !b.find('Big pillow').visible && b.find('Momo flower 1').visible);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`breakfast: the cameras stay inside the kitchen, clear of the table (scale ${scale})`, () => {
  for (const plan of [BREAKFAST_INTRO, ...Object.values(TASTE_CINEMATICS)]) assertCameraClear(plan, breakfastGround, KITCHEN.front + 5, scale, BREAKFAST_POSE);
});

test('breakfast: Momo hides, the rainbow is laid, one bite colours his wool, his second flower opens; twice', () => {
  const b = open(1), momo = b.find('Momo'), kirana = b.find('Kirana'), wool = b.find('Momo fur').material.color, mint = wool.getHex(), rows = () => [1, 2, 3, 4, 5, 6].filter(n => b.find(`Rainbow row ${n}`).visible).length;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, BREAKFAST_TIME(Math.min(time, BS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1.5); assert.ok(b.find('Big broccoli').visible && rows() === 0); assert.ok(Math.hypot(momo.position.x - BL.hide[0], momo.position.z - BL.hide[1]) < .01, 'behind the basket');
    to(6.3); assert.ok(rows() > 1 && rows() < 6 && !b.find('Big broccoli').visible, 'row by row');
    to(BS.come[1] + .1); assert.ok(rows() === 6 && Math.hypot(momo.position.x, momo.position.z) < .02 && wool.getHex() === mint && b.find('Pot hat').position.y < .01);
    to(11.1); assert.notEqual(wool.getHex(), mint, 'his wool changes colour');
    to(BS.settle); assert.equal(wool.getHex(), mint); assert.ok(b.find('Momo flower 2').visible && !b.find('Momo flower 3').visible);
    assert.ok(Math.hypot(kirana.position.x - BL.kirana.x, kirana.position.z - BL.kirana.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('breakfast: carrot, broccoli and dragon fruit take turns, and his wool is mint again', () => {
  const b = open(1), hero = b.target('momo'), momo = b.find('Momo'), wool = b.find('Momo fur').material.color, mint = wool.getHex(), sprout = b.find('Momo sprout');
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(BS.settle + 1);
  for (const name of [...TASTES.order, TASTES.order[0]]) {
    assert.equal(hero.cinematic(), TASTE_CINEMATICS[name]); hero.onTap({});
    b.run(1.2); assert.ok(b.find({ carrot: 'Big carrot', broccoli: 'Big broccoli', dragonfruit: 'Big dragon fruit' }[name]).visible, name);
    b.run(3.3); assert.equal(wool.getHex(), TASTES.tints[name]); assert.equal(sprout.scale.x > 2.5, name === 'broccoli'); assert.equal(momo.position.y > 1.1, name === 'dragonfruit'); assert.equal(hero.cinematic(), null);
    b.run(TASTES.end - 4.5 + .4); assert.ok(wool.getHex() === mint && momo.position.length() < .01 && Math.abs(sprout.scale.x - 1) < .01);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`brush: the cameras stay inside the bathroom (scale ${scale})`, () => {
  for (const plan of [BRUSH_INTRO, ...Object.values(BRUSH_CINEMATICS)]) assertCameraClear(plan, brushGround, BATHROOM.front + 5, scale, BRUSH_POSE);
});

test('brush: first his hair, then his teeth, foam, a rinse, a shining smile and the third flower; twice', () => {
  const b = open(2), momo = b.find('Momo'), kirana = b.find('Kirana'), brush = b.find('Momo toothbrush'), foam = b.find('Momo foam'), grin = b.find('Momo grin');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, BRUSH_TIME(Math.min(time, RS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1.5); assert.ok(brush.visible && brush.position.y > 1.4 && !foam.visible, 'in his hair'); assert.ok(Math.hypot(momo.position.x - RL.basin[0], momo.position.z - RL.basin[1]) < .01);
    to(8.5); assert.ok(brush.visible && brush.position.y < .9 && foam.visible && b.find('Kirana toothbrush').visible, 'now his teeth'); assert.ok(Math.hypot(momo.position.x, momo.position.z) < .02);
    to(RS.shine[0] + .6); assert.ok(grin.visible && !foam.visible && !brush.visible, 'clean');
    to(RS.settle); assert.ok(b.find('Momo flower 3').visible && !b.find('Momo flower 4').visible && !grin.visible && !b.find('Kirana toothbrush').visible);
    assert.ok(Math.hypot(kirana.position.x - RL.kirana.x, kirana.position.z - RL.kirana.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('brush: the beard, the giant bubble and the shining smile take turns, and he is clean again', () => {
  const b = open(2), hero = b.target('momo'), momo = b.find('Momo'), foam = b.find('Momo foam'), bubble = b.find('Giant bubble');
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(RS.settle + 1);
  for (const name of [...BRUSH_TRICKS.order, BRUSH_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), BRUSH_CINEMATICS[name]); hero.onTap({});
    let high = 0, beard = 0, shone = false; for (let i = 0; i < BRUSH_TRICKS[name].end * 10 - 5; i++) { b.run(.1); high = Math.max(high, momo.position.y); beard = Math.max(beard, foam.visible ? foam.scale.x : 0); shone ||= b.find('Momo grin').visible && b.find('Hand mirror').visible; if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(beard > .9, name === 'beard'); assert.equal(high > 1.2, name === 'bubble'); assert.equal(shone, name === 'shine');
    b.run(1); assert.ok(momo.position.length() < .01 && !foam.visible && !bubble.visible && !b.find('Momo toothbrush').visible && !b.find('Hand mirror').visible);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`magic-words: the cameras stay over the street, clear of the stall (scale ${scale})`, () => {
  for (const plan of [MAGIC_INTRO, ...Object.values(WORD_CINEMATICS)]) assertCameraClear(plan, magicGround, BAKERY.front + 5, scale, MAGIC_POSE);
});

test('magic-words: the buns roll off, sorry, all into the crate, please, a warm bun, thank you, the fourth flower; twice', () => {
  const b = open(3), momo = b.find('Momo'), kirana = b.find('Kirana'), buns = b.find('Buns'), warm = b.find('Warm bun'), shown = () => ['sorry', 'please', 'thanks'].filter(word => b.find(`Word ${word}`).visible).join();
  const spots = () => Array.from({ length: buns.count }, (_, i) => [12, 13, 14].map(n => buns.instanceMatrix.array[i * 16 + n]));
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, MAGIC_TIME(Math.min(time, GS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1.5); assert.ok(spots().every(([, y]) => y > 1), 'in the basket');
    to(4.9); assert.equal(shown(), 'sorry'); assert.ok(spots().every(([, y]) => y < .3), 'on the ground');
    to(GS.collect[1] + .1); assert.ok(spots().every(([x, , z]) => Math.hypot(x - GL.crate[0], z - GL.crate[1]) < .55), 'in the crate'); assert.ok(momo.position.length() < .02);
    to(GS.please[0] + .6); assert.equal(shown(), 'please'); assert.ok(warm.visible);
    to(GS.thanks[0] + .6); assert.equal(shown(), 'thanks');
    to(GS.settle); assert.ok(b.find('Momo flower 4').visible && !b.find('Momo flower 5').visible && !warm.visible && shown() === '');
    assert.ok(Math.hypot(kirana.position.x - GL.kirana.x, kirana.position.z - GL.kirana.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('magic-words: no bun rolls through Momo or Kirana', () => {
  const b = open(3), momo = b.find('Momo'), kirana = b.find('Kirana'), at = b.find('Buns').instanceMatrix.array;
  b.scene.watch.start();
  for (let i = 0; i < 60 * MAGIC_TIME(GS.collect[1]); i++) {
    b.scene.watch.update(1 / 60); b.scene.update(1 / 60);
    for (let n = 0; n < b.find('Buns').count; n++) if (at[n * 16 + 13] < .9) for (const [who, r] of [[momo, 1], [kirana, .45]]) assert.ok(Math.hypot(at[n * 16 + 12] - who.position.x, at[n * 16 + 14] - who.position.z) > r, `bun ${n} and ${who.name} at ${(i / 60).toFixed(2)}`);
  }
  b.loader.unload();
});

test('magic-words: please, sorry and thank you take turns, each with its own light', () => {
  const b = open(3), hero = b.target('momo'), momo = b.find('Momo');
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(GS.settle + 1);
  for (const name of [...WORDS.order, WORDS.order[0]]) {
    assert.equal(hero.cinematic(), WORD_CINEMATICS[name]); hero.onTap({});
    let high = 0, ate = false; const seen = new Set(); for (let i = 0; i < WORDS[name].end * 10 - 5; i++) { b.run(.1); high = Math.max(high, momo.position.y); ate ||= b.find('Warm bun').visible; for (const word of WORDS.order) if (b.find(`Word ${word}`).visible) seen.add(word); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.deepEqual([...seen], [name]); assert.equal(high > 1, name === 'thanks'); assert.equal(ate, name === 'please');
    b.run(1); assert.ok(momo.position.length() < .01 && !b.find(`Word ${name}`).visible && !b.find('Warm bun').visible);
  }
  b.loader.unload();
});

const MATES = ['Turtle', 'Duck', 'Bunny'];
for (const scale of [1, PORTRAIT_SCALE]) test(`my-turn: the cameras stay clear of the slide (scale ${scale})`, () => {
  for (const plan of [TURN_INTRO, ...Object.values(GAME_CINEMATICS)]) assertCameraClear(plan, turnGround, PLAYGROUND.front + 5, scale, TURN_POSE);
});

test('my-turn: a jam on the slide, a line, one by one, then Momo and the fifth flower; twice', () => {
  const b = open(4), momo = b.find('Momo'), mates = MATES.map(b.find), high = () => [momo, ...mates].filter(({ position }) => position.y > .3).length;
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, TURN_TIME(Math.min(time, US.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(2.5); assert.equal(high(), 4, 'all on the slide at once');
    to(US.lined + .1); mates.forEach((mate, i) => assert.ok(Math.hypot(mate.position.x - UL.queue[i][0], mate.position.z - UL.queue[i][1]) < .02, `${mate.name} in line`)); assert.ok(momo.position.length() < .02);
    to(US.settle); mates.forEach((mate, i) => assert.ok(Math.hypot(mate.position.x - UL.queue[i][0], mate.position.z - UL.queue[i][1]) < .02, `${mate.name} in line again`));
    assert.ok(momo.position.length() < .02 && b.find('Momo flower 5').visible && !b.find('Momo flower 6').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

/** Runs `seconds` and checks that nobody bumps into another or leaps; `from` skips the jam. */
function checkManners(b, seconds, from = 0) {
  const momo = b.find('Momo'), kirana = b.find('Kirana'), mates = MATES.map(b.find), all = [momo, ...mates, kirana], last = all.map(one => one.position.clone());
  for (let i = 1; i < seconds * 60; i++) {
    b.scene.update(1 / 60); const at = (i / 60).toFixed(2);
    all.forEach((one, n) => { assert.ok(one.position.distanceTo(last[n]) < .32, `${one.name} leaps at ${at}`); last[n].copy(one.position); });
    if (i / 60 < from) continue;
    for (let n = 0; n < all.length; n++) for (let m = n + 1; m < all.length; m++) assert.ok(all[n].position.distanceTo(all[m].position) > (n ? .8 : 1.35), `${all[n].name} and ${all[m].name} at ${at}`);
  }
}
test('my-turn: once they are in line nobody bumps into another', () => { const b = open(4); checkManners(b, US.settle, US.lined); b.loader.unload(); });

test('my-turn: the slide, the waiting dance and the slide train take turns, with room between them', () => {
  const b = open(4), hero = b.target('momo'), momo = b.find('Momo'), mates = MATES.map(b.find);
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(US.settle + 1);
  for (const name of [...GAMES.order, GAMES.order[0]]) {
    assert.equal(hero.cinematic(), GAME_CINEMATICS[name]); hero.onTap({}); b.run(.1); assert.equal(hero.cinematic(), null);
    let high = 0, riders = 0; const watch = b.scene.update; b.scene.update = dt => { watch(dt); high = Math.max(high, momo.position.y); riders = Math.max(riders, mates.filter(({ position }) => position.y > 2).length); };
    checkManners(b, GAMES[name].end); b.scene.update = watch;
    assert.equal(high > 2, name !== 'dance'); assert.equal(riders > 0, name === 'train');
    b.run(1); assert.ok(momo.position.length() < .02); mates.forEach((mate, i) => assert.ok(Math.hypot(mate.position.x - UL.queue[i][0], mate.position.z - UL.queue[i][1]) < .02));
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`river: the cameras stay clear on the bank (scale ${scale})`, () => {
  for (const plan of [RIVER_INTRO, ...Object.values(PLAY_CINEMATICS)]) assertCameraClear(plan, riverGround, RIVER.front + 5, scale, RIVER_POSE);
});

test('river: the wrapper flies off, is caught, goes into the bin, the fish leap, the sixth flower; twice, and nobody passes the fence', () => {
  const b = open(5), momo = b.find('Momo'), kirana = b.find('Kirana'), wrapper = b.find('Wrapper'), lid = b.find('Bin lid paper'), fish = [1, 2, 3].map(n => b.find(`Fish ${n}`)), away = () => wrapper.position.distanceTo(momo.position);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let leaps = 0, story = 0, elapsed = 0; const run = seconds => { story += seconds; const end = Math.min(69.99, RIVER_TIME(Math.min(story, VS.settle))); while (elapsed < end) { const step = Math.min(1 / 60, end - elapsed); b.scene.watch.update(step); b.scene.update(step); elapsed += step; assert.ok(momo.position.z > RIVER.fence + 1.2 && kirana.position.z > RIVER.fence + 1); if (fish.some(one => one.visible && one.position.y > 1)) leaps++; } };
    run(.6); assert.ok(away() < 2); run(3.2); assert.ok(away() > 2.2, 'gone with the wind');
    run(VS.caught + .6 - 3.8); assert.ok(away() < 2, 'caught'); assert.equal(leaps, 0);
    run(VS.drop[0] - VS.caught - .6); assert.ok(lid.rotation.x < -.9, 'the bin is open');
    run(VS.drop[1] - VS.drop[0] + .1); assert.ok(!wrapper.visible, 'in the bin');
    run(VS.settle - VS.drop[1]); assert.ok(leaps > 20 && Math.abs(lid.rotation.x) < .01 && momo.position.length() < .02 && fish.every(one => !one.visible));
    assert.ok(b.find('Momo flower 6').visible && !b.find('Momo flower 7').visible && Math.hypot(kirana.position.x - VL.kirana.x, kirana.position.z - VL.kirana.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('river: paper into the bin, sorting, and the leaping fish take turns', () => {
  const b = open(5), hero = b.target('momo'), momo = b.find('Momo'), lids = ['paper', 'bottle', 'leaf'].map(kind => b.find(`Bin lid ${kind}`)), kept = ['Litter paper 1', 'Litter bottle', 'Litter leaf'].map(b.find);
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(VS.settle + 1);
  for (const name of [...PLAYS.order, PLAYS.order[0]]) {
    assert.equal(hero.cinematic(), PLAY_CINEMATICS[name]); hero.onTap({});
    const open = [false, false, false]; let high = 0, bow = false; for (let i = 0; i < PLAYS[name].end * 10 - 5; i++) { b.run(.1); lids.forEach((lid, n) => { open[n] ||= lid.rotation.x < -.8; }); high = Math.max(high, momo.position.y); bow ||= b.find('Rainbow').visible; if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.deepEqual(open, { paper: [true, false, false], sort: [true, true, true], fish: [false, false, false] }[name]); assert.equal(high > .7, name === 'fish'); assert.equal(bow, name === 'fish');
    b.run(1); assert.ok(momo.position.length() < .01 && kept.every(({ visible }) => visible) && !b.find('Litter paper 2').visible && !b.find('Rainbow').visible);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`wash: the cameras stay clear in the garden (scale ${scale})`, () => {
  for (const plan of [WASH_INTRO, ...Object.values(WASH_GAME_CINEMATICS)]) assertCameraClear(plan, washGround, GARDEN.front + 5, scale, WASH_POSE);
});

test('wash: mud, water, soap, rinse, and only then the melon and the seventh flower; twice', () => {
  const b = open(6), momo = b.find('Momo'), mud = b.find('Momo mud'), suds = b.find('Momo suds'), jet = b.find('Water jet'), melon = b.find('Melon slice');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); const first = {}; for (let i = 0; i < 69.98 * 60; i++) { b.scene.watch.update(1 / 60); b.scene.update(1 / 60); for (const [name, thing] of Object.entries({ jet, suds, melon })) if (thing.visible) first[name] ??= i / 60; if (melon.visible) assert.ok(!mud.visible && !suds.visible, 'he eats with clean hands'); if (i === Math.round(WASH_TIME(3) * 60)) assert.ok(mud.visible && mud.scale.x > .9); }
    assert.ok(first.jet < first.suds && first.suds < first.melon, JSON.stringify(first)); assert.ok(momo.position.length() < .02 && !mud.visible && !suds.visible && !jet.visible && !melon.visible);
    assert.ok(b.find('Momo flower 7').visible && !b.find('Momo flower 8').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('wash: foam gloves, bubble animals and clapping with Kirana take turns', () => {
  const b = open(6), hero = b.target('momo'), momo = b.find('Momo'), suds = b.find('Momo suds'), kirana = b.find('Kirana'), animals = [1, 2, 3].map(n => b.find(`Bubble animal ${n}`));
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(HS.settle + 1);
  for (const name of [...WASH_GAMES.order, WASH_GAMES.order[0]]) {
    assert.equal(hero.cinematic(), WASH_GAME_CINEMATICS[name]); hero.onTap({});
    let foam = 0, near = 9; const seen = new Set(); for (let i = 0; i < WASH_GAMES[name].end * 10 - 5; i++) { b.run(.1); if (suds.visible) foam = Math.max(foam, suds.scale.x); near = Math.min(near, kirana.position.x); animals.forEach((one, n) => { if (one.visible) seen.add(n); }); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(foam > 1.7, name === 'gloves'); assert.equal(seen.size, name === 'animals' ? 3 : 0); assert.equal(near < HL.kirana.x - .2, name === 'clap');
    b.run(1); assert.ok(momo.position.length() < .01 && !suds.visible && animals.every(({ visible }) => !visible) && Math.abs(kirana.position.x - HL.kirana.x) < .02);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`share: the cameras stay clear at the picnic (scale ${scale})`, () => {
  for (const plan of [SHARE_INTRO, ...Object.values(SHARE_GAME_CINEMATICS)]) assertCameraClear(plan, shareGround, MEADOW.front + 5, scale, SHARE_POSE);
});

test('share: a whole cake, an empty lunch box, a slice for everyone, the eighth flower; twice', () => {
  const b = open(7), momo = b.find('Momo'), hedgehog = b.find('Hedgehog'), slices = [1, 2, 3, 4, 5, 6].map(n => b.find(`Cake slice ${n}`)), far = (one, other) => Math.hypot(one.position.x - other.position.x, one.position.z - other.position.z);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, SHARE_TIME(Math.min(time, PS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(2); assert.ok(slices.every(one => one.visible && far(one, slices[0]) < .01), 'one whole cake');
    to(PS.cut[1] + .1); assert.ok(far(slices[0], slices[3]) > .25, 'cut into slices');
    to(PS.serve[1] + .1); assert.ok(slices.every(one => one.visible) && slices.every((one, i) => slices.every((other, n) => n === i || far(one, other) > .7)), 'a slice for everyone'); assert.ok(slices.some(one => far(one, hedgehog) < 1));
    to(PS.settle); assert.ok(slices.every(one => !one.visible) && momo.position.length() < .02 && b.find('Momo flower 8').visible && !b.find('Momo flower 9').visible);
    for (const mate of ['hedgehog', 'bunny', 'duck']) { const { position } = b.target(mate).object, seat = PL.seats[mate].at; assert.ok(Math.hypot(position.x - seat[0], position.z - seat[1]) < .02, mate); }
    b.scene.reset();
  }
  b.loader.unload();
});

test('share: nobody bumps into another at the picnic', () => {
  const b = open(7), all = ['Momo', 'Hedgehog', 'Bunny', 'Duck', 'Kirana'].map(b.find);
  for (let i = 0; i < PS.settle * 60; i++) { b.scene.update(1 / 60); for (let n = 0; n < all.length; n++) for (let m = n + 1; m < all.length; m++) assert.ok(all[n].position.distanceTo(all[m].position) > (n ? 1 : 1.7), `${all[n].name} and ${all[m].name} at ${(i / 60).toFixed(2)}`); }
  b.loader.unload();
});

test('share: cake for all, the birds and a toast take turns, and the picnic is as before', () => {
  const b = open(7), hero = b.target('momo'), slices = [1, 2, 3, 4, 5, 6].map(n => b.find(`Cake slice ${n}`)), cups = [1, 2, 3, 4, 5].map(n => b.find(`Cup ${n}`)), birds = [1, 2, 3].map(n => b.find(`Guest bird ${n}`));
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(PS.settle + 1); const home = cups.map(cup => cup.position.clone());
  for (const name of [...SHARE_GAMES.order, SHARE_GAMES.order[0]]) {
    assert.equal(hero.cinematic(), SHARE_GAME_CINEMATICS[name]); hero.onTap({});
    let cake = false, guests = 0, toast = 9; for (let i = 0; i < SHARE_GAMES[name].end * 10 - 5; i++) { b.run(.1); cake ||= slices.every(one => one.visible); guests = Math.max(guests, birds.filter(one => one.visible).length); toast = Math.min(toast, Math.max(...cups.map(cup => cup.position.distanceTo(cups[0].position)))); if (i === 40) assert.equal(hero.cinematic(), null); }
    assert.equal(cake, name === 'cake'); assert.equal(guests, name === 'birds' ? 3 : 0); assert.equal(toast < 1, name === 'juice');
    b.run(1); assert.ok(slices.every(one => !one.visible) && birds.every(one => !one.visible) && cups.every((cup, i) => cup.position.distanceTo(home[i]) < .01));
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`tidy: the cameras stay inside the playroom (scale ${scale})`, () => {
  for (const plan of [TIDY_INTRO, ...Object.values(TIDY_GAME_CINEMATICS)]) assertCameraClear(plan, tidyGround, PLAYROOM.front + 5, scale, TIDY_POSE);
});

const toysOf = b => ({ Block: [1, 2, 3, 4, 5, 6], Ball: [1, 2, 3], Bear: [1, 2, 3] });
const toys = b => Object.entries(toysOf(b)).flatMap(([name, all]) => all.map(n => b.find(`${name} ${n}`)));
const home = one => { const [x, z] = HOMES[one.name.startsWith('Block') ? 'box' : one.name.startsWith('Ball') ? 'basket' : 'shelf']; return Math.abs(one.position.x - x) < (one.name.startsWith('Bear') ? 1.3 : .5) && Math.abs(one.position.z - z) < .4; };

test('tidy: a floor full of toys, then everything at home and the ninth flower; twice', () => {
  const b = open(8), momo = b.find('Momo');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, TIDY_TIME(Math.min(time, YS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(.1); assert.ok(toys(b).every(one => !home(one) && one.position.y < .35), 'on the floor');
    to(YS.settle); assert.ok(toys(b).every(home), 'all at home');
    assert.ok(Math.hypot(momo.position.x, momo.position.z) < .02 && b.find('Momo flower 9').visible && !b.find('Momo flower 10').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('tidy: the train and the toys keep out of Momo and Kirana; the games take turns and tidy up again', () => {
  const b = open(8), hero = b.target('momo'), momo = b.find('Momo'), kirana = b.find('Kirana'), cars = [1, 2, 3, 4].map(n => b.find(`Train car ${n}`));
  const clear = label => { for (const car of cars) for (const [one, far] of [[momo, 1.1], [kirana, .6]]) assert.ok(Math.hypot(car.position.x - one.position.x, car.position.z - one.position.z) > far, `${car.name} ${one.name} ${label}`); };
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  for (let i = 0; i < (YS.settle + 1) * 20; i++) { b.run(.05); if (i * .05 > YS.drive[0]) clear(`opening ${i}`); }
  for (const name of [...TIDY_GAMES.order, TIDY_GAMES.order[0]]) {
    assert.equal(hero.cinematic(), TIDY_GAME_CINEMATICS[name]); hero.onTap({});
    let out = 0; for (let i = 0; i < TIDY_GAMES[name].end * 10 - 3; i++) { b.run(.1); clear(name); out = Math.max(out, toys(b).filter(one => !home(one)).length); }
    assert.ok(out >= 3, name);
    b.run(1); assert.ok(toys(b).every(home), `${name}: tidy again`);
  }
  assert.ok(Math.hypot(YL.kirana[0], YL.kirana[1]) > 1.3);
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`good-night: the cameras stay inside the room (scale ${scale})`, () => {
  for (const plan of [NIGHT_INTRO, ...Object.values(NIGHT_GAME_CINEMATICS)]) assertCameraClear(plan, nightGround, ROOM.front + 5, scale, NIGHT_POSE);
});

const picturesOf = b => Array.from({ length: 9 }, (_, i) => b.find(`Picture ${i + 1}`));

test('good-night: nine pictures float out and slip back, then the tenth flower shines; twice', () => {
  const b = open(9);
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); let t = 0; const to = time => { const end = Math.min(69.99, NIGHT_TIME(Math.min(time, NS.settle))); while (t < end) { const step = Math.min(1 / 60, end - t); b.scene.watch.update(step); b.scene.update(step); t += step; } };
    to(1); assert.ok(picturesOf(b).every(one => !one.visible) && !b.find('Momo flower 10').visible);
    to(NS.pictures[1] + 1); assert.ok(picturesOf(b).every(one => one.visible && one.position.y > 2), 'the whole day is up');
    to(NS.settle); assert.ok(picturesOf(b).every(one => !one.visible) && b.find('Momo flower 10').visible && b.find('Flower light 10').visible);
    b.scene.reset();
  }
  b.loader.unload();
});

test('good-night: a page shows the next picture, the crown shines, Momo snores, and all is calm again', () => {
  const b = open(9), hero = b.target('momo');
  assert.ok(hero.cinematic(), 'Play is ready immediately');
  b.run(NS.settle + 1);
  const seen = [];
  for (const name of [...NIGHT_GAMES.order, NIGHT_GAMES.order[0]]) {
    assert.equal(hero.cinematic(), NIGHT_GAME_CINEMATICS[name]); hero.onTap({});
    let dreamt = false, size = 0; for (let i = 0; i < NIGHT_GAMES[name].end * 10 - 3; i++) { b.run(.1); picturesOf(b).forEach((one, n) => { if (one.visible && !seen.includes(n)) seen.push(n); }); dreamt ||= b.find('Dream 1').visible || b.find('Dream 2').visible; size = Math.max(size, b.find('Flower light 1').scale.x); }
    assert.equal(dreamt, name === 'snore'); if (name === 'glow') assert.ok(size > .24);
    b.run(1); assert.ok(picturesOf(b).every(one => !one.visible) && !b.find('Dream 1').visible);
  }
  assert.deepEqual(seen, [0, 1]);
  b.loader.unload();
});

test('good-night: after the opening Momo is snug in his blanket with heavy eyes, yawning and nodding, until tomorrow', () => {
  const b = open(9), momo = b.find('Momo'), eye = b.find('Momo eye'), blanket = b.find('Momo blanket'), mouth = b.find('Momo mouth'), arm = b.find('Momo left arm');
  b.scene.watch.start(); b.scene.watch.update(NIGHT_TIME(3)); b.scene.update(0); assert.ok(!blanket.visible && arm.visible);
  b.scene.reset();
  let yawned = false, shut = 1, wide = 0;
  for (let i = 0; i < 180; i++) { b.run(.1); assert.ok(blanket.visible && !arm.visible); yawned ||= mouth.visible; if (eye.visible) { shut = Math.min(shut, eye.scale.y); wide = Math.max(wide, eye.scale.y); } assert.ok(momo.position.length() < .02); }
  assert.ok(yawned && wide < .5 && shut < .2, `eyes ${shut} to ${wide}`);
  b.loader.unload();
});

test('Good habits morning and breakfast Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), film = b.scene.watch, hero = b.target('momo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Good habits brush and magic Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), film = b.scene.watch, hero = b.target('momo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Good habits turn and river Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), film = b.scene.watch, hero = b.target('momo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Good habits wash and share Watch integration', () => {
  for (const index of [6, 7]) {
    const b = open(index), film = b.scene.watch, hero = b.target('momo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});

test('Good habits tidy and goodnight Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), film = b.scene.watch, hero = b.target('momo');
    assert.equal(b.scene.intro, undefined); assert.equal(film.duration, 70); assert.equal(film.shots.length, 7);
    assert.ok(hero.cinematic(), 'Play is ready');
    film.start(); assert.equal(hero.cinematic(), null);
    b.scene.update(0); film.update(1); b.scene.update(1);
    b.scene.reset(); assert.equal(film.playing, false); assert.ok(hero.cinematic(), 'Play returns');
    b.loader.unload();
  }
});
