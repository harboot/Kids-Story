import story from '../stories/jack-and-the-beanstalk/index.js';
import { checkColorMerge, checkMergeSafety } from './helpers/story-checks.mjs';

for (const id of ['farm', 'magic-beans', 'beanstalk', 'above-clouds', 'giant-kitchen', 'singing-harp', 'cloud-run', 'down-beanstalk', 'falling-beanstalk', 'happy-home']) checkColorMerge(story, id);
checkMergeSafety(story);
