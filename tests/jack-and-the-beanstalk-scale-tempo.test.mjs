import story from '../stories/jack-and-the-beanstalk/index.js';
import { checkScaleAndTempo } from './helpers/story-checks.mjs';

checkScaleAndTempo(story, { main: 'jack', scenery: /^(pail|cottage|orchard-tree)$/, retap: true });
