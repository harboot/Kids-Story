import { completeStoryMetadata } from '../../core/story-reading.js';

// Scenes are added one by one as they are built (plan: stories/rapunzel/PLAN.md).
const scenes = Object.freeze([Object.freeze({
  id: 'garden',
  title: 'The Witch’s Garden',
  text: 'A man climbed into a witch’s garden to pick rapunzel leaves for his wife. The witch caught him! She let him go, but one day she took their baby girl to raise.',
}), completeStoryMetadata]);

export const metadata = Object.freeze({
  id: 'rapunzel',
  title: 'Rapunzel',
  canvasLabel: 'Rapunzel interactive 3D fairy tale',
  scenes,
});
