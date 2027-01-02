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
  assert.ok(far > .8, `he does something (${far.toFixed(2)})`); assert.ok(step < .15, `no jump (${step.toFixed(2)})`);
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
