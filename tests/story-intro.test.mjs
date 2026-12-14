import test from 'node:test';
import assert from 'node:assert/strict';
import { createStoryIntro, DEFAULT_INTRO, validateIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { PLAY_CINEMATIC, UNDER_THE_SEA_INTRO } from '../stories/little-mermaid/under-the-sea-scene.js';
import { MERMAIDS } from '../stories/little-mermaid/mermaids.js';
import { TREASURE_INTRO, TREASURE_LAYOUT, MUSIC_CINEMATIC } from '../stories/little-mermaid/treasure-scene.js';
import { BIRTHDAY_INTRO, BIRTHDAY_LAYOUT, PRINCE_CINEMATIC } from '../stories/little-mermaid/birthday-scene.js';
import { RESCUE_CINEMATIC, SPLASH, STORM_INTRO, STORM_LAYOUT } from '../stories/little-mermaid/storm-scene.js';
import { BEACH_INTRO, BEACH_LAYOUT, SHORE_CINEMATIC } from '../stories/little-mermaid/beach-scene.js';
import { beachHeight } from '../stories/little-mermaid/beach.js';
import { BALCONY, PALACE_CINEMATIC, PALACE_INTRO, PALACE_LAYOUT } from '../stories/little-mermaid/palace-scene.js';
import { VOICE_CINEMATIC, WITCH_INTRO, WITCH_LAYOUT } from '../stories/little-mermaid/witch-scene.js';
import { DANCE_CINEMATIC, GARDEN_INTRO, GARDEN_LAYOUT, WAKE } from '../stories/little-mermaid/garden-scene.js';
import { PARTY_INTRO, PARTY_LAYOUT, WISH_CINEMATIC } from '../stories/little-mermaid/party-scene.js';
import { DECK, SEA_LEVEL } from '../stories/little-mermaid/party.js';
import { AIR_INTRO, AIR_LAYOUT, FOAM_CINEMATIC } from '../stories/little-mermaid/air-scene.js';
import { FAREWELL_CINEMATIC, FARM_INTRO, FARM_LAYOUT } from '../stories/three-little-pigs/farm-scene.js';
import { REBUILD_CINEMATIC, STRAW_INTRO, STRAW_LAYOUT } from '../stories/three-little-pigs/straw-scene.js';
import { DANCE_CINEMATIC as POD_DANCE_CINEMATIC, STICKS_INTRO, STICKS_LAYOUT } from '../stories/three-little-pigs/sticks-scene.js';
import { BRICKS_INTRO, BRICKS_LAYOUT, ROW_CINEMATIC } from '../stories/three-little-pigs/bricks-scene.js';
import { BLOW_CINEMATIC, HUFF_INTRO } from '../stories/three-little-pigs/huff-scene.js';
import { PUFF_BLOW_CINEMATIC, PUFF_INTRO } from '../stories/three-little-pigs/puff-scene.js';
import { STAND_CINEMATIC, STRONG_INTRO } from '../stories/three-little-pigs/strong-scene.js';
import { CHIMNEY_INTRO, CLIMB_CINEMATIC } from '../stories/three-little-pigs/chimney-scene.js';
import { DINNER_INTRO, SHARE_CINEMATIC } from '../stories/three-little-pigs/dinner-scene.js';
import { WORKSHOP_INTRO, WORKSHOP_LAYOUT, WISH_CINEMATIC as GEPPETTO_WISH_CINEMATIC } from '../stories/pinocchio/workshop-scene.js';
import { ALIVE_INTRO, MAGIC_CINEMATIC } from '../stories/pinocchio/alive-scene.js';
import { SQUARE_INTRO, SQUARE_LAYOUT, SKIP_CINEMATIC } from '../stories/pinocchio/square-scene.js';
import { SHOW_INTRO, SHOW_LAYOUT, GIFT_CINEMATIC } from '../stories/pinocchio/show-scene.js';
import { TREEHOUSE_INTRO, TREEHOUSE_LAYOUT } from '../stories/pinocchio/treehouse-scene.js';
import { HOME_CINEMATIC, PLAYTIME_INTRO, PLAYTIME_LAYOUT } from '../stories/pinocchio/playtime-scene.js';
import { SHORE_INTRO, SHORE_LAYOUT, SWIM_CINEMATIC } from '../stories/pinocchio/shore-scene.js';
import { BELLY_INTRO, SNEEZE_CINEMATIC } from '../stories/pinocchio/belly-scene.js';
import { HOME_INTRO } from '../stories/pinocchio/home-scene.js';

const pose = { position: [0, 4.2, 10.5], target: [0, 1, 0] };
const close = (a, b, label) => a.forEach((n, i) => assert.ok(Math.abs(n - b[i]) < 1e-6, `${label}: ${a} vs ${b}`));
const run = (intro, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) intro.update(1 / 60); };
const dist = (a, b) => Math.hypot(...a.map((n, i) => n - b[i]));

