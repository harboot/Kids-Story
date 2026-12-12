import { metadata as littleMermaid } from './little-mermaid/metadata.js';
import { metadata as threeLittlePigs } from './three-little-pigs/metadata.js';

// Static story metadata, readable without building any scene.
export const storyMetadata = {
  [littleMermaid.id]: littleMermaid,
  [threeLittlePigs.id]: threeLittlePigs,
};
