import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/ugly-duckling/index.js';
import { SOUNDS } from '../stories/ugly-duckling/audio.js';
import { HATCH_LAYOUT, hatchGround } from '../stories/ugly-duckling/hatch-scene.js';
import { SWIM_LAYOUT, swimGround } from '../stories/ugly-duckling/swim-scene.js';
import { HATCH_STEPS } from '../stories/ugly-duckling/hatch-watch.js';
import { SWIM_STEPS } from '../stories/ugly-duckling/swim-watch.js';
import { checkFilms } from './helpers/watch-checks.mjs';
import { buildScene } from './helpers/story-checks.mjs';

const at = id => story.load().sceneFactories.findIndex(entry => entry.id === id);
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds*60); i++) scene.update(1/60); };
const near = (object, [x,z], within=.05) => Math.hypot(object.position.x-x,object.position.z-z)<within;
function runFilmTo(scene, clock, seconds) {
  const target = Math.round(seconds / scene.watch.tempo * 60);
  while(Math.round(clock.t * 60)<target){
    scene.watch.update(1/60);
    scene.update(1/60);
    clock.t = (Math.round(clock.t*60)+1)/60;
  }
}
checkFilms(story,{
  hatch:{ground:hatchGround,hero:'Mother Duck'},
  swim:{ground:swimGround,hero:'Grey duckling'},
},{
  characters:['Mother Duck','Grey duckling','Yellow ducklings'],
  splashes:{swim:{name:'Grey duckling',at:SWIM_STEPS.jump[1]}},
});

test('Mother Duck stands up, the small eggs hatch one by one, and the big egg hatches a grey duckling', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('hatch'), { playCue: cue => cues.push(cue) });
  assert.equal(at('hatch'), 0);
  const mother = scene.scene.getObjectByName('Mother Duck');
  const grey = scene.scene.getObjectByName('Grey duckling');
  const chicks = scene.scene.getObjectsByProperty('name', 'Yellow duckling');
  const caps = scene.scene.getObjectsByProperty('name', 'Egg top');
  assert.equal(chicks.length, 4);
  assert.equal(caps.length, 5, 'four small eggs and the big one');
  assert.equal(scene.watch.playing,false);
  scene.watch.start(); scene.update(0);
  assert.ok(near(mother, [0, 0]), 'she sits on the nest');
  assert.ok(caps.every(cap => cap.position.x === 0), 'every egg is whole');
  const clock = { t: 0 };
  runFilmTo(scene, clock, HATCH_STEPS.walk[1] + .1);
  assert.ok(near(mother, [HATCH_LAYOUT.mother.side[0], HATCH_LAYOUT.mother.side[2]]), 'she has stepped aside');
  runFilmTo(scene, clock, HATCH_STEPS.cracks[3] + 1.8);
  assert.equal(caps.filter(cap => cap.position.x > .1).length, 4, 'the small eggs have hatched');
  chicks.forEach((chick, i) => assert.ok(near(chick, HATCH_LAYOUT.chicks[i]), 'each duckling hops to its place'));
  assert.ok(cues.includes(SOUNDS.crack) && cues.includes(SOUNDS.peep));
  runFilmTo(scene, clock, HATCH_STEPS.knock[1]);
  assert.ok(cues.includes(SOUNDS.knock), 'she knocks on the big egg');
  assert.ok(near(grey, HATCH_LAYOUT.bigEgg), 'he is still in his egg');
  runFilmTo(scene, clock, HATCH_STEPS.blink[0]);
  assert.equal(caps.filter(cap => cap.position.x > .1).length, 5, 'the big egg has hatched');
  assert.ok(cues.includes(SOUNDS.hatch));
  runFilmTo(scene, clock, HATCH_STEPS.settle);
  assert.ok(near(grey, [HATCH_LAYOUT.grey.out[0], HATCH_LAYOUT.grey.out[2]]), 'he has stepped out in front');
  assert.ok(cues.includes(SOUNDS.wonder) && cues.includes(SOUNDS.welcome));
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic(), 'his story tap has a close-up');
  target.onTap();
  assert.equal(target.cinematic(), null, 'every other tap is a plain reaction');
  scene.reset();
  assert.ok(!scene.watch.playing&&near(grey, [HATCH_LAYOUT.grey.out[0],HATCH_LAYOUT.grey.out[2]]));
  assert.ok(caps.every(cap => cap.position.x > .1), 'Stop restores the hatched Play pose');
  scene.watch.start(); scene.update(0);
  assert.ok(caps.every(cap => cap.position.x === 0), 'replay puts the eggs back together');
  loader.unload();
});

