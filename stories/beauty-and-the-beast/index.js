import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createVillageScene } from './village-scene.js';
import { createForestScene } from './forest-scene.js';
export default {...metadata,translations:{id},load(){return{sceneFactories:[{id:'belles-village',build:createVillageScene},{id:'lost-in-the-forest',build:createForestScene}]};}};
