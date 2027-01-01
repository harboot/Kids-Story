import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/rapunzel/index.js';
import { SOUNDS } from '../stories/rapunzel/audio.js';
import { GARDEN_CLOSEUPS, GARDEN_LAYOUT, GARDEN_POSE, GARDEN_STEPS, STERN_REPLAY, gardenSceneGround } from '../stories/rapunzel/garden-scene.js';
import { CLIMBED, SING_REPLAY, TOWER_CLOSEUPS, TOWER_LAYOUT, TOWER_POSE, TOWER_STEPS, towerSceneGround } from '../stories/rapunzel/tower-scene.js';
import { LISTEN_REPLAY, SONG_CLOSEUPS, SONG_LAYOUT, SONG_POSE, SONG_STEPS, songGround } from '../stories/rapunzel/song-scene.js';
import { CLIMB_CLOSEUPS, CLIMB_LAYOUT, CLIMB_POSE, CLIMB_REPLAY, CLIMB_STEPS, PRINCE_CLIMBED, climbGround } from '../stories/rapunzel/climb-scene.js';
import { FRIEND_CLOSEUPS, FRIEND_LAYOUT, FRIEND_POSE, FRIEND_STEPS, RUNGS, WEAVE_REPLAY, friendGround } from '../stories/rapunzel/friend-scene.js';
import { SCISSORS_REPLAY, SNIP_CLOSEUPS, SNIP_POSE, SNIP_STEPS, snipGround } from '../stories/rapunzel/snip-scene.js';
import { AWAY_CLOSEUPS, AWAY_LAYOUT, AWAY_POSE, AWAY_STEPS, EVENING_SONG_REPLAY, SING_YAW, awayGround } from '../stories/rapunzel/away-scene.js';
import { FALL_CLOSEUPS, FALL_LAYOUT, FALL_POSE, FALL_STEPS, FEEL_REPLAY, LOST_YAW, TOP_CLIMB, fallGround } from '../stories/rapunzel/fall-scene.js';
import { FOUND_CLOSEUPS, FOUND_LAYOUT, FOUND_POSE, FOUND_STEPS, RIDE_YAW, TEARS_REPLAY, foundGround } from '../stories/rapunzel/found-scene.js';
import { HOME_CLOSEUPS, DANCE_REPLAY, HOME_LAYOUT, HOME_POSE, HOME_REST, HOME_STEPS, homeGround } from '../stories/rapunzel/home-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';


const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
// Plays a scene's film on to the moment it shows story time `time`.
const watchTo = (scene, clock, map, time) => {
  const i = Math.max(1, map.findIndex(([, story]) => story >= time)), [a, from] = map[i - 1], [b, to] = map[i];
  for (const end = a + (b - a) * (time - from) / (to - from) + .02; clock.t < end; clock.t += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); }
};
// Runs a scene's opening on to `time` seconds from its start (`clock` keeps the time so far).
const runTo = (scene, clock, time) => { run(scene, time - clock.t); clock.t = Math.round(time * 60) / 60; };

checkScaleAndTempo(story, { scenery: /^(rapunzel-bed|scarecrow|wall-cat|well|garden-gate|bird-nest|squirrel|mushroom-ring|stone-tower|rabbit|ducks|stream-fish|wild-flowers|flowering-bush|owl|moon|fireflies|silk-spool|candle|spinning-wheel|bookshelf|sparrow|cut-braid|silk-ladder|thorn-bush|prince-cap|sheep|valley-well|evening-flowers|party-lanterns|party-table|rapunzel-cottage)$/ });
checkMergeSafety(story);

for (const scale of [1, PORTRAIT_SCALE]) test(`Garden cameras clear the walls, cottage and hedge at scale ${scale}`, () => {
  for (const plan of [STERN_REPLAY, ...Object.values(GARDEN_CLOSEUPS)]) assertCameraClear(plan, gardenSceneGround, 30, scale, GARDEN_POSE);
});

