import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { marketStoryAt } from '../stories/jack-and-the-beanstalk/magic-beans-watch.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { BEANS_CINEMATIC, createMagicBeansScene, MARKET_LAYOUT } from '../stories/jack-and-the-beanstalk/magic-beans-scene.js';

// Plays the film up to `to` seconds of the story; call again to go on.
const film = (market, storyAt) => { let now = 0; market.watch.start(); return to => { for (; storyAt(now) < to && now < 90; now += 1 / 60) { market.watch.update(1 / 60); market.update(1 / 60); } }; };
const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};
const groundPoint = ({ x, z }) => [x, z].map(value => Number(value.toFixed(3)));
const world = handle => handle.getWorldPosition(new THREE.Vector3());

test('market opening trades exactly three beans for the cow, pockets the beans and resets the exchange', () => {
  const scene = new THREE.Scene();
  const cues = [];
  const market = createMagicBeansScene({ THREE, scene, audio: { playCue: cue => cues.push(cue) } });
  const [jack, trader, cow] = market.tapTargets.map(target => target.object);
  const lead = scene.getObjectByName('Cow lead rope').children[0];
  const beans = scene.getObjectByName('Three magic beans');
  const jackGrip = jack.getObjectByName('Lead grip'), traderGrip = trader.getObjectByName('Lead grip');

  const to = film(market, marketStoryAt);
  to(.02);
  assert.deepEqual(groundPoint(jack.position), groundPoint(MARKET_LAYOUT.jackStart));
  assert.ok(world(lead).distanceTo(world(jackGrip)) < .14);
  assert.equal(beans.visible, false);
  to(4.9);
  assert.equal(beans.visible, true);
  assert.equal(beans.children.length, 3);
  assert.ok(world(beans).distanceTo(world(trader.getObjectByName('Open palm'))) < .24);

  to(7.4);
  assert.ok(world(beans).distanceTo(world(jack.getObjectByName('Open palm'))) < .24);
  to(8.2);
  assert.ok(world(lead).distanceTo(world(traderGrip)) < .18);
  to(9.2);
  assert.equal(beans.visible, false);
  to(13.4);
  assert.deepEqual(groundPoint(jack.position), groundPoint(MARKET_LAYOUT.jack));
  assert.deepEqual(groundPoint(cow.position), groundPoint(MARKET_LAYOUT.cow));
  assert.deepEqual(cues, [SOUNDS.beans, SOUNDS.rope, SOUNDS.pocket, SOUNDS.steps]);

  market.reset();
  assert.equal(beans.visible, false);
  assert.deepEqual(groundPoint(cow.position), groundPoint(MARKET_LAYOUT.cow), 'at rest the trade is done');
});

test('reduced motion settles the trade, and tapping the pouch can replay the sparkle without changing it', () => {
  const cues = [];
  const scene = new THREE.Scene();
  const market = createMagicBeansScene({
    THREE, scene, reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) },
  });
  const [jack, trader, cow, pouch] = market.tapTargets;
  assert.deepEqual(groundPoint(jack.object.position), groundPoint(MARKET_LAYOUT.jack));
  assert.deepEqual(groundPoint(cow.object.position), groundPoint(MARKET_LAYOUT.cow));
  assert.deepEqual(cues, []);
  assert.equal(pouch.cinematic(), BEANS_CINEMATIC);
  assert.equal(pouch.onTap(), 'story');
  advance(market, 2.6);
  assert.equal(scene.getObjectByName('Bean sparkles preview').visible, true);
  assert.equal(scene.getObjectByName('Three magic beans').visible, false);
  advance(market, 4.2);
  assert.equal(pouch.cinematic(), null);
  assert.equal(pouch.onTap(), 'reaction');
  assert.equal(pouch.cinematic(), BEANS_CINEMATIC);
  assert.deepEqual(cues, [SOUNDS.beans, SOUNDS.beans]);
  const grip = trader.object.getObjectByName('Lead grip');
  assert.ok(world(scene.getObjectByName('Cow lead rope').children[0]).distanceTo(world(grip)) < .18);
});

test('the market crowd has separate tappable sellers and shoppers', () => {
  const scene = new THREE.Scene();
  const sounds = [];
  const market = createMagicBeansScene({ THREE, scene, audio: { playCue: cue => sounds.push(cue) } });
  const people = market.tapTargets.filter(target => target.id.startsWith('market-person-'));
  assert.equal(people.length, 19);
  assert.equal(people.filter(target => target.object.name.startsWith('Market seller')).length, 6);
  people[6].onTap();
  advance(market, .8);
  assert.ok(people[6].object.getObjectByName('Market waving arm').rotation.x < -.7);
  assert.deepEqual(sounds, [SOUNDS.wave]);
});

test('market clutter stays in the scene while shoppers pace and reset', () => {
  const scene = new THREE.Scene();
  const market = createMagicBeansScene({ THREE, scene });
  assert.equal(scene.getObjectsByProperty('name', 'Used wooden crate stack').length, 9);
  assert.equal(scene.getObjectsByProperty('name', 'Ragged hay bales').length, 5);
  const shopper = market.tapTargets.find(target => target.id === 'market-person-16').object;
  const start = shopper.position.clone();
  advance(market, .8);
  assert.ok(shopper.position.distanceTo(start) > .02);
  market.reset();
  assert.ok(shopper.position.distanceTo(start) < .001);
});
