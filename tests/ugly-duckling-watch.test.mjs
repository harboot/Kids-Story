import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/ugly-duckling/index.js';
import { SOUNDS } from '../stories/ugly-duckling/audio.js';
import { HATCH_LAYOUT, hatchGround } from '../stories/ugly-duckling/hatch-scene.js';
import { SWIM_LAYOUT, swimGround } from '../stories/ugly-duckling/swim-scene.js';
import { HATCH_STEPS } from '../stories/ugly-duckling/hatch-watch.js';
import { SWIM_STEPS } from '../stories/ugly-duckling/swim-watch.js';
import { YARD_LAYOUT, yardSceneGround } from '../stories/ugly-duckling/yard-scene.js';
import { MARSH_LAYOUT, marshSceneGround } from '../stories/ugly-duckling/marsh-scene.js';
import { YARD_STEPS } from '../stories/ugly-duckling/yard-watch.js';
import { MARSH_STEPS } from '../stories/ugly-duckling/marsh-watch.js';
import { COTTAGE_LAYOUT, COTTAGE_STEPS, cottageSceneGround } from '../stories/ugly-duckling/cottage-scene.js';
import { COTTAGE_FILM, COTTAGE_STEPS as COTTAGE_TIME } from '../stories/ugly-duckling/cottage-watch.js';
import { SWANS_LAYOUT, SWANS_STEPS, swansGround } from '../stories/ugly-duckling/swans-scene.js';
import { SWANS_FILM, SWANS_STEPS as SWANS_TIME } from '../stories/ugly-duckling/swans-watch.js';
import { WINTER_LAYOUT, WINTER_STEPS, winterSceneGround } from '../stories/ugly-duckling/winter-scene.js';
import { WINTER_FILM, WINTER_STEPS as WINTER_TIME } from '../stories/ugly-duckling/winter-watch.js';
import { SPRING_LAYOUT, SPRING_STEPS, springGround } from '../stories/ugly-duckling/spring-scene.js';
import { SPRING_FILM, SPRING_STEPS as SPRING_TIME } from '../stories/ugly-duckling/spring-watch.js';
import { REFLECTION_LAYOUT, REFLECTION_STEPS, reflectionGround } from '../stories/ugly-duckling/reflection-scene.js';
import { REFLECTION_FILM, REFLECTION_STEPS as REFLECTION_TIME } from '../stories/ugly-duckling/reflection-watch.js';
import { HOME_LAYOUT, HOME_STEPS, homeGround } from '../stories/ugly-duckling/home-scene.js';
import { HOME_FILM, HOME_STEPS as HOME_TIME } from '../stories/ugly-duckling/home-watch.js';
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

checkFilms(story,{
  yard:{ground:yardSceneGround,hero:'Grey duckling'},
  marsh:{ground:marshSceneGround,hero:'Grey duckling'},
},{
  characters:['Mother Duck','Grey duckling','Yellow ducklings','Farm ducks','Rooster','Turkey','Wild ducks'],
});

