import test from 'node:test';
import assert from 'node:assert/strict';
import story from '../stories/flying-monkey/index.js';
import { buildScene, measurePlace, measureScene } from './helpers/story-checks.mjs';
import { TREES } from '../stories/flying-monkey/grove.js';

/** Runs the film of a scene and calls `visit(second, actor)` at the asked script seconds. */
function film(id, moments) {
  const factories = story.load().sceneFactories, { loader, scene } = buildScene(factories, factories.findIndex(entry => entry.id === id));
  const actor = name => scene.scene.getObjectByName(name);
  scene.watch.start();
  const times = Object.keys(moments).map(Number).sort((a, b) => a - b);
  let clock = 0;
  for (const at of times) { for (; clock < at; clock += 1 / 30) { scene.watch.update(1 / 30); scene.update(1 / 30); } moments[at](actor); }
  loader.unload();
}
/** Is a body part on screen and grown: its size against the monkey's own. */
const shown = node => { let k = 1; for (let n = node; n; n = n.parent) { if (!n.visible) return 0; if (/^(Wings|Beak|Shoulder|Hip)/.test(n.name)) k *= n.scale.x; } return k; };

for (const entry of story.load().sceneFactories.filter(({ id }) => story.scenes.find(scene => scene.id === id).kind !== 'reading')) test(`${entry.id}: every other tap on Miko tells the story, and he ends where he began`, () => {
  const factories = story.load().sceneFactories, { loader, scene } = buildScene(factories, factories.indexOf(factories.find(({ id }) => id === entry.id)));
  const hero = scene.tapTargets.find(target => target.id === 'miko'), tick = seconds => { for (let i = 0; i < seconds * 60; i++) scene.update(1 / 60); };
  tick(1);
  const from = hero.object.position.clone(), plan = hero.cinematic();
  assert.ok(plan); hero.onTap({});
  let last = from.clone(), far = 0, step = 0;
  for (let i = 0; i < (plan.duration + 2) * 60; i++) { scene.update(1 / 60); step = Math.max(step, hero.object.position.distanceTo(last)); last.copy(hero.object.position); far = Math.max(far, last.distanceTo(from)); }
  if (entry.id !== 'fairy-gift') assert.ok(far > .8, `he does something (${far.toFixed(2)})`); assert.ok(step < .15, `no jump (${step.toFixed(2)})`);
  assert.ok(hero.object.position.distanceTo(from) < .12, `back again (${hero.object.position.distanceTo(from).toFixed(2)})`);
  assert.equal(hero.cinematic(), null); hero.onTap({}); tick(3); assert.ok(hero.cinematic(), 'then the story again');
  const stats = measureScene(scene.scene), place = measurePlace(scene.scene);
  console.log(entry.id, JSON.stringify(stats), JSON.stringify(place));
  assert.ok(stats.meshes <= 700 && stats.triangles <= 500000 && place.ground >= 8000 && place.around >= 10000);
  loader.unload();
});

test('tree-play: Miko climbs the first tree, leaps to the second and comes down', () => film('tree-play', {
  34: at => { const p = at('Miko').position; assert.ok(Math.abs(p.y - TREES[0].branchY) < .03 && p.x < 0); },
  43.15: at => assert.ok(at('Miko').position.y > 3.3),
  47: at => { const p = at('Miko').position; assert.ok(p.x > 1.5 && Math.abs(p.y - TREES[1].branchY) < .5); assert.equal(shown(at('Miko').getObjectByName('Wings')), 0); },
  65: at => assert.ok(at('Miko').position.y < .3),
}));

test('big-bird: he jumps off the rock and lands in the leaves', () => film('big-bird', {
  35: at => assert.ok(at('Miko').position.y > 1.1),
  52: at => assert.ok(at('Miko').position.y < .5 && at('Miko').position.x > .8),
}));

test('fairy-gift: the fairy comes while he sleeps, and wings grow', () => film('fairy-gift', {
  15: at => { assert.ok(!at('Fairy').visible); assert.equal(shown(at('Miko').getObjectByName('Wings')), 0); },
  35: at => assert.ok(at('Fairy').visible && at('Fairy').position.distanceTo(at('Miko').position) < 2.6),
  58: at => assert.ok(shown(at('Miko').getObjectByName('Wings')) > .9),
}));

test('first-flight: up the tallest tree, and into the air', () => film('first-flight', {
  35: at => assert.ok(at('Miko').position.y > 5),
  55: at => { const { x, y } = at('Miko').position; assert.ok(y > 3 && x > -3.5); },
}));

test('showing-off: he never touches the ground, and Lulu swings on the vine', () => film('showing-off', {
  5: at => assert.ok(at('Miko').position.y > .4),
  35: at => { assert.ok(at('Miko').position.y > .8 && at('Lulu').position.y > .2); },
  65: at => assert.ok(at('Miko').position.y > 2),
}));

test('shrinking: first his arms grow short, then his legs', () => film('shrinking', {
  25: at => assert.ok(shown(at('Miko').getObjectByName('Shoulder 1')) > .97),
  39: at => { assert.ok(shown(at('Miko').getObjectByName('Shoulder 1')) < .5); assert.ok(shown(at('Miko').getObjectByName('Hip 1')) > .97); },
  49: at => assert.ok(shown(at('Miko').getObjectByName('Hip 1')) < .5),
}));

test('strange-mouth: the mango falls, he eats with his mouth, and a beak grows', () => film('strange-mouth', {
  18: at => assert.ok(at('The mango').position.y > 2.3),
  30: at => assert.ok(at('The mango').position.y < 1),
  35: at => { const mouth = at('Miko').getObjectByName('Nose').localToWorld(at('Miko').position.clone().set(0, -.15, .6)); assert.ok(mouth.distanceTo(at('The mango').position) < .5, `mouth on the mango ${mouth.toArray().map(n => n.toFixed(2))} ${at('The mango').position.toArray().map(n => n.toFixed(2))}`); assert.equal(shown(at('Miko').getObjectByName('Beak')), 0); },
  65: at => assert.ok(shown(at('Miko').getObjectByName('Beak')) > .95),
}));

test('reflection: an upside-down Miko in the water does what he does', () => film('reflection', {
  12: at => { const real = at('Miko').getObjectByName('Beak').getWorldPosition(at('Miko').position.clone()), image = at('Reflection').getObjectByName('Beak').getWorldPosition(real.clone()); assert.ok(Math.abs(real.y + image.y + .2) < .02 && Math.abs(real.x - image.x) < .02, `${real.y} ${image.y}`); assert.ok(image.y < -.4); },
  45: at => assert.ok(at('Miko').getObjectByName('Tear').visible),
}));

test('second-chance: the wings go, and his arms, legs and mouth come back', () => film('second-chance', {
  38: at => { assert.ok(shown(at('Miko').getObjectByName('Beak')) > .95); assert.ok(shown(at('Miko').getObjectByName('Shoulder 1')) < .5); },
  59: at => { assert.equal(shown(at('Miko').getObjectByName('Beak')), 0); assert.ok(shown(at('Miko').getObjectByName('Shoulder 1')) > .97); },
}));

test('being-me: he climbs and leaps again, without wings', () => film('being-me', {
  29: at => assert.ok(at('Miko').position.y > 2.5),
  36: at => assert.ok(at('Miko').position.x > 1.4 && at('Miko').position.y > 2.5),
  66: at => assert.ok(at('Miko').position.y < .6),
}));
