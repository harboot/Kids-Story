import { metadata } from './metadata.js';
import { createTriceratopsScene } from './triceratops-scene.js';
import { createStegosaurusScene } from './stegosaurus-scene.js';
export default { ...metadata, load: () => ({ sceneFactories: [{ id: 'triceratops', build: createTriceratopsScene }, { id: 'stegosaurus', build: createStegosaurusScene }] }) };