test('The ducklings parade in, the farmyard laughs, the yellow ones swim off, and Mother Duck comes back to him', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('yard'), { playCue: cue => cues.push(cue) });
  assert.equal(at('yard'), 2);
  const mother = scene.scene.getObjectByName('Mother Duck');
  const grey = scene.scene.getObjectByName('Grey duckling');
  const chicks = scene.scene.getObjectsByProperty('name', 'Yellow duckling');
  assert.ok(scene.scene.getObjectByName('Red barn') && scene.scene.getObjectByName('Duck pond'));
  assert.equal(scene.config.intro,undefined);
  scene.watch.start(); scene.update(0);
  const clock = { t: 0 };
  runFilmTo(scene, clock, YARD_STEPS.parade[1] + .1);
  assert.ok(near(grey, [YARD_LAYOUT.grey[0], YARD_LAYOUT.grey[2]]), 'he waddles last and stops');
  assert.ok(near(mother, [YARD_LAYOUT.mother.end[0], YARD_LAYOUT.mother.end[2]]), 'she leads them to the pond');
  assert.ok(cues.includes(SOUNDS.stumble));
  runFilmTo(scene, clock, YARD_STEPS.leave[1] + .4);
  assert.ok(cues.includes(SOUNDS.laugh) && cues.includes(SOUNDS.giggle), 'they laugh at him');
  chicks.forEach((chick, i) => assert.ok(near(chick, YARD_LAYOUT.swim[i]), 'the yellow ducklings swim off'));
  runFilmTo(scene, clock, YARD_STEPS.settle);
  const comfort = YARD_LAYOUT.mother.comfort;
  assert.ok(near(mother, [comfort[0], comfort[2]]), 'Mother Duck has come back to him');
  assert.ok(cues.includes(SOUNDS.sad) && cues.includes(SOUNDS.comfort));
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  assert.equal(target.cinematic(), null);
  scene.reset();
  assert.ok(!scene.watch.playing&&near(mother,[comfort[0],comfort[2]]), 'Stop restores the comfort pose');
  scene.watch.start(); scene.update(0);
  assert.ok(near(mother,[-7.6,5.6])&&grey.position.x<-9,'Replay starts at the gate');
  loader.unload();
});

test('He runs through the reeds, the wild ducks fly off without him, and he sits alone on the log', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('marsh'), { playCue: cue => cues.push(cue) });
  assert.equal(at('marsh'), 3);
  const grey = scene.scene.getObjectByName('Grey duckling');
  const ducks = scene.scene.getObjectsByProperty('name', 'Wild duck');
  assert.equal(ducks.length, 3);
  assert.ok(scene.scene.getObjectByName('Fallen log'));
  assert.equal(scene.config.intro,undefined);
  scene.watch.start(); scene.update(0);
  const clock = { t: 0 };
  runFilmTo(scene, clock, MARSH_STEPS.run[1]);
  const stop = MARSH_LAYOUT.run.at(-1);
  assert.ok(near(grey, [stop[0], stop[2]]), 'he has run to the water');
  runFilmTo(scene, clock, MARSH_STEPS.takeoff[0] + 2.1);
  assert.ok(ducks.every(duck => duck.position.y > 1), 'the wild ducks are in the air');
  assert.ok(cues.includes(SOUNDS.flutter));
  runFilmTo(scene, clock, MARSH_STEPS.settle);
  assert.ok(ducks.every(duck => duck.position.x < -7), 'they have flown to the far pool');
  assert.ok(near(grey, [MARSH_LAYOUT.seat[0], MARSH_LAYOUT.seat[2]]) && grey.position.y > .4, 'he sits on the log');
  assert.ok(cues.includes(SOUNDS.sad) && cues.includes(SOUNDS.longing));
  scene.reset();
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(!scene.watch.playing&&near(grey,[MARSH_LAYOUT.seat[0],MARSH_LAYOUT.seat[2]])&&grey.position.y>.4,'Stop restores the log pose');
  scene.watch.start(); scene.update(0);
  assert.ok(near(grey,[MARSH_LAYOUT.run[0][0],MARSH_LAYOUT.run[0][2]])&&grey.position.y===0,'Replay starts at the fence');
  loader.unload();
});

checkFilms(story, {
  cottage: { ground: cottageSceneGround, hero: 'Grey duckling' },
  swans: { ground: swansGround, hero: 'Grey duckling' },
}, { characters: ["Grey duckling","Old woman","Hen","Cat","Swan"] });

