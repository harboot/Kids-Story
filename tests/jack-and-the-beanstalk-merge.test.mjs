import story from '../stories/jack-and-the-beanstalk/index.js';
import { checkColorMerge, checkMergeSafety } from './helpers/story-checks.mjs';

for (const id of ['farm', 'magic-beans', 'beanstalk']) checkColorMerge(story, id);
checkMergeSafety(story);