test('Father climbs the wall and picks the leaves, Dame Gothel steps out and folds her arms, and he bows', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('garden'), { playCue: cue => cues.push(cue) });
  scene.watch.start();
  assert.equal(at('garden'), 0);
  const father = scene.scene.getObjectByName('Father');
  const gothel = scene.scene.getObjectByName('Dame Gothel');
  const bundle = scene.scene.getObjectByName('Bundle of rapunzel leaves');
  assert.ok(scene.scene.getObjectByName('Thatched cottage') && scene.scene.getObjectByName('Witch’s stone house'));
  assert.equal(gothel.visible, false, 'the witch waits out of sight behind the hedge');
  assert.equal(bundle.visible, false);
  const clock = { t: 0 }, SCRIPT = [[0, 0], [GARDEN_STEPS.settle, GARDEN_STEPS.settle]]; // the film's own seconds
  watchTo(scene, clock, SCRIPT, GARDEN_STEPS.peek[0]);
  assert.ok(father.position.y > .9, 'Father is up on the wall');
  assert.ok(cues.includes(SOUNDS.longing) && cues.includes(SOUNDS.climb));
  watchTo(scene, clock, SCRIPT, GARDEN_STEPS.pick[1]);
  assert.ok(Math.abs(father.position.y) < 1e-6);
  assert.ok(father.position.z < -2, 'he is inside the garden');
  assert.ok(bundle.visible, 'he holds the leaves');
  watchTo(scene, clock, SCRIPT, GARDEN_STEPS.stern[0] + .8);
  assert.ok(gothel.visible);
  const spot = GARDEN_LAYOUT.gothel.path.at(-1);
  assert.ok(Math.hypot(gothel.position.x - spot[0], gothel.position.z - spot[2]) < .3, 'she stands before him');
  assert.ok(cues.includes(SOUNDS.caught));
  watchTo(scene, clock, SCRIPT, GARDEN_STEPS.leave[1]);
  assert.ok(father.position.z > -1.2, 'she lets him go out through the gate');
  const [baby, carried] = ['Baby girl', 'Baby girl with the witch'].map(name => scene.scene.getObjectByName(name));
  watchTo(scene, clock, SCRIPT, GARDEN_STEPS.rock[0] + 2);
  assert.ok(baby.visible && !carried.visible && !gothel.visible, 'a baby girl is born');
  watchTo(scene, clock, SCRIPT, GARDEN_STEPS.carry[1]);
  assert.ok(carried.visible && gothel.visible && !baby.visible, 'the witch carries her away');
  watchTo(scene, clock, SCRIPT, GARDEN_STEPS.settle - .1);
  scene.reset();
  run(scene, 1);
  assert.ok(cues.includes(SOUNDS.sorry));
  const target = scene.tapTargets.find(entry => entry.id === 'gothel');
  assert.ok(target.cinematic(), 'her story tap has a close-up');
  target.onTap();
  assert.equal(target.cinematic(), null, 'every other tap is a plain reaction');
  scene.reset();
  assert.equal(gothel.visible, true, 'at rest the story is over');
  assert.ok(Math.abs(father.position.y) < 1e-6);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Tower cameras clear the tower and the pines at scale ${scale}`, () => {
  for (const plan of [SING_REPLAY, ...Object.values(TOWER_CLOSEUPS)]) assertCameraClear(plan, towerSceneGround, 30, scale, TOWER_POSE);
});

test('Dame Gothel calls up, the braid tumbles to the ground, and she starts to climb', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('tower'), { playCue: cue => cues.push(cue) });
  scene.watch.start();
  assert.equal(at('tower'), 1);
  const links = scene.scene.getObjectsByProperty('name', 'Braid link');
  const shown = () => links.filter(link => link.visible).length;
  const gothel = scene.scene.getObjectByName('Dame Gothel');
  const coil = scene.scene.getObjectByName('Braid coil');
  assert.ok(scene.scene.getObjectByName('Stone tower'));
  assert.equal(shown(), 0, 'the braid starts coiled up');
  assert.ok(coil.visible);
  const clock = { t: 0 }, SCRIPT = [[0, 0], [TOWER_STEPS.settle, TOWER_STEPS.settle]]; // the film's own seconds
  watchTo(scene, clock, SCRIPT, TOWER_STEPS.fall[0] + 3);
  assert.ok(shown() > 3 && shown() < links.length, 'the braid is on its way down');
  assert.equal(coil.visible, false);
  assert.ok(cues.includes(SOUNDS.call) && cues.includes(SOUNDS.braid));
  watchTo(scene, clock, SCRIPT, TOWER_STEPS.climb[0]);
  assert.equal(shown(), links.length, 'it reaches the ground');
  const foot = TOWER_LAYOUT.gothel.braid;
  assert.ok(Math.hypot(gothel.position.x - foot[0], gothel.position.z - foot[2]) < .05, 'she stands at the braid');
  watchTo(scene, clock, SCRIPT, TOWER_STEPS.climb[1] - .2);
  assert.ok(gothel.position.y > 3.5, 'she climbs high');
  watchTo(scene, clock, SCRIPT, TOWER_STEPS.warn[1]);
  assert.ok(gothel.position.y > 7.5 && shown() === 0, 'she stands at the window and the braid is pulled up');
  watchTo(scene, clock, SCRIPT, TOWER_STEPS.settle - .1);
  assert.equal(gothel.visible, false, 'Rapunzel is alone again');
  scene.reset();
  run(scene, 1);
  assert.ok(Math.abs(gothel.position.y - CLIMBED) < 1e-6, 'she has started to climb');
  const target = scene.tapTargets.find(entry => entry.id === 'rapunzel');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 2);
  scene.reset();
  assert.equal(shown(), links.length, 'at rest the braid hangs');
  assert.ok(Math.abs(gothel.position.y - CLIMBED) < 1e-6);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Song cameras clear the bridge and trees at scale ${scale}`, () => {
  for (const plan of [LISTEN_REPLAY, ...Object.values(SONG_CLOSEUPS)]) assertCameraClear(plan, songGround, 30, scale, SONG_POSE);
});

