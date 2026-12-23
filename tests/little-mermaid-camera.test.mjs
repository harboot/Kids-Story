import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { PLAY_CINEMATIC, UNDER_THE_SEA_INTRO, UNDER_THE_SEA_POSE } from '../stories/little-mermaid/under-the-sea-scene.js';
import { TREASURE_INTRO, MUSIC_CINEMATIC, TREASURE_POSE } from '../stories/little-mermaid/treasure-scene.js';
import { BIRTHDAY_INTRO, PRINCE_CINEMATIC, BIRTHDAY_POSE } from '../stories/little-mermaid/birthday-scene.js';
import { RESCUE_CINEMATIC, STORM_INTRO, STORM_POSE } from '../stories/little-mermaid/storm-scene.js';
import { BEACH_INTRO, SHORE_CINEMATIC, BEACH_POSE } from '../stories/little-mermaid/beach-scene.js';
import { beachHeight } from '../stories/little-mermaid/beach.js';
import { PALACE_CINEMATIC, PALACE_INTRO, PALACE_LAYOUT, PALACE_POSE } from '../stories/little-mermaid/palace-scene.js';
import { VOICE_CINEMATIC, WITCH_INTRO, WITCH_POSE } from '../stories/little-mermaid/witch-scene.js';
import { DANCE_CINEMATIC, GARDEN_INTRO, GARDEN_POSE } from '../stories/little-mermaid/garden-scene.js';
import { PARTY_INTRO, WISH_CINEMATIC, PARTY_POSE } from '../stories/little-mermaid/party-scene.js';
import { DECK, SEA_LEVEL } from '../stories/little-mermaid/party.js';
import { AIR_INTRO, AIR_LAYOUT, FOAM_CINEMATIC, AIR_POSE } from '../stories/little-mermaid/air-scene.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/little-mermaid/index.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { STORY_SCENE } from '../core/story-scene.js';
import { buildScene, checkCameraClearance } from './helpers/story-checks.mjs';

// The Little Mermaid: camera clearance.
// Every opening and story-tap cinematic keeps the camera inside the scene, above the
// ground, roofs and props it passes, and moving smoothly, in landscape and portrait.
// `ground(x, z)` is the height the camera must clear there; `reach` the scene's radius.
const floorScenes = Object.entries({ UNDER_THE_SEA_INTRO: [UNDER_THE_SEA_INTRO, UNDER_THE_SEA_POSE], PLAY_CINEMATIC: [PLAY_CINEMATIC, UNDER_THE_SEA_POSE], TREASURE_INTRO: [TREASURE_INTRO, TREASURE_POSE], MUSIC_CINEMATIC: [MUSIC_CINEMATIC, TREASURE_POSE], WITCH_INTRO: [WITCH_INTRO, WITCH_POSE], VOICE_CINEMATIC: [VOICE_CINEMATIC, WITCH_POSE] }).map(([name, [plan, pose]]) => ({ name, plan, pose, ground: seaFloorHeight, reach: 21 })); // on the deep floor
const surface = { plan: BIRTHDAY_INTRO, pose: BIRTHDAY_POSE, ground: () => .25, reach: 30 };
const princeMoment = { plan: PRINCE_CINEMATIC, pose: BIRTHDAY_POSE, ground: () => .25, reach: 30 }; // low in the water, looking up at the prince // above the waves; no cliffs at the surface
const storm = { plan: STORM_INTRO, pose: STORM_POSE, ground: () => 1, reach: 30 }; // above the tall storm waves
const rescueMoment = { plan: RESCUE_CINEMATIC, pose: STORM_POSE, ground: () => 1, reach: 30 };
const beach = { plan: BEACH_INTRO, pose: BEACH_POSE, ground: (x, z) => Math.max(beachHeight(x, z), .3), reach: 30 }; // above the sand and the morning sea
const shoreMoment = { ...beach, plan: SHORE_CINEMATIC };
const palaceMoment = { plan: PALACE_CINEMATIC, pose: PALACE_POSE, ground: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3), reach: 30 };
const palace = { plan: PALACE_INTRO, pose: PALACE_POSE, ground: (x, z) => Math.max(beachHeight(x, z, PALACE_LAYOUT.shore, 1), .3), reach: 30 };
const danceMoment = { plan: DANCE_CINEMATIC, pose: GARDEN_POSE, ground: () => 0, reach: 30 };
const garden = { plan: GARDEN_INTRO, pose: GARDEN_POSE, ground: (x, z) => (Math.abs(x) < 12 && z < -16 ? 7 : 0), reach: 30 }; // the lawn, and the great palace far back
const partyGround = (x, z) => (x < -2.4 && x > -7.6 && Math.abs(z) < 3 ? DECK + 4.2 : Math.abs(x) < 9.5 && Math.abs(z) < 3.3 ? DECK + .7 : SEA_LEVEL + .3);
const wishMoment = { plan: WISH_CINEMATIC, pose: PARTY_POSE, ground: partyGround, reach: 30 };
const party = { plan: PARTY_INTRO, pose: PARTY_POSE, ground: (x, z) => (x < -2.4 && x > -7.6 && Math.abs(z) < 3 ? DECK + 4.2 : Math.abs(x) < 9.5 && Math.abs(z) < 3.3 ? DECK + .7 : SEA_LEVEL + .3), reach: 30 }; // deck, tent, sea
const hero = AIR_LAYOUT.hero;
const foamMoment = { plan: FOAM_CINEMATIC, pose: AIR_POSE, ground: (x, z) => (Math.abs(x - hero.x) < 2.4 && Math.abs(z - hero.z) < 2 ? hero.y + 2.2 : .25), reach: 30 };
const air = { plan: AIR_INTRO, pose: AIR_POSE, ground: (x, z) => (Math.abs(x - hero.x) < 2.4 && Math.abs(z - hero.z) < 2 ? hero.y + 2.2 : .25), reach: 30 }; // above the waves and clear of her cloud (side keys)

