import { FINALE_TIME as finaleTime } from '../stories/prambanan/finale-watch.js';
import { TODAY_TIME as todayTime } from '../stories/prambanan/today-watch.js';
import { DAWN_TIME as dawnTime } from '../stories/prambanan/dawn-watch.js';
import { FLEE_TIME as fleeTime } from '../stories/prambanan/flee-watch.js';
import { MIDNIGHT_TIME as midnightTime } from '../stories/prambanan/midnight-watch.js';
import { WORRY_TIME as worryTime } from '../stories/prambanan/worry-watch.js';
import { CONDITION_TIME as conditionTime } from '../stories/prambanan/condition-watch.js';
import { SUMMON_TIME as summonTime } from '../stories/prambanan/summon-watch.js';
import { MORNING_TIME as morningTime } from '../stories/prambanan/morning-watch.js';
import { PROPOSAL_TIME as proposalTime } from '../stories/prambanan/proposal-watch.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/prambanan/index.js';
import { SOUNDS } from '../stories/prambanan/audio.js';
import { COUNT_REPLAY, FINALE_POSE, STATUE_STEPS, finaleGround } from '../stories/prambanan/finale-scene.js';
import { DAWN_POSE, DAWN_STEPS, GLOW_REPLAY, dawnGround } from '../stories/prambanan/dawn-scene.js';
import { MIDNIGHT_POSE, MIDNIGHT_STEPS, STONES_REPLAY, midnightGround } from '../stories/prambanan/midnight-scene.js';
import { DOUBT_REPLAY, PROPOSAL_POSE, PROPOSAL_STEPS, proposalGround } from '../stories/prambanan/proposal-scene.js';
import { CALL_REPLAY, SUMMON_POSE, SUMMON_STEPS, summonGround } from '../stories/prambanan/summon-scene.js';
import { IDEA_REPLAY, WORRY_POSE, WORRY_STEPS, worryGround } from '../stories/prambanan/worry-scene.js';
import { FLEE_LAYOUT, FLEE_POSE, FLEE_STEPS, STONE_CINEMATIC, fleeGround } from '../stories/prambanan/flee-scene.js';
import { CONDITION_POSE, CONDITION_STEPS, THOUSAND_REPLAY, conditionGround } from '../stories/prambanan/condition-scene.js';
import { DANCE_REPLAY, MORNING_LAYOUT, MORNING_POSE, MORNING_STEPS, morningGround } from '../stories/prambanan/morning-scene.js';
import { GLOW_AGAIN, TODAY_LAYOUT, TODAY_POSE, TODAY_STEPS, todayGround } from '../stories/prambanan/today-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);

for (const scale of [1, PORTRAIT_SCALE]) test(`Proposal cameras clear the palace courtyard at scale ${scale}`, () => {
  for (const plan of [DOUBT_REPLAY]) assertCameraClear(plan, proposalGround, 36, scale, PROPOSAL_POSE);
});

function watchTo(scene, toFilm) {
  assert.equal(scene.watch.playing, false);
  scene.watch.start();
  scene.update(0);
  let frame = 0;
  return time => {
    const end = Math.ceil(toFilm(time) * 60);
    for (; frame < end; frame++) {
      scene.watch.update(1 / 60);
      scene.update(1 / 60);
    }
  };
}

test('Bandung bows and asks, Rara looks down, and her story tap replays the doubt', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('proposal'), { playCue: cue => cues.push(cue) });
  assert.equal(at('proposal'), 1);
  const rara = scene.scene.getObjectByName('Rara Jonggrang');
  assert.ok(scene.scene.getObjectByName('Timber pendopo'));
  assert.equal(scene.scene.getObjectByName('Wooden lesung'), undefined);
  const yaw = rara.rotation.y;
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const to = watchTo(scene, proposalTime);
  to(PROPOSAL_STEPS.doubt[0] + 1.5);
  assert.ok(cues.includes(SOUNDS.greet) && cues.includes(SOUNDS.condition));
  assert.ok(rara.rotation.y < yaw - .3, 'Rara turns a little away');
  scene.reset();
  assert.ok(Math.abs(rara.rotation.y - yaw) < 1e-6, 'she is back on her spot when play starts');
  const target = scene.tapTargets.find(entry => entry.id === 'rara');
  assert.ok(target.cinematic());
  target.onTap();
  advance(2);
  assert.ok(rara.rotation.y < yaw - .3);
  scene.reset();
  assert.equal(rara.rotation.y, yaw);
  loader.unload();
});