test('The prince rides over the bridge, stops to listen, and turns his horse toward the song', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('song'), { playCue: cue => cues.push(cue) });
  assert.equal(at('song'), 2);
  const horse = scene.scene.getObjectByName('Prince’s horse');
  const prince = scene.scene.getObjectByName('Prince');
  assert.equal(prince.parent.name, 'Saddle', 'the prince sits in the saddle');
  assert.ok(scene.scene.getObjectByName('Stone bridge'));
  const clock = { t: 0 }, SCRIPT = [[0, 0], [SONG_STEPS.settle, SONG_STEPS.settle]]; // the film's own seconds
  scene.watch.start();
  let highest = 0;
  for (let t = 7; t < SONG_STEPS.ride[1]; t += .25) { watchTo(scene, clock, SCRIPT, t); highest = Math.max(highest, horse.position.y); }
  assert.ok(highest > .6, 'the horse goes over the humped bridge');
  watchTo(scene, clock, SCRIPT, (SONG_STEPS.listen[0] + SONG_STEPS.listen[1]) / 2);
  assert.ok(Math.abs(horse.position.z - SONG_LAYOUT.stop[1]) < 1e-6, 'he has stopped on the near bank');
  assert.ok(scene.scene.getObjectsByProperty('name', 'Song note').some(note => note.visible), 'song notes drift in');
  assert.ok(cues.includes(SOUNDS.hooves) && cues.includes(SOUNDS.sing));
  watchTo(scene, clock, SCRIPT, SONG_STEPS.leave[0]);
  assert.ok(Math.abs(horse.rotation.y - SONG_LAYOUT.turnedYaw) < .1, 'he turns toward the song');
  watchTo(scene, clock, SCRIPT, SONG_STEPS.settle - .1);
  assert.ok(horse.position.x > 6, 'and rides off toward the tower');
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'prince');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.equal(horse.position.z, SONG_LAYOUT.turned[1]);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Climb cameras clear the tower and the pines at scale ${scale}`, () => {
  for (const plan of [CLIMB_REPLAY, ...Object.values(CLIMB_CLOSEUPS)]) assertCameraClear(plan, climbGround, 30, scale, CLIMB_POSE);
});

test('The witch walks off, the prince peeks and calls, the braid comes down, and he climbs', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('climb'), { playCue: cue => cues.push(cue) });
  assert.equal(at('climb'), 3);
  const links = scene.scene.getObjectsByProperty('name', 'Braid link');
  const shown = () => links.filter(link => link.visible).length;
  const prince = scene.scene.getObjectByName('Prince');
  const gothel = scene.scene.getObjectByName('Dame Gothel');
  assert.equal(shown(), links.length, 'at rest the braid hangs for him');
  assert.equal(gothel.visible, false, 'at rest the witch has gone');
  const clock = { t: 0 }, SCRIPT = [[0, 0], [CLIMB_STEPS.settle, CLIMB_STEPS.settle]]; // the film's own seconds
  scene.watch.start();
  assert.ok(gothel.visible);
  watchTo(scene, clock, SCRIPT, CLIMB_STEPS.call[0] + .3);
  assert.equal(shown(), 0, 'Rapunzel has pulled it up');
  assert.equal(gothel.visible, false, 'the witch has gone');
  const call = CLIMB_LAYOUT.prince.call;
  assert.ok(Math.hypot(prince.position.x - call[0], prince.position.z - call[2]) < .05, 'the prince calls from the clearing');
  watchTo(scene, clock, SCRIPT, CLIMB_STEPS.climb[0]);
  assert.equal(shown(), links.length, 'the braid comes down for him');
  assert.ok(cues.includes(SOUNDS.call) && cues.includes(SOUNDS.braid));
  watchTo(scene, clock, SCRIPT, CLIMB_STEPS.climb[1]);
  assert.ok(prince.position.y > 4, 'he climbs high');
  watchTo(scene, clock, SCRIPT, CLIMB_STEPS.settle - .1);
  assert.ok(prince.position.y > 6.5, 'and comes up to the window');
  scene.reset();
  assert.equal(prince.position.y, PRINCE_CLIMBED, 'at rest he hangs on the braid');
  const target = scene.tapTargets.find(entry => entry.id === 'prince');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 2);
  assert.ok(prince.position.y > PRINCE_CLIMBED + .1, 'he climbs a little higher on his story tap');
  scene.reset();
  assert.equal(prince.position.y, PRINCE_CLIMBED);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Tower room cameras stay inside the walls at scale ${scale}`, () => {
  for (const plan of [WEAVE_REPLAY, ...Object.values(FRIEND_CLOSEUPS)]) assertCameraClear(plan, friendGround, 30, scale, FRIEND_POSE);
});

