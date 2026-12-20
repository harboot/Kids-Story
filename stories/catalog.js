import { metadata as malin } from './malin-kundang/metadata.js';
import { metadata as littleMermaid } from './little-mermaid/metadata.js';
import { metadata as threeLittlePigs } from './three-little-pigs/metadata.js';
import { metadata as pinocchio } from './pinocchio/metadata.js';
import { metadata as jack } from './jack-and-the-beanstalk/metadata.js';
import { metadata as rapunzel } from './rapunzel/metadata.js';
import { metadata as uglyDuckling } from './ugly-duckling/metadata.js';

import { metadata as prambanan } from './prambanan/metadata.js';
import { metadata as danauToba } from './danau-toba/metadata.js';
import { metadata as abcLand } from './abc-land/metadata.js';
import { metadata as monkeyKing } from './monkey-king/metadata.js';

// Static story metadata, readable without building any scene.
export const storyMetadata = {
  [littleMermaid.id]: littleMermaid,
  [threeLittlePigs.id]: threeLittlePigs,
  [pinocchio.id]: pinocchio,
  [jack.id]: jack,
  [rapunzel.id]: rapunzel,
  [uglyDuckling.id]: uglyDuckling,
  [malin.id]: malin,
  [prambanan.id]: prambanan,
  [danauToba.id]: danauToba,
  [abcLand.id]: abcLand,
  [monkeyKing.id]: monkeyKing,
};