test('the default cinematic lasts ten seconds and ends exactly on the normal pose', () => {
  const intro = createStoryIntro();
  assert.equal(intro.duration, DEFAULT_INTRO.duration);
  assert.equal(intro.active, false);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > pose.position[1] * 1.8, 'starts high above the scene');
  run(intro, 9.9);
  assert.equal(intro.active, true);
  run(intro, .2);
  assert.equal(intro.active, false);
  close(intro.apply(pose).position, pose.position, 'end pose');
});

test('scene 1 follows the story: from above, down to the deep floor, close on the Little Mermaid, then a turn round the sea life', () => {
  const hero = MERMAIDS.find(m => m.id === 'little-mermaid');
  const heroPoint = [hero.x, hero.y + .5, hero.z];
  const intro = createStoryIntro(UNDER_THE_SEA_INTRO);
  assert.equal(intro.duration, 10, 'ten seconds, unhurried');
  intro.play();
  const start = intro.apply(pose);
  assert.ok(start.position[1] > 18, 'starts very high above');
  assert.ok(Math.hypot(start.position[0] - hero.x, start.position[2] - hero.z) < 1.5, 'looking straight down on her');
  run(intro, 2.4);
  assert.ok(intro.apply(pose).position[1] < 6, 'spirals down toward the floor');
  run(intro, 1.6);
  const close = intro.apply(pose);
  assert.ok(dist(close.position, heroPoint) < 3, 'close-up of the Little Mermaid');
  assert.ok(close.position[2] > hero.z, 'seen from the front, where she faces');
  run(intro, 6.1);
  assert.equal(intro.active, false);
  assert.deepEqual(intro.apply(pose), pose, 'ends on the normal pose');
});

