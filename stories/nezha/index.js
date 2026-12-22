import { metadata } from './metadata.js';
import { createBirthScene } from './birth-scene.js';
import { createChildScene } from './child-scene.js';
import { createMasterScene } from './master-scene.js';
import { createSeaScene } from './sea-scene.js';
import { createPalaceScene } from './palace-scene.js';
import { createBattleScene } from './battle-scene.js';
import { createWrathScene } from './wrath-scene.js';
export default {...metadata,load(){return {sceneFactories:[{id:'birth',build:createBirthScene},{id:'child',build:createChildScene},{id:'master',build:createMasterScene},{id:'sea',build:createSeaScene},{id:'palace',build:createPalaceScene},{id:'prince',build:createBattleScene},{id:'storm',build:createWrathScene}]};}};
