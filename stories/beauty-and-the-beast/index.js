import { metadata } from './metadata.js';
import id from './lang/id.js';
import { createVillageScene } from './village-scene.js';
import { createForestScene } from './forest-scene.js';
import { createRoseScene } from './rose-scene.js';
import { createMeetingScene } from './meeting-scene.js';
import { createEnchantedScene } from './enchanted-scene.js';
import { createLibraryScene } from './library-scene.js';
export default {...metadata,translations:{id},load(){return{sceneFactories:[{id:'belles-village',build:createVillageScene},{id:'lost-in-the-forest',build:createForestScene},{id:'the-forbidden-rose',build:createRoseScene},{id:'belle-meets-the-beast',build:createMeetingScene},{id:'the-enchanted-castle',build:createEnchantedScene},{id:'a-growing-friendship',build:createLibraryScene}]};}};