checkScaleAndTempo(story, { scenery: /^(palace-gamelan|royal-procession|main-temple|evening-lanterns|river-frog|site-torches|oil-lamp|porch-cat|kentongan|night-bats|fireflies|full-moon|lotus-pool|garden-butterflies|palace-gong|bamboo-music|rice-mouse|proud-rooster|stone-pile|lesung|dawn-rooster|unfinished-stone|courtyard-doves)$/ });
checkMergeSafety(story);

for (const scale of [1, PORTRAIT_SCALE]) test(`Garden cameras clear the gate and trees at scale ${scale}`, () => {
  for (const plan of [THOUSAND_REPLAY]) assertCameraClear(plan, conditionGround, 36, scale, CONDITION_POSE);
});

test('Rara strolls by the lotus pool, gets her idea and asks for a thousand temples; the koi and peacock replay', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('condition'), { playCue: cue => cues.push(cue) });
  assert.equal(at('condition'), 2);
  assert.ok(scene.scene.getObjectByName('Lotus pool'));
  assert.equal(scene.scene.getObjectsByProperty('name', 'Split gate tower').length, 2);
  assert.equal(scene.scene.getObjectByName('Wooden village house'), undefined);
  const rara = scene.scene.getObjectByName('Rara Jonggrang');
  const home = rara.position.clone();
  const to = watchTo(scene, conditionTime);
  const start = rara.position.clone();
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  to(CONDITION_STEPS.ask[1]);
  assert.ok(rara.position.distanceTo(start) > 2);
  assert.ok(cues.includes(SOUNDS.condition));
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'rara');
  assert.ok(target.cinematic());
  target.onTap();
  assert.equal(target.cinematic(), null);
  const koi = scene.scene.getObjectByName('Leaping koi');
  const tail = scene.scene.getObjectByName('Peacock tail');
  scene.tapTargets.find(entry => entry.id === 'lotus-pool').onTap();
  scene.tapTargets.find(entry => entry.id === 'garden-peacock').onTap();
  advance(.6);
  assert.ok(koi.visible && koi.position.y > .4);
  advance(.6);
  assert.ok(tail.rotation.x < -.8);
  scene.reset();
  assert.deepEqual(rara.position.toArray(), home.toArray());
  assert.equal(koi.visible, false);
  assert.equal(Math.abs(tail.rotation.x), 0);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Summon cameras clear the hill and trees at scale ${scale}`, () => {
  for (const plan of [CALL_REPLAY]) assertCameraClear(plan, summonGround, 36, scale, SUMMON_POSE);
});

test('Bandung sits still with closed eyes and the spirits rise one by one, then bow', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('summon'));
  assert.equal(at('summon'), 3);
  const spirits = scene.scene.getObjectsByProperty('name', 'Night builder');
  const moon = scene.scene.getObjectByName('Rising full moon');
  assert.equal(spirits.length, 6);
  assert.equal(scene.scene.getObjectByName('Prambanan-inspired temple'), undefined);
  const home = moon.position.y;
  const to = watchTo(scene, summonTime);
  assert.ok(spirits.every(spirit => !spirit.visible));
  const low = moon.position.y;
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  to(SUMMON_STEPS.rise[0] + .8);
  assert.ok(spirits[0].visible && !spirits[5].visible, 'they rise one by one');
  to(SUMMON_STEPS.bow[0] + .8);
  assert.ok(spirits.every(spirit => spirit.visible && spirit.rotation.x > .2), 'all bow');
  assert.ok(moon.position.y > low + 2);
  scene.reset();
  assert.ok(spirits.every(spirit => Math.abs(spirit.rotation.x) < .01));
  const bandung = scene.tapTargets.find(entry => entry.id === 'bandung');
  assert.ok(bandung.cinematic());
  bandung.onTap();
  advance(2.6);
  assert.ok(spirits.every(spirit => spirit.rotation.x > .2), 'the story tap bows them again');
  scene.reset();
  assert.ok(spirits.every(spirit => spirit.visible && Math.abs(spirit.rotation.x) < .01));
  assert.equal(moon.position.y, home);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Midnight cameras clear the rising temples at scale ${scale}`, () => {
  for (const plan of [STONES_REPLAY]) assertCameraClear(plan, midnightGround, 36, scale, MIDNIGHT_POSE);
});