test('every cinematic keeps the camera above the floor or water, inside the scene, and moving smoothly (landscape and portrait)', () => {
  const floorScenes = [DEFAULT_INTRO, UNDER_THE_SEA_INTRO, PLAY_CINEMATIC, TREASURE_INTRO, MUSIC_CINEMATIC, WITCH_INTRO, VOICE_CINEMATIC].map(plan => ({ plan, ground: seaFloorHeight, reach: 21 }));
  const surface = { plan: BIRTHDAY_INTRO, ground: () => .25, reach: 30 };
  const princeMoment = { plan: PRINCE_CINEMATIC, ground: () => .25, reach: 30 }; // low in the water, looking up at the prince // above the waves; no cliffs at the surface
  const storm = { plan: STORM_INTRO, ground: () => 1, reach: 30 }; // above the tall storm waves
  const rescueMoment = { plan: RESCUE_CINEMATIC, ground: () => 1, reach: 30 };
  const beach = { plan: BEACH_INTRO, ground: (x, z) => Math.max(beachHeight(x, z), .3), reach: 30 }; // above the sand and the morning sea
  const shoreMoment = { ...beach, plan: SHORE_CINEMATIC };
  const palaceMoment = { plan: PALACE_CINEMATIC, ground: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3), reach: 30 };
  const palace = { plan: PALACE_INTRO, ground: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3), reach: 30 };
  const danceMoment = { plan: DANCE_CINEMATIC, ground: () => 0, reach: 30 };
  const garden = { plan: GARDEN_INTRO, ground: (x, z) => (Math.abs(x) < 12 && z < -16 ? 7 : 0), reach: 30 }; // the lawn, and the great palace far back
  const partyGround = (x, z) => (x < -2.4 && x > -7.6 && Math.abs(z) < 3 ? DECK + 4.2 : Math.abs(x) < 9.5 && Math.abs(z) < 3.3 ? DECK + .7 : SEA_LEVEL + .3);
  const wishMoment = { plan: WISH_CINEMATIC, ground: partyGround, reach: 30 };
  const party = { plan: PARTY_INTRO, ground: (x, z) => (x < -2.4 && x > -7.6 && Math.abs(z) < 3 ? DECK + 4.2 : Math.abs(x) < 9.5 && Math.abs(z) < 3.3 ? DECK + .7 : SEA_LEVEL + .3), reach: 30 }; // deck, tent, sea
  const hero = AIR_LAYOUT.hero;
  const foamMoment = { plan: FOAM_CINEMATIC, ground: (x, z) => (Math.abs(x - hero.x) < 2.4 && Math.abs(z - hero.z) < 2 ? hero.y + 2.2 : .25), reach: 30 };
  const air = { plan: AIR_INTRO, ground: (x, z) => (Math.abs(x - hero.x) < 2.4 && Math.abs(z - hero.z) < 2 ? hero.y + 2.2 : .25), reach: 30 }; // above the waves and clear of her cloud (side keys)
  const cottage = FARM_LAYOUT.cottage;
  const farm = { plan: FARM_INTRO, ground: (x, z) => (Math.abs(x - cottage.x) < 2.4 && Math.abs(z - cottage.z) < 2 ? 3.4 : 0), reach: 30 }; // the yard and the cottage roof
  const farewell = { ...farm, plan: FAREWELL_CINEMATIC }; // scene 1's story tap on Mother Pig
  const hut = STRAW_LAYOUT.house, cart = STRAW_LAYOUT.cart;
  const straw = { plan: STRAW_INTRO, ground: (x, z) => (Math.hypot(x - hut.x, z - hut.z) < 3.2 ? hut.height + hut.roofHeight + .4 : Math.hypot(x - cart.x, z - cart.z) < 2 ? 1.6 : 0), reach: 30 }; // the straw house and the cart
  const shack = STICKS_LAYOUT.house;
  const sticks = { plan: STICKS_INTRO, ground: (x, z) => (Math.abs(x - shack.x) < 3 && Math.abs(z - shack.z) < 2.8 ? shack.height + 2 : 0), reach: 30 }; // the stick house and its roof
  const podDance = { ...sticks, plan: POD_DANCE_CINEMATIC }; // scene 3's story tap on Pod
  const site = BRICKS_LAYOUT.house;
  const bricks = { plan: BRICKS_INTRO, ground: (x, z) => (Math.abs(x - site.x) < 5.4 && Math.abs(z - site.z) < 3.6 ? 7.4 : 0), reach: 30 }; // the brick house, its roof frame and chimney
  const rebuild = { ...straw, plan: REBUILD_CINEMATIC }; // scene 2's story tap on the straw house
  const oneMoreRow = { ...bricks, plan: ROW_CINEMATIC }; // scene 4's story tap on Penny
  const huff = { ...straw, plan: HUFF_INTRO }; // the same meadow as scene 2
  const bigBlow = { ...straw, plan: BLOW_CINEMATIC }; // scene 5's story tap on Wolfie
  const puff = { ...sticks, plan: PUFF_INTRO }; // the same woods as scene 3
  const puffBlow = { ...sticks, plan: PUFF_BLOW_CINEMATIC }; // scene 6's story tap on Wolfie
  const strong = { ...bricks, plan: STRONG_INTRO }; // the same hill as scene 4
  const stand = { ...bricks, plan: STAND_CINEMATIC }; // scene 7's story tap on the house
  const chimney = { ...bricks, plan: CHIMNEY_INTRO }; // the same house, its front open
  const climb = { ...bricks, plan: CLIMB_CINEMATIC }; // scene 8's story tap on Wolfie
  const dinner = { ...bricks, plan: DINNER_INTRO }; // and again for dinner
  const share = { ...bricks, plan: SHARE_CINEMATIC }; // scene 9's story tap on the soup pot
  const room = WORKSHOP_LAYOUT.room;
  const workshop = { plan: WORKSHOP_INTRO, ground: (x, z) => (Math.abs(x - room.x) < room.width / 2 + .6 && Math.abs(z - room.z) < room.depth / 2 + .6 ? room.height + room.rise + 1.6 : 0), reach: 30 }; // the workshop and its roof and chimney
  const geppettoWish = { ...workshop, plan: GEPPETTO_WISH_CINEMATIC }; // scene 1's story tap on Geppetto
  const alive = { ...workshop, plan: ALIVE_INTRO }; // the same workshop at night
  const stellaMagic = { ...workshop, plan: MAGIC_CINEMATIC }; // scene 2's story tap on Stella
  const home = { ...workshop, plan: HOME_INTRO }; // and on the last morning
  const school = SQUARE_LAYOUT.school;
  const square = { plan: SQUARE_INTRO, ground: (x, z) => (Math.hypot(x, z) > SQUARE_LAYOUT.houses.inner - 2 ? (Math.abs(x - school.x) < 4.5 && z < school.z + 3 ? 9 : 8) : Math.hypot(x, z) < 2 ? 3 : 0), reach: 30 }; // the square, its fountain, the town houses and the school
  const squareSkip = { ...square, plan: SKIP_CINEMATIC }; // scene 3's story tap on Pinocchio
  const stage = SHOW_LAYOUT.stage, wagon = SHOW_LAYOUT.caravan, well = SHOW_LAYOUT.fountain;
  const show = { plan: SHOW_INTRO, reach: 30, ground: (x, z) => (Math.abs(x - stage.x) < stage.width / 2 + .6 && Math.abs(z - stage.z) < stage.depth / 2 + .4 ? stage.floor + stage.height + 2 // the theatre and its canopy
    : Math.abs(x - wagon.x) < 3 && Math.abs(z - wagon.z) < 1.8 ? 3.6 : Math.hypot(x - well.x, z - well.z) < 2 ? 3 : Math.hypot(x, z) > SQUARE_LAYOUT.houses.inner - 2 ? 9 : 0) }; // no fountain in the middle at noon
  const brunoGift = { ...show, plan: GIFT_CINEMATIC }; // scene 4's story tap on Bruno
  const T = TREEHOUSE_LAYOUT, near = (x, z, p, r) => Math.hypot(x - p.x, z - p.z) < r;
  const treehouse = { plan: TREEHOUSE_INTRO, reach: 30, ground: (x, z) => (near(x, z, T.tree, 4) ? 14 : near(x, z, T.tree.second, 2.6) || near(x, z, T.oak, 3) ? 8 : Math.hypot(x, z) > 15.5 ? 10 : 0) }; // the giant tree and crown, the small tree, the oak, the forest round
  const F = PLAYTIME_LAYOUT, boat = [Math.sin(F.boat.a) * F.boat.r, Math.cos(F.boat.a) * F.boat.r];
  const playtime = { plan: PLAYTIME_INTRO, reach: 30, ground: (x, z) => (near(x, z, F.carousel, 2.8) ? 5.2 : near(x, z, F.castle, 2) ? 3.2 : near(x, z, F.maypole, 1.6) ? 3.8 : near(x, z, F.seesaw, 1.8) ? 1.6 : near(x, z, F.lollipops, 1.6) ? 4 : Math.hypot(x - boat[0], z - boat[1]) < 3.4 ? 5 : F.stalls.some(s => near(x, z, s, 1.6)) ? 2.6 : Math.abs(Math.hypot(x, z) - 8.4) < .5 ? 3 : 0) };
  const goHome = { ...playtime, plan: HOME_CINEMATIC }; // scene 6's story tap on Pinocchio // the carousel, bouncy castle, maypole, see-saw, lollipops, party boat, stalls and the light-string poles
  const S = SHORE_LAYOUT;
  const shore = { plan: SHORE_INTRO, reach: 30, ground: (x, z) => (near(x, z, S.lighthouse, 3.4) ? 10 : Math.abs(x - S.whale.x) < 11 && Math.abs(z - S.whale.z) < 4 ? 4 : [...S.moored, S.rowboat].some(b => near(x, z, b, 1.8)) ? 2.6 : near(x, z, S.pinocchio, 1) ? 1 : z > 0 && Math.hypot(x, z) > 17.5 ? 6 : 0) }; // the lighthouse, Big Blue, the boats, the rock and the village
  const swimMoment = { ...shore, plan: SWIM_CINEMATIC }; // scene 7's story tap on Pinocchio
  const belly = { plan: BELLY_INTRO, reach: 30, ground: () => 0 }; // the belly floor (the walls: tests/pinocchio-belly.test.mjs)
  const sneezeMoment = { ...belly, plan: SNEEZE_CINEMATIC }; // scene 8's story tap on Pinocchio
  for (const { plan, ground, reach } of [...floorScenes, surface, princeMoment, storm, rescueMoment, beach, shoreMoment, palace, palaceMoment, garden, danceMoment, party, wishMoment, air, foamMoment, farm, farewell, straw, rebuild, sticks, podDance, bricks, oneMoreRow, huff, bigBlow, puff, puffBlow, strong, stand, chimney, climb, dinner, share, workshop, geppettoWish, alive, stellaMagic, square, squareSkip, show, brunoGift, treehouse, playtime, goHome, shore, swimMoment, belly, sneezeMoment, home]) for (const scale of [1, 1.45]) {
    const orbit = createSceneOrbit(pose);
    orbit.setDistanceScale(scale);
    const intro = createStoryIntro(plan);
    intro.play();
    let last = intro.apply(orbit.pose(), scale).position, fastest = 0;
    for (let frame = 0; frame <= plan.duration * 60; frame++) {
      const { position } = intro.apply(orbit.pose(), scale);
      const [x, y, z] = position;
      assert.ok(Math.hypot(x, z) < reach, `inside the scene at frame ${frame}`);
      assert.ok(y > ground(x, z) + 1.2, `above the floor or water at frame ${frame}`);
      fastest = Math.max(fastest, dist(position, last));
      last = position;
      intro.update(1 / 60);
    }
    assert.ok(fastest < .45, `camera moves ${fastest.toFixed(2)} per frame`);
  }
});

