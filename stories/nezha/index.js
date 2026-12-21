import { metadata } from './metadata.js';
import { createBirthScene } from './birth-scene.js';
import { createChildScene } from './child-scene.js';
export default {...metadata,load(){return {sceneFactories:[{id:'birth',build:createBirthScene},{id:'child',build:createChildScene}]};}};
