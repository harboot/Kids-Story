import story from '../stories/jack-and-the-beanstalk/index.js';
import { checkColorMerge, checkMergeSafety } from './helpers/story-checks.mjs';

checkColorMerge(story, 'farm');
checkMergeSafety(story);