test('scene 2 follows the story: down onto the wreck, then the spoon, the mirror, the music box and her wondering face', () => {
  const L = TREASURE_LAYOUT;
  const spot = name => [Math.sin(L[name].a) * L[name].r, 0, Math.cos(L[name].a) * L[name].r];
  const intro = createStoryIntro(TREASURE_INTRO);
  intro.play();
  const near = (point, [x, , z], limit) => Math.hypot(point[0] - x, point[2] - z) < limit;
  const start = intro.apply(pose).position;
  assert.ok(start[1] > 9 && near(start, [L.wreck.x, 0, L.wreck.z], 3), 'starts above the wreck');
  const visits = [];
  for (let frame = 0; frame <= 10 * 60; frame++) {
    const { position } = intro.apply(pose);
    for (const name of ['spoon', 'mirror', 'musicBox']) if (!visits.includes(name) && near(position, spot(name), 2.8)) visits.push(name);
    intro.update(1 / 60);
  }
  assert.deepEqual(visits, ['spoon', 'mirror', 'musicBox'], 'treasures in the order the text names them');
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 3 follows the story: from the starry sky to her first look at the surface, then the ship and the laughing prince', () => {
  const L = BIRTHDAY_LAYOUT;
  const intro = createStoryIntro(BIRTHDAY_INTRO);
  assert.equal(intro.duration, 10);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 18, 'starts high in the night sky');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 10 * 60; frame++) {
    const { position, target } = intro.apply(pose);
    if (!order.includes('mermaid') && near(position, L.hero.x, L.hero.z, 3.5) && position[1] < 3) order.push('mermaid');
    if (!order.includes('ship') && near(target, L.ship.x, L.ship.z, 1.5)) order.push('ship');
    if (!order.includes('prince') && near(position, L.ship.x, L.ship.z + .6, 3.6) && position[1] < 4) order.push('prince');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['mermaid', 'ship', 'prince']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 4 follows the story: the storm clouds, the ship, the prince falling into the sea, then the Little Mermaid carrying him', () => {
  const L = STORM_LAYOUT;
  const intro = createStoryIntro(STORM_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 11, 'starts up among the clouds');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { position, target } = intro.apply(pose);
    if (frame > 60 && !order.includes('ship') && near(target, L.ship.x, L.ship.z, 1.6) && position[1] < 5) order.push('ship');
    if (order.includes('ship') && !order.includes('fall') && near(target, SPLASH.x, SPLASH.z, 1)) order.push('fall');
    if (order.includes('fall') && !order.includes('carry') && frame > 9 * 60 && position[1] < 3.5) order.push('carry');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['ship', 'fall', 'carry']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 10 follows the story: the sunrise, the sisters saying goodbye, the foam rising, her appearing among the clouds, then the clouds and spirits', () => {
  const intro = createStoryIntro(AIR_INTRO);
  assert.equal(intro.duration, 14);
  intro.play();
  assert.ok(intro.apply(pose).position[1] < 3, 'starts low over the sea, facing the sunrise');
  run(intro, 2.6);
  const sister = AIR_LAYOUT.sisters[0];
  assert.ok(dist(intro.apply(pose).target, [sister.x, 1, sister.z]) < .5, 'her sisters');
  run(intro, 2);
  assert.ok(dist(intro.apply(pose).target, [AIR_LAYOUT.foam.x, .5, AIR_LAYOUT.foam.z]) < .5, 'the foam');
  run(intro, 6);
  const face = intro.apply(pose);
  assert.ok(face.position[1] > AIR_LAYOUT.hero.y + 1, 'up among the clouds');
  assert.ok(dist(face.target, [AIR_LAYOUT.hero.x, AIR_LAYOUT.hero.y + 1.4, AIR_LAYOUT.hero.z]) < .5, 'the daughter of the air');
  run(intro, 3.5);
  assert.deepEqual(intro.apply(pose), pose);
});