test('Mother Duck leads them into the water, the yellow ones plop in, and the grey one glides round them all', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('swim'), { playCue: cue => cues.push(cue) });
  assert.equal(at('swim'), 1);
  const mother = scene.scene.getObjectByName('Mother Duck');
  const grey = scene.scene.getObjectByName('Grey duckling');
  const chicks = scene.scene.getObjectsByProperty('name', 'Yellow duckling');
  assert.equal(chicks.length, 4);
  scene.watch.start(); scene.update(0);
  assert.ok([mother, grey, ...chicks].every(bird => bird.position.x > -3 && bird.position.y === 0), 'they all start on the bank');
  const clock = { t: 0 };
  runFilmTo(scene, clock, SWIM_STEPS.lead[1] + .1);
  assert.ok(near(mother, [SWIM_LAYOUT.mother[0], SWIM_LAYOUT.mother[2]]), 'she has swum out');
  runFilmTo(scene, clock, SWIM_STEPS.jump[0] - .05);
  assert.ok(grey.position.x > -3.2 && grey.position.y === 0, 'he still stands at the edge');
  runFilmTo(scene, clock, (SWIM_STEPS.jump[0] + SWIM_STEPS.jump[1]) / 2);
  assert.ok(grey.position.y > .7, 'he jumps');
  runFilmTo(scene, clock, SWIM_STEPS.glide[0]);
  assert.ok(cues.includes(SOUNDS.bigSplash) && cues.includes(SOUNDS.plop));
  chicks.forEach((chick, i) => assert.ok(near(chick, SWIM_LAYOUT.chicks[i]), 'the yellow ducklings are in their places'));
  let west = 0;
  while (clock.t < SWIM_STEPS.glide[1]) { runFilmTo(scene, clock, clock.t + .1); west = Math.min(west, grey.position.x); }
  assert.ok(chicks.every(chick => west < chick.position.x - .5), 'he swims further than any of them');
  runFilmTo(scene, clock, SWIM_STEPS.settle);
  const spot = SWIM_LAYOUT.glide.at(-1);
  assert.ok(near(grey, [spot[0], spot[2]]));
  assert.ok(cues.includes(SOUNDS.glide) && cues.includes(SOUNDS.welcome));
  scene.reset();
  assert.ok(!scene.watch.playing&&near(grey,[spot[0],spot[2]]),'Stop returns to the swimming Play pose');
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 1.75);
  assert.ok(grey.position.y < -1.5, 'he dives under');
  run(scene, 3.5);
  assert.ok(Math.abs(grey.position.y) < .1 && Math.abs(grey.rotation.x) < .01, 'and comes up again');
  scene.tapTargets.find(entry => entry.id === 'yellow-ducklings').onTap();
  run(scene, 2.2);
  assert.ok(chicks.some((chick, i) => !near(chick, SWIM_LAYOUT.chicks[i], 1)), 'they swim round Mother Duck in a line');
  run(scene, 3);
  chicks.forEach((chick, i) => assert.ok(near(chick, SWIM_LAYOUT.chicks[i]), 'and back to their places'));
  scene.reset();
  assert.ok(!scene.watch.playing && near(grey,[spot[0],spot[2]]) && near(mother,[SWIM_LAYOUT.mother[0],SWIM_LAYOUT.mother[2]]));
  loader.unload();
});
