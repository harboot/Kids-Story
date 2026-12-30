import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/columbus/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/columbus/music.js';
import { HARBOUR_POSE, HARBOUR_STEPS as S, TRICKS, TRICK_CINEMATICS, harbourGround } from '../stories/columbus/harbour-scene.js';
import { IDEA_POSE, IDEA_STEPS as IS, TRICKS as IDEA_TRICKS, TRICK_CINEMATICS as IDEA_CINEMATICS, ideaGround } from '../stories/columbus/idea-scene.js';
import { ROOM } from '../stories/columbus/chartroom.js';
import { COURT_POSE, COURT_STEPS as CS, TRICKS as COURT_TRICKS, TRICK_CINEMATICS as COURT_CINEMATICS, courtGround } from '../stories/columbus/court-scene.js';
import { HALL } from '../stories/columbus/court.js';
import { SAIL_POSE, SAIL_STEPS as PS, TRICKS as SAIL_TRICKS, TRICK_CINEMATICS as SAIL_CINEMATICS, sailGround } from '../stories/columbus/sail-scene.js';
import { PALOS_PLACES } from '../stories/columbus/sail-friends.js';
import { DECK_POSE, DECK_STEPS as DS, TRICKS as DECK_TRICKS, TRICK_CINEMATICS as DECK_CINEMATICS, deckGround } from '../stories/columbus/deck-scene.js';
import { ISLAND_POSE, ISLAND_STEPS as ISL, ISLAND_LAYOUT, TRICKS as ISLAND_TRICKS, TRICK_CINEMATICS as ISLAND_CINEMATICS, islandGround } from '../stories/columbus/island-scene.js';
import { REEF_POSE, REEF_STEPS as RS, TRICKS as REEF_TRICKS, TRICK_CINEMATICS as REEF_CINEMATICS, reefGround } from '../stories/columbus/reef-scene.js';
import { UNFAIR_POSE, UNFAIR_STEPS as US, TRICKS as UNFAIR_TRICKS, TRICK_CINEMATICS as UNFAIR_CINEMATICS, unfairGround } from '../stories/columbus/unfair-scene.js';
import { TODAY_POSE, TODAY_STEPS as TS, TRICKS as TODAY_TRICKS, TRICK_CINEMATICS as TODAY_CINEMATICS, todayGround } from '../stories/columbus/today-scene.js';
import { CHART_FOLK, COURT_FOLK, HARBOUR_FOLK, SHORE_FOLK } from '../stories/columbus/townsfolk.js';
import { HARBOUR_PLACES } from '../stories/columbus/harbour-friends.js';
import { SHORE_LAYOUT, SHORE_POSE, SHORE_STEPS as SS, TRICKS as SHORE_TRICKS, TRICK_CINEMATICS as SHORE_CINEMATICS, shoreGround } from '../stories/columbus/shore-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Christopher Columbus: Across the Ocean" (stories/columbus/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: { harbour: 'christopher', shore: 'columbus', idea: 'christopher', court: 'christopher', sail: 'christopher', deck: 'christopher', island: 'child', reef: 'guacanagari', unfair: 'child', today: 'child' }, scenery: /^(susanna|domenico|fisher|loom|wool|cat|gull|donkey|barrels|stall|ship|rowboat|lighthouse|sun|crab|shell|barrel|turtle|dolphin|surf|boat|wreck|porter|loader|sailor|netmender|fishwife|shopper|baker|runner|chaser|hauler|netman|mender|carpenter|carrier|cook|builder|brother|painter|binder|oldsailor|apprentice|helper|table|globe|candle|compass|hourglass|chest|king|queen|herald|piper|guard|watchman|scribe|lady|duchess|page|servant|fountain|dog|desk|candelabra|cooper|rigger|friar|mother|girl|santa-maria|pinta|nina|rope|anchor|hens|rodrigo|grumbler|grumpy|deckhand|carpenter|cook|shipboy|helmsman|seaweed|birds|moon|lantern|wheel|hourglass|log|dolphin|spinner|canoemaker|fisherman|gatherer|elder|friend|canoe|parrot|cotton|beads|fire|hammock|conch|ships|stranger|lantern|wreck|canoes|cargo|torch|crab|moon|family|bearer|garden|hearth|father|aunt|cousin|grandma|griller|fruit|little|drummer|dancer|uncle|drum|balloons|vendor|customer|balloonman|reader|corn|map|grill|student|worker|jogger|neighbor)$/ });
checkMergeSafety(story);
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`harbour: the cameras clear the houses, the ship and everybody else (scale ${scale})`, () => {
  for (const plan of Object.values(TRICK_CINEMATICS)) assertCameraClear(plan, harbourGround, 30, scale, HARBOUR_POSE);
});

