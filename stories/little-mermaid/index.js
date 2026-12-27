import { createReadingScene } from '../../core/story-reading.js';
import { reading } from './reading.js';
import { metadata } from './metadata.js';
import { createUnderTheSeaScene } from './under-the-sea-scene.js';
import { createTreasureScene } from './treasure-scene.js';
import { createBirthdayScene } from './birthday-scene.js';
import { createStormScene } from './storm-scene.js';
import { createBeachScene } from './beach-scene.js';
import { createPalaceScene } from './palace-scene.js';
import { createWitchScene } from './witch-scene.js';
import { createGardenScene } from './garden-scene.js';
import { createPartyScene } from './party-scene.js';
import { createAirScene } from './air-scene.js';
import { createLittleMermaidAR } from './ar-adapter.js';
import { createLittleMermaidColoring } from './coloring.js';
import id from './lang/id.js';

const builders = {
  'under-the-sea': createUnderTheSeaScene,
  treasures: createTreasureScene,
  birthday: createBirthdayScene,
  storm: createStormScene,
  beach: createBeachScene,
  palace: createPalaceScene,
  cave: createWitchScene,
  garden: createGardenScene,
  party: createPartyScene,
  air: createAirScene,
};

export default {
  ...metadata,
  translations: { id },
  // Scenes that Watch mode plays one after another (a trial, user 2026-12-27).
  watchScenes: ['under-the-sea', 'treasures', 'birthday'],
  arModels: { 'full-story': createLittleMermaidAR },
  arText: { character: 'the Little Mermaid', place: 'Place Mermaid' },
  coloring: { 'full-story': createLittleMermaidColoring },
  load() {
    return { sceneFactories: metadata.scenes.map(({ id, kind }) => kind === 'reading' ? createReadingScene(reading) : { id, build: builders[id] }) };
  },
};