test('He comes in from the rain, the hen and the cat ask what he can do, he dreams of the water and goes back out', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('cottage'), { playCue: cue => cues.push(cue) });
  const grey = scene.scene.getObjectByName('Grey duckling');
  const egg = scene.scene.getObjectByName('New egg');
  const dream = scene.scene.getObjectByName('Dream pond');
  assert.ok(scene.scene.getObjectByName('Old woman') && scene.scene.getObjectByName('Hen') && scene.scene.getObjectByName('Cat'));
  scene.watch.start();
  scene.update(0);
  assert.equal(egg.visible, false);
  assert.equal(dream.visible, false);
  const clock = { t: 0 };
  runFilmTo(scene, clock, COTTAGE_TIME(COTTAGE_STEPS.enter[1]));
  const stop = COTTAGE_LAYOUT.enter.at(-1);
  assert.ok(near(grey, [stop[0], stop[2]]), 'he has come in');
  runFilmTo(scene, clock, COTTAGE_TIME(COTTAGE_STEPS.cat[0]));
  assert.ok(egg.visible, 'the hen has laid an egg');
  assert.ok(cues.includes(SOUNDS.cluck) && cues.includes(SOUNDS.hello));
  runFilmTo(scene, clock, COTTAGE_TIME((COTTAGE_STEPS.dream[0] + COTTAGE_STEPS.dream[1]) / 2));
  assert.ok(near(grey, [COTTAGE_LAYOUT.window[0], COTTAGE_LAYOUT.window[2]]), 'he is at the window');
  assert.ok(dream.visible, 'he dreams of the pond');
  assert.ok(cues.includes(SOUNDS.purr) && cues.includes(SOUNDS.longing));
  runFilmTo(scene, clock, COTTAGE_FILM.end);
  scene.reset();
  assert.ok(near(grey, [COTTAGE_LAYOUT.door[0], COTTAGE_LAYOUT.door[2]]), 'he goes back to the door');
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.equal(egg.visible, true);
  assert.ok(near(grey, [COTTAGE_LAYOUT.door[0], COTTAGE_LAYOUT.door[2]]));
  loader.unload();
});

test('He swims alone, the swans fly over him into the sunset, and he stretches after them', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('swans'), { playCue: cue => cues.push(cue) });
  const grey = scene.scene.getObjectByName('Grey duckling');
  const swans = scene.scene.getObjectsByProperty('name', 'Swan');
  assert.equal(swans.length, 5);
  assert.ok(scene.scene.getObjectByName('Lake') && scene.scene.getObjectByName('Deer'));
  scene.watch.start();
  scene.update(0);
  const clock = { t: 0 };
  runFilmTo(scene, clock, SWANS_TIME(SWANS_STEPS.swim[1]));
  const spot = SWANS_LAYOUT.swim.at(-1);
  assert.ok(near(grey, [spot[0], spot[2]]), 'he has swum out on the lake');
  runFilmTo(scene, clock, SWANS_TIME(SWANS_STEPS.flight[0] + 2.4));
  const leader = swans[0];
  assert.ok(Math.abs(leader.position.x - spot[0]) < 4 && leader.position.y > 3, 'the swans fly low over him');
  assert.ok(cues.includes(SOUNDS.trumpet) && cues.includes(SOUNDS.flutter));
  runFilmTo(scene, clock, SWANS_FILM.end);
  scene.reset();
  assert.ok(swans.every(swan => swan.position.x < -20), 'they have flown on into the sunset');
  assert.ok(cues.includes(SOUNDS.longing));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(near(grey, [spot[0], spot[2]]));
  loader.unload();
});

checkFilms(story, {
  winter: { ground: winterSceneGround, hero: 'Grey duckling' },
  spring: { ground: springGround, hero: 'Grey duckling' },
}, { characters: ["Grey duckling","Farmer","Farmer child","Swan"] });

