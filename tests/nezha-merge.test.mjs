import story from '../stories/nezha/index.js';
import {checkMergeSafety} from './helpers/story-checks.mjs';
// In its own file so the deploy workflow can spread the heavy checks over parallel machines.
checkMergeSafety(story);
