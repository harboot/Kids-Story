import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/aladdin/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/aladdin/music.js';
import { BAZAAR } from '../stories/aladdin/bazaar.js';
import { BAZAAR_CLOSE_UPS, BAZAAR_LAYOUT as L, BAZAAR_POSE, BAZAAR_STEPS as S, TRICKS, TRICK_CINEMATICS, bazaarGround } from '../stories/aladdin/bazaar-scene.js';
import { DOOR_CLOSE_UPS, DOOR_LAYOUT, DOOR_POSE, DOOR_STEPS as D, TRICKS as DOOR_TRICKS, TRICK_CINEMATICS as DOOR_CINEMATICS, doorGround } from '../stories/aladdin/stone-door-scene.js';
import { BAZAAR_FILM } from '../stories/aladdin/bazaar-watch.js';
import { DOOR_FILM } from '../stories/aladdin/stone-door-watch.js';
import { DESERT } from '../stories/aladdin/desert.js';
import { GARDEN_CLOSE_UPS, GARDEN_POSE, GARDEN_STEPS as G, TRICKS as GARDEN_TRICKS, TRICK_CINEMATICS as GARDEN_CINEMATICS, gardenGround } from '../stories/aladdin/jewel-garden-scene.js';
import { GENIE_CLOSE_UPS, GENIE_LAYOUT, GENIE_POSE, GENIE_STEPS as H, TRICKS as GENIE_TRICKS, TRICK_CINEMATICS as GENIE_CINEMATICS, genieGround } from '../stories/aladdin/hello-genie-scene.js';
import { GARDEN_FILM } from '../stories/aladdin/jewel-garden-watch.js';
import { GENIE_FILM } from '../stories/aladdin/hello-genie-watch.js';
import { FEAST_CLOSE_UPS, FEAST_POSE, FEAST_STEPS as F, TRICKS as FEAST_TRICKS, TRICK_CINEMATICS as FEAST_CINEMATICS, feastGround } from '../stories/aladdin/big-feast-scene.js';
import { FEAST_FILM } from '../stories/aladdin/big-feast-watch.js';
import { COURT_FILM } from '../stories/aladdin/princess-watch.js';
import { ROOFTOP } from '../stories/aladdin/rooftop.js';
import { COURT_CLOSE_UPS, COURT_POSE, COURT_STEPS as K, TRICKS as COURT_TRICKS, TRICK_CINEMATICS as COURT_CINEMATICS, courtGround } from '../stories/aladdin/princess-scene.js';
import { GARDEN } from '../stories/aladdin/garden.js';
import { PALACE_CLOSE_UPS, PALACE_POSE, PALACE_STEPS as N, TRICKS as PALACE_TRICKS, TRICK_CINEMATICS as PALACE_CINEMATICS, palaceGround } from '../stories/aladdin/palace-scene.js';
import { PALACE_FILM } from '../stories/aladdin/palace-watch.js';
import { GONE_FILM } from '../stories/aladdin/lamp-gone-watch.js';
import { HILL } from '../stories/aladdin/night-hill.js';
import { GONE_CLOSE_UPS, GONE_POSE, GONE_STEPS as Q, TRICKS as GONE_TRICKS, TRICK_CINEMATICS as GONE_CINEMATICS, goneGround } from '../stories/aladdin/lamp-gone-scene.js';
import { HALL, STAND } from '../stories/aladdin/moon-hall.js';
import { SLEEPY_CLOSE_UPS, SLEEPY_POSE, SLEEPY_STEPS as W, TRICKS as SLEEPY_TRICKS, TRICK_CINEMATICS as SLEEPY_CINEMATICS, sleepyGround } from '../stories/aladdin/sleepy-scene.js';
import { SLEEPY_FILM } from '../stories/aladdin/sleepy-watch.js';
import { PARTY_FILM } from '../stories/aladdin/party-watch.js';
import { HIDEOUT } from '../stories/aladdin/hideout.js';
import { FLEET } from '../stories/aladdin/party-boats.js';
import { BOAT_CLOSE_UPS, PARTY_CLOSE_UPS, PARTY_POSE, PARTY_STEPS as Y, TRICKS as PARTY_TRICKS, TRICK_CINEMATICS as PARTY_CINEMATICS, partyGround } from '../stories/aladdin/party-scene.js';
import { BAY } from '../stories/aladdin/lantern-bay.js';
import { CAVERN } from '../stories/aladdin/cavern.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Aladdin and the Magic Lamp" (stories/aladdin/SCENES.md).
// The magician is taller than Aladdin because of his hat, and the genie is a giant,
// so both are measured as scenery.
checkScaleAndTempo(story, { retap: true, main: 'aladdin', scenery: /^(cloth-stall|spice-stall|lantern-stall|fruit-cart|fountain|dove-tower|dye-pots|bread-oven|clay-jars|camel|magician|stone-door|tent|campfire|pond|foxes|balancing-stones|desert-flowers|dust-whirl|lizard|falcon|(ruby|sapphire|emerald|amber|pearl)-tree|treasure-chest|geode|crystal-pool|glow-mushrooms|crystal-organ|bats|lamp-stand|genie|feast-table|stork|laundry|roof-cats|orange-trees|roof-drums|kite|pillows|samovar|elephant|peacock|rose-arch|pavilion|gazelles|lotus-pond|turtles|butterfly-bush|palace|donkey-cart|firefly-tree|crickets|star-globe|moon-flowers|moon-well|hedgehogs|sheep|moon-clock|harp|armour|mice|candles|vases|hourglass|fishbowl|cauldron|owl|spell-books|potions|crystal-ball|snake-basket|cactus-choir|jerboas|sleeping-camel|guests|party-cake|lantern-boat|swan-boat|frog-band|lotus-light|dolphins|party-camel|party-boat-\d+|easel|paint-table|library|parrot|treasure)$/ });
for (const id of ['bazaar', 'stone-door', 'jewel-garden', 'hello-genie', 'big-feast', 'princess', 'new-palace', 'lamp-gone', 'sleepy-magician', 'lantern-party']) checkColorMerge(story, id);
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`bazaar: the cameras clear the stalls, the people and the houses (scale ${scale})`, () => {
  for (const plan of [...Object.values(TRICK_CINEMATICS), ...Object.values(BAZAAR_CLOSE_UPS)]) assertCameraClear(plan, bazaarGround, 30, scale, BAZAAR_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`stone-door: the cameras clear the rocks, the magician and his camp (scale ${scale})`, () => {
  for (const plan of [...Object.values(DOOR_CINEMATICS), ...Object.values(DOOR_CLOSE_UPS)]) assertCameraClear(plan, doorGround, 30, scale, DOOR_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`jewel-garden: the cameras clear the trees and the cave (scale ${scale})`, () => {
  for (const plan of [...Object.values(GARDEN_CINEMATICS), ...Object.values(GARDEN_CLOSE_UPS)]) assertCameraClear(plan, gardenGround, 30, scale, GARDEN_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`hello-genie: the cameras clear the genie and the cave (scale ${scale})`, () => {
  for (const plan of [...Object.values(GENIE_CINEMATICS), ...Object.values(GENIE_CLOSE_UPS)]) assertCameraClear(plan, genieGround, 30, scale, GENIE_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`big-feast: the cameras clear the table, the people and the roofs (scale ${scale})`, () => {
  for (const plan of [...Object.values(FEAST_CINEMATICS), ...Object.values(FEAST_CLOSE_UPS)]) assertCameraClear(plan, feastGround, 30, scale, FEAST_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`princess: the cameras clear the princess, the animals and the palace (scale ${scale})`, () => {
  for (const plan of [...Object.values(COURT_CINEMATICS), ...Object.values(COURT_CLOSE_UPS)]) assertCameraClear(plan, courtGround, 30, scale, COURT_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`new-palace: the cameras clear the genie, the hill and the palace (scale ${scale})`, () => {
  for (const plan of [...Object.values(PALACE_CINEMATICS), ...Object.values(PALACE_CLOSE_UPS)]) assertCameraClear(plan, palaceGround, 30, scale, PALACE_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`lamp-gone: the cameras clear the divan, the magician and the hall (scale ${scale})`, () => {
  for (const plan of [...Object.values(GONE_CINEMATICS), ...Object.values(GONE_CLOSE_UPS)]) assertCameraClear(plan, goneGround, 30, scale, GONE_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`sleepy-magician: the cameras clear the chair, the genie and the ruins (scale ${scale})`, () => {
  for (const plan of [...Object.values(SLEEPY_CINEMATICS), ...Object.values(SLEEPY_CLOSE_UPS)]) assertCameraClear(plan, sleepyGround, 30, scale, SLEEPY_POSE);
});

for (const scale of [1, PORTRAIT_SCALE]) test(`lantern-party: the cameras clear the friends, the genie and the boats (scale ${scale})`, () => {
  for (const plan of [...Object.values(PARTY_CINEMATICS), ...Object.values(PARTY_CLOSE_UPS), ...Object.values(BOAT_CLOSE_UPS)]) assertCameraClear(plan, partyGround, 30, scale, PARTY_POSE);
});

const FACTORIES = story.load().sceneFactories;
function open(index = 0) {
  const { loader, scene } = buildScene(FACTORIES, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

test('a fairy tale: Aladdin is in every scene, and the camera turns round him', () => {
  assert.equal(storyMetadata.aladdin.category, 'fairy-tales');
  FACTORIES.forEach((entry, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const b = open(index); b.run(16);
    const hero = b.target('aladdin').object.position;
    assert.ok(Math.hypot(hero.x - b.scene.target[0], hero.z - b.scene.target[2]) < .1, entry.id);
    b.loader.unload();
  });
});

function filmTo(scene, storyTime = t => t) {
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

test('bazaar: he brings the cloth, throws it on the stall, and the red silk lands in the basket; twice', () => {
  const b = open(), hero = b.find('Aladdin'), roll = b.find('Carried roll 1');
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    for (const t of [1, S.jog[0] + 2, S.wobble[0] + 2]) { to(t); assert.ok(Math.hypot(roll.position.x - hero.position.x, roll.position.z - hero.position.z) < .95, `the cloth is in his arms at ${t}`); }
    to(S.fly[1] + .3); assert.ok(roll.position.distanceTo(new THREE.Vector3(...BAZAAR.rolls[0])) < .02, 'on the counter');
    assert.ok(!b.find('Folded silk').visible && !b.find('Red silk').visible);
    to(S.give[0] - .5); const silk = b.find('Red silk'), mother = b.find('Mother');
    assert.ok(silk.visible && silk.position.distanceTo(mother.position) < silk.position.distanceTo(hero.position), 'Mother has the silk');
    to(S.give[1] + .3); assert.ok(silk.position.distanceTo(hero.position) < silk.position.distanceTo(mother.position), 'now he has it');
    to(S.wind[1] - .5); assert.ok(b.find('Silk ribbon 1').visible && !b.find('Silk ribbon 2').visible && !silk.visible);
    to(S.fold[1] + .1); assert.ok(b.find('Folded silk').visible && !b.find('Silk ribbon 1').visible);
    to((S.pay[0] + S.pay[1]) / 2); assert.ok(b.find('Coins').visible);
    to(BAZAAR_FILM.end - .1); b.scene.reset();
    assert.ok(!b.scene.watch.playing && !b.find('Coins').visible && Math.hypot(hero.position.x, hero.position.z) < .02);
  }
  b.loader.unload();
});

test('bazaar: a tap on something far off brings the camera to it, one at a time and never during the film', () => {
  const b = open(), stall = b.target('fruit-cart'), camel = b.target('camel');
  assert.equal(stall.cinematic(), BAZAAR_CLOSE_UPS['fruit-cart']); stall.onTap({}); b.run(.5);
  assert.equal(camel.cinematic(), null); b.run(BAZAAR_CLOSE_UPS['fruit-cart'].duration + .1); assert.ok(camel.cinematic());
  b.scene.watch.start(); assert.equal(camel.cinematic(), null);
  b.loader.unload();
});

test('bazaar: ribbons, the star cloth and the yarn take turns, and all are put away', () => {
  const b = open(), hero = b.target('aladdin'), shown = { ribbons: 'Silk ribbon 3', canopy: 'Star cloth', yarn: 'Yarn balls' };
  b.scene.watch.start();
  assert.equal(hero.cinematic(), null, 'not during Watch');
  b.scene.reset();
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({}); b.run(3);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 3 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    b.run(1);
  }
  b.loader.unload();
});

for (const [index, id, names, settle, tricks] of [[0, 'bazaar', ['Aladdin', 'Carried roll 1', 'Carried roll 3'], 0, TRICKS], [1, 'stone-door', ['Aladdin', 'Magician', 'Door half'], 0, DOOR_TRICKS], [2, 'jewel-garden', ['Aladdin', 'Old lamp'], 0, GARDEN_TRICKS], [3, 'hello-genie', ['Aladdin', 'Old lamp', 'Stone slab'], 0, GENIE_TRICKS], [4, 'big-feast', ['Aladdin', 'Mother'], 0, FEAST_TRICKS], [5, 'princess', ['Aladdin', 'Princess Badra', 'Gift jewel'], 0, COURT_TRICKS], [6, 'new-palace', ['Aladdin', 'Mother', 'Genie'], 0, PALACE_TRICKS], [7, 'lamp-gone', ['Aladdin', 'Magician', 'Old lamp', 'Paint brush', 'Palette'], 0, GONE_TRICKS], [8, 'sleepy-magician', ['Aladdin', 'Princess Badra', 'Magician', 'Old lamp'], 0, SLEEPY_TRICKS], [9, 'lantern-party', ['Aladdin', 'Princess Badra', 'Mother', 'Magician', 'Own lantern'], 0, PARTY_TRICKS]]) test(`${id}: nothing jumps between frames, from the opening through the three tricks`, () => {
  const b = open(index), things = names.map(b.find), nodes = []; b.scene.scene.traverse(node => { if (!node.isMesh && !node.name.startsWith('Carried')) nodes.push(node); });
  const last = things.map(node => node.position.clone()), turns = nodes.map(node => node.quaternion.clone());
  const watch = (seconds, label) => { for (let frame = 0; frame < seconds * 60; frame++) {
    b.scene.update(1 / 60); const when = `${label} ${(frame / 60).toFixed(2)} s`;
    things.forEach((node, i) => { const step = node.position.distanceTo(last[i]); assert.ok(step < .14, `${node.name} moves ${step.toFixed(2)} at ${when}`); last[i].copy(node.position); });
    nodes.forEach((node, i) => { const turn = node.quaternion.angleTo(turns[i]); assert.ok(turn < .16, `${node.name} turns ${turn.toFixed(3)} at ${when}`); turns[i].copy(node.quaternion); });
  } };
  if (!b.scene.watch) watch(settle + 2, 'opening');
  for (const name of tricks.order) { b.target('aladdin').onTap({}); watch(tricks[name].end + 1, name); }
  b.loader.unload();
});

test('bazaar: the silk and the star cloth stay clear of his body, and nobody stands in anything', () => {
  const b = open(); b.run(1); b.target('aladdin').onTap({}); b.run(3.2);
  const at = b.find('Silk ribbon 1').geometry.attributes.position;
  for (let i = 0; i < at.count; i++) if (at.getY(i) < 1.9) assert.ok(Math.hypot(at.getX(i), at.getZ(i)) > .45, `ribbon point ${i}`);
  const people = [L.aladdin, L.mother, L.customer, L.musician, L['spice-seller']].map(p => [p.x, p.z]), props = [BAZAAR.spices, BAZAAR.lanterns, BAZAAR.fruit, BAZAAR.fountain, BAZAAR.doves, BAZAAR.dyes, BAZAAR.oven, BAZAAR.jars, BAZAAR.camel];
  for (const [i, p] of props.entries()) for (const q of props.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${p} and ${q}`);
  for (const [i, p] of people.entries()) for (const q of people.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.5);
  b.loader.unload();
});

test('bazaar: with reduced motion the scene opens on the settled pose', () => {
  const scene = new THREE.Scene(), built = FACTORIES[0].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true });
  built.update(1 / 60);
  assert.ok(Math.hypot(scene.getObjectByName('Aladdin').position.x, scene.getObjectByName('Aladdin').position.z) < .02);
  assert.ok(scene.getObjectByName('Folded silk').visible && !scene.getObjectByName('Silk ribbon 1').visible);
});

test('stone-door: the magic words open the door, and he thinks of the lamp; twice', () => {
  const b = open(1), leaf = b.find('Door half'), magician = b.find('Magician');
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(D.arrive[1] + 1); assert.ok(Math.abs(leaf.position.x) < .9, 'closed');
    to(D.spell[0] + 3); assert.ok(b.find('Magic sparks').visible && !b.find('Thought of the lamp').visible);
    to(D.open[1] + .1); assert.ok(Math.abs(leaf.position.x) > DESERT.door.half + DESERT.door.half / 2 - .2, 'open');
    to((D.thought[0] + D.thought[1]) / 2); assert.ok(b.find('Thought of the lamp').visible);
    to(DOOR_FILM.end - .1); assert.ok(b.find('Aladdin').position.z < DESERT.door.z && magician.position.z > DESERT.door.z, 'he is inside, the magician waits');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && !b.find('Thought of the lamp').visible && !b.find('Magic sparks').visible && Math.abs(leaf.position.x) > 2, 'Play resumes with the door open');
  }
  b.loader.unload();
});

test('stone-door: the echo, the sand palace and the beetles take turns, and all are put away', () => {
  const b = open(1), hero = b.target('aladdin'), shown = { echo: 'Echo rings', palace: 'Sand palace walls', beetles: 'Golden beetles' }, cap = b.find('Stitched cap'), home = cap.position.y;
  b.run(1);
  for (const name of [...DOOR_TRICKS.order, DOOR_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), DOOR_CINEMATICS[name]); hero.onTap({}); b.run(2.4);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    b.run(DOOR_TRICKS[name].end - 2.4 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    assert.equal(cap.position.y, home); b.run(1);
  }
  b.loader.unload();
});

test('stone-door: the camp stays off the ring where the camera turns, and reduced motion shows the open door', () => {
  const { door, ...places } = DESERT, all = Object.entries(places);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 8.4, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[1].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(Math.abs(scene.getObjectByName('Door half').position.x) > 2);
});

test('jewel-garden: he finds the lamp on its stand, and it stays in his hand; twice', () => {
  const b = open(2), lamp = b.find('Old lamp'), hand = new THREE.Vector3(), near = () => { b.find('Aladdin').updateWorldMatrix(true, true); return lamp.position.distanceTo(b.find('rightWrist').getWorldPosition(hand)); };
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(G.reach[0]); assert.ok(lamp.position.distanceTo(new THREE.Vector3(CAVERN.stand[0], CAVERN.standTop, CAVERN.stand[1])) < .01, 'on the stand');
    to(G.shine[0] + 4); assert.ok(lamp.position.y > 2.1 && b.find('Lamp rays').visible, 'over his head');
    to(GARDEN_FILM.end - 1); assert.ok(near() < .2 && !b.find('Lamp rays').visible, 'on his hand');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
  }
  b.loader.unload();
});

test('jewel-garden: the butterfly, the crystals and the light take turns, and he keeps the lamp', () => {
  const b = open(2), hero = b.target('aladdin'), shown = { butterfly: 'Jewel butterfly', crystals: 'Crystal ring', rays: 'Lamp rays' };
  b.run(1);
  for (const name of [...GARDEN_TRICKS.order, GARDEN_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), GARDEN_CINEMATICS[name]); hero.onTap({}); b.run(3);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    b.run(GARDEN_TRICKS[name].end - 3 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    b.run(1); assert.ok(b.find('Old lamp').position.y > 1, 'still in his hand');
  }
  b.loader.unload();
});

test('jewel-garden: the wonders stay off the ring where the camera turns, and reduced motion shows him with the lamp', () => {
  const { stand, standTop, wall, high, ...places } = CAVERN, all = Object.entries(places);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 8.4, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[2].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Old lamp').position.distanceTo(new THREE.Vector3(CAVERN.stand[0], CAVERN.standTop, CAVERN.stand[1])) > .5);
});

test('hello-genie: the door falls shut, he rubs the lamp, and the genie comes out; twice', () => {
  const b = open(3), genie = b.find('Genie'), lamp = b.find('Old lamp'), slab = b.find('Stone slab');
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(.5); assert.ok(slab.position.y > 6 && !genie.visible, 'open, and no genie yet');
    to(H.shut[1] + .1); assert.ok(slab.position.y < 4 && !b.find('Daylight').visible, 'shut');
    to(H.rub[1] - .5); assert.ok(lamp.position.y > .9 && !genie.visible, 'in his hands');
    to(H.grow[1] + .1); assert.ok(genie.visible && genie.scale.x > .99);
    to(GENIE_FILM.end - .1); assert.ok(b.find('Ride cloud').visible && b.find('Aladdin').position.y > 1, 'up on the cloud'); assert.ok(lamp.position.distanceTo(new THREE.Vector3(...GENIE_LAYOUT.lamp)) < .01, 'on the floor');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
  }
  b.loader.unload();
});

test('hello-genie: the cloud ride, the smoke pictures and the tiny genie take turns, and all end where they began', () => {
  const b = open(3), hero = b.target('aladdin'), genie = b.find('Genie'), shown = { ride: 'Ride cloud', pictures: 'Smoke pictures' };
  b.run(1);
  for (const name of [...GENIE_TRICKS.order, GENIE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), GENIE_CINEMATICS[name]); hero.onTap({}); b.run(3.6);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(genie.scale.x < .3, name === 'tiny'); assert.equal(hero.object.position.y > .8, name === 'ride');
    b.run(GENIE_TRICKS[name].end - 3.6 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    assert.ok(genie.scale.x > .99 && Math.hypot(...hero.object.position.toArray()) < .02, name); b.run(1);
  }
  b.loader.unload();
});

test('hello-genie: nothing stands in the ring of the camera, and reduced motion shows the genie', () => {
  const { stand, standTop, wall, high, amber, ...places } = GENIE_LAYOUT.cave, all = Object.entries(places);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 8.4, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[3].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Genie').visible && !scene.getObjectByName('Daylight').visible);
});

test('big-feast: an empty bowl, then the genie fills the table, and the lights come on; twice', () => {
  const b = open(4), bowl = b.find('Empty bowl'), dishes = Array.from({ length: 10 }, (_, i) => b.find(`Dish ${i + 1}`)), lantern = b.find('Roof lanterns').material;
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(F.fly[0] - .1); assert.ok(bowl.visible && dishes.every(dish => !dish.visible) && b.find('Genie').scale.x > .99);
    to(F.fly[1] + .1); assert.ok(!bowl.visible && dishes.every(dish => dish.visible && dish.position.y < 1)); assert.ok(lantern.emissiveIntensity < .2, 'still dusk');
    to(F.bites[0] + .3); assert.ok(b.find('Aladdin’s date').visible, 'he takes a bite once the table is full');
    to(F.motherBites[1] + .3); assert.ok(b.find('Mother’s date').visible, 'Mother takes a bite too');
    to(FEAST_FILM.end - .1); assert.ok(lantern.emissiveIntensity > .6, 'lanterns lit');
    for (const [i, one] of dishes.entries()) for (const other of dishes.slice(i + 1)) assert.ok(Math.hypot(one.position.x - other.position.x, one.position.z - other.position.z) > .6, 'plates do not touch');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
  }
  b.loader.unload();
});

test('big-feast: the fruit, the bowls and the bread take turns, and all are put away', () => {
  const b = open(4), hero = b.target('aladdin'), shown = { fruit: 'Fruit whirl', bowls: 'Bowl tower', bread: 'Giant bread' };
  b.run(1);
  for (const name of [...FEAST_TRICKS.order, FEAST_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), FEAST_CINEMATICS[name]); hero.onTap({}); b.run(3);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    b.run(FEAST_TRICKS[name].end - 3 + .1); for (const thing of [...Object.values(shown), 'Star cookies']) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    b.run(1);
  }
  b.loader.unload();
});

test('big-feast: tall things stand on the neighbours\u2019 roofs, and reduced motion shows the full table', () => {
  const { terrace, ...places } = ROOFTOP, all = Object.entries(places);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 9.5, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[4].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Dish 10').visible && scene.getObjectByName('Genie').visible);
});

test('princess: the jewel goes from his hand to her necklace, and the garden blooms; twice', () => {
  const b = open(5), jewel = b.find('Gift jewel'), place = new THREE.Vector3(), reach = (who, joint) => { b.find(who).updateWorldMatrix(true, true); return jewel.position.distanceTo(b.find(who).getObjectByName(joint).getWorldPosition(place)); };
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(1); assert.ok(!jewel.visible);
    to(K.fly[0] - .1); assert.ok(jewel.visible && reach('Aladdin', 'rightWrist') < .5, 'over his hand');
    to(COURT_FILM.end - .1); assert.ok(reach('Princess Badra', 'chest') < .4, 'on her necklace');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
  }
  b.loader.unload();
});

test('princess: the flower, the dance and the rainbow take turns, and both end in their places', () => {
  const b = open(5), hero = b.target('aladdin'), her = b.target('badra').object, shown = { flower: 'Giant flower', dance: 'Petal swirl', rainbow: 'Rainbow' };
  b.run(1); const home = her.position.clone();
  for (const name of [...COURT_TRICKS.order, COURT_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), COURT_CINEMATICS[name]); hero.onTap({}); b.run(3.4);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(hero.object.position.y > 1, name === 'flower'); assert.ok(Math.hypot(hero.object.position.x - her.position.x, hero.object.position.z - her.position.z) > 1, 'they do not touch');
    b.run(COURT_TRICKS[name].end - 3.4 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    assert.ok(Math.hypot(...hero.object.position.toArray()) < .02 && her.position.distanceTo(home) < .02, name); b.run(1);
  }
  b.loader.unload();
});

test('princess: the animals stay off the ring where the camera turns, and reduced motion shows her necklace', () => {
  const all = Object.entries(GARDEN);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 9.5, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[5].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Gift jewel').visible);
});

test('new-palace: the palace comes piece by piece, and night becomes morning; twice', () => {
  const b = open(6), pieces = b.find('New palace').children.filter(node => /^(Palace|Great|Upper|Main|Left|Right) /.test(node.name)), up = () => pieces.filter(node => node.visible).length;
  assert.equal(pieces.length, 14);
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(N.build[0] - .1); assert.equal(up(), 0); assert.ok(b.find('Stars').visible && b.find('Moon').visible);
    to((N.build[0] + N.build[1]) / 2); assert.ok(up() > 5 && up() < 13, `${up()} pieces`);
    to(PALACE_FILM.end - .1); assert.equal(up(), 14); for (const piece of pieces) assert.ok(Math.abs(piece.position.y) < 1e-6 && piece.scale.x === 1, piece.name);
    assert.ok(!b.find('Stars').visible && !b.find('Moon').visible && b.find('Sun').position.y > 15);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
  }
  b.loader.unload();
});

test('new-palace: the tiny palace, the paint and the throne take turns and are put away', () => {
  const b = open(6), hero = b.target('aladdin'), shown = { tiny: 'Tiny palace', paint: 'Paint balls', throne: 'Throne' }, dome = b.find('Palace dome'), before = dome.material.color.getHex();
  b.run(1);
  for (const name of [...PALACE_TRICKS.order, PALACE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), PALACE_CINEMATICS[name]); hero.onTap({}); b.run(3.6);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    b.run(PALACE_TRICKS[name].end - 3.6 + .1); for (const thing of [...Object.values(shown), 'Tiny fireworks']) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`); b.run(1);
  }
  assert.notEqual(dome.material.color.getHex(), before, 'the domes keep their new colours');
  b.scene.reset(); assert.equal(dome.material.color.getHex(), before);
  b.loader.unload();
});

test('new-palace: the things on the hill stay off the ring where the camera turns, and reduced motion shows the palace', () => {
  const all = Object.entries(HILL);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 9.5, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[6].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Main dome').visible && !scene.getObjectByName('Stars').visible);
});

test('lamp-gone: he paints, the magician takes the lamp and hides with it; twice', () => {
  const b = open(7), lamp = b.find('Old lamp'), thief = b.find('Magician'), hero = b.find('Aladdin'), matrix = new THREE.Matrix4(), strokes = b.find('Painted genie'), brush = b.find('Paint brush'), wrist = () => { hero.updateWorldMatrix(true, true); return brush.position.distanceTo(hero.getObjectByName('rightWrist').getWorldPosition(new THREE.Vector3())); }, place = new THREE.Vector3(), reach = () => { thief.updateWorldMatrix(true, true); return lamp.position.distanceTo(thief.getObjectByName('rightWrist').getWorldPosition(place)); };
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(4); assert.ok(wrist() < .15 && Math.sin(hero.rotation.y) < -.8, 'busy, with his back to the lamp'); strokes.getMatrixAt(strokes.count - 1, matrix); assert.ok(matrix.elements[0] < .001, 'the picture is not ready'); assert.ok(Math.abs(lamp.position.x - STAND.x) < .01 && Math.abs(lamp.position.y - STAND.top) < .01);
    to(Q.flee[0]); assert.ok(reach() < .3, 'in his hand');
    to(GONE_FILM.end - .1); assert.ok(reach() < .3 && Math.hypot(thief.position.x - STAND.x, thief.position.z - STAND.z) > 9, 'far away with the lamp'); assert.ok(wrist() > 1, 'the brush lies on the table'); strokes.getMatrixAt(strokes.count - 1, matrix); assert.ok(matrix.elements[0] > .02, 'the picture is ready');
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
  }
  b.loader.unload();
});

test('lamp-gone: the footprints, the cushions and the shadows take turns and are put away', () => {
  const b = open(7), hero = b.target('aladdin'), shown = { prints: 'Footprints', cushions: 'Feathers', shadows: 'Shadow play' };
  b.run(1);
  for (const name of [...GONE_TRICKS.order, GONE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), GONE_CINEMATICS[name]); hero.onTap({}); b.run(3.8);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    b.run(GONE_TRICKS[name].end - 3.8 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`); b.run(1);
  }
  b.loader.unload();
});

test('lamp-gone: the things in the hall stay off the ring where the camera turns, and reduced motion shows the empty stand', () => {
  const all = Object.entries(HALL);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 9.5, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[7].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Old lamp').position.distanceTo(new THREE.Vector3(STAND.x, STAND.top, STAND.z)) > 5);
});

test('sleepy-magician: the lamp goes from his lap to Aladdin, the genie comes out, and he sleeps on; twice', () => {
  const b = open(8), lamp = b.find('Old lamp'), sleeper = b.find('Magician'), hero = b.find('Aladdin'), eye = sleeper.getObjectByName('Bright eye'), place = new THREE.Vector3(), reach = () => { hero.updateWorldMatrix(true, true); return lamp.position.distanceTo(hero.getObjectByName('rightWrist').getWorldPosition(place)); };
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(W.take[0] - .1); assert.ok(Math.hypot(lamp.position.x - sleeper.position.x, lamp.position.z - sleeper.position.z) < .4 && !b.find('Genie').visible && !b.find('Blanket').visible);
    to(SLEEPY_FILM.end - .1); assert.ok(reach() < .3 && b.find('Genie').visible && b.find('Blanket').visible); assert.ok(Math.hypot(hero.position.x, hero.position.z) < .02);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
    b.target('magician').onTap({}); b.run(3); assert.ok(eye.scale.y < .2, 'a tap does not wake him');
  }
  b.loader.unload();
});

test('sleepy-magician: the bubble, the books and the hat take turns and are put away', () => {
  const b = open(8), hero = b.target('aladdin'), shown = { bubble: 'Big bubble', books: 'Flying books', hat: 'Magic hat' };
  b.run(1);
  for (const name of [...SLEEPY_TRICKS.order, SLEEPY_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), SLEEPY_CINEMATICS[name]); hero.onTap({}); b.run(4.4);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(hero.object.position.y > .8, name === 'bubble');
    b.run(SLEEPY_TRICKS[name].end - 4.4 + .1); for (const thing of [...Object.values(shown), 'Snore bubbles', 'Hat stars']) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`); assert.ok(Math.abs(hero.object.position.y) < 1e-6); b.run(1);
  }
  b.loader.unload();
});

test('sleepy-magician: his things stay off the ring where the camera turns, and reduced motion shows the genie', () => {
  const all = Object.entries(HIDEOUT);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 9.5, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[8].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Genie').visible && scene.getObjectByName('Blanket').visible);
});

test('lantern-party: his lantern lights up and flies, and hundreds follow; twice', () => {
  const b = open(9), own = b.find('Own lantern'), glow = own.getObjectByName('Lantern paper').material;
  for (let play = 0; play < 2; play++) {
    const to = filmTo(b.scene);
    to(PARTY_FILM.light); assert.ok(own.position.y < 2 && Math.hypot(own.position.x, own.position.z) < 1 && glow.emissiveIntensity === 0 && !b.find('Sky lanterns').visible, 'in his hands');
    to(Y.lift[0]); assert.ok(glow.emissiveIntensity > .9);
    to(PARTY_FILM.end - .1); assert.ok(own.position.y > 12 && b.find('Sky lanterns').visible);
    b.scene.reset();
    assert.ok(!b.scene.watch.playing && b.target('aladdin').cinematic(), 'Play tap is available after Watch');
  }
  b.loader.unload();
});

test('lantern-party: the whale, the pictures and the ribbons take turns and are put away', () => {
  const b = open(9), hero = b.target('aladdin'), shown = { whale: 'Light whale', pictures: 'Fire pictures', ribbons: 'Light ribbons' };
  b.run(1);
  for (const name of [...PARTY_TRICKS.order, PARTY_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), PARTY_CINEMATICS[name]); hero.onTap({}); b.run(4);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    b.run(PARTY_TRICKS[name].end - 4 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`); b.run(1);
  }
  b.loader.unload();
});

test('lantern-party: many boats with two to five people, clear of each other, the bridge and everything else', () => {
  assert.ok(FLEET.length >= 30);
  for (const [i, [x, z, people]] of FLEET.entries()) {
    assert.ok(people >= 2 && people <= 5 && Math.hypot(x, z) > 12 && Math.hypot(x, z) < 28.5, `boat ${i}`);
    assert.ok(z > -7 || Math.abs(x) > 3.4, `boat ${i} and the bridge`); assert.ok(Math.hypot(x - 8.8, z - 5.4) > 3.4, `boat ${i} and the magician`);
    for (const [name, p] of Object.entries(BAY)) assert.ok(Math.hypot(x - p[0], z - p[1]) > 3.2, `boat ${i} and ${name}`);
    for (const [k, [u, v]] of FLEET.slice(i + 1).entries()) assert.ok(Math.hypot(x - u, z - v) > 4.4, `boats ${i} and ${i + 1 + k}`);
  }
});

test('lantern-party: the boats stay off the ring where the camera turns, and reduced motion shows the lanterns', () => {
  const all = Object.entries(BAY);
  for (const [i, [name, p]] of all.entries()) { assert.ok(Math.hypot(...p) > 9.5, name); for (const [other, q] of all.slice(i + 1)) assert.ok(Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.9, `${name} and ${other}`); }
  const scene = new THREE.Scene(), built = FACTORIES[9].build({ THREE, scene, audio: { playCue: () => true }, reducedMotion: () => true }); built.update(1 / 60);
  assert.ok(scene.getObjectByName('Sky lanterns').visible && scene.getObjectByName('Own lantern').position.y > 12);
});