test('The prince climbs in, Rapunzel is startled then smiles, takes the silk and weaves the ladder', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('friend'), { playCue: cue => cues.push(cue) });
  assert.equal(at('friend'), 4);
  const prince = scene.scene.getObjectByName('Prince');
  const spool = scene.scene.getObjectByName('Silk spool');
  const rungs = scene.scene.getObjectsByProperty('name', 'Ladder rung');
  const shown = () => rungs.filter(rung => rung.visible).length;
  assert.ok(scene.scene.getObjectByName('Tower room') && scene.scene.getObjectByName('Long braid'));
  const clock = { t: 0 }, SCRIPT = [[0, 0], [FRIEND_STEPS.settle, FRIEND_STEPS.settle]]; // the film's own seconds
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(prince.position.y < 0, 'he starts below the window, outside');
  assert.equal(shown(), RUNGS.before);
  watchTo(scene, clock, SCRIPT, FRIEND_STEPS.startle[1]);
  assert.ok(Math.abs(prince.position.z - FRIEND_LAYOUT.prince.inside[2]) < 1e-6, 'he is in the room');
  assert.ok(cues.includes(SOUNDS.gasp));
  watchTo(scene, clock, SCRIPT, FRIEND_STEPS.gift[1]);
  let holder = spool.parent; while (holder && !['Rapunzel', 'Prince'].includes(holder.name)) holder = holder.parent;
  assert.equal(holder.name, 'Rapunzel', 'she has the silk');
  watchTo(scene, clock, SCRIPT, FRIEND_STEPS.settle - .1);
  assert.equal(shown(), RUNGS.after, 'the ladder has grown');
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'rapunzel');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 3);
  assert.equal(shown(), RUNGS.after + 1, 'her story tap weaves another rung');
  scene.reset();
  assert.equal(shown(), RUNGS.after);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Daytime room cameras stay inside the walls at scale ${scale}`, () => {
  for (const plan of [SCISSORS_REPLAY, ...Object.values(SNIP_CLOSEUPS)]) assertCameraClear(plan, snipGround, 30, scale, SNIP_POSE);
});

test('Rapunzel lets it slip, the witch frowns at the ladder and snips off the long braid', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('snip'), { playCue: cue => cues.push(cue) });
  assert.equal(at('snip'), 5);
  const longBraid = scene.scene.getObjectByName('Long braid');
  const fallen = scene.scene.getObjectByName('Cut braid');
  const scissors = scene.scene.getObjectByName('Big scissors');
  const clock = { t: 0 }, SCRIPT = [[0, 0], [SNIP_STEPS.settle, SNIP_STEPS.settle]]; // the film's own seconds
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(longBraid.visible && !fallen.visible && !scissors.visible);
  watchTo(scene, clock, SCRIPT, SNIP_STEPS.cut - .5);
  assert.ok(scissors.visible, 'the witch has her scissors out');
  assert.ok(cues.includes(SOUNDS.gasp) && cues.includes(SOUNDS.caught));
  watchTo(scene, clock, SCRIPT, SNIP_STEPS.sad[0]);
  assert.ok(!longBraid.visible && fallen.visible, 'the braid lies on the floor');
  assert.ok(Math.abs(fallen.position.y) < 1e-6);
  assert.ok(cues.includes(SOUNDS.snip));
  watchTo(scene, clock, SCRIPT, SNIP_STEPS.settle - .1);
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'gothel');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 1);
  assert.ok(scissors.visible, 'her story tap snaps the scissors again');
  scene.reset();
  assert.ok(!longBraid.visible && fallen.visible);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Far valley cameras clear the cottage, well and trees at scale ${scale}`, () => {
  for (const plan of [EVENING_SONG_REPLAY, ...Object.values(AWAY_CLOSEUPS)]) assertCameraClear(plan, awayGround, 30, scale, AWAY_POSE);
});

