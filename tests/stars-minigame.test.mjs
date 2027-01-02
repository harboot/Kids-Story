import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { miniGames } from '../minigames/catalog.js';
import { resultWords, starFill, starsFor } from '../minigames/shared/stars.js';
import * as faucet from '../minigames/faucet/game.js';
import * as eggs from '../minigames/eggs/game.js';
import * as gardener from '../minigames/gardener/game.js';
import * as traffic from '../minigames/traffic/game.js';
import * as cleanup from '../minigames/cleanup/game.js';
import * as animals from '../minigames/animals/game.js';
import en from '../core/lang/en.js';
import id from '../core/lang/id.js';

const GAMES = { faucet, eggs, gardener, traffic, cleanup, animals }, D = 1 / 30;
const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
/** see: seconds to notice a thing; tap: between taps; miss: share of missed taps; hand: units a second; drag: seconds to find and carry a toy. Estimates. */
const SMALL = { see: 1.2, tap: .6, miss: .15, hand: 7, drag: 4.5 }, BIG = { see: .65, tap: .32, miss: .06, hand: 16, drag: 2.2 };

function tapper(game, list, child, random) {
  let at = -1, wait = 0;
  return () => {
    if ((wait -= D) > 0) return;
    if (at < 0 || !list[at]) {
      const open = list.map((v, i) => v ? i : -1).filter(i => i >= 0);
      at = open.length ? open[Math.floor(random() * open.length)] : -1; if (at >= 0) wait = child.see * (.7 + .6 * random());
      return;
    }
    if (random() > child.miss) game.tap(at);
    wait = child.tap * (.8 + .4 * random());
  };
}
const ROUNDS = {
  faucet(seed, child, random) { const game = faucet.createFaucetGame(dice(seed)); return { game, count: () => game.stopped, act: child && tapper(game, game.levels, child, random) }; },
  gardener(seed, child, random) { const game = gardener.createGardenGame(dice(seed)); return { game, count: () => game.revived, act: child && tapper(game, game.dry, child, random) }; },
  eggs(seed, child, random) {
    const game = eggs.createEggGame({ random: dice(seed) }), seen = new Map(); let x = 0;
    return { game, count: () => game.caught, act: child && (() => {
      for (const egg of game.eggs) if (!seen.has(egg)) seen.set(egg, { at: game.time + child.see * (.6 + .5 * random()), off: (random() - .5) * (1 + child.miss * 8) });
      const next = [...game.eggs].sort((a, b) => (1 - a.q) * a.seconds - (1 - b.q) * b.seconds).find(egg => game.time > seen.get(egg).at); if (!next) return;
      const way = next.x + seen.get(next).off - x; x += Math.max(-child.hand * D, Math.min(child.hand * D, way)); game.move(x);
    }) };
  },
  traffic(seed, child, random) {
    const game = traffic.createTrafficGame(dice(seed)); let wait = 1, going = false;
    return { game, count: () => game.passed, act: child && (() => {
      if ((wait -= D) > 0 || game.changing || !game.calling) return;
      if (game.green !== null && game.busy(game.green)) return;
      if (!going) { going = true; wait = child.see * (.7 + .6 * random()); return; }
      going = false; wait = child.tap; if (random() > child.miss) game.tap(game.calling.lane);
    }) };
  },
  cleanup(seed, child, random) {
    const game = cleanup.createCleanupGame({ random: dice(seed) }); let wait = 1, toy = 0;
    return { game, count: () => game.saved, act: child && (() => {
      if ((wait -= D) > 0 || toy >= cleanup.TOYS) return;
      wait = child.drag * (.7 + .6 * random()); game.take(toy); if (game.drop(random() > child.miss ? cleanup.kindOf(toy) : null) === 'store') toy++;
    }) };
  },
  animals(seed, child, random) {
    const game = animals.createFeedingGame({ random: dice(seed) }), { FOODS } = animals; let wait = null;
    return { game, count: () => game.fed, act: child && (() => {
      if (game.phase !== 'ask') { wait = null; return; }
      wait ??= child.see * (.7 + .6 * random());
      if ((wait -= D) > 0) return;
      const right = game.line[0].food; game.feed(random() > child.miss ? right : FOODS[(FOODS.indexOf(right) + 1) % FOODS.length]);
    }) };
  },
};
/** The stars of 40 rounds, from few to many. */
function rounds(name, child) {
  return Array.from({ length: 40 }, (_, i) => {
    const { game, count, act } = ROUNDS[name](i * 7919 + 13, child, dice(i * 31 + 7)); game.start();
    while (game.state === 'playing') { game.step(D); act?.(); }
    const stars = starsFor(count(), GAMES[name].STARS);
    assert.ok(Math.abs(game.time - GAMES[name].ROUND_SECONDS) < 1e-6); assert.equal(game.state, stars ? 'won' : 'lost');
    return stars;
  }).sort();
}

