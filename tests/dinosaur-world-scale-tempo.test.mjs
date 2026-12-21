import story from '../stories/dinosaur-world/index.js';
import {checkScaleAndTempo} from './helpers/story-checks.mjs';
checkScaleAndTempo(story,{main:{triceratops:'triceratops',stegosaurus:'stegosaurus'},retap:true});
