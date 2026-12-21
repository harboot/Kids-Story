import { metadata } from './metadata.js';
import { createPreviewScene } from './preview-scene.js';
export default {...metadata,load(){return {sceneFactories:[{id:'birth',build:createPreviewScene}]};}};