test('The farmer wraps him in a red scarf and carries him toward the cottage', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('winter'), { playCue: cue => cues.push(cue) });
  const grey = scene.scene.getObjectByName('Grey duckling');
  const farmer = scene.scene.getObjectByName('Farmer');
  const scarf = scene.scene.getObjectByName('Red scarf');
  assert.ok(scene.scene.getObjectByName('Frozen lake') && scene.scene.getObjectByName('Farmhouse') && scene.scene.getObjectByName('Snowman'));
  scene.watch.start();
  scene.update(0);
  const start = WINTER_LAYOUT.duckling;
  assert.ok(near(grey, [start[0], start[2]]) && scarf.scale.x < .01, 'he huddles on the ice, no scarf yet');
  const clock = { t: 0 };
  runFilmTo(scene, clock, WINTER_TIME(WINTER_STEPS.wrap[1]));
  const kneel = WINTER_LAYOUT.farmerIn.at(-1);
  assert.ok(near(farmer, [kneel[0], kneel[2]]), 'the farmer kneels by him');
  assert.ok(scarf.scale.x > .99, 'he is wrapped in the red scarf');
  assert.ok(cues.includes(SOUNDS.hello) && cues.includes(SOUNDS.comfort));
  runFilmTo(scene, clock, WINTER_TIME(WINTER_STEPS.lift[1]));
  assert.ok(grey.position.y > .6, 'the farmer has lifted him up');
  runFilmTo(scene, clock, WINTER_FILM.end);
  scene.reset();
  const home = WINTER_LAYOUT.farmerHome.at(-1);
  assert.ok(near(farmer, [home[0], home[2]]) && Math.hypot(grey.position.x - home[0], grey.position.z - home[2]) < 1, 'he is carried toward the cottage');
  assert.ok(cues.includes(SOUNDS.crunch) && cues.includes(SOUNDS.welcome));
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(near(farmer, [home[0], home[2]]) && scarf.scale.x > .99);
  loader.unload();
});

test('He walks out of the barn, flies over the apple trees and lands on the knoll by the lake', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('spring'), { playCue: cue => cues.push(cue) });
  const grey = scene.scene.getObjectByName('Grey duckling');
  assert.ok(scene.scene.getObjectByName('Barn') && scene.scene.getObjectByName('Park lake'));
  assert.equal(scene.scene.getObjectsByProperty('name', 'Swan').length, 3);
  scene.watch.start();
  scene.update(0);
  const clock = { t: 0 };
  runFilmTo(scene, clock, SPRING_TIME(SPRING_STEPS.out[1]));
  const out = SPRING_LAYOUT.out.at(-1);
  assert.ok(near(grey, [out[0], out[2]]) && grey.position.y === 0, 'he has walked out of the barn');
  runFilmTo(scene, clock, SPRING_TIME((SPRING_STEPS.fly[0] + SPRING_STEPS.fly[1]) / 2));
  assert.ok(grey.position.y > 4.4, 'he flies high over the apple trees');
  assert.ok(cues.includes(SOUNDS.flutter) && cues.includes(SOUNDS.wonder));
  runFilmTo(scene, clock, SPRING_FILM.end);
  scene.reset();
  const land = SPRING_LAYOUT.flight.at(-1);
  assert.ok(near(grey, [land[0], land[2]]) && Math.abs(grey.position.y - land[1]) < .01, 'he has landed on the knoll');
  const target = scene.tapTargets.find(entry => entry.id === 'grey-duckling');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 3);
  assert.ok(grey.position.y > 2.5, 'he flies a loop');
  scene.reset();
  assert.ok(near(grey, [land[0], land[2]]));
  loader.unload();
});

checkFilms(story, {
  reflection: { ground: reflectionGround, hero: 'New swan' },
  home: { ground: homeGround, hero: 'New swan' },
}, { characters: ["New swan","Swan","Girl","Boy"] });

