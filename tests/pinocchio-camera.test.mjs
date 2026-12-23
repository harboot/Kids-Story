import { WORKSHOP_INTRO, WORKSHOP_LAYOUT, WISH_CINEMATIC as GEPPETTO_WISH_CINEMATIC } from '../stories/pinocchio/workshop-scene.js';
import { ALIVE_INTRO, MAGIC_CINEMATIC } from '../stories/pinocchio/alive-scene.js';
import { SQUARE_INTRO, SQUARE_LAYOUT, SKIP_CINEMATIC, SQUARE_POSE } from '../stories/pinocchio/square-scene.js';
import { SHOW_INTRO, SHOW_LAYOUT, GIFT_CINEMATIC, SHOW_POSE } from '../stories/pinocchio/show-scene.js';
import { TREEHOUSE_INTRO, TREEHOUSE_LAYOUT, TREEHOUSE_POSE } from '../stories/pinocchio/treehouse-scene.js';
import { HOME_CINEMATIC, PLAYTIME_INTRO, PLAYTIME_LAYOUT, PLAYTIME_POSE } from '../stories/pinocchio/playtime-scene.js';
import { SHORE_INTRO, SHORE_LAYOUT, SWIM_CINEMATIC, SHORE_POSE } from '../stories/pinocchio/shore-scene.js';
import { BELLY_INTRO, SNEEZE_CINEMATIC } from '../stories/pinocchio/belly-scene.js';
import { PADDLE_CINEMATIC, SWIM_INTRO, swimGround } from '../stories/pinocchio/swim-scene.js';
import { HOME_INTRO } from '../stories/pinocchio/home-scene.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import story from '../stories/pinocchio/index.js';
import { buildScene, checkCameraClearance, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

// Pinocchio: camera clearance.
// Every opening and story-tap cinematic keeps the camera inside the scene, above the
// ground, roofs and props it passes, and moving smoothly, in landscape and portrait.
// `ground(x, z)` is the height the camera must clear there; `reach` the scene's radius.
const room = WORKSHOP_LAYOUT.room;
const workshop = { plan: WORKSHOP_INTRO, ground: (x, z) => (Math.abs(x - room.x) < room.width / 2 + .6 && Math.abs(z - room.z) < room.depth / 2 + .6 ? room.height + room.rise + 1.6 : 0), reach: 30 }; // the workshop and its roof and chimney
const geppettoWish = { ...workshop, plan: GEPPETTO_WISH_CINEMATIC }; // scene 1's story tap on Geppetto
const alive = { ...workshop, plan: ALIVE_INTRO }; // the same workshop at night
const stellaMagic = { ...workshop, plan: MAGIC_CINEMATIC }; // scene 2's story tap on Stella
const home = { ...workshop, plan: HOME_INTRO }; // and on the last morning
const school = SQUARE_LAYOUT.school;
const square = { plan: SQUARE_INTRO, pose: SQUARE_POSE, ground: (x, z) => (Math.hypot(x, z) > SQUARE_LAYOUT.houses.inner - 2 ? (Math.abs(x - school.x) < 4.5 && z < school.z + 3 ? 9 : 8) : Math.hypot(x, z) < 2 ? 3 : 0), reach: 30 }; // the square, its fountain, the town houses and the school
const squareSkip = { ...square, plan: SKIP_CINEMATIC }; // scene 3's story tap on Pinocchio
const stage = SHOW_LAYOUT.stage, wagon = SHOW_LAYOUT.caravan, well = SHOW_LAYOUT.fountain;
const show = { plan: SHOW_INTRO, pose: SHOW_POSE, reach: 30, ground: (x, z) => (Math.abs(x - stage.x) < stage.width / 2 + .6 && Math.abs(z - stage.z) < stage.depth / 2 + .4 ? stage.floor + stage.height + 2 // the theatre and its canopy
  : Math.abs(x - wagon.x) < 3 && Math.abs(z - wagon.z) < 1.8 ? 3.6 : Math.hypot(x - well.x, z - well.z) < 2 ? 3 : Math.hypot(x, z) > SQUARE_LAYOUT.houses.inner - 2 ? 9 : 0) }; // no fountain in the middle at noon
const brunoGift = { ...show, plan: GIFT_CINEMATIC }; // scene 4's story tap on Bruno
const T = TREEHOUSE_LAYOUT, near = (x, z, p, r) => Math.hypot(x - p.x, z - p.z) < r;
const treehouse = { plan: TREEHOUSE_INTRO, pose: TREEHOUSE_POSE, reach: 30, ground: (x, z) => (near(x, z, T.tree, 4) ? 14 : near(x, z, T.tree.second, 2.6) || near(x, z, T.oak, 3) ? 8 : Math.hypot(x, z) > 15.5 ? 10 : 0) }; // the giant tree and crown, the small tree, the oak, the forest round
const F = PLAYTIME_LAYOUT, boat = [Math.sin(F.boat.a) * F.boat.r, Math.cos(F.boat.a) * F.boat.r];
const playtime = { plan: PLAYTIME_INTRO, pose: PLAYTIME_POSE, reach: 30, ground: (x, z) => (near(x, z, F.carousel, 2.8) ? 5.2 : near(x, z, F.castle, 2) ? 3.2 : near(x, z, F.maypole, 1.6) ? 3.8 : near(x, z, F.seesaw, 1.8) ? 1.6 : near(x, z, F.lollipops, 1.6) ? 4 : Math.hypot(x - boat[0], z - boat[1]) < 3.4 ? 5 : F.stalls.some(s => near(x, z, s, 1.6)) ? 2.6 : Math.abs(Math.hypot(x, z) - 8.4) < .5 ? 3 : 0) };
const goHome = { ...playtime, plan: HOME_CINEMATIC }; // scene 6's story tap on Pinocchio // the carousel, bouncy castle, maypole, see-saw, lollipops, party boat, stalls and the light-string poles
const S = SHORE_LAYOUT;
const shore = { plan: SHORE_INTRO, pose: SHORE_POSE, reach: 30, ground: (x, z) => (near(x, z, S.lighthouse, 3.4) ? 10 : Math.abs(x - S.whale.x) < 11 && Math.abs(z - S.whale.z) < 4 ? 4 : [...S.moored, S.rowboat].some(b => near(x, z, b, 1.8)) ? 2.6 : near(x, z, S.pinocchio, 1) ? 1 : z > 0 && Math.hypot(x, z) > 17.5 ? 6 : 0) }; // the lighthouse, Big Blue, the boats, the rock and the village
const swimMoment = { ...shore, plan: SWIM_CINEMATIC }; // scene 7's story tap on Pinocchio
const belly = { plan: BELLY_INTRO, reach: 30, ground: () => 0 }; // the belly floor (the walls: tests/pinocchio-belly.test.mjs)
const sneezeMoment = { ...belly, plan: SNEEZE_CINEMATIC }; // scene 8's story tap on Pinocchio
const swim = { plan: SWIM_INTRO, reach: 30, ground: swimGround }; // the swells, the broken boat, Chirp's crate, the dolphins, Big Blue and the village shore
const paddleMoment = { ...swim, plan: PADDLE_CINEMATIC }; // scene 9's story tap on Pinocchio

const named = entries => Object.entries(entries).map(([name, entry]) => ({ name, ...entry }));
checkCameraClearance('pinocchio', [...named({ workshop, geppettoWish, alive, stellaMagic, square, squareSkip, show, brunoGift, treehouse, playtime, goHome, shore, swimMoment, belly, sneezeMoment, swim, paddleMoment, home })]);

test('pinocchio: in scenes 3 to 7 the play camera turns close round Pinocchio, clear of the trees and rides', () => {
  const factories = story.load().sceneFactories;
  const blocks = {
    treehouse: [[T.tree, 1.9], [T.tree.second, 1.2], [T.oak, 1]],
    playtime: [[F.carousel, F.carousel.radius], [F.maypole, F.maypole.radius], [F.lollipops, 1], ...F.poles.map(([x, z]) => [{ x, z }, .4])],
  };
  for (const id of ['square', 'show', 'treehouse', 'playtime', 'shore']) {
    const { loader, scene } = buildScene(factories, factories.findIndex(entry => entry.id === id));
    for (let i = 0; i < 15 * 60; i++) scene.update(1 / 60); // the opening is over: he is in his place
    scene.scene.updateMatrixWorld(true);
    const { position, target, orbitGround } = scene.config;
    const hips = scene.tapTargets.find(entry => entry.id === 'pinocchio').object.getObjectByName('hips').getWorldPosition(new THREE.Vector3());
    assert.ok(Math.hypot(hips.x - target[0], hips.z - target[2]) < .3 && Math.abs(hips.y - target[1]) < .8, `${id}: he is the centre of the camera`);
    const far = Math.hypot(position[0] - target[0], position[2] - target[2]);
    assert.ok(far < 5.5, `${id}: close to him`);
    for (const scale of [1, PORTRAIT_SCALE]) {
      const orbit = createSceneOrbit({ position, target, orbitGround });
      orbit.setDistanceScale(scale);
      const start = orbit.pose().position;
      assert.ok(Math.hypot(start[0] - target[0], start[2] - target[2]) > far * Math.min(scale, 1.05) - .2, `${id}: starts at its full distance (${scale})`);
      let last = null;
      for (let step = 0; step <= 180; step++) {
        const [x, , z] = orbit.pose().position, reach = Math.hypot(x - target[0], z - target[2]);
        assert.ok(reach > 1.5, `${id}: never on top of him`);
        for (const [thing, radius] of blocks[id] ?? []) assert.ok(!near(x, z, thing, radius), `${id}: outside what stands at ${thing.x}, ${thing.z} (${step * 2} degrees, ${scale})`);
        if (last !== null) assert.ok(Math.abs(reach - last) < .6, `${id}: glides closer, no jump (${Math.abs(reach - last).toFixed(2)} at ${step * 2} degrees)`);
        last = reach;
        orbit.nudge(Math.PI / 90);
      }
    }
    loader.unload();
  }
});