test('a tap or drag hurries the cinematic to a smooth finish; replay restarts it', () => {
  const intro = createStoryIntro(UNDER_THE_SEA_INTRO);
  intro.play();
  run(intro, 1);
  intro.hurry();
  run(intro, .3);
  assert.equal(intro.active, true);
  run(intro, .35);
  assert.equal(intro.active, false);
  intro.play();
  assert.equal(intro.active, true);
});

test('cinematic data is validated', () => {
  assert.throws(() => validateIntro({ duration: 3, keys: [] }));
  assert.throws(() => validateIntro({ duration: 3, keys: [{ t: 4, look: [0, 0, 0], angle: 0, distance: 1, height: 1 }] }));
  assert.throws(() => validateIntro({ ...DEFAULT_INTRO, endAngle: 1 }), /2π/);
});

test('scene 5 follows the story: over the morning sea, the prince brought ashore, the chapel, the kind girl, then the Little Mermaid behind the rock', () => {
  const L = BEACH_LAYOUT;
  const intro = createStoryIntro(BEACH_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 10, 'starts high over the sea');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target, position } = intro.apply(pose);
    if (!order.includes('shallows') && near(target, 3.4, L.prince.z, .6) && position[1] < 3) order.push('shallows');
    if (order.includes('shallows') && !order.includes('chapel') && target[0] < -6) order.push('chapel');
    if (order.includes('chapel') && !order.includes('girl') && near(target, -4.5, 3.4, .6)) order.push('girl');
    if (order.includes('girl') && !order.includes('mermaid') && frame > 9.6 * 60 && Math.hypot(position[0] - L.hero.x, position[2] - L.hero.z) < 2.5) order.push('mermaid');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['shallows', 'chapel', 'girl', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 6 follows the story: the sisters swimming in, toward the palace, its balcony, then the Little Mermaid thinking of the prince', () => {
  const L = PALACE_LAYOUT;
  const intro = createStoryIntro(PALACE_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 9, 'starts high in the dusk sky');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { position, target } = intro.apply(pose);
    if (!order.includes('swim') && position[0] > 9 && position[1] < 3) order.push('swim'); // low behind them, out at sea
    if (order.includes('swim') && !order.includes('balcony') && near(target, BALCONY[0], BALCONY[2], 1)) order.push('balcony');
    if (order.includes('balcony') && !order.includes('mermaid') && near(position, L.hero.x, L.hero.z, 3.5) && position[1] < 3) order.push('mermaid');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['swim', 'balcony', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 7 follows the story: in through the cave entrance with the Little Mermaid, the sea witch, the cauldron, her singing, the potion, then her face as she says yes', () => {
  const L = WITCH_LAYOUT;
  const intro = createStoryIntro(WITCH_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target } = intro.apply(pose);
    const last = order[order.length - 1];
    if (last !== 'gate' && !order.length && near(target, -2.4, -7.6, .4)) order.push('gate');
    if (last !== 'witch' && near(target, L.witch.x + .6, L.witch.z - .3, .4)) order.push('witch');
    if (last !== 'cauldron' && near(target, L.cauldron.x, L.cauldron.z, .4)) order.push('cauldron');
    if (last !== 'mermaid' && near(target, L.hero.x, L.hero.z, .4)) order.push('mermaid');
    if (last !== 'potion' && near(target, L.potion.x, L.potion.z, .4)) order.push('potion');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['gate', 'witch', 'cauldron', 'mermaid', 'potion', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 8 follows the story: the palace, her waking on the path, the prince coming, the walk into the garden, then her dancing', () => {
  const L = GARDEN_LAYOUT;
  const intro = createStoryIntro(GARDEN_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 10, 'starts high, looking at the palace');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target } = intro.apply(pose);
    const last = order[order.length - 1];
    if (!order.length && near(target, WAKE.x, WAKE.z, .3) && target[1] < .6) order.push('wake');
    if (last === 'wake' && near(target, (WAKE.x - .7) / 2, (WAKE.z - 5.5) / 2, .3)) order.push('prince');
    if (last === 'prince' && near(target, L.hero.x, L.hero.z, .3) && target[1] > 1.4) order.push('dance');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['wake', 'prince', 'dance']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 9 follows the story: the ship of lanterns, the girl coming up on deck, the prince knowing her, their dance, then the Little Mermaid at the rail', () => {
  const L = PARTY_LAYOUT;
  const intro = createStoryIntro(PARTY_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 10, 'starts high in the starry sky');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target } = intro.apply(pose);
    const last = order[order.length - 1];
    if (!order.length && near(target, L.couple.x + 2.4, L.couple.z + .8, .3)) order.push('girl');
    if (last !== 'couple' && near(target, L.couple.x, L.couple.z, .3)) order.push('couple');
    if (last !== 'mermaid' && near(target, L.hero.x, L.hero.z, .3)) order.push('mermaid');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['girl', 'couple', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('a moment with world angles can circle all the way round, turning the short way between keys', () => {
  const plan = { duration: 6, fromPose: true, absolute: true, keys: [1, 2, 3, 4, 5].map((t, i) => ({ t, look: [0, 1, 0], angle: i * 1.5, distance: 8, height: 2 })) };
  const orbit = createSceneOrbit(pose);
  const intro = createStoryIntro(plan);
  intro.play();
  let last = intro.apply(orbit.pose()).position, fastest = 0;
  for (let frame = 0; frame <= plan.duration * 60; frame++) {
    const { position } = intro.apply(orbit.pose());
    fastest = Math.max(fastest, dist(position, last));
    last = position;
    intro.update(1 / 60);
  }
  assert.ok(fastest < .45, `camera moves ${fastest.toFixed(2)} per frame`);
  close(intro.apply(orbit.pose()).position, orbit.pose().position, 'ends on the normal pose');
});
