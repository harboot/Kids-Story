import { metadata } from './metadata.js';
import { createTriceratopsScene } from './triceratops-scene.js';
export default { ...metadata, load: () => ({ sceneFactories: [{ id: 'triceratops', build: createTriceratopsScene }] }) };