test('the temples rise and the builder and stack can repeat after the cinematic', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('builders'));
  const towers = scene.scene.getObjectsByProperty('name', 'Prambanan-inspired temple');
  const reversed = scene.scene.getObjectByName('Oops stone');
  const blocks = scene.scene.getObjectsByProperty('name', 'Stackable block');
  const advance = n => { for (let i=0;i<n;i++) scene.update(1/60); };
  const to = watchTo(scene, midnightTime);
  assert.ok(towers.every(tower => !tower.visible));
  to(MIDNIGHT_STEPS.settle);
  assert.ok(towers.every(tower => tower.visible && tower.scale.y > .68));
  scene.reset();
  scene.tapTargets.find(target => target.id === 'night-builder').onTap();
  scene.tapTargets.find(target => target.id === 'stone-pile').onTap();
  advance(90);
  assert.ok(reversed.visible && reversed.rotation.x > 1);
  assert.ok(blocks.at(-1).position.y > .85);
  scene.reset();
  assert.ok(towers.every(tower => tower.visible));
  assert.equal(reversed.visible, false);
  assert.equal(blocks.at(-1).position.y, .145);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Porch cameras clear the house and roof at scale ${scale}`, () => {
  for (const plan of [IDEA_REPLAY]) assertCameraClear(plan, worryGround, 36, scale, WORRY_POSE);
});

test('Rara steps onto the porch, the far temples appear one by one, and she worries, then has an idea', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('worry'));
  assert.equal(at('worry'), 5);
  const rara = scene.scene.getObjectByName('Rara Jonggrang');
  const batch = scene.scene.getObjectByName('Temple bases');
  const all = batch.instanceMatrix.count;
  const home = rara.position.clone();
  const to = watchTo(scene, worryTime);
  const start = rara.position.clone();
  assert.ok(batch.count < all / 2);
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  to(WORRY_STEPS.watch[1] + .2);
  assert.equal(batch.count, all);
  assert.ok(rara.position.distanceTo(start) > 1);
  assert.ok(Math.abs(rara.rotation.y - Math.PI / 2) < .05, 'she faces the fields');
  to(WORRY_STEPS.idea[0] + .8);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'rara');
  assert.ok(target.cinematic());
  target.onTap();
  scene.tapTargets.find(entry => entry.id === 'kentongan').onTap();
  advance(.5);
  assert.ok(Math.abs(scene.scene.getObjectByName('Kentongan').rotation.z) > .01);
  scene.reset();
  assert.deepEqual(rara.position.toArray(), home.toArray());
  assert.equal(batch.count, all);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`False dawn camera clears the village houses at scale ${scale}`, () => {
  for (const plan of [GLOW_REPLAY]) assertCameraClear(plan, dawnGround, 36, scale, DAWN_POSE);
});

test('the women pound rice, the straw fires make the sky glow, and the rooster crows on his basket', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('false-dawn'), { playCue: cue => cues.push(cue) });
  assert.equal(at('false-dawn'), 6);
  assert.equal(scene.scene.getObjectByName('Prambanan-inspired temple'), undefined);
  assert.equal(scene.scene.getObjectByName('Night builder'), undefined);
  const playSky = scene.scene.background.getHex();
  const to = watchTo(scene, dawnTime);
  const sky = scene.scene.background.getHex();
  const rooster = scene.scene.getObjectByName('Dawn rooster');
  const pestle = scene.scene.getObjectByName('Rice pestle');
  const flame = scene.scene.getObjectByName('Straw flame');
  assert.equal(flame.visible, false);
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  to(2);
  assert.ok(pestle.position.y > .9 || cues.includes(SOUNDS.lesung));
  to(DAWN_STEPS.fire[1]);
  assert.ok(flame.visible);
  assert.notEqual(scene.scene.background.getHex(), sky);
  to(DAWN_STEPS.settle);
  assert.ok(rooster.position.y > .5, 'the rooster is on his basket');
  assert.ok(cues.includes(SOUNDS.roosterDawn));
  scene.reset();
  const rara = scene.tapTargets.find(entry => entry.id === 'rara');
  assert.ok(rara.cinematic());
  rara.onTap();
  scene.tapTargets.find(target => target.id === 'lesung').onTap();
  advance(.6);
  assert.ok(Math.abs(pestle.position.y - .86) > .01);
  scene.reset();
  assert.equal(scene.scene.background.getHex(), playSky);
  assert.equal(flame.visible, true);
  assert.ok(rooster.position.y > .5);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Flee cameras clear the half-built temple at scale ${scale}`, () => {
  for (const plan of [STONE_CINEMATIC]) assertCameraClear(plan, fleeGround, 36, scale, FLEE_POSE);
});

