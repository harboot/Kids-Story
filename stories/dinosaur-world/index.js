import { metadata } from './metadata.js';
import { createTriceratopsScene } from './triceratops-scene.js';
import { createStegosaurusScene } from './stegosaurus-scene.js';
import { createVelociraptorScene } from './velociraptor-scene.js';
import { createAnkylosaurusScene } from './ankylosaurus-scene.js';
import { createParasaurolophusScene } from './parasaurolophus-scene.js';
import { createDilophosaurusScene } from './dilophosaurus-scene.js';
import { createBrachiosaurusScene } from './brachiosaurus-scene.js';
export default { ...metadata, load: () => ({ sceneFactories: [{ id: 'triceratops', build: createTriceratopsScene }, { id: 'stegosaurus', build: createStegosaurusScene }, { id: 'velociraptor', build: createVelociraptorScene }, { id: 'ankylosaurus', build: createAnkylosaurusScene }, { id: 'parasaurolophus', build: createParasaurolophusScene }, { id: 'dilophosaurus', build: createDilophosaurusScene }, { id: 'brachiosaurus', build: createBrachiosaurusScene }] }) };