const named = entries => Object.entries(entries).map(([name, entry]) => ({ name, ...entry }));
checkCameraClearance('little-mermaid', [...floorScenes, ...named({ surface, princeMoment, storm, rescueMoment, beach, shoreMoment, palace, palaceMoment, garden, danceMoment, party, wishMoment, air, foamMoment })]);

test('little-mermaid: the play camera is 30% closer than the standard story pose in every scene', () => {
  const authored = { garden: { target: [0, 1.6, 0] }, air: { position: [0, 4.8, 10.5], target: [0, 1.8, 0] } };
  const factories = story.load().sceneFactories;
  factories.forEach(({ id }, index) => {
    if (story.scenes[index].kind === 'reading') return;
    const { loader, scene } = buildScene(factories, index);
    const { position, target, orbitGround } = scene.config, before = { ...STORY_SCENE, ...authored[id] };
    const away = (from, to) => Math.hypot(...from.map((n, i) => n - to[i]));
    assert.deepEqual(target, [...before.target], `${id} looks at the same point`);
    assert.ok(Math.abs(away(position, target) / away(before.position, before.target) - .7) < 1e-9, `${id} is 30% closer`);
    const start = createSceneOrbit({ position, target, orbitGround }).pose().position;
    assert.ok(away(start, position) < 1e-9, `${id} opens on its own pose`);
    loader.unload();
  });
});

test('little-mermaid: turning round, the camera stays in front of the ships', () => {
  const factories = story.load().sceneFactories;
  for (const id of ['birthday', 'storm']) {
    const { loader, scene } = buildScene(factories, factories.findIndex(entry => entry.id === id));
    const ship = scene.scene.getObjectByName('Ship');
    for (const scale of [1, 1.45]) {
      const orbit = createSceneOrbit(scene.config);
      orbit.setDistanceScale(scale);
      for (let step = 0; step < 72; step++) {
        const [x, , z] = orbit.pose().position, dx = x - ship.position.x, dz = z - ship.position.z, yaw = ship.rotation.y;
        assert.ok(dx * Math.sin(yaw) + dz * Math.cos(yaw) > 1.8, `${id}: clear of the ship at ${step * 5} degrees (${scale})`);
        orbit.nudge(Math.PI / 36);
      }
    }
    loader.unload();
  }
});