test('the spirits look up at the glow, drop the last stone and fly away from the unfinished temple', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('flee'), { playCue: cue => cues.push(cue) });
  assert.equal(at('flee'), 7);
  const spirits = scene.scene.getObjectsByProperty('name', 'Night builder');
  const stone = scene.scene.getObjectByName('Unfinished temple stone');
  const half = scene.scene.getObjectByName('Unfinished last temple');
  const to = watchTo(scene, fleeTime);
  assert.ok(spirits.every(spirit => spirit.visible));
  assert.ok(stone.position.y > 1.5, 'a spirit holds the last stone');
  assert.ok(half.children.every(part => part.position.y < 4));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  to(FLEE_STEPS.drop[1] + .1);
  assert.ok(Math.abs(stone.position.x - FLEE_LAYOUT.stone.x) < .01 && stone.position.y < .2);
  to(FLEE_STEPS.settle);
  assert.ok(spirits.every(spirit => !spirit.visible));
  assert.ok(cues.includes(SOUNDS.spiritsLeave));
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'unfinished-stone');
  assert.ok(target.cinematic());
  target.onTap();
  advance(1.5);
  assert.ok(stone.position.y > .6);
  scene.reset();
  assert.ok(spirits.every(spirit => !spirit.visible));
  assert.ok(stone.position.y < .2);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Prambanan finale camera clears the complex at scale ${scale}`, () => {
  for (const plan of [COUNT_REPLAY]) assertCameraClear(plan, finaleGround, 36, scale, FINALE_POSE);
});

test('Bandung counts the temples, turns to Rara, she gently turns to stone and the sun rises', () => {
  const factories = story.load().sceneFactories;
  assert.equal(at('statue'), 8);
  assert.equal(factories.at(-1).id, 'full-story');
  const cues = [];
  const { loader, scene } = buildScene(factories, at('statue'), { playCue: cue => cues.push(cue) });
  const [main, left, right] = scene.scene.getObjectsByProperty('name', 'Prambanan-inspired temple');
  const flock = scene.scene.getObjectByName('Sunrise flock between the temple towers');
  assert.equal(main.scale.x, 1.3);
  assert.equal(left.position.z, right.position.z);
  assert.ok(Math.abs(left.position.x + right.position.x - 2 * main.position.x) < 1e-8);
  assert.ok(scene.scene.getObjectByName('Ceremonial stone avenue'));
  const rara = scene.scene.getObjectByName('Rara Jonggrang');
  const stone = scene.scene.getObjectByName('Unfinished temple stone');
  const sun = scene.scene.getObjectByName('True sunrise');
  const color = () => {
    const out = [];
    rara.traverse(node => { if (node.isMesh && node.material.visible && node.material.color) out.push(node.material.color.getHex()); });
    return out;
  };
  const settled = color();
  const to = watchTo(scene, finaleTime);
  const start = color();
  const bandung = scene.scene.getObjectByName('Bandung Bondowoso');
  const yaw = bandung.rotation.y;
  assert.equal(stone.position.y, .18, 'the last stone lies on the ground');
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  to(STATUE_STEPS.count[1] - .3);
  assert.ok(Math.abs(bandung.rotation.y - yaw) > .8, 'he sweeps across the temples as he counts');
  assert.ok(cues.includes(SOUNDS.guardCount));
  to(STATUE_STEPS.stone[0] + 1.2);
  assert.ok(Math.abs(bandung.rotation.y + 1.74) < .05, 'he faces Rara');
  const changing = color();
  assert.ok(changing.some((value,i) => value !== start[i]));
  assert.ok(changing.some((value,i) => value === start[i]));
  to(9.4);
  assert.ok(flock.visible);
  assert.ok(cues.includes(SOUNDS.sunriseGong));
  to(STATUE_STEPS.settle);
  assert.equal(flock.visible, false);
  assert.ok(sun.position.y > 6);
  assert.ok(color().every((value,i) => value !== start[i]));
  scene.reset();
  const counter = scene.tapTargets.find(target => target.id === 'bandung');
  assert.ok(counter.cinematic());
  counter.onTap();
  const target = scene.tapTargets.find(target => target.id === 'unfinished-stone');
  target.onTap();
  advance(.7);
  assert.ok(stone.position.y > 1.2);
  advance(3);
  assert.equal(stone.position.y, .18);
  scene.reset();
  assert.deepEqual(color(), settled);
  assert.ok(sun.position.y > 6);
  const replay = watchTo(scene, finaleTime);
  replay(STATUE_STEPS.stone[0] + 1.2);
  assert.deepEqual(color(), changing);
  loader.unload();
});

test('the temple complex is shared across scenes with cheaper distant silhouettes', () => {
  const factories = story.load().sceneFactories;
  const finale = at('statue');
  for (const index of ['builders', 'statue'].map(at)) {
    const { loader, scene } = buildScene(factories, index);
    assert.equal(scene.scene.getObjectsByProperty('name', 'Prambanan-inspired temple').length, 3);
    const rows = scene.scene.getObjectByName('Rows of distant temple spires');
    assert.deepEqual(rows.children.map(layer => layer.children.length), index === finale ? [12, 12, 12] : [6, 4, 3]);
    const bases = rows.getObjectsByProperty('name', 'Temple bases');
    assert.equal(bases.reduce((count, batch) => count + batch.count, 0), index === finale ? 64 : 132);
    assert.ok(rows.children.every(layer => layer.children.every(mesh => mesh.isInstancedMesh && mesh.material.fog)));
    loader.unload();
  }
});

test('the spirits are at work from the start and the story tap sends the stones flying again', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('builders'));
  const spirits = scene.scene.getObjectsByProperty('name', 'Night builder');
  const stones = scene.scene.getObjectsByProperty('name', 'Airborne block');
  const [main] = scene.scene.getObjectsByProperty('name', 'Prambanan-inspired temple');
  assert.ok(spirits.every(spirit => spirit.visible));
  const advance = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  const to = watchTo(scene, midnightTime);
  to(MIDNIGHT_STEPS.grow[1] + .2);
  assert.ok(main.scale.y > .95, 'the main temple has risen');
  scene.reset();
  assert.ok(stones.every(stone => !stone.visible));
  const bandung = scene.tapTargets.find(entry => entry.id === 'bandung');
  assert.ok(bandung.cinematic());
  bandung.onTap();
  advance(1.2);
  assert.ok(stones.some(stone => stone.visible));
  loader.unload();
});

test('night builders face the main temple and move beside the tropical river', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, at('builders'));
  const actors = scene.scene.getObjectsByProperty('name', 'Night builder');
  const center = scene.scene.getObjectByName('Prambanan-inspired temple').position;
  assert.equal(actors.length, 10);
  assert.ok(scene.scene.getObjectByName('Meandering forest river'));
  for (let i = 0; i < 270; i++) scene.update(1 / 60);
  assert.ok(actors.every(actor => actor.visible));
  for (const actor of actors) {
    assert.equal(actor.rotation.y, Math.atan2(center.x - actor.position.x, center.z - actor.position.z));
  }
  const before = actors[0].position.clone();
  let excursion = 0;
  for (let i = 0; i < 120; i++) {
    scene.update(1 / 60);
    excursion = Math.max(excursion, actors[0].position.distanceTo(before));
  }
  assert.ok(excursion > .2);
  loader.unload();
});

const runner = scene => seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };

test('Prambanan has ten scenes and a reading page, from her garden to today', () => {
  assert.deepEqual(story.load().sceneFactories.map(entry => entry.id),
    ['garden', 'proposal', 'condition', 'summon', 'builders', 'worry', 'false-dawn', 'flee', 'statue', 'today', 'full-story']);
  assert.deepEqual(story.scenes.map(entry => entry.id), story.load().sceneFactories.map(entry => entry.id));
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Morning garden cameras clear the gate, trees and gamelan at scale ${scale}`, () => {
  for (const plan of [DANCE_REPLAY]) assertCameraClear(plan, morningGround, 36, scale, MORNING_POSE);
});