function open(index = 0) {
  const { loader, scene } = buildScene(story.load().sceneFactories, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); }, film(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) { scene.watch.update(1 / 60); scene.update(1 / 60); } } };
}

test('harbour: a story about a great person; the ship sails in and Christopher runs to see it; twice', () => {
  assert.equal(storyMetadata.columbus.category, 'people');
  const b = open(), boy = b.find('Christopher'), ship = b.find('Sailing ship');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.1); assert.ok(ship.position.x < -14 && boy.position.x < -6, 'the ship is far off and he is at home');
    b.film(69.8);
    assert.ok(Math.abs(ship.position.x - HARBOUR_PLACES.ship[0]) < .01 && Math.hypot(boy.position.x, boy.position.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('harbour: the toy boat, the gulls and the call to the ship take turns, and all are put away', () => {
  const b = open(), hero = b.target('christopher'), shown = { boat: 'Toy boat', gulls: 'Hungry gull 1' };
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film');
  b.scene.reset();
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({}); b.run(3.5);
    for (const [other, thing] of Object.entries(shown)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 3.5 + .1); for (const thing of Object.values(shown)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
    b.run(1);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`shore: the cameras clear the sea, the village and everybody else (scale ${scale})`, () => {
  for (const plan of Object.values(SHORE_CINEMATICS)) assertCameraClear(plan, shoreGround, 30, scale, SHORE_POSE);
});

test('shore: the ship goes down, he swims to the sand with his plank, and stands in the middle; twice', () => {
  const b = open(1), man = b.find('Christopher'), plank = b.find('Plank'), wreck = b.find('Wreck hull');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(.1); const high = wreck.position.y;
    b.film(17); assert.ok(man.position.z < -9 && man.position.y < -1, 'he is far out, deep in the water');
    assert.ok(plank.position.distanceTo(man.position) < 2.5, 'holding on to the plank');
    b.film(52.8);
    assert.ok(wreck.position.y < high - 1, 'the ship has gone down');
    assert.ok(Math.hypot(man.position.x, man.position.z) < .02 && Math.abs(man.position.y) < .01 && man.rotation.x === 0);
    assert.ok(Math.hypot(plank.position.x - SHORE_LAYOUT.plank.x, plank.position.z - SHORE_LAYOUT.plank.z) < .01);
    b.scene.reset();
  }
  b.loader.unload();
});

test('shore: shaking dry, the dolphin and the plank take turns', () => {
  const b = open(1), hero = b.target('columbus');
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film');
  b.scene.reset();
  for (const name of [...SHORE_TRICKS.order, SHORE_TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), SHORE_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(b.find('Plank').position.y > 1.5, name === 'plank', name);
    b.run(SHORE_TRICKS[name].end - 2); assert.ok(b.find('Plank').position.y < .2, `${name}: the plank is back on the sand`);
  }
  b.loader.unload();
});

test('the townspeople keep busy, outside the camera ring, and stop to greet', () => {
  for (const [index, folk] of [HARBOUR_FOLK, SHORE_FOLK].entries()) {
    const b = open(index), walkers = folk.filter(entry => entry.path);
    b.run(14);
    for (const { id } of folk) { const { x, z } = b.find(id).position; assert.ok(Math.hypot(x, z) > 8.6, `${id} at ${Math.hypot(x, z).toFixed(1)}`); }
    for (const { id } of walkers) {
      const at = () => b.find(id).position.clone(), before = at(); b.run(1); assert.ok(at().distanceTo(before) > .3, `${id} walks`);
      b.target(id).onTap({}); b.run(1); const stopped = at(); b.run(.5); assert.ok(at().distanceTo(stopped) < .05, `${id} stops to greet`);
      b.run(4); const on = at(); b.run(1); assert.ok(at().distanceTo(on) > .3, `${id} walks on`);
    }
    b.loader.unload();
  }
});

for (const scale of [1, PORTRAIT_SCALE]) test(`idea: the cameras stay inside the chart room (scale ${scale})`, () => {
  for (const plan of Object.values(IDEA_CINEMATICS)) assertCameraClear(plan, ideaGround, ROOM.front + 4, scale, IDEA_POSE);
});

test('idea: the helpers are busy, he ends at the table, and the globe, the route and the dream take turns', () => {
  const b = open(2), hero = b.target('christopher'), seen = { globe: 'Globe ship', route: 'Route ship', dream: 'Dream ship' };
  b.scene.watch.start(); assert.equal(hero.cinematic(), null, 'not during the film');
  b.scene.reset();
  assert.ok(Math.hypot(hero.object.position.x, hero.object.position.z) < .02);
  assert.ok(CHART_FOLK.every(({ id }) => b.find(id) && b.find(id).position.z < 2.5), 'nobody stands in the open front');
  for (const name of IDEA_TRICKS.order) {
    assert.equal(hero.cinematic(), IDEA_CINEMATICS[name]); hero.onTap({}); b.run(3.5);
    for (const [other, thing] of Object.entries(seen)) assert.equal(b.find(thing).visible, other === name, `${name}: ${thing}`);
    b.run(IDEA_TRICKS[name].end - 2.5);
    for (const thing of Object.values(seen)) assert.ok(!b.find(thing).visible, `${name}: ${thing} is put away`);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`court: the cameras stay inside the great hall (scale ${scale})`, () => {
  for (const plan of Object.values(COURT_CINEMATICS)) assertCameraClear(plan, courtGround, HALL.front + 4, scale, COURT_POSE);
});

test('court: no, then yes; the bow, the agreement and the fanfare take turns', () => {
  const b = open(3), hero = b.target('christopher'), queen = b.find('Queen Isabella'), agreement = b.find('Agreement');
  for (let play = 0; play < 2; play++) {
    b.scene.watch.start(); b.film(69.9); b.scene.reset();
    assert.ok(Math.hypot(hero.object.position.x, hero.object.position.z) < .02 && Math.abs(queen.position.y - .42) < .01);
    assert.ok(COURT_FOLK.every(({ id }) => b.find(id).position.z < 2.5) && !agreement.visible);
    b.scene.reset();
  }
  for (const name of COURT_TRICKS.order) {
    assert.equal(hero.cinematic(), COURT_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(agreement.visible, name === 'scroll', name);
    b.run(COURT_TRICKS[name].end - 2);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`sail: the cameras clear the ships, the town and everybody (scale ${scale})`, () => {
  for (const plan of Object.values(SAIL_CINEMATICS)) assertCameraClear(plan, sailGround, 30, scale, SAIL_POSE);
});

test('sail: the sails open and three ships set out; the sign, the compass and the farewell take turns', () => {
  const b = open(4), hero = b.target('christopher'), sails = () => b.scene.scene.getObjectByName('Santa Maria').getObjectByName('Sails'), ship = () => b.find('Santa Maria');
  b.scene.watch.start(); b.film(.1); assert.ok(sails().scale.y < .2 && Math.abs(ship().position.z - PALOS_PLACES['santa-maria'][1]) < .01, 'furled, at anchor');
  b.film(69.8); b.scene.reset();
  assert.ok(sails().scale.y > .99 && ship().position.z < PALOS_PLACES['santa-maria'][1] - 3.9 && Math.hypot(hero.object.position.x, hero.object.position.z) < .02);
  for (const name of SAIL_TRICKS.order) {
    assert.equal(hero.cinematic(), SAIL_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(b.find('West arrow').visible, name === 'compass', name);
    assert.equal(sails().scale.y < .5, name === 'signal', name);
    b.run(SAIL_TRICKS[name].end - 2);
    assert.ok(sails().scale.y > .99 && !b.find('Hand compass').visible);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`deck: the cameras clear the masts and the crew (scale ${scale})`, () => {
  for (const plan of Object.values(DECK_CINEMATICS)) assertCameraClear(plan, deckGround, 30, scale, DECK_POSE);
});

test('deck: evening turns to night and land is sighted; the crew, the star and the log take turns', () => {
  const b = open(5), hero = b.target('christopher'), stars = () => b.find('Stars'), land = () => b.find('Far shore');
  b.scene.watch.start(); b.film(1); assert.ok(!stars().visible && !land().visible, 'evening, only sea');
  b.film(68.9); b.scene.reset();
  assert.ok(stars().visible && land().visible && Math.hypot(hero.object.position.x, hero.object.position.z) < .02);
  for (const name of DECK_TRICKS.order) {
    assert.equal(hero.cinematic(), DECK_CINEMATICS[name]); hero.onTap({}); b.run(3);
    assert.equal(b.find('North Star').visible, name === 'star', name);
    b.run(DECK_TRICKS[name].end - 2);
    assert.ok(!b.find('North Star').visible);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`island: the cameras clear the village and the people (scale ${scale})`, () => {
  for (const plan of Object.values(ISLAND_CINEMATICS)) assertCameraClear(plan, islandGround, 30, scale, ISLAND_POSE);
});

test('island: the child is the hero, the strangers come ashore; the parrot, the cotton and the beads take turns', () => {
  const b = open(6), hero = b.target('child'), stranger = b.target('stranger');
  b.scene.watch.start(); b.film(.1); assert.ok(stranger.object.position.z < -8, 'still at the water');
  b.film(69.8); b.scene.reset();
  assert.ok(Math.hypot(stranger.object.position.x - ISLAND_LAYOUT.meet.x, stranger.object.position.z - ISLAND_LAYOUT.meet.z) < .05 && Math.hypot(hero.object.position.x, hero.object.position.z) < .02);
  const gifts = { parrot: 'Flying parrot', cotton: 'Cotton ball', beads: 'Bead string' };
  for (const name of ISLAND_TRICKS.order) {
    assert.equal(hero.cinematic(), ISLAND_CINEMATICS[name]); hero.onTap({}); b.run(3);
    for (const [trick, object] of Object.entries(gifts)) assert.equal(b.find(object).visible, trick === name, `${name}: ${object}`);
    b.run(ISLAND_TRICKS[name].end - 2);
    assert.ok(Object.values(gifts).every(object => !b.find(object).visible));
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`reef: the cameras clear the beach, the cargo and the people (scale ${scale})`, () => {
  for (const plan of Object.values(REEF_CINEMATICS)) assertCameraClear(plan, reefGround, 30, scale, REEF_POSE);
});

test('reef: the ship leans and the cargo is saved; the canoes, the cargo and the greeting take turns', () => {
  const b = open(7), hero = b.target('guacanagari'), hull = () => b.find('Wreck hull'), cargo = () => { let shown = 0; b.find('Saved cargo').traverse(part => { if (part.name === 'Cargo piece' && part.visible) shown++; }); return shown; };
  b.scene.watch.start(); b.film(.2); assert.ok(Math.abs(hull().rotation.z) < .03 && cargo() === 0, 'still upright, nothing ashore');
  b.film(69.7); b.scene.reset();
  assert.ok(hull().rotation.z > .1 && cargo() === 6 && Math.hypot(hero.object.position.x, hero.object.position.z) < .02);
  for (const name of REEF_TRICKS.order) {
    assert.equal(hero.cinematic(), REEF_CINEMATICS[name]); hero.onTap({}); b.run(2.4);
    assert.equal(cargo() < 6, name === 'cargo', name);
    b.run(REEF_TRICKS[name].end - 1.4);
    assert.equal(cargo(), 6);
  }
  b.loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`unfair: the cameras clear the village in the rain (scale ${scale})`, () => {
  for (const plan of Object.values(UNFAIR_CINEMATICS)) assertCameraClear(plan, unfairGround, 30, scale, UNFAIR_POSE);
});

test('unfair: quiet and without a cheer; the child and mother hold each other; three gentle moments take turns', () => {
  const heard = [], { loader, scene } = buildScene(story.load().sceneFactories, 8, { playCue: cue => heard.push(cue) });
  const run = seconds => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
  const target = id => scene.tapTargets.find(entry => entry.id === id), hero = target('child');
  assert.ok(!target('columbus') && !target('stranger'), 'no one from the ships is here');
  scene.watch.start(); scene.reset();
  assert.ok(Math.hypot(hero.object.position.x, hero.object.position.z) < .02);
  for (const name of UNFAIR_TRICKS.order) {
    assert.equal(hero.cinematic(), UNFAIR_CINEMATICS[name]); hero.onTap({}); run(UNFAIR_TRICKS[name].end + 1);
    assert.ok(Math.hypot(hero.object.position.x, hero.object.position.z) < .02, name);
  }
  target('family').onTap({}); target('elder').onTap({});
  assert.ok(!heard.some(cue => /cheer/i.test(JSON.stringify(cue))));
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`today: the cameras clear the beach and the family (scale ${scale})`, () => {
  for (const plan of Object.values(TODAY_CINEMATICS)) assertCameraClear(plan, todayGround, 30, scale, TODAY_POSE);
});

test('today: the dancers go round the drum; the dance, the old words and the map take turns', () => {
  const b = open(9), hero = b.target('child'), dancer = () => b.target('dancer').object.position;
  b.scene.watch.start(); b.scene.reset();
  assert.ok(Math.hypot(hero.object.position.x, hero.object.position.z) < .02);
  const from = dancer().clone(); b.run(3);
  assert.ok(dancer().distanceTo(from) > 1, 'the dancers go round');
  assert.equal(b.find('Batu ball'), undefined);
  for (const name of TODAY_TRICKS.order) {
    assert.equal(hero.cinematic(), TODAY_CINEMATICS[name]); hero.onTap({});
    b.run(TODAY_TRICKS[name].end + 1);
    assert.ok(Math.hypot(hero.object.position.x, hero.object.position.z) < .02, name);
  }
  b.loader.unload();
});


test('Columbus harbour and shore Watch integration', () => {
  for (const index of [0, 1]) {
    const b = open(index), film = b.scene.watch;
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    film.start();
    assert.equal(film.playing, true);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(b.scene.tapTargets.length > 0);
    b.loader.unload();
  }
});


test('Columbus idea and court Watch integration', () => {
  for (const index of [2, 3]) {
    const b = open(index), film = b.scene.watch, hero = b.target('christopher');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});


test('Columbus sail and deck Watch integration', () => {
  for (const index of [4, 5]) {
    const b = open(index), film = b.scene.watch, hero = b.target('christopher');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});


test('Columbus island and reef Watch integration', () => {
  for (const [index, id] of [[6, 'child'], [7, 'guacanagari']]) {
    const b = open(index), film = b.scene.watch, hero = b.target(id);
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});


test('Columbus unfair and today Watch integration', () => {
  for (const index of [8, 9]) {
    const b = open(index), film = b.scene.watch, hero = b.target('child');
    assert.equal(film.duration, 70);
    assert.equal(film.playing, false);
    assert.equal(film.shots.length, 7);
    assert.equal(film.captionTimes.length, 7);
    assert.ok(hero.cinematic());
    film.start();
    assert.equal(film.playing, true);
    assert.equal(hero.cinematic(), null);
    b.scene.reset();
    assert.equal(film.playing, false);
    assert.ok(hero.cinematic());
    b.loader.unload();
  }
});