test('Rapunzel walks into the empty valley, builds her home, a sparrow lands on her hand, and she sings', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('away'), { playCue: cue => cues.push(cue) });
  assert.equal(at('away'), 6, 'right after the witch sends her away');
  const find = name => scene.scene.getObjectByName(name);
  const rapunzel = find('Rapunzel'), sparrow = find('Sparrow'), bud = find('Evening bloom');
  const [walls, roof, trim] = ['Cottage walls', 'Cottage roof', 'Cottage trim'].map(find);
  assert.equal(find('Long braid'), undefined, 'her hair is short');
  assert.equal(find('Sheep'), undefined, 'the valley is quiet');
  const clock = { t: 0 }, SCRIPT = [[0, 0], [AWAY_STEPS.settle, AWAY_STEPS.settle]]; // the film's own seconds
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(!walls.visible && !roof.visible && !trim.visible, 'there is no house yet');
  assert.ok(find('Bundle').visible && !find('Mallet').visible);
  const isAt = spot => Math.hypot(rapunzel.position.x - spot[0], rapunzel.position.z - spot[2]) < 1e-6;
  watchTo(scene, clock, SCRIPT, AWAY_STEPS.look[0] + .3);
  assert.ok(isAt(AWAY_LAYOUT.stop), 'she stops in the meadow');
  watchTo(scene, clock, SCRIPT, AWAY_STEPS.roof[0] + 1);
  assert.ok(isAt(AWAY_LAYOUT.work) && find('Mallet').visible, 'she builds');
  assert.ok(walls.visible && roof.visible && !trim.visible, 'the walls stand and the roof comes on');
  assert.ok(cues.includes(SOUNDS.hammer));
  watchTo(scene, clock, SCRIPT, AWAY_STEPS.trim[1] + .1);
  assert.ok(trim.visible && trim.scale.x === 1 && roof.position.y === 0, 'her home is ready');
  assert.equal(sparrow.visible, false);
  const closed = bud.scale.x;
  watchTo(scene, clock, SCRIPT, AWAY_STEPS.settle - .1);
  const hand = rapunzel.getObjectByName('Rapunzel’s hand').getWorldPosition(sparrow.position.clone());
  assert.ok(sparrow.visible && sparrow.position.distanceTo(hand) < .1, 'the sparrow sits on her hand');
  assert.ok(bud.scale.x > closed * 2, 'the flowers have opened to her song');
  assert.ok(isAt(AWAY_LAYOUT.sing) && Math.abs(rapunzel.rotation.y - SING_YAW) < 1e-6);
  assert.ok(cues.includes(SOUNDS.sing) && cues.includes(SOUNDS.chirp));
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'rapunzel');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 6);
  target.onTap();
  run(scene, 1);
  assert.ok(cues.includes(SOUNDS.breeze) && find('Short lock').rotation.x > .4, 'the wind blows through her short hair');
  scene.reset();
  assert.ok(walls.visible && sparrow.visible && isAt(AWAY_LAYOUT.sing));
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Windy night cameras clear the tower, bush and pines at scale ${scale}`, () => {
  for (const plan of [FEEL_REPLAY, ...Object.values(FALL_CLOSEUPS)]) assertCameraClear(plan, fallGround, 30, scale, FALL_POSE);
});

test('The prince climbs, the witch leans out, he drops softly into the bush, and stands with his eyes shut', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('fall'), { playCue: cue => cues.push(cue) });
  assert.equal(at('fall'), 7);
  const prince = scene.scene.getObjectByName('Prince');
  const gothel = scene.scene.getObjectByName('Dame Gothel');
  const cap = scene.scene.getObjectByName('Prince’s hat');
  let backZ;
  const clock = { t: 0 }, SCRIPT = [[0, 0], [FALL_STEPS.settle, FALL_STEPS.settle]]; // the film's own seconds
  scene.watch.start();
  scene.update(1 / 60);
  backZ = gothel.position.z;
  watchTo(scene, clock, SCRIPT, FALL_STEPS.reveal[0]);
  assert.ok(prince.position.y > TOP_CLIMB - .2, 'he has climbed high');
  let parent = cap.parent; while (parent && parent.name !== 'Prince') parent = parent.parent;
  assert.ok(parent, 'his cap is on his head');
  watchTo(scene, clock, SCRIPT, FALL_STEPS.drop[0]);
  assert.ok(gothel.position.z > backZ + .5, 'the witch has stepped to the window');
  assert.ok(cues.includes(SOUNDS.caught));
  watchTo(scene, clock, SCRIPT, FALL_STEPS.feel[0]);
  const landed = FALL_LAYOUT.prince.landed;
  assert.ok(Math.abs(prince.position.y) < 1e-6 && Math.hypot(prince.position.x - landed[0], prince.position.z - landed[2]) < 1e-6, 'he is down by the bush');
  assert.equal(cap.parent, scene.scene, 'his cap has flown off');
  watchTo(scene, clock, SCRIPT, FALL_STEPS.settle - .1);
  assert.ok(prince.position.z > FALL_LAYOUT.prince.wander[2] + 2, 'he wanders off');
  scene.reset();
  assert.ok(Math.abs(prince.rotation.y - LOST_YAW) < 1e-6);
  const target = scene.tapTargets.find(entry => entry.id === 'prince');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(gothel.position.z > backZ + .5);
  assert.equal(cap.parent, scene.scene);
  loader.unload();
});

for (const scale of [1, PORTRAIT_SCALE]) test(`Valley cameras clear the cottage and trees at scale ${scale}`, () => {
  for (const plan of [TEARS_REPLAY, ...Object.values(FOUND_CLOSEUPS)]) assertCameraClear(plan, foundGround, 30, scale, FOUND_POSE);
});

test('The prince walks with eyes shut, Rapunzel runs to hug him, her tears sparkle and he can see', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('found'), { playCue: cue => cues.push(cue) });
  assert.equal(at('found'), 8);
  const prince = scene.scene.getObjectByName('Prince');
  const rapunzel = scene.scene.getObjectByName('Rapunzel');
  const horse = scene.scene.getObjectByName('Prince’s horse');
  assert.equal(scene.scene.getObjectByName('Long braid'), undefined, 'her hair is short now');
  const clock = { t: 0 }, SCRIPT = [[0, 0], [S8.settle, S8.settle]]; // the film's own seconds
  scene.watch.start();
  scene.update(1 / 60);
  watchTo(scene, clock, SCRIPT, S8.hear[0]);
  const heard = FOUND_LAYOUT.prince.heard;
  assert.ok(Math.hypot(prince.position.x - heard[0], prince.position.z - heard[2]) < 1e-6, 'he has stopped to listen');
  watchTo(scene, clock, SCRIPT, S8.toward[1] + .1);
  const met = FOUND_LAYOUT.prince.met;
  assert.ok(Math.hypot(prince.position.x - met[0], prince.position.z - met[2]) < 1e-6, 'he has gone toward the voice');
  assert.equal(horse.visible, false);
  watchTo(scene, clock, SCRIPT, S8.run[1] + .1);
  const her = FOUND_LAYOUT.rapunzel.met;
  assert.ok(Math.hypot(rapunzel.position.x - her[0], rapunzel.position.z - her[2]) < 1e-6, 'she has run to him');
  assert.ok(cues.includes(SOUNDS.sing));
  watchTo(scene, clock, SCRIPT, S8.see + .2);
  assert.ok(cues.includes(SOUNDS.tears) && cues.includes(SOUNDS.joy));
  watchTo(scene, clock, SCRIPT, S8.settle - .1);
  const saddle = scene.scene.getObjectByName('Saddle');
  assert.ok(horse.position.z > 3 && prince.parent === saddle && rapunzel.parent === saddle, 'they ride off over the meadow');
  scene.reset();
  assert.ok(horse.visible && Math.hypot(horse.position.x - FOUND_LAYOUT.horse.home[0], horse.position.z - FOUND_LAYOUT.horse.home[2]) < 1e-6);
  assert.ok(Math.abs(horse.rotation.y - RIDE_YAW) < 1e-6);
  assert.ok(prince.parent === saddle && rapunzel.parent === saddle, 'both ride in the saddle');
  const target = scene.tapTargets.find(entry => entry.id === 'rapunzel');
  assert.ok(target.cinematic());
  target.onTap();
  scene.watch.start();
  scene.update(1 / 60);
  assert.equal(horse.visible, false);
  assert.ok(prince.parent === scene.scene && rapunzel.parent === scene.scene, 'the film starts with them on the grass');
  loader.unload();
});
const S8 = FOUND_STEPS;

for (const scale of [1, PORTRAIT_SCALE]) test(`Lantern garden cameras clear the cottage, well and posts at scale ${scale}`, () => {
  for (const plan of [DANCE_REPLAY, ...Object.values(HOME_CLOSEUPS)]) assertCameraClear(plan, homeGround, 30, scale, HOME_POSE);
});

test('Rapunzel and the prince ride home, her parents hug her, the lanterns light, and they dance', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('home'), { playCue: cue => cues.push(cue) });
  assert.equal(at('home'), 9, 'the last scene before the reading page');
  const find = name => scene.scene.getObjectByName(name);
  const people = Object.fromEntries(['Rapunzel', 'Prince', 'Mother', 'Father'].map(name => [name.toLowerCase(), find(name)]));
  const saddle = find('Saddle'), glow = find('Lantern glow'), lampLight = find('Lantern light');
  const isAt = (id, spot) => Math.hypot(people[id].position.x - spot[0], people[id].position.z - spot[2]) < 1e-6;
  assert.ok(find('Thatched cottage') && find('Garden walls'), 'scene 1\'s cottage and garden');
  const clock = { t: 0 }, SCRIPT = [[0, 0], [HOME_STEPS.settle, HOME_STEPS.settle]]; // the film's own seconds
  scene.watch.start();
  scene.update(1 / 60);
  assert.ok(people.rapunzel.parent === saddle && people.prince.parent === saddle, 'they come on one horse');
  assert.equal(lampLight.intensity, 0, 'the lanterns are not lit yet');
  watchTo(scene, clock, SCRIPT, (HOME_STEPS.hug[0] + HOME_STEPS.hug[1]) / 2);
  for (const id of ['rapunzel', 'mother', 'father']) assert.ok(isAt(id, HOME_LAYOUT[id].hug), `${id} is in the hug`);
  assert.equal(people.rapunzel.parent, scene.scene);
  assert.ok(cues.includes(SOUNDS.hooves) && cues.includes(SOUNDS.joy));
  watchTo(scene, clock, SCRIPT, HOME_STEPS.welcome[0] + .5);
  assert.ok(isAt('prince', HOME_LAYOUT.prince.greet), 'the prince greets them');
  watchTo(scene, clock, SCRIPT, HOME_STEPS.settle - .1);
  for (const id of Object.keys(people)) assert.ok(isAt(id, HOME_REST[id].spot), `${id} is at the party`);
  assert.ok(lampLight.intensity > 5 && cues.includes(SOUNDS.lanterns), 'the garden shines');
  // No two people, nor the horse, ever stand inside each other.
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  const spot = (object, v) => object.getWorldPosition(v);
  const a = people.rapunzel.position.clone(), b = a.clone();
  for (let i = 0; i < scene.watch.duration * 60; i++) {
    scene.watch.update(1 / 60);
    scene.update(1 / 60);
    const walking = Object.entries(people).filter(([, person]) => person.parent === scene.scene);
    for (const [i1, [n1, p1]] of walking.entries()) for (const [n2, p2] of walking.slice(i1 + 1)) {
      const gap = Math.hypot(spot(p1, a).x - spot(p2, b).x, a.z - b.z);
      assert.ok(gap > .4, `${n1} and ${n2} are ${gap.toFixed(2)} apart at ${(i / 60).toFixed(1)} s`);
    }
  }
  scene.reset();
  run(scene, 3);
  const target = scene.tapTargets.find(entry => entry.id === 'prince');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 2.5);
  assert.ok(!isAt('prince', HOME_REST.prince.spot), 'his story tap is a dance');
  run(scene, 4);
  assert.ok(isAt('prince', HOME_REST.prince.spot));
  const paper = find('Lantern paper'), height = () => paper.instanceMatrix.array[13], before = height();
  scene.tapTargets.find(entry => entry.id === 'party-lanterns').onTap();
  run(scene, 1.2);
  assert.ok(height() > before + .1, 'the lanterns bob up');
  assert.ok(glow.isInstancedMesh);
  scene.reset();
  assert.ok(people.rapunzel.parent === scene.scene && lampLight.intensity > 5, 'at rest the party is on');
  loader.unload();
});