test('Rara feeds the stag from her hand, dances, and the procession comes to the gate', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('garden'), { playCue: cue => cues.push(cue) });
  const advance = runner(scene), named = name => scene.scene.getObjectByName(name);
  const rara = named('Rara Jonggrang'), procession = named('Royal procession'), treat = named('Leaves in her hand');
  const start = rara.position.clone();
  const to = watchTo(scene, morningTime);
  to(1);
  scene.scene.updateMatrixWorld(true);
  const hand = treat.getWorldPosition(start.clone()), muzzle = named('Garden stag').getObjectByName('Deer head').localToWorld(start.clone().set(0, -.02, .27));
  assert.ok(hand.distanceTo(muzzle) < .2, `the stag reaches her hand (${hand.distanceTo(muzzle).toFixed(2)} away)`);
  to(MORNING_STEPS.dance[0] + 1);
  assert.ok(Math.abs(rara.position.x - MORNING_LAYOUT.rara.dance[0]) < .6, 'she is on the dance floor');
  assert.ok(cues.includes(SOUNDS.gamelan));
  assert.ok(procession.position.z < -18, 'the procession is still far away');
  to(MORNING_STEPS.settle);
  assert.ok(Math.abs(procession.position.z - MORNING_LAYOUT.procession.to) < 1e-6);
  assert.ok(cues.includes(SOUNDS.procession));
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'rara');
  assert.ok(target.cinematic());
  target.onTap();
  const yaw = rara.rotation.y;
  advance(2.6);
  assert.ok(Math.abs(rara.rotation.y - yaw) > 1, 'she turns as she dances again');
  assert.equal(target.cinematic(), null);
  scene.reset();
  assert.deepEqual(rara.position.toArray(), start.toArray());
  assert.ok(Math.abs(procession.position.z - MORNING_LAYOUT.procession.to) < 1e-6);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Today cameras clear the statue, lanterns and temples at scale ${scale}`, () => {
  for (const plan of [GLOW_AGAIN]) assertCameraClear(plan, todayGround, 36, scale, TODAY_POSE);
});

test('the children run to the guide, the statue shines softly and the lanterns light', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('today'), { playCue: cue => cues.push(cue) });
  const advance = runner(scene), named = name => scene.scene.getObjectByName(name);
  const girl = named('Visiting girl'), home = girl.position.clone();
  const to = watchTo(scene, todayTime);
  let stone, glass;
  named('Stone Rara').traverse(node => { if (node.isMesh && node.material.emissive?.getHex()) stone = node.material; });
  named('Evening lanterns').traverse(node => { if (node.isMesh && node.material.emissive?.getHex()) glass = node.material; });
  assert.equal(stone.emissiveIntensity, 0);
  assert.equal(glass.emissiveIntensity, 0);
  to(TODAY_STEPS.tell[0] + .5);
  const [x, , z] = TODAY_LAYOUT.girl.path.at(-1);
  assert.ok(Math.hypot(girl.position.x - x, girl.position.z - z) < .01, 'she has reached the guide');
  to(TODAY_STEPS.glow[0] + 1.4);
  assert.ok(stone.emissiveIntensity > .4);
  assert.ok(cues.includes(SOUNDS.statueGlow));
  to(TODAY_STEPS.settle);
  assert.equal(stone.emissiveIntensity, 0);
  assert.ok(glass.emissiveIntensity > .6);
  assert.equal(named('Doves over the temples').visible, false);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'rara-statue');
  assert.ok(target.cinematic());
  target.onTap();
  advance(2.2);
  assert.ok(stone.emissiveIntensity > .4);
  scene.reset();
  assert.equal(stone.emissiveIntensity, 0);
  assert.ok(glass.emissiveIntensity > .6);
  assert.deepEqual(girl.position.toArray(), home.toArray());
  loader.unload();
});