test('nobody plays: no star; a 4-year-old earns one; a quick 7-year-old can earn three', () => {
  for (const name of Object.keys(miniGames)) {
    assert.ok(GAMES[name], `${name} has stars`);
    const small = rounds(name, SMALL), big = rounds(name, BIG);
    assert.equal(rounds(name, null).at(-1), 0, `${name}: a star for nothing`);
    assert.ok(small[4] >= 1, `${name}: too hard for a small child: ${small.join('')}`);
    assert.ok(small[19] < 3, `${name}: three stars come too easily: ${small.join('')}`);
    assert.ok(big[20] === 3, `${name}: three stars are out of reach: ${big.join('')}`);
  }
});

test('the first ten seconds are the calmest and the last ten the busiest', () => {
  const thing = { faucet: (game, was) => game.levels.filter((v, i) => v && !was[i]).length, gardener: (game, was) => game.dry.filter((v, i) => v && !was[i]).length };
  for (const name of ['faucet', 'gardener']) {
    const parts = [0, 0, 0, 0];
    for (let seed = 1; seed <= 20; seed++) {
      const { game } = ROUNDS[name](seed * 77), list = name === 'faucet' ? game.levels : game.dry; game.start();
      while (game.state === 'playing') { const was = [...list], part = Math.min(3, Math.floor(game.time / 10)); game.step(D); if (game.state !== 'playing') break; parts[part] += thing[name](game, was); list.forEach((v, i) => { while (list[i] && game.tap(i)); }); }
    }
    assert.ok(parts[0] < parts[1] && parts[1] < parts[3] && parts[2] < parts[3], `${name}: ${parts}`);
  }
  const cars = traffic.trafficPlan(dice(5)), inside = (a, b) => cars.filter(car => car.at >= a && car.at < b).length;
  assert.ok(inside(0, 10) <= inside(10, 20) && inside(10, 20) < inside(25, 35));
  const laid = [0, 0, 0, 0], game = eggs.createEggGame({ random: dice(9), on: name => { if (name === 'lay') laid[Math.min(3, Math.floor(game.time / 10))]++; } });
  game.start(); while (game.state === 'playing') game.step(D);
  assert.ok(laid[0] < laid[1] && laid[1] < laid[2], `${laid}`);
  // Clean Up Time has no clock in its mess: only two kinds lie on top, all four below.
  for (let seed = 1; seed < 20; seed++) {
    const room = cleanup.createCleanupGame({ random: dice(seed * 91) }), kinds = top => new Set(Array.from({ length: cleanup.TOYS }, (_, toy) => toy).filter(toy => (room.spot(toy, false).level === 3) === top).map(cleanup.kindOf)).size;
    assert.deepEqual([kinds(true), kinds(false)], [2, 4]);
  }
});

test('stars fill one after the other, and the card says what the next one asks for', () => {
  assert.deepEqual([0, 4, 8, 10, 12, 30].map(count => starFill(count, [8, 12, 16])), [[0, 0, 0], [.5, 0, 0], [1, 0, 0], [1, .5, 0], [1, 1, 0], [1, 1, 1]]);
  assert.deepEqual([7, 8, 11, 12, 16].map(count => starsFor(count, [8, 12, 16])), [0, 1, 1, 2, 3]);
  const say = words => (key, values = {}) => words[key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
  assert.deepEqual(resultWords('eggs', 7, [10, 16, 22], say(en)), { stars: 0, heading: 'Nice try!', message: 'You caught 7 eggs! 3 more for your first star!' });
  assert.match(resultWords('eggs', 12, [10, 16, 22], say(id)).message, /4 lagi untuk bintang berikutnya/);
  assert.equal(resultWords('eggs', 25, [10, 16, 22], say(en)).message, 'You caught 25 eggs!');
  assert.equal(resultWords('eggs', 0, [10, 16, 22], say(en)).message, en['minigame.again']);
});

test('every game uses the shared stars and has their words', () => {
  for (const name of Object.keys(miniGames)) {
    const read = file => readFileSync(new URL(`../minigames/${name}/${file}`, import.meta.url), 'utf8'), html = read('index.html'), page = read('page.js'), { STARS, ROUND_SECONDS } = GAMES[name];
    for (const part of ['goal', 'stars', 'tally', 'medal', 'heading', 'message']) assert.ok(html.includes(`id="${part}"`), `${name}: #${part}`);
    for (const [, part] of page.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${part}"`), `${name}: #${part}`);
    assert.ok(html.includes(`id="timer">${ROUND_SECONDS}<`) && html.includes(`id="tally">0/${STARS[0]}<`) && html.includes(`>${en[name + '.instructions'].replace('{goal}', STARS[0])}<`), name);
    assert.ok(page.includes(`name: '${name}'`) || page.includes(`name:'${name}'`)); assert.ok(STARS.length === 3 && STARS[0] < STARS[1] && STARS[1] < STARS[2]);
    for (const words of [en, id]) {
      for (const key of ['counted', 'result']) assert.ok(words[`${name}.${key}`], `${name}.${key}`);
      assert.ok(words[name + '.instructions'].includes('{goal}'));
      for (const [, key] of (page + html).matchAll(/["']((?:minigame|faucet|eggs|gardener|traffic|cleanup|animals)\.[\w.]+)["']/g)) assert.ok(words[key], key);
    }
  }
});