test('He lands on the park lake, sees he is a swan, and the swans and children welcome him', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('reflection'), { playCue: cue => cues.push(cue) });
  const hero = scene.scene.getObjectByName('New swan');
  const mirror = scene.scene.getObjectByName('Reflection');
  const swans = scene.scene.getObjectsByProperty('name', 'Swan');
  assert.equal(swans.length, 3);
  assert.ok(scene.scene.getObjectByName('Girl') && scene.scene.getObjectByName('Boy') && scene.scene.getObjectByName('Wooden bridge'));
  scene.watch.start();
  scene.update(0);
  assert.ok(hero.position.y > 3, 'he starts in the air');
  const clock = { t: 0 };
  runFilmTo(scene, clock, REFLECTION_TIME(REFLECTION_STEPS.land[1]));
  assert.ok(hero.position.y < .05, 'he has landed on the water');
  assert.ok(cues.includes(SOUNDS.splash));
  runFilmTo(scene, clock, REFLECTION_TIME(REFLECTION_STEPS.wow[0] + .5));
  const spot = REFLECTION_LAYOUT.swim.at(-1);
  assert.ok(near(hero, [spot[0], spot[2]]) && near(mirror, [spot[0], spot[2]]), 'his reflection is under him');
  assert.ok(mirror.scale.y < 0 && mirror.position.y <= hero.position.y, 'the reflection is mirrored at the water line');
  runFilmTo(scene, clock, REFLECTION_FILM.end);
  scene.reset();
  swans.forEach((swan, i) => assert.ok(near(swan, REFLECTION_LAYOUT.swans.to[i]), 'the swans have come to welcome him'));
  assert.ok(cues.includes(SOUNDS.clap) && cues.includes(SOUNDS.welcome));
  const target = scene.tapTargets.find(entry => entry.id === 'new-swan');
  assert.ok(target.cinematic());
  target.onTap();
  scene.reset();
  assert.ok(near(hero, [spot[0], spot[2]]) && hero.position.y < .05);
  loader.unload();
});

test('The swans swim round him, they fly one loop together and land side by side', () => {
  const cues = [];
  const { loader, scene } = buildScene(story.load().sceneFactories, at('home'), { playCue: cue => cues.push(cue) });
  assert.equal(story.scenes.length, 11, 'ten scenes and the reading page');
  const hero = scene.scene.getObjectByName('New swan'), swans = scene.scene.getObjectsByProperty('name', 'Swan');
  const [hx, , hz] = HOME_LAYOUT.home, distance = swan => Math.hypot(swan.position.x - hx, swan.position.z - hz);
  assert.equal(swans.length, 3);
  assert.ok(scene.scene.getObjectByName('Girl') && scene.scene.getObjectByName('Boy') && scene.scene.getObjectByName('Paper boat'));
  scene.watch.start();
  scene.update(0);
  const places = swans.map(swan => [swan.position.x, swan.position.z]);
  const clock = { t: 0 };
  runFilmTo(scene, clock, HOME_TIME((HOME_STEPS.circle[0] + HOME_STEPS.circle[1]) / 2));
  swans.forEach((swan, i) => {
    assert.ok(Math.abs(distance(swan) - HOME_LAYOUT.radius) < .05, 'they swim in a circle round him');
    assert.ok(!near(swan, places[i], 3), 'half way round');
  });
  runFilmTo(scene, clock, HOME_TIME((HOME_STEPS.fly[0] + HOME_STEPS.fly[1]) / 2));
  for (const bird of [hero, ...swans]) assert.ok(bird.position.y > 3, 'they fly together');
  for (const swan of swans) assert.ok(swan.position.distanceTo(hero.position) < 4, 'close beside him');
  runFilmTo(scene, clock, HOME_FILM.end);
  scene.reset();
  assert.ok(near(hero, [hx, hz]) && hero.position.y < .05, 'he is back on the lake');
  swans.forEach((swan, i) => assert.ok(near(swan, places[i]) && swan.position.y < .05, 'the swans round him'));
  for (const cue of ['trumpet', 'takeoff', 'clap', 'splash', 'welcome']) assert.ok(cues.includes(SOUNDS[cue]), cue);
  const target = scene.tapTargets.find(entry => entry.id === 'new-swan');
  assert.ok(target.cinematic());
  target.onTap();
  run(scene, 2);
  assert.ok(swans.every(swan => distance(swan) > HOME_LAYOUT.radius + 1), 'they make room for his wings');
  scene.reset();
  assert.ok(near(hero, [hx, hz]));
  loader.unload();
});
