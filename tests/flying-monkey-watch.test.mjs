import story from '../stories/flying-monkey/index.js';
import { treePlayGround } from '../stories/flying-monkey/tree-play-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';
checkFilms(story,{'tree-play':{ground:treePlayGround}},{hero:'Miko',characters:['Miko','Lulu','Koko']});
